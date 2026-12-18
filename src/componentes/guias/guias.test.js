import { describe, expect, it } from 'vitest';
import { anclaDe, bloques, minutosDeLectura, subtitulos } from './guias.js';

const texto = 'Intro de la guía.\n\n## Antes de que llegue\n\n- Cama\n- Platos\n\nPárrafo final.';

describe('texto de las guías', () => {
  it('separa párrafos, subtítulos y listas', () => {
    expect(bloques(texto).map((b) => b.tipo)).toEqual(['parrafo', 'titulo', 'lista', 'parrafo']);
    expect(bloques(texto)[2].items).toEqual(['Cama', 'Platos']);
  });

  it('arma el índice con los subtítulos', () => {
    expect(subtitulos(texto)).toEqual(['Antes de que llegue']);
  });

  it('crea anclas sin tildes ni espacios', () => {
    expect(anclaDe('La regla 3-3-3')).toBe('la-regla-3-3-3');
    expect(anclaDe('Qué sí pueden comer')).toBe('que-si-pueden-comer');
  });

  it('calcula al menos un minuto de lectura', () => {
    expect(minutosDeLectura('hola')).toBe(1);
    expect(minutosDeLectura('palabra '.repeat(450))).toBe(3);
  });
});
