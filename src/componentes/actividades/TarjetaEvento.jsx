import BotonCompartir from '../comunes/BotonCompartir.jsx';
import { TIPOS_EVENTO, descargarIcs, diaDelMes, enlaceGoogle, fechaLarga, mesCorto } from '../../utils/calendario.js';
import { archivo } from '../../utils/archivo.js';

// Una actividad: fecha grande a la izquierda, datos y botones de calendario.
//   pasado → se muestra apagado y sin botones
export default function TarjetaEvento({ e, pasado = false }) {
  const tipo = TIPOS_EVENTO[e.tipo] ?? TIPOS_EVENTO.otro;
  return (
    <article className={`evento${pasado ? ' pasado' : ''}`} data-tipo={e.tipo}>
      <div className="evento-fecha" aria-hidden="true">
        <strong>{diaDelMes(e.fecha)}</strong>
        <span>{mesCorto(e.fecha)}</span>
      </div>
      {e.foto && <img className="evento-foto" src={archivo(e.foto)} alt="" loading="lazy" />}
      <div className="evento-cuerpo">
        <span className="evento-tipo"><i className={`fa-solid ${tipo.icono}`}></i> {tipo.texto}</span>
        <h3>{e.titulo}</h3>
        <ul className="evento-datos">
          <li><i className="fa-solid fa-calendar-days"></i> <span className="mayuscula">{fechaLarga(e.fecha)}</span></li>
          <li><i className="fa-solid fa-clock"></i> {e.hora_inicio}{e.hora_fin && ` – ${e.hora_fin}`}</li>
          <li><i className="fa-solid fa-location-dot"></i> {e.lugar}, {e.distrito}</li>
          <li><i className="fa-solid fa-tag"></i> {e.precio}</li>
        </ul>
        <p>{e.descripcion}</p>
        {!pasado && (
          <div className="evento-acciones">
            <a className="boton boton-primario" href={enlaceGoogle(e)} target="_blank" rel="noopener">
              <i className="fa-solid fa-calendar-plus"></i> Google Calendar
            </a>
            <button type="button" className="boton boton-contorno" onClick={() => descargarIcs(e)}>
              <i className="fa-solid fa-calendar-check"></i> Otro calendario
            </button>
            <a className="boton boton-contorno" target="_blank" rel="noopener"
               href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.lugar}, ${e.distrito}, Lima`)}`}>
              <i className="fa-solid fa-map-location-dot"></i> Cómo llegar
            </a>
            {e.enlace && (
              <a className="boton boton-contorno" href={e.enlace} target="_blank" rel="noopener">
                <i className="fa-solid fa-arrow-up-right-from-square"></i> Más información
              </a>
            )}
            <BotonCompartir titulo={e.titulo} texto={`📅 ${e.titulo} — ${fechaLarga(e.fecha)}, ${e.hora_inicio} en ${e.lugar}, ${e.distrito}.`} />
          </div>
        )}
      </div>
    </article>
  );
}
