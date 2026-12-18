// Lógica de los filtros de la página Mascotas (sin nada visual).
// Los filtros se guardan en la dirección (?especie=gato&tamano=Pequeño&q=lu),
// así se pueden compartir y el botón "atrás" no los borra.
import { GRUPOS_EDAD, edadEnMeses, nivelActividad } from '../../utils/formato.js';

export const filtrosIniciales = {
  especie: 'todos', estado: 'todos', tamano: 'todos', q: '', soloFavoritos: false,
  actividad: 'todos', pelaje: 'todos', edad: 'todos', apadrinar: false,
};

// Nombre del filtro en la dirección → nombre interno (los que son sí/no)
const BOOLEANOS = { favoritos: 'soloFavoritos', apadrinar: 'apadrinar' };

// Dirección → filtros
export function leerFiltros(parametros) {
  const f = { ...filtrosIniciales };
  for (const clave of ['especie', 'estado', 'tamano', 'q', 'actividad', 'pelaje', 'edad']) {
    f[clave] = parametros.get(clave) || filtrosIniciales[clave];
  }
  for (const [enUrl, clave] of Object.entries(BOOLEANOS)) f[clave] = parametros.get(enUrl) === '1';
  return f;
}

// Filtros → dirección (solo guarda lo que no está en su valor inicial)
export function escribirFiltros(filtros) {
  const p = {};
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor === filtrosIniciales[clave] || (clave === 'q' && !valor.trim())) continue;
    const enUrl = Object.keys(BOOLEANOS).find((k) => BOOLEANOS[k] === clave);
    p[enUrl ?? clave] = enUrl ? '1' : valor;
  }
  return p;
}

// ¿Hay algún filtro activo? (para mostrar el botón "Limpiar")
export const hayFiltros = (f) => Object.keys(escribirFiltros(f)).length > 0;

// Cuántos de los filtros de "Más filtros" están puestos (para el numerito del botón)
export const filtrosExtra = (f) => ['actividad', 'pelaje', 'edad', 'apadrinar']
  .filter((k) => f[k] !== filtrosIniciales[k]).length;

// "Lúna" → "luna": para buscar sin importar tildes ni mayúsculas
const simple = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

// ¿La mascota cumple con TODOS los filtros elegidos?
export function cumpleFiltros(m, f, favoritos) {
  const okEspecie = f.especie === 'todos' || m.especie === f.especie;
  const okEstado = f.estado === 'todos'
    || (f.estado === 'disponible' && m.estado !== 'reservado')
    || (f.estado === 'reservado' && m.estado === 'reservado');
  const okTamano = f.tamano === 'todos' || m.tamano === f.tamano;
  const texto = simple(f.q || '');
  const okTexto = !texto || simple(`${m.nombre} ${m.raza ?? ''} ${m.descripcion} ${(m.gustos || []).join(' ')}`).includes(texto);
  const okFavorito = !f.soloFavoritos || favoritos.includes(m.id);
  const okActividad = f.actividad === 'todos' || nivelActividad(m.personalidad?.energia).id === f.actividad;
  const okPelaje = f.pelaje === 'todos' || m.pelaje === f.pelaje;
  const grupo = GRUPOS_EDAD.find((g) => g.id === f.edad);
  const meses = edadEnMeses(m.edad);
  const okEdad = !grupo || (meses !== null && grupo.cumple(meses));
  const okApadrinar = !f.apadrinar || m.modalidad === 'apadrinamiento';
  return okEspecie && okEstado && okTamano && okTexto && okFavorito && okActividad && okPelaje && okEdad && okApadrinar;
}

// "7 amigos esperando un hogar", "2 gatitos en tus favoritos", etc.
export function textoContador(lista, filtros) {
  const palabras = {
    todos: ['amigo', 'amigos'],
    perro: ['perrito', 'perritos'],
    gato: ['gatito', 'gatitos'],
  };
  const [singular, plural] = palabras[filtros.especie] || palabras.todos;

  let cantidad = lista.length;
  let frase;
  if (filtros.soloFavoritos) {
    frase = 'en tus favoritos';
  } else if (filtros.estado === 'reservado') {
    frase = 'con familia en camino';
  } else {
    cantidad = lista.filter((m) => m.estado !== 'reservado').length;
    frase = 'esperando un hogar';
  }

  return `${cantidad} ${cantidad === 1 ? singular : plural} ${frase}`;
}
