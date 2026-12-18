import { Link } from 'react-router';
import Contador from './Contador.jsx';
import { useEstadisticas } from '../../hooks/useEstadisticas.js';
import { rutaDe } from '../../config/rutas.js';

// Cuatro cifras con contador animado (ver hooks/useEstadisticas.js).
// "Buscan hogar hoy" es la cantidad real de mascotas publicadas en la web.
const cifras = [
  { clave: 'adopciones', texto: 'Adopciones exitosas', icono: 'fa-house-chimney' },
  { clave: 'rescates', texto: 'Mascotas rescatadas', icono: 'fa-dog' },
  { clave: 'buscanHogar', texto: 'Buscan hogar hoy', icono: 'fa-heart', vivo: true },
  { clave: 'anios', texto: 'Años ayudando', icono: 'fa-star' },
];

export default function Estadisticas() {
  const { totales } = useEstadisticas();
  return (
    <section className="contenedor">
      <div className="estadisticas">
        {cifras.map((c) => (
          <div className={`estadistica${c.vivo ? ' en-vivo' : ''}`} key={c.clave}>
            <div className="estadistica-icono"><i className={`fa-solid ${c.icono}`}></i></div>
            <Contador valor={totales[c.clave]} />
            <span className="estadistica-texto">
              {c.vivo && <span className="punto-vivo" aria-hidden="true"></span>}
              {c.texto}
            </span>
            {c.vivo && <Link className="estadistica-enlace" to={rutaDe('mascotas')}>Conócelos</Link>}
          </div>
        ))}
      </div>
      <p className="estadisticas-enlace">
        <Link to={rutaDe('casos-exito', {}, 'impacto')}>Ver nuestro impacto en gráficos <i className="fa-solid fa-arrow-right"></i></Link>
      </p>
    </section>
  );
}
