"""Cifras en vivo para Inicio y Casos de éxito.

La web suma estas cifras a las históricas (src/data/estadisticas.js):
cada mascota que se marca como adoptada en el panel cuenta desde ese día.
"""
from collections import Counter

from fastapi import APIRouter

import almacen

router = APIRouter(prefix="/api/estadisticas", tags=["Estado"])


@router.get("", summary="Cifras calculadas con los datos actuales")
def cifras():
    mascotas = almacen.mascotas.leer()
    adoptadas = [m for m in mascotas if m.get("estado") == "adoptado" and m.get("adoptado_el")]
    activas = [m for m in mascotas if m.get("estado") != "adoptado"]
    return {
        "esperando": sum(1 for m in activas if m.get("modalidad", "adopcion") == "adopcion"),
        "apadrinamiento": sum(1 for m in activas if m.get("modalidad") == "apadrinamiento"),
        "comunidad": sum(1 for m in activas if m.get("origen") == "comunidad"),
        "socios": sum(1 for s in almacen.club.leer() if s["estado"] == "activa"),
        "adopciones_por_anio": dict(Counter(int(m["adoptado_el"][:4]) for m in adoptadas)),
        "adopciones_por_especie": dict(Counter(m["especie"] for m in adoptadas)),
    }
