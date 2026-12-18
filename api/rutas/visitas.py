"""Visitas para conocer a una mascota antes de adoptarla.

Cada horario se puede reservar una sola vez por mascota. Si dos personas
eligen el mismo a la vez, la segunda recibe 409 y la web le pide otro.
Una visita cancelada libera su horario.
"""
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, status

import almacen
from config import VISITA_HORAS
from modelos import EstadoVisita, VisitaCambio, VisitaNueva, dias_de_visita
from seguridad import Limitador, requiere_admin
from tiempo_real import hub

router = APIRouter(prefix="/api/visitas", tags=["Visitas"])
limite = Limitador(maximo=3, segundos=1800)


def _mascota_visitable(id_: str) -> dict:
    m = almacen.mascotas.buscar(id_)
    if not m or m.get("estado") == "adoptado":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Esa mascota ya no está disponible para visitas.")
    return m


def _ocupados(mascota: str) -> set[tuple[str, str]]:
    return {(v["fecha"], v["hora"]) for v in almacen.visitas.leer()
            if v["mascota"] == mascota and v["estado"] != "cancelada"}


@router.get("/horarios/{mascota}", summary="Días y horas libres para visitar a una mascota")
def horarios(mascota: str):
    _mascota_visitable(mascota)
    ocupados = _ocupados(mascota)
    dias = []
    for d in dias_de_visita():
        fecha = d.isoformat()
        horas = [{"hora": h, "libre": (fecha, h) not in ocupados} for h in VISITA_HORAS]
        dias.append({"fecha": fecha, "horas": horas})
    return dias


@router.post("", status_code=status.HTTP_201_CREATED, summary="Agendar una visita")
def agendar(req: Request, datos: VisitaNueva):
    if datos.sitio_web:
        return {"id": "ok"}
    limite.revisar(req, "Ya agendaste varias visitas seguidas. Si necesitas cambiar una, escríbenos por WhatsApp.")
    mascota = _mascota_visitable(datos.mascota)

    fecha = datos.fecha.isoformat()
    nueva = {
        "id": uuid.uuid4().hex[:10],
        "creado": datetime.now().isoformat(timespec="seconds"),
        "estado": "pendiente",
        "nota": "",
        **datos.model_dump(mode="json", exclude={"sitio_web"}),
        "mascota_nombre": mascota["nombre"],
    }
    guardada = almacen.visitas.agregar(nueva, choca=lambda v: v["mascota"] == datos.mascota
                                       and v["fecha"] == fecha and v["hora"] == datos.hora
                                       and v["estado"] != "cancelada")
    if not guardada:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            f"Alguien acaba de reservar ese horario con {mascota['nombre']}. Elige otro, por favor.")
    # Todos los que miran el calendario de esta mascota ven el horario ocupado al instante
    hub.avisar("visita", mascota=datos.mascota, mascota_nombre=mascota["nombre"], fecha=fecha, hora=datos.hora)
    return {"id": nueva["id"], "mascota": mascota["nombre"], "fecha": fecha, "hora": datos.hora}


@router.get("", dependencies=[Depends(requiere_admin)], summary="Ver visitas (admin)")
def listar(estado: EstadoVisita | None = None):
    lista = almacen.visitas.leer()
    if estado:
        lista = [v for v in lista if v["estado"] == estado]
    # Primero las que vienen, en orden de fecha y hora
    return sorted(lista, key=lambda v: (v["fecha"], v["hora"]))


@router.patch("/{id_}", dependencies=[Depends(requiere_admin)], summary="Confirmar, marcar realizada o cancelar (admin)")
def cambiar(id_: str, cambio: VisitaCambio):
    fila = almacen.visitas.buscar(id_)
    if not fila:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe esa visita.")
    # Reactivar una visita cancelada solo si su horario sigue libre
    if fila["estado"] == "cancelada" and cambio.estado not in {None, "cancelada"}:
        if (fila["fecha"], fila["hora"]) in _ocupados(fila["mascota"]):
            raise HTTPException(status.HTTP_409_CONFLICT, "Ese horario ya lo tomó otra persona.")
    actualizada = almacen.visitas.actualizar(id_, cambio.model_dump(exclude_none=True))
    if cambio.estado and cambio.estado != fila["estado"] and "cancelada" in {cambio.estado, fila["estado"]}:
        tipo = "horario_libre" if cambio.estado == "cancelada" else "visita"
        hub.avisar(tipo, mascota=fila["mascota"], mascota_nombre=fila["mascota_nombre"], fecha=fila["fecha"], hora=fila["hora"])
    return actualizada


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Eliminar visita (admin)")
def eliminar(id_: str):
    if not almacen.visitas.borrar(id_):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe esa visita.")
