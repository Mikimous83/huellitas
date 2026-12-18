// "Cerebro" del asistente: entiende el mensaje y arma la respuesta.
// No usa internet ni inteligencia artificial: busca palabras clave y
// responde con los datos de la web (mascotas, sitio, data/respuestas.js).
//
// Orden en que decide qué responder:
//   1. ¿Nombró a una mascota?             → su ficha       ("¿cómo es Luna?")
//   2. ¿Describió lo que busca?           → recomendación  ("vivo en depa")
//   3. ¿Coincide con un tema?             → respuesta      (data/respuestas.js)
//   4. ¿Pidió recomendación sin detalles? → pregunta sus gustos
//   5. ¿Pidió ver mascotas / una especie? → lista
//   6. Si no entendió                     → sugerencias
//
// Cada respuesta es un objeto: { html, acciones?, mascotas? }
//   acciones → botones: { texto, pregunta } o { texto, ruta }
import { temas, sugerenciasIniciales } from '../../data/respuestas.js';

// Rasgos que reconoce para recomendar mascotas
const rasgos = [
  {
    palabras: ['departamento', 'depa', 'piso', 'poco espacio', 'espacio pequeno'],
    cumple: (m) => m.tamano === 'Pequeño' || /departamento|tranquil|dormilona/i.test(m.descripcion),
    motivo: 'se adapta muy bien a espacios pequeños',
  },
  {
    palabras: ['nino', 'hijo', 'bebe', 'familia grande'],
    cumple: (m) => /niños|sociable|cariños|alegre/i.test(m.descripcion),
    motivo: 'es ideal para convivir con niños',
  },
  {
    palabras: ['cachorro', 'joven', 'chiquito'],
    cumple: (m) => /mes/i.test(m.edad) || m.edad === '1 año',
    motivo: 'es joven y aprenderá contigo',
  },
  {
    palabras: ['tranquil', 'calmad', 'relajad', 'dormil', 'adulto', 'sereno'],
    cumple: (m) => /tranquil|dormilona|obediente|mimoso/i.test(m.descripcion),
    motivo: 'tiene un carácter tranquilo',
  },
  {
    palabras: ['juguet', 'energia', 'activo', 'correr', 'jugar', 'deporte', 'parque'],
    cumple: (m) => /jug|energ|correr|alegre/i.test(m.descripcion),
    motivo: 'tiene mucha energía para jugar',
  },
  {
    palabras: ['grande', 'guardian', 'proteja', 'proteger', 'cuide la casa'],
    cumple: (m) => m.tamano === 'Grande' || /protector/i.test(m.descripcion),
    motivo: 'es grande y protector',
  },
];

// "¿Cuánto CUESTA?" → "cuanto cuesta"
export function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')    // quita tildes
    .replace(/[¿?¡!.,;:()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const contiene = (texto, palabras) => palabras.some((p) => texto.includes(p));

function detectarEspecie(t) {
  if (/\b(gato|gatos|gatito|gatitos|gata|gatas|felino)\b/.test(t)) return 'gato';
  if (/\b(perro|perros|perrito|perritos|perra|perras|canino)\b/.test(t)) return 'perro';
  return null;
}

// ----- Respuestas armadas con los datos -----

// Los datos de las mascotas vienen de la API y la respuesta se muestra como
// HTML: se escapan para que un "<" en una descripción no se convierta en código.
const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const seguro = (m) => Object.fromEntries(
  ['nombre', 'sexo', 'edad', 'tamano', 'descripcion'].map((k) => [k, escapar(m[k] ?? '')]),
);

function ficha(mascota) {
  const m = { ...mascota, ...seguro(mascota) };
  const reservado = m.estado === 'reservado';
  const html = reservado
    ? `<strong>${m.nombre}</strong> ya tiene una familia en proceso de adopción, pero puedes unirte a su lista de espera. ${m.descripcion}`
    : `Te presento a <strong>${m.nombre}</strong>: ${m.sexo.toLowerCase()}, ${m.edad}, tamaño ${m.tamano.toLowerCase()}. ${m.descripcion}`;
  return { html, mascotas: [mascota], acciones: [{ texto: 'Ver otras mascotas', pregunta: '¿Qué mascotas hay?' }] };
}

function recomendar(disponibles, especie, elegidos) {
  const candidatos = especie ? disponibles.filter((m) => m.especie === especie) : disponibles;

  // Puntaje: cuántos rasgos cumple cada mascota
  const puntuados = candidatos
    .map((m) => ({ m, puntos: elegidos.filter((r) => r.cumple(m)).length }))
    .filter((x) => x.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos);

  if (puntuados.length === 0) {
    return {
      html: 'No encontré una mascota que cumpla exactamente eso, pero todas tienen mucho amor para dar. Mira las que tenemos:',
      acciones: [{ texto: 'Ver todas', ruta: 'mascotas' }],
    };
  }

  const elegidas = puntuados.slice(0, 2).map((x) => x.m);
  const [primera, segunda] = elegidas;
  const motivo = elegidos.find((r) => r.cumple(primera)).motivo;

  return {
    html: `Te recomiendo a <strong>${escapar(primera.nombre)}</strong>, porque ${motivo}.${segunda ? ` También podría gustarte <strong>${escapar(segunda.nombre)}</strong>.` : ''}`,
    mascotas: elegidas,
    acciones: [{ texto: 'Ver todas las mascotas', ruta: 'mascotas' }],
  };
}

function preguntarGustos(especie) {
  const animal = especie === 'gato' ? 'un gatito' : especie === 'perro' ? 'un perrito' : 'una mascota';
  return {
    html: `¡Claro! Para recomendarte ${animal}, cuéntame un poco de ti:`,
    acciones: [
      { texto: 'Vivo en departamento', pregunta: `Vivo en departamento${especie ? `, busco ${animal}` : ''}` },
      { texto: 'Tengo niños', pregunta: `Tengo niños${especie ? `, busco ${animal}` : ''}` },
      { texto: 'Quiero un cachorro', pregunta: 'Quiero un cachorro' },
      { texto: 'Busco uno tranquilo', pregunta: `Busco ${especie ? `un ${especie}` : 'uno'} tranquilo` },
      { texto: 'Uno juguetón', pregunta: `Busco ${especie ? `un ${especie}` : 'uno'} juguetón` },
    ],
  };
}

function listar(disponibles, especie) {
  const lista = especie ? disponibles.filter((m) => m.especie === especie) : disponibles;
  const nombre = especie === 'gato' ? 'gatitos' : especie === 'perro' ? 'perritos' : 'amigos';
  return {
    html: `Tenemos <strong>${lista.length} ${nombre}</strong> esperando un hogar. Aquí tienes algunos:`,
    mascotas: lista.slice(0, 3),
    acciones: [
      { texto: 'Ver todos', ruta: 'mascotas' },
      { texto: 'Recomiéndame uno', pregunta: `Recomiéndame ${especie ? `un ${especie}` : 'una mascota'}` },
    ],
  };
}

// ----- Decidir qué responder -----

export function responder(original, { mascotas, sitio }) {
  const t = normalizar(original);
  const disponibles = mascotas.filter((m) => m.estado !== 'reservado');

  // 1. ¿Nombró a una mascota?
  // Nombres con signos raros ("Sr. (Bigotes)") romperían la expresión regular
  const comoPalabra = (nombre) => new RegExp(`\\b${normalizar(nombre).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
  const nombrada = mascotas.find((m) => comoPalabra(m.nombre).test(t));
  if (nombrada) return ficha(nombrada);

  // 2. ¿Describió lo que busca?
  const especie = detectarEspecie(t);
  const elegidos = rasgos.filter((r) => contiene(t, r.palabras));
  if (elegidos.length > 0) return recomendar(disponibles, especie, elegidos);

  // 3. ¿Coincide con un tema conocido? (gana el que tenga más palabras)
  let mejor = null;
  let puntos = 0;
  temas.forEach((tema) => {
    const p = tema.palabras.filter((palabra) => t.includes(palabra)).length;
    if (p > puntos) {
      mejor = tema;
      puntos = p;
    }
  });
  if (mejor) return { html: mejor.respuesta({ sitio }), acciones: mejor.acciones || [] };

  // 4. ¿Pidió una recomendación sin dar detalles?
  if (contiene(t, ['recomiend', 'conviene', 'sugier', 'cual me', 'cual adopto', 'no se cual'])) {
    return preguntarGustos(especie);
  }

  // 5. ¿Pidió ver mascotas o nombró una especie?
  if (especie || contiene(t, ['mascota', 'disponible', 'animales', 'adoptar', 'adopcion', 'ver todos'])) {
    return listar(disponibles, especie);
  }

  // 6. No entendió
  return {
    html: 'Mmm, no estoy seguro de haber entendido. Puedo ayudarte con estos temas:',
    acciones: [...sugerenciasIniciales, { texto: 'Hablar con una persona', ruta: 'contacto' }],
  };
}

// Saludo al abrir el chat por primera vez
export function saludo(sitio) {
  return {
    html: `¡Hola! Soy el asistente de <strong>${sitio.nombre}</strong>. Puedo recomendarte una mascota, explicarte cómo adoptar o resolver tus dudas.`,
    acciones: sugerenciasIniciales,
  };
}
