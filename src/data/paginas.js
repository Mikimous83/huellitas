// Textos de la cabecera y del cierre de cada página interna.
// La clave es el id de la página (el mismo de config/rutas.js).
//   <header data-componente="cabecera" data-pagina="mascotas"></header>
//   <section data-componente="llamado-final" data-pagina="mascotas"></section>
export const paginas = {
  mascotas: {
    cabecera: {
      icono: 'fa-dog',
      titulo: 'Mascotas disponibles',
      texto: 'Todos están vacunados, desparasitados y listos para conocerte.',
      contador: true,                       // "7 amigos esperando un hogar"
    },
    cierre: {
      titulo: '¿Tienes dudas antes de decidir?',
      texto: 'Te explicamos el proceso paso a paso. Es gratis, simple y te acompañamos siempre.',
      boton: { texto: 'Ver cómo adoptar', ruta: 'como-adoptar', icono: 'fa-clipboard-list' },
    },
  },
  'como-adoptar': {
    cabecera: {
      icono: 'fa-clipboard-list',
      titulo: '¿Cómo adoptar?',
      texto: 'Un proceso simple y responsable en solo 4 pasos.',
    },
    cierre: {
      titulo: 'Ya sabes cómo, ahora elige a quién',
      texto: 'Tu nuevo mejor amigo está a solo 4 pasos de llegar a casa.',
      boton: { texto: 'Elegir mi mascota', ruta: 'mascotas', icono: 'fa-paw' },
    },
  },
  'casos-exito': {
    cabecera: {
      icono: 'fa-heart',
      titulo: 'Casos de éxito',
      texto: 'Presiona "Conoce su historia" y descubre cómo encontraron a su familia.',
    },
    cierre: {
      titulo: 'Tu historia puede ser la siguiente',
      texto: 'Hay muchas mascotas esperando a alguien como tú.',
      boton: { texto: 'Conocer mascotas', ruta: 'mascotas', icono: 'fa-paw' },
    },
  },
  faq: {
    cabecera: {
      icono: 'fa-circle-question',
      titulo: 'Preguntas frecuentes',
      texto: 'Resolvemos tus dudas antes de dar el gran paso.',
    },
    cierre: {
      titulo: '¿Listo para adoptar?',
      texto: 'Dale una oportunidad a una mascota que te está esperando.',
      boton: { texto: 'Ver mascotas', ruta: 'mascotas', icono: 'fa-paw' },
    },
  },
  ayudar: {
    cabecera: {
      icono: 'fa-hand-holding-heart',
      titulo: 'Ayúdanos a ayudar',
      texto: 'Dona, apadrina, sé voluntario o comparte. Cada gesto cuenta para una mascota que espera.',
    },
    cierre: {
      titulo: '¿Y si te llevas uno a casa?',
      texto: 'La mejor ayuda es un hogar. Descubre en 1 minuto qué mascota es para ti.',
      boton: { texto: 'Hacer el test', ruta: 'test', icono: 'fa-wand-magic-sparkles' },
    },
  },
  club: {
    cabecera: {
      icono: 'fa-users',
      titulo: 'Club Huellitas',
      texto: 'Con un aporte mensual mantienes el refugio andando. Elige tu nivel o apadrina a una mascota.',
    },
  },
  perdidos: {
    cabecera: {
      icono: 'fa-magnifying-glass-location',
      titulo: 'Perdidos y encontrados',
      texto: 'Publica gratis el aviso de tu mascota perdida o de una que encontraste. Entre todos los ayudamos a volver a casa.',
    },
  },
  actividades: {
    cabecera: {
      icono: 'fa-calendar-days',
      titulo: 'Actividades',
      texto: 'Ferias de adopción, campañas de esterilización y jornadas de voluntariado. ¡Te esperamos!',
    },
    cierre: {
      titulo: '¿Quieres ayudarnos a organizarlas?',
      texto: 'Siempre necesitamos manos extra en las ferias y campañas. Súmate como voluntario.',
      boton: { texto: 'Ver cómo ayudar', ruta: 'ayudar', icono: 'fa-hand-holding-heart' },
    },
  },
  tienda: {
    cabecera: {
      icono: 'fa-bag-shopping',
      titulo: 'Tienda solidaria',
      texto: 'Lleva algo lindo y alimenta a un rescatado. Arma tu bolsa, envía el pedido por WhatsApp y coordinamos la entrega.',
    },
  },
  'publicar-rescate': {
    cabecera: {
      icono: 'fa-house-chimney-medical',
      titulo: 'Publica un rescate',
      texto: '¿Rescataste a un perro o gato y lo tienes en hogar temporal? Publícalo aquí: lo revisamos, lo mostramos a cientos de familias y te ayudamos con la adopción.',
    },
  },
  guias: {
    cabecera: {
      icono: 'fa-book-open',
      titulo: 'Guías Huellitas',
      texto: 'Todo lo que necesitas saber para cuidar bien a tu mascota: primeros días, salud, alimentación y comportamiento.',
    },
    cierre: {
      titulo: '¿Listo para dar el siguiente paso?',
      texto: 'Ya sabes cómo cuidarlo. Ahora descubre qué mascota encaja contigo.',
      boton: { texto: 'Hacer el test', ruta: 'test', icono: 'fa-wand-magic-sparkles' },
    },
  },
  directorio: {
    cabecera: {
      icono: 'fa-map-location-dot',
      titulo: 'Directorio pet friendly',
      texto: 'Veterinarias, emergencias 24 horas, peluquerías y lugares donde tu mascota es bienvenida en Lima. Muchos tienen beneficios para socios del Club.',
    },
    cierre: {
      titulo: '¿Tienes un negocio pet friendly?',
      texto: 'Súmate al directorio y ofrece un beneficio a los socios del Club Huellitas.',
      boton: { texto: 'Escríbenos', ruta: 'contacto', icono: 'fa-paper-plane' },
    },
  },
  contacto: {
    cabecera: {
      icono: 'fa-envelope-open-text',
      titulo: 'Formulario de adopción',
      texto: 'Cuéntanos sobre ti y te contactaremos en menos de 48 horas.',
    },
  },
};
