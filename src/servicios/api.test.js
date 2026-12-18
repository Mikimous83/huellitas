import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ErrorApi } from './api.js';

const respuesta = (estado, cuerpo, cabeceras = {}) => new Response(cuerpo === null ? null : JSON.stringify(cuerpo), {
  status: estado,
  headers: { 'Content-Type': 'application/json', ...cabeceras },
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('servicio de la API', () => {
  it('devuelve los datos cuando todo sale bien', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, [{ id: 'luna' }]));
    await expect(api.mascotas()).resolves.toEqual([{ id: 'luna' }]);
  });

  it('reintenta un GET cuando el servidor falla un momento (503)', async () => {
    vi.useFakeTimers();
    const fetch = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(respuesta(503, { error: { mensaje: 'Mantenimiento' } }))
      .mockResolvedValueOnce(respuesta(200, []));
    const pedido = api.reportes();
    await vi.advanceTimersByTimeAsync(1000);
    await expect(pedido).resolves.toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('nunca reintenta un POST (podría duplicar la solicitud)', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(503, { error: {} }));
    await expect(api.enviarSolicitud({})).rejects.toBeInstanceOf(ErrorApi);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('pasa los errores de cada campo (422) con mensajes claros', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(422, {
      error: { estado: 422, campos: { correo: 'El formato no es válido.', telefono: 'Debe ser un celular de 9 dígitos' } },
    }));
    const error = await api.suscribirse({}).catch((e) => e);
    expect(error.estado).toBe(422);
    expect(error.campos.correo).toContain('nombre@correo.com');
    expect(error.campos.telefono).toBe('Debe ser un celular de 9 dígitos');
  });

  it('en un 429 avisa cuánto esperar (cabecera Retry-After)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(429, { error: { mensaje: 'Demasiados intentos.' } }, { 'Retry-After': '240' }));
    const error = await api.login('x').catch((e) => e);
    expect(error.espera).toBe(240);
    expect(error.message).toContain('4 minutos');
  });

  it('sin internet responde con estado 0 y un mensaje entendible', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const error = await api.agendarVisita({}).catch((e) => e);
    expect(error.estado).toBe(0);
    expect(error.pasajero).toBe(true);
    expect(error.message).toContain('conexión');
  });

  it('envía el token del panel en la cabecera Authorization', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, []));
    await api.visitas('mi-token');
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer mi-token');
  });
});
