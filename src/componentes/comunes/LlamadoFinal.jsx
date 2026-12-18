import { Link } from 'react-router';
import { paginas } from '../../data/paginas.js';
import { rutaDe } from '../../config/rutas.js';

// Cierre con foto de fondo al final de las páginas internas.
// Los textos salen de data/paginas.js:   <LlamadoFinal pagina="faq" />
export default function LlamadoFinal({ pagina }) {
  const d = paginas[pagina]?.cierre;
  if (!d) return null;

  return (
    <section className="llamado-final">
      <div className="contenedor">
        <h2>{d.titulo}</h2>
        <p>{d.texto}</p>
        <Link className="boton boton-grande boton-brillo" to={rutaDe(d.boton.ruta)}>
          {d.boton.texto} <i className={`fa-solid ${d.boton.icono}`}></i>
        </Link>
      </div>
    </section>
  );
}
