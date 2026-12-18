import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import BotonCompartir from '../componentes/comunes/BotonCompartir.jsx';
import { preguntas, armarPerfil, compatibilidad } from '../data/test.js';
import { useDatos } from '../hooks/useDatos.js';
import { rutaDe, rutaMascota } from '../config/rutas.js';
import { archivo } from '../utils/archivo.js';
import { lanzarConfeti } from '../utils/confeti.js';

// Test "¿Qué mascota es para ti?" (página /test).
// Pantallas: 'inicio' → 'pregunta' (una por una) → 'pensando' → 'resultado'.
// Las preguntas y el cálculo están en data/test.js.
function Inicio({ muestra, alEmpezar }) {
  return (
    <div className="test-inicio">
      <div className="test-caras" aria-hidden="true">
        {muestra.map((m, i) => (
          <img key={m.id} src={archivo(m.recorte)} alt="" style={{ '--i': i }} />
        ))}
      </div>
      <span className="test-etiqueta"><i className="fa-solid fa-stopwatch"></i> 1 minuto · 6 preguntas</span>
      <h1>¿Qué mascota es <span>para ti?</span></h1>
      <p>Responde sobre tu estilo de vida y te diremos con quién tienes más química. ¡Sin respuestas incorrectas!</p>
      <button type="button" className="boton boton-primario boton-grande boton-brillo" onClick={alEmpezar}>
        Empezar el test <i className="fa-solid fa-play"></i>
      </button>
    </div>
  );
}

function Pregunta({ indice, respuesta, alResponder, alVolver }) {
  const p = preguntas[indice];
  const avance = (indice / preguntas.length) * 100;

  return (
    <div className="test-pregunta" key={p.id}>
      <div className="test-progreso">
        <button type="button" className="test-volver" onClick={alVolver} disabled={indice === 0} aria-label="Pregunta anterior">
          <i className="fa-solid fa-arrow-left"></i>
        </button>
        <div className="test-barra" role="progressbar" aria-valuenow={indice + 1} aria-valuemin={1} aria-valuemax={preguntas.length}>
          <span style={{ width: `${avance}%` }}></span>
          <i className="fa-solid fa-paw" style={{ left: `${avance}%` }}></i>
        </div>
        <small>{indice + 1}/{preguntas.length}</small>
      </div>

      <h2>{p.titulo}</h2>

      <div className={`test-opciones${p.opciones.length === 4 ? ' cuatro' : ''}`}>
        {p.opciones.map((o, i) => (
          <button key={o.texto} type="button" style={{ '--i': i }}
                  className={`test-opcion${respuesta === o ? ' elegida' : ''}`}
                  onClick={() => alResponder(o)}>
            <span className={`test-dibujo${o.foto ? ' con-foto' : ''}`} aria-hidden="true">
              {o.foto ? <img src={archivo(o.foto)} alt="" /> : <i className={`fa-solid ${o.icono}`}></i>}
            </span>
            <span>{o.texto}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Pensando() {
  return (
    <div className="test-pensando" role="status">
      <div className="test-huellas" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <i key={i} className="fa-solid fa-paw" style={{ '--i': i }}></i>)}
      </div>
      <p>Olfateando a tu compañero ideal…</p>
    </div>
  );
}

function Resultado({ ranking, alRepetir }) {
  const [primero, ...otros] = ranking;
  const m = primero.m;

  return (
    <div className="test-resultado">
      <span className="test-etiqueta"><i className="fa-solid fa-trophy"></i> ¡Tenemos un match!</span>

      <div className="test-match">
        <div className="test-match-foto">
          <img src={archivo(m.recorte || m.imagen)} alt={m.nombre} />
          <span className="test-porcentaje"><strong>{primero.puntos}%</strong> compatible</span>
        </div>

        <div className="test-match-info">
          <h1>Tu compañero ideal es <span>{m.nombre}</span></h1>
          <p>{m.descripcion}</p>
          {primero.motivos.length > 0 && (
            <ul className="test-motivos">
              {primero.motivos.map((t) => <li key={t}><i className="fa-solid fa-circle-check"></i> {t}</li>)}
            </ul>
          )}
          <div className="test-acciones">
            <Link className="boton boton-primario boton-grande boton-brillo" to={rutaMascota(m.id)}>
              Conocer a {m.nombre} <i className="fa-solid fa-paw"></i>
            </Link>
            <BotonCompartir titulo="Mi mascota ideal"
                            texto={`¡Hice el test de Huellitas y mi compañero ideal es ${m.nombre} (${primero.puntos}% compatible)! 🐾 Haz el tuyo:`}
                            url={typeof window !== 'undefined' ? `${window.location.origin}${rutaDe('test')}` : undefined} />
          </div>
        </div>
      </div>

      <h2 className="test-otros-titulo">También hacen buena pareja contigo</h2>
      <div className="test-otros">
        {otros.slice(0, 3).map(({ m: x, puntos }) => (
          <Link key={x.id} className="test-otro" to={rutaMascota(x.id)}>
            <img src={archivo(x.imagen)} alt="" />
            <div>
              <strong>{x.nombre}</strong>
              <small>{puntos}% compatible</small>
            </div>
            <span className="test-mini-barra"><span style={{ width: `${puntos}%` }}></span></span>
          </Link>
        ))}
      </div>

      <button type="button" className="boton-limpiar test-repetir" onClick={alRepetir}>
        <i className="fa-solid fa-rotate-right"></i> Repetir el test
      </button>
    </div>
  );
}

export default function TestCompatibilidad() {
  const { mascotas } = useDatos();
  const disponibles = mascotas.filter((m) => m.estado !== 'reservado' && m.modalidad !== 'apadrinamiento');
  const muestra = disponibles.filter((m) => m.recorte).slice(0, 5);
  const [pantalla, setPantalla] = useState('inicio');
  const [indice, setIndice] = useState(0);
  const [respuestas, setRespuestas] = useState([]);

  // Cada pantalla nueva empieza arriba (si no, la tarjeta puede quedar cortada)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pantalla, indice]);

  // "Pensando": una pequeña pausa con animación antes del resultado
  useEffect(() => {
    if (pantalla !== 'pensando') return undefined;
    const t = setTimeout(() => {
      setPantalla('resultado');
      lanzarConfeti({ y: 0.3 });
    }, 1600);
    return () => clearTimeout(t);
  }, [pantalla]);

  const responder = (opcion) => {
    const nuevas = [...respuestas];
    nuevas[indice] = opcion;
    setRespuestas(nuevas);
    // Pequeña espera para que se vea la opción elegida
    setTimeout(() => {
      if (indice + 1 < preguntas.length) setIndice(indice + 1);
      else setPantalla('pensando');
    }, 280);
  };

  const repetir = () => {
    setRespuestas([]);
    setIndice(0);
    setPantalla('inicio');
  };

  const perfil = armarPerfil(respuestas);
  const ranking = disponibles
    .map((m) => ({ m, ...compatibilidad(m, perfil) }))
    .sort((a, b) => b.puntos - a.puntos);

  return (
    <>
      <title>Test: ¿qué mascota es para ti? | Huellitas</title>
      <meta name="description" content="Responde 6 preguntas divertidas y descubre qué perro o gato en adopción es tu compañero ideal." />
      <section className="test">
        <div className="test-fondo" aria-hidden="true">
          <i className="fa-solid fa-paw"></i><i className="fa-solid fa-heart"></i><i className="fa-solid fa-bone"></i>
          <i className="fa-solid fa-fish"></i><i className="fa-solid fa-paw"></i><i className="fa-solid fa-star"></i>
        </div>
        <div className="contenedor test-caja">
          {pantalla === 'inicio' && <Inicio muestra={muestra} alEmpezar={() => setPantalla('pregunta')} />}
          {pantalla === 'pregunta' && (
            <Pregunta indice={indice} respuesta={respuestas[indice]} alResponder={responder}
                      alVolver={() => setIndice(Math.max(0, indice - 1))} />
          )}
          {pantalla === 'pensando' && <Pensando />}
          {pantalla === 'resultado' && ranking.length > 0 && <Resultado ranking={ranking} alRepetir={repetir} />}
        </div>
      </section>
    </>
  );
}
