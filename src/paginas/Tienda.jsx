import { useState } from 'react';
import { Link } from 'react-router';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import AvisoError from '../componentes/comunes/AvisoError.jsx';
import TarjetaProducto from '../componentes/tienda/TarjetaProducto.jsx';
import { enOferta, ICONOS_CATEGORIA } from '../componentes/tienda/productos.js';
import { useCarrito } from '../hooks/useCarrito.js';
import { rutaDe } from '../config/rutas.js';
import { sitio } from '../config/sitio.js';
import { soles } from '../utils/formato.js';

// Tienda solidaria: se arma la bolsa con varios productos y el pedido sale en un
// solo mensaje de WhatsApp (ver componentes/tienda/Bolsa.jsx).
const CATEGORIAS = {
  todos: { texto: 'Todo', icono: 'fa-store' },
  ofertas: { texto: 'Ofertas', icono: 'fa-tags' },
  ropa: { texto: 'Ropa', icono: ICONOS_CATEGORIA.ropa },
  accesorios: { texto: 'Accesorios', icono: ICONOS_CATEGORIA.accesorios },
  hogar: { texto: 'Hogar', icono: ICONOS_CATEGORIA.hogar },
  otros: { texto: 'Otros', icono: ICONOS_CATEGORIA.otros },
};

const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Tienda() {
  const { catalogo, unidades, subtotal, abrir, abierta } = useCarrito();
  const { productos, error, cargando, recargar } = catalogo;
  const [categoria, setCategoria] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  const todos = productos ?? [];
  const hayOfertas = todos.some((p) => p.disponible && enOferta(p));
  const usadas = ['todos', ...(hayOfertas ? ['ofertas'] : []), ...new Set(todos.map((p) => p.categoria))];
  const texto = sinTildes(busqueda.trim());
  const lista = todos.filter((p) => (categoria === 'todos'
    || (categoria === 'ofertas' ? p.disponible && enOferta(p) : p.categoria === categoria))
    && (!texto || sinTildes(`${p.nombre} ${p.descripcion}`).includes(texto)));

  return (
    <>
      <title>Tienda solidaria | Huellitas</title>
      <meta name="description" content="Polos, tomatodos, tazas y más. Todo lo recaudado va a comida, vacunas y cuidados de los rescatados." />
      <Cabecera pagina="tienda" />

      <section className="seccion">
        <div className="contenedor">
          <div className="tienda-beneficios">
            <span><i className="fa-solid fa-heart"></i> El 100% va a los rescatados</span>
            <span><i className="fa-solid fa-truck-fast"></i> Delivery gratis desde {soles(sitio.tienda.deliveryGratisDesde)}</span>
            <span><i className="fa-solid fa-store"></i> Recojo gratis en el refugio</span>
            <Link to={rutaDe('club')}><i className="fa-solid fa-users"></i> Socios del Club: {sitio.tienda.descuentoClub}% de descuento</Link>
          </div>

          <div className="tienda-herramientas">
            {usadas.length > 2 && (
              <div className="segmento tienda-categorias" role="group" aria-label="Filtrar por categoría">
                {usadas.map((c) => (
                  <button key={c} type="button" className={`segmento-opcion${categoria === c ? ' activo' : ''}${c === 'ofertas' ? ' oferta' : ''}`}
                          aria-pressed={categoria === c} onClick={() => setCategoria(c)}>
                    <i className={`fa-solid ${CATEGORIAS[c]?.icono}`}></i> {CATEGORIAS[c]?.texto}
                  </button>
                ))}
              </div>
            )}
            <label className="tienda-buscar">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar producto…"
                     aria-label="Buscar producto" />
            </label>
          </div>

          {cargando && <div className="cargando-tarjetas" aria-busy="true"><span></span><span></span><span></span><span></span></div>}
          {error && <AvisoError error={error} alReintentar={recargar} />}
          {!cargando && !error && (lista.length
            ? <div className="productos-grid">{lista.map((p) => <TarjetaProducto key={p.id} p={p} />)}</div>
            : (
              <div className="sin-resultados">
                {texto ? <>No encontramos “{busqueda.trim()}”. <button type="button" className="boton-texto" onClick={() => setBusqueda('')}>Ver todo</button></>
                  : 'Pronto tendremos productos nuevos.'}
              </div>
            ))}
        </div>
      </section>

      {unidades > 0 && !abierta && (
        <button type="button" className="tienda-barra-bolsa" onClick={abrir} aria-label={`Ver mi bolsa: ${unidades} productos, ${soles(subtotal)}`}>
          <span className="tienda-barra-icono"><i className="fa-solid fa-bag-shopping"></i><b>{unidades}</b></span>
          <span className="tienda-barra-texto">Ver mi bolsa</span>
          <strong>{soles(subtotal)}</strong>
        </button>
      )}
    </>
  );
}
