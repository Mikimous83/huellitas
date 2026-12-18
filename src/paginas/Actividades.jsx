import { useEffect, useState } from 'react';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import AvisoError from '../componentes/comunes/AvisoError.jsx';
import TarjetaEvento from '../componentes/actividades/TarjetaEvento.jsx';
import { useCarga } from '../hooks/useCarga.js';
import { api } from '../servicios/api.js';
import { TIPOS_EVENTO, fechaHora, hoyEnLima } from '../utils/calendario.js';

// Actividades del refugio: ferias de adopción, campañas, voluntariado.
// La API las manda ordenadas: primero las próximas, al final las pasadas.

// Cuenta regresiva hasta el próximo evento (se actualiza cada minuto)
function CuentaRegresiva({ e }) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 60_000);
    return () => clearInterval(reloj);
  }, []);

  const falta = Math.max(0, fechaHora(e.fecha, e.hora_inicio) - ahora);
  const partes = [
    [Math.floor(falta / 86_400_000), 'días'],
    [Math.floor(falta / 3_600_000) % 24, 'horas'],
    [Math.floor(falta / 60_000) % 60, 'min'],
  ];
  if (falta === 0) return <p className="cuenta-ahora"><i className="fa-solid fa-circle"></i> ¡Es hoy! Te esperamos</p>;
  return (
    <div className="cuenta-regresiva" aria-label={`Faltan ${partes.map(([n, t]) => `${n} ${t}`).join(', ')}`}>
      {partes.map(([n, t]) => <div key={t}><strong>{n}</strong><span>{t}</span></div>)}
    </div>
  );
}

export default function Actividades() {
  const { datos: eventos, error, cargando, recargar } = useCarga(api.eventos.listar);
  const [tipo, setTipo] = useState('todos');
  const [verPasados, setVerPasados] = useState(false);

  const [hoy] = useState(hoyEnLima);
  const proximos = (eventos ?? []).filter((e) => e.fecha >= hoy);
  const pasados = (eventos ?? []).filter((e) => e.fecha < hoy);
  const [siguiente] = proximos;
  const filtrados = proximos.slice(1).filter((e) => tipo === 'todos' || e.tipo === tipo);
  const tiposUsados = [...new Set(proximos.map((e) => e.tipo))];

  return (
    <>
      <title>Actividades: ferias y campañas | Huellitas</title>
      <meta name="description" content="Ferias de adopción, campañas de esterilización y vacunación, y jornadas de voluntariado en Lima." />
      <Cabecera pagina="actividades" />

      <section className="seccion">
        <div className="contenedor">
          {cargando && <div className="cargando-tarjetas" aria-busy="true"><span></span><span></span></div>}
          {error && <AvisoError error={error} alReintentar={recargar} />}

          {siguiente && (
            <div className="evento-destacado">
              <div className="evento-destacado-cabecera">
                <span><i className="fa-solid fa-bolt"></i> Próxima actividad</span>
                <CuentaRegresiva e={siguiente} />
              </div>
              <TarjetaEvento e={siguiente} />
            </div>
          )}

          {!cargando && !error && proximos.length === 0 && (
            <div className="sin-resultados">
              <span className="sin-resultados-icono" aria-hidden="true"><i className="fa-solid fa-calendar-days"></i></span>
              <p>Estamos preparando nuevas actividades. Síguenos en redes para enterarte primero.</p>
            </div>
          )}

          {proximos.length > 1 && (
            <>
              <div className="eventos-cabecera">
                <h2>Más adelante</h2>
                {tiposUsados.length > 1 && (
                  <div className="segmento segmento-chico" role="group" aria-label="Filtrar por tipo">
                    <button type="button" className={`segmento-opcion${tipo === 'todos' ? ' activo' : ''}`} onClick={() => setTipo('todos')}>Todas</button>
                    {tiposUsados.map((t) => (
                      <button key={t} type="button" className={`segmento-opcion${tipo === t ? ' activo' : ''}`} onClick={() => setTipo(t)}>
                        <i className={`fa-solid ${TIPOS_EVENTO[t]?.icono}`}></i> {TIPOS_EVENTO[t]?.texto}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="eventos-lista">
                {filtrados.map((e) => <TarjetaEvento key={e.id} e={e} />)}
                {filtrados.length === 0 && <p className="sin-resultados">No hay más actividades de este tipo por ahora.</p>}
              </div>
            </>
          )}

          {pasados.length > 0 && (
            <div className="eventos-pasados">
              <button type="button" className="boton-limpiar" onClick={() => setVerPasados(!verPasados)} aria-expanded={verPasados}>
                <i className={`fa-solid fa-chevron-${verPasados ? 'up' : 'down'}`}></i> {verPasados ? 'Ocultar' : 'Ver'} actividades pasadas ({pasados.length})
              </button>
              {verPasados && <div className="eventos-lista">{pasados.map((e) => <TarjetaEvento key={e.id} e={e} pasado />)}</div>}
            </div>
          )}
        </div>
      </section>

      <LlamadoFinal pagina="actividades" />
    </>
  );
}
