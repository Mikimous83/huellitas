import { useContext } from 'react';
import { ContextoCarrito } from './contextoCarrito.js';

// const { items, agregar, total, abrir } = useCarrito();
export function useCarrito() {
  const carrito = useContext(ContextoCarrito);
  if (!carrito) throw new Error('useCarrito debe usarse dentro de <ProveedorCarrito>');
  return carrito;
}
