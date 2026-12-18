import FormularioAdopcion from './FormularioAdopcion.jsx';
import { sitio } from '../../config/sitio.js';

// Página Contacto: datos de contacto (de config/sitio.js) + formulario.
// Datos de la columna izquierda: clave de config/sitio.js + ícono
const datos = [
  { clave: 'direccion', etiqueta: 'Dirección', icono: 'fa-location-dot' },
  { clave: 'telefono', etiqueta: 'Teléfono', icono: 'fa-phone' },
  { clave: 'correo', etiqueta: 'Correo', icono: 'fa-envelope' },
  { clave: 'horario', etiqueta: 'Horario', icono: 'fa-clock' },
];

export default function Contacto() {
  return (
    <section className="seccion">
      <div className="contenedor contacto">
        <aside className="contacto-info">
          <h2>Hablemos <i className="fa-solid fa-comments"></i></h2>
          <p className="contacto-intro">¿Tienes dudas antes de adoptar? Escríbenos o visítanos.</p>
          <ul className="contacto-lista">
            {datos.map((d) => (
              <li key={d.clave}>
                <span className="contacto-icono"><i className={`fa-solid ${d.icono}`}></i></span>
                <div><small>{d.etiqueta}</small><strong>{sitio[d.clave] ?? ''}</strong></div>
              </li>
            ))}
          </ul>
        </aside>

        <FormularioAdopcion />
      </div>
    </section>
  );
}
