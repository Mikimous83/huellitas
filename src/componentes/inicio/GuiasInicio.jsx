import { Link } from 'react-router';
import TarjetaGuia from '../guias/TarjetaGuia.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';
import { rutaDe } from '../../config/rutas.js';

// Las 3 guías más recientes. Si la API no responde, la sección no aparece.
export default function GuiasInicio() {
  const { datos: guias } = useCarga(api.guias.listar);
  if (!guias?.length) return null;

  return (
    <section className="seccion seccion-blanca">
      <div className="contenedor">
        <div className="seccion-cabecera-fila">
          <div>
            <h2 className="seccion-titulo">Aprende a cuidarlo</h2>
            <p className="seccion-subtitulo">Guías cortas y prácticas para darle la mejor vida.</p>
          </div>
          <Link className="enlace-flecha" to={rutaDe('guias')}>Todas las guías <span><i className="fa-solid fa-arrow-right"></i></span></Link>
        </div>
        <div className="guias-grid">{guias.slice(0, 3).map((g) => <TarjetaGuia key={g.id} g={g} />)}</div>
      </div>
    </section>
  );
}
