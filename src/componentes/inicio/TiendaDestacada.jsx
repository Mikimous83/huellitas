import { Link } from 'react-router';
import TarjetaProducto from '../tienda/TarjetaProducto.jsx';
import { useCarrito } from '../../hooks/useCarrito.js';
import { rutaDe } from '../../config/rutas.js';

// Productos marcados como "destacado" en el panel. Si la API no responde, la sección no aparece.
export default function TiendaDestacada() {
  const { productos } = useCarrito().catalogo;
  const destacados = (productos ?? []).filter((p) => p.destacado && p.disponible).slice(0, 4);
  if (!destacados.length) return null;

  return (
    <section className="seccion seccion-tienda-inicio">
      <div className="contenedor">
        <div className="seccion-cabecera-fila">
          <div>
            <h2 className="seccion-titulo">Compra con causa</h2>
            <p className="seccion-subtitulo">Todo lo que recaudamos en la tienda va a comida, vacunas y cuidados.</p>
          </div>
          <Link className="enlace-flecha" to={rutaDe('tienda')}>Ver la tienda <span><i className="fa-solid fa-arrow-right"></i></span></Link>
        </div>
        <div className="productos-grid productos-grid-inicio">
          {destacados.map((p) => <TarjetaProducto key={p.id} p={p} compacta />)}
        </div>
      </div>
    </section>
  );
}
