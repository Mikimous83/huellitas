import { useContext } from 'react';
import { ContextoDatos } from './contextoDatos.js';

// const { mascotas, testimonios, buscarMascota, cargando, origen, recargar } = useDatos();
export function useDatos() {
  const datos = useContext(ContextoDatos);
  if (!datos) throw new Error('useDatos debe usarse dentro de <ProveedorDatos>');
  return datos;
}
