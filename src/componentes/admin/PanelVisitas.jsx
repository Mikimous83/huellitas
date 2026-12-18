import { useCallback, useState } from 'react';
import AvisoError from '../comunes/AvisoError.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';
import { fechaLarga, hoyEnLima } from '../../utils/calendario.js';

// Visitas agendadas desde las fichas. Llegan "pendientes": confírmalas por
// WhatsApp y márcalas aquí. Cancelar una visita libera su horario en la web.
const ESTADOS = {
  pendiente: { texto: 'Por confirmar', icono: 'fa-hourglass-half' },
  confirmada: { texto: 'Confirmadas', icono: 'fa-calendar-check' },
  realizada: { texto: 'Realizadas', icono: 'fa-circle-check' },
  cancelada: { texto: 'Canceladas', icono: 'fa-ban' },
};

const whatsappDe = (telefono) => `https://wa.me/51${telefono.replace(/\D/g, '')}`;

export default function PanelVisitas({ llamar, alCambiar }) {
  const listar = useCallback(() => llamar(api.visitas), [llamar]);
  const { datos: lista, error, recargar } = useCarga(listar);
  const [filtro, setFiltro] = useState('pendiente');
  const [errorAccion, setErrorAccion] = useState(null);
  const [hoy] = useState(hoyEnLima);

  const cambiar = async (v, estado) => {
    setErrorAccion(null);
    try {
      await llamar(api.cambiarVisita, v.id, { estado });
      await recargar();
      alCambiar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  const borrar = async (v) => {
    if (!window.confirm(`¿Eliminar la visita de ${v.nombre}? No se puede deshacer.`)) return;
    setErrorAccion(null);
    try {
      await llamar(api.borrarVisita, v.id);
      await recargar();
      alCambiar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  if (error) return <AvisoError error={error} alReintentar={recargar} />;
  if (!lista) return <p className="admin-cargando">Cargando visitas…</p>;

  const visibles = lista.filter((v) => v.estado === filtro);
  // Las confirmadas que ya pasaron se avisan para marcarlas como realizadas
  const pasada = (v) => v.fecha < hoy;

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>Visitas</h2>
          <p>Personas que quieren conocer a una mascota. Confírmales por WhatsApp con la dirección exacta.</p>
        </div>
      </div>

      <div className="admin-filtros" role="group" aria-label="Filtrar por estado">
        {Object.entries(ESTADOS).map(([valor, e]) => (
          <button key={valor} type="button" className={filtro === valor ? 'activo' : undefined} onClick={() => setFiltro(valor)}>
            <i className={`fa-solid ${e.icono}`}></i> {e.texto} <span>{lista.filter((v) => v.estado === valor).length}</span>
          </button>
        ))}
      </div>
      <AvisoError error={errorAccion} compacto />

      {visibles.length === 0
        ? <div className="admin-vacio"><i className="fa-solid fa-calendar-day"></i><p>No hay visitas aquí.</p></div>
        : (
          <div className="admin-visitas">
            {visibles.map((v) => {
              const mensaje = `¡Hola ${v.nombre.split(' ')[0]}! Te escribimos de Huellitas para confirmar tu visita a ${v.mascota_nombre} el ${fechaLarga(v.fecha)} a las ${v.hora}. ¿Nos confirmas?`;
              return (
                <article key={v.id} className={`admin-visita${pasada(v) ? ' pasada' : ''}`}>
                  <div className="admin-visita-fecha">
                    <strong>{v.hora}</strong>
                    <small>{fechaLarga(v.fecha)}</small>
                    {pasada(v) && v.estado !== 'realizada' && v.estado !== 'cancelada' && <span className="admin-aviso-tipo">Ya pasó</span>}
                  </div>
                  <div className="admin-aviso-info">
                    <h3>{v.nombre} <small>· {v.personas} {v.personas === 1 ? 'persona' : 'personas'}</small></h3>
                    <p>Quiere conocer a <strong>{v.mascota_nombre}</strong></p>
                    {v.mensaje && <p className="admin-visita-mensaje">“{v.mensaje}”</p>}
                    <small><i className="fa-solid fa-phone"></i> {v.telefono} · <i className="fa-solid fa-envelope"></i> {v.correo}</small>
                  </div>
                  <div className="admin-aviso-acciones">
                    {v.estado === 'pendiente' && (
                      <>
                        <a className="boton boton-whatsapp" href={`${whatsappDe(v.telefono)}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener">
                          <i className="fa-brands fa-whatsapp"></i> Escribirle
                        </a>
                        <button type="button" className="boton boton-primario" onClick={() => cambiar(v, 'confirmada')}>
                          <i className="fa-solid fa-check"></i> Confirmada
                        </button>
                      </>
                    )}
                    {v.estado === 'confirmada' && (
                      <button type="button" className="boton boton-primario" onClick={() => cambiar(v, 'realizada')}>
                        <i className="fa-solid fa-circle-check"></i> Se realizó
                      </button>
                    )}
                    {(v.estado === 'pendiente' || v.estado === 'confirmada') && (
                      <button type="button" className="boton boton-contorno" onClick={() => cambiar(v, 'cancelada')}>
                        <i className="fa-solid fa-ban"></i> Cancelar
                      </button>
                    )}
                    {v.estado === 'cancelada' && (
                      <button type="button" className="boton boton-contorno" onClick={() => cambiar(v, 'pendiente')}>
                        <i className="fa-solid fa-rotate-left"></i> Reactivar
                      </button>
                    )}
                    <button type="button" className="admin-borrar" onClick={() => borrar(v)}><i className="fa-solid fa-trash"></i> Eliminar</button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
    </section>
  );
}
