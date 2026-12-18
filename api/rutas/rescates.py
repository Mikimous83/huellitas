"""Rescates de la comunidad.

Un rescatista independiente publica a un animal que tiene en hogar temporal,
sin crear cuenta. El refugio revisa el envío en el panel y, al aprobarlo, se
crea la ficha en Mascotas (origen "comunidad"). Las solicitudes de adopción
llegan al refugio, que coordina con el rescatista.
"""
import uuid
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status

import almacen
from fotos import borrar_foto, guardar_foto, slug
from modelos import RescateCambio, RescateNuevo
from seguridad import Limitador, requiere_admin
from tiempo_real import hub

router = APIRouter(prefix="/api/rescates", tags=["Rescates de la comunidad"])
limite = Limitador(maximo=3, segundos=3600)


def _o_404(id_: str) -> dict:
    fila = almacen.rescates.buscar(id_)
    if not fila:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe ese rescate.")
    return fila


@router.post("", status_code=status.HTTP_201_CREATED, summary="Publicar un rescate (se revisa antes)")
async def enviar(req: Request, datos: Annotated[RescateNuevo, Form()], foto: UploadFile = File(...)):
    if datos.sitio_web:
        return {"id": "ok"}
    limite.revisar(req, "Enviaste varios rescates seguidos. Espera un rato o escríbenos por WhatsApp.")

    id_ = uuid.uuid4().hex[:10]
    nuevo = {
        "id": id_,
        "creado": datetime.now().isoformat(timespec="seconds"),
        "estado": "pendiente",
        "nota": "",
        "mascota_id": None,
        **datos.model_dump(mode="json", exclude={"sitio_web", "acepta"}),
        "foto": await guardar_foto(foto, f"rescate-{datos.nombre}"),
    }
    almacen.rescates.agregar(nuevo)
    return {"id": id_}


@router.get("", dependencies=[Depends(requiere_admin)], summary="Ver rescates enviados (admin)")
def listar():
    return sorted(almacen.rescates.leer(), key=lambda r: r["creado"], reverse=True)


@router.post("/{id_}/aprobar", dependencies=[Depends(requiere_admin)], summary="Aprobar y publicar en Mascotas (admin)")
def aprobar(id_: str):
    r = _o_404(id_)
    if r["estado"] == "publicado":
        raise HTTPException(status.HTTP_409_CONFLICT, "Este rescate ya está publicado.")

    usados = {m["id"] for m in almacen.mascotas.leer()}
    base = slug(r["nombre"])
    mascota_id, n = base, 2
    while mascota_id in usados:
        mascota_id, n = f"{base}-{n}", n + 1

    almacen.mascotas.agregar({
        "id": mascota_id,
        "nombre": r["nombre"],
        "especie": r["especie"],
        "sexo": r["sexo"],
        "edad": r["edad"],
        "tamano": r["tamano"],
        "raza": "", "peso": None, "pelaje": None,
        "descripcion": r["descripcion"],
        "historia": r["historia"],
        "notas": f"Está en hogar temporal en {r['distrito']}.",
        "estado": "disponible",
        "modalidad": "adopcion",
        "origen": "comunidad",
        # En la web solo se muestra el primer nombre del rescatista
        "rescatista": r["rescatista_nombre"].split()[0],
        "imagen": r["foto"],
        "recorte": None, "fondo": None, "portada": None,
        "personalidad": {"energia": 3, "carino": 3, "independencia": 3},
        "salud": {k: r[k] for k in ("vacunado", "desparasitado", "esterilizado")},
        "convive": {"ninos": None, "perros": None, "gatos": None},
        "gustos": [],
    })
    hub.avisar("rescate", mascota=mascota_id, mascota_nombre=r["nombre"])
    hub.avisar("mascotas")
    return almacen.rescates.actualizar(id_, {"estado": "publicado", "mascota_id": mascota_id})


@router.patch("/{id_}", dependencies=[Depends(requiere_admin)], summary="Rechazar o anotar (admin)")
def cambiar(id_: str, cambio: RescateCambio):
    r = _o_404(id_)
    if r["estado"] == "publicado" and cambio.estado:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            "Ya está publicado. Para retirarlo, edita o elimina su ficha en Mascotas.")
    return almacen.rescates.actualizar(id_, cambio.model_dump(exclude_none=True))


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Eliminar envío (admin)")
def eliminar(id_: str):
    r = _o_404(id_)
    almacen.rescates.borrar(id_)
    # Si ya se publicó, la foto la usa la ficha de la mascota: no se borra
    if r["estado"] != "publicado":
        borrar_foto(r.get("foto"))
