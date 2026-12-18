// Mensaje debajo de un campo cuando la API lo rechazó (422).
//   <input aria-invalid={Boolean(errores.telefono)} aria-describedby="error-telefono" ... />
//   <ErrorCampo errores={errores} campo="telefono" />
export default function ErrorCampo({ errores, campo }) {
  const mensaje = errores?.[campo];
  if (!mensaje) return null;
  return (
    <small className="campo-error" id={`error-${campo}`}>
      <i className="fa-solid fa-circle-exclamation"></i> {mensaje}
    </small>
  );
}
