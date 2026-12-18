// Barra de filtros de la página Mascotas. Todos los filtros se COMBINAN.
// No guarda nada: recibe los filtros elegidos y avisa cuando cambian.
//   filtros   → { especie, estado, tamano, q, soloFavoritos } (ver filtrarMascotas.js)
//   alCambiar → función que recibe los filtros nuevos
import { useState } from 'react';
import { filtrosExtra, filtrosIniciales, hayFiltros } from './filtrarMascotas.js';
import { GRUPOS_EDAD } from '../../utils/formato.js';

// Botones de filtro: para agregar uno, basta con sumarlo a la lista
const especies = [
  { filtro: 'todos', texto: 'Todos', icono: 'fa-paw' },
  { filtro: 'perro', texto: 'Perros', icono: 'fa-dog' },
  { filtro: 'gato', texto: 'Gatos', icono: 'fa-cat' },
];

const estados = [
  { filtro: 'todos', texto: 'Todos' },
  { filtro: 'disponible', texto: 'Disponibles', punto: 'leyenda-disponible' },
  { filtro: 'reservado', texto: 'Reservados', punto: 'leyenda-reservado' },
];

const tamanos = [
  { filtro: 'todos', texto: 'Todos' },
  { filtro: 'Pequeño', texto: 'Pequeño' },
  { filtro: 'Mediano', texto: 'Mediano' },
  { filtro: 'Grande', texto: 'Grande' },
];

// "Más filtros"
const actividades = [
  { filtro: 'todos', texto: 'Cualquiera' },
  { filtro: 'tranquilo', texto: 'Tranquilo', icono: 'fa-couch' },
  { filtro: 'moderado', texto: 'Moderado', icono: 'fa-person-walking' },
  { filtro: 'activo', texto: 'Muy activo', icono: 'fa-person-running' },
];

const pelajes = [
  { filtro: 'todos', texto: 'Cualquiera' },
  { filtro: 'corto', texto: 'Corto' },
  { filtro: 'largo', texto: 'Largo' },
];

function Opcion({ opcion: o, activo, onClick }) {
  return (
    <button type="button" className={`segmento-opcion${activo ? ' activo' : ''}`} onClick={onClick} aria-pressed={activo}>
      {o.icono && <><i className={`fa-solid ${o.icono}`}></i> </>}
      {o.punto && <><span className={`leyenda-punto ${o.punto}`}></span> </>}
      {o.texto}
    </button>
  );
}

export default function BarraFiltros({ filtros, alCambiar, cantidadFavoritos }) {
  const cambiar = (cambio) => alCambiar({ ...filtros, ...cambio });
  const extra = filtrosExtra(filtros);
  // Abierto de entrada si se llegó con alguno de estos filtros en la dirección
  const [masAbierto, setMasAbierto] = useState(extra > 0);

  return (
    <div className="barra-filtros">
      <div className="barra-fila">
        <div className="segmento" role="group" aria-label="Filtrar por especie">
          {especies.map((o) => (
            <Opcion key={o.filtro} opcion={o} activo={filtros.especie === o.filtro}
                    onClick={() => cambiar({ especie: o.filtro })} />
          ))}
        </div>

        {/* Buscador: por nombre, descripción o gustos ("pelota", "tranquilo"...) */}
        <label className="buscador">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <span className="sr-only">Buscar mascota</span>
          <input type="search" placeholder="Busca por nombre o carácter…" value={filtros.q}
                 onChange={(e) => cambiar({ q: e.target.value })} />
        </label>

        {/* Solo favoritos (se enciende y se apaga) */}
        <button type="button" className="boton-favoritos" aria-pressed={filtros.soloFavoritos}
                title="Toca el corazón de una tarjeta para guardarla aquí"
                onClick={() => cambiar({ soloFavoritos: !filtros.soloFavoritos })}>
          <i className={`${filtros.soloFavoritos ? 'fa-solid' : 'fa-regular'} fa-heart`}></i> Favoritos
          <span className="favoritos-cantidad">{cantidadFavoritos}</span>
        </button>
      </div>

      <div className="barra-fila barra-fila-chica">
        <div className="segmento segmento-chico" role="group" aria-label="Filtrar por tamaño">
          <span className="segmento-etiqueta"><i className="fa-solid fa-ruler"></i> Tamaño</span>
          {tamanos.map((o) => (
            <Opcion key={o.filtro} opcion={o} activo={filtros.tamano === o.filtro}
                    onClick={() => cambiar({ tamano: o.filtro })} />
          ))}
        </div>

        <div className="segmento segmento-chico" role="group" aria-label="Filtrar por estado">
          {estados.map((o) => (
            <Opcion key={o.filtro} opcion={o} activo={filtros.estado === o.filtro}
                    onClick={() => cambiar({ estado: o.filtro })} />
          ))}
        </div>

        <button type="button" className={`boton-mas-filtros${masAbierto ? ' abierto' : ''}`}
                aria-expanded={masAbierto} aria-controls="mas-filtros" onClick={() => setMasAbierto(!masAbierto)}>
          <i className="fa-solid fa-sliders"></i> Más filtros
          {extra > 0 && <span className="favoritos-cantidad">{extra}</span>}
          <i className="fa-solid fa-chevron-down flecha"></i>
        </button>

        {hayFiltros(filtros) && (
          <button type="button" className="boton-limpiar" onClick={() => alCambiar(filtrosIniciales)}>
            <i className="fa-solid fa-xmark"></i> Limpiar filtros
          </button>
        )}
      </div>

      {masAbierto && (
        <div className="mas-filtros" id="mas-filtros">
          <div className="mas-filtros-grupo">
            <span>Nivel de actividad</span>
            <div className="segmento segmento-chico" role="group" aria-label="Filtrar por actividad">
              {actividades.map((o) => (
                <Opcion key={o.filtro} opcion={o} activo={filtros.actividad === o.filtro}
                        onClick={() => cambiar({ actividad: o.filtro })} />
              ))}
            </div>
          </div>

          <div className="mas-filtros-grupo">
            <span>Pelaje</span>
            <div className="segmento segmento-chico" role="group" aria-label="Filtrar por pelaje">
              {pelajes.map((o) => (
                <Opcion key={o.filtro} opcion={o} activo={filtros.pelaje === o.filtro}
                        onClick={() => cambiar({ pelaje: o.filtro })} />
              ))}
            </div>
          </div>

          <label className="mas-filtros-grupo">
            <span>Edad</span>
            <select value={filtros.edad} onChange={(e) => cambiar({ edad: e.target.value })}>
              <option value="todos">Cualquier edad</option>
              {GRUPOS_EDAD.map((g) => <option key={g.id} value={g.id}>{g.texto}</option>)}
            </select>
          </label>

          <label className="mas-filtros-check">
            <input type="checkbox" checked={filtros.apadrinar} onChange={(e) => cambiar({ apadrinar: e.target.checked })} />
            <span><i className="fa-solid fa-hand-holding-heart"></i> Solo los que buscan padrino</span>
          </label>
        </div>
      )}
    </div>
  );
}
