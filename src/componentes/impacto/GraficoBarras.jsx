import { useAlAparecer } from '../../hooks/useAlAparecer.js';
import { numero } from '../../utils/formato.js';

// Gráfico de barras verticales hecho con HTML y CSS (sin librerías).
// Las barras crecen cuando el gráfico aparece en pantalla.
//   <GraficoBarras datos={[{ etiqueta: '2016', valor: 28 }, ...]} descripcion="Adopciones por año" />

// 219 → 250, 1340 → 1500: deja aire arriba de la barra más alta
function redondearHaciaArriba(valor) {
  const paso = 10 ** Math.floor(Math.log10(valor)) / 2;
  return Math.ceil(valor / paso) * paso;
}

export default function GraficoBarras({ datos, descripcion = 'Gráfico de barras' }) {
  const [ref, visible] = useAlAparecer({ threshold: 0.3 });
  const tope = redondearHaciaArriba(Math.max(...datos.map((d) => d.valor)));
  const ultimo = datos.length - 1;

  // Texto para lectores de pantalla con todos los valores
  const resumen = datos.map((d) => `${d.etiqueta}: ${d.valor}`).join(', ');

  return (
    <div ref={ref} className={`grafico-barras${visible ? ' visible' : ''}`} role="img" aria-label={`${descripcion}. ${resumen}`}>
      <div className="grafico-lineas" aria-hidden="true">
        {[1, 0.8, 0.6, 0.4, 0.2, 0].map((f) => (
          <span key={f} className="grafico-linea" style={{ '--pos': `${f * 100}%` }}><small>{Math.round(tope * f)}</small></span>
        ))}
      </div>
      <div className="grafico-columnas" aria-hidden="true">
        {datos.map((d, i) => (
          <div key={d.etiqueta} className={`barra${i === ultimo ? ' barra-destacada' : ''}`} style={{ '--alto': d.valor / tope, '--i': i }}>
            <span className="barra-columna">
              <span className="barra-valor">{numero(d.valor)}</span>
            </span>
            <span className="barra-etiqueta">{d.etiqueta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
