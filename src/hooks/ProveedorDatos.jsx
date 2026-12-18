import { useCallback, useEffect, useState } from 'react';
import { ContextoDatos } from './contextoDatos.js';
import { api } from '../servicios/api.js';
import { useTiempoRealStore } from '../stores/tiempoReal.js';
import { mascotas as mascotasLocales } from '../data/mascotas.js';
import { testimonios as testimoniosLocales } from '../data/testimonios.js';

// Trae las mascotas y las historias de la API y las comparte con toda la web.
// Mientras llegan (o si la API está apagada) se usan las de src/data/,
// así la página nunca se queda vacía.
//   origen: 'local' → datos del proyecto | 'api' → datos de la API
const inicial = {
  mascotas: mascotasLocales.filter((m) => m.estado !== 'adoptado'),
  testimonios: testimoniosLocales,
  cifras: null,
  origen: 'local',
  cargando: true,
};

// Devuelve cómo deben quedar los datos según lo que responda la API
async function traer() {
  try {
    // Las cifras en vivo son un extra: si fallan, se usan solo las históricas
    const [mascotas, testimonios, cifras] = await Promise.all([
      api.mascotas(), api.testimonios(), api.estadisticas().catch(() => null),
    ]);
    return () => ({ mascotas, testimonios, cifras, origen: 'api', cargando: false });
  } catch (error) {
    console.warn(`Usando los datos locales: ${error.message}`);
    return (d) => ({ ...d, cargando: false });
  }
}

export default function ProveedorDatos({ children }) {
  const [datos, setDatos] = useState(inicial);
  // Sube cuando la API avisa por WebSocket que cambiaron las mascotas
  const version = useTiempoRealStore((s) => s.versionMascotas);

  useEffect(() => {
    let vigente = true;            // si el componente se desmonta antes, no se actualiza
    traer().then((nuevos) => vigente && setDatos(nuevos));
    return () => { vigente = false; };
  }, [version]);

  // Para el panel: después de editar algo, la web muestra los cambios al instante
  const recargar = useCallback(async () => setDatos(await traer()), []);

  const buscarMascota = (id) => datos.mascotas.find((m) => m.id === id);

  return (
    <ContextoDatos.Provider value={{ ...datos, buscarMascota, recargar }}>
      {children}
    </ContextoDatos.Provider>
  );
}
