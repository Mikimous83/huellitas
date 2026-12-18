import { useFavoritosStore } from '../stores/favoritos.js';

// Para usar los favoritos en cualquier componente:
//   const { favoritos, esFavorito, alternar } = useFavoritos();
// Cada componente se suscribe solo a la lista: si cambia otra parte del estado, no se vuelve a dibujar.
export function useFavoritos() {
  const favoritos = useFavoritosStore((s) => s.favoritos);
  const alternar = useFavoritosStore((s) => s.alternar);
  return { favoritos, alternar, esFavorito: (id) => favoritos.includes(id) };
}
