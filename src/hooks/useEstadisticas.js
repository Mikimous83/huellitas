import { useDatos } from './useDatos.js';
import { estadisticas as historicas } from '../data/estadisticas.js';

// Cifras de la web = las históricas (data/estadisticas.js) + lo que pasa en vivo:
//  - cada mascota marcada como adoptada en el panel suma a su año y especie
//  - "buscan hogar hoy" es la cantidad real de mascotas publicadas
export function combinar(base, vivo, publicadas) {
  const porAnio = new Map(base.adopcionesPorAnio.map((a) => [a.anio, a.cantidad]));
  const porEspecie = { ...vivo?.adopciones_por_especie };
  let nuevas = 0;
  for (const [anio, n] of Object.entries(vivo?.adopciones_por_anio ?? {})) {
    porAnio.set(Number(anio), (porAnio.get(Number(anio)) ?? 0) + n);
    nuevas += n;
  }

  const adopciones = base.totales.adopciones + nuevas;
  const rescates = base.totales.rescates + nuevas;
  return {
    totales: {
      ...base.totales,
      adopciones,
      rescates,
      esperando: rescates - adopciones,
      porcentajeAdoptados: Math.round((adopciones / rescates) * 100),
      buscanHogar: publicadas,
    },
    adopcionesPorAnio: [...porAnio].sort(([a], [b]) => a - b).map(([anio, cantidad]) => ({ anio, cantidad })),
    adopcionesPorEspecie: base.adopcionesPorEspecie.map((e) => ({ ...e, cantidad: e.cantidad + (porEspecie[e.especie] ?? 0) })),
    enVivo: Boolean(vivo),
  };
}

export function useEstadisticas() {
  const { cifras, mascotas } = useDatos();
  return combinar(historicas, cifras, mascotas.length);
}
