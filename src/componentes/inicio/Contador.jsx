import { useEffect, useState } from 'react';
import { useAlAparecer } from '../../hooks/useAlAparecer.js';
import { numero } from '../../utils/formato.js';

// Número que sube desde 0 hasta "valor" cuando aparece en pantalla.
//   <Contador valor={1050} />           → 1,050
//   <Contador valor={20} prefijo="+" /> → +20
export default function Contador({ valor, prefijo = '', duracion = 2000, className = 'estadistica-numero' }) {
  const [ref, visible] = useAlAparecer();
  const [actual, setActual] = useState(0);

  useEffect(() => {
    if (!visible) return undefined;
    const inicio = performance.now();
    let cuadro;
    const paso = (ahora) => {
      const progreso = Math.min((ahora - inicio) / duracion, 1);
      setActual(Math.floor(progreso * valor));
      if (progreso < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [visible, valor, duracion]);

  return <span ref={ref} className={className}>{prefijo}{numero(actual)}</span>;
}
