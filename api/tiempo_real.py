"""Tiempo real con WebSockets.

Cada navegador abierto en la web se conecta a /api/ws. Cuando pasa algo
(alguien agenda una visita, se publica un rescate, se edita una mascota) la
API avisa a todos al instante, sin que tengan que recargar.

Solo se envían datos públicos: nombres de mascotas, fechas y horas. Nunca
nombres, teléfonos ni correos de personas.
"""
import asyncio
import json
import logging

from fastapi import WebSocket

log = logging.getLogger("huellitas")
MAX_CONEXIONES = 500


class Hub:
    def __init__(self):
        self.clientes: set[WebSocket] = set()
        self.loop: asyncio.AbstractEventLoop | None = None

    async def conectar(self, ws: WebSocket) -> bool:
        if len(self.clientes) >= MAX_CONEXIONES:
            await ws.close(code=1013)              # "inténtalo más tarde"
            return False
        await ws.accept()
        self.loop = asyncio.get_running_loop()
        self.clientes.add(ws)
        await self.difundir({"tipo": "conectados", "total": len(self.clientes)})
        return True

    async def desconectar(self, ws: WebSocket) -> None:
        self.clientes.discard(ws)
        await self.difundir({"tipo": "conectados", "total": len(self.clientes)})

    async def difundir(self, evento: dict) -> None:
        texto = json.dumps(evento, ensure_ascii=False)
        for ws in list(self.clientes):
            try:
                await ws.send_text(texto)
            except Exception:                      # conexión caída a medio envío
                self.clientes.discard(ws)

    def avisar(self, tipo: str, **datos) -> None:
        """Para usar desde las rutas normales (corren en otros hilos, no en el bucle async)."""
        if not self.loop or not self.clientes:
            return
        try:
            asyncio.run_coroutine_threadsafe(self.difundir({"tipo": tipo, **datos}), self.loop)
        except RuntimeError:                       # el servidor se está apagando
            log.warning("No se pudo avisar el evento %s", tipo)


hub = Hub()
