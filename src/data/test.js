// Preguntas del test "¿Qué mascota es para ti?" (página /test).
// Cada respuesta guarda lo que busca la persona; luego el test compara eso
// con los datos de cada mascota (data/mascotas.js) y calcula el % de compatibilidad.
//
// Cada opción lleva un dibujo:
//   icono → ícono de Font Awesome (https://fontawesome.com/icons, versión Free)
//   foto  → foto de la carpeta public/ (se muestra en un círculo, en lugar del ícono)
//
// Lo que puede guardar una respuesta ("efecto"):
//   tamanos       → tamaños que van bien con su casa
//   energia       → energía ideal (1 a 5)
//   independencia → cuánto tiempo la mascota estará sola (1 = poco, 5 = mucho)
//   carino        → cuánto cariño busca (1 a 5)
//   convive       → 'ninos' | 'perros' | 'gatos' (con quién vive)
//   especie       → 'perro' | 'gato'
export const preguntas = [
  {
    id: 'hogar',
    titulo: '¿Cómo es tu hogar?',
    opciones: [
      { texto: 'Departamento', icono: 'fa-building', efecto: { tamanos: ['Pequeño', 'Mediano'] } },
      { texto: 'Casa sin jardín', icono: 'fa-house-chimney', efecto: { tamanos: ['Pequeño', 'Mediano'] } },
      { texto: 'Casa con jardín', icono: 'fa-tree', efecto: { tamanos: ['Mediano', 'Grande'] } },
    ],
  },
  {
    id: 'sabado',
    titulo: 'Tu sábado ideal es…',
    opciones: [
      { texto: 'Sofá, mantita y una serie', icono: 'fa-couch', efecto: { energia: 1 } },
      { texto: 'Un paseo tranquilo', icono: 'fa-person-walking', efecto: { energia: 3 } },
      { texto: 'Correr, parque o deporte', icono: 'fa-person-running', efecto: { energia: 5 } },
    ],
  },
  {
    id: 'tiempo',
    titulo: '¿Cuánto tiempo pasas en casa?',
    opciones: [
      { texto: 'Casi todo el día', icono: 'fa-house-user', efecto: { independencia: 1 } },
      { texto: 'Medio día', icono: 'fa-clock', efecto: { independencia: 3 } },
      { texto: 'Trabajo fuera todo el día', icono: 'fa-briefcase', efecto: { independencia: 5 } },
    ],
  },
  {
    id: 'familia',
    titulo: '¿Con quién vives?',
    opciones: [
      { texto: 'Solo o en pareja', icono: 'fa-user-group', efecto: {} },
      { texto: 'Con niños', icono: 'fa-children', efecto: { convive: 'ninos' } },
      { texto: 'Con otro perro', foto: 'img/mascotas/kira.jpg', efecto: { convive: 'perros' } },
      { texto: 'Con un gato', foto: 'img/mascotas/nala.jpg', efecto: { convive: 'gatos' } },
    ],
  },
  {
    id: 'carino',
    titulo: '¿Qué tipo de compañero buscas?',
    opciones: [
      { texto: 'Mi sombra: pegado a mí siempre', icono: 'fa-hand-holding-heart', efecto: { carino: 5 } },
      { texto: 'Cariñoso, pero con su espacio', icono: 'fa-heart', efecto: { carino: 3 } },
      { texto: 'Independiente y misterioso', icono: 'fa-moon', efecto: { carino: 2 } },
    ],
  },
  {
    id: 'especie',
    titulo: 'Última: ¿perro o gato?',
    opciones: [
      { texto: 'Perro', foto: 'img/mascotas/luna.jpg', efecto: { especie: 'perro' } },
      { texto: 'Gato', foto: 'img/mascotas/michi.jpg', efecto: { especie: 'gato' } },
      { texto: 'Me da igual, quiero amor', icono: 'fa-paw', efecto: {} },
    ],
  },
];

// Junta los efectos de todas las respuestas en un solo "perfil"
export function armarPerfil(respuestas) {
  return respuestas.reduce((perfil, r) => ({ ...perfil, ...(r?.efecto || {}) }), {});
}

// Compara el perfil con una mascota → { puntos (40-99), motivos: [...] }
export function compatibilidad(m, perfil) {
  const p = m.personalidad || { energia: 3, carino: 3, independencia: 3 };
  let puntos = 100;
  const motivos = [];

  if (perfil.energia) {
    const dif = Math.abs(p.energia - perfil.energia);
    puntos -= dif * 6;
    if (dif <= 1) motivos.push(perfil.energia >= 4 ? 'Tiene energía para seguirte el ritmo' : 'Es tranquilo, como tus planes favoritos');
  }
  if (perfil.independencia) {
    // Si pasas mucho tiempo fuera, necesita ser independiente (lo contrario resta poco)
    const falta = perfil.independencia - p.independencia;
    puntos -= Math.max(0, falta) * 7 + Math.max(0, -falta) * 2;
    if (falta <= 0) motivos.push(perfil.independencia >= 4 ? 'Sabe quedarse tranquilo mientras no estás' : 'Disfrutará cada minuto que pases en casa');
  }
  if (perfil.carino) {
    const dif = Math.abs(p.carino - perfil.carino);
    puntos -= dif * 4;
    if (dif <= 1) motivos.push(perfil.carino >= 4 ? 'Ama los mimos tanto como tú' : 'Es cariñoso sin agobiar');
  }
  if (perfil.tamanos) {
    if (perfil.tamanos.includes(m.tamano)) motivos.push(`Su tamaño (${m.tamano.toLowerCase()}) es ideal para tu casa`);
    else puntos -= 18;
  }
  if (perfil.convive && m.convive) {
    const nombres = { ninos: 'los niños', perros: 'otros perros', gatos: 'los gatos' };
    const valor = m.convive[perfil.convive];
    if (valor === true) motivos.unshift(`Se lleva genial con ${nombres[perfil.convive]}`);
    else if (valor === false) puntos -= 25;
    else puntos -= 8;               // aún no se ha probado: es posible, pero con dudas
  }
  if (perfil.especie && m.especie !== perfil.especie) puntos -= 30;

  return { puntos: Math.max(40, Math.min(99, Math.round(puntos))), motivos: motivos.slice(0, 3) };
}
