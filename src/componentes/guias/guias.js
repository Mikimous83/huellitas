// Categorías de las guías (mismos valores que la API: modelos.py → CategoriaGuia)
export const CATEGORIAS_GUIA = {
  'primeros-dias': { texto: 'Primeros días', icono: 'fa-house-chimney', color: '#ff7a59' },
  salud: { texto: 'Salud', icono: 'fa-notes-medical', color: '#27ae60' },
  alimentacion: { texto: 'Alimentación', icono: 'fa-bowl-food', color: '#f59e0b' },
  comportamiento: { texto: 'Comportamiento', icono: 'fa-brain', color: '#8e44ad' },
  razas: { texto: 'Razas', icono: 'fa-dog', color: '#3b82f6' },
};

// Minutos de lectura (unas 200 palabras por minuto)
export const minutosDeLectura = (texto) => Math.max(1, Math.ceil(texto.split(/\s+/).length / 200));

// Texto simple de una guía → bloques para mostrar.
//   "## Título"  → subtítulo
//   "- algo"     → elemento de lista (las líneas seguidas forman una sola lista)
//   línea en blanco → separa párrafos
// No se usa HTML: así nada de lo que se escriba en el panel puede romper la página.
export function bloques(texto) {
  const resultado = [];
  for (const parte of texto.replace(/\r/g, '').split(/\n{2,}/)) {
    const lineas = parte.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lineas.length) continue;
    if (lineas.every((l) => l.startsWith('- '))) {
      resultado.push({ tipo: 'lista', items: lineas.map((l) => l.slice(2)) });
    } else if (lineas[0].startsWith('## ')) {
      resultado.push({ tipo: 'titulo', texto: lineas[0].slice(3) });
      if (lineas.length > 1) resultado.push(...bloques(lineas.slice(1).join('\n\n')));
    } else {
      resultado.push({ tipo: 'parrafo', texto: lineas.join(' ') });
    }
  }
  return resultado;
}

// Los subtítulos sirven de índice: 'Antes de que llegue' → 'antes-de-que-llegue'
export const anclaDe = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const subtitulos = (texto) => bloques(texto).filter((b) => b.tipo === 'titulo').map((b) => b.texto);

export const fechaGuia = (fecha) => new Date(`${fecha}T12:00`).toLocaleDateString('es-PE', {
  day: 'numeric', month: 'long', year: 'numeric',
});
