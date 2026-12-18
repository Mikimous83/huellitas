// Conocimiento del asistente: preguntas que entiende y lo que responde.
//
// Cada tema tiene:
//   palabras  → si el mensaje contiene alguna, se elige este tema
//               (en minúsculas y SIN tildes: "cuanto", no "cuánto")
//   respuesta → función que recibe { sitio } y devuelve el texto (puede llevar HTML)
//   acciones  → (opcional) botones debajo de la respuesta:
//               { texto, pregunta }  → al tocarlo, se pregunta eso
//               { texto, ruta }      → enlace a una página (id de config/rutas.js)
//
// Para enseñarle algo nuevo al asistente, copia un bloque y cambia sus datos.
// (Las recomendaciones y fichas de mascotas se arman solas desde data/mascotas.js)

import { estadisticas } from './estadisticas.js';
import { requisitos } from './adopcion.js';

const numero = (n) => n.toLocaleString('es-PE');

export const sugerenciasIniciales = [
  { texto: '¿Qué mascotas hay?', pregunta: '¿Qué mascotas hay disponibles?' },
  { texto: 'Recomiéndame una', pregunta: 'Recomiéndame una mascota' },
  { texto: 'Hacer el test', ruta: 'test' },
  { texto: 'Requisitos', pregunta: '¿Cuáles son los requisitos?' },
  { texto: '¿Cuesta algo?', pregunta: '¿Adoptar cuesta algo?' },
  { texto: 'Horario', pregunta: '¿Cuál es su horario?' },
];

export const temas = [
  {
    palabras: ['test', 'quiz', 'compatib', 'alma gemela', 'ideal para mi', 'cual es para mi'],
    respuesta: () => '¡Tenemos un test de 1 minuto! Respondes 6 preguntas sobre tu estilo de vida y te digo con qué mascota tienes más química.',
    acciones: [{ texto: 'Hacer el test', ruta: 'test' }],
  },
  {
    palabras: ['donar', 'donacion', 'apadrin', 'voluntari', 'hogar temporal', 'como ayudo', 'quiero ayudar', 'yape', 'plin'],
    respuesta: () => 'Puedes ayudar donando por Yape o Plin, apadrinando a una mascota, siendo voluntario u ofreciendo un hogar temporal. ¡Todo suma!',
    acciones: [{ texto: 'Ver cómo ayudar', ruta: 'ayudar' }],
  },
  {
    palabras: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches', 'hey', 'que tal'],
    respuesta: () => '¡Hola! Qué gusto saludarte. ¿Buscas una mascota o tienes alguna duda sobre la adopción?',
    acciones: sugerenciasIniciales,
  },
  {
    palabras: ['gracias', 'genial', 'perfecto', 'chevere', 'bacan', 'excelente', 'super'],
    respuesta: () => '¡Con mucho gusto! Si quieres, puedo ayudarte con algo más.',
    acciones: [
      { texto: 'Ver mascotas', ruta: 'mascotas' },
      { texto: 'Quiero adoptar', ruta: 'contacto' },
    ],
  },
  {
    palabras: ['adios', 'chau', 'hasta luego', 'nos vemos'],
    respuesta: () => '¡Hasta pronto! Ojalá encuentres a tu mejor amigo muy pronto.',
  },
  {
    palabras: ['cuesta', 'costo', 'precio', 'pagar', 'pago', 'gratis', 'cobran', 'dinero', 'soles'],
    respuesta: () => '<strong>Adoptar es totalmente gratis.</strong> Solo te pedimos el compromiso de cuidar a tu mascota y mantener sus vacunas al día.',
    acciones: [{ texto: '¿Cuáles son los requisitos?', pregunta: 'Requisitos' }],
  },
  {
    palabras: ['vacuna', 'desparasit', 'esteriliz', 'castra', 'sano', 'salud', 'enferm', 'veterinari'],
    respuesta: () => 'Todas nuestras mascotas se entregan <strong>vacunadas, desparasitadas</strong> y, según su edad, <strong>esterilizadas</strong>.',
  },
  {
    palabras: ['cuanto tarda', 'cuanto demora', 'cuanto tiempo', 'demora', 'rapido', 'cuantos dias'],
    respuesta: () => 'Normalmente el proceso toma <strong>entre 3 y 7 días</strong>, desde que envías tu solicitud hasta que la mascota llega a casa.',
  },
  {
    palabras: ['requisito', 'que necesito', 'documento', 'dni', 'papeles', 'que piden', 'mayor de edad'],
    // La lista sale de data/adopcion.js (la misma de la página "¿Cómo adoptar?")
    respuesta: () => `Los requisitos son:
      <ul>${requisitos.map((r) => `<li>${r}</li>`).join('')}</ul>`,
    acciones: [{ texto: 'Ver el proceso', ruta: 'como-adoptar' }],
  },
  {
    palabras: ['como adopto', 'como adoptar', 'como puedo adoptar', 'pasos', 'proceso', 'que tengo que hacer', 'que debo hacer'],
    respuesta: () => `Son solo 4 pasos:
      <ol>
        <li><strong>Elige</strong> a tu mascota.</li>
        <li><strong>Solicita</strong> la adopción con el formulario.</li>
        <li><strong>Conócelo</strong> en una visita.</li>
        <li><strong>Llévalo a casa</strong>.</li>
      </ol>`,
    acciones: [
      { texto: 'Elegir mascota', ruta: 'mascotas' },
      { texto: 'Ir al formulario', ruta: 'contacto' },
    ],
  },
  {
    palabras: ['horario', 'que hora', 'abren', 'atienden', 'atencion'],
    respuesta: ({ sitio }) => `Atendemos <strong>${sitio.horario}</strong>.`,
    acciones: [{ texto: 'Datos de contacto', pregunta: 'Contacto' }],
  },
  {
    palabras: ['contacto', 'telefono', 'llamar', 'celular', 'correo', 'email', 'whatsapp', 'direccion', 'donde estan', 'ubicacion', 'visitar'],
    respuesta: ({ sitio }) => `Puedes encontrarnos así:
      <ul class="sin-vinetas">
        <li><i class="fa-solid fa-location-dot"></i> ${sitio.direccion}</li>
        <li><i class="fa-solid fa-phone"></i> ${sitio.telefono}</li>
        <li><i class="fa-solid fa-envelope"></i> ${sitio.correo}</li>
        <li><i class="fa-solid fa-clock"></i> ${sitio.horario}</li>
      </ul>`,
    acciones: [{ texto: 'Escribirnos', ruta: 'contacto' }],
  },
  {
    palabras: ['devolver', 'no funciona', 'no se adapta', 'regresar', 'arrepent'],
    respuesta: () => 'Si algo no funciona, <strong>por favor no abandones a la mascota</strong>. Escríbenos y te ayudaremos a encontrar la mejor solución para ambos.',
  },
  {
    palabras: ['voluntari', 'donar', 'donacion', 'ayudar sin', 'como ayudo', 'como puedo ayudar', 'hogar temporal', 'colaborar'],
    respuesta: () => '¡Gracias por querer ayudar! Puedes ser <strong>voluntario</strong>, <strong>hogar temporal</strong> o <strong>donar</strong> alimento y medicinas.',
    acciones: [{ texto: 'Contactarnos', ruta: 'contacto' }],
  },
  {
    palabras: ['reservado', 'reserva', 'lista de espera'],
    respuesta: () => 'Una mascota <strong>reservada</strong> ya tiene una familia en proceso de adopción. Puedes unirte a su lista de espera por si el proceso no se concreta.',
  },
  {
    palabras: ['favorito', 'corazon', 'guardar'],
    respuesta: () => 'Toca el <i class="fa-solid fa-heart"></i> de cualquier mascota para guardarla. Luego las verás todas con el botón <strong>Favoritos</strong> de la página Mascotas.',
    acciones: [{ texto: 'Ver mascotas', ruta: 'mascotas' }],
  },
  {
    palabras: ['quienes son', 'que es huellitas', 'sobre ustedes', 'quien eres', 'que eres'],
    respuesta: ({ sitio }) => `Soy el asistente de <strong>${sitio.nombre}</strong>. Ayudamos a perros y gatos rescatados a encontrar un hogar lleno de amor.`,
  },
  {
    // Cifras: salen de data/estadisticas.js (las mismas de Inicio y de los gráficos)
    palabras: ['cuantas adopciones', 'cuantos adoptados', 'cuantos han adoptado', 'cuantos rescat',
      'estadistica', 'cifras', 'numeros', 'impacto', 'resultados'],
    respuesta: () => {
      const t = estadisticas.totales;
      return `En ${t.anios} años rescatamos <strong>${numero(t.rescates)}</strong> mascotas y `
        + `<strong>${numero(t.adopciones)}</strong> ya tienen familia (${t.porcentajeAdoptados}%). `
        + `Todavía hay ${numero(t.esperando)} esperando un hogar.`;
    },
    acciones: [{ texto: 'Ver los gráficos', ruta: 'casos-exito' }, { texto: 'Ver mascotas', ruta: 'mascotas' }],
  },
];
