import { Link } from 'react-router';
import { rutaDe } from '../../config/rutas.js';

// Recuadro "¿Listo para cambiar una vida?" con botón a Contacto.
export default function LlamadoAccion() {
  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="llamado-accion">
          <h2>¿Listo para cambiar una vida?</h2>
          <p>Adoptar es gratis, rápido y te acompañamos en todo el proceso.</p>
          <Link className="boton boton-grande" to={rutaDe('contacto')}>Quiero adoptar <i className="fa-solid fa-paw"></i></Link>
        </div>
      </div>
    </section>
  );
}
