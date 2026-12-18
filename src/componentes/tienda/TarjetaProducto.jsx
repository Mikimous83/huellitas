import { useEffect, useRef, useState } from 'react';
import { useCarrito } from '../../hooks/useCarrito.js';
import { archivo } from '../../utils/archivo.js';
import { soles } from '../../utils/formato.js';
import { ahorro, enOferta, ICONOS_CATEGORIA } from './productos.js';

export default function TarjetaProducto({ p, compacta = false }) {
  const { agregar, abrir } = useCarrito();
  const [talla, setTalla] = useState(p.tallas[0] ?? '');
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const temporizador = useRef(null);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const alAgregar = () => {
    agregar(p, talla, cantidad);
    setAgregado(true);
    setCantidad(1);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAgregado(false), 2200);
  };

  return (
    <article className={`producto${p.disponible ? '' : ' agotado'}${compacta ? ' compacta' : ''}`}>
      <div className="producto-foto" data-categoria={p.categoria}>
        {p.foto
          ? <img src={archivo(p.foto)} alt={p.nombre} loading="lazy" />
          : <i className={`fa-solid ${ICONOS_CATEGORIA[p.categoria] ?? 'fa-gift'}`} aria-hidden="true"></i>}
        <div className="producto-etiquetas">
          {!p.disponible && <span className="producto-etiqueta agotada">Agotado</span>}
          {p.disponible && enOferta(p) && <span className="producto-etiqueta oferta">−{ahorro(p)}%</span>}
          {p.disponible && p.destacado && !compacta && <span className="producto-etiqueta favorito"><i className="fa-solid fa-star"></i> Favorito</span>}
        </div>
      </div>
      <div className="producto-cuerpo">
        <h3>{p.nombre}</h3>
        {!compacta && <p>{p.descripcion}</p>}
        <div className="producto-precio">
          <strong>{soles(p.precio)}</strong>
          {enOferta(p) && <s aria-label={`Antes ${soles(p.precio_anterior)}`}>{soles(p.precio_anterior)}</s>}
        </div>

        {p.disponible && !compacta && (
          <div className="producto-opciones">
            {p.tallas.length > 0 && (
              <div className="producto-tallas" role="radiogroup" aria-label="Talla">
                {p.tallas.map((t) => (
                  <button key={t} type="button" role="radio" aria-checked={talla === t} className={talla === t ? 'activa' : undefined}
                          onClick={() => setTalla(t)}>{t}</button>
                ))}
              </div>
            )}
            <div className="producto-cantidad" aria-label="Cantidad">
              <button type="button" onClick={() => setCantidad(Math.max(1, cantidad - 1))} aria-label="Uno menos" disabled={cantidad === 1}>
                <i className="fa-solid fa-minus"></i>
              </button>
              <span aria-live="polite">{cantidad}</span>
              <button type="button" onClick={() => setCantidad(Math.min(20, cantidad + 1))} aria-label="Uno más" disabled={cantidad === 20}>
                <i className="fa-solid fa-plus"></i>
              </button>
            </div>
          </div>
        )}

        {p.disponible ? (
          <div className="producto-acciones">
            <button type="button" className={`boton boton-primario boton-bloque producto-agregar${agregado ? ' listo' : ''}`} onClick={alAgregar}>
              {agregado
                ? <><i className="fa-solid fa-check"></i> ¡Agregado!</>
                : <><i className="fa-solid fa-bag-shopping"></i> Agregar{p.tallas.length > 0 && compacta ? ` (${talla})` : ''}</>}
            </button>
            {agregado && (
              <button type="button" className="boton-texto producto-ver-bolsa" onClick={abrir}>Ver bolsa</button>
            )}
          </div>
        ) : (
          <p className="producto-sin-stock">Se agotó. ¡Vuelve pronto!</p>
        )}
      </div>
    </article>
  );
}
