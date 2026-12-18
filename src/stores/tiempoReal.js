import { create } from 'zustand';

// Lo que llega por el WebSocket (ver hooks/useTiempoReal.js).
//   conectado → hay canal en vivo con la API
//   personas  → navegadores conectados ahora mismo
//   eventos   → últimos avisos (visitas, solicitudes, rescates, adopciones)
//   versionMascotas → sube cada vez que cambian las mascotas: ProveedorDatos vuelve a pedirlas
const MAX_EVENTOS = 8;

export const useTiempoRealStore = create((set) => ({
  conectado: false,
  personas: 0,
  eventos: [],
  versionMascotas: 0,
  propios: [],

  setConectado: (conectado) => set({ conectado }),

  // Lo que hace esta misma persona (ej. su visita) no se le anuncia como "alguien…"
  marcarPropio: (clave) => set((s) => ({ propios: [...s.propios, clave].slice(-10) })),

  recibir: (evento) => set((s) => {
    if (evento.tipo === 'conectados') return { personas: evento.total };
    if (evento.tipo === 'mascotas') return { versionMascotas: s.versionMascotas + 1 };
    if (evento.tipo === 'pong') return {};
    const clave = claveEvento(evento);
    if (s.propios.includes(clave)) return { propios: s.propios.filter((p) => p !== clave) };
    const nuevo = { ...evento, id: crypto.randomUUID?.() ?? String(Date.now() + Math.random()), recibido: Date.now() };
    return { eventos: [nuevo, ...s.eventos].slice(0, MAX_EVENTOS) };
  }),
}));

export const claveEvento = (e) => [e.tipo, e.mascota, e.fecha, e.hora].join('|');

// Texto amable para cada evento (no incluye datos de personas: la API no los envía)
export function textoEvento(e) {
  switch (e.tipo) {
    case 'visita': return { icono: 'fa-calendar-check', texto: `Alguien agendó una visita para conocer a ${e.mascota_nombre}` };
    case 'horario_libre': return { icono: 'fa-calendar-plus', texto: `Se liberó un horario para visitar a ${e.mascota_nombre}` };
    case 'solicitud': return { icono: 'fa-heart', texto: `¡Nueva solicitud de adopción para ${e.mascota_nombre}!` };
    case 'rescate': return { icono: 'fa-house-chimney-medical', texto: `${e.mascota_nombre} acaba de llegar: un rescate de la comunidad` };
    case 'adopcion': return { icono: 'fa-house-circle-check', texto: `¡${e.mascota_nombre} encontró un hogar!` };
    default: return null;
  }
}
