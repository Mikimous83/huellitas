import { useCallback, useEffect, useState } from 'react';

// Pide algo a la API y devuelve en qué va el pedido.
//   const { datos, error, cargando, recargar } = useCarga(api.eventos.listar);
// "pedir" debe ser una función estable (las de servicios/api.js lo son).
export function useCarga(pedir) {
  const [estado, setEstado] = useState({ datos: null, error: null, cargando: true });

  useEffect(() => {
    let vigente = true;
    pedir()
      .then((datos) => vigente && setEstado({ datos, error: null, cargando: false }))
      .catch((error) => vigente && setEstado({ datos: null, error, cargando: false }));
    return () => { vigente = false; };
  }, [pedir]);

  const recargar = useCallback(async () => {
    setEstado((e) => ({ ...e, error: null, cargando: true }));
    try {
      setEstado({ datos: await pedir(), error: null, cargando: false });
    } catch (error) {
      setEstado((e) => ({ ...e, error, cargando: false }));
    }
  }, [pedir]);

  return { ...estado, recargar };
}
