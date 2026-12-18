import { beforeEach, describe, expect, it } from 'vitest';
import { armarBolsa, MAX_POR_PRODUCTO, useCarritoStore } from './carrito.js';
import { useFavoritosStore } from './favoritos.js';
import { claveEvento, textoEvento, useTiempoRealStore } from './tiempoReal.js';

const polo = { id: 'polo', nombre: 'Polo', precio: 39, disponible: true, tallas: ['S', 'M'], foto: '', categoria: 'ropa' };
const taza = { id: 'taza', nombre: 'Taza', precio: 24, disponible: false, tallas: [], foto: '', categoria: 'hogar' };

describe('bolsa (Zustand)', () => {
  beforeEach(() => useCarritoStore.setState({ elegidos: [] }));

  it('junta el mismo producto y talla en una sola línea', () => {
    const { agregar } = useCarritoStore.getState();
    agregar(polo, 'M', 1);
    agregar(polo, 'M', 2);
    agregar(polo, 'S', 1);
    const { elegidos } = useCarritoStore.getState();
    expect(elegidos).toHaveLength(2);
    expect(elegidos[0].cantidad).toBe(3);
  });

  it(`no deja pasar de ${MAX_POR_PRODUCTO} unidades`, () => {
    useCarritoStore.getState().agregar(polo, 'M', 50);
    expect(useCarritoStore.getState().elegidos[0].cantidad).toBe(MAX_POR_PRODUCTO);
  });

  it('cambiar a 0 quita la línea', () => {
    const s = useCarritoStore.getState();
    s.agregar(polo, 'M', 1);
    s.cambiar('polo|M', 0);
    expect(useCarritoStore.getState().elegidos).toEqual([]);
  });

  it('usa el precio del catálogo y excluye lo agotado del subtotal', () => {
    const elegidos = [{ id: 'polo', nombre: 'Polo viejo', talla: 'M', cantidad: 2 }, { id: 'taza', nombre: 'Taza', talla: '', cantidad: 1 }];
    const bolsa = armarBolsa(elegidos, [polo, taza]);
    expect(bolsa.subtotal).toBe(78);
    expect(bolsa.unidades).toBe(3);
    expect(bolsa.hayNoDisponibles).toBe(true);
    expect(bolsa.items[0].nombre).toBe('Polo');
  });

  it('mientras no llega el catálogo la disponibilidad es desconocida', () => {
    expect(armarBolsa([{ id: 'polo', nombre: 'Polo', talla: 'M', cantidad: 1 }], null).items[0].disponible).toBeNull();
  });
});

describe('favoritos (Zustand)', () => {
  it('alterna un favorito', () => {
    useFavoritosStore.setState({ favoritos: [] });
    useFavoritosStore.getState().alternar('luna');
    expect(useFavoritosStore.getState().favoritos).toEqual(['luna']);
    useFavoritosStore.getState().alternar('luna');
    expect(useFavoritosStore.getState().favoritos).toEqual([]);
  });
});

describe('tiempo real', () => {
  beforeEach(() => useTiempoRealStore.setState({ eventos: [], personas: 0, versionMascotas: 0, propios: [] }));

  it('actualiza las personas conectadas y la versión de mascotas', () => {
    const { recibir } = useTiempoRealStore.getState();
    recibir({ tipo: 'conectados', total: 4 });
    recibir({ tipo: 'mascotas' });
    expect(useTiempoRealStore.getState()).toMatchObject({ personas: 4, versionMascotas: 1 });
  });

  it('guarda los eventos nuevos primero', () => {
    const { recibir } = useTiempoRealStore.getState();
    recibir({ tipo: 'solicitud', mascota: 'luna', mascota_nombre: 'Luna' });
    recibir({ tipo: 'visita', mascota: 'toby', mascota_nombre: 'Toby', fecha: '2027-01-04', hora: '10:00' });
    const [ultimo] = useTiempoRealStore.getState().eventos;
    expect(ultimo.mascota).toBe('toby');
    expect(ultimo.hora).toBe('10:00');
  });

  it('no anuncia a la persona su propia visita', () => {
    const evento = { tipo: 'visita', mascota: 'toby', fecha: '2027-01-04', hora: '10:00' };
    useTiempoRealStore.getState().marcarPropio(claveEvento(evento));
    useTiempoRealStore.getState().recibir(evento);
    expect(useTiempoRealStore.getState().eventos).toEqual([]);
  });

  it('describe cada evento sin datos personales', () => {
    expect(textoEvento({ tipo: 'adopcion', mascota_nombre: 'Luna' }).texto).toBe('¡Luna encontró un hogar!');
    expect(textoEvento({ tipo: 'desconocido' })).toBeNull();
  });
});
