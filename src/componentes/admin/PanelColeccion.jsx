import { useState } from 'react';
import Modal from './Modal.jsx';
import { useVistaPrevia } from './useVistaPrevia.js';
import AvisoError from '../comunes/AvisoError.jsx';
import ErrorCampo from '../comunes/ErrorCampo.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { archivo } from '../../utils/archivo.js';

// Panel genérico para colecciones simples (actividades, tienda, aliados).
// Todo lo que cambia entre una y otra está en colecciones.js.

function Campo({ c, valor, alCambiar, error }) {
  const comun = {
    id: `campo-${c.clave}`,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `error-${c.clave}` : undefined,
  };
  let control;
  switch (c.tipo) {
    case 'area':
      control = <textarea {...comun} rows={c.filas ?? 3} value={valor} onChange={(e) => alCambiar(e.target.value)}
                          required={!c.opcional} minLength={c.min} maxLength={c.max} />;
      break;
    case 'numero':
      // Un número opcional vacío se guarda como null (por ejemplo, un producto sin oferta)
      control = <input {...comun} type="number" value={valor ?? ''} min={c.min} max={c.max} step={c.paso ?? 1}
                       onChange={(e) => alCambiar(e.target.value === '' ? (c.opcional ? null : '') : Number(e.target.value))}
                       required={!c.opcional} />;
      break;
    case 'fecha':
      control = <input {...comun} type="date" value={valor} onChange={(e) => alCambiar(e.target.value)} required={!c.opcional} />;
      break;
    case 'hora':
      control = <input {...comun} type="time" value={valor} onChange={(e) => alCambiar(e.target.value)} required={!c.opcional} />;
      break;
    case 'opciones':
      control = (
        <select {...comun} value={valor} onChange={(e) => alCambiar(e.target.value)}>
          {c.opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      );
      break;
    case 'casilla':
      return (
        <label className="admin-casilla-sola">
          <input type="checkbox" checked={valor} onChange={(e) => alCambiar(e.target.checked)} /> {c.etiqueta}
        </label>
      );
    case 'lista':
      control = <input {...comun} value={valor.join(', ')} onChange={(e) => alCambiar(e.target.value.split(',').map((x) => x.trimStart()))} />;
      break;
    default:
      control = <input {...comun} value={valor} onChange={(e) => alCambiar(e.target.value)}
                       required={!c.opcional} minLength={c.min} maxLength={c.max} />;
  }
  return (
    <label className={`admin-campo${c.ancho === 'medio' ? ' medio' : ''}`} htmlFor={comun.id}>
      <span>{c.etiqueta}{c.opcional && <small> (opcional)</small>}</span>
      {control}
      {c.ayuda && <small className="admin-ayuda">{c.ayuda}</small>}
      <ErrorCampo errores={{ [c.clave]: error }} campo={c.clave} />
    </label>
  );
}

function Formulario({ config, inicial, alGuardar, alCancelar }) {
  const [datos, setDatos] = useState(() => ({ ...config.vacio, ...inicial }));
  const [foto, setFoto] = useState(null);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const vistaPrevia = useVistaPrevia(foto) || archivo(datos.foto);

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    const { id: _id, ...limpio } = datos;
    // Las listas se limpian al guardar (no mientras se escribe, para dejar escribir la coma)
    for (const c of config.campos) if (c.tipo === 'lista') limpio[c.clave] = limpio[c.clave].map((x) => x.trim()).filter(Boolean);
    try {
      await alGuardar(limpio, foto);
    } catch (err) {
      setError(err);
      setGuardando(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={guardar}>
      <div className="admin-form-foto">
        {vistaPrevia
          ? <img src={vistaPrevia} alt="Vista previa" />
          : <div className="admin-sin-foto"><i className={`fa-solid ${config.icono}`}></i></div>}
        <label className="boton boton-contorno">
          <i className="fa-solid fa-upload"></i> {vistaPrevia ? 'Cambiar foto' : 'Subir foto'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => setFoto(e.target.files[0] ?? null)} />
        </label>
        <small>Opcional. JPG, PNG o WEBP de hasta 5 MB.</small>
      </div>
      <div className="admin-form-datos">
        <div className="admin-campos">
          {config.campos.map((c) => (
            <Campo key={c.clave} c={c} valor={datos[c.clave]} error={error?.campos?.[c.clave]}
                   alCambiar={(v) => setDatos((d) => ({ ...d, [c.clave]: v }))} />
          ))}
        </div>
        <AvisoError error={error} compacto />
        <div className="admin-acciones">
          <button type="button" className="boton boton-contorno" onClick={alCancelar}>Cancelar</button>
          <button type="submit" className="boton boton-primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </div>
    </form>
  );
}

export default function PanelColeccion({ config, llamar }) {
  const { datos: lista, error, cargando, recargar } = useCarga(config.api.listar);
  const [editando, setEditando] = useState(null);      // null | 'nuevo' | registro
  const [errorAccion, setErrorAccion] = useState(null);

  const guardar = async (datos, foto) => {
    const fila = editando === 'nuevo'
      ? await llamar(config.api.crear, datos)
      : await llamar(config.api.editar, editando.id, datos);
    setEditando(fila);              // si la foto falla, al reintentar se edita (no se duplica)
    if (foto) await llamar(config.api.foto, fila.id, foto);
    await recargar();
    setEditando(null);
  };

  const borrar = async (fila) => {
    const { titulo } = config.tarjeta(fila);
    if (!window.confirm(`¿Eliminar "${titulo}"? No se puede deshacer.`)) return;
    setErrorAccion(null);
    try {
      await llamar(config.api.borrar, fila.id);
      await recargar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>{config.titulo}</h2>
          <p>{config.descripcion}</p>
        </div>
        <button type="button" className="boton boton-primario" onClick={() => setEditando('nuevo')}>
          <i className="fa-solid fa-plus"></i> Agregar {config.singular}
        </button>
      </div>

      <AvisoError error={errorAccion} compacto />
      {cargando && !lista && <p className="admin-cargando">Cargando…</p>}
      {error && <AvisoError error={error} alReintentar={recargar} />}

      {lista && (lista.length === 0
        ? <div className="admin-vacio"><i className={`fa-solid ${config.icono}`}></i><p>Todavía no hay nada aquí.</p></div>
        : (
          <div className="admin-historias">
            {lista.map((fila) => {
              const t = config.tarjeta(fila);
              return (
                <article key={fila.id} className="admin-historia">
                  {fila.foto
                    ? <img src={archivo(fila.foto)} alt="" loading="lazy" />
                    : <span className="admin-sin-miniatura"><i className={`fa-solid ${config.icono}`}></i></span>}
                  <div>
                    <h3>{t.titulo}</h3>
                    {t.detalle && <small className="mayuscula">{t.detalle}</small>}
                    {t.texto && <p>{t.texto}</p>}
                  </div>
                  <div className="admin-mascota-acciones">
                    <button type="button" onClick={() => setEditando(fila)} aria-label={`Editar ${t.titulo}`} title="Editar">
                      <i className="fa-solid fa-pen"></i>
                    </button>
                    <button type="button" className="admin-borrar" onClick={() => borrar(fila)} aria-label={`Eliminar ${t.titulo}`} title="Eliminar">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ))}

      {editando && (
        <Modal titulo={editando === 'nuevo' ? `Agregar ${config.singular}` : `Editar ${config.tarjeta(editando).titulo}`}
               alCerrar={() => setEditando(null)}>
          <Formulario config={config} inicial={editando === 'nuevo' ? null : editando} alGuardar={guardar} alCancelar={() => setEditando(null)} />
        </Modal>
      )}
    </section>
  );
}
