import { useEffect, useMemo } from 'react';

// Dirección temporal para mostrar una foto elegida antes de subirla.
// Se libera al cambiar de foto o cerrar el formulario.
export function useVistaPrevia(archivo) {
  const url = useMemo(() => (archivo ? URL.createObjectURL(archivo) : ''), [archivo]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url;
}
