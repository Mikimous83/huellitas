import { API_URL } from '../config/api.js';

// Todo lo que la web le pide a la API pasa por aquí.
//   const lista = await api.mascotas();
//   await api.enviarSolicitud({ nombre, correo, ... });
//
// Si algo sale mal lanza un ErrorApi con:
//   estado  → código HTTP (0 = sin conexión, 504 = tardó demasiado)
//   message → texto listo para mostrar a la persona
//   campos  → { telefono: 'Debe ser...' } cuando la API rechaza datos (422)
//   espera  → segundos que pide esperar la API (429 y 503)
// Los pedidos de lectura (GET) se reintentan solos ante fallos pasajeros.

export class ErrorApi extends Error {
  constructor(mensaje, estado, { campos = {}, espera = 0, referencia = '' } = {}) {
    super(mensaje);
    this.estado = estado;
    this.campos = campos;
    this.espera = espera;
    this.referencia = referencia;
  }

  // ¿Vale la pena reintentar? (sin conexión, gateway, mantenimiento, demora)
  get pasajero() {
    return this.estado === 0 || (this.estado >= 502 && this.estado <= 504);
  }
}

const minutos = (s) => (s >= 90 ? `${Math.ceil(s / 60)} minutos` : `${s} segundos`);

// Mensaje para la persona según el código. Si la API mandó uno propio, se usa ese.
function mensajePara(estado, deLaApi, espera) {
  switch (estado) {
    case 0: return 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';
    case 400: return 'Algo salió mal al enviar los datos. Recarga la página e intenta de nuevo.';
    case 401: return deLaApi || 'Tu sesión venció. Vuelve a ingresar.';
    case 403: return deLaApi || 'No tienes permiso para hacer esto.';
    case 404: return deLaApi || 'No encontramos lo que buscas. Puede que ya no exista.';
    case 409: return deLaApi || 'Eso ya no está disponible.';
    case 413: return deLaApi || 'El archivo es demasiado grande.';
    case 415: return deLaApi || 'Ese tipo de archivo no está permitido.';
    case 422: return 'Revisa los campos marcados.';
    case 429: return `${deLaApi || 'Hiciste demasiados intentos seguidos.'}${espera ? ` Podrás volver a intentarlo en ${minutos(espera)}.` : ''}`;
    case 500: return 'Ocurrió un error en el servidor. Ya quedó registrado; intenta de nuevo en un momento.';
    case 502: return 'El servidor no está respondiendo. Intenta de nuevo en unos minutos.';
    case 503: return `Estamos en mantenimiento.${espera ? ` Volvemos en unos ${minutos(espera)}.` : ' Vuelve en unos minutos.'}`;
    case 504: return 'El servidor tardó demasiado en responder. Intenta de nuevo.';
    default: return deLaApi || `Ocurrió un error inesperado (${estado}).`;
  }
}

// La API dice solo "El formato no es válido": aquí se explica qué formato espera cada campo
const FORMATOS = {
  correo: 'Escribe un correo válido, por ejemplo nombre@correo.com.',
  rescatista_correo: 'Escribe un correo válido, por ejemplo nombre@correo.com.',
  telefono: 'Solo números, espacios y los signos + ( ) -',
  enlace: 'Debe ser una dirección que empiece con https://',
  hora_inicio: 'Usa el formato de 24 horas, por ejemplo 15:30.',
  hora_fin: 'Usa el formato de 24 horas, por ejemplo 15:30.',
};

function camposDesde(campos = {}) {
  return Object.fromEntries(Object.entries(campos).map(([campo, msj]) => [
    campo, msj === 'El formato no es válido.' && FORMATOS[campo] ? FORMATOS[campo] : msj,
  ]));
}

async function errorDesde(res) {
  const cuerpo = await res.json().catch(() => null);
  const e = cuerpo?.error ?? {};
  const espera = Number(res.headers.get('Retry-After')) || 0;
  return new ErrorApi(mensajePara(res.status, e.mensaje, espera), res.status, {
    campos: camposDesde(e.campos),
    espera,
    referencia: e.referencia ?? '',
  });
}

const dormir = (ms) => new Promise((r) => { setTimeout(r, ms); });

async function unIntento(ruta, { metodo, cuerpo, foto, formulario, token, espera }) {
  const cabeceras = {};
  let body;
  if (formulario) {
    body = formulario;                         // FormData armado afuera (campos + foto)
  } else if (foto) {
    body = new FormData();
    body.append('foto', foto);
  } else if (cuerpo !== undefined) {
    body = JSON.stringify(cuerpo);
    cabeceras['Content-Type'] = 'application/json';
  }
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(API_URL + ruta, { method: metodo, headers: cabeceras, body, signal: AbortSignal.timeout(espera) });
  } catch (e) {
    // TimeoutError = pasó el tiempo de espera; cualquier otro = sin conexión
    throw new ErrorApi(mensajePara(e.name === 'TimeoutError' ? 504 : 0), e.name === 'TimeoutError' ? 504 : 0);
  }
  if (!res.ok) throw await errorDesde(res);
  if (res.status === 204) return null;
  return res.headers.get('Content-Type')?.includes('json') ? res.json() : res.blob();
}

async function pedir(ruta, { metodo = 'GET', espera = 8000, ...resto } = {}) {
  // Solo se reintenta lo que no cambia nada (GET): reenviar un POST podría duplicarlo
  const intentos = metodo === 'GET' ? 3 : 1;
  for (let i = 1; ; i++) {
    try {
      return await unIntento(ruta, { metodo, espera, ...resto });
    } catch (e) {
      if (!(e instanceof ErrorApi) || !e.pasajero || i >= intentos) throw e;
      await dormir(i * 800);
    }
  }
}

// Las mismas operaciones para cada colección del panel
const crudDe = (ruta) => ({
  listar: () => pedir(`/api/${ruta}`),
  crear: (token, datos) => pedir(`/api/${ruta}`, { metodo: 'POST', cuerpo: datos, token }),
  editar: (token, id, datos) => pedir(`/api/${ruta}/${id}`, { metodo: 'PUT', cuerpo: datos, token }),
  foto: (token, id, foto) => pedir(`/api/${ruta}/${id}/foto`, { metodo: 'POST', foto, token, espera: 30000 }),
  borrar: (token, id) => pedir(`/api/${ruta}/${id}`, { metodo: 'DELETE', token }),
});

export const api = {
  // Públicas
  mascotas: () => pedir('/api/mascotas', { espera: 4000 }),
  testimonios: () => pedir('/api/testimonios', { espera: 4000 }),
  enviarSolicitud: (solicitud) => pedir('/api/solicitudes', { metodo: 'POST', cuerpo: solicitud }),
  unirseAlClub: (inscripcion) => pedir('/api/club', { metodo: 'POST', cuerpo: inscripcion }),
  reportes: () => pedir('/api/reportes'),
  enviarReporte: (formulario) => pedir('/api/reportes', { metodo: 'POST', formulario, espera: 30000 }),

  horariosDeVisita: (mascota) => pedir(`/api/visitas/horarios/${encodeURIComponent(mascota)}`),
  agendarVisita: (visita) => pedir('/api/visitas', { metodo: 'POST', cuerpo: visita }),
  publicarRescate: (formulario) => pedir('/api/rescates', { metodo: 'POST', formulario, espera: 30000 }),
  suscribirse: (datos) => pedir('/api/boletin', { metodo: 'POST', cuerpo: datos }),
  estadisticas: () => pedir('/api/estadisticas', { espera: 4000 }),

  eventos: crudDe('eventos'),
  productos: crudDe('productos'),
  aliados: crudDe('aliados'),
  guias: { ...crudDe('guias'), ver: (id) => pedir(`/api/guias/${encodeURIComponent(id)}`) },
  lugares: crudDe('lugares'),

  // Panel de administración (necesitan el token del login)
  login: (password) => pedir('/api/auth/login', { metodo: 'POST', cuerpo: { password } }),
  sesionActiva: (token) => pedir('/api/auth/yo', { token }),
  resumen: (token) => pedir('/api/auth/resumen', { token }),

  todasLasMascotas: (token) => pedir('/api/mascotas?incluir_adoptadas=true', { token }),
  crearMascota: (token, datos) => pedir('/api/mascotas', { metodo: 'POST', cuerpo: datos, token }),
  editarMascota: (token, id, datos) => pedir(`/api/mascotas/${id}`, { metodo: 'PUT', cuerpo: datos, token }),
  fotoMascota: (token, id, foto) => pedir(`/api/mascotas/${id}/foto`, { metodo: 'POST', foto, token, espera: 30000 }),
  borrarMascota: (token, id) => pedir(`/api/mascotas/${id}`, { metodo: 'DELETE', token }),

  solicitudes: (token) => pedir('/api/solicitudes', { token }),
  cambiarSolicitud: (token, id, cambio) => pedir(`/api/solicitudes/${id}`, { metodo: 'PATCH', cuerpo: cambio, token }),
  borrarSolicitud: (token, id) => pedir(`/api/solicitudes/${id}`, { metodo: 'DELETE', token }),

  inscripciones: (token) => pedir('/api/club', { token }),
  cambiarInscripcion: (token, id, cambio) => pedir(`/api/club/${id}`, { metodo: 'PATCH', cuerpo: cambio, token }),
  borrarInscripcion: (token, id) => pedir(`/api/club/${id}`, { metodo: 'DELETE', token }),

  todosLosReportes: (token) => pedir('/api/reportes/todos', { token }),
  cambiarReporte: (token, id, cambio) => pedir(`/api/reportes/${id}`, { metodo: 'PATCH', cuerpo: cambio, token }),
  borrarReporte: (token, id) => pedir(`/api/reportes/${id}`, { metodo: 'DELETE', token }),

  visitas: (token) => pedir('/api/visitas', { token }),
  cambiarVisita: (token, id, cambio) => pedir(`/api/visitas/${id}`, { metodo: 'PATCH', cuerpo: cambio, token }),
  borrarVisita: (token, id) => pedir(`/api/visitas/${id}`, { metodo: 'DELETE', token }),

  rescates: (token) => pedir('/api/rescates', { token }),
  aprobarRescate: (token, id) => pedir(`/api/rescates/${id}/aprobar`, { metodo: 'POST', token }),
  cambiarRescate: (token, id, cambio) => pedir(`/api/rescates/${id}`, { metodo: 'PATCH', cuerpo: cambio, token }),
  borrarRescate: (token, id) => pedir(`/api/rescates/${id}`, { metodo: 'DELETE', token }),

  suscriptores: (token) => pedir('/api/boletin', { token }),
  exportarSuscriptores: (token) => pedir('/api/boletin/exportar', { token }),
  borrarSuscriptor: (token, id) => pedir(`/api/boletin/${id}`, { metodo: 'DELETE', token }),

  crearTestimonio: (token, datos) => pedir('/api/testimonios', { metodo: 'POST', cuerpo: datos, token }),
  editarTestimonio: (token, id, datos) => pedir(`/api/testimonios/${id}`, { metodo: 'PUT', cuerpo: datos, token }),
  fotoTestimonio: (token, id, foto) => pedir(`/api/testimonios/${id}/foto`, { metodo: 'POST', foto, token, espera: 30000 }),
  borrarTestimonio: (token, id) => pedir(`/api/testimonios/${id}`, { metodo: 'DELETE', token }),
};
