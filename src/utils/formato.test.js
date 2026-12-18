import { describe, expect, it } from 'vitest';
import { edadEnMeses, esSenior, kilos, nivelActividad, soles, textoConvive } from './formato.js';

describe('formato', () => {
  it('muestra soles con dos decimales', () => {
    expect(soles(45)).toBe('S/ 45.00');
    expect(soles(101.8)).toBe('S/ 101.80');
  });

  it('entiende edades escritas a mano', () => {
    expect(edadEnMeses('2 años')).toBe(24);
    expect(edadEnMeses('6 meses')).toBe(6);
    expect(edadEnMeses('1 año y 3 meses')).toBe(15);
    expect(edadEnMeses('cachorro')).toBeNull();
  });

  it('marca como senior según la especie', () => {
    expect(esSenior({ especie: 'perro', edad: '7 años' })).toBe(true);
    expect(esSenior({ especie: 'gato', edad: '8 años' })).toBe(false);
    expect(esSenior({ especie: 'gato', edad: '11 años' })).toBe(true);
  });

  it('traduce la energía a un nivel de actividad', () => {
    expect(nivelActividad(1).id).toBe('tranquilo');
    expect(nivelActividad(3).id).toBe('moderado');
    expect(nivelActividad(5).id).toBe('activo');
  });

  it('distingue sí, no y "no probado" en la convivencia', () => {
    expect(textoConvive(true)).toBe('¡Sí!');
    expect(textoConvive(false)).toBe('Mejor no');
    expect(textoConvive(null)).toBe('No probado');
  });

  it('escribe el peso con coma decimal', () => {
    expect(kilos(3.5)).toBe('3,5 kg');
    expect(kilos(null)).toBe('');
  });
});
