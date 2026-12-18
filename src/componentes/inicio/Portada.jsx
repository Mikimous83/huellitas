import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useDatos } from '../../hooks/useDatos.js';
import { useEstadisticas } from '../../hooks/useEstadisticas.js';
import { rutaDe } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';
import { nombreEspecie } from '../../utils/formato.js';

// Portada del Inicio: texto a la izquierda y, a la derecha, la escena donde
// las mascotas DISPONIBLES (con recorte) salen de una mancha de color.
//
// Ciclo de cada cambio (cada 5.5 s o al tocar un puntito):
//   1. "cambiando" → la mascota se achica y se hunde (la mancha queda quieta)
//   2. se espera a que la foto nueva esté lista
//   3. la nueva mascota aparece y sale de la mancha
const INTERVALO = 5500;
const DURACION_HUNDIRSE = 600;     // = duración de "hundirse" en hero.css

// Descarga la foto y espera a que el navegador pueda dibujarla
function prepararFoto(ruta) {
  const imagen = new Image();
  imagen.src = archivo(ruta);
  // decode() falta en navegadores viejos (y en jsdom): ahí basta con haber pedido la foto
  if (typeof imagen.decode !== 'function') return Promise.resolve();
  return imagen.decode().catch(() => {});
}

export default function Portada() {
  const { mascotas } = useDatos();
  const { totales } = useEstadisticas();
  // "+1,000 familias": la cifra redondeada hacia abajo
  const familias = Math.floor(totales.adopciones / 100) * 100;
  const lista = useMemo(() => mascotas.filter((m) => m.estado !== 'reservado' && m.recorte), [mascotas]);
  const [actual, setActual] = useState(0);         // la que indican nombre y puntitos
  const [mostrada, setMostrada] = useState(0);     // la que se ve en la escena
  const [cambiando, setCambiando] = useState(false);
  const [yaCambio, setYaCambio] = useState(false);
  const escena = useRef(null);
  const ocupado = useRef(false);

  // Descarga todas las fotos al inicio para que el cambio sea instantáneo
  useEffect(() => { lista.forEach((m) => prepararFoto(m.recorte)); }, [lista]);

  const ir = (indice) => {
    if (indice === actual || ocupado.current) return;
    ocupado.current = true;
    setActual(indice);
    setCambiando(true);                                     // 1. se hunde
    setTimeout(async () => {
      await prepararFoto(lista[indice].recorte);            // 2. foto lista
      setMostrada(indice);                                  // 3. la nueva sale
      setYaCambio(true);
      setCambiando(false);
      ocupado.current = false;
    }, DURACION_HUNDIRSE);
  };

  // Reloj del carrusel: 5.5 s después de cada cambio pasa a la siguiente.
  // Como depende de "actual", al tocar un puntito el reloj empieza de nuevo.
  // Si la pestaña no se ve, espera a que vuelva a verse.
  // useEffectEvent: el reloj siempre usa la versión más nueva de "ir" y "actual"
  const avanzar = useEffectEvent(() => {
    if (lista.length > 1) ir((actual + 1) % lista.length);
  });

  useEffect(() => {
    let reloj = null;
    const iniciar = () => {
      clearTimeout(reloj);
      reloj = setTimeout(avanzar, INTERVALO);
    };
    const alCambiarVisibilidad = () => (document.hidden ? clearTimeout(reloj) : iniciar());
    iniciar();
    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    return () => {
      clearTimeout(reloj);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    };
  }, [actual]);

  // La escena se mueve un poco con el mouse (parallax). En celular o con
  // "reducir movimiento" no se activa.
  const conMouse = typeof window !== 'undefined'
    && !window.matchMedia('(hover: none)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const mover = (evento) => {
    if (!conMouse || !escena.current) return;
    const caja = evento.currentTarget.getBoundingClientRect();
    const x = (evento.clientX - caja.left) / caja.width - 0.5;     // de -0.5 a 0.5
    const y = (evento.clientY - caja.top) / caja.height - 0.5;
    escena.current.style.setProperty('--mx', `${x * 24}px`);
    escena.current.style.setProperty('--my', `${y * 16}px`);
  };

  const enderezar = () => {
    escena.current?.style.setProperty('--mx', '0px');
    escena.current?.style.setProperty('--my', '0px');
  };

  // La lista puede cambiar cuando llegan los datos de la API: el "%" evita
  // apuntar a una posición que ya no existe
  const m = lista[actual % lista.length];
  const visible = lista[mostrada % lista.length];
  const recorte = visible && archivo(visible.recorte);

  // Ajuste opcional por mascota (ver "portada" en data/mascotas.js)
  const ajuste = {
    '--escala-mascota': visible?.portada?.escala ?? 1,
    '--origen-mascota': visible?.portada?.origen ?? '100%',
  };

  const clasesEscena = ['hero-escena', cambiando && 'cambiando', yaCambio && 'ya-cambio'].filter(Boolean).join(' ');

  return (
    <section className="hero" onMouseMove={mover} onMouseLeave={enderezar}>
      {/* Huellas decorativas */}
      <span className="hero-huella" aria-hidden="true"><i className="fa-solid fa-paw"></i></span>
      <span className="hero-huella" aria-hidden="true"><i className="fa-solid fa-paw"></i></span>
      <span className="hero-huella" aria-hidden="true"><i className="fa-solid fa-paw"></i></span>

      <div className="contenedor hero-grid">
        <div className="hero-contenido">
          <span className="hero-etiqueta"><i className="fa-solid fa-heart"></i> +{familias.toLocaleString('en-US')} familias felices en Lima</span>
          <h1>Encuentra a tu <span>mejor amigo</span> y cambia su historia</h1>
          <p>Perros y gatos rescatados esperan una familia que los llene de amor. Adoptar es gratis y te acompañamos en todo el camino.</p>
          <div className="hero-botones">
            <Link className="boton boton-primario boton-grande boton-brillo" to={rutaDe('mascotas')}>Adoptar ahora <i className="fa-solid fa-paw"></i></Link>
            <Link className="enlace-flecha" to={rutaDe('como-adoptar')}>¿Cómo adoptar? <span><i className="fa-solid fa-arrow-right"></i></span></Link>
          </div>
        </div>

        {visible && (
        <div className="hero-visual">
          <div className={clasesEscena} style={ajuste} ref={escena} aria-hidden="true">
            <span className="hero-anillo"></span>
            {/* 1. Mancha de color que cambia de forma */}
            <div className="hero-mancha"></div>
            {/* 2. La mascota sin fondo (dos copias: una por encima y otra con la forma de la mancha).
                   "key" hace que React las cree de nuevo al cambiar, así la animación empieza desde cero */}
            <div className="hero-mascota" key={`m-${mostrada}`}>
              <div className="hero-ventana hero-ventana-arriba">
                <img className="hero-recorte" src={recorte} alt="" />
              </div>
              <div className="hero-ventana hero-ventana-mancha">
                <img className="hero-recorte" src={recorte} alt="" />
              </div>
            </div>
            {/* 3. Adornos (también se reinician con cada mascota) */}
            <span key={`a1-${mostrada}`} className="hero-adorno hero-destello a1"></span>
            <span key={`a2-${mostrada}`} className="hero-adorno hero-destello a2"></span>
            <span key={`a3-${mostrada}`} className="hero-adorno hero-destello a3"></span>
            <i key={`a4-${mostrada}`} className="hero-adorno fa-solid fa-paw a4"></i>
            <i key={`a5-${mostrada}`} className="hero-adorno fa-solid fa-heart a5"></i>
            <i key={`a6-${mostrada}`} className="hero-adorno fa-solid fa-bone a6"></i>
          </div>

          {/* Nombre de la mascota que se muestra + puntitos para elegir */}
          <div className="hero-pie">
            <Link className="hero-nombre" to={rutaDe('contacto', { mascota: m.id })}>
              <span className="sr-only">Adoptar a </span>
              <strong>{m.nombre}</strong>
              <span>{nombreEspecie(m.especie)} · {m.edad}</span>
              <i className="fa-solid fa-arrow-right"></i>
            </Link>
            <div className="hero-puntos" role="group" aria-label="Elegir mascota">
              {lista.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  className={`hero-punto${i === actual % lista.length ? ' activo' : ''}`}
                  aria-label={`Ver a ${x.nombre}`}
                  onClick={() => ir(i)}
                ></button>
              ))}
            </div>
          </div>

          {/* Tarjetas flotantes con efecto vidrio (se ocultan en celular) */}
          <div aria-hidden="true" className="tarjeta-flotante tf-1"><i className="fa-solid fa-house-chimney"></i>
            <div><strong>¡Max encontró hogar!</strong><small>Hace 2 horas</small></div>
          </div>
          <div aria-hidden="true" className="tarjeta-flotante tf-2"><i className="fa-solid fa-syringe"></i>
            <div><strong>Vacunados</strong><small>y desparasitados</small></div>
          </div>
        </div>
        )}
      </div>

      {/* Ola de abajo */}
      <div className="hero-ola" aria-hidden="true">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0,60 C240,110 480,0 720,40 C960,80 1200,10 1440,50 L1440,100 L0,100 Z" />
        </svg>
      </div>
    </section>
  );
}
