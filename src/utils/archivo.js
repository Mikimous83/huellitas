import { API_URL } from '../config/api.js';

// Dirección completa de una foto.
//   'img/mascotas/luna.jpg' → foto de la carpeta public/ de la web
//   'uploads/luna-1a2b.jpg' → foto subida desde el panel (la guarda la API)
//   'https://...'           → foto de internet, tal cual
export function archivo(ruta) {
  if (!ruta || /^https?:\/\//.test(ruta)) return ruta;
  if (ruta.startsWith('uploads/')) return `${API_URL}/${ruta}`;
  return import.meta.env.BASE_URL + ruta;
}
