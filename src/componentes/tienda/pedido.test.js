import { describe, expect, it } from 'vitest';
import { mensajePedido, totales } from './pedido.js';

describe('totales del pedido', () => {
  it('cobra delivery si no llega al mínimo', () => {
    const t = totales(100, { entrega: 'delivery', socio: false });
    expect(t.delivery).toBe(10);
    expect(t.total).toBe(110);
    expect(t.faltaParaGratis).toBe(20);
  });

  it('el delivery es gratis desde S/ 120', () => {
    const t = totales(120, { entrega: 'delivery', socio: false });
    expect(t.delivery).toBe(0);
    expect(t.avance).toBe(100);
  });

  it('el recojo nunca cobra delivery', () => {
    expect(totales(20, { entrega: 'recojo', socio: false }).delivery).toBe(0);
  });

  it('aplica el 10% del Club redondeando a céntimos', () => {
    const t = totales(102, { entrega: 'delivery', socio: true });
    expect(t.descuento).toBe(10.2);
    expect(t.total).toBe(101.8);
  });
});

describe('mensaje de WhatsApp', () => {
  it('incluye cada producto, la talla, la entrega y el total', () => {
    const items = [{ cantidad: 2, nombre: 'Polo', talla: 'M', precio: 39 }];
    const t = totales(78, { entrega: 'delivery', socio: false });
    const texto = mensajePedido(items, t, { entrega: 'delivery', distrito: 'Surco', socio: false, nombre: 'Carla' });
    expect(texto).toContain('Soy Carla');
    expect(texto).toContain('2 × Polo (talla M): S/ 78.00');
    expect(texto).toContain('Delivery a Surco: S/ 10.00');
    expect(texto).toContain('*Total: S/ 88.00*');
  });
});
