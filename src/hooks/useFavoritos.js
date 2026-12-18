import { useContext } from 'react';
import { ContextoFavoritos } from './contextoFavoritos.js';

// Para usar los favoritos en cualquier componente:
//   const { favoritos, esFavorito, alternar } = useFavoritos();
export function useFavoritos() {
  return useContext(ContextoFavoritos);
}
