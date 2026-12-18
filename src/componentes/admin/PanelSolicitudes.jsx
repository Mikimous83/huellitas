import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../servicios/api.js';
import { rutaMascota } from '../../config/rutas.js';

// Solicitudes de adopción que llegan desde el formulario de la web.
const ESTADOS = {
  nueva: { texto: 'Nueva', icono: 'fa-envelope' },
  en_revision: { texto: 'En revisión', icono: 'fa-magnifying-glass' },
  aprobada: { texto: 'Aprobada', icono: 'fa-circle-check' },
  rechazada: { texto: 'Rechazada', icono: 'fa-circle-xmark' },
};

const fecha = (iso) => new Date(iso).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

// WhatsApp directo al celular de quien postula ("987 654 321" → 51987654321)
const whatsappDe = (s) => `https://wa.me/51${s.telefono.replace(/\D/g, '')}?text=${encodeURIComponent(
  `¡Hola ${s.nombre.split(' ')[0]}! Te escribimos de Huellitas por tu solicitud para adoptar a ${s.mascota_nombre}.`,
)}`;

function Solicitud({ s, alCambiar, alBorrar }) {
  const [nota, setNota] = useState(s.nota || '');
  const [abierta, setAbierta] = useState(s.estado === 'nueva');

  return (
    <article className="admin-solicitud" data-estado={s.estado}>
      <header>
        <div>
          <h3>{s.nombre}</h3>
          <small>
            {fecha(s.fecha)} · quiere a <Link to={rutaMascota(s.mascota)} target="_blank">{s.mascota_nombre}</Link>
            {s.canal === 'whatsapp' && <> · <i className="fa-brands fa-whatsapp"></i> también por WhatsApp</>}
          </small>
        </div>
        <select value={s.estado} onChange={(e) => alCambiar(s.id, { estado: e.target.value })}
                aria-label={`Estado de la solicitud de ${s.nombre}`}>
          {Object.entries(ESTADOS).map(([valor, e]) => <option key={valor} value={valor}>{e.texto}</option>)}
        </select>
      </header>

      <ul className="admin-contacto">
        <li><i className="fa-solid fa-envelope"></i> <a href={`mailto:${s.correo}`}>{s.correo}</a></li>
        <li><i className="fa-solid fa-phone"></i> <a href={`tel:+51${s.telefono.replace(/\D/g, '')}`}>{s.telefono}</a></li>
        <li><i className="fa-solid fa-house-chimney"></i> {s.vivienda}</li>
      </ul>

      <button type="button" className="admin-ver-mas" onClick={() => setAbierta(!abierta)} aria-expanded={abierta}>
        {abierta ? 'Ocultar motivo' : 'Ver por qué quiere adoptar'} <i className={`fa-solid fa-chevron-${abierta ? 'up' : 'down'}`}></i>
      </button>
      {abierta && <p className="admin-motivo">“{s.motivo}”</p>}

      <label className="admin-campo">
        <span>Nota interna</span>
        <textarea rows="2" value={nota} placeholder="Ej. Llamar el lunes, visita programada…" maxLength={500}
                  onChange={(e) => setNota(e.target.value)}
                  onBlur={() => nota !== (s.nota || '') && alCambiar(s.id, { nota })} />
      </label>

      <footer>
        <a className="boton boton-whatsapp" href={whatsappDe(s)} target="_blank" rel="noopener">
          <i className="fa-brands fa-whatsapp"></i> Escribirle
        </a>
        <button type="button" className="admin-borrar" onClick={() => alBorrar(s)}>
          <i className="fa-solid fa-trash"></i> Eliminar
        </button>
      </footer>
    </article>
  );
}

export default function PanelSolicitudes({ llamar, alCambiar }) {
  const [solicitudes, setSolicitudes] = useState(null);
  const [filtro, setFiltro] = useState('todas');
  const [error, setError] = useState('');

  useEffect(() => {
    llamar(api.solicitudes).then(setSolicitudes).catch((e) => setError(e.message));
  }, [llamar]);

  const cambiar = async (id, cambio) => {
    try {
      const actualizada = await llamar(api.cambiarSolicitud, id, cambio);
      setSolicitudes((lista) => lista.map((s) => (s.id === id ? actualizada : s)));
      alCambiar();
    } catch (e) {
      setError(e.message);
    }
  };

  const borrar = async (s) => {
    if (!window.confirm(`¿Eliminar la solicitud de ${s.nombre}? No se puede deshacer.`)) return;
    try {
      await llamar(api.borrarSolicitud, s.id);
      setSolicitudes((lista) => lista.filter((x) => x.id !== s.id));
      alCambiar();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!solicitudes) {
    return error ? <p className="admin-mensaje es-error">{error}</p> : <p className="admin-cargando">Cargando solicitudes…</p>;
  }

  const cuenta = (estado) => solicitudes.filter((s) => s.estado === estado).length;
  const visibles = filtro === 'todas' ? solicitudes : solicitudes.filter((s) => s.estado === filtro);

  return (
    <section>
      <div className="admin-titulo">
        <h2>Solicitudes de adopción</h2>
        <p>{cuenta('nueva')} nuevas de {solicitudes.length} en total</p>
      </div>

      <div className="admin-filtros" role="group" aria-label="Filtrar por estado">
        <button type="button" className={filtro === 'todas' ? 'activo' : undefined} onClick={() => setFiltro('todas')}>
          Todas <span>{solicitudes.length}</span>
        </button>
        {Object.entries(ESTADOS).map(([valor, e]) => (
          <button key={valor} type="button" className={filtro === valor ? 'activo' : undefined} onClick={() => setFiltro(valor)}>
            <i className={`fa-solid ${e.icono}`}></i> {e.texto} <span>{cuenta(valor)}</span>
          </button>
        ))}
      </div>

      {error && <p className="admin-mensaje es-error" role="alert">{error}</p>}

      {visibles.length === 0
        ? (
          <div className="admin-vacio">
            <i className="fa-solid fa-inbox"></i>
            <p>{solicitudes.length === 0 ? 'Todavía no llega ninguna solicitud.' : 'No hay solicitudes con este estado.'}</p>
          </div>
        )
        : (
          <div className="admin-solicitudes">
            {visibles.map((s) => <Solicitud key={s.id} s={s} alCambiar={cambiar} alBorrar={borrar} />)}
          </div>
        )}
    </section>
  );
}
