import { useEffect, useRef, useState } from 'react';

// Avisa cuando un elemento aparece en pantalla (IntersectionObserver).
// Devuelve [ref, visible]: pon la ref en el elemento y usa "visible".
//   const [ref, visible] = useAlAparecer({ threshold: 0.3 });
//   <div ref={ref} className={visible ? 'visible' : ''}>
// Por defecto se activa UNA sola vez (una: true).
export function useAlAparecer({ threshold = 0, rootMargin = '0px', una = true } = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return undefined;

    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) {
        setVisible(true);
        if (una) observador.disconnect();
      } else if (!una) {
        setVisible(false);
      }
    }, { threshold, rootMargin });

    observador.observe(elemento);
    return () => observador.disconnect();
  }, [threshold, rootMargin, una]);

  return [ref, visible];
}
