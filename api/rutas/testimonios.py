import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

import almacen
from fotos import borrar_foto, guardar_foto
from modelos import Testimonio, TestimonioDatos
from seguridad import requiere_admin

router = APIRouter(prefix="/api/testimonios", tags=["Casos de éxito"])


def _o_404(id_: str) -> dict:
    t = almacen.testimonios.buscar(id_)
    if not t:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe esa historia.")
    return t


@router.get("", response_model=list[Testimonio], summary="Historias de familias que adoptaron")
def listar():
    return almacen.testimonios.leer()


@router.post("", response_model=Testimonio, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(requiere_admin)], summary="Agregar historia (admin)")
def crear(datos: TestimonioDatos):
    return almacen.testimonios.agregar({"id": uuid.uuid4().hex[:8], **datos.model_dump()})


@router.put("/{id_}", response_model=Testimonio, dependencies=[Depends(requiere_admin)],
            summary="Editar historia (admin)")
def editar(id_: str, datos: TestimonioDatos):
    _o_404(id_)
    return almacen.testimonios.actualizar(id_, datos.model_dump())


@router.post("/{id_}/foto", response_model=Testimonio, dependencies=[Depends(requiere_admin)],
             summary="Subir foto de la historia (admin)")
async def subir_foto(id_: str, foto: UploadFile = File(...)):
    actual = _o_404(id_)
    ruta = await guardar_foto(foto, actual["mascota"])
    borrar_foto(actual.get("foto"))
    return almacen.testimonios.actualizar(id_, {"foto": ruta})


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Eliminar historia (admin)")
def eliminar(id_: str):
    t = _o_404(id_)
    almacen.testimonios.borrar(id_)
    borrar_foto(t.get("foto"))
