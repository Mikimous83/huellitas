import { useCallback, useEffect, useMemo, useState } from 'react';
import { ContextoCarrito, MAX_POR_PRODUCTO } from './contextoCarrito.js';
import { useCarga } from './useCarga.js';
import { api } from '../servicios/api.js';

// Bolsa de la tienda solidaria, compartida por toda la web (menú, Tienda, Inicio).
// También trae el catálogo una sola vez para todos.
//
// En el navegador solo se guarda qué se eligió ({ id, talla, cantidad }); el precio
// y si sigue disponible se leen siempre del catálogo, así nunca se cobra un precio viejo.
const CLAVE = 'huellitas-bolsa';

function leer() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(guardado) ? guardado.filter((l) => l?.id && l.cantidad > 0) : [];
  } catch {
    return [];
  }
}

const claveDe = (id, talla) => `${id}|${talla}`;

export default function ProveedorCarrito({ children }) {
  const [elegidos, setElegidos] = useState(leer);
  const [abierta, setAbierta] = useState(false);
  const { datos: productos, error, cargando, recargar } = useCarga(api.productos.listar);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(elegidos));
    } catch {
      // sin almacenamiento: la bolsa dura hasta recargar
    }
  }, [elegidos]);

  const agregar = useCallback((producto, talla = '', cantidad = 1) => {
    setElegidos((lista) => {
      const existe = lista.find((l) => l.id === producto.id && l.talla === talla);
      if (existe) {
        return lista.map((l) => (l === existe ? { ...l, cantidad: Math.min(MAX_POR_PRODUCTO, l.cantidad + cantidad) } : l));
      }
      return [...lista, { id: producto.id, nombre: producto.nombre, talla, cantidad: Math.min(MAX_POR_PRODUCTO, cantidad) }];
    });
  }, []);

  const cambiar = useCallback((clave, cantidad) => {
    setElegidos((lista) => (cantidad < 1
      ? lista.filter((l) => claveDe(l.id, l.talla) !== clave)
      : lista.map((l) => (claveDe(l.id, l.talla) === clave ? { ...l, cantidad: Math.min(MAX_POR_PRODUCTO, cantidad) } : l))));
  }, []);

  const vaciar = useCallback(() => setElegidos([]), []);

  const valor = useMemo(() => {
    const items = elegidos.map((l) => {
      const p = productos?.find((x) => x.id === l.id);
      const disponible = Boolean(p?.disponible && (p.tallas.length === 0 || p.tallas.includes(l.talla)));
      return {
        ...l,
        clave: claveDe(l.id, l.talla),
        nombre: p?.nombre ?? l.nombre,
        precio: p?.precio ?? 0,
        foto: p?.foto ?? '',
        categoria: p?.categoria ?? 'otros',
        // null = aún no se sabe (el catálogo está cargando o no se pudo traer)
        disponible: productos ? disponible : null,
      };
    });
    const validos = items.filter((l) => l.disponible);
    return {
      items,
      unidades: elegidos.reduce((n, l) => n + l.cantidad, 0),
      subtotal: validos.reduce((s, l) => s + l.precio * l.cantidad, 0),
      hayNoDisponibles: items.some((l) => l.disponible === false),
      agregar,
      cambiar,
      quitar: (clave) => cambiar(clave, 0),
      quitarNoDisponibles: () => setElegidos((lista) => lista.filter((l) => validos.some((v) => v.id === l.id && v.talla === l.talla))),
      vaciar,
      catalogo: { productos, error, cargando, recargar },
      abierta,
      abrir: () => setAbierta(true),
      cerrar: () => setAbierta(false),
    };
  }, [elegidos, productos, error, cargando, recargar, abierta, agregar, cambiar, vaciar]);

  return <ContextoCarrito.Provider value={valor}>{children}</ContextoCarrito.Provider>;
}
