import { pasos } from '../../data/adopcion.js';

// Los 4 pasos para adoptar (datos en data/adopcion.js).
// Los números 1, 2, 3, 4 los pone el CSS solo (counter).
export default function Pasos() {
  return (
    <section className="seccion seccion-pasos">
      <div className="contenedor">
        <div className="pasos">
          {pasos.map((p) => (
            <div className="paso" key={p.titulo}>
              <div className="paso-icono"><i className={`fa-solid ${p.icono}`}></i></div>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
