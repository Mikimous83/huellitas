import { useState } from 'react';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import AvisoError from '../componentes/comunes/AvisoError.jsx';
import ErrorCampo from '../componentes/comunes/ErrorCampo.jsx';
import BotonCompartir from '../componentes/comunes/BotonCompartir.jsx';
import { useVistaPrevia } from '../componentes/admin/useVistaPrevia.js';
import { useCarga } from '../hooks/useCarga.js';
import { api } from '../servicios/api.js';
import { archivo } from '../utils/archivo.js';
import { enlaceWhatsapp } from '../utils/whatsapp.js';
import { hoyEnLima } from '../utils/calendario.js';

// Perdidos y encontrados. Los avisos los envía cualquiera, pero solo se
// muestran cuando el refugio los aprueba en el panel (/admin).
const pestanas = [
  { id: 'perdido', texto: 'Se buscan', icono: 'fa-magnifying-glass-location' },
  { id: 'encontrado', texto: 'Encontrados', icono: 'fa-hand-holding-heart' },
  { id: 'resuelto', texto: 'Volvieron a casa', icono: 'fa-house-circle-check' },
];

const hace = (fecha) => {
  const dias = Math.round((Date.now() - new Date(`${fecha}T12:00`)) / 86_400_000);
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'ayer';
  return dias < 30 ? `hace ${dias} días` : new Date(`${fecha}T12:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'long' });
};

function Aviso({ r }) {
  const resuelto = r.estado === 'resuelto';
  const titulo = r.tipo === 'perdido' ? `Se busca${r.nombre ? ` a ${r.nombre}` : ''}` : `${r.especie === 'gato' ? 'Gato' : r.especie === 'perro' ? 'Perro' : 'Mascota'} encontrado`;
  const mensaje = r.tipo === 'perdido'
    ? `Hola ${r.contacto_nombre}, vi tu aviso en Huellitas: creo que vi a ${r.nombre || 'tu mascota'} en ${r.distrito}.`
    : `Hola ${r.contacto_nombre}, vi en Huellitas que encontraste un ${r.especie} en ${r.distrito}. Creo que puede ser mío.`;

  return (
    <article className={`aviso-mascota tipo-${r.tipo}${resuelto ? ' resuelto' : ''}`}>
      <div className="aviso-foto">
        {r.foto ? <img src={archivo(r.foto)} alt={titulo} loading="lazy" />
          : <div className="aviso-sin-foto"><i className={`fa-solid ${r.especie === 'gato' ? 'fa-cat' : 'fa-dog'}`}></i></div>}
        <span className="aviso-etiqueta">
          {resuelto ? <><i className="fa-solid fa-house-circle-check"></i> ¡En casa!</> : r.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
        </span>
      </div>
      <div className="aviso-cuerpo">
        <h3>{titulo}</h3>
        <ul className="aviso-datos">
          <li><i className="fa-solid fa-location-dot"></i> {r.distrito}</li>
          <li><i className="fa-solid fa-calendar-days"></i> {r.tipo === 'perdido' ? 'Se perdió' : 'Visto'} {hace(r.fecha)}</li>
        </ul>
        <p>{r.descripcion}</p>
        {!resuelto && (
          <div className="aviso-acciones">
            <a className="boton boton-whatsapp" href={`https://wa.me/51${r.contacto_telefono.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`}
               target="_blank" rel="noopener">
              <i className="fa-brands fa-whatsapp"></i> Avisar a {r.contacto_nombre}
            </a>
            <BotonCompartir titulo={titulo} texto={`${titulo} en ${r.distrito}. ¡Ayuda a compartir! 🐾`} />
          </div>
        )}
      </div>
    </article>
  );
}

function FormularioAviso({ alTerminar }) {
  const [foto, setFoto] = useState(null);
  const [tipo, setTipo] = useState('perdido');
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [hoy] = useState(hoyEnLima);
  const vistaPrevia = useVistaPrevia(foto);
  const invalido = (c) => (errores[c] ? { 'aria-invalid': true, 'aria-describedby': `error-${c}` } : {});

  const enviar = async (e) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    datos.set('acepta_publicar', datos.get('acepta_publicar') ? 'true' : 'false');
    if (!foto) datos.delete('foto');
    setEnviando(true);
    setError(null);
    setErrores({});
    try {
      await api.enviarReporte(datos);
      alTerminar();
    } catch (err) {
      setErrores(err.campos);
      setError(err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="aviso-formulario" onSubmit={enviar}>
      <div className="aviso-tipo" role="radiogroup" aria-label="Tipo de aviso">
        {[['perdido', 'Perdí a mi mascota', 'fa-heart-crack'], ['encontrado', 'Encontré una mascota', 'fa-hand-holding-heart']].map(([valor, texto, icono]) => (
          <label key={valor} className={tipo === valor ? 'activo' : undefined}>
            <input type="radio" name="tipo" value={valor} checked={tipo === valor} onChange={() => setTipo(valor)} />
            <i className={`fa-solid ${icono}`}></i> {texto}
          </label>
        ))}
      </div>

      <div className="aviso-form-grid">
        <label className="aviso-subir">
          {vistaPrevia ? <img src={vistaPrevia} alt="Vista previa" /> : <span><i className="fa-solid fa-camera"></i> Agregar foto</span>}
          <input type="file" name="foto" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFoto(e.target.files[0] ?? null)} />
          <small>Una foto clara ayuda muchísimo (hasta 5 MB)</small>
          <ErrorCampo errores={errores} campo="foto" />
        </label>

        <div className="aviso-campos">
          <div className="campo-fila">
            <label className="campo">
              <span>Especie</span>
              <select name="especie" defaultValue="perro">
                <option value="perro">Perro</option>
                <option value="gato">Gato</option>
                <option value="otro">Otro</option>
              </select>
            </label>
            <label className="campo">
              <span>{tipo === 'perdido' ? 'Su nombre' : 'Nombre (si tiene placa)'}</span>
              <input name="nombre" maxLength={40} required={tipo === 'perdido'} {...invalido('nombre')} />
            </label>
          </div>
          <div className="campo-fila">
            <label className="campo">
              <span>Distrito</span>
              <input name="distrito" required minLength={2} maxLength={60} placeholder="Ej. Surco" {...invalido('distrito')} />
              <ErrorCampo errores={errores} campo="distrito" />
            </label>
            <label className="campo">
              <span>{tipo === 'perdido' ? '¿Cuándo se perdió?' : '¿Cuándo lo viste?'}</span>
              <input name="fecha" type="date" required max={hoy} defaultValue={hoy} {...invalido('fecha')} />
              <ErrorCampo errores={errores} campo="fecha" />
            </label>
          </div>
          <label className="campo">
            <span>Descripción</span>
            <textarea name="descripcion" rows="3" required minLength={10} maxLength={500} {...invalido('descripcion')}
                      placeholder="Color, tamaño, collar, señas particulares, dónde se vio por última vez…" />
            <ErrorCampo errores={errores} campo="descripcion" />
          </label>
          <div className="campo-fila">
            <label className="campo">
              <span>Tu nombre</span>
              <input name="contacto_nombre" required minLength={2} maxLength={60} autoComplete="given-name" {...invalido('contacto_nombre')} />
              <ErrorCampo errores={errores} campo="contacto_nombre" />
            </label>
            <label className="campo">
              <span>Tu celular (WhatsApp)</span>
              <input name="contacto_telefono" type="tel" required pattern="\s*9(\s?\d){8}\s*" inputMode="tel" placeholder="987 654 321"
                     title="Celular de 9 dígitos que empiece con 9" autoComplete="tel" {...invalido('contacto_telefono')} />
              <ErrorCampo errores={errores} campo="contacto_telefono" />
            </label>
          </div>
          <label className="campo-check-simple">
            <input type="checkbox" name="acepta_publicar" required {...invalido('acepta_publicar')} />
            <span>Acepto que se publique mi primer nombre y mi celular en el aviso para que me contacten.</span>
          </label>
          <ErrorCampo errores={errores} campo="acepta_publicar" />
          <div className="campo-trampa" aria-hidden="true"><input name="sitio_web" tabIndex={-1} autoComplete="off" /></div>

          <AvisoError error={error} compacto />
          <button type="submit" className="boton boton-primario boton-grande" disabled={enviando}>
            {enviando ? 'Enviando…' : <>Enviar aviso <i className="fa-solid fa-paper-plane"></i></>}
          </button>
        </div>
      </div>
    </form>
  );
}

export default function Perdidos() {
  const { datos: avisos, error, cargando, recargar } = useCarga(api.reportes);
  const [pestana, setPestana] = useState('perdido');
  const [especie, setEspecie] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [formulario, setFormulario] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const lista = (avisos ?? []).filter((r) => (pestana === 'resuelto' ? r.estado === 'resuelto' : r.estado === 'publicado' && r.tipo === pestana))
    .filter((r) => especie === 'todas' || r.especie === especie)
    .filter((r) => !busqueda.trim() || r.distrito.toLowerCase().includes(busqueda.trim().toLowerCase()));
  const cuantos = (id) => (avisos ?? []).filter((r) => (id === 'resuelto' ? r.estado === 'resuelto' : r.estado === 'publicado' && r.tipo === id)).length;

  return (
    <>
      <title>Perdidos y encontrados | Huellitas</title>
      <meta name="description" content="Avisos de perros y gatos perdidos y encontrados en Lima. Publica el tuyo gratis y ayuda a que vuelvan a casa." />
      <Cabecera pagina="perdidos" />

      <section className="seccion seccion-perdidos">
        <div className="contenedor">
          <div className="perdidos-barra">
            <div className="segmento" role="tablist" aria-label="Tipo de aviso">
              {pestanas.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={pestana === p.id}
                        className={`segmento-opcion${pestana === p.id ? ' activo' : ''}`} onClick={() => setPestana(p.id)}>
                  <i className={`fa-solid ${p.icono}`}></i> {p.texto} <span className="favoritos-cantidad">{cuantos(p.id)}</span>
                </button>
              ))}
            </div>
            <button type="button" className="boton boton-primario" onClick={() => { setFormulario(!formulario); setEnviado(false); }}
                    aria-expanded={formulario}>
              <i className={`fa-solid ${formulario ? 'fa-xmark' : 'fa-bullhorn'}`}></i> {formulario ? 'Cerrar' : 'Publicar un aviso'}
            </button>
          </div>

          {enviado && (
            <div className="aviso-enviado" role="status">
              <i className="fa-solid fa-circle-check"></i>
              <div>
                <strong>¡Recibimos tu aviso!</strong>
                <p>Lo revisamos y lo publicamos en menos de 24 horas. Mientras tanto, comparte en tus redes y avisa a tus vecinos.</p>
              </div>
            </div>
          )}
          {formulario && <FormularioAviso alTerminar={() => { setFormulario(false); setEnviado(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}

          <div className="perdidos-filtros">
            <label className="buscador">
              <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
              <span className="sr-only">Buscar por distrito</span>
              <input type="search" placeholder="Buscar por distrito…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </label>
            <select value={especie} onChange={(e) => setEspecie(e.target.value)} aria-label="Filtrar por especie">
              <option value="todas">Perros y gatos</option>
              <option value="perro">Solo perros</option>
              <option value="gato">Solo gatos</option>
              <option value="otro">Otros</option>
            </select>
          </div>

          {cargando && <div className="cargando-tarjetas" aria-busy="true"><span></span><span></span><span></span></div>}
          {error && <AvisoError error={error} alReintentar={recargar} />}
          {!cargando && !error && (lista.length > 0
            ? <div className="avisos-grid">{lista.map((r) => <Aviso key={r.id} r={r} />)}</div>
            : (
              <div className="sin-resultados">
                <span className="sin-resultados-icono" aria-hidden="true"><i className="fa-solid fa-magnifying-glass-location"></i></span>
                <p>{pestana === 'resuelto' ? 'Aquí aparecerán las mascotas que volvieron a casa.' : 'No hay avisos con estos filtros. ¡Ojalá siga así!'}</p>
                {pestana !== 'resuelto' && (
                  <button type="button" className="boton boton-contorno" onClick={() => setFormulario(true)}>Publicar un aviso</button>
                )}
              </div>
            ))}

          <aside className="perdidos-consejos">
            <h2><i className="fa-solid fa-circle-info"></i> Si se perdió tu mascota</h2>
            <ol>
              <li>Recorre la zona en las primeras horas y llámala por su nombre.</li>
              <li>Publica un aviso aquí y en grupos vecinales con una foto reciente.</li>
              <li>Pregunta en veterinarias y municipalidades cercanas.</li>
              <li>Deja en tu puerta algo con tu olor: muchas vuelven solas.</li>
            </ol>
            <a className="boton boton-whatsapp" href={enlaceWhatsapp('Hola, necesito ayuda: se perdió mi mascota.')} target="_blank" rel="noopener">
              <i className="fa-brands fa-whatsapp"></i> Pedir ayuda al refugio
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}
