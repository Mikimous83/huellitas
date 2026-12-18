import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import AvisoError from '../comunes/AvisoError.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';
import { niveles } from '../../data/club.js';
import { rutaMascota } from '../../config/rutas.js';
import { soles } from '../../utils/formato.js';

// Inscripciones al Club Huellitas (aportes mensuales y padrinos).
const ESTADOS = {
  nueva: 'Nueva',
  contactado: 'Contactado',
  activa: 'Aporte activo',
  baja: 'De baja',
};

const fecha = (iso) => new Date(iso).toLocaleDateString('es-PE', { dateStyle: 'medium' });

export default function PanelClub({ llamar, alCambiar }) {
  const listar = useCallback(() => llamar(api.inscripciones), [llamar]);
  const { datos: lista, error, recargar } = useCarga(listar);
  const [filtro, setFiltro] = useState('todas');
  const [errorAccion, setErrorAccion] = useState(null);

  const cambiar = async (id, cambio) => {
    setErrorAccion(null);
    try {
      await llamar(api.cambiarInscripcion, id, cambio);
      await recargar();
      alCambiar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  const borrar = async (i) => {
    if (!window.confirm(`¿Eliminar la inscripción de ${i.nombre}?`)) return;
    try {
      await llamar(api.borrarInscripcion, i.id);
      await recargar();
      alCambiar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  if (error) return <AvisoError error={error} alReintentar={recargar} />;
  if (!lista) return <p className="admin-cargando">Cargando inscripciones…</p>;

  // Lo que entra cada mes con los aportes activos
  const mensual = lista.filter((i) => i.estado === 'activa').reduce((t, i) => t + i.monto, 0);
  const visibles = filtro === 'todas' ? lista : lista.filter((i) => i.estado === filtro);

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>Club y padrinos</h2>
          <p>{lista.filter((i) => i.estado === 'activa').length} aportes activos · {soles(mensual)} al mes</p>
        </div>
      </div>

      <div className="admin-filtros" role="group" aria-label="Filtrar por estado">
        {[['todas', 'Todas'], ...Object.entries(ESTADOS)].map(([valor, texto]) => (
          <button key={valor} type="button" className={filtro === valor ? 'activo' : undefined} onClick={() => setFiltro(valor)}>
            {texto} <span>{valor === 'todas' ? lista.length : lista.filter((i) => i.estado === valor).length}</span>
          </button>
        ))}
      </div>
      <AvisoError error={errorAccion} compacto />

      {visibles.length === 0
        ? <div className="admin-vacio"><i className="fa-solid fa-users"></i><p>No hay inscripciones aquí.</p></div>
        : (
          <div className="admin-solicitudes">
            {visibles.map((i) => {
              const nivel = niveles.find((n) => n.id === i.nivel);
              const telefono = i.telefono.replace(/\D/g, '');
              return (
                <article key={i.id} className="admin-solicitud" data-estado={i.estado === 'activa' ? 'aprobada' : i.estado === 'baja' ? 'rechazada' : i.estado}>
                  <header>
                    <div>
                      <h3>{i.nombre}</h3>
                      <small>
                        {fecha(i.fecha)} · <strong>{nivel?.nombre ?? i.nivel}</strong> · {soles(i.monto)}/mes
                        {i.mascota && <> · padrino de <Link to={rutaMascota(i.mascota)} target="_blank">{i.mascota_nombre}</Link></>}
                      </small>
                    </div>
                    <select value={i.estado} onChange={(e) => cambiar(i.id, { estado: e.target.value })} aria-label={`Estado de ${i.nombre}`}>
                      {Object.entries(ESTADOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                    </select>
                  </header>
                  <ul className="admin-contacto">
                    <li><i className="fa-solid fa-envelope"></i> <a href={`mailto:${i.correo}`}>{i.correo}</a></li>
                    <li><i className="fa-solid fa-phone"></i> {i.telefono}</li>
                  </ul>
                  {i.mensaje && <p className="admin-motivo">“{i.mensaje}”</p>}
                  <footer>
                    <a className="boton boton-whatsapp" target="_blank" rel="noopener"
                       href={`https://wa.me/51${telefono}?text=${encodeURIComponent(`¡Hola ${i.nombre.split(' ')[0]}! Gracias por unirte al Club Huellitas (${nivel?.nombre ?? i.nivel}). Te escribimos para coordinar tu aporte de ${soles(i.monto)} al mes.`)}`}>
                      <i className="fa-brands fa-whatsapp"></i> Coordinar pago
                    </a>
                    <button type="button" className="admin-borrar" onClick={() => borrar(i)}><i className="fa-solid fa-trash"></i> Eliminar</button>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
    </section>
  );
}
