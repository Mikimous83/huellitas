"""Guarda y lee las colecciones de la API en archivos JSON (carpeta datos/)."""
import json
import os
import tempfile
import threading
from pathlib import Path

CARPETA_DATOS = Path(__file__).parent / "datos"

# FastAPI atiende las rutas normales en varios hilos: sin este candado, dos
# solicitudes que llegan juntas podrían pisarse al escribir el mismo archivo.
_candado = threading.Lock()


class Coleccion:
    """Una lista de objetos guardada en datos/<nombre>.json."""

    def __init__(self, nombre: str):
        self.nombre = nombre

    @property
    def ruta(self) -> Path:
        # Se calcula en cada uso para que las pruebas puedan apuntar CARPETA_DATOS a una copia
        return CARPETA_DATOS / f"{self.nombre}.json"

    def leer(self) -> list[dict]:
        with _candado:
            return self._leer()

    def _leer(self) -> list[dict]:
        if not self.ruta.exists():
            return []
        return json.loads(self.ruta.read_text(encoding="utf-8"))

    def _escribir(self, filas: list[dict]) -> None:
        # Se escribe en un archivo temporal y luego se reemplaza: si el proceso
        # se corta a la mitad, el JSON original queda intacto.
        CARPETA_DATOS.mkdir(exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=CARPETA_DATOS, suffix=".tmp")
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(filas, f, ensure_ascii=False, indent=2)
        os.replace(tmp, self.ruta)

    def buscar(self, id_: str) -> dict | None:
        return next((f for f in self.leer() if f["id"] == id_), None)

    def agregar(self, fila: dict, choca=None) -> dict | None:
        """Si se pasa `choca(fila_existente)`, no agrega cuando alguna fila choca y devuelve None.

        Se revisa dentro del candado: dos personas que piden el mismo horario a la
        vez no pueden quedarse las dos con él.
        """
        with _candado:
            filas = self._leer()
            if choca and any(choca(f) for f in filas):
                return None
            filas.append(fila)
            self._escribir(filas)
        return fila

    def actualizar(self, id_: str, cambios: dict) -> dict | None:
        with _candado:
            filas = self._leer()
            for fila in filas:
                if fila["id"] == id_:
                    fila.update(cambios)
                    self._escribir(filas)
                    return fila
        return None

    def borrar(self, id_: str) -> bool:
        with _candado:
            filas = self._leer()
            quedan = [f for f in filas if f["id"] != id_]
            if len(quedan) == len(filas):
                return False
            self._escribir(quedan)
        return True


mascotas = Coleccion("mascotas")
solicitudes = Coleccion("solicitudes")
testimonios = Coleccion("testimonios")
club = Coleccion("club")
reportes = Coleccion("reportes")
eventos = Coleccion("eventos")
productos = Coleccion("productos")
aliados = Coleccion("aliados")
visitas = Coleccion("visitas")
rescates = Coleccion("rescates")
guias = Coleccion("guias")
lugares = Coleccion("lugares")
suscriptores = Coleccion("suscriptores")
