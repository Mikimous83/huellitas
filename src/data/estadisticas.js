// Cifras de Huellitas: UNA sola fuente para toda la web.
// Los contadores de Inicio y los gráficos de "Casos de éxito" leen de aquí,
// así siempre dicen lo mismo. (Son datos de ejemplo para el proyecto.)
//
// Todo está relacionado:
//   - la suma de "adopcionesPorAnio" = totales.adopciones
//   - perros + gatos de "adopcionesPorEspecie" = totales.adopciones
//   - los años del gráfico = totales.anios
//   - adopciones < rescates (no se puede adoptar más de lo que se rescata)

const adopcionesPorAnio = [
  { anio: 2016, cantidad: 28 },
  { anio: 2017, cantidad: 41 },
  { anio: 2018, cantidad: 55 },
  { anio: 2019, cantidad: 72 },
  { anio: 2020, cantidad: 64 },   // pandemia: menos ferias de adopción
  { anio: 2021, cantidad: 98 },
  { anio: 2022, cantidad: 126 },
  { anio: 2023, cantidad: 158 },
  { anio: 2024, cantidad: 189 },
  { anio: 2025, cantidad: 219 },
];

const adopcionesPorEspecie = [
  { especie: 'perro', nombre: 'Perros', cantidad: 630, icono: 'fa-dog', color: 'var(--color-primario)' },
  { especie: 'gato',  nombre: 'Gatos',  cantidad: 420, icono: 'fa-cat', color: 'var(--color-acento)' },
];

const sumar = (lista) => lista.reduce((total, item) => total + item.cantidad, 0);

const adopciones = sumar(adopcionesPorAnio);       // 1,050
const rescates = 1240;

export const estadisticas = {
  totales: {
    adopciones,
    rescates,
    voluntarios: 24,
    anios: adopcionesPorAnio.length,                // 10
    // Calculados (no se escriben a mano):
    esperando: rescates - adopciones,                                // 190
    porcentajeAdoptados: Math.round((adopciones / rescates) * 100),  // 85
  },
  adopcionesPorAnio,
  adopcionesPorEspecie,
};

// Aviso en consola si algún dato deja de cuadrar (ayuda al editar las cifras)
if (sumar(adopcionesPorEspecie) !== estadisticas.totales.adopciones) {
  console.warn('estadisticas.js: perros + gatos no suman el total de adopciones');
}
