"""Actividades, tienda, aliados, guías y directorio: colecciones simples armadas con crud()."""
from datetime import date
from typing import get_args

import almacen
from modelos import (Aliado, AliadoDatos, Evento, EventoDatos, Guia, GuiaDatos, Lugar, LugarDatos, Producto,
                     ProductoDatos, TipoLugar)
from rutas.crud import crud


def _por_fecha(eventos: list[dict]) -> list[dict]:
    # Primero los que vienen (del más cercano al más lejano), al final los pasados
    hoy = date.today().isoformat()
    proximos = sorted((e for e in eventos if e["fecha"] >= hoy), key=lambda e: (e["fecha"], e["hora_inicio"]))
    pasados = sorted((e for e in eventos if e["fecha"] < hoy), key=lambda e: e["fecha"], reverse=True)
    return proximos + pasados


eventos = crud("eventos", almacen.eventos, EventoDatos, Evento, "Actividades", ordenar=_por_fecha)
productos = crud("productos", almacen.productos, ProductoDatos, Producto, "Tienda",
                 ordenar=lambda filas: sorted(filas, key=lambda p: not p["disponible"]))
aliados = crud("aliados", almacen.aliados, AliadoDatos, Aliado, "Aliados")
guias = crud("guias", almacen.guias, GuiaDatos, Guia, "Guías",
             ordenar=lambda filas: sorted(filas, key=lambda g: g["fecha"], reverse=True), id_legible=True)
# En el directorio primero va la salud (veterinarias y emergencias), luego lo demás
_ORDEN_TIPOS = list(get_args(TipoLugar))
lugares = crud("lugares", almacen.lugares, LugarDatos, Lugar, "Directorio",
               ordenar=lambda filas: sorted(filas, key=lambda l: (_ORDEN_TIPOS.index(l["tipo"]), l["nombre"])))
