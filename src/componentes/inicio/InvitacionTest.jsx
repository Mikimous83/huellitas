import { Link } from 'react-router';
import { useDatos } from '../../hooks/useDatos.js';
import { rutaDe } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';
import { useAlAparecer } from '../../hooks/useAlAparecer.js';

// Sección del Inicio que invita a hacer el test "¿Qué mascota es para ti?".
// A la derecha, un abanico de fotos que se abre al aparecer en pantalla.
export default function InvitacionTest() {
  const [ref, visible] = useAlAparecer({ threshold: 0.25 });
  const fotos = useDatos().mascotas.filter((m) => m.estado !== 'reservado').slice(0, 3);

  return (
    <section className="seccion">
      <div className="contenedor">
        <div className={`invitacion-test${visible ? ' visible' : ''}`} ref={ref}>
          <div className="invitacion-texto">
            <span className="invitacion-etiqueta"><i className="fa-solid fa-wand-magic-sparkles"></i> Nuevo</span>
            <h2>¿Cuál de ellos es tu <span>alma gemela</span>?</h2>
            <p>Responde 6 preguntas rápidas sobre tu estilo de vida y descubre con qué mascota tienes más química. Toma solo 1 minuto.</p>
            <ul className="invitacion-puntos">
              <li><i className="fa-solid fa-stopwatch"></i> 1 minuto</li>
              <li><i className="fa-solid fa-percent"></i> Tu % de compatibilidad</li>
              <li><i className="fa-solid fa-share-nodes"></i> Compártelo</li>
            </ul>
            <Link className="boton boton-grande boton-blanco" to={rutaDe('test')}>
              Hacer el test <i className="fa-solid fa-arrow-right"></i>
            </Link>
          </div>

          <div className="invitacion-abanico" aria-hidden="true">
            {fotos.map((m, i) => (
              <figure key={m.id} className="invitacion-foto" style={{ '--i': i }}>
                <img src={archivo(m.imagen)} alt="" loading="lazy" />
                <figcaption>{m.nombre} <span>{[92, 87, 95][i]}%</span></figcaption>
              </figure>
            ))}
            <span className="invitacion-match"><i className="fa-solid fa-heart"></i> ¡Match!</span>
          </div>
        </div>
      </div>
    </section>
  );
}
