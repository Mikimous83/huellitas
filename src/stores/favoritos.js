import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { almacenamiento } from './almacenamiento.js';

// Favoritos (corazones) de toda la web. Se guardan en el navegador.
//   const favoritos = useFavoritosStore((s) => s.favoritos);
//   const alternar = useFavoritosStore((s) => s.alternar);
export const useFavoritosStore = create(persist(
  (set) => ({
    favoritos: [],
    alternar: (id) => set((s) => ({
      favoritos: s.favoritos.includes(id) ? s.favoritos.filter((x) => x !== id) : [...s.favoritos, id],
    })),
  }),
  { name: 'huellitas-favoritos', storage: almacenamiento('favoritos') },
));
