import { useState } from 'react';
import { Link } from 'react-router';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import AvisoError from '../componentes/comunes/AvisoError.jsx';
import ErrorCampo from '../componentes/comunes/ErrorCampo.jsx';
import TarjetaMascota from '../componentes/mascotas/TarjetaMascota.jsx';
import { useVistaPrevia } from '../componentes/admin/useVistaPrevia.js';
import { useDatos } from '../hooks/useDatos.js';
import { api } from '../servicios/api.js';
import { rutaDe } from '../config/rutas.js';
import { enlaceWhatsapp } from '../utils/whatsapp.js';

// Rescatistas independientes publican a un animal que tienen en hogar temporal.
// Nada se publica sin revisión: el envío llega al panel y, al aprobarlo, aparece
// en Mascotas con la etiqueta "Rescate de la comunidad".
const pasos = [
  { icono: 'fa-paper-plane', titulo: 'Envías sus datos', texto: 'Con una buena foto y su historia. No necesitas crear cuenta.' },
  { icono: 'fa-clipboard-check', titulo: 'Lo revisamos', texto: 'En 24 a 48 horas te escribimos para confirmar los detalles.' },
  { icono: 'fa-bullhorn', titulo: 'Lo publicamos', texto: 'Aparece en Mascotas, en el test y en nuestras redes.' },
  { icono: 'fa-house-circle-check', titulo: 'Encontramos su familia', texto: 'Filtramos las solicitudes y coordinamos las visitas contigo.' },
];

const compromisos = [
  'Está en un hogar temporal seguro (no en la calle).',
  'Tiene al menos 2 meses de edad.',
  'Antes de entregarlo estará vacunado y desparasitado; si tiene edad, esterilizado.',
  'La adopción es gratuita: no se cobra por el animal.',
  'Avisarás si ya fue adoptado por otro medio.',
];

function FormularioRescate({ alTerminar }) {
  const [foto, setFoto] = useState(null);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const vistaPrevia = useVistaPrevia(foto);
  const invalido = (c) => (errores[c] ? { 'aria-invalid': true, 'aria-describedby': `error-${c}` } : {});

  const enviar = async (e) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    for (const casilla of ['vacunado', 'desparasitado', 'esterilizado', 'acepta']) {
      datos.set(casilla, datos.get(casilla) ? 'true' : 'false');
    }
    if (!foto) {
      setErrores({ foto: 'Sube una foto: es lo primero que ven las familias.' });
      setError(null);
      e.currentTarget.querySelector('.aviso-subir')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setEnviando(true);
    setError(null);
    setErrores({});
    try {
      await api.publicarRescate(datos);
      alTerminar(datos.get('nombre'));
    } catch (err) {
      setErrores(err.campos);
      setError(err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="aviso-formulario rescate-formulario" onSubmit={enviar}>
      <h2>Datos del rescatado</h2>
      <div className="aviso-form-grid">
        <label className="aviso-subir">
          {vistaPrevia ? <img src={vistaPrevia} alt="Vista previa" /> : <span><i className="fa-solid fa-camera"></i> Agregar foto</span>}
          <input type="file" name="foto" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFoto(e.target.files[0] ?? null)}
                 {...invalido('foto')} />
          <small>De frente, con buena luz (JPG, PNG o WEBP de hasta 5 MB)</small>
          <ErrorCampo errores={errores} campo="foto" />
        </label>

        <div className="aviso-campos">
          <div className="campo-fila">
            <label className="campo">
              <span>Nombre</span>
              <input name="nombre" required minLength={2} maxLength={40} placeholder="¿Cómo le dices?" {...invalido('nombre')} />
              <ErrorCampo errores={errores} campo="nombre" />
            </label>
            <label className="campo">
              <span>Especie</span>
              <select name="especie" defaultValue="perro">
                <option value="perro">Perro</option>
                <option value="gato">Gato</option>
              </select>
            </label>
          </div>
          <div className="campo-fila campo-fila-3">
            <label className="campo">
              <span>Sexo</span>
              <select name="sexo" defaultValue="Hembra">
                <option>Hembra</option>
                <option>Macho</option>
              </select>
            </label>
            <label className="campo">
              <span>Edad aproximada</span>
              <input name="edad" required maxLength={30} placeholder="Ej.: 8 meses" {...invalido('edad')} />
              <ErrorCampo errores={errores} campo="edad" />
            </label>
            <label className="campo">
              <span>Tamaño</span>
              <select name="tamano" defaultValue="Mediano">
                <option>Pequeño</option>
                <option>Mediano</option>
                <option>Grande</option>
              </select>
            </label>
          </div>
          <label className="campo">
            <span>Descripción corta</span>
            <input name="descripcion" required minLength={10} maxLength={200} placeholder="Juguetona, le encanta dormir al sol y se lleva bien con gatos"
                   {...invalido('descripcion')} />
            <ErrorCampo errores={errores} campo="descripcion" />
          </label>
          <label className="campo">
            <span>Su historia <small>(opcional)</small></span>
            <textarea name="historia" rows="3" maxLength={1500} placeholder="¿Dónde y cómo la rescataste? ¿Cómo está ahora?" {...invalido('historia')} />
            <ErrorCampo errores={errores} campo="historia" />
          </label>
          <fieldset className="rescate-salud">
            <legend>Salud</legend>
            {[['vacunado', 'Vacunado'], ['desparasitado', 'Desparasitado'], ['esterilizado', 'Esterilizado']].map(([nombre, texto]) => (
              <label key={nombre} className="campo-check-simple">
                <input type="checkbox" name={nombre} />
                <span>{texto}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <h2>Tus datos de rescatista</h2>
      <p className="rescate-privacidad"><i className="fa-solid fa-lock"></i> En la web solo se mostrará tu primer nombre. Tu celular y correo los usa únicamente el refugio para coordinar.</p>
      <div className="campo-fila campo-fila-3">
        <label className="campo">
          <span>Nombre completo</span>
          <input name="rescatista_nombre" required minLength={3} maxLength={80} autoComplete="name" {...invalido('rescatista_nombre')} />
          <ErrorCampo errores={errores} campo="rescatista_nombre" />
        </label>
        <label className="campo">
          <span>Celular (WhatsApp)</span>
          <input name="rescatista_telefono" type="tel" required pattern="\s*9(\s?\d){8}\s*" inputMode="tel" placeholder="987 654 321"
                 title="Celular de 9 dígitos que empiece con 9" autoComplete="tel" {...invalido('rescatista_telefono')} />
          <ErrorCampo errores={errores} campo="rescatista_telefono" />
        </label>
        <label className="campo">
          <span>Correo</span>
          <input name="rescatista_correo" type="email" required maxLength={120} autoComplete="email" {...invalido('rescatista_correo')} />
          <ErrorCampo errores={errores} campo="rescatista_correo" />
        </label>
      </div>
      <label className="campo">
        <span>Distrito donde está</span>
        <input name="distrito" required minLength={2} maxLength={60} placeholder="Ej.: Los Olivos" {...invalido('distrito')} />
        <ErrorCampo errores={errores} campo="distrito" />
      </label>
      <label className="campo-check-simple">
        <input type="checkbox" name="acepta" required {...invalido('acepta')} />
        <span>Cumplo con el compromiso de rescatista de esta página y acepto que Huellitas coordine las solicitudes de adopción.</span>
      </label>
      <ErrorCampo errores={errores} campo="acepta" />
      <div className="campo-trampa" aria-hidden="true"><input name="sitio_web" tabIndex={-1} autoComplete="off" /></div>

      <AvisoError error={error} compacto />
      <button type="submit" className="boton boton-primario boton-grande" disabled={enviando}>
        {enviando ? 'Enviando…' : <>Enviar para revisión <i className="fa-solid fa-paper-plane"></i></>}
      </button>
    </form>
  );
}

export default function PublicarRescate() {
  const { mascotas } = useDatos();
  const [enviado, setEnviado] = useState('');
  const deLaComunidad = mascotas.filter((m) => m.origen === 'comunidad');

  return (
    <>
      <title>Publica un rescate | Huellitas</title>
      <meta name="description" content="¿Rescataste a un perro o gato? Publícalo gratis en Huellitas: lo revisamos y te ayudamos a encontrarle una familia." />
      <Cabecera pagina="publicar-rescate" />

      <section className="seccion">
        <div className="contenedor">
          <ol className="rescate-pasos">
            {pasos.map((p, i) => (
              <li key={p.titulo}>
                <span className="rescate-paso-icono"><i className={`fa-solid ${p.icono}`}></i><b>{i + 1}</b></span>
                <strong>{p.titulo}</strong>
                <p>{p.texto}</p>
              </li>
            ))}
          </ol>

          {enviado ? (
            <div className="rescate-gracias" role="status">
              <span className="rescate-gracias-icono"><i className="fa-solid fa-circle-check"></i></span>
              <h2>¡Gracias por rescatar a {enviado}!</h2>
              <p>Recibimos sus datos. Te escribiremos por WhatsApp en 24 a 48 horas para confirmar la información antes de publicarlo.</p>
              <div className="rescate-gracias-acciones">
                <button type="button" className="boton boton-contorno" onClick={() => { setEnviado(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  Publicar otro rescate
                </button>
                <Link to={rutaDe('guias')} className="boton boton-primario">Ver guías de cuidado</Link>
              </div>
            </div>
          ) : (
            <div className="rescate-layout">
              <FormularioRescate alTerminar={(nombre) => { setEnviado(nombre); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
              <aside className="rescate-compromiso">
                <h2><i className="fa-solid fa-handshake-angle"></i> Compromiso de rescatista</h2>
                <ul>
                  {compromisos.map((c) => <li key={c}><i className="fa-solid fa-check"></i> {c}</li>)}
                </ul>
                <p>¿Tienes dudas o es una emergencia?</p>
                <a className="boton boton-whatsapp boton-bloque" target="_blank" rel="noopener"
                   href={enlaceWhatsapp('Hola, rescaté a un animal y quiero publicarlo en Huellitas. Tengo una consulta:')}>
                  <i className="fa-brands fa-whatsapp"></i> Escríbenos
                </a>
              </aside>
            </div>
          )}

          {deLaComunidad.length > 0 && (
            <div className="rescate-publicados">
              <h2 className="seccion-titulo">Rescates de la comunidad</h2>
              <p className="seccion-subtitulo">Publicados por rescatistas como tú. ¡Ayúdalos a encontrar hogar!</p>
              <div className="mascotas-grid">
                {deLaComunidad.slice(0, 4).map((m, i) => <TarjetaMascota key={m.id} mascota={m} orden={i} />)}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
