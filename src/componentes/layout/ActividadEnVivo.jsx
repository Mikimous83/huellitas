import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { rutaMascota } from '../../config/rutas.js';
import { textoEvento, useTiempoRealStore } from '../../stores/tiempoReal.js';

// Aviso flotante con lo que pasa en vivo (llega por WebSocket).
// Muestra el evento más nuevo durante 7 segundos.
const DURACION = 7000;

export default function ActividadEnVivo() {
  const ultimo = useTiempoRealStore((s) => s.eventos[0]);
  const personas = useTiempoRealStore((s) => s.personas);
  const [cerradoId, setCerradoId] = useState(null);
  const [vencidoId, setVencidoId] = useState(null);

  useEffect(() => {
    if (!ultimo) return undefined;
    const reloj = setTimeout(() => setVencidoId(ultimo.id), DURACION);
    return () => clearTimeout(reloj);
  }, [ultimo]);

  const info = ultimo && textoEvento(ultimo);
  if (!info || ultimo.id === cerradoId || ultimo.id === vencidoId) return null;

  return (
    <div className="en-vivo" role="status" key={ultimo.id}>
      <span className="en-vivo-icono"><i className={`fa-solid ${info.icono}`}></i></span>
      <div>
        <small><span className="punto-vivo" aria-hidden="true"></span>En vivo{personas > 1 && ` · ${personas} personas conectadas`}</small>
        {/* Una mascota adoptada ya no tiene ficha pública: ese aviso no lleva enlace */}
        {ultimo.mascota && ultimo.tipo !== 'adopcion'
          ? <Link to={rutaMascota(ultimo.mascota)}>{info.texto}</Link>
          : <p>{info.texto}</p>}
      </div>
      <button type="button" onClick={() => setCerradoId(ultimo.id)} aria-label="Cerrar aviso">
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
}
