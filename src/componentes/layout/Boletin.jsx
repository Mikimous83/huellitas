import { useState } from 'react';
import ErrorCampo from '../comunes/ErrorCampo.jsx';
import { api } from '../../servicios/api.js';

// Suscripción al boletín, arriba del pie de página.
const TEMAS = [
  { id: 'adopciones', texto: 'Rescates nuevos', icono: 'fa-paw' },
  { id: 'actividades', texto: 'Ferias y campañas', icono: 'fa-calendar-days' },
  { id: 'tienda', texto: 'Ofertas de la tienda', icono: 'fa-tags' },
  { id: 'guias', texto: 'Guías de cuidado', icono: 'fa-book-open' },
];

export default function Boletin() {
  const [correo, setCorreo] = useState('');
  const [temas, setTemas] = useState(['adopciones', 'actividades']);
  const [estado, setEstado] = useState('listo');           // listo | enviando | hecho | ya
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');

  const alternar = (id) => setTemas((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  const enviar = async (e) => {
    e.preventDefault();
    if (!temas.length) {
      setErrores({ intereses: 'Elige al menos un tema.' });
      return;
    }
    setEstado('enviando');
    setErrores({});
    setError('');
    const trampa = new FormData(e.currentTarget).get('sitio_web');
    try {
      await api.suscribirse({ correo: correo.trim(), intereses: temas, sitio_web: trampa });
      setEstado('hecho');
    } catch (err) {
      if (err.estado === 409) {
        setEstado('ya');
        return;
      }
      setErrores(err.campos);
      if (!Object.keys(err.campos).length) setError(err.message);
      setEstado('listo');
    }
  };

  if (estado === 'hecho' || estado === 'ya') {
    return (
      <section className="boletin">
        <div className="contenedor boletin-hecho" role="status">
          <span className="boletin-icono"><i className={`fa-solid ${estado === 'hecho' ? 'fa-envelope-circle-check' : 'fa-heart'}`}></i></span>
          <div>
            <h2>{estado === 'hecho' ? '¡Ya eres parte de la manada!' : '¡Ya estabas suscrito!'}</h2>
            <p>{estado === 'hecho'
              ? 'Te escribiremos solo cuando haya novedades de los temas que elegiste. Nada de spam.'
              : 'Ese correo ya recibe nuestras novedades. ¡Gracias por seguirnos!'}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="boletin" aria-labelledby="boletin-titulo">
      <div className="contenedor boletin-contenido">
        <div className="boletin-texto">
          <span className="boletin-icono"><i className="fa-solid fa-envelope-open-text"></i></span>
          <div>
            <h2 id="boletin-titulo">Entérate primero</h2>
            <p>Rescates nuevos, ferias de adopción y ofertas solidarias en tu correo. Una o dos veces al mes.</p>
          </div>
        </div>
        <form className="boletin-form" onSubmit={enviar}>
          <div className="boletin-fila">
            <label className="sr-only" htmlFor="boletin-correo">Tu correo</label>
            <input id="boletin-correo" type="email" required maxLength={120} placeholder="tucorreo@ejemplo.com" autoComplete="email"
                   value={correo} onChange={(e) => setCorreo(e.target.value)}
                   aria-invalid={Boolean(errores.correo)} aria-describedby={errores.correo ? 'error-correo-boletin' : undefined} />
            <button type="submit" className="boton boton-primario" disabled={estado === 'enviando'}>
              {estado === 'enviando' ? 'Enviando…' : <>Suscribirme <i className="fa-solid fa-paper-plane"></i></>}
            </button>
          </div>
          <ErrorCampo errores={{ 'correo-boletin': errores.correo }} campo="correo-boletin" />
          <div className="boletin-temas" role="group" aria-label="Temas que te interesan">
            {TEMAS.map((t) => (
              <button key={t.id} type="button" aria-pressed={temas.includes(t.id)} className={temas.includes(t.id) ? 'activo' : undefined}
                      onClick={() => alternar(t.id)}>
                <i className={`fa-solid ${temas.includes(t.id) ? 'fa-check' : t.icono}`}></i> {t.texto}
              </button>
            ))}
          </div>
          <ErrorCampo errores={errores} campo="intereses" />
          {error && <p className="boletin-error" role="alert"><i className="fa-solid fa-triangle-exclamation"></i> {error}</p>}
          <div className="campo-trampa" aria-hidden="true"><input name="sitio_web" tabIndex={-1} autoComplete="off" /></div>
        </form>
      </div>
    </section>
  );
}
