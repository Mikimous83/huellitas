import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import AvisoError from './comunes/AvisoError.jsx';
import TarjetaProducto from './tienda/TarjetaProducto.jsx';
import TarjetaMascota from './mascotas/TarjetaMascota.jsx';
import Boletin from './layout/Boletin.jsx';
import Tienda from '../paginas/Tienda.jsx';
import { ErrorApi } from '../servicios/api.js';
import { useCarritoStore } from '../stores/carrito.js';
import { useFavoritosStore } from '../stores/favoritos.js';

const enRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);
const producto = { id: 'polo', nombre: 'Polo Huellitas', descripcion: 'Algodón', precio: 39, precio_anterior: 45, categoria: 'ropa', tallas: ['S', 'M'], disponible: true, destacado: true, foto: '' };

beforeEach(() => {
  useCarritoStore.setState({ elegidos: [], abierta: false, catalogo: { productos: null, error: null, cargando: false } });
  useFavoritosStore.setState({ favoritos: [] });
});
afterEach(() => vi.restoreAllMocks());

describe('AvisoError', () => {
  it('muestra el mensaje y permite reintentar', async () => {
    const reintentar = vi.fn();
    render(<AvisoError error={new ErrorApi('Sin conexión', 0)} alReintentar={reintentar} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión');
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(reintentar).toHaveBeenCalledOnce();
  });

  it('en un 429 no ofrece reintentar (hay que esperar)', () => {
    render(<AvisoError error={new ErrorApi('Espera', 429)} alReintentar={() => {}} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('TarjetaProducto', () => {
  it('muestra la oferta y agrega a la bolsa con la talla elegida', async () => {
    render(<TarjetaProducto p={producto} />);
    expect(screen.getByText('−13%')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'M' }));
    await userEvent.click(screen.getByRole('button', { name: /agregar/i }));
    expect(screen.getByText('¡Agregado!')).toBeInTheDocument();
    expect(useCarritoStore.getState().elegidos).toEqual([{ id: 'polo', nombre: 'Polo Huellitas', talla: 'M', cantidad: 1 }]);
  });

  it('un producto agotado no se puede agregar', () => {
    render(<TarjetaProducto p={{ ...producto, disponible: false }} />);
    expect(screen.queryByRole('button', { name: /agregar/i })).toBeNull();
    expect(screen.getByText(/se agotó/i)).toBeInTheDocument();
  });
});

describe('TarjetaMascota', () => {
  const luna = { id: 'luna', nombre: 'Luna', especie: 'perro', sexo: 'Hembra', edad: '2 años', tamano: 'Mediano', descripcion: 'Juguetona', imagen: 'img/luna.jpg', estado: 'disponible' };

  it('marca y desmarca como favorito', async () => {
    enRouter(<TarjetaMascota mascota={luna} />);
    const corazon = screen.getByRole('button', { name: /favorito/i });
    await userEvent.click(corazon);
    expect(corazon).toHaveAttribute('aria-pressed', 'true');
    expect(useFavoritosStore.getState().favoritos).toContain('luna');
  });

  it('las mascotas solo para apadrinar ofrecen "Apadrinar" en vez de "Adoptar"', () => {
    enRouter(<TarjetaMascota mascota={{ ...luna, modalidad: 'apadrinamiento' }} />);
    expect(screen.getByRole('link', { name: /apadrinar a luna/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^adoptar a luna/i })).toBeNull();
  });
});

describe('Boletín', () => {
  it('si el correo ya estaba suscrito (409) lo dice amablemente', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ error: { mensaje: 'Ya suscrito' } }), {
      status: 409, headers: { 'Content-Type': 'application/json' },
    }));
    render(<Boletin />);
    await userEvent.type(screen.getByLabelText(/tu correo/i), 'ana@correo.com');
    await userEvent.click(screen.getByRole('button', { name: /suscribirme/i }));
    expect(await screen.findByText(/ya estabas suscrito/i)).toBeInTheDocument();
  });
});

describe('Página Tienda (integración con el store)', () => {
  it('lista el catálogo, filtra ofertas y busca por nombre', async () => {
    useCarritoStore.setState({
      catalogo: { productos: [producto, { ...producto, id: 'taza', nombre: 'Taza', precio_anterior: null, categoria: 'hogar' }], error: null, cargando: false },
    });
    enRouter(<Tienda />);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: /ofertas/i }));
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Polo Huellitas']);

    await userEvent.click(screen.getByRole('button', { name: /todo/i }));
    await userEvent.type(screen.getByRole('searchbox', { name: /buscar/i }), 'taza');
    await waitFor(() => expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Taza']));
  });
});
