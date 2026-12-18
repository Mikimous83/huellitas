import { Link, useParams } from 'react-router';
import NoEncontrada from './NoEncontrada.jsx';
import AvisoError from '../componentes/comunes/AvisoError.jsx';
import BotonCompartir from '../componentes/comunes/BotonCompartir.jsx';
import TarjetaGuia from '../componentes/guias/TarjetaGuia.jsx';
import TextoGuia from '../componentes/guias/TextoGuia.jsx';
import { anclaDe, CATEGORIAS_GUIA, fechaGuia, minutosDeLectura, subtitulos } from '../componentes/guias/guias.js';
import { useCarga } from '../hooks/useCarga.js';
import { api } from '../servicios/api.js';
import { rutaDe } from '../config/rutas.js';
import { archivo } from '../utils/archivo.js';

// Una guía: /guias/primera-semana-en-casa
// Se trae la lista completa (una sola petición) para mostrar también las relacionadas.
export default function DetalleGuia() {
  const { id } = useParams();
  const { datos: guias, error, cargando, recargar } = useCarga(api.guias.listar);

  if (cargando) {
    return (
      <section className="detalle detalle-cargando" aria-busy="true">
        <i className="fa-solid fa-book-open"></i>
        <p>Abriendo la guía…</p>
      </section>
    );
  }
  if (error) {
    return <section className="seccion"><div className="contenedor"><AvisoError error={error} alReintentar={recargar} /></div></section>;
  }

  const g = guias.find((x) => x.id === id);
  if (!g) return <NoEncontrada />;

  const cat = CATEGORIAS_GUIA[g.categoria];
  const indice = subtitulos(g.contenido);
  const relacionadas = [...guias.filter((x) => x.id !== g.id && x.categoria === g.categoria),
    ...guias.filter((x) => x.id !== g.id && x.categoria !== g.categoria)].slice(0, 3);

  return (
    <>
      <title>{`${g.titulo} | Guías Huellitas`}</title>
      <meta name="description" content={g.resumen} />

      <article className="guia" style={{ '--color-cat': cat?.color }}>
        <header className="guia-cabecera">
          <div className="contenedor">
            <Link className="detalle-volver" to={rutaDe('guias')}><i className="fa-solid fa-arrow-left"></i> Todas las guías</Link>
            <Link className="tarjeta-guia-cat" to={`${rutaDe('guias')}?tema=${g.categoria}`}>
              <i className={`fa-solid ${cat?.icono}`}></i> {cat?.texto}
            </Link>
            <h1>{g.titulo}</h1>
            <p className="guia-resumen">{g.resumen}</p>
            <p className="guia-meta">
              <span><i className="fa-solid fa-user-pen"></i> {g.autor}</span>
              <span><i className="fa-regular fa-calendar"></i> {fechaGuia(g.fecha)}</span>
              <span><i className="fa-regular fa-clock"></i> {minutosDeLectura(g.contenido)} min de lectura</span>
            </p>
          </div>
        </header>

        <div className="contenedor guia-cuerpo">
          {indice.length > 2 && (
            <nav className="guia-indice" aria-label="En esta guía">
              <strong>En esta guía</strong>
              <ol>
                {indice.map((t) => (
                  <li key={t}>
                    <a href={`#${anclaDe(t)}`} onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(anclaDe(t))?.scrollIntoView({ behavior: 'smooth' });
                    }}>{t}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="guia-principal">
            {g.foto && <img className="guia-foto" src={archivo(g.foto)} alt="" />}
            <TextoGuia texto={g.contenido} />
            <div className="guia-pie">
              <p>¿Te sirvió? Compártela con alguien que acaba de adoptar.</p>
              <BotonCompartir titulo={g.titulo} texto={`${g.titulo}: ${g.resumen}`} />
            </div>
          </div>
        </div>
      </article>

      {relacionadas.length > 0 && (
        <section className="seccion seccion-blanca">
          <div className="contenedor">
            <h2 className="seccion-titulo">Sigue leyendo</h2>
            <div className="guias-grid">{relacionadas.map((x) => <TarjetaGuia key={x.id} g={x} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
