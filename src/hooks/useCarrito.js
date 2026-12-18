import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { armarBolsa, useCarritoStore } from '../stores/carrito.js';

// const { items, agregar, subtotal, abrir } = useCarrito();
// Devuelve lo mismo que antes con Context, pero el estado vive en Zustand (stores/carrito.js).
export function useCarrito() {
  const { elegidos, catalogo, abierta } = useCarritoStore(useShallow((s) => ({
    elegidos: s.elegidos, catalogo: s.catalogo, abierta: s.abierta,
  })));
  const acciones = useCarritoStore(useShallow((s) => ({
    agregar: s.agregar, cambiar: s.cambiar, vaciar: s.vaciar, quitarNoDisponibles: s.quitarNoDisponibles,
    abrir: s.abrir, cerrar: s.cerrar, cargarCatalogo: s.cargarCatalogo,
  })));

  const bolsa = useMemo(() => armarBolsa(elegidos, catalogo.productos), [elegidos, catalogo.productos]);

  return {
    ...bolsa,
    ...acciones,
    quitar: (clave) => acciones.cambiar(clave, 0),
    catalogo: { ...catalogo, recargar: acciones.cargarCatalogo },
    abierta,
  };
}

// Para componentes que solo necesitan el número de la bolsa (el menú): se suscriben a eso y nada más
export const useUnidadesBolsa = () => useCarritoStore((s) => s.elegidos.reduce((n, l) => n + l.cantidad, 0));
