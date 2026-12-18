import { useState } from 'react';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import AvisoError from '../componentes/comunes/AvisoError.jsx';
import { useCarga } from '../hooks/useCarga.js';
import { api } from '../servicios/api.js';
import { TIPOS_LUGAR } from '../componentes/directorio/tipos.js';
import { archivo } from '../utils/archivo.js';

// Directorio de servicios y lugares pet friendly (se editan en el panel).
const comoLlegar = (l) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.direccion}, ${l.distrito}, Lima`)}`;
const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function TarjetaLugar({ l }) {
  const tipo = TIPOS_LUGAR[l.tipo];
  return (
    <article className={`lugar tipo-${l.tipo}`}>
      <div className="lugar-cabecera">
        <span className="lugar-icono">
          {l.foto ? <img src={archivo(l.foto)} alt="" loading="lazy" /> : <i className={`fa-solid ${tipo?.icono}`}></i>}
        </span>
        <div>
          <small>{tipo?.uno}</small>
          <h3>{l.nombre}</h3>
        </div>
      </div>
      {l.descripcion && <p>{l.descripcion}</p>}
      <ul className="lugar-datos">
        <li><i className="fa-solid fa-location-dot"></i> {l.direccion}, {l.distrito}</li>
        {l.horario && <li><i className="fa-regular fa-clock"></i> {l.horario}</li>}
      </ul>
      {l.beneficio && <p className="lugar-beneficio"><i className="fa-solid fa-gift"></i> {l.beneficio}</p>}
      <div className="lugar-acciones">
        <a className="boton boton-contorno" href={comoLlegar(l)} target="_blank" rel="noopener">
          <i className="fa-solid fa-diamond-turn-right"></i> Cómo llegar
        </a>
        {l.telefono && (
          <a className="boton boton-primario" href={`tel:${l.telefono.replace(/[^\d+]/g, '')}`}>
            <i className="fa-solid fa-phone"></i> Llamar
          </a>
        )}
        {l.enlace && (
          <a className="boton-icono" href={l.enlace} target="_blank" rel="noopener" aria-label={`Sitio web de ${l.nombre}`}>
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        )}
      </div>
    </article>
  );
}

export default function Directorio() {
  const { datos: lugares, error, cargando, recargar } = useCarga(api.lugares.listar);
  const [tipo, setTipo] = useState('todos');
  const [distrito, setDistrito] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [conBeneficio, setConBeneficio] = useState(false);

  const todos = lugares ?? [];
  const tiposUsados = Object.keys(TIPOS_LUGAR).filter((t) => todos.some((l) => l.tipo === t));
  const distritos = [...new Set(todos.map((l) => l.distrito))].sort((a, b) => a.localeCompare(b, 'es'));
  const emergencias = todos.filter((l) => l.tipo === 'emergencia');
  const texto = sinTildes(busqueda.trim());

  const lista = todos.filter((l) => (tipo === 'todos' || l.tipo === tipo)
    && (!distrito || l.distrito === distrito)
    && (!conBeneficio || l.beneficio)
    && (!texto || sinTildes(`${l.nombre} ${l.descripcion} ${l.direccion}`).includes(texto)));
  const hayFiltros = tipo !== 'todos' || distrito || conBeneficio || texto;

  const limpiar = () => {
    setTipo('todos');
    setDistrito('');
    setConBeneficio(false);
    setBusqueda('');
  };

  return (
    <>
      <title>Directorio pet friendly en Lima | Huellitas</title>
      <meta name="description" content="Veterinarias, emergencias 24 horas, peluquerías, guarderías y lugares pet friendly en Lima, con beneficios para socios del Club Huellitas." />
      <Cabecera pagina="directorio" />

      <section className="seccion">
        <div className="contenedor">
          {emergencias.length > 0 && (
            <aside className="directorio-emergencia">
              <span className="directorio-emergencia-icono"><i className="fa-solid fa-truck-medical"></i></span>
              <div>
                <strong>¿Es una emergencia?</strong>
                <p>{emergencias.map((e) => `${e.nombre} (${e.distrito})`).join(' · ')} atiende las 24 horas.</p>
              </div>
              <button type="button" className="boton boton-primario" onClick={() => { limpiar(); setTipo('emergencia'); }}>Ver emergencias</button>
            </aside>
          )}

          {tiposUsados.length > 1 && (
            <div className="guias-temas directorio-tipos" role="group" aria-label="Tipo de lugar">
              <button type="button" className={tipo === 'todos' ? 'activo' : undefined} aria-pressed={tipo === 'todos'} onClick={() => setTipo('todos')}>
                <i className="fa-solid fa-layer-group"></i> Todos
              </button>
              {tiposUsados.map((t) => (
                <button key={t} type="button" className={tipo === t ? 'activo' : undefined} aria-pressed={tipo === t} onClick={() => setTipo(t)}>
                  <i className={`fa-solid ${TIPOS_LUGAR[t].icono}`}></i> {TIPOS_LUGAR[t].texto}
                </button>
              ))}
            </div>
          )}

          <div className="directorio-filtros">
            <label className="buscador">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <span className="sr-only">Buscar en el directorio</span>
              <input type="search" placeholder="Buscar por nombre o dirección…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </label>
            <select value={distrito} onChange={(e) => setDistrito(e.target.value)} aria-label="Filtrar por distrito">
              <option value="">Todos los distritos</option>
              {distritos.map((d) => <option key={d}>{d}</option>)}
            </select>
            <label className="directorio-beneficio">
              <input type="checkbox" checked={conBeneficio} onChange={(e) => setConBeneficio(e.target.checked)} />
              <span><i className="fa-solid fa-gift"></i> Con beneficio para socios</span>
            </label>
          </div>

          {cargando && <div className="cargando-tarjetas" aria-busy="true"><span></span><span></span><span></span></div>}
          {error && <AvisoError error={error} alReintentar={recargar} />}
          {!cargando && !error && (lista.length > 0
            ? (
              <>
                <p className="directorio-cuenta" aria-live="polite">{lista.length} {lista.length === 1 ? 'lugar' : 'lugares'}</p>
                <div className="lugares-grid">{lista.map((l) => <TarjetaLugar key={l.id} l={l} />)}</div>
              </>
            )
            : (
              <div className="sin-resultados">
                <span className="sin-resultados-icono" aria-hidden="true"><i className="fa-solid fa-map-location-dot"></i></span>
                <p>{hayFiltros ? 'No hay lugares con estos filtros.' : 'Pronto agregaremos lugares al directorio.'}</p>
                {hayFiltros && <button type="button" className="boton boton-contorno" onClick={limpiar}>Quitar filtros</button>}
              </div>
            ))}
        </div>
      </section>

      <LlamadoFinal pagina="directorio" />
    </>
  );
}
