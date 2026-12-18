import { Link } from 'react-router';
import { useDatos } from '../../hooks/useDatos.js';
import { rutaMascota } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';
import { nombreEspecie } from '../../utils/formato.js';

// Dos cintas cruzadas en "X" debajo de las estadísticas:
//   - Cinta coral (adelante): frases de la marca, corre hacia la izquierda.
//   - Cinta oscura (atrás): fotos y nombres de las mascotas, corre hacia la
//     derecha. Cada mascota lleva a su ficha.
// Al pasar el mouse, ambas se detienen.
// Para cambiar las frases, edita esta lista.
const frases = [
  { texto: 'Adopción gratuita', icono: 'fa-heart' },
  { texto: 'Vacunados y desparasitados', icono: 'fa-syringe' },
  { texto: 'Te acompañamos siempre', icono: 'fa-handshake' },
  { texto: 'Perros y gatos rescatados', icono: 'fa-paw' },
  { texto: 'Esterilizados', icono: 'fa-stethoscope' },
  { texto: 'Adopta, no compres', icono: 'fa-house-chimney' },
];

// Cada cinta repite su contenido dos veces: al llegar a la mitad, la
// animación vuelve al inicio sin que se note el salto.
// La segunda copia se oculta a lectores de pantalla y al tabulador.
function Copia({ oculta, children }) {
  return (
    <div className="cinta-grupo" aria-hidden={oculta || undefined} inert={oculta || undefined}>
      {children}
    </div>
  );
}

export default function Cinta() {
  const { mascotas } = useDatos();
  return (
    <section className="cintas" aria-label="Huellitas en pocas palabras">
      {/* Cinta de atrás: las mascotas */}
      <div className="cinta cinta-mascotas">
        <div className="cinta-pista">
          {[false, true].map((oculta) => (
            <Copia key={String(oculta)} oculta={oculta}>
              {mascotas.map((m) => (
                <Link key={m.id} className="cinta-mascota" to={rutaMascota(m.id)}>
                  <img src={archivo(m.imagen)} alt="" loading="lazy" />
                  <span>
                    <strong>{m.nombre}</strong>
                    <small>{m.estado === 'reservado' ? 'Familia en camino' : `${nombreEspecie(m.especie)} · busca hogar`}</small>
                  </span>
                </Link>
              ))}
            </Copia>
          ))}
        </div>
      </div>

      {/* Cinta de adelante: las frases */}
      <div className="cinta cinta-frases">
        <div className="cinta-pista">
          {[false, true].map((oculta) => (
            <Copia key={String(oculta)} oculta={oculta}>
              {frases.map((f) => (
                <span key={f.texto} className="cinta-item">
                  <span className="cinta-icono"><i className={`fa-solid ${f.icono}`}></i></span>
                  {f.texto}
                  <i className="fa-solid fa-paw cinta-separador" aria-hidden="true"></i>
                </span>
              ))}
            </Copia>
          ))}
        </div>
      </div>
    </section>
  );
}
