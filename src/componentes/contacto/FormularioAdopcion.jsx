import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import ErrorCampo from '../comunes/ErrorCampo.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { rutaMascota } from '../../config/rutas.js';
import { api } from '../../servicios/api.js';
import { archivo } from '../../utils/archivo.js';
import { enlaceWhatsapp } from '../../utils/whatsapp.js';
import { lanzarConfeti } from '../../utils/confeti.js';

// Formulario de adopción.
// - La lista de mascotas viene de la API (o de data/mascotas.js si está apagada).
//   Las que son "solo apadrinamiento" no aparecen: esas se apadrinan desde su ficha.
// - Si vienes desde "Adoptar a Luna" (?mascota=luna), Luna ya aparece elegida.
// - Dos formas de enviar; las dos guardan la solicitud en la API:
//     "Enviar solicitud"    → queda en el panel /admin para que el refugio la revise.
//     "Enviar por WhatsApp" → además abre WhatsApp con todos los datos ya escritos.
// - Si la API rechaza algún dato (422), el mensaje aparece debajo de ese campo.
const textoMascota = (m) => `${m.nombre} (${m.especie === 'gato' ? 'gato' : 'perro'})`;

function mensajeWhatsapp(datos, elegida) {
  return [
    `¡Hola! 🐾 Quiero adoptar a ${elegida ? textoMascota(elegida) : 'una mascota'}.`,
    '',
    `👤 Nombre: ${datos.nombre}`,
    `📧 Correo: ${datos.correo}`,
    `📱 Teléfono: ${datos.telefono}`,
    `🏠 Vivo en: ${datos.vivienda}`,
    `💬 ${datos.motivo}`,
  ].join('\n');
}

export default function FormularioAdopcion() {
  const { mascotas, buscarMascota } = useDatos();
  const [parametros] = useSearchParams();
  const [elegidaId, setElegidaId] = useState(parametros.get('mascota') ?? '');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);          // { tipo: 'exito' | 'error', texto }
  const [errores, setErrores] = useState({});        // { campo: mensaje } que devolvió la API
  const enAdopcion = mascotas.filter((m) => m.modalidad !== 'apadrinamiento');
  const elegida = buscarMascota(elegidaId);
  const soloApadrinar = elegida?.modalidad === 'apadrinamiento';

  const invalido = (campo) => ({
    'aria-invalid': Boolean(errores[campo]) || undefined,
    'aria-describedby': errores[campo] ? `error-${campo}` : undefined,
  });

  // Al corregir un campo, se borra su mensaje de error
  const alEscribir = (e) => {
    const campo = e.target.name;
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(formulario));
    datos.nombre = datos.nombre.trim();
    const porWhatsapp = evento.nativeEvent.submitter?.value === 'whatsapp';

    // WhatsApp se abre ya mismo: si se esperara a la API, el navegador
    // bloquearía la ventana por no venir directo del clic.
    if (porWhatsapp) window.open(enlaceWhatsapp(mensajeWhatsapp(datos, elegida)), '_blank', 'noopener');

    setEnviando(true);
    setAviso(null);
    setErrores({});
    try {
      await api.enviarSolicitud({ ...datos, canal: porWhatsapp ? 'whatsapp' : 'formulario' });
      const espera = elegida ? `${elegida.nombre} ya te está esperando` : 'Te contactaremos pronto';
      setAviso({
        tipo: 'exito',
        texto: `¡Gracias, ${datos.nombre}! ${porWhatsapp ? 'Termina de enviar tu mensaje en WhatsApp.' : 'Recibimos tu solicitud y te escribiremos en menos de 48 horas.'} ${espera}.`,
      });
      lanzarConfeti({ y: 0.4 });
      formulario.reset();
      setElegidaId('');
    } catch (error) {
      setErrores(error.campos);
      const primerCampo = Object.keys(error.campos)[0];
      if (primerCampo) formulario.elements[primerCampo]?.focus?.();
      setAviso({
        tipo: 'error',
        texto: porWhatsapp
          ? `Abrimos WhatsApp para que nos escribas, pero no pudimos guardar la solicitud en la web: ${error.message}`
          : `${error.message}${error.pasajero ? ' También puedes enviarla por WhatsApp.' : ''}`,
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form id="formulario-adopcion" className="formulario-adopcion" onSubmit={enviar} onInput={alEscribir}>
      {/* Mascota elegida: foto y nombre arriba del formulario */}
      {elegida && !soloApadrinar && (
        <div className="campo-completo formulario-elegida">
          <img src={archivo(elegida.imagen)} alt="" />
          <div>
            <small>Estás pidiendo adoptar a</small>
            <strong>{elegida.nombre}</strong>
            <Link to={rutaMascota(elegida.id)}>Ver su ficha</Link>
          </div>
          <span className="formulario-elegida-corazon" aria-hidden="true"><i className="fa-solid fa-heart"></i></span>
        </div>
      )}
      {soloApadrinar && (
        <p className="campo-completo aviso-apadrinar">
          <i className="fa-solid fa-hand-holding-heart"></i> {elegida.nombre} no está en adopción, pero puedes
          {' '}<Link to={`/club?nivel=padrino&mascota=${elegida.id}`}>apadrinarla</Link>.
        </p>
      )}

      <div className="campo">
        <label htmlFor="nombre">Nombre completo</label>
        <input type="text" id="nombre" name="nombre" placeholder="Ej. María González" autoComplete="name" required minLength={3} maxLength={80} {...invalido('nombre')} />
        <ErrorCampo errores={errores} campo="nombre" />
      </div>

      <div className="campo">
        <label htmlFor="correo">Correo</label>
        <input type="email" id="correo" name="correo" placeholder="correo@ejemplo.com" autoComplete="email" required maxLength={120} {...invalido('correo')} />
        <ErrorCampo errores={errores} campo="correo" />
      </div>

      <div className="campo">
        <label htmlFor="telefono">Celular</label>
        {/* 9 dígitos que empiezan con 9 (celular de Perú); se aceptan espacios */}
        <input type="tel" id="telefono" name="telefono" placeholder="987 654 321" autoComplete="tel" required
               pattern="\s*9(\s?\d){8}\s*" title="Escribe un celular de 9 dígitos que empiece con 9" inputMode="tel" {...invalido('telefono')} />
        <ErrorCampo errores={errores} campo="telefono" />
      </div>

      <div className="campo">
        <label htmlFor="mascota">Mascota que te interesa</label>
        <select id="mascota" name="mascota" required value={elegida && !soloApadrinar ? elegidaId : ''}
                onChange={(e) => setElegidaId(e.target.value)} {...invalido('mascota')}>
          <option value="">Elige una mascota</option>
          {enAdopcion.map((m) => <option key={m.id} value={m.id}>{textoMascota(m)}</option>)}
        </select>
        <ErrorCampo errores={errores} campo="mascota" />
      </div>

      <fieldset className="campo campo-completo campo-opciones" {...invalido('vivienda')}>
        <legend>¿Dónde vives?</legend>
        {[
          { valor: 'Casa con jardín', icono: 'fa-tree' },
          { valor: 'Casa sin jardín', icono: 'fa-house-chimney' },
          { valor: 'Departamento', icono: 'fa-building' },
        ].map((o) => (
          <label key={o.valor} className="opcion-tarjeta">
            <input type="radio" name="vivienda" value={o.valor} required />
            <i className={`fa-solid ${o.icono}`}></i>
            <span>{o.valor}</span>
          </label>
        ))}
        <ErrorCampo errores={errores} campo="vivienda" />
      </fieldset>

      <div className="campo campo-completo">
        <label htmlFor="motivo">¿Por qué quieres adoptar?</label>
        <textarea id="motivo" name="motivo" rows="4" placeholder="Cuéntanos un poco sobre ti, tu familia y tu hogar..." required minLength={10} maxLength={1000} {...invalido('motivo')}></textarea>
        <ErrorCampo errores={errores} campo="motivo" />
      </div>

      {/* Campo trampa contra robots de spam: las personas no lo ven */}
      <div className="campo-trampa" aria-hidden="true">
        <label htmlFor="sitio_web">No llenes este campo</label>
        <input type="text" id="sitio_web" name="sitio_web" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="campo campo-check campo-completo">
        <input type="checkbox" id="compromiso" name="compromiso" required />
        <label htmlFor="compromiso">Me comprometo a cuidar a mi mascota con responsabilidad y amor.</label>
      </div>

      <div className="campo-completo formulario-botones">
        <button type="submit" value="whatsapp" className="boton boton-whatsapp boton-grande" disabled={enviando}>
          <i className="fa-brands fa-whatsapp"></i> Enviar por WhatsApp
        </button>
        <button type="submit" value="formulario" className="boton boton-primario boton-grande boton-brillo" disabled={enviando}>
          {enviando ? <>Enviando… <i className="fa-solid fa-spinner fa-spin"></i></> : <>Enviar solicitud <i className="fa-solid fa-paper-plane"></i></>}
        </button>
      </div>

      <p id="mensaje-exito" className={`mensaje-exito${aviso ? ' visible' : ''}${aviso?.tipo === 'error' ? ' es-error' : ''}`} role={aviso?.tipo === 'error' ? 'alert' : 'status'}>
        {aviso && <><i className={`fa-solid ${aviso.tipo === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-check'}`}></i> {aviso.texto}</>}
      </p>
    </form>
  );
}
