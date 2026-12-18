import { useAlAparecer } from '../../hooks/useAlAparecer.js';
import { numero } from '../../utils/formato.js';

// Gráfico de dona hecho con SVG (sin librerías).
// Truco: el círculo mide exactamente 100 de largo (radio 15.915),
// así cada porcentaje es directamente el largo de su trazo.
//   <GraficoDona datos={[{ nombre: 'Perros', valor: 630, color: '...', icono: 'fa-dog' }]}
//                centro="adopciones" descripcion="Adopciones por especie" />
const RADIO = 15.915;

export default function GraficoDona({ datos, centro = '', descripcion = 'Gráfico de dona' }) {
  const [ref, visible] = useAlAparecer({ threshold: 0.3 });
  const total = datos.reduce((suma, d) => suma + d.valor, 0);

  // Cada trozo empieza donde terminó el anterior (suma de los porcentajes previos)
  const porcentajes = datos.map((d) => (d.valor / total) * 100);
  const partes = datos.map((d, i) => ({
    ...d,
    i,
    porcentaje: porcentajes[i],
    inicio: porcentajes.slice(0, i).reduce((a, b) => a + b, 0),
  }));

  const resumen = partes.map((p) => `${p.nombre}: ${p.valor} (${Math.round(p.porcentaje)}%)`).join(', ');

  return (
    <div ref={ref} className={`grafico-dona${visible ? ' visible' : ''}`}>
      <div className="dona" role="img" aria-label={`${descripcion}. ${resumen}`}>
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <circle className="dona-fondo" cx="21" cy="21" r={RADIO}></circle>
          {partes.map((p) => (
            // Desplazamiento 25 = empezar arriba (a las 12 en punto)
            <circle key={p.nombre} className="dona-trozo" cx="21" cy="21" r={RADIO}
                    style={{ '--largo': p.porcentaje, '--i': p.i, stroke: p.color }}
                    strokeDashoffset={25 - p.inicio}></circle>
          ))}
        </svg>
        <div className="dona-centro" aria-hidden="true">
          <strong>{numero(total)}</strong>
          <small>{centro}</small>
        </div>
      </div>
      <ul className="dona-leyenda">
        {partes.map((p) => (
          <li key={p.nombre} className="dona-leyenda-item" style={{ '--color': p.color }}>
            <span className="dona-leyenda-icono"><i className={`fa-solid ${p.icono}`}></i></span>
            <span className="dona-leyenda-texto">
              <strong>{p.nombre}</strong>
              <small>{numero(p.valor)} adoptados</small>
            </span>
            <span className="dona-leyenda-porcentaje">{Math.round(p.porcentaje)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
