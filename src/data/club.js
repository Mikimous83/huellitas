// Niveles del Club Huellitas (aporte mensual). Página /club.
// Cambia montos, textos y beneficios por los reales del refugio.
//   id          → se guarda en la inscripción (solo letras minúsculas)
//   monto       → soles al mes (null = la persona elige)
//   conMascota  → el nivel incluye elegir una mascota para apadrinar
//   destacado   → se muestra resaltado como "el más elegido"
export const niveles = [
  {
    id: 'amigo',
    nombre: 'Amigo',
    monto: 15,
    icono: 'fa-seedling',
    impacto: 'Cubre agua, luz y la limpieza diaria del refugio.',
    beneficios: ['Boletín cada 2 meses con las novedades', 'Tu nombre en el muro de amigos'],
  },
  {
    id: 'rescatista',
    nombre: 'Rescatista',
    monto: 35,
    icono: 'fa-shield-dog',
    impacto: 'Financia el rescate y la esterilización de 1 animal al mes.',
    beneficios: ['Todo lo del nivel Amigo', '10% de descuento en la tienda solidaria'],
  },
  {
    id: 'guardian',
    nombre: 'Guardián',
    monto: 60,
    icono: 'fa-medal',
    destacado: true,
    impacto: 'Financia el rescate y la esterilización de 2 animales al mes.',
    beneficios: ['Todo lo anterior', 'Un taller virtual cada 3 meses (adiestramiento, primeros auxilios)'],
  },
  {
    id: 'padrino',
    nombre: 'Padrino',
    monto: 100,
    icono: 'fa-crown',
    conMascota: true,
    impacto: 'Comida, veterinario y cuidados de la mascota que tú eliges.',
    beneficios: ['Fotos y videos de tu ahijado cada mes', 'Una videollamada con tu ahijado', 'Kit de bienvenida: polo y stickers'],
  },
  {
    id: 'libre',
    nombre: 'Monto libre',
    monto: null,
    icono: 'fa-heart',
    impacto: 'Tú decides cuánto; nosotros lo convertimos en rescates.',
    beneficios: ['Boletín cada 2 meses', 'Beneficios según el monto que elijas'],
  },
];

export const preguntasClub = [
  {
    pregunta: '¿Cómo pago mi aporte mensual?',
    respuesta: 'Después de inscribirte te escribimos por WhatsApp para coordinar: puedes yapear, plinear o hacer una transferencia cada mes.',
  },
  {
    pregunta: '¿Puedo cambiar de nivel o darme de baja?',
    respuesta: 'Sí, cuando quieras y sin explicaciones. Solo escríbenos por WhatsApp o correo.',
  },
  {
    pregunta: '¿Cómo sé en qué se usa mi aporte?',
    respuesta: 'Cada 2 meses enviamos un boletín con los rescates, gastos veterinarios y adopciones del periodo.',
  },
  {
    pregunta: 'Si apadrino, ¿la mascota es mía?',
    respuesta: 'Tu ahijado sigue en el refugio (o en adopción), pero tú cubres sus cuidados y recibes sus novedades. Si se adopta, te contamos la buena noticia y eliges a otro.',
  },
];
