import { createJSONStorage } from 'zustand/middleware';

// Almacenamiento para el middleware "persist" de Zustand.
// Antes de Zustand se guardaba solo la lista (ej. ["luna","toby"]); si encuentra ese
// formato viejo lo convierte, así nadie pierde sus favoritos ni su bolsa al actualizar.
export const almacenamiento = (campo) => createJSONStorage(() => ({
  getItem(clave) {
    try {
      const valor = localStorage.getItem(clave);
      if (!valor) return null;
      const datos = JSON.parse(valor);
      return JSON.stringify(Array.isArray(datos) ? { state: { [campo]: datos }, version: 0 } : datos);
    } catch {
      return null;
    }
  },
  setItem(clave, valor) {
    try {
      localStorage.setItem(clave, valor);
    } catch {
      // sin almacenamiento (modo privado): los datos duran hasta recargar
    }
  },
  removeItem(clave) {
    try {
      localStorage.removeItem(clave);
    } catch {
      // nada que borrar
    }
  },
}));
