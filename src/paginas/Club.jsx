import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import ErrorCampo from '../componentes/comunes/ErrorCampo.jsx';
import { niveles, preguntasClub } from '../data/club.js';
import { useDatos } from '../hooks/useDatos.js';
import { rutaMascota } from '../config/rutas.js';
import { api } from '../servicios/api.js';
import { archivo } from '../utils/archivo.js';
import { lanzarConfeti } from '../utils/confeti.js';

// Club Huellitas: aporte mensual por niveles y apadrinamiento.
// Llegando desde una ficha (/club?nivel=padrino&mascota=rocky#unirme) el
// formulario ya viene con el nivel y la mascota elegidos.
function Nivel({ n, elegido, alElegir }) {
  return (
    <article className={`club-nivel${n.destacado ? ' destacado' : ''}${elegido ? ' elegido' : ''}`}>
      {n.destacado && <span className="club-cinta">El más elegido</span>}
      <span className="club-icono"><i className={`fa-solid ${n.icono}`}></i></span>
      <h3>{n.nombre}</h3>
      <p className="club-monto">
        {n.monto ? <><small>S/</small>{n.monto}<small>/mes</small></> : <span>Tú eliges</span>}
      </p>
      <p className="club-impacto">{n.impacto}</p>
      <ul>
        {n.beneficios.map((b) => <li key={b}><i className="fa-solid fa-check"></i> {b}</li>)}
      </ul>
      <a className={`boton ${elegido ? 'boton-primario' : 'boton-contorno'}`} href="#unirme" onClick={() => alElegir(n.id)}>
        {elegido ? <><i className="fa-solid fa-check"></i> Elegido</> : n.conMascota ? 'Elegir ahijado' : 'Quiero este'}
      </a>
    </article>
  );
}

function Inscripcion({ nivelId, setNivelId, mascotaInicial }) {
  const { mascotas, buscarMascota } = useDatos();
  const [mascotaId, setMascotaId] = useState(mascotaInicial);
  const [montoLibre, setMontoLibre] = useState(50);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(null);

  const nivel = niveles.find((n) => n.id === nivelId) ?? niveles[2];
  const ahijado = nivel.conMascota ? buscarMascota(mascotaId) : null;
  const candidatas = mascotas.filter((m) => m.estado !== 'adoptado');

  const enviar = async (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    setEnviando(true);
    setError(null);
    setErrores({});
    try {
      await api.unirseAlClub({
        ...datos,
        nivel: nivel.id,
        monto: nivel.monto ?? Number(montoLibre),
        mascota: nivel.conMascota ? mascotaId : '',
      });
      setListo({ nombre: datos.nombre.split(' ')[0], ahijado: ahijado?.nombre });
      lanzarConfeti({ y: 0.4 });
    } catch (err) {
      setErrores(err.campos);
      setError(err);
    } finally {
      setEnviando(false);
    }
  };

  if (listo) {
    return (
      <div className="club-listo" role="status">
        <span className="club-icono"><i className="fa-solid fa-heart-circle-check"></i></span>
        <h3>¡Bienvenido al Club, {listo.nombre}!</h3>
        <p>
          {listo.ahijado ? `${listo.ahijado} ya tiene un padrino. ` : ''}
          Te escribiremos por WhatsApp en las próximas 48 horas para coordinar tu aporte mensual.
        </p>
        <Link className="boton boton-contorno" to="/mascotas">Ver a las mascotas</Link>
      </div>
    );
  }

  const invalido = (campo) => (errores[campo] ? { 'aria-invalid': true, 'aria-describedby': `error-${campo}` } : {});

  return (
    <form className="club-formulario" onSubmit={enviar}>
      <div className="club-resumen">
        <span className="club-icono"><i className={`fa-solid ${nivel.icono}`}></i></span>
        <div>
          <small>Nivel elegido</small>
          <strong>{nivel.nombre} · {nivel.monto ? `S/ ${nivel.monto} al mes` : 'monto libre'}</strong>
        </div>
        <select value={nivel.id} onChange={(e) => setNivelId(e.target.value)} aria-label="Cambiar de nivel">
          {niveles.map((n) => <option key={n.id} value={n.id}>{n.nombre}</option>)}
        </select>
      </div>

      {!nivel.monto && (
        <label className="campo">
          <span>¿Cuánto quieres aportar al mes? (S/)</span>
          <input type="number" min="5" max="5000" step="1" value={montoLibre} onChange={(e) => setMontoLibre(e.target.value)}
                 required {...invalido('monto')} />
          <ErrorCampo errores={errores} campo="monto" />
        </label>
      )}

      {nivel.conMascota && (
        <fieldset className="club-ahijados" {...invalido('mascota')}>
          <legend>Elige a tu ahijado</legend>
          <div>
            {candidatas.map((m) => (
              <label key={m.id} className={mascotaId === m.id ? 'elegida' : undefined}>
                <input type="radio" name="ahijado" value={m.id} checked={mascotaId === m.id} onChange={() => setMascotaId(m.id)} required />
                <img src={archivo(m.imagen)} alt="" loading="lazy" />
                <span>{m.nombre}</span>
              </label>
            ))}
          </div>
          {ahijado && <Link className="club-ver-ficha" to={rutaMascota(ahijado.id)}>Conocer a {ahijado.nombre} <i className="fa-solid fa-arrow-right"></i></Link>}
          <ErrorCampo errores={errores} campo="mascota" />
        </fieldset>
      )}

      <div className="club-campos">
        <label className="campo">
          <span>Nombre completo</span>
          <input name="nombre" required minLength={3} maxLength={80} autoComplete="name" {...invalido('nombre')} />
          <ErrorCampo errores={errores} campo="nombre" />
        </label>
        <label className="campo">
          <span>Correo</span>
          <input name="correo" type="email" required maxLength={120} autoComplete="email" {...invalido('correo')} />
          <ErrorCampo errores={errores} campo="correo" />
        </label>
        <label className="campo">
          <span>Celular (WhatsApp)</span>
          <input name="telefono" type="tel" required pattern="\s*9(\s?\d){8}\s*" placeholder="987 654 321"
                 title="Celular de 9 dígitos que empiece con 9" inputMode="tel" autoComplete="tel" {...invalido('telefono')} />
          <ErrorCampo errores={errores} campo="telefono" />
        </label>
        <label className="campo campo-completo">
          <span>Mensaje (opcional)</span>
          <textarea name="mensaje" rows="2" maxLength={500} placeholder="¿Algo que quieras contarnos?" />
        </label>
      </div>
      <div className="campo-trampa" aria-hidden="true">
        <input name="sitio_web" tabIndex={-1} autoComplete="off" />
      </div>

      {error && <p className="mensaje-exito visible es-error" role="alert"><i className="fa-solid fa-triangle-exclamation"></i> {error.message}</p>}

      <button type="submit" className="boton boton-primario boton-grande boton-brillo" disabled={enviando}>
        {enviando ? 'Enviando…' : <>Unirme al Club <i className="fa-solid fa-paw"></i></>}
      </button>
      <small className="club-nota"><i className="fa-solid fa-lock"></i> No te cobramos nada aquí: te contactamos para coordinar el pago.</small>
    </form>
  );
}

export default function Club() {
  const [parametros] = useSearchParams();
  const [nivelId, setNivelId] = useState(niveles.some((n) => n.id === parametros.get('nivel')) ? parametros.get('nivel') : 'guardian');

  return (
    <>
      <title>Club Huellitas: aporte mensual y padrinos | Huellitas</title>
      <meta name="description" content="Únete al Club Huellitas con un aporte mensual o apadrina a una mascota del refugio. Desde S/ 15 al mes." />
      <Cabecera pagina="club" />

      <section className="seccion">
        <div className="contenedor">
          <div className="club-niveles">
            {niveles.map((n) => <Nivel key={n.id} n={n} elegido={n.id === nivelId} alElegir={setNivelId} />)}
          </div>
        </div>
      </section>

      <section className="seccion seccion-blanca" id="unirme">
        <div className="contenedor club-unirme">
          <div>
            <h2 className="seccion-titulo">Únete en 1 minuto</h2>
            <p>Llena tus datos y te escribimos para coordinar tu aporte. Puedes cambiar de nivel o darte de baja cuando quieras.</p>
            <div className="club-preguntas">
              {preguntasClub.map((p) => (
                <details key={p.pregunta}>
                  <summary>{p.pregunta}</summary>
                  <p>{p.respuesta}</p>
                </details>
              ))}
            </div>
          </div>
          <Inscripcion nivelId={nivelId} setNivelId={setNivelId} mascotaInicial={parametros.get('mascota') ?? ''} />
        </div>
      </section>
    </>
  );
}
