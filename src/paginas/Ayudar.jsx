import { useState } from 'react';
import { Link } from 'react-router';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import Aliados from '../componentes/comunes/Aliados.jsx';
import { rutaDe } from '../config/rutas.js';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import BotonCompartir from '../componentes/comunes/BotonCompartir.jsx';
import { formas, montosDonacion, logros } from '../data/ayudar.js';
import { sitio } from '../config/sitio.js';
import { enlaceWhatsapp } from '../utils/whatsapp.js';
import { lanzarConfeti } from '../utils/confeti.js';

// Página Ayudar: calculadora de donación, datos de Yape/Plin y otras formas de ayudar.
function Calculadora() {
  const [monto, setMonto] = useState(50);
  const [copiado, setCopiado] = useState('');

  // El logro más alto que alcanza el monto elegido
  const logro = [...logros].reverse().find((l) => monto >= l.desde) || logros[0];

  const copiar = async (d) => {
    try {
      await navigator.clipboard.writeText(d.dato.replace(/\s/g, ''));
      setCopiado(d.nombre);
      lanzarConfeti({ cantidad: 60 });
      setTimeout(() => setCopiado(''), 2000);
    } catch {
      window.prompt(`Número de ${d.nombre}:`, d.dato);
    }
  };

  return (
    <div className="donar">
      <div className="donar-calculadora">
        <h2>¿Qué logra tu donación?</h2>
        <p>Elige un monto y mira lo que puedes hacer por ellos.</p>

        <div className="donar-montos" role="group" aria-label="Elegir monto">
          {montosDonacion.map((m) => (
            <button key={m} type="button" className={`donar-monto${monto === m ? ' activo' : ''}`}
                    aria-pressed={monto === m} onClick={() => setMonto(m)}>
              S/ {m}
            </button>
          ))}
        </div>

        <label className="donar-deslizador">
          <span className="sr-only">Monto en soles</span>
          <input type="range" min="5" max="300" step="5" value={monto}
                 onChange={(e) => setMonto(Number(e.target.value))}
                 style={{ '--avance': `${((monto - 5) / 295) * 100}%` }} />
        </label>

        <div className="donar-logro" key={logro.texto} aria-live="polite">
          <span className="donar-logro-icono"><i className={`fa-solid ${logro.icono}`}></i></span>
          <p>Con <strong>S/ {monto}</strong> cubres <strong>{logro.texto}</strong>.</p>
        </div>
      </div>

      <div className="donar-medios">
        <h3><i className="fa-solid fa-mobile-screen-button"></i> Dona en segundos</h3>
        {sitio.donaciones.map((d) => (
          <div key={d.nombre} className={`donar-medio donar-${d.nombre.toLowerCase()}`}>
            <div>
              <small>{d.nombre}</small>
              <strong>{d.dato}</strong>
              <span>A nombre de {d.titular}</span>
            </div>
            <button type="button" onClick={() => copiar(d)} aria-label={`Copiar número de ${d.nombre}`}>
              <i className={`fa-solid ${copiado === d.nombre ? 'fa-check' : 'fa-copy'}`}></i>
              {copiado === d.nombre ? ' ¡Copiado!' : ' Copiar'}
            </button>
          </div>
        ))}
        <p className="donar-nota"><i className="fa-solid fa-heart"></i> El 100% de lo donado va a comida, vacunas y cuidados.</p>
      </div>
    </div>
  );
}

export default function Ayudar() {
  return (
    <>
      <title>Ayuda a las mascotas | Huellitas</title>
      <meta name="description" content="Dona, apadrina, sé voluntario u ofrece un hogar temporal. Hay muchas formas de ayudar a las mascotas rescatadas." />
      <Cabecera pagina="ayudar" />

      <section className="seccion">
        <div className="contenedor">
          <Link className="ayudar-club" to={rutaDe('club')}>
            <span className="club-icono"><i className="fa-solid fa-users"></i></span>
            <span>
              <strong>¿Prefieres ayudar todos los meses?</strong>
              <small>Únete al Club Huellitas desde S/ 15 al mes o apadrina a una mascota.</small>
            </span>
            <span className="boton boton-blanco">Conocer el Club <i className="fa-solid fa-arrow-right"></i></span>
          </Link>
          <Calculadora />
        </div>
      </section>

      <section className="seccion seccion-blanca">
        <div className="contenedor">
          <h2 className="seccion-titulo">Otras formas de ayudar</h2>
          <p className="seccion-subtitulo">No hace falta adoptar para cambiar una vida.</p>
          <div className="formas-ayudar">
            {formas.map((f, i) => (
              <article key={f.id} className="forma-ayudar" style={{ '--i': i }}>
                <span className="forma-icono"><i className={`fa-solid ${f.icono}`}></i></span>
                <h3>{f.titulo}</h3>
                <p>{f.texto}</p>
                {f.ruta && (
                  <Link className="boton boton-contorno" to={rutaDe(f.ruta, f.parametros)}>
                    {f.boton} <i className="fa-solid fa-arrow-right"></i>
                  </Link>
                )}
                {!f.ruta && (f.boton
                  ? (
                    <a className="boton boton-contorno" href={enlaceWhatsapp(f.whatsapp)} target="_blank" rel="noopener">
                      <i className="fa-brands fa-whatsapp"></i> {f.boton}
                    </a>
                  )
                  : <BotonCompartir titulo={sitio.nombre} texto="Mira estas mascotas que buscan un hogar en Huellitas 🐾"
                                    url={typeof window !== 'undefined' ? `${window.location.origin}/mascotas` : undefined} />)}
              </article>
            ))}
          </div>
        </div>
      </section>

      <Aliados />

      <LlamadoFinal pagina="ayudar" />
    </>
  );
}
