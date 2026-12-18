"""Configuración leída del archivo .env (o de variables de entorno)."""
import os
from pathlib import Path

RAIZ = Path(__file__).parent


def _cargar_env(ruta: Path) -> None:
    # Lector mínimo de .env (CLAVE=valor) para no sumar otra dependencia.
    # Las variables que ya existen en el sistema tienen prioridad.
    if not ruta.exists():
        return
    # utf-8-sig: el Bloc de notas y PowerShell 5 a veces guardan el archivo con BOM
    for linea in ruta.read_text(encoding="utf-8-sig").splitlines():
        linea = linea.strip()
        if not linea or linea.startswith("#") or "=" not in linea:
            continue
        clave, valor = linea.split("=", 1)
        os.environ.setdefault(clave.strip(), valor.strip().strip('"').strip("'"))


_cargar_env(RAIZ / ".env")

ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")
CLAVE_SECRETA = os.environ.get("CLAVE_SECRETA", "")
HORAS_SESION = int(os.environ.get("HORAS_SESION", "8"))
CORS_ORIGENES = [o.strip() for o in os.environ.get(
    "CORS_ORIGENES", "http://localhost:5173,http://127.0.0.1:5173"
).split(",") if o.strip()]

# MANTENIMIENTO=1 → la API responde 503 a todo (menos /api/salud) y la web
# muestra un aviso. Útil mientras se copian datos o se actualiza el servidor.
MANTENIMIENTO = os.environ.get("MANTENIMIENTO", "0") == "1"

# Visitas para conocer a una mascota: de lunes a sábado en estas horas,
# desde mañana y hasta VISITA_DIAS días adelante. Una visita por horario y mascota.
VISITA_HORAS = ["10:00", "11:00", "12:00", "15:00", "16:00", "17:00"]
VISITA_DIAS = 21
# Feriados nacionales fijos de Perú (MM-DD): esos días no hay visitas.
# Jueves y Viernes Santo cambian cada año: agrégalos aquí si hace falta.
FERIADOS = {"01-01", "05-01", "06-07", "06-29", "07-23", "07-28", "07-29", "08-06", "08-30", "10-08",
            "11-01", "12-08", "12-09", "12-25"}

CARPETA_FOTOS = RAIZ / "uploads"
MAX_FOTO_MB = 5

if not ADMIN_PASSWORD or not CLAVE_SECRETA:
    raise RuntimeError(
        "Faltan ADMIN_PASSWORD y CLAVE_SECRETA. Copia api/.env.example como api/.env y completa los valores."
    )
