"""API de Huellitas.

Arrancar (desde la raíz del proyecto):
    npm run api

Documentación interactiva: http://127.0.0.1:8000/docs
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

import errores
from config import CARPETA_FOTOS, CORS_ORIGENES, MANTENIMIENTO
from rutas import (auth, boletin, club, colecciones, estadisticas, mascotas, reportes, rescates, solicitudes,
                   testimonios, tiempo_real, visitas)

app = FastAPI(
    title="API de Huellitas",
    description="Mascotas en adopción, visitas, rescates de la comunidad, solicitudes, club de aportes, "
                "perdidos y encontrados, actividades, tienda, guías, directorio y boletín.",
    version="2.1.0",
)

errores.registrar(app)


@app.middleware("http")
async def mantenimiento(req: Request, siguiente):
    if MANTENIMIENTO and req.url.path.startswith("/api/") and req.url.path != "/api/salud":
        return JSONResponse({"error": {"estado": 503, "mensaje": errores.MENSAJES[503]}}, 503,
                            headers={"Retry-After": "300"})
    return await siguiente(req)


# La web en producción puede vivir en otra dirección que la API: sin esto,
# el navegador bloquearía sus pedidos. (En desarrollo, Vite hace de proxy.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGENES,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Retry-After"],
)

for router in (mascotas.router, solicitudes.router, visitas.router, rescates.router, testimonios.router,
               club.router, reportes.router, colecciones.eventos, colecciones.productos, colecciones.aliados,
               colecciones.guias, colecciones.lugares, boletin.router, estadisticas.router, auth.router,
               tiempo_real.router):
    app.include_router(router)

CARPETA_FOTOS.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=CARPETA_FOTOS), name="uploads")


@app.get("/api/salud", tags=["Estado"], summary="¿La API está encendida?")
def salud():
    return {"ok": True, "mantenimiento": MANTENIMIENTO}
