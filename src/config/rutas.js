// ÚNICO lugar donde se definen las páginas del sitio.
// Para agregar una página nueva: crea su componente en src/paginas/,
// añade una línea aquí y su <Route> en src/App.jsx.
//   id     → nombre interno (se usa con rutaDe('mascotas'))
//   nombre → texto que se ve en el menú y en el pie
//   ruta   → dirección en el navegador
//   grupo  → submenú donde aparece ('comunidad' o 'ayudar'); sin grupo va suelto
//   icono  → ícono en el submenú
//   menu   → false para que NO salga en el menú de arriba (sí sale en el pie)
export const rutas = [
  { id: 'inicio',       nombre: 'Inicio',          ruta: '/' },
  { id: 'mascotas',     nombre: 'Mascotas',        ruta: '/mascotas' },
  { id: 'como-adoptar', nombre: '¿Cómo adoptar?',  ruta: '/como-adoptar' },

  { id: 'actividades',  nombre: 'Actividades',            ruta: '/actividades', grupo: 'comunidad', icono: 'fa-calendar-days', texto: 'Ferias, campañas y voluntariado' },
  { id: 'perdidos',     nombre: 'Perdidos y encontrados', ruta: '/perdidos',    grupo: 'comunidad', icono: 'fa-magnifying-glass-location', texto: 'Ayuda a que vuelvan a casa' },
  { id: 'casos-exito',  nombre: 'Casos de éxito',         ruta: '/casos-exito', grupo: 'comunidad', icono: 'fa-heart', texto: 'Historias de familias felices' },
  { id: 'publicar-rescate', nombre: 'Publica un rescate',  ruta: '/publicar-rescate', grupo: 'comunidad', icono: 'fa-house-chimney-medical', texto: '¿Rescataste a uno? Te ayudamos a darlo en adopción' },

  { id: 'guias',        nombre: 'Guías',                  ruta: '/guias',      grupo: 'aprende', icono: 'fa-book-open', texto: 'Cuidados, salud y primeros días' },
  { id: 'directorio',   nombre: 'Directorio',             ruta: '/directorio', grupo: 'aprende', icono: 'fa-map-location-dot', texto: 'Veterinarias y lugares pet friendly' },

  { id: 'club',         nombre: 'Club Huellitas',  ruta: '/club',   grupo: 'ayudar', icono: 'fa-users', texto: 'Aporte mensual y padrinos' },
  { id: 'ayudar',       nombre: 'Dona y ayuda',    ruta: '/ayudar', grupo: 'ayudar', icono: 'fa-hand-holding-heart', texto: 'Yape, Plin, voluntariado y más' },
  { id: 'tienda',       nombre: 'Tienda solidaria', ruta: '/tienda', grupo: 'ayudar', icono: 'fa-bag-shopping', texto: 'Cada compra alimenta a un rescatado' },

  { id: 'faq',          nombre: 'Preguntas',       ruta: '/faq', menu: false },
  { id: 'contacto',     nombre: 'Contacto',        ruta: '/contacto' },
  // El test tiene su propio botón destacado en el menú (ver Menu.jsx)
  { id: 'test',         nombre: 'Test: ¿cuál es para ti?', ruta: '/test', menu: false },
];

// Submenús del menú de arriba: aparecen donde está su primera página en la lista
export const grupos = {
  comunidad: 'Comunidad',
  aprende: 'Aprende',
  ayudar: 'Ayudar',
};

// Una guía: rutaGuia('primera-semana-en-casa') → '/guias/primera-semana-en-casa'
export const rutaGuia = (id) => `/guias/${id}`;

// Dirección de una página a partir de su id.
//   rutaDe('contacto', { mascota: 'luna' }) → '/contacto?mascota=luna'
//   rutaDe('casos-exito', {}, 'impacto')     → '/casos-exito#impacto'
export function rutaDe(id, parametros = {}, ancla = '') {
  const pagina = rutas.find((r) => r.id === id);
  if (!pagina) {
    console.warn(`La ruta "${id}" no existe en src/config/rutas.js`);
    return '/';
  }
  const consulta = new URLSearchParams(parametros).toString();
  return pagina.ruta + (consulta ? `?${consulta}` : '') + (ancla ? `#${ancla}` : '');
}

// Ficha de una mascota: rutaMascota('luna') → '/mascotas/luna'
export const rutaMascota = (id) => `/mascotas/${id}`;

// Apadrinar a una mascota: el Club con el nivel "padrino" y la mascota ya elegidos
export const rutaApadrinar = (id) => rutaDe('club', { nivel: 'padrino', mascota: id }, 'unirme');
