import { preguntas } from '../../data/adopcion.js';

// Preguntas frecuentes en acordeón (datos en data/adopcion.js).
// <details> se abre y se cierra solo, sin JavaScript. La primera empieza abierta.
export default function Preguntas() {
  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="faq">
          {preguntas.map((p, i) => (
            <details key={p.pregunta} open={i === 0}>
              <summary>{p.pregunta}</summary>
              <p>{p.respuesta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
