import { useState } from 'react';
import { enlaceWhatsapp } from '../../utils/whatsapp.js';

// Botón "Compartir":
//  - En celular abre el menú nativo para compartir (WhatsApp, Instagram, etc.).
//  - En computadora muestra opciones: WhatsApp, Facebook y copiar enlace.
//   <BotonCompartir titulo="Conoce a Luna" texto="Luna busca hogar 🐶" />
// Si no se pasa "url", comparte la página actual.
export default function BotonCompartir({ titulo, texto, url, clase = '' }) {
  const [abierto, setAbierto] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const enlace = url || (typeof window !== 'undefined' ? window.location.href : '');

  const compartir = async () => {
    if (navigator.share && window.matchMedia('(hover: none)').matches) {
      try {
        await navigator.share({ title: titulo, text: texto, url: enlace });
      } catch {
        // la persona cerró el menú: no pasa nada
      }
      return;
    }
    setAbierto((a) => !a);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.prompt('Copia este enlace:', enlace);
    }
  };

  return (
    <div className={`compartir ${clase}`}>
      <button type="button" className="boton boton-contorno" onClick={compartir} aria-expanded={abierto}>
        <i className="fa-solid fa-share-nodes"></i> Compartir
      </button>
      {abierto && (
        <div className="compartir-opciones" role="menu">
          <a role="menuitem" href={enlaceWhatsapp(`${texto} ${enlace}`, { aNadie: true })} target="_blank" rel="noopener">
            <i className="fa-brands fa-whatsapp"></i> WhatsApp
          </a>
          <a role="menuitem" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(enlace)}`} target="_blank" rel="noopener">
            <i className="fa-brands fa-facebook-f"></i> Facebook
          </a>
          <button role="menuitem" type="button" onClick={copiar}>
            <i className={`fa-solid ${copiado ? 'fa-check' : 'fa-link'}`}></i> {copiado ? '¡Enlace copiado!' : 'Copiar enlace'}
          </button>
        </div>
      )}
    </div>
  );
}
