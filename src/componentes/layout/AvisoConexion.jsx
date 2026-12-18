import { useSyncExternalStore } from 'react';

// Franja abajo de la pantalla cuando se pierde internet (y avisa al volver).
const suscribir = (avisar) => {
  window.addEventListener('online', avisar);
  window.addEventListener('offline', avisar);
  return () => {
    window.removeEventListener('online', avisar);
    window.removeEventListener('offline', avisar);
  };
};

export default function AvisoConexion() {
  const enLinea = useSyncExternalStore(suscribir, () => navigator.onLine, () => true);
  if (enLinea) return null;
  return (
    <div className="aviso-conexion" role="status">
      <i className="fa-solid fa-wifi"></i> Sin conexión a internet. Lo que ves puede no estar actualizado.
    </div>
  );
}
