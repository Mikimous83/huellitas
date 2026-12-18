import { useCallback, useState } from 'react';
import AvisoError from '../comunes/AvisoError.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { useDatos } from '../../hooks/useDatos.js';
import { api } from '../../servicios/api.js';
import { rutaMascota } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';

// Rescates que envían rescatistas independientes desde /publicar-rescate.
// Al aprobar, se crea la ficha en Mascotas (luego puedes completarla allí:
// personalidad, convivencia, recorte de la foto, etc.).
const ESTADOS = {
  pendiente: { texto: 'Por revisar', icono: 'fa-hourglass-half' },
  publicado: { texto: 'Publicados', icono: 'fa-eye' },
  rechazado: { texto: 'Rechazados', icono: 'fa-ban' },
};

const fecha = (iso) => new Date(iso).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
const salud = (r) => [r.vacunado && 'vacunado', r.desparasitado && 'desparasitado', r.esterilizado && 'esterilizado'].filter(Boolean).join(', ') || 'sin datos de salud';

export default function PanelRescates({ llamar, alCambiar }) {
  const listar = useCallback(() => llamar(api.rescates), [llamar]);
  const { datos: lista, error, recargar } = useCarga(listar);
  const { recargar: recargarWeb } = useDatos();
  const [filtro, setFiltro] = useState('pendiente');
  const [errorAccion, setErrorAccion] = useState(null);
  const [ocupado, setOcupado] = useState('');

  const accion = async (r, fn, ...args) => {
    setErrorAccion(null);
    setOcupado(r.id);
    try {
      await llamar(fn, r.id, ...args);
      await recargar();
      alCambiar();
      if (fn === api.aprobarRescate) recargarWeb();
    } catch (e) {
      setErrorAccion(e);
    } finally {
      setOcupado('');
    }
  };

  const aprobar = (r) => {
    if (window.confirm(`¿Publicar a ${r.nombre} en Mascotas? Asegúrate de haber hablado con ${r.rescatista_nombre.split(' ')[0]}.`)) {
      accion(r, api.aprobarRescate);
    }
  };

  const borrar = (r) => {
    const aviso = r.estado === 'publicado'
      ? 'Se borra solo el envío; la ficha en Mascotas se mantiene. ¿Continuar?'
      : `¿Eliminar el envío de ${r.nombre} y su foto? No se puede deshacer.`;
    if (window.confirm(aviso)) accion(r, api.borrarRescate);
  };

  if (error) return <AvisoError error={error} alReintentar={recargar} />;
  if (!lista) return <p className="admin-cargando">Cargando rescates…</p>;

  const visibles = lista.filter((r) => r.estado === filtro);

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>Rescates de la comunidad</h2>
          <p>Antes de aprobar, llama al rescatista: confirma que el animal existe, que está en hogar temporal y que la foto es suya.</p>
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
        ? <div className="admin-vacio"><i className="fa-solid fa-house-chimney-medical"></i><p>No hay rescates aquí.</p></div>
        : (
          <div className="admin-avisos">
            {visibles.map((r) => (
              <article key={r.id} className="admin-aviso">
                <img src={archivo(r.foto)} alt="" />
                <div className="admin-aviso-info">
                  <span className="admin-aviso-tipo">{r.especie === 'gato' ? 'Gato' : 'Perro'} · {r.sexo} · {r.edad} · {r.tamano}</span>
                  <h3>{r.nombre} · {r.distrito}</h3>
                  <small>Enviado {fecha(r.creado)} · {salud(r)}</small>
                  <p>{r.descripcion}</p>
                  {r.historia && <p className="admin-visita-mensaje">{r.historia}</p>}
                  <small>
                    <i className="fa-solid fa-user"></i> {r.rescatista_nombre} · <i className="fa-solid fa-phone"></i> {r.rescatista_telefono}
                    {' · '}<i className="fa-solid fa-envelope"></i> {r.rescatista_correo}
                  </small>
                </div>
                <div className="admin-aviso-acciones">
                  {r.estado !== 'publicado' && (
                    <button type="button" className="boton boton-primario" onClick={() => aprobar(r)} disabled={ocupado === r.id}>
                      <i className="fa-solid fa-check"></i> Aprobar y publicar
                    </button>
                  )}
                  {r.estado === 'publicado' && r.mascota_id && (
                    <a className="boton boton-contorno" href={rutaMascota(r.mascota_id)} target="_blank" rel="noopener">
                      <i className="fa-solid fa-arrow-up-right-from-square"></i> Ver su ficha
                    </a>
                  )}
                  {r.estado === 'pendiente' && (
                    <button type="button" className="boton boton-contorno" onClick={() => accion(r, api.cambiarRescate, { estado: 'rechazado' })}
                            disabled={ocupado === r.id}>
                      <i className="fa-solid fa-ban"></i> Rechazar
                    </button>
                  )}
                  {r.estado === 'rechazado' && (
                    <button type="button" className="boton boton-contorno" onClick={() => accion(r, api.cambiarRescate, { estado: 'pendiente' })}
                            disabled={ocupado === r.id}>
                      <i className="fa-solid fa-rotate-left"></i> Volver a revisar
                    </button>
                  )}
                  <a className="boton boton-whatsapp" target="_blank" rel="noopener"
                     href={`https://wa.me/51${r.rescatista_telefono.replace(/\D/g, '')}?text=${encodeURIComponent(`¡Hola ${r.rescatista_nombre.split(' ')[0]}! Te escribimos de Huellitas por el rescate de ${r.nombre}.`)}`}>
                    <i className="fa-brands fa-whatsapp"></i> Escribirle
                  </a>
                  <button type="button" className="admin-borrar" onClick={() => borrar(r)} disabled={ocupado === r.id}>
                    <i className="fa-solid fa-trash"></i> Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
    </section>
  );
}
