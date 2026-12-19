import { api } from '../../servicios/api.js';
import { TIPOS_EVENTO, fechaLarga } from '../../utils/calendario.js';
import { soles } from '../../utils/formato.js';
import { CATEGORIAS_GUIA } from '../guias/guias.js';
import { TIPOS_LUGAR } from '../directorio/tipos.js';

// Cómo se ve y se edita cada colección simple del panel (ver PanelColeccion.jsx).
//   campos → uno por dato. tipo: texto | area | numero | fecha | hora | opciones | casilla | lista
//            ancho: 'medio' para que dos campos vayan en la misma fila
//   tarjeta(item) → lo que se muestra en la lista: { titulo, detalle, texto }
//   icono → dibujo cuando el registro no tiene foto
export const colecciones = {
  actividades: {
    titulo: 'Actividades',
    singular: 'actividad',
    descripcion: 'Ferias, campañas y jornadas que se muestran en /actividades y en Inicio.',
    api: api.eventos,
    icono: 'fa-calendar-days',
    vacio: {
      titulo: '', tipo: 'feria', fecha: '', hora_inicio: '10:00', hora_fin: '', lugar: '', distrito: '',
      descripcion: '', precio: 'Gratis', enlace: '', foto: '',
    },
    campos: [
      { clave: 'titulo', etiqueta: 'Título', tipo: 'texto', min: 3, max: 80 },
      { clave: 'tipo', etiqueta: 'Tipo', tipo: 'opciones', opciones: Object.entries(TIPOS_EVENTO).map(([v, t]) => [v, t.texto]) },
      { clave: 'fecha', etiqueta: 'Fecha', tipo: 'fecha', ancho: 'medio' },
      { clave: 'precio', etiqueta: 'Precio', tipo: 'texto', max: 40, ancho: 'medio', ayuda: 'Ej. Gratis, S/ 40 a costo social' },
      { clave: 'hora_inicio', etiqueta: 'Hora de inicio', tipo: 'hora', ancho: 'medio' },
      { clave: 'hora_fin', etiqueta: 'Hora de fin', tipo: 'hora', ancho: 'medio', opcional: true },
      { clave: 'lugar', etiqueta: 'Lugar', tipo: 'texto', min: 3, max: 100, ancho: 'medio' },
      { clave: 'distrito', etiqueta: 'Distrito', tipo: 'texto', min: 2, max: 60, ancho: 'medio' },
      { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area', min: 10, max: 600 },
      { clave: 'enlace', etiqueta: 'Enlace de inscripción o más información', tipo: 'texto', opcional: true, ayuda: 'Empieza con https://' },
    ],
    tarjeta: (e) => ({
      titulo: e.titulo,
      detalle: `${TIPOS_EVENTO[e.tipo]?.texto ?? 'Actividad'} · ${fechaLarga(e.fecha)} · ${e.hora_inicio}`,
      texto: `${e.lugar}, ${e.distrito} · ${e.precio}`,
    }),
  },

  tienda: {
    titulo: 'Tienda solidaria',
    singular: 'producto',
    descripcion: 'Productos de /tienda. Los pedidos llegan por WhatsApp con todo lo de la bolsa.',
    api: api.productos,
    icono: 'fa-bag-shopping',
    vacio: {
      nombre: '', descripcion: '', precio: '', precio_anterior: null, categoria: 'ropa', tallas: [],
      disponible: true, destacado: false, foto: '',
    },
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', min: 2, max: 60 },
      { clave: 'precio', etiqueta: 'Precio (S/)', tipo: 'numero', min: 0.1, max: 1000, paso: 0.01, ancho: 'medio' },
      {
        clave: 'precio_anterior', etiqueta: 'Precio antes de la oferta (S/)', tipo: 'numero', min: 0.1, max: 1000, paso: 0.01,
        ancho: 'medio', opcional: true, ayuda: 'Llénalo solo si está en oferta: se muestra tachado.',
      },
      {
        clave: 'categoria', etiqueta: 'Categoría', tipo: 'opciones',
        opciones: [['ropa', 'Ropa'], ['accesorios', 'Accesorios'], ['hogar', 'Hogar'], ['otros', 'Otros']],
      },
      { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area', max: 300, opcional: true },
      { clave: 'tallas', etiqueta: 'Tallas (separadas por comas)', tipo: 'lista', opcional: true, ayuda: 'Ej. S, M, L. Vacío si no tiene tallas.' },
      { clave: 'disponible', etiqueta: 'Hay stock (se puede pedir)', tipo: 'casilla' },
      { clave: 'destacado', etiqueta: 'Destacar en Inicio', tipo: 'casilla' },
    ],
    tarjeta: (p) => ({
      titulo: p.nombre,
      detalle: [
        soles(p.precio),
        p.precio_anterior && `antes ${soles(p.precio_anterior)}`,
        p.disponible ? 'Disponible' : 'Agotado',
        p.destacado && '★ En Inicio',
      ].filter(Boolean).join(' · '),
      texto: p.tallas.length ? `Tallas: ${p.tallas.join(', ')}` : p.descripcion,
    }),
  },

  guias: {
    titulo: 'Guías',
    singular: 'guía',
    descripcion: 'Artículos de /guias. Escribe párrafos separados por una línea en blanco, "## " para subtítulos y "- " para listas.',
    api: api.guias,
    icono: 'fa-book-open',
    vacio: {
      titulo: '', resumen: '', categoria: 'primeros-dias', contenido: '', autor: 'Equipo Huellitas',
      fecha: '', destacado: false, foto: '',
    },
    campos: [
      { clave: 'titulo', etiqueta: 'Título', tipo: 'texto', min: 5, max: 100 },
      {
        clave: 'categoria', etiqueta: 'Tema', tipo: 'opciones', ancho: 'medio',
        opciones: Object.entries(CATEGORIAS_GUIA).map(([v, c]) => [v, c.texto]),
      },
      { clave: 'fecha', etiqueta: 'Fecha de publicación', tipo: 'fecha', ancho: 'medio' },
      { clave: 'autor', etiqueta: 'Autor', tipo: 'texto', max: 60 },
      { clave: 'resumen', etiqueta: 'Resumen (se ve en la tarjeta)', tipo: 'area', min: 10, max: 220, filas: 2 },
      {
        clave: 'contenido', etiqueta: 'Contenido', tipo: 'area', min: 50, max: 15000, filas: 12,
        ayuda: 'Ej.: "## Antes de que llegue" en una línea, luego "- Un rincón tranquilo" en la siguiente.',
      },
      { clave: 'destacado', etiqueta: 'Guía destacada (sale grande arriba)', tipo: 'casilla' },
    ],
    tarjeta: (g) => ({
      titulo: g.titulo,
      detalle: `${CATEGORIAS_GUIA[g.categoria]?.texto} · ${g.fecha}${g.destacado ? ' · ★ Destacada' : ''}`,
      texto: g.resumen,
    }),
  },

  directorio: {
    titulo: 'Directorio',
    singular: 'lugar',
    descripcion: 'Veterinarias, servicios y lugares pet friendly de /directorio. Puedes subir su logo como foto.',
    api: api.lugares,
    icono: 'fa-map-location-dot',
    vacio: {
      nombre: '', tipo: 'veterinaria', distrito: '', direccion: '', telefono: '', horario: '',
      descripcion: '', beneficio: '', enlace: '', foto: '',
    },
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', min: 2, max: 60 },
      { clave: 'tipo', etiqueta: 'Tipo', tipo: 'opciones', ancho: 'medio', opciones: Object.entries(TIPOS_LUGAR).map(([v, t]) => [v, t.uno]) },
      { clave: 'distrito', etiqueta: 'Distrito', tipo: 'texto', min: 2, max: 60, ancho: 'medio' },
      { clave: 'direccion', etiqueta: 'Dirección', tipo: 'texto', min: 5, max: 120 },
      { clave: 'telefono', etiqueta: 'Teléfono', tipo: 'texto', max: 20, ancho: 'medio', opcional: true },
      { clave: 'horario', etiqueta: 'Horario', tipo: 'texto', max: 80, ancho: 'medio', opcional: true, ayuda: 'Ej. Lun a sáb 9:00 – 20:00' },
      { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area', max: 240, opcional: true },
      { clave: 'beneficio', etiqueta: 'Beneficio para socios del Club', tipo: 'texto', max: 80, opcional: true, ayuda: 'Ej. 10% en consultas' },
      { clave: 'enlace', etiqueta: 'Web o red social', tipo: 'texto', opcional: true, ayuda: 'Empieza con https://' },
    ],
    tarjeta: (l) => ({
      titulo: l.nombre,
      detalle: `${TIPOS_LUGAR[l.tipo]?.uno} · ${l.distrito}`,
      texto: [l.direccion, l.beneficio && `Beneficio: ${l.beneficio}`].filter(Boolean).join(' · '),
    }),
  },

  aliados: {
    titulo: 'Aliados',
    singular: 'aliado',
    descripcion: 'Empresas y organizaciones que se muestran en la página Ayudar. Sube su logo como foto.',
    api: api.aliados,
    icono: 'fa-handshake-angle',
    vacio: { nombre: '', descripcion: '', enlace: '', foto: '' },
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', min: 2, max: 60 },
      { clave: 'descripcion', etiqueta: 'Cómo nos ayuda', tipo: 'texto', max: 160, opcional: true, ayuda: 'Ej. Atención veterinaria a costo social' },
      { clave: 'enlace', etiqueta: 'Su web o red social', tipo: 'texto', opcional: true, ayuda: 'Empieza con https://' },
    ],
    tarjeta: (a) => ({ titulo: a.nombre, detalle: a.descripcion, texto: a.enlace }),
  },
};
