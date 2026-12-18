import { useState } from 'react';
import { Link } from 'react-router';
import GraficoBarras from './GraficoBarras.jsx';
import GraficoDona from './GraficoDona.jsx';
import { useEstadisticas } from '../../hooks/useEstadisticas.js';
import { rutaDe } from '../../config/rutas.js';
import { useAlAparecer } from '../../hooks/useAlAparecer.js';
import { numero } from '../../utils/formato.js';
import { hoyEnLima } from '../../utils/calendario.js';

// "Nuestro impacto": gráfico de barras, dona y barra de progreso,
// con las cifras de data/estadisticas.js. Los textos que explican cada
// gráfico también se calculan de los datos, así nunca los contradicen.
export default function SeccionImpacto() {
  const { totales, adopcionesPorAnio, adopcionesPorEspecie } = useEstadisticas();

  // "En 2025: 219 adopciones, 16% más que en 2024"
  const [anterior, ultimo] = adopcionesPorAnio.slice(-2);
  const crecimiento = Math.round(((ultimo.cantidad - anterior.cantidad) / anterior.cantidad) * 100);
  const [anioActual] = useState(() => Number(hoyEnLima().slice(0, 4)));

  // La barra "85% ya tiene familia" se llena al verla
  const [refBarra, barraVisible] = useAlAparecer({ threshold: 0.5 });

  return (
    // id="impacto": el enlace "Ver nuestro impacto" del Inicio baja hasta aquí
    <section className="seccion seccion-blanca" id="impacto">
      <div className="contenedor">
        <h2 className="seccion-titulo">Nuestro impacto</h2>
        <p className="seccion-subtitulo">Cada historia de esta página es parte de estos números.</p>

        <div className="impacto">
          <article className="impacto-tarjeta">
            <header className="impacto-cabecera">
              <span className="impacto-icono" aria-hidden="true"><i className="fa-solid fa-chart-column"></i></span>
              <div>
                <h3>Adopciones por año</h3>
                {/* El año en curso todavía no terminó: compararlo con uno completo no tendría sentido */}
                {ultimo.anio === anioActual
                  ? <p>En lo que va de {ultimo.anio}: <strong>{ultimo.cantidad} {ultimo.cantidad === 1 ? 'adopción' : 'adopciones'}</strong> registradas en la web.</p>
                  : <p>En {ultimo.anio}: <strong>{ultimo.cantidad} adopciones</strong>, {Math.abs(crecimiento)}% {crecimiento >= 0 ? 'más' : 'menos'} que en {anterior.anio}.</p>}
              </div>
            </header>
            <GraficoBarras descripcion="Adopciones por año"
                           datos={adopcionesPorAnio.map((a) => ({ etiqueta: String(a.anio), valor: a.cantidad }))} />
          </article>

          <article className="impacto-tarjeta">
            <header className="impacto-cabecera">
              <span className="impacto-icono" aria-hidden="true"><i className="fa-solid fa-paw"></i></span>
              <div>
                <h3>¿Quiénes encontraron hogar?</h3>
                <p>Perros y gatos adoptados desde {adopcionesPorAnio[0].anio}.</p>
              </div>
            </header>
            <GraficoDona centro="adopciones" descripcion="Adopciones por especie"
                         datos={adopcionesPorEspecie.map((e) => ({ nombre: e.nombre, valor: e.cantidad, color: e.color, icono: e.icono }))} />
          </article>

          <article className="impacto-tarjeta impacto-progreso">
            <span className="progreso-cifra">{totales.porcentajeAdoptados}<small>%</small></span>
            <div className="progreso-cuerpo">
              <p>De <strong>{numero(totales.rescates)}</strong> mascotas rescatadas, <strong>{numero(totales.adopciones)}</strong>{' '}
                ya tienen familia. Las otras <strong>{numero(totales.esperando)}</strong> todavía te esperan.</p>
              <div ref={refBarra} className={`progreso${barraVisible ? ' visible' : ''}`}
                   style={{ '--progreso': `${totales.porcentajeAdoptados}%` }}
                   role="progressbar" aria-label="Rescatados que ya tienen familia"
                   aria-valuemin="0" aria-valuemax="100" aria-valuenow={totales.porcentajeAdoptados}>
                <span className="progreso-relleno"></span>
              </div>
            </div>
            <Link className="boton boton-primario" to={rutaDe('mascotas')}>Conocer mascotas <i className="fa-solid fa-paw"></i></Link>
          </article>
        </div>

        <p className="impacto-nota">* Cifras de ejemplo para este proyecto.</p>
      </div>
    </section>
  );
}
