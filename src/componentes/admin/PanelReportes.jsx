import { useCallback, useState } from 'react';
import AvisoError from '../comunes/AvisoError.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';
import { archivo } from '../../utils/archivo.js';

// Avisos de perdidos y encontrados. Llegan como "pendiente" y solo se ven en
// la web cuando se publican aquí. Revisa que la foto y el texto sean apropiados.
const ESTADOS = {
  pendiente: { texto: 'Por revisar', icono: 'fa-hourglass-half' },
  publicado: { texto: 'Publicados', icono: 'fa-eye' },
  resuelto: { texto: 'Volvieron a casa', icono: 'fa-house-circle-check' },
  rechazado: { texto: 'Rechazados', icono: 'fa-ban' },
};

const fecha = (iso) => new Date(iso).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

export default function PanelReportes({ llamar, alCambiar }) {
  const listar = useCallback(() => llamar(api.todosLosReportes), [llamar]);
  const { datos: lista, error, recargar } = useCarga(listar);
  const [filtro, setFiltro] = useState('pendiente');
  const [errorAccion, setErrorAccion] = useState(null);

  const cambiar = async (r, estado) => {
    setErrorAccion(null);
    try {
      await llamar(api.cambiarReporte, r.id, { estado });
      await recargar();
      alCambiar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  const borrar = async (r) => {
    if (!window.confirm('¿Eliminar este aviso y su foto? No se puede deshacer.')) return;
    try {
      await llamar(api.borrarReporte, r.id);
      await recargar();
      alCambiar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  if (error) return <AvisoError error={error} alReintentar={recargar} />;
  if (!lista) return <p className="admin-cargando">Cargando avisos…</p>;

  const visibles = lista.filter((r) => r.estado === filtro);

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>Perdidos y encontrados</h2>
          <p>Revisa cada aviso antes de publicarlo: que la foto sea apropiada y el texto no tenga datos de más.</p>
        </div>
      </div>

      <div className="admin-filtros" role="group" aria-label="Filtrar por estado">
        {Object.entries(ESTADOS).map(([valor, e]) => (
          <button key={valor} type="button" className={filtro === valor ? 'activo' : undefined} onClick={() => setFiltro(valor)}>
            <i className={`fa-solid ${e.icono}`}></i> {e.texto} <span>{lista.filter((r) => r.estado === valor).length}</span>
          </button>
        ))}
      </div>
      <AvisoError error={errorAccion} compacto />

      {visibles.length === 0
        ? <div className="admin-vacio"><i className="fa-solid fa-magnifying-glass-location"></i><p>No hay avisos aquí.</p></div>
        : (
          <div className="admin-avisos">
            {visibles.map((r) => (
              <article key={r.id} className="admin-aviso">
                {r.foto ? <img src={archivo(r.foto)} alt="" /> : <span className="admin-sin-miniatura"><i className="fa-solid fa-image"></i></span>}
                <div className="admin-aviso-info">
                  <span className={`admin-aviso-tipo tipo-${r.tipo}`}>{r.tipo === 'perdido' ? 'Perdido' : 'Encontrado'} · {r.especie}</span>
                  <h3>{r.nombre || 'Sin nombre'} · {r.distrito}</h3>
                  <small>Enviado {fecha(r.creado)} · visto el {r.fecha}</small>
                  <p>{r.descripcion}</p>
                  <small><i className="fa-solid fa-phone"></i> {r.contacto_nombre} · {r.contacto_telefono}</small>
                </div>
                <div className="admin-aviso-acciones">
                  {r.estado !== 'publicado' && r.estado !== 'resuelto' && (
                    <button type="button" className="boton boton-primario" onClick={() => cambiar(r, 'publicado')}>
                      <i className="fa-solid fa-check"></i> Publicar
                    </button>
                  )}
                  {r.estado === 'publicado' && (
                    <button type="button" className="boton boton-whatsapp" onClick={() => cambiar(r, 'resuelto')}>
                      <i className="fa-solid fa-house-circle-check"></i> Volvió a casa
                    </button>
                  )}
                  {r.estado === 'pendiente' && (
                    <button type="button" className="boton boton-contorno" onClick={() => cambiar(r, 'rechazado')}>
                      <i className="fa-solid fa-ban"></i> Rechazar
                    </button>
                  )}
                  {r.estado === 'publicado' && (
                    <button type="button" className="boton boton-contorno" onClick={() => cambiar(r, 'pendiente')}>
                      <i className="fa-solid fa-eye-slash"></i> Ocultar
                    </button>
                  )}
                  <button type="button" className="admin-borrar" onClick={() => borrar(r)}><i className="fa-solid fa-trash"></i> Eliminar</button>
                </div>
              </article>
            ))}
          </div>
        )}
    </section>
  );
}
