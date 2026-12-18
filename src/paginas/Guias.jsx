import { useSearchParams } from 'react-router';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import AvisoError from '../componentes/comunes/AvisoError.jsx';
import TarjetaGuia from '../componentes/guias/TarjetaGuia.jsx';
import { CATEGORIAS_GUIA } from '../componentes/guias/guias.js';
import { useCarga } from '../hooks/useCarga.js';
import { api } from '../servicios/api.js';

// Guías de cuidado. La categoría elegida queda en la dirección (/guias?tema=salud)
// para poder compartirla.
export default function Guias() {
  const { datos: guias, error, cargando, recargar } = useCarga(api.guias.listar);
  const [params, setParams] = useSearchParams();
  const tema = CATEGORIAS_GUIA[params.get('tema')] ? params.get('tema') : 'todas';

  const todas = guias ?? [];
  const usadas = Object.keys(CATEGORIAS_GUIA).filter((c) => todas.some((g) => g.categoria === c));
  const destacada = tema === 'todas' ? (todas.find((g) => g.destacado) ?? todas[0]) : null;
  const resto = todas.filter((g) => g !== destacada && (tema === 'todas' || g.categoria === tema));

  const elegir = (t) => setParams(t === 'todas' ? {} : { tema: t }, { replace: true });

  return (
    <>
      <title>Guías de cuidado para perros y gatos | Huellitas</title>
      <meta name="description" content="Guías prácticas sobre la primera semana con tu mascota adoptada, vacunas, alimentación y comportamiento." />
      <Cabecera pagina="guias" />

      <section className="seccion">
        <div className="contenedor">
          {usadas.length > 1 && (
            <div className="guias-temas" role="group" aria-label="Filtrar por tema">
              <button type="button" className={tema === 'todas' ? 'activo' : undefined} aria-pressed={tema === 'todas'} onClick={() => elegir('todas')}>
                <i className="fa-solid fa-layer-group"></i> Todas
              </button>
              {usadas.map((c) => (
                <button key={c} type="button" className={tema === c ? 'activo' : undefined} aria-pressed={tema === c}
                        style={{ '--color-cat': CATEGORIAS_GUIA[c].color }} onClick={() => elegir(c)}>
                  <i className={`fa-solid ${CATEGORIAS_GUIA[c].icono}`}></i> {CATEGORIAS_GUIA[c].texto}
                </button>
              ))}
            </div>
          )}

          {cargando && <div className="cargando-tarjetas" aria-busy="true"><span></span><span></span><span></span></div>}
          {error && <AvisoError error={error} alReintentar={recargar} />}

          {destacada && <TarjetaGuia g={destacada} grande />}
          {resto.length > 0 && <div className="guias-grid">{resto.map((g) => <TarjetaGuia key={g.id} g={g} />)}</div>}
          {!cargando && !error && !destacada && resto.length === 0 && (
            <div className="sin-resultados">
              <span className="sin-resultados-icono" aria-hidden="true"><i className="fa-solid fa-book-open"></i></span>
              <p>Pronto publicaremos guías sobre este tema.</p>
            </div>
          )}
        </div>
      </section>

      <LlamadoFinal pagina="guias" />
    </>
  );
}
