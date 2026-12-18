import json

import pytest

SOLICITUD = {
    "nombre": "Ana Torres",
    "correo": "ana@correo.com",
    "telefono": "987654321",
    "mascota": "luna",
    "vivienda": "Departamento",
    "motivo": "Trabajo desde casa y tengo tiempo para pasearla.",
}


def primer_horario_libre(cliente, mascota="luna"):
    for dia in cliente.get(f"/api/visitas/horarios/{mascota}").json():
        for h in dia["horas"]:
            if h["libre"]:
                return dia["fecha"], h["hora"]
    pytest.fail("No hay horarios libres")


def visita(fecha, hora, **extra):
    return {"mascota": "luna", "fecha": fecha, "hora": hora, "nombre": "Ana Torres",
            "correo": "ana@correo.com", "telefono": "987654321", **extra}


# --- Lectura pública ---

def test_salud(cliente):
    assert cliente.get("/api/salud").status_code == 200


def test_lista_de_mascotas(cliente):
    mascotas = cliente.get("/api/mascotas").json()
    assert len(mascotas) >= 30
    assert {"id", "nombre", "especie", "estado"} <= mascotas[0].keys()


def test_mascota_inexistente_da_404_con_formato_comun(cliente):
    res = cliente.get("/api/mascotas/no-existe")
    assert res.status_code == 404
    assert res.json()["error"]["estado"] == 404


@pytest.mark.parametrize("ruta", ["/api/productos", "/api/guias", "/api/lugares", "/api/eventos", "/api/estadisticas"])
def test_colecciones_publicas(cliente, ruta):
    assert cliente.get(ruta).status_code == 200


# --- Validación (422) ---

def test_solicitud_con_campos_invalidos_devuelve_cada_error(cliente):
    res = cliente.post("/api/solicitudes", json={**SOLICITUD, "correo": "no-es-correo", "telefono": "123"})
    assert res.status_code == 422
    campos = res.json()["error"]["campos"]
    assert {"correo", "telefono"} <= campos.keys()


def test_solicitud_valida_se_guarda(cliente, datos_aislados):
    res = cliente.post("/api/solicitudes", json=SOLICITUD)
    assert res.status_code == 201
    guardadas = json.loads((datos_aislados / "solicitudes.json").read_text(encoding="utf-8"))
    assert any(s["correo"] == "ana@correo.com" for s in guardadas)


def test_campo_trampa_descarta_bots_sin_guardar(cliente, datos_aislados):
    antes = (datos_aislados / "solicitudes.json").read_text(encoding="utf-8")
    cliente.post("/api/solicitudes", json={**SOLICITUD, "sitio_web": "http://spam.example"})
    assert (datos_aislados / "solicitudes.json").read_text(encoding="utf-8") == antes


# --- Seguridad ---

def test_rutas_de_admin_piden_token(cliente):
    assert cliente.get("/api/solicitudes").status_code == 401
    assert cliente.get("/api/visitas", headers={"Authorization": "Bearer falso"}).status_code == 401


def test_contrasena_incorrecta(cliente):
    assert cliente.post("/api/auth/login", json={"password": "otra"}).status_code == 401


def test_login_bloquea_tras_muchos_intentos(cliente):
    for _ in range(8):
        cliente.post("/api/auth/login", json={"password": "otra"})
    res = cliente.post("/api/auth/login", json={"password": "otra"})
    assert res.status_code == 429
    assert int(res.headers["Retry-After"]) > 0


def test_admin_puede_ver_solicitudes(cliente, admin):
    cliente.post("/api/solicitudes", json=SOLICITUD)
    res = cliente.get("/api/solicitudes", headers=admin)
    assert res.status_code == 200
    assert len(res.json()) >= 1


# --- Visitas: reglas de negocio ---

def test_agendar_visita_ocupa_el_horario(cliente):
    fecha, hora = primer_horario_libre(cliente)
    assert cliente.post("/api/visitas", json=visita(fecha, hora)).status_code == 201
    dia = next(d for d in cliente.get("/api/visitas/horarios/luna").json() if d["fecha"] == fecha)
    assert next(h for h in dia["horas"] if h["hora"] == hora)["libre"] is False


def test_mismo_horario_dos_veces_da_409(cliente):
    fecha, hora = primer_horario_libre(cliente)
    cliente.post("/api/visitas", json=visita(fecha, hora))
    res = cliente.post("/api/visitas", json=visita(fecha, hora, correo="otro@correo.com", telefono="912345678"))
    assert res.status_code == 409


def test_visita_en_fecha_pasada_se_rechaza(cliente):
    res = cliente.post("/api/visitas", json=visita("2020-01-06", "10:00"))
    assert res.status_code in (400, 422)


def test_cancelar_libera_el_horario(cliente, admin):
    fecha, hora = primer_horario_libre(cliente)
    id_ = cliente.post("/api/visitas", json=visita(fecha, hora)).json()["id"]
    assert cliente.patch(f"/api/visitas/{id_}", json={"estado": "cancelada"}, headers=admin).status_code == 200
    dia = next(d for d in cliente.get("/api/visitas/horarios/luna").json() if d["fecha"] == fecha)
    assert next(h for h in dia["horas"] if h["hora"] == hora)["libre"] is True


# --- Boletín ---

def test_boletin_no_duplica_correos(cliente):
    datos = {"correo": "lector@correo.com"}
    assert cliente.post("/api/boletin", json=datos).status_code == 201
    assert cliente.post("/api/boletin", json=datos).status_code == 409


# --- Tiempo real ---

def test_websocket_responde_ping_y_avisa_conectados(cliente):
    with cliente.websocket_connect("/api/ws") as ws:
        assert ws.receive_json() == {"tipo": "conectados", "total": 1}
        ws.send_text("ping")
        assert ws.receive_json() == {"tipo": "pong"}


def test_websocket_difunde_una_visita_nueva(cliente):
    fecha, hora = primer_horario_libre(cliente)
    with cliente.websocket_connect("/api/ws") as ws:
        ws.receive_json()
        cliente.post("/api/visitas", json=visita(fecha, hora))
        evento = ws.receive_json()
        assert evento["tipo"] == "visita"
        assert evento["fecha"] == fecha and evento["hora"] == hora
        assert "correo" not in evento and "telefono" not in evento
