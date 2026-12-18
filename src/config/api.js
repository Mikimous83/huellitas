// Dirección de la API (carpeta api/ del proyecto).
// - En desarrollo se deja vacía: Vite reenvía /api y /uploads a la API
//   (ver "proxy" en vite.config.js).
// - Al publicar la web, crea un archivo .env.production en la raíz con:
//     VITE_API_URL=https://mi-api.com
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
