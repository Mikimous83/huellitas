"""Subida de fotos (mascotas e historias) a la carpeta uploads/.

Se guardan como 'uploads/<nombre>' y la API las sirve en /uploads/<nombre>.
"""
import re
import unicodedata
import uuid

from fastapi import HTTPException, UploadFile, status

from config import CARPETA_FOTOS, MAX_FOTO_MB

# Se mira el contenido real del archivo, no solo la extensión que manda el navegador.
_FIRMAS = {
    b"\xff\xd8\xff": ".jpg",
    b"\x89PNG\r\n\x1a\n": ".png",
}


def _extension(cabecera: bytes) -> str | None:
    if cabecera[:4] == b"RIFF" and cabecera[8:12] == b"WEBP":
        return ".webp"
    return next((ext for firma, ext in _FIRMAS.items() if cabecera.startswith(firma)), None)


def slug(texto: str) -> str:
    """'Señor Bigotes' → 'senor-bigotes'"""
    sin_tildes = unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", sin_tildes.lower()).strip("-") or "foto"


async def guardar_foto(archivo: UploadFile, prefijo: str) -> str:
    contenido = await archivo.read(MAX_FOTO_MB * 1024 * 1024 + 1)
    if len(contenido) > MAX_FOTO_MB * 1024 * 1024:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, f"La foto pesa más de {MAX_FOTO_MB} MB.")
    ext = _extension(contenido[:12])
    if not ext:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Sube una foto JPG, PNG o WEBP.")

    CARPETA_FOTOS.mkdir(exist_ok=True)
    nombre = f"{slug(prefijo)}-{uuid.uuid4().hex[:8]}{ext}"
    (CARPETA_FOTOS / nombre).write_bytes(contenido)
    return f"uploads/{nombre}"


def borrar_foto(ruta: str | None) -> None:
    # Solo se borran fotos subidas por la API; las de la web (img/...) no se tocan.
    if ruta and ruta.startswith("uploads/"):
        (CARPETA_FOTOS / ruta.removeprefix("uploads/")).unlink(missing_ok=True)

