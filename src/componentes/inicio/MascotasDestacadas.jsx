import { Link } from 'react-router';
import TarjetaMascota from '../mascotas/TarjetaMascota.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { rutaDe } from '../../config/rutas.js';

// Algunas mascotas en adopción (las primeras "limite" que manda la API).
export default function MascotasDestacadas({ limite = 4 }) {
  const { mascotas } = useDatos();
  return (
    <section className="seccion">
      <div className="contenedor">
        <h2 className="seccion-titulo">Te están esperando</h2>
        <p className="seccion-subtitulo">Conoce a algunos de nuestros amigos que buscan una familia.</p>

        <div className="mascotas-grid">
          {mascotas.slice(0, limite).map((m, i) => <TarjetaMascota key={m.id} mascota={m} orden={i} />)}
        </div>

        <div className="centrado">
          <Link className="boton boton-primario" to={rutaDe('mascotas')}>Ver todas las mascotas</Link>
        </div>
      </div>
    </section>
  );
}
