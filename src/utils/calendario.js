// Ayudas para las actividades (fechas, calendario).
// Las fechas llegan como '2027-01-16' y las horas como '10:00' (hora de Lima).

export const TIPOS_EVENTO = {
  feria: { texto: 'Feria de adopción', icono: 'fa-paw' },
  esterilizacion: { texto: 'Esterilización', icono: 'fa-stethoscope' },
  vacunacion: { texto: 'Vacunación', icono: 'fa-syringe' },
  voluntariado: { texto: 'Voluntariado', icono: 'fa-people-group' },
  charla: { texto: 'Charla o taller', icono: 'fa-person-chalkboard' },
  otro: { texto: 'Actividad', icono: 'fa-calendar-check' },
};

// Fecha de hoy en Lima como '2027-01-16' (en componentes: useState(hoyEnLima))
export const hoyEnLima = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });

// Lima no tiene horario de verano: siempre UTC-5
export const fechaHora = (fecha, hora = '00:00') => new Date(`${fecha}T${hora}:00-05:00`);

export const diaDelMes = (fecha) => fechaHora(fecha).toLocaleDateString('es-PE', { day: 'numeric', timeZone: 'America/Lima' });
export const mesCorto = (fecha) => fechaHora(fecha).toLocaleDateString('es-PE', { month: 'short', timeZone: 'America/Lima' }).replace('.', '');
export const fechaLarga = (fecha) => fechaHora(fecha).toLocaleDateString('es-PE', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Lima',
});

const formatoCal = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function inicioYFin(e) {
  const inicio = fechaHora(e.fecha, e.hora_inicio);
  // Sin hora de fin, se asume que dura 2 horas
  const fin = e.hora_fin ? fechaHora(e.fecha, e.hora_fin) : new Date(inicio.getTime() + 2 * 3_600_000);
  return [inicio, fin];
}

// Enlace "Agregar a Google Calendar"
export function enlaceGoogle(e) {
  const [inicio, fin] = inicioYFin(e);
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.titulo,
    dates: `${formatoCal(inicio)}/${formatoCal(fin)}`,
    details: `${e.descripcion}\n\nPrecio: ${e.precio}`,
    location: `${e.lugar}, ${e.distrito}`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

// Archivo .ics (Outlook, calendario de iPhone, etc.)
export function descargarIcs(e) {
  const [inicio, fin] = inicioYFin(e);
  const limpiar = (t) => t.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Huellitas//Actividades//ES', 'BEGIN:VEVENT',
    `UID:${e.id}@huellitas`, `DTSTAMP:${formatoCal(new Date())}`,
    `DTSTART:${formatoCal(inicio)}`, `DTEND:${formatoCal(fin)}`,
    `SUMMARY:${limpiar(e.titulo)}`, `DESCRIPTION:${limpiar(e.descripcion)}`, `LOCATION:${limpiar(`${e.lugar}, ${e.distrito}`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  enlace.download = `${e.titulo}.ics`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
