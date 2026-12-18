import { useEffect } from 'react';
import { useLocation } from 'react-router';

// Al cambiar de página, sube al inicio; si la dirección trae un ancla
// (por ejemplo /casos-exito#impacto), baja hasta esa sección.
export default function IrAlCambiar() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Espera a que la página nueva termine de dibujarse. El segundo intento es
      // para cuando se entra directo a la dirección: fuentes y fotos todavía
      // están cargando y la sección se mueve de lugar.
      const bajar = () => document.getElementById(hash.slice(1))?.scrollIntoView();
      const relojes = [setTimeout(bajar, 50), setTimeout(bajar, 500)];
      return () => relojes.forEach(clearTimeout);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash]);

  return null;
}
