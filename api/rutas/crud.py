"""Rutas de 'listar / agregar / editar / foto / eliminar' para colecciones simples.

    router = crud("eventos", almacen.eventos, EventoDatos, Evento, "Actividades")

Lo de lectura es público; lo demás pide sesión del panel.
"""
import uuid
from collections.abc import Callable

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel

from almacen import Coleccion
from fotos import borrar_foto, guardar_foto, slug
from seguridad import requiere_admin


def crud(nombre: str, coleccion: Coleccion, Datos: type[BaseModel], Modelo: type[BaseModel], etiqueta: str,
         ordenar: Callable[[list[dict]], list[dict]] | None = None, id_legible: bool = False) -> APIRouter:
    """id_legible=True arma el id desde el título o nombre ('primera-semana-en-casa'), útil para URLs."""
    router = APIRouter(prefix=f"/api/{nombre}", tags=[etiqueta])
    admin = [Depends(requiere_admin)]

    def o_404(id_: str) -> dict:
        fila = coleccion.buscar(id_)
        if not fila:
            raise HTTPException(status.HTTP_404_NOT_FOUND, f"No existe ese registro en {etiqueta.lower()}.")
        return fila

    def nuevo_id(datos: BaseModel) -> str:
        if not id_legible:
            return uuid.uuid4().hex[:8]
        base = slug(getattr(datos, "titulo", None) or getattr(datos, "nombre"))[:60].rstrip("-")
        usados = {f["id"] for f in coleccion.leer()}
        id_, n = base, 2
        while id_ in usados:
            id_, n = f"{base}-{n}", n + 1
        return id_

    @router.get("", response_model=list[Modelo], summary=f"Listar {etiqueta.lower()}")
    def listar():
        filas = coleccion.leer()
        return ordenar(filas) if ordenar else filas

    @router.get("/{id_}", response_model=Modelo, summary="Ver uno")
    def ver(id_: str):
        return o_404(id_)

    @router.post("", response_model=Modelo, status_code=status.HTTP_201_CREATED, dependencies=admin,
                 summary="Agregar (admin)")
    def crear(datos: Datos):
        # mode="json": las fechas se guardan como texto ("2027-01-16") en el JSON
        return coleccion.agregar({"id": nuevo_id(datos), **datos.model_dump(mode="json")})

    @router.put("/{id_}", response_model=Modelo, dependencies=admin, summary="Editar (admin)")
    def editar(id_: str, datos: Datos):
        o_404(id_)
        return coleccion.actualizar(id_, datos.model_dump(mode="json"))

    @router.post("/{id_}/foto", response_model=Modelo, dependencies=admin, summary="Subir foto (admin)")
    async def subir_foto(id_: str, foto: UploadFile = File(...)):
        actual = o_404(id_)
        ruta = await guardar_foto(foto, f"{nombre}-{id_}")
        borrar_foto(actual.get("foto"))
        return coleccion.actualizar(id_, {"foto": ruta})

    @router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin,
                   summary="Eliminar (admin)")
    def eliminar(id_: str):
        fila = o_404(id_)
        coleccion.borrar(id_)
        borrar_foto(fila.get("foto"))

    return router
