import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useCarrito } from '../../hooks/useCarrito.js';
import { MAX_POR_PRODUCTO } from '../../hooks/contextoCarrito.js';
import { rutaDe } from '../../config/rutas.js';
import { sitio } from '../../config/sitio.js';
import { archivo } from '../../utils/archivo.js';
import { soles } from '../../utils/formato.js';
import { enlaceWhatsapp } from '../../utils/whatsapp.js';
import ErrorCampo from '../comunes/ErrorCampo.jsx';
import { ICONOS_CATEGORIA } from './productos.js';
import { mensajePedido, totales } from './pedido.js';

// Panel lateral con la bolsa. Se abre desde el menú o desde la Tienda.
// El pedido se arma en un solo mensaje de WhatsApp con todos los productos.
export default function Bolsa() {
  const { items, subtotal, unidades, hayNoDisponibles, cambiar, quitar, quitarNoDisponibles, vaciar,
    catalogo, abierta, cerrar } = useCarrito();
  const [entrega, setEntrega] = useState('delivery');
  const [distrito, setDistrito] = useState('');
  const [nombre, setNombre] = useState('');
  const [socio, setSocio] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [intento, setIntento] = useState(false);
  const panel = useRef(null);

  useEffect(() => {
    if (!abierta) return undefined;
    const escape = (e) => e.key === 'Escape' && cerrar();
    document.addEventListener('keydown', escape);
    document.body.classList.add('sin-scroll');
    panel.current?.focus();
    return () => {
      document.removeEventListener('keydown', escape);
      document.body.classList.remove('sin-scroll');
    };
  }, [abierta, cerrar]);

  const t = totales(subtotal, { entrega, socio });
  const validos = items.filter((l) => l.disponible);
  const faltaNombre = nombre.trim().length < 2;
  const faltaDistrito = entrega === 'delivery' && distrito.trim().length < 3;
  const puedeEnviar = validos.length > 0 && !faltaNombre && !faltaDistrito && catalogo.productos;

  const pedir = (e) => {
    if (!puedeEnviar) {
      e.preventDefault();
      setIntento(true);
      // Lleva a la persona al primer dato que falta (está más abajo en el panel)
      const falta = faltaNombre ? 'bolsa-nombre' : faltaDistrito ? 'bolsa-distrito' : null;
      if (falta) document.getElementById(falta)?.focus();
      return;
    }
    setEnviado(true);
  };

  const terminar = () => {
    vaciar();
    setEnviado(false);
    setIntento(false);
    cerrar();
  };

  return (
    <div className={`bolsa${abierta ? ' abierta' : ''}`} aria-hidden={!abierta} inert={!abierta}>
      <div className="bolsa-fondo" onClick={cerrar}></div>
      <aside className="bolsa-panel" role="dialog" aria-modal="true" aria-labelledby="bolsa-titulo" tabIndex={-1} ref={panel}>
        <header className="bolsa-cabecera">
          <h2 id="bolsa-titulo"><i className="fa-solid fa-bag-shopping"></i> Tu bolsa {unidades > 0 && <span>({unidades})</span>}</h2>
          <button type="button" className="bolsa-cerrar" onClick={cerrar} aria-label="Cerrar bolsa">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </header>

        {items.length === 0 ? (
          <div className="bolsa-vacia">
            <span className="bolsa-vacia-icono"><i className="fa-solid fa-bag-shopping"></i></span>
            <h3>Tu bolsa está vacía</h3>
            <p>Cada producto de la tienda ayuda a alimentar y vacunar a un rescatado.</p>
            <Link to={rutaDe('tienda')} className="boton boton-primario" onClick={cerrar}>Ver la tienda</Link>
          </div>
        ) : enviado ? (
          <div className="bolsa-vacia bolsa-enviada">
            <span className="bolsa-vacia-icono"><i className="fa-brands fa-whatsapp"></i></span>
            <h3>¿Ya enviaste tu pedido?</h3>
            <p>Te responderemos por WhatsApp para coordinar el pago y la entrega. ¡Gracias por ayudar!</p>
            <button type="button" className="boton boton-primario" onClick={terminar}>Sí, vaciar mi bolsa</button>
            <button type="button" className="boton-texto" onClick={() => setEnviado(false)}>Todavía no, volver a la bolsa</button>
          </div>
        ) : (
          <>
            <div className="bolsa-cuerpo">
              {entrega === 'delivery' && (
                <div className={`bolsa-envio${t.faltaParaGratis === 0 ? ' logrado' : ''}`}>
                  <p>
                    {t.faltaParaGratis === 0
                      ? <><i className="fa-solid fa-truck-fast"></i> ¡Tu pedido tiene <strong>delivery gratis</strong>!</>
                      : <><i className="fa-solid fa-truck"></i> Te faltan <strong>{soles(t.faltaParaGratis)}</strong> para el delivery gratis</>}
                  </p>
                  <div className="bolsa-envio-barra" role="progressbar" aria-valuenow={t.avance} aria-valuemin={0} aria-valuemax={100}
                       aria-label="Avance hacia el delivery gratis">
                    <span style={{ width: `${t.avance}%` }}></span>
                  </div>
                </div>
              )}

              {catalogo.error && (
                <p className="bolsa-aviso">
                  <i className="fa-solid fa-triangle-exclamation"></i> No pudimos confirmar precios ni stock.
                  <button type="button" className="boton-texto" onClick={catalogo.recargar}>Reintentar</button>
                </p>
              )}
              {hayNoDisponibles && (
                <p className="bolsa-aviso">
                  <i className="fa-solid fa-circle-info"></i> Algunos productos se agotaron y no se incluirán en el pedido.
                  <button type="button" className="boton-texto" onClick={quitarNoDisponibles}>Quitarlos</button>
                </p>
              )}

              <ul className="bolsa-lista">
                {items.map((l) => (
                  <li key={l.clave} className={l.disponible === false ? 'no-disponible' : undefined}>
                    <span className="bolsa-foto" data-categoria={l.categoria}>
                      {l.foto ? <img src={archivo(l.foto)} alt="" /> : <i className={`fa-solid ${ICONOS_CATEGORIA[l.categoria] ?? 'fa-gift'}`}></i>}
                    </span>
                    <div className="bolsa-item-info">
                      <strong>{l.nombre}</strong>
                      <small>
                        {l.talla && <>Talla {l.talla} · </>}
                        {l.disponible === false ? 'Agotado' : l.disponible === null ? 'Confirmando precio…' : `${soles(l.precio)} c/u`}
                      </small>
                      <div className="bolsa-item-acciones">
                        <div className="producto-cantidad">
                          <button type="button" onClick={() => cambiar(l.clave, l.cantidad - 1)} aria-label={`Quitar un ${l.nombre}`}>
                            <i className={`fa-solid ${l.cantidad === 1 ? 'fa-trash-can' : 'fa-minus'}`}></i>
                          </button>
                          <span aria-live="polite">{l.cantidad}</span>
                          <button type="button" onClick={() => cambiar(l.clave, l.cantidad + 1)} disabled={l.cantidad >= MAX_POR_PRODUCTO || l.disponible === false}
                                  aria-label={`Agregar otro ${l.nombre}`}>
                            <i className="fa-solid fa-plus"></i>
                          </button>
                        </div>
                        <button type="button" className="boton-texto" onClick={() => quitar(l.clave)}>Quitar</button>
                      </div>
                    </div>
                    <strong className="bolsa-item-total">{l.disponible ? soles(l.precio * l.cantidad) : '—'}</strong>
                  </li>
                ))}
              </ul>

              <div className="bolsa-datos">
                <div className="segmento bolsa-entrega" role="radiogroup" aria-label="Entrega">
                  {[['delivery', 'fa-truck', 'Delivery'], ['recojo', 'fa-store', 'Recojo']].map(([id, icono, texto]) => (
                    <button key={id} type="button" role="radio" aria-checked={entrega === id}
                            className={`segmento-opcion${entrega === id ? ' activo' : ''}`} onClick={() => setEntrega(id)}>
                      <i className={`fa-solid ${icono}`}></i> {texto}
                    </button>
                  ))}
                </div>
                <label className="bolsa-campo">
                  <span>Tu nombre</span>
                  <input id="bolsa-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} autoComplete="name"
                         aria-invalid={intento && faltaNombre} aria-describedby={intento && faltaNombre ? 'error-bolsa-nombre' : undefined}
                         placeholder="¿A nombre de quién?" />
                  {intento && faltaNombre && <ErrorCampo errores={{ 'bolsa-nombre': 'Escribe tu nombre.' }} campo="bolsa-nombre" />}
                </label>
                {entrega === 'delivery' ? (
                  <label className="bolsa-campo">
                    <span>Distrito de entrega</span>
                    <input id="bolsa-distrito" value={distrito} onChange={(e) => setDistrito(e.target.value)} maxLength={60}
                           aria-invalid={intento && faltaDistrito} aria-describedby={intento && faltaDistrito ? 'error-bolsa-distrito' : undefined}
                           placeholder="Ej.: Surco" />
                    {intento && faltaDistrito && <ErrorCampo errores={{ 'bolsa-distrito': 'Escribe el distrito de entrega.' }} campo="bolsa-distrito" />}
                  </label>
                ) : (
                  <p className="bolsa-nota"><i className="fa-solid fa-location-dot"></i> Recoge en el refugio: {sitio.horario}.</p>
                )}
                <label className="bolsa-socio">
                  <input type="checkbox" checked={socio} onChange={(e) => setSocio(e.target.checked)} />
                  <span>Soy socio del <Link to={rutaDe('club')} onClick={cerrar}>Club Huellitas</Link> ({sitio.tienda.descuentoClub}% de descuento, lo verificamos al confirmar)</span>
                </label>
              </div>
            </div>

            <footer className="bolsa-pie">
              <dl className="bolsa-resumen">
                <div><dt>Subtotal</dt><dd>{soles(t.subtotal)}</dd></div>
                {socio && <div className="descuento"><dt>Descuento Club</dt><dd>−{soles(t.descuento)}</dd></div>}
                <div>
                  <dt>{entrega === 'delivery' ? 'Delivery' : 'Recojo'}</dt>
                  <dd>{t.delivery ? soles(t.delivery) : 'Gratis'}</dd>
                </div>
                <div className="total"><dt>Total</dt><dd>{soles(t.total)}</dd></div>
              </dl>
              <a className={`boton boton-whatsapp boton-bloque${puedeEnviar ? '' : ' desactivado'}`} target="_blank" rel="noopener"
                 href={enlaceWhatsapp(mensajePedido(validos, t, { entrega, distrito: distrito.trim(), socio, nombre: nombre.trim() }))}
                 onClick={pedir} aria-disabled={!puedeEnviar}>
                <i className="fa-brands fa-whatsapp"></i> Enviar pedido por WhatsApp
              </a>
              <p className="bolsa-nota-pago">Coordinamos el pago por Yape, Plin o transferencia.</p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
