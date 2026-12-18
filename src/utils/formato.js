// 1050 → "1,050" (formato de números de Perú)
export const numero = (n) => n.toLocaleString('es-PE');

// 45 → "S/ 45.00"
export const soles = (n) => `S/ ${Number(n).toFixed(2)}`;

// 'gato' → 'Gato', cualquier otra → 'Perro'
export const nombreEspecie = (especie) => (especie === 'gato' ? 'Gato' : 'Perro');

// "2 años" → 24, "6 meses" → 6, "1 año y 3 meses" → 15. Si no se entiende, null.
export function edadEnMeses(texto = '') {
  const t = texto.toLowerCase();
  const anios = Number(t.match(/(\d+(?:[.,]\d+)?)\s*a[ñn]o/)?.[1]?.replace(',', '.') ?? 0);
  const meses = Number(t.match(/(\d+)\s*mes/)?.[1] ?? 0);
  return anios || meses ? Math.round(anios * 12 + meses) : null;
}

// Senior: perros desde los 7 años, gatos desde los 10
export const esSenior = (m) => {
  const meses = edadEnMeses(m.edad);
  return meses !== null && meses >= (m.especie === 'gato' ? 120 : 84);
};

// Grupos de edad para el filtro de Mascotas
export const GRUPOS_EDAD = [
  { id: 'cachorro', texto: 'Cachorro (hasta 1 año)', cumple: (meses) => meses <= 12 },
  { id: 'joven', texto: 'Joven (1 a 3 años)', cumple: (meses) => meses > 12 && meses <= 36 },
  { id: 'adulto', texto: 'Adulto (3 a 7 años)', cumple: (meses) => meses > 36 && meses < 84 },
  { id: 'senior', texto: 'Senior (7 años o más)', cumple: (meses) => meses >= 84 },
];

// Energía 1-5 → nivel de actividad
export function nivelActividad(energia = 3) {
  if (energia <= 2) return { id: 'tranquilo', texto: 'Tranquilo' };
  if (energia >= 4) return { id: 'activo', texto: 'Muy activo' };
  return { id: 'moderado', texto: 'Moderado' };
}

// Convivencia: true / false / null (no probado)
export const textoConvive = (valor) => (valor === true ? '¡Sí!' : valor === false ? 'Mejor no' : 'No probado');

// 12 → "12 kg", 3.5 → "3,5 kg"
export const kilos = (peso) => (peso ? `${String(peso).replace('.', ',')} kg` : '');
