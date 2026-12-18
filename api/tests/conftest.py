import os
import shutil
import sys
from pathlib import Path

import pytest

RAIZ_API = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ_API))

# Antes de importar la app: config.py no pisa variables que ya existen
os.environ["ADMIN_PASSWORD"] = "clave-de-prueba"
os.environ["CLAVE_SECRETA"] = "secreto-de-prueba"

from fastapi.testclient import TestClient  # noqa: E402

import almacen  # noqa: E402
from main import app  # noqa: E402
from seguridad import Limitador  # noqa: E402


@pytest.fixture(autouse=True)
def datos_aislados(tmp_path, monkeypatch):
    """Cada prueba trabaja sobre una copia de datos/: los JSON reales nunca se tocan."""
    copia = tmp_path / "datos"
    shutil.copytree(RAIZ_API / "datos", copia)
    monkeypatch.setattr(almacen, "CARPETA_DATOS", copia)
    for limitador in Limitador.creados:
        limitador.reiniciar()
    yield copia


@pytest.fixture
def cliente():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def admin(cliente):
    token = cliente.post("/api/auth/login", json={"password": "clave-de-prueba"}).json()["token"]
    return {"Authorization": f"Bearer {token}"}
