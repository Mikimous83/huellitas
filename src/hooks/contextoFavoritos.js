import { createContext } from 'react';

// "Caja" compartida donde viven los favoritos.
// La llena ProveedorFavoritos.jsx y se lee con useFavoritos().
export const ContextoFavoritos = createContext(null);
