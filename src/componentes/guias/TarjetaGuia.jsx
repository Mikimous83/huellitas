import { Link } from 'react-router';
import { rutaGuia } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';
import { CATEGORIAS_GUIA, minutosDeLectura } from './guias.js';

export default function TarjetaGuia({ g, grande = false }) {
  const cat = CATEGORIAS_GUIA[g.categoria];
  return (
    <article className={`tarjeta-guia${grande ? ' grande' : ''}`} style={{ '--color-cat': cat?.color }}>
      <Link to={rutaGuia(g.id)} className="tarjeta-guia-foto" tabIndex={-1} aria-hidden="true">
        {g.foto ? <img src={archivo(g.foto)} alt="" loading="lazy" /> : <i className={`fa-solid ${cat?.icono ?? 'fa-book-open'}`}></i>}
      </Link>
      <div className="tarjeta-guia-cuerpo">
        <span className="tarjeta-guia-cat"><i className={`fa-solid ${cat?.icono}`}></i> {cat?.texto}</span>
        <h3><Link to={rutaGuia(g.id)}>{g.titulo}</Link></h3>
        <p>{g.resumen}</p>
        <span className="tarjeta-guia-meta"><i className="fa-regular fa-clock"></i> {minutosDeLectura(g.contenido)} min de lectura</span>
      </div>
    </article>
  );
}
