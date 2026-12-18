from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from tiempo_real import hub

router = APIRouter(tags=["Tiempo real"])


@router.websocket("/api/ws")
async def conexion(ws: WebSocket):
    """Canal en vivo: la web escucha aquí los eventos que envía hub.avisar()."""
    if not await hub.conectar(ws):
        return
    try:
        while True:
            # El navegador manda "ping" cada cierto tiempo para mantener viva la conexión
            if await ws.receive_text() == "ping":
                await ws.send_text('{"tipo":"pong"}')
    except WebSocketDisconnect:
        await hub.desconectar(ws)
