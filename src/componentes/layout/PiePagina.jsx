import { Link } from 'react-router';
import Logo from './Logo.jsx';
import { rutas } from '../../config/rutas.js';
import { sitio } from '../../config/sitio.js';

const anio = new Date().getFullYear();

// Pie de página con los datos de config/sitio.js y las rutas.
export default function PiePagina() {
  return (
    <footer className="pie">
      <div className="pie-contenido contenedor">
        <div>
          <h3 className="pie-logo"><Logo /> {sitio.nombre}</h3>
          <p>{sitio.eslogan}</p>
          <h3 className="pie-subtitulo">Síguenos</h3>
          <div className="redes">
            {sitio.redes.map((red) => (
              <a key={red.nombre} className="red" href={red.url} target="_blank" rel="noopener"
                 aria-label={red.nombre} title={red.nombre}>
                <i className={red.icono} aria-hidden="true"></i>
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3>Adopta</h3>
          <ul>
            {rutas.filter((r) => !r.grupo).map((r) => <li key={r.id}><Link to={r.ruta}>{r.nombre}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3>Comunidad y ayuda</h3>
          <ul>
            {rutas.filter((r) => r.grupo).map((r) => <li key={r.id}><Link to={r.ruta}>{r.nombre}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3>Contacto</h3>
          <p className="pie-dato"><i className="fa-solid fa-location-dot"></i> {sitio.direccion}</p>
          <p className="pie-dato"><i className="fa-solid fa-phone"></i> {sitio.telefono}</p>
          <p className="pie-dato"><i className="fa-solid fa-envelope"></i> {sitio.correo}</p>
        </div>
      </div>
      <p className="pie-copy">
        © {anio} {sitio.nombre}. Hecho con <i className="fa-solid fa-heart"></i> para las mascotas.
        <Link className="pie-admin" to="/admin"><i className="fa-solid fa-lock"></i> Acceso del refugio</Link>
      </p>
    </footer>
  );
}
