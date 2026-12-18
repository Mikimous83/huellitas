import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { almacenamiento } from './almacenamiento.js';
import { api } from '../servicios/api.js';

// Bolsa de la tienda solidaria y catálogo de productos (Zustand).
// En el navegador solo se guarda qué se eligió ({ id, nombre, talla, cantidad }); el precio
// y si sigue disponible se leen siempre del catálogo, así nunca se cobra un precio viejo.
export const MAX_POR_PRODUCTO = 20;

const mismo = (l, id, talla) => l.id === id && l.talla === talla;
export const claveDe = (id, talla) => `${id}|${talla}`;

export const useCarritoStore = create(persist(
  (set, get) => ({
    elegidos: [],
    abierta: false,
    catalogo: { productos: null, error: null, cargando: false },

    agregar: (producto, talla = '', cantidad = 1) => set((s) => {
      const existe = s.elegidos.find((l) => mismo(l, producto.id, talla));
      if (existe) {
        return {
          elegidos: s.elegidos.map((l) => (l === existe
            ? { ...l, cantidad: Math.min(MAX_POR_PRODUCTO, l.cantidad + cantidad) } : l)),
        };
      }
      return {
        elegidos: [...s.elegidos, { id: producto.id, nombre: producto.nombre, talla, cantidad: Math.min(MAX_POR_PRODUCTO, cantidad) }],
      };
    }),

    cambiar: (clave, cantidad) => set((s) => ({
      elegidos: cantidad < 1
        ? s.elegidos.filter((l) => claveDe(l.id, l.talla) !== clave)
        : s.elegidos.map((l) => (claveDe(l.id, l.talla) === clave ? { ...l, cantidad: Math.min(MAX_POR_PRODUCTO, cantidad) } : l)),
    })),

    vaciar: () => set({ elegidos: [] }),

    quitarNoDisponibles: () => set((s) => ({
      elegidos: s.elegidos.filter((l) => armarBolsa([l], s.catalogo.productos).items[0].disponible !== false),
    })),

    abrir: () => set({ abierta: true }),
    cerrar: () => set({ abierta: false }),

    // Trae el catálogo una sola vez para toda la web (menú, Tienda, Inicio, bolsa)
    cargarCatalogo: async () => {
      if (get().catalogo.cargando) return;
      set((s) => ({ catalogo: { ...s.catalogo, error: null, cargando: true } }));
      try {
        set({ catalogo: { productos: await api.productos.listar(), error: null, cargando: false } });
      } catch (error) {
        set((s) => ({ catalogo: { ...s.catalogo, error, cargando: false } }));
      }
    },
  }),
  {
    name: 'huellitas-bolsa',
    storage: almacenamiento('elegidos'),
    partialize: (s) => ({ elegidos: s.elegidos }),        // lo demás no se guarda
  },
));

// Cruza lo elegido con el catálogo actual. Función pura: fácil de probar.
export function armarBolsa(elegidos, productos) {
  const items = elegidos.map((l) => {
    const p = productos?.find((x) => x.id === l.id);
    const disponible = Boolean(p?.disponible && (p.tallas.length === 0 || p.tallas.includes(l.talla)));
    return {
      ...l,
      clave: claveDe(l.id, l.talla),
      nombre: p?.nombre ?? l.nombre,
      precio: p?.precio ?? 0,
      foto: p?.foto ?? '',
      categoria: p?.categoria ?? 'otros',
      // null = aún no se sabe (el catálogo está cargando o no se pudo traer)
      disponible: productos ? disponible : null,
    };
  });
  return {
    items,
    unidades: elegidos.reduce((n, l) => n + l.cantidad, 0),
    subtotal: items.filter((l) => l.disponible).reduce((s, l) => s + l.precio * l.cantidad, 0),
    hayNoDisponibles: items.some((l) => l.disponible === false),
  };
}
