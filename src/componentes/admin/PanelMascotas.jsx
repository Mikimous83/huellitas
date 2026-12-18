import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Modal from './Modal.jsx';
import FormMascota from './FormMascota.jsx';
import { api } from '../../servicios/api.js';
import { useDatos } from '../../hooks/useDatos.js';
import { rutaMascota } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';
import { nombreEspecie } from '../../utils/formato.js';

// Mascotas: agregar, editar, cambiar estado y eliminar.
const ESTADOS = ['disponible', 'reservado', 'adoptado'];

export default function PanelMascotas({ llamar }) {
  const { recargar } = useDatos();
  const [mascotas, setMascotas] = useState(null);
  const [editando, setEditando] = useState(null);       // null | 'nueva' | mascota
  const [error, setError] = useState('');

  useEffect(() => {
    llamar(api.todasLasMascotas).then(setMascotas).catch((e) => setError(e.message));
  }, [llamar]);

  // Reemplaza (o agrega) la mascota en la lista y actualiza la web
  const reflejar = (m) => {
    setMascotas((lista) => (lista.some((x) => x.id === m.id) ? lista.map((x) => (x.id === m.id ? m : x)) : [m, ...lista]));
    recargar();
  };

  const guardar = async (datos, foto) => {
    let m = editando === 'nueva'
      ? await llamar(api.crearMascota, datos)
      : await llamar(api.editarMascota, editando.id, datos);
    reflejar(m);
    // Si la foto falla, el formulario queda abierto editando la mascota ya
    // creada: al reintentar no se duplica
    setEditando(m);
    if (foto) reflejar(await llamar(api.fotoMascota, m.id, foto));
    setEditando(null);
  };

  const cambiarEstado = async (m, estado) => {
    try {
      const { id, ...datos } = m;
      reflejar(await llamar(api.editarMascota, id, { ...datos, estado }));
    } catch (e) {
      setError(e.message);
    }
  };

  const borrar = async (m) => {
    if (!window.confirm(`¿Eliminar a ${m.nombre}? Se borra su ficha y no se puede deshacer.\n\nSi ya encontró hogar, mejor márcala como "adoptado".`)) return;
    try {
      await llamar(api.borrarMascota, m.id);
      setMascotas((lista) => lista.filter((x) => x.id !== m.id));
      recargar();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!mascotas) {
    return error ? <p className="admin-mensaje es-error">{error}</p> : <p className="admin-cargando">Cargando mascotas…</p>;
  }

  const cuenta = (estado) => mascotas.filter((m) => (m.estado ?? 'disponible') === estado).length;

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>Mascotas</h2>
          <p>{cuenta('disponible')} disponibles · {cuenta('reservado')} reservadas · {cuenta('adoptado')} adoptadas</p>
        </div>
        <button type="button" className="boton boton-primario" onClick={() => setEditando('nueva')}>
          <i className="fa-solid fa-plus"></i> Agregar mascota
        </button>
      </div>

      {error && <p className="admin-mensaje es-error" role="alert">{error}</p>}

      <div className="admin-mascotas">
        {mascotas.map((m) => (
          <article key={m.id} className="admin-mascota" data-estado={m.estado ?? 'disponible'}>
            <img src={archivo(m.imagen)} alt="" loading="lazy" />
            <div className="admin-mascota-info">
              <h3>{m.nombre}</h3>
              <small>{nombreEspecie(m.especie)} · {m.sexo} · {m.edad}</small>
              <select value={m.estado ?? 'disponible'} onChange={(e) => cambiarEstado(m, e.target.value)}
                      aria-label={`Estado de ${m.nombre}`}>
                {ESTADOS.map((e) => <option key={e} value={e}>{e[0].toUpperCase() + e.slice(1)}</option>)}
              </select>
            </div>
            <div className="admin-mascota-acciones">
              <button type="button" onClick={() => setEditando(m)} aria-label={`Editar a ${m.nombre}`} title="Editar">
                <i className="fa-solid fa-pen"></i>
              </button>
              {m.estado !== 'adoptado' && (
                <Link to={rutaMascota(m.id)} target="_blank" aria-label={`Ver la ficha de ${m.nombre}`} title="Ver en la web">
                  <i className="fa-solid fa-eye"></i>
                </Link>
              )}
              <button type="button" className="admin-borrar" onClick={() => borrar(m)} aria-label={`Eliminar a ${m.nombre}`} title="Eliminar">
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          </article>
        ))}
      </div>

      {editando && (
        <Modal titulo={editando === 'nueva' ? 'Agregar mascota' : `Editar a ${editando.nombre}`} alCerrar={() => setEditando(null)}>
          <FormMascota inicial={editando === 'nueva' ? null : editando} alGuardar={guardar} alCancelar={() => setEditando(null)} />
        </Modal>
      )}
    </section>
  );
}
