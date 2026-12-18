// Logo de Huellitas: una huella blanca con un corazón, sobre un círculo coral.
// Se usa en el menú, el pie de página y el asistente.
export default function Logo() {
  return (
    <svg className="logo" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#ff7a59" />
      <g fill="#ffffff">
        <ellipse cx="20" cy="26" rx="7.5" ry="6.5" />
        <circle cx="11.5" cy="17" r="3.2" />
        <circle cx="16.5" cy="11.5" r="3.2" />
        <circle cx="23.5" cy="11.5" r="3.2" />
        <circle cx="28.5" cy="17" r="3.2" />
      </g>
      <path fill="#ff7a59" d="M20 30.2 L16.7 26.8 A2.3 2.3 0 0 1 20 23.6 A2.3 2.3 0 0 1 23.3 26.8 Z" />
    </svg>
  );
}
