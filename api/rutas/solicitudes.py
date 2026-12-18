import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, status

import almacen
from modelos import EstadoSolicitud, SolicitudCambio, SolicitudNueva
from seguridad import Limitador, requiere_admin
from tiempo_real import hub

router = APIRouter(prefix="/api/solicitudes", tags=["Solicitudes de adopción"])

# Cada persona puede enviar hasta 5 solicitudes cada 10 minutos
limite_envios = Limitador(maximo=5, segundos=600)


@router.post("", status_code=status.HTTP_201_CREATED, summary="Enviar solicitud de adopción")
def enviar(req: Request, solicitud: SolicitudNueva):
    if solicitud.sitio_web:
        # Respuesta normal para no darle pistas al robot, pero no se guarda nada
        return {"id": "ok", "mascota": solicitud.mascota}

    limite_envios.revisar(req, "Enviaste muchas solicitudes seguidas. Intenta de nuevo en unos minutos.")

    mascota = almacen.mascotas.buscar(solicitud.mascota)
    if not mascota or mascota.get("estado") == "adoptado":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Esa mascota ya no está disponible. Elige otra en la lista.")
    if mascota.get("modalidad") == "apadrinamiento":
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            f"{mascota['nombre']} no está en adopción, pero puedes apadrinarla desde su ficha.")

    nueva = {
        "id": uuid.uuid4().hex[:10],
        "fecha": datetime.now().isoformat(timespec="seconds"),
        "estado": "nueva",
        "nota": "",
        **solicitud.model_dump(exclude={"sitio_web"}),
        "mascota_nombre": mascota["nombre"],
    }
    almacen.solicitudes.agregar(nueva)
    hub.avisar("solicitud", mascota=mascota["id"], mascota_nombre=mascota["nombre"])
    return {"id": nueva["id"], "mascota": mascota["nombre"]}


@router.get("", dependencies=[Depends(requiere_admin)], summary="Ver solicitudes (admin)")
def listar(estado: EstadoSolicitud | None = None):
    lista = almacen.solicitudes.leer()
    if estado:
        lista = [s for s in lista if s["estado"] == estado]
    return sorted(lista, key=lambda s: s["fecha"], reverse=True)


@router.patch("/{id_}", dependencies=[Depends(requiere_admin)], summary="Cambiar estado o nota (admin)")
def cambiar(id_: str, cambio: SolicitudCambio):
    actualizada = almacen.solicitudes.actualizar(id_, cambio.model_dump(exclude_none=True))
    if not actualizada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe esa solicitud.")
    return actualizada


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Eliminar solicitud (admin)")
def eliminar(id_: str):
    if not almacen.solicitudes.borrar(id_):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe esa solicitud.")
