from datetime import date

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

import almacen
from fotos import borrar_foto, guardar_foto, slug
from modelos import Especie, EstadoMascota, Mascota, MascotaDatos
from seguridad import requiere_admin
from tiempo_real import hub

# Cualquier cambio en las mascotas (crear, editar, foto, borrar) avisa a las webs
# abiertas para que vuelvan a pedir la lista
router = APIRouter(prefix="/api/mascotas", tags=["Mascotas"])


def _avisar_cambio():
    hub.avisar("mascotas")


def _o_404(id_: str) -> dict:
    m = almacen.mascotas.buscar(id_)
    if not m:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"No existe la mascota '{id_}'.")
    return m


def _id_libre(nombre: str) -> str:
    usados = {m["id"] for m in almacen.mascotas.leer()}
    base = slug(nombre)
    id_, n = base, 2
    while id_ in usados:
        id_, n = f"{base}-{n}", n + 1
    return id_


@router.get("", response_model=list[Mascota], summary="Lista de mascotas")
def listar(especie: Especie | None = None, estado: EstadoMascota | None = None, incluir_adoptadas: bool = False):
    """Por defecto no incluye las ya adoptadas (la web no las muestra)."""
    lista = almacen.mascotas.leer()
    if not incluir_adoptadas and estado != "adoptado":
        lista = [m for m in lista if m.get("estado") != "adoptado"]
    if especie:
        lista = [m for m in lista if m["especie"] == especie]
    if estado:
        lista = [m for m in lista if m.get("estado", "disponible") == estado]
    return lista


@router.get("/{id_}", response_model=Mascota, summary="Ficha de una mascota")
def ver(id_: str):
    return _o_404(id_)


@router.post("", response_model=Mascota, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(requiere_admin)], summary="Agregar mascota (admin)")
def crear(datos: MascotaDatos):
    nueva = {"id": _id_libre(datos.nombre), **datos.model_dump(), "adoptado_el": _adoptado_el(None, datos.estado)}
    fila = almacen.mascotas.agregar(nueva)
    _avisar_cambio()
    return fila


@router.put("/{id_}", response_model=Mascota, dependencies=[Depends(requiere_admin)],
            summary="Editar mascota (admin)")
def editar(id_: str, datos: MascotaDatos):
    actual = _o_404(id_)
    fila = almacen.mascotas.actualizar(id_, {**datos.model_dump(), "adoptado_el": _adoptado_el(actual, datos.estado)})
    if datos.estado == "adoptado" and actual.get("estado") != "adoptado":
        hub.avisar("adopcion", mascota=id_, mascota_nombre=datos.nombre)
    _avisar_cambio()
    return fila


def _adoptado_el(actual: dict | None, estado: str) -> str | None:
    # Fecha en que pasó a "adoptado": con ella se cuentan las cifras en vivo
    if estado != "adoptado":
        return None
    if actual and actual.get("estado") == "adoptado" and actual.get("adoptado_el"):
        return actual["adoptado_el"]
    return date.today().isoformat()


@router.post("/{id_}/foto", response_model=Mascota, dependencies=[Depends(requiere_admin)],
             summary="Subir la foto principal (admin)")
async def subir_foto(id_: str, foto: UploadFile = File(...)):
    actual = _o_404(id_)
    ruta = await guardar_foto(foto, id_)
    borrar_foto(actual.get("imagen"))
    # El recorte y el fondo eran de la foto anterior: ya no coinciden con la nueva
    fila = almacen.mascotas.actualizar(id_, {"imagen": ruta, "recorte": None, "fondo": None, "portada": None})
    _avisar_cambio()
    return fila


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Eliminar mascota (admin)")
def eliminar(id_: str):
    m = _o_404(id_)
    almacen.mascotas.borrar(id_)
    borrar_foto(m.get("imagen"))
    _avisar_cambio()
