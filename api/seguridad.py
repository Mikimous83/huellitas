"""Sesión del panel de administración: token firmado con la clave secreta."""
import base64
import hashlib
import hmac
import time
from collections import defaultdict, deque

from fastapi import Header, HTTPException, Request, status

from config import ADMIN_PASSWORD, CLAVE_SECRETA, HORAS_SESION


def _firma(texto: str) -> str:
    return hmac.new(CLAVE_SECRETA.encode(), texto.encode(), hashlib.sha256).hexdigest()


def crear_token() -> tuple[str, int]:
    vence = int(time.time()) + HORAS_SESION * 3600
    carga = base64.urlsafe_b64encode(f"admin:{vence}".encode()).decode()
    return f"{carga}.{_firma(carga)}", vence


def token_valido(token: str) -> bool:
    try:
        carga, firma = token.split(".")
        _, vence = base64.urlsafe_b64decode(carga).decode().split(":")
    except ValueError:
        return False
    return hmac.compare_digest(firma, _firma(carga)) and int(vence) > time.time()


def password_correcta(intento: str) -> bool:
    return hmac.compare_digest(intento.encode(), ADMIN_PASSWORD.encode())


def requiere_admin(authorization: str = Header(default="")) -> None:
    """Dependencia de FastAPI: deja pasar solo con 'Authorization: Bearer <token>' válido."""
    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Necesitas iniciar sesión en el panel.",
                            headers={"WWW-Authenticate": "Bearer"})
    if not token_valido(token):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Tu sesión venció o no es válida. Vuelve a ingresar.",
                            headers={"WWW-Authenticate": "Bearer"})


class Limitador:
    """Cuenta intentos por IP en una ventana de tiempo (en memoria)."""

    creados: list["Limitador"] = []

    def __init__(self, maximo: int, segundos: int):
        self.maximo = maximo
        self.segundos = segundos
        self._intentos: dict[str, deque] = defaultdict(deque)
        Limitador.creados.append(self)

    def reiniciar(self) -> None:
        self._intentos.clear()

    def revisar(self, req: Request, mensaje: str) -> None:
        ip = req.client.host if req.client else "?"
        ahora = time.time()
        cola = self._intentos[ip]
        while cola and ahora - cola[0] > self.segundos:
            cola.popleft()
        if len(cola) >= self.maximo:
            # Retry-After: segundos hasta que se libere el intento más antiguo
            espera = int(self.segundos - (ahora - cola[0])) + 1
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, mensaje, headers={"Retry-After": str(espera)})
        cola.append(ahora)
