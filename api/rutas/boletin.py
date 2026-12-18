"""Suscripción al boletín de novedades (rescates nuevos, ferias, tienda, guías)."""
import csv
import io
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import Response

import almacen
from modelos import Suscripcion
from seguridad import Limitador, requiere_admin

router = APIRouter(prefix="/api/boletin", tags=["Boletín"])
limite = Limitador(maximo=5, segundos=600)


@router.post("", status_code=status.HTTP_201_CREATED, summary="Suscribirse")
def suscribir(req: Request, datos: Suscripcion):
    if datos.sitio_web:
        return {"ok": True}
    limite.revisar(req, "Muchos intentos seguidos. Espera unos minutos.")
    nuevo = {
        "id": uuid.uuid4().hex[:10],
        "fecha": datetime.now().isoformat(timespec="seconds"),
        **datos.model_dump(exclude={"sitio_web"}),
    }
    if not almacen.suscriptores.agregar(nuevo, choca=lambda s: s["correo"] == datos.correo):
        raise HTTPException(status.HTTP_409_CONFLICT, "Ese correo ya está suscrito. ¡Gracias por seguirnos!")
    return {"ok": True}


@router.get("", dependencies=[Depends(requiere_admin)], summary="Ver suscriptores (admin)")
def listar():
    return sorted(almacen.suscriptores.leer(), key=lambda s: s["fecha"], reverse=True)


@router.get("/exportar", dependencies=[Depends(requiere_admin)], summary="Descargar en CSV (admin)")
def exportar():
    salida = io.StringIO()
    hoja = csv.writer(salida)
    hoja.writerow(["correo", "nombre", "intereses", "fecha"])
    for s in listar():
        hoja.writerow([s["correo"], s["nombre"], " ".join(s["intereses"]), s["fecha"]])
    # El BOM hace que Excel abra bien las tildes
    return Response("\ufeff" + salida.getvalue(), media_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": 'attachment; filename="suscriptores.csv"'})


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(requiere_admin)],
               summary="Quitar suscriptor (admin)")
def eliminar(id_: str):
    if not almacen.suscriptores.borrar(id_):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No existe ese suscriptor.")
