import { useEffect } from 'react';
import { API_URL } from '../config/api.js';
import { useTiempoRealStore } from '../stores/tiempoReal.js';

// Abre el WebSocket con la API y pasa cada evento al store de tiempo real.
// Si la conexión se cae, reintenta con espera creciente (1 s, 2 s, 4 s… hasta 30 s).
// Se usa una sola vez, en App.jsx.
export function direccionWs() {
  if (API_URL) return `${API_URL.replace(/^http/, 'ws')}/api/ws`;
  return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/ws`;
}

export function useTiempoReal() {
  useEffect(() => {
    const { recibir, setConectado } = useTiempoRealStore.getState();
    let ws = null;
    let intento = 0;
    let reconexion = null;
    let latido = null;
    let activo = true;

    const conectar = () => {
      if (!activo || typeof WebSocket === 'undefined') return;
      ws = new WebSocket(direccionWs());
      ws.onopen = () => {
        intento = 0;
        setConectado(true);
        // Algunos proxies cierran conexiones calladas: un "ping" cada 25 s la mantiene viva
        latido = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send('ping'), 25_000);
      };
      ws.onmessage = (m) => {
        try {
          recibir(JSON.parse(m.data));
        } catch {
          // mensaje que no es JSON: se ignora
        }
      };
      ws.onclose = () => {
        setConectado(false);
        clearInterval(latido);
        if (!activo) return;
        const espera = Math.min(30_000, 1000 * 2 ** intento++);
        reconexion = setTimeout(conectar, espera);
      };
    };

    conectar();
    return () => {
      activo = false;
      clearTimeout(reconexion);
      clearInterval(latido);
      ws?.close();
    };
  }, []);
}
