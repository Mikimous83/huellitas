import { useEffect, useRef } from 'react';

// Barrita de color arriba de todo que se llena al bajar la página,
// con una huellita en la punta. Además muestra el botón "volver arriba".
// Se actualiza sin re-dibujar React (directo en el estilo) para que sea fluida.
export default function BarraProgreso() {
  const barra = useRef(null);
  const subir = useRef(null);

  useEffect(() => {
    const actualizar = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const avance = total > 0 ? window.scrollY / total : 0;
      barra.current?.style.setProperty('--avance', avance.toFixed(4));
      subir.current?.classList.toggle('visible', window.scrollY > 700);
    };
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
    window.addEventListener('resize', actualizar);
    return () => {
      window.removeEventListener('scroll', actualizar);
      window.removeEventListener('resize', actualizar);
    };
  }, []);

  return (
    <>
      <div className="barra-progreso" ref={barra} aria-hidden="true">
        <span></span>
      </div>
      <button type="button" className="volver-arriba" ref={subir} aria-label="Volver arriba"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <i className="fa-solid fa-arrow-up"></i>
      </button>
    </>
  );
}
