import { sitio } from '../../config/sitio.js';
import { soles } from '../../utils/formato.js';

const { deliveryGratisDesde, costoDelivery, descuentoClub } = sitio.tienda;
const centimos = (n) => Math.round(n * 100) / 100;

// Totales del pedido. El mínimo para delivery gratis se mide sobre el subtotal.
export function totales(subtotal, { entrega, socio }) {
  const descuento = socio ? centimos(subtotal * descuentoClub / 100) : 0;
  const delivery = entrega === 'delivery' && subtotal > 0 && subtotal < deliveryGratisDesde ? costoDelivery : 0;
  return {
    subtotal,
    descuento,
    delivery,
    total: centimos(subtotal - descuento + delivery),
    faltaParaGratis: Math.max(0, centimos(deliveryGratisDesde - subtotal)),
    avance: Math.min(100, Math.round((subtotal / deliveryGratisDesde) * 100)),
  };
}

export function mensajePedido(items, t, { entrega, distrito, socio, nombre }) {
  const lineas = items.map((l) => `• ${l.cantidad} × ${l.nombre}${l.talla ? ` (talla ${l.talla})` : ''}: ${soles(l.precio * l.cantidad)}`);
  const entregaTexto = entrega === 'delivery'
    ? `Delivery a ${distrito}: ${t.delivery ? soles(t.delivery) : '¡gratis!'}`
    : 'Recojo en el refugio (sin costo)';
  return [
    `¡Hola! Soy ${nombre} y quiero hacer este pedido de la tienda solidaria:`,
    '',
    ...lineas,
    '',
    `Subtotal: ${soles(t.subtotal)}`,
    ...(socio ? [`Descuento socio del Club (${descuentoClub}%): −${soles(t.descuento)} (pueden verificar mi inscripción)`] : []),
    entregaTexto,
    `*Total: ${soles(t.total)}*`,
    '',
    '¿Cómo coordino el pago?',
  ].join('\n');
}
