"""Perdidos y encontrados.

Cualquiera puede enviar un aviso (con foto), pero NO se publica hasta que
el refugio lo aprueba en el panel: así no aparecen spam ni fotos inapropiadas.
"""
import uuid
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status

import almacen
from fotos import borrar_foto, guardar_foto
from modelos import ReporteCambio, ReporteNuevo
from seguridad import Limitador, requiere_admin

router = APIRouter(prefix="/api/reportes", tags=["Perdidos y encontrados"])
limite = Limitador(maximo=3, segundos=1800)

# Lo que se muestra en la web: el nombre de contacto va solo con el primer nombre
_PUBLICOS = ("id", "tipo", "especie", "nombre", "descripcion", "distrito", "fecha", "foto", "estado", "creado")


def _publico(r: dict) -> dict:
    return {**{k: r.get(k) for k in _PUBLICOS},
            "contacto_nombre": r["contacto_nombre"].split()[0],
            "contacto_telefono": r["contacto_telefono"]}


@router.get("", summary="Avisos publicados")
def listar():
    visibles = [r for r in almacen.reportes.leer() if r["estado"] in {"publicado", "resuelto"}]
    return [_publico(r) for r in sorted(visibles, key=lambda r: r["creado"], reverse=True)]


@router.post("", status_code=status.HTTP_201_CREATED, summary="Enviar aviso (se revisa antes de publicarse)")
async def enviar(req: Request, datos: Annotated[ReporteNuevo, Form()], foto: UploadFile | None = File(None)):
    if datos.sitio_web:
        return {"id": "ok"}
    limite.revisar(req, "Enviaste varios avisos seguidos. Espera un rato antes de enviar otro.")

    id_ = uuid.uuid4().hex[:10]
    ruta_foto = await guardar_foto(foto, f"aviso-{id_}") if foto and foto.filename else ""
    nuevo = {
        "id": id_,
        "creado": datetime.now().isoformat(timespec="seconds"),
        "estado": "pendiente",
        **datos.model_dump(mode="json", exclude={"sitio_web", "acepta_publicar"}),
        "foto": ruta_foto,
    }
    almacen.reportes.agregar(nuevo)
    return {"id": id_}


@router.get("/todos", dependencies=[Depends(requiere_admin)], summary="Todos los avisos (admin)")
def todos():
    return sorted(almacen.reportes.leer(), key=lambda r: r["creado"], reverse=True)


@router.patch("/{id_}", dependencies=[Depends(requiere_admin)], summary="Publicar, resolver o rechazar (admin)")
def cambiar(id_: str, cambio: ReporteCambio):
    fila = almacen.reportes.actualizar(id_, cambio.model_dump())
    if not fila:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe ese aviso.")
    return fila


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Eliminar aviso (admin)")
def eliminar(id_: str):
    fila = almacen.reportes.buscar(id_)
    if not fila:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe ese aviso.")
    almacen.reportes.borrar(id_)
    borrar_foto(fila.get("foto"))
