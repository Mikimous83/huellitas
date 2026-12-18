import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, status

import almacen
from modelos import InscripcionCambio, InscripcionNueva
from seguridad import Limitador, requiere_admin

router = APIRouter(prefix="/api/club", tags=["Club Huellitas"])
limite = Limitador(maximo=5, segundos=600)


@router.post("", status_code=status.HTTP_201_CREATED, summary="Unirse al club o apadrinar")
def inscribir(req: Request, datos: InscripcionNueva):
    if datos.sitio_web:
        return {"id": "ok"}
    limite.revisar(req, "Enviaste muchas inscripciones seguidas. Intenta de nuevo en unos minutos.")

    nombre_mascota = ""
    if datos.mascota:
        m = almacen.mascotas.buscar(datos.mascota)
        if not m or m.get("estado") == "adoptado":
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Esa mascota ya no está en el refugio. Elige otra para apadrinar.")
        nombre_mascota = m["nombre"]

    nueva = {
        "id": uuid.uuid4().hex[:10],
        "fecha": datetime.now().isoformat(timespec="seconds"),
        "estado": "nueva",
        "nota": "",
        **datos.model_dump(exclude={"sitio_web"}),
        "mascota_nombre": nombre_mascota,
    }
    almacen.club.agregar(nueva)
    return {"id": nueva["id"]}


@router.get("", dependencies=[Depends(requiere_admin)], summary="Ver inscripciones (admin)")
def listar():
    return sorted(almacen.club.leer(), key=lambda i: i["fecha"], reverse=True)


@router.patch("/{id_}", dependencies=[Depends(requiere_admin)], summary="Cambiar estado o nota (admin)")
def cambiar(id_: str, cambio: InscripcionCambio):
    fila = almacen.club.actualizar(id_, cambio.model_dump(exclude_none=True))
    if not fila:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe esa inscripción.")
    return fila


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Eliminar inscripción (admin)")
def eliminar(id_: str):
    if not almacen.club.borrar(id_):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe esa inscripción.")
