"""Formato único para todos los errores de la API.

Cualquier error responde así (la web lo lee en src/servicios/api.js):
    {"error": {"estado": 422, "mensaje": "...", "campos": {"telefono": "..."}}}

    400  JSON mal escrito o petición mal formada
    401  sin sesión o sesión vencida (panel)
    403  con sesión, pero sin permiso para esa acción
    404  la ruta o el recurso no existe
    409  choque con algo que ya existe (por ejemplo, un horario de visita ya tomado)
    413  archivo demasiado grande
    415  tipo de archivo no permitido
    422  los datos no cumplen las reglas (con el detalle por campo)
    429  demasiadas peticiones seguidas (con cabecera Retry-After)
    500  error inesperado (con un código de referencia para buscarlo en la consola)
    503  API en mantenimiento (MANTENIMIENTO=1 en el .env)
"""
import logging
import uuid

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

log = logging.getLogger("huellitas")

MENSAJES = {
    400: "La petición está mal formada.",
    401: "Necesitas iniciar sesión.",
    403: "No tienes permiso para hacer esto.",
    404: "No encontramos lo que buscas.",
    405: "Esta acción no está permitida en esta ruta.",
    409: "Eso ya no está disponible.",
    413: "El archivo es demasiado grande.",
    415: "Tipo de archivo no permitido.",
    422: "Revisa los datos enviados.",
    429: "Demasiadas peticiones seguidas. Espera un momento.",
    500: "Ocurrió un error inesperado en el servidor.",
    503: "Estamos en mantenimiento. Vuelve en unos minutos.",
}

# Mensajes de Pydantic traducidos según el tipo de error
_TRADUCCION = {
    "missing": lambda c: "Es obligatorio.",
    "string_too_short": lambda c: f"Debe tener al menos {c['min_length']} caracteres.",
    "string_too_long": lambda c: f"Puede tener como máximo {c['max_length']} caracteres.",
    "string_pattern_mismatch": lambda c: "El formato no es válido.",
    "string_type": lambda c: "Debe ser un texto.",
    "literal_error": lambda c: f"Elige una de estas opciones: {c['expected']}.",
    "greater_than_equal": lambda c: f"Debe ser {c['ge']} o más.",
    "greater_than": lambda c: f"Debe ser mayor que {c['gt']}.",
    "less_than_equal": lambda c: f"Debe ser {c['le']} o menos.",
    "int_parsing": lambda c: "Debe ser un número entero.",
    "float_parsing": lambda c: "Debe ser un número.",
    "bool_parsing": lambda c: "Debe ser sí o no.",
    "date_from_datetime_parsing": lambda c: "La fecha no es válida (usa AAAA-MM-DD).",
    "date_parsing": lambda c: "La fecha no es válida (usa AAAA-MM-DD).",
    "too_long": lambda c: f"Puede tener como máximo {c['max_length']} elementos.",
    "list_type": lambda c: "Debe ser una lista.",
}


_ORIGENES = {"body", "query", "path", "header", "cookie"}


def _cuerpo(estado: int, mensaje: str | None = None, **extra) -> dict:
    return {"error": {"estado": estado, "mensaje": mensaje or MENSAJES.get(estado, "Error."), **extra}}


def _mensaje_campo(err: dict) -> str:
    tipo = err["type"]
    if tipo == "value_error":
        # Los ValueError propios (por ejemplo el del celular) ya vienen en español
        return str(err.get("ctx", {}).get("error", err["msg"]))
    traducir = _TRADUCCION.get(tipo)
    try:
        return traducir(err.get("ctx", {})) if traducir else err["msg"]
    except KeyError:
        return err["msg"]


def registrar(app: FastAPI) -> None:
    @app.exception_handler(StarletteHTTPException)
    async def http(_: Request, exc: StarletteHTTPException):
        mensaje = exc.detail if isinstance(exc.detail, str) else None
        # Los mensajes en inglés de Starlette ("Not Found") se cambian por los nuestros
        if mensaje in {"Not Found", "Method Not Allowed"}:
            mensaje = None
        return JSONResponse(_cuerpo(exc.status_code, mensaje), exc.status_code, headers=getattr(exc, "headers", None))

    @app.exception_handler(RequestValidationError)
    async def validacion(_: Request, exc: RequestValidationError):
        errores = exc.errors()
        if any(e["type"] in {"json_invalid", "model_attributes_type"} for e in errores):
            return JSONResponse(_cuerpo(400, "El cuerpo de la petición no es un JSON válido."), 400)
        campos = {}
        for e in errores:
            # loc = ("body", "telefono") o ("query", "estado"): se usa el último nombre
            # (un error de todo el cuerpo trae solo ("body",) y se muestra como "general")
            campo = next((p for p in reversed(e["loc"]) if isinstance(p, str) and p not in _ORIGENES), "general")
            campos.setdefault(campo, _mensaje_campo(e))
        return JSONResponse(_cuerpo(422, campos=campos), 422)

    @app.exception_handler(Exception)
    async def inesperado(req: Request, exc: Exception):
        referencia = uuid.uuid4().hex[:8]
        log.exception("Error %s en %s %s", referencia, req.method, req.url.path)
        return JSONResponse(_cuerpo(500, referencia=referencia), 500)
