// Caja de error con el mensaje del ErrorApi y, si sirve, un botón para reintentar.
//   <AvisoError error={error} alReintentar={cargar} />
// El ícono cambia según el tipo de problema.
function iconoPara(estado) {
  if (estado === 0) return 'fa-wifi';
  if (estado === 401 || estado === 403) return 'fa-lock';
  if (estado === 404) return 'fa-magnifying-glass';
  if (estado === 409) return 'fa-calendar-xmark';
  if (estado === 429) return 'fa-hourglass-half';
  if (estado === 503) return 'fa-screwdriver-wrench';
  if (estado >= 500) return 'fa-server';
  return 'fa-triangle-exclamation';
}

export default function AvisoError({ error, alReintentar, compacto = false }) {
  if (!error) return null;
  return (
    <div className={`aviso-error${compacto ? ' compacto' : ''}`} role="alert">
      <span className="aviso-error-icono" aria-hidden="true"><i className={`fa-solid ${iconoPara(error.estado)}`}></i></span>
      <div>
        <p>{error.message}</p>
        {error.referencia && <small>Código de referencia: {error.referencia}</small>}
      </div>
      {alReintentar && error.estado !== 429 && (
        <button type="button" className="boton boton-contorno" onClick={alReintentar}>
          <i className="fa-solid fa-rotate-right"></i> Reintentar
        </button>
      )}
    </div>
  );
}
