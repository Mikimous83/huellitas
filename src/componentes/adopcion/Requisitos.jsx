import { requisitos } from '../../data/adopcion.js';

// Lista de requisitos para adoptar (datos en data/adopcion.js).
export default function Requisitos() {
  return (
    <section className="seccion seccion-blanca seccion-requisitos">
      <div className="contenedor">
        <h2 className="seccion-titulo">Requisitos</h2>
        <p className="seccion-subtitulo">Queremos que cada adopción sea para siempre.</p>

        <ul className="requisitos">
          {requisitos.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>
    </section>
  );
}
