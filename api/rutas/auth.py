from fastapi import APIRouter, Depends, HTTPException, Request, status

import almacen
from modelos import Login
from seguridad import Limitador, crear_token, password_correcta, requiere_admin

router = APIRouter(prefix="/api/auth", tags=["Administración"])

# Frena a quien intente adivinar la contraseña: 8 intentos cada 5 minutos por IP
limite_login = Limitador(maximo=8, segundos=300)


@router.post("/login", summary="Ingresar al panel")
def login(req: Request, datos: Login):
    limite_login.revisar(req, "Demasiados intentos. Espera 5 minutos e intenta de nuevo.")
    if not password_correcta(datos.password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Contraseña incorrecta.")
    token, vence = crear_token()
    return {"token": token, "vence": vence}


@router.get("/yo", dependencies=[Depends(requiere_admin)], summary="¿La sesión sigue activa?")
def yo():
    return {"ok": True}


@router.get("/resumen", dependencies=[Depends(requiere_admin)], summary="Pendientes para el panel")
def resumen():
    def cuantos(coleccion, estado):
        return sum(1 for f in coleccion.leer() if f["estado"] == estado)

    return {
        "solicitudes": cuantos(almacen.solicitudes, "nueva"),
        "club": cuantos(almacen.club, "nueva"),
        "reportes": cuantos(almacen.reportes, "pendiente"),
        "visitas": cuantos(almacen.visitas, "pendiente"),
        "rescates": cuantos(almacen.rescates, "pendiente"),
    }
