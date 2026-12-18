import { useEffect, useRef } from 'react';

// Ventana encima del panel (usa <dialog>: el navegador ya maneja el foco y Escape).
export default function Modal({ titulo, alCerrar, children }) {
  const ventana = useRef(null);

  useEffect(() => {
    ventana.current?.showModal();
  }, []);

  return (
    <dialog ref={ventana} className="admin-modal" onClose={alCerrar} aria-label={titulo}>
      <header>
        <h2>{titulo}</h2>
        <button type="button" onClick={alCerrar} aria-label="Cerrar"><i className="fa-solid fa-xmark"></i></button>
      </header>
      {children}
    </dialog>
  );
}
