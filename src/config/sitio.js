// Datos generales del sitio. Cámbialos aquí y se actualizan en todas las páginas.
export const sitio = {
  nombre: 'Huellitas',
  eslogan: 'Cada mascota merece un hogar lleno de amor.',
  correo: 'adopciones@huellitas.pe',
  telefono: '+51 987 654 321',
  direccion: 'Lima, Perú',
  horario: 'Lun a Sáb, 9:00 a.m. – 6:00 p.m.',

  // Número de WhatsApp SOLO con dígitos y código de país (51 = Perú).
  // Lo usan los botones "Enviar por WhatsApp" del formulario, las fichas y la página Ayudar.
  whatsapp: '51987654321',

  // Dónde recibir donaciones (página Ayudar). Cambia los datos por los reales.
  // Si no usas alguno, borra su línea y desaparece de la página.
  donaciones: [
    { nombre: 'Yape', dato: '987 654 321', titular: 'Huellitas Perú', icono: 'fa-mobile-screen-button' },
    { nombre: 'Plin', dato: '987 654 321', titular: 'Huellitas Perú', icono: 'fa-mobile-screen' },
  ],

  // Tienda solidaria: reglas del delivery y del descuento del Club (página Tienda y bolsa)
  tienda: {
    deliveryGratisDesde: 120,      // soles
    costoDelivery: 10,             // si no llega al mínimo
    descuentoClub: 10,             // % para socios del Club Huellitas (se verifica por WhatsApp)
  },

  // Redes sociales: cambia "#" por el enlace real de cada cuenta.
  // Si no tienes alguna, borra su línea y desaparece del pie de página.
  // icono: clases del ícono de Font Awesome (https://fontawesome.com/icons)
  redes: [
    { nombre: 'Facebook',  icono: 'fa-brands fa-facebook-f', url: '#' },
    { nombre: 'Instagram', icono: 'fa-brands fa-instagram',  url: '#' },
    { nombre: 'TikTok',    icono: 'fa-brands fa-tiktok',     url: '#' },
    { nombre: 'WhatsApp',  icono: 'fa-brands fa-whatsapp',   url: 'https://wa.me/51987654321' },
  ],
};
