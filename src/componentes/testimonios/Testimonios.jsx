import { useRef, useState } from 'react';
import { useDatos } from '../../hooks/useDatos.js';
import { useAlAparecer } from '../../hooks/useAlAparecer.js';
import { archivo } from '../../utils/archivo.js';

// Tarjetas de casos de éxito que GIRAN:
//   frente  → foto de la mascota, su nombre y estrellas
//   reverso → la historia contada por la familia
// Giran al presionar "Conoce su historia" y vuelven con "Volver".
//   <Testimonios />            → todas
//   <Testimonios limite={3} /> → solo 3

// "María González" → "MG"
const iniciales = (nombre) => nombre.split(' ').map((p) => p[0]).join('').slice(0, 2);

// 5 estrellas: llenas las que tiene, vacías las que faltan.
// Cada una lleva su número (--s) para encenderse una tras otra.
function Estrellas({ cantidad = 5 }) {
  return (
    <div className="estrellas">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={`${i < cantidad ? 'fa-solid' : 'fa-regular'} fa-star`} style={{ '--s': i }}></i>
      ))}
    </div>
  );
}

function Testimonio({ t, i }) {
  // Al entrar en pantalla recibe "visible": el CSS la hace subir y enciende las estrellas
  const [ref, visible] = useAlAparecer({ threshold: 0.2 });
  const [girada, setGirada] = useState(false);
  const [fotoRota, setFotoRota] = useState(!t.foto);
  const girar = useRef(null);
  const volver = useRef(null);

  // Mueve el foco al botón de la otra cara (para quien usa teclado)
  const voltear = (aReverso) => {
    setGirada(aReverso);
    (aReverso ? volver : girar).current?.focus();
  };

  const clases = ['testimonio', visible && 'visible', girada && 'girada'].filter(Boolean).join(' ');

  return (
    <article ref={ref} className={clases} style={{ '--i': i }} aria-label={`Historia de ${t.mascota}`}>
      <div className="testimonio-interior">

        {/* Frente */}
        <div className="testimonio-cara testimonio-frente">
          {fotoRota
            ? <div className="testimonio-dibujo"></div>
            : <img src={archivo(t.foto)} alt={`${t.mascota}, ${t.especie} adoptado`} onError={() => setFotoRota(true)} />}
          <div className="testimonio-frente-info">
            <Estrellas cantidad={t.estrellas} />
            <h3>{t.mascota}</h3>
            <small>Adoptado por {t.persona}</small>
          </div>
          <button type="button" className="testimonio-girar" ref={girar} onClick={() => voltear(true)}>
            <i className="fa-solid fa-rotate"></i> Conoce su historia
          </button>
        </div>

        {/* Reverso */}
        <div className="testimonio-cara testimonio-reverso">
          <button type="button" className="testimonio-volver" ref={volver} onClick={() => voltear(false)}>
            <i className="fa-solid fa-rotate-left"></i> Volver
          </button>
          <Estrellas cantidad={t.estrellas} />
          <p className="testimonio-texto">{t.texto}</p>
          <div className="testimonio-autor">
            <span className="avatar">{iniciales(t.persona)}</span>
            <div>
              <strong>{t.persona}</strong>
              <small>Adoptó a {t.mascota}</small>
            </div>
          </div>
        </div>

      </div>
    </article>
  );
}

export default function Testimonios({ limite }) {
  const { testimonios } = useDatos();
  const lista = testimonios.slice(0, limite ?? testimonios.length);
  return (
    <div className="testimonios">
      {lista.map((t, i) => <Testimonio key={t.id ?? t.mascota} t={t} i={i} />)}
    </div>
  );
}
