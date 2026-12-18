import { useState } from 'react';
import { Link } from 'react-router';
import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';
import { rutaDe } from '../../config/rutas.js';
import { TIPOS_EVENTO, diaDelMes, fechaLarga, hoyEnLima, mesCorto } from '../../utils/calendario.js';

// Franja del Inicio con la próxima actividad. Si no hay (o la API falla), no aparece.
export default function ProximaActividad() {
  const { datos: eventos } = useCarga(api.eventos.listar);
  const [hoy] = useState(hoyEnLima);
  const e = eventos?.find((x) => x.fecha >= hoy);
  if (!e) return null;

  const tipo = TIPOS_EVENTO[e.tipo] ?? TIPOS_EVENTO.otro;
  return (
    <section className="contenedor">
      <Link className="proxima-actividad" to={rutaDe('actividades')}>
        <span className="evento-fecha" aria-hidden="true">
          <strong>{diaDelMes(e.fecha)}</strong>
          <span>{mesCorto(e.fecha)}</span>
        </span>
        <span className="proxima-texto">
          <small><i className={`fa-solid ${tipo.icono}`}></i> Próxima actividad · {tipo.texto}</small>
          <strong>{e.titulo}</strong>
          <span><span className="mayuscula">{fechaLarga(e.fecha)}</span>, {e.hora_inicio} · {e.lugar}, {e.distrito}</span>
        </span>
        <span className="proxima-ver">Ver todas <i className="fa-solid fa-arrow-right"></i></span>
      </Link>
    </section>
  );
}
