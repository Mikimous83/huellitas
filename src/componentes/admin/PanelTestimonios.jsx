import { useState } from 'react';
import Modal from './Modal.jsx';
import { useVistaPrevia } from './useVistaPrevia.js';
import { api } from '../../servicios/api.js';
import { useDatos } from '../../hooks/useDatos.js';
import { archivo } from '../../utils/archivo.js';

// Casos de éxito (las tarjetas que giran en Inicio y en Casos de éxito).
const vacio = { persona: '', mascota: '', especie: 'perro', foto: '', texto: '', estrellas: 5 };

function FormTestimonio({ inicial, alGuardar, alCancelar }) {
  const [t, setT] = useState(() => ({ ...vacio, ...inicial }));
  const [foto, setFoto] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const vistaPrevia = useVistaPrevia(foto) || archivo(t.foto);
  const poner = (clave, valor) => setT((x) => ({ ...x, [clave]: valor }));

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      const { persona, mascota, especie, foto: ruta, texto, estrellas } = t;
      await alGuardar({ persona, mascota, especie, foto: ruta, texto, estrellas }, foto);
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={guardar}>
      <div className="admin-form-foto">
        {vistaPrevia ? <img src={vistaPrevia} alt="Vista previa" /> : <div className="admin-sin-foto"><i className="fa-solid fa-camera"></i></div>}
        <label className="boton boton-contorno">
          <i className="fa-solid fa-upload"></i> {vistaPrevia ? 'Cambiar foto' : 'Subir foto'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => setFoto(e.target.files[0] ?? null)} />
        </label>
        <small>Foto de la mascota en su nuevo hogar.</small>
      </div>

      <div className="admin-form-datos">
        <div className="admin-fila">
          <label className="admin-campo">
            <span>Mascota</span>
            <input value={t.mascota} onChange={(e) => poner('mascota', e.target.value)} required minLength={2} maxLength={40} />
          </label>
          <label className="admin-campo">
            <span>Familia / persona</span>
            <input value={t.persona} onChange={(e) => poner('persona', e.target.value)} required minLength={3} maxLength={60} />
          </label>
        </div>

        <div className="admin-fila">
          <div className="admin-campo"><span>Especie</span>
            <div className="admin-opciones" role="radiogroup" aria-label="Especie">
              {['perro', 'gato'].map((o) => (
                <label key={o} className={t.especie === o ? 'activa' : undefined}>
                  <input type="radio" name="especie-t" checked={t.especie === o} onChange={() => poner('especie', o)} /> {o}
                </label>
              ))}
            </div>
          </div>
          <div className="admin-campo"><span>Estrellas</span>
            <div className="admin-estrellas" role="radiogroup" aria-label="Estrellas">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={t.estrellas === n} aria-label={`${n} estrellas`}
                        onClick={() => poner('estrellas', n)}>
                  <i className={`${n <= t.estrellas ? 'fa-solid' : 'fa-regular'} fa-star`}></i>
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="admin-campo">
          <span>Lo que cuenta la familia</span>
          <textarea rows="4" value={t.texto} onChange={(e) => poner('texto', e.target.value)} required minLength={10} maxLength={400} />
        </label>

        {error && <p className="admin-mensaje es-error" role="alert">{error}</p>}

        <div className="admin-acciones">
          <button type="button" className="boton boton-contorno" onClick={alCancelar}>Cancelar</button>
          <button type="submit" className="boton boton-primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar historia'}</button>
        </div>
      </div>
    </form>
  );
}

export default function PanelTestimonios({ llamar }) {
  // Las historias son públicas: se usan las que ya cargó la web
  const { testimonios, origen, recargar } = useDatos();
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');

  const guardar = async (datos, foto) => {
    const t = editando === 'nueva'
      ? await llamar(api.crearTestimonio, datos)
      : await llamar(api.editarTestimonio, editando.id, datos);
    setEditando(t);
    if (foto) await llamar(api.fotoTestimonio, t.id, foto);
    await recargar();
    setEditando(null);
  };

  const borrar = async (t) => {
    if (!window.confirm(`¿Eliminar la historia de ${t.mascota}? No se puede deshacer.`)) return;
    try {
      await llamar(api.borrarTestimonio, t.id);
      await recargar();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>Casos de éxito</h2>
          <p>{testimonios.length} historias publicadas</p>
        </div>
        <button type="button" className="boton boton-primario" onClick={() => setEditando('nueva')} disabled={origen !== 'api'}>
          <i className="fa-solid fa-plus"></i> Agregar historia
        </button>
      </div>

      {origen !== 'api' && <p className="admin-mensaje es-error">No hay conexión con la API: se muestran las historias locales y no se pueden editar.</p>}
      {error && <p className="admin-mensaje es-error" role="alert">{error}</p>}

      <div className="admin-historias">
        {testimonios.map((t) => (
          <article key={t.id ?? t.mascota} className="admin-historia">
            <img src={archivo(t.foto)} alt="" loading="lazy" />
            <div>
              <h3>{t.mascota} <span className="admin-mini-estrellas">{'★'.repeat(t.estrellas ?? 5)}</span></h3>
              <small>Adoptado por {t.persona}</small>
              <p>“{t.texto}”</p>
            </div>
            {origen === 'api' && (
              <div className="admin-mascota-acciones">
                <button type="button" onClick={() => setEditando(t)} aria-label={`Editar la historia de ${t.mascota}`} title="Editar">
                  <i className="fa-solid fa-pen"></i>
                </button>
                <button type="button" className="admin-borrar" onClick={() => borrar(t)} aria-label={`Eliminar la historia de ${t.mascota}`} title="Eliminar">
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      {editando && (
        <Modal titulo={editando === 'nueva' ? 'Agregar historia' : `Editar la historia de ${editando.mascota}`} alCerrar={() => setEditando(null)}>
          <FormTestimonio inicial={editando === 'nueva' ? null : editando} alGuardar={guardar} alCancelar={() => setEditando(null)} />
        </Modal>
      )}
    </section>
  );
}
