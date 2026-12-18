import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';
import { archivo } from '../../utils/archivo.js';
import { enlaceWhatsapp } from '../../utils/whatsapp.js';

// Empresas y organizaciones que apoyan al refugio (se editan en el panel).
// Siempre termina con una tarjeta para invitar a nuevas empresas.
// Si la API falla, la sección simplemente no aparece: no es contenido vital.
export default function Aliados() {
  const { datos: aliados, error } = useCarga(api.aliados.listar);
  if (error || !aliados) return null;

  return (
    <section className="seccion aliados">
      <div className="contenedor">
        <h2 className="seccion-titulo">Nuestros aliados</h2>
        <p className="seccion-subtitulo">Empresas y personas que hacen posible cada rescate.</p>
        <div className="aliados-grid">
          {aliados.map((a) => {
            const contenido = (
              <>
                {a.foto ? <img src={archivo(a.foto)} alt={a.nombre} loading="lazy" /> : <strong>{a.nombre}</strong>}
                {a.descripcion && <small>{a.descripcion}</small>}
              </>
            );
            return a.enlace
              ? <a key={a.id} className="aliado" href={a.enlace} target="_blank" rel="noopener" title={a.nombre}>{contenido}</a>
              : <div key={a.id} className="aliado" title={a.nombre}>{contenido}</div>;
          })}
          <a className="aliado aliado-invitar" target="_blank" rel="noopener"
             href={enlaceWhatsapp('Hola, mi empresa quiere ser aliada de Huellitas. ¿Cómo podemos ayudar?')}>
            <i className="fa-solid fa-handshake-angle"></i>
            <strong>¿Tu empresa quiere ayudar?</strong>
            <small>Donaciones, descuentos, voluntariado corporativo…</small>
          </a>
        </div>
      </div>
    </section>
  );
}
