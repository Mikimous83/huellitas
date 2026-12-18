import { useCallback, useState } from 'react';
import AvisoError from '../comunes/AvisoError.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';

// Correos suscritos al boletín. Se descargan en CSV para usarlos en
// Mailchimp, Brevo o la herramienta de correo que prefieras.
const TEMAS = { adopciones: 'Rescates', actividades: 'Actividades', tienda: 'Tienda', guias: 'Guías' };
const fecha = (iso) => new Date(iso).toLocaleDateString('es-PE', { dateStyle: 'medium' });

export default function PanelSuscriptores({ llamar }) {
  const listar = useCallback(() => llamar(api.suscriptores), [llamar]);
  const { datos: lista, error, recargar } = useCarga(listar);
  const [tema, setTema] = useState('');
  const [errorAccion, setErrorAccion] = useState(null);
  const [descargando, setDescargando] = useState(false);

  const exportar = async () => {
    setErrorAccion(null);
    setDescargando(true);
    try {
      const csv = await llamar(api.exportarSuscriptores);
      const enlace = document.createElement('a');
      enlace.href = URL.createObjectURL(csv);
      enlace.download = 'suscriptores-huellitas.csv';
      enlace.click();
      URL.revokeObjectURL(enlace.href);
    } catch (e) {
      setErrorAccion(e);
    } finally {
      setDescargando(false);
    }
  };

  const borrar = async (s) => {
    if (!window.confirm(`¿Quitar a ${s.correo} del boletín?`)) return;
    setErrorAccion(null);
    try {
      await llamar(api.borrarSuscriptor, s.id);
      await recargar();
    } catch (e) {
      setErrorAccion(e);
    }
  };

  if (error) return <AvisoError error={error} alReintentar={recargar} />;
  if (!lista) return <p className="admin-cargando">Cargando suscriptores…</p>;

  const visibles = lista.filter((s) => !tema || s.intereses.includes(tema));

  return (
    <section>
      <div className="admin-titulo">
        <div>
          <h2>Boletín</h2>
          <p>{lista.length} {lista.length === 1 ? 'persona suscrita' : 'personas suscritas'}. Descarga la lista para enviarles novedades.</p>
        </div>
        <button type="button" className="boton boton-primario" onClick={exportar} disabled={!lista.length || descargando}>
          <i className="fa-solid fa-file-arrow-down"></i> {descargando ? 'Descargando…' : 'Descargar CSV'}
        </button>
      </div>

      <div className="admin-filtros" role="group" aria-label="Filtrar por tema">
        <button type="button" className={!tema ? 'activo' : undefined} onClick={() => setTema('')}>Todos <span>{lista.length}</span></button>
        {Object.entries(TEMAS).map(([valor, texto]) => (
          <button key={valor} type="button" className={tema === valor ? 'activo' : undefined} onClick={() => setTema(valor)}>
            {texto} <span>{lista.filter((s) => s.intereses.includes(valor)).length}</span>
          </button>
        ))}
      </div>
      <AvisoError error={errorAccion} compacto />

      {visibles.length === 0
        ? <div className="admin-vacio"><i className="fa-solid fa-envelope-open-text"></i><p>Todavía no hay suscriptores.</p></div>
        : (
          <div className="admin-tabla-contenedor">
            <table className="admin-tabla">
              <thead>
                <tr><th>Correo</th><th>Temas</th><th>Desde</th><th><span className="sr-only">Acciones</span></th></tr>
              </thead>
              <tbody>
                {visibles.map((s) => (
                  <tr key={s.id}>
                    <td>{s.correo}</td>
                    <td>{s.intereses.map((i) => TEMAS[i]).join(', ')}</td>
                    <td>{fecha(s.fecha)}</td>
                    <td>
                      <button type="button" className="admin-borrar" onClick={() => borrar(s)} aria-label={`Quitar ${s.correo}`}>
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
