import { Link } from 'react-router';
import Testimonios from '../testimonios/Testimonios.jsx';
import { rutaDe } from '../../config/rutas.js';

// Algunas historias de adopción (tarjetas que giran).
export default function Historias({ limite = 3 }) {
  return (
    <section className="seccion seccion-blanca">
      <div className="contenedor">
        <h2 className="seccion-titulo">Historias que inspiran</h2>
        <p className="seccion-subtitulo">Familias reales que encontraron a su compañero de vida.</p>

        <Testimonios limite={limite} />

        <div className="centrado">
          <Link className="boton boton-primario" to={rutaDe('casos-exito')}>Leer más historias</Link>
        </div>
      </div>
    </section>
  );
}
