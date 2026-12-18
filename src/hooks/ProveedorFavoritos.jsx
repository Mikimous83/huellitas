import { useCallback, useEffect, useState } from 'react';
import { ContextoFavoritos } from './contextoFavoritos.js';

// Favoritos compartidos por toda la web (tarjetas, contador, filtro).
// Se guardan en el navegador (localStorage), así se mantienen aunque
// la persona recargue la página o vuelva otro día.
// Envuelve a toda la App (ver App.jsx).
const CLAVE = 'huellitas-favoritos';

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];            // si el navegador no permite guardar, empezamos sin favoritos
  }
}

export default function ProveedorFavoritos({ children }) {
  const [favoritos, setFavoritos] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(favoritos));
    } catch {
      // sin almacenamiento: el favorito dura hasta recargar
    }
  }, [favoritos]);

  const alternar = useCallback((id) => {
    setFavoritos((lista) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]));
  }, []);

  const valor = { favoritos, alternar, esFavorito: (id) => favoritos.includes(id) };
  return <ContextoFavoritos.Provider value={valor}>{children}</ContextoFavoritos.Provider>;
}
