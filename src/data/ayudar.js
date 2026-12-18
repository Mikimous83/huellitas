// Contenido de la página Ayudar (/ayudar).

// Formas de ayudar (tarjetas).
//   whatsapp → mensaje que se envía al tocar el botón
//   ruta     → en vez de WhatsApp, lleva a una página de la web (id de config/rutas.js)
export const formas = [
  {
    id: 'apadrinar',
    icono: 'fa-hand-holding-heart',
    titulo: 'Apadrina',
    texto: '¿No puedes adoptar? Elige una mascota y ayúdala cada mes con su comida y cuidados. Te enviamos fotos y novedades.',
    boton: 'Elegir ahijado',
    ruta: 'club',
    parametros: { nivel: 'padrino' },
  },
  {
    id: 'tienda',
    icono: 'fa-bag-shopping',
    titulo: 'Compra solidario',
    texto: 'Polos, tazas, tomatodos y más. Todo lo recaudado va directo a comida y vacunas.',
    boton: 'Ir a la tienda',
    ruta: 'tienda',
  },
  {
    id: 'voluntario',
    icono: 'fa-people-group',
    titulo: 'Sé voluntario',
    texto: 'Paseos, baños, ferias de adopción, fotos para redes… Si tienes unas horas libres, te necesitamos.',
    boton: 'Unirme',
    whatsapp: '¡Hola! Quiero ser voluntario en Huellitas 🙌',
  },
  {
    id: 'hogar-temporal',
    icono: 'fa-house-chimney',
    titulo: 'Hogar temporal',
    texto: 'Recibe a una mascota en tu casa mientras encuentra familia. Nosotros cubrimos la comida y el veterinario.',
    boton: 'Ofrecer mi hogar',
    whatsapp: '¡Hola! Me gustaría ser hogar temporal para una mascota 🏠',
  },
  {
    id: 'difundir',
    icono: 'fa-bullhorn',
    titulo: 'Difunde',
    texto: 'Comparte a nuestras mascotas en tus redes. Cada publicación puede ser la que le encuentre un hogar.',
    boton: null,               // usa el botón de compartir
  },
];

// Calculadora "¿Qué logra tu donación?".
// Cambia los montos y textos por los costos reales del refugio.
export const montosDonacion = [10, 20, 50, 100, 200];

export const logros = [
  { desde: 10, icono: 'fa-bowl-food', texto: 'una semana de comida para un gatito' },
  { desde: 20, icono: 'fa-bowl-food', texto: 'una semana de comida para un perrito' },
  { desde: 50, icono: 'fa-syringe', texto: 'las vacunas completas de una mascota' },
  { desde: 100, icono: 'fa-stethoscope', texto: 'una esterilización' },
  { desde: 200, icono: 'fa-house-medical', texto: 'un mes de cuidados para un rescate recién llegado' },
];
