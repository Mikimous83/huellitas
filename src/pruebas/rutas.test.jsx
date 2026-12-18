import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { mascotas } from '../data/mascotas.js';

// Prueba de integración: cada ruta de la web se dibuja completa (menú, página, pie)
// con la API simulada. Si una página se rompe, aparecería "¡Ups! Algo se rompió".
const guia = {
  id: 'primera-semana', titulo: 'La primera semana', resumen: 'Qué preparar antes de que llegue',
  categoria: 'primeros-dias', contenido: '## Antes\n\n- Cama\n- Platos', autor: 'Equipo', fecha: '2026-11-20', destacado: true, foto: '',
};
const lugar = { id: 'vet', nombre: 'Vet Patitas', tipo: 'veterinaria', distrito: 'Miraflores', direccion: 'Calle 1', telefono: '', horario: '', descripcion: '', beneficio: '10%', enlace: '', foto: '' };
const producto = { id: 'polo', nombre: 'Polo', descripcion: '', precio: 39, precio_anterior: 45, categoria: 'ropa', tallas: ['M'], disponible: true, destacado: true, foto: '' };

function respuestaPara(url) {
  if (url.includes('/api/visitas/horarios')) return [{ fecha: '2027-01-04', horas: [{ hora: '10:00', libre: true }] }];
  if (url.includes('/api/mascotas')) return mascotas;
  if (url.includes('/api/productos')) return [producto];
  if (url.includes('/api/guias')) return [guia];
  if (url.includes('/api/lugares')) return [lugar];
  if (url.includes('/api/estadisticas')) return { esperando: 8, adopciones_por_anio: { 2026: 1 }, adopciones_por_especie: { perro: 1 } };
  return [];
}

beforeEach(() => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => new Response(JSON.stringify(respuestaPara(String(url))), {
    status: 200, headers: { 'Content-Type': 'application/json' },
  }));
  // Sin servidor de WebSocket en las pruebas
  globalThis.WebSocket = class { close() {} send() {} };
});

const rutas = [
  ['/', /encuentra a tu/i],
  ['/mascotas', /mascotas disponibles/i],
  ['/mascotas/luna', /^luna$/i],
  ['/como-adoptar', /adoptar/i],
  ['/casos-exito', /impacto/i],
  ['/club', /club huellitas/i],
  ['/perdidos', /perdidos y encontrados/i],
  ['/actividades', /actividades/i],
  ['/tienda', /tienda solidaria/i],
  ['/publicar-rescate', /publica un rescate/i],
  ['/guias', /guías huellitas/i],
  ['/guias/primera-semana', /la primera semana/i],
  ['/directorio', /directorio pet friendly/i],
  ['/ayudar', /ayud/i],
  ['/faq', /preguntas/i],
  ['/contacto', /formulario de adopción/i],
  ['/test', /para ti/i],
  ['/no-existe', /404|no encontramos|perdi/i],
];

describe('todas las rutas se dibujan sin errores', () => {
  it.each(rutas)('%s', async (ruta, titulo) => {
    render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
    const encabezados = await screen.findAllByRole('heading', { name: titulo }, { timeout: 4000 });
    expect(encabezados.length).toBeGreaterThan(0);
    expect(screen.queryByText(/algo se rompió/i)).toBeNull();
  });
});
