import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useFavoritos } from '../../hooks/useFavoritos.js';
import { rutaApadrinar, rutaDe, rutaMascota } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';
import { esSenior, nombreEspecie } from '../../utils/formato.js';

// Tarjeta de UNA mascota.
// Significado de cada elemento (siempre el mismo):
//   corazón         → favorito (se marca con un clic y se guarda)
//   etiqueta verde  → disponible
//   etiqueta ámbar  → reservado
//   borde naranja   → solo al pasar el mouse
// Si la mascota tiene "recorte", al pasar el mouse SALE del marco.
// En celular (sin mouse) sale sola cuando la tarjeta pasa por el centro.
const esTactil = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

// orden: posición en la lista → las tarjetas aparecen una tras otra (efecto cascada)
export default function TarjetaMascota({ mascota: m, orden = 0 }) {
  const { esFavorito, alternar } = useFavoritos();
  const favorito = esFavorito(m.id);
  const [conRecorte, setConRecorte] = useState(Boolean(m.recorte));
  const [fotoRota, setFotoRota] = useState(false);
  const [asomada, setAsomada] = useState(false);
  const tarjeta = useRef(null);
  const corazon = useRef(null);

  // Celular: la mascota "asoma" mientras la tarjeta está en la franja del medio
  useEffect(() => {
    if (!esTactil || !conRecorte) return undefined;
    const observador = new IntersectionObserver(([e]) => setAsomada(e.isIntersecting),
      { rootMargin: '-30% 0px -30% 0px' });
    observador.observe(tarjeta.current);
    return () => observador.disconnect();
  }, [conRecorte]);

  const marcarFavorito = () => {
    alternar(m.id);
    // Reinicia la animación de "salto" del corazón
    const boton = corazon.current;
    boton.classList.remove('salto');
    void boton.offsetWidth;
    boton.classList.add('salto');
  };

  const etiqueta = nombreEspecie(m.especie);
  const reservado = m.estado === 'reservado';
  const soloPadrino = m.modalidad === 'apadrinamiento';
  // Con recorte se usa la foto SIN la mascota (fondo), así no se ve un "fantasma"
  const foto = conRecorte && m.fondo ? m.fondo : m.imagen;

  const clases = ['tarjeta-mascota', favorito && 'es-favorito', asomada && 'asomada'].filter(Boolean).join(' ');

  return (
    <article className={clases} data-especie={m.especie} ref={tarjeta} style={{ '--orden': orden }}>
      <div className="tarjeta-mascota-imagen">
        {/* Foto dentro del marco (se oscurece al pasar el mouse) */}
        <div className="marco-foto">
          {fotoRota
            ? <div className="imagen-respaldo"></div>
            : <img className="foto" src={archivo(foto)} alt={`${m.nombre}, ${etiqueta.toLowerCase()} en adopción`}
                   loading="lazy" onError={() => setFotoRota(true)} />}
        </div>

        {/* La misma mascota sin fondo: dos copias, una dentro del marco y otra
            para lo que sale por arriba. Si no carga, se quita el efecto. */}
        {conRecorte && (
          <>
            <div className="salida" aria-hidden="true">
              <img className="recorte" src={archivo(m.recorte)} alt="" loading="lazy" onError={() => setConRecorte(false)} />
            </div>
            <div className="salida salida-arriba" aria-hidden="true">
              <img className="recorte" src={archivo(m.recorte)} alt="" loading="lazy" onError={() => setConRecorte(false)} />
            </div>
          </>
        )}

        <span className="etiqueta">
          <i className={`fa-solid ${m.especie === 'gato' ? 'fa-cat' : 'fa-dog'}`}></i> {etiqueta}
        </span>

        <button type="button" className="corazon" ref={corazon} onClick={marcarFavorito}
                aria-pressed={favorito} aria-label={`Marcar a ${m.nombre} como favorito`} title="Favorito">
          <i className={`${favorito ? 'fa-solid' : 'fa-regular'} fa-heart`}></i>
        </button>

        {soloPadrino
          ? <span className="estado estado-padrino"><i className="fa-solid fa-hand-holding-heart"></i> Busca padrino</span>
          : reservado
            ? <span className="estado estado-reservado"><span className="punto"></span> Reservado</span>
            : <span className="estado estado-disponible"><span className="punto"></span> Disponible</span>}
      </div>

      <div className="tarjeta-mascota-cuerpo">
        <h3><Link className="tarjeta-nombre" to={rutaMascota(m.id)}>{m.nombre}</Link></h3>
        <ul className="chips">
          <li className="chip">{m.sexo}</li>
          <li className="chip">{m.edad}</li>
          <li className="chip">{m.tamano}</li>
          {esSenior(m) && <li className="chip chip-senior"><i className="fa-solid fa-star"></i> Senior</li>}
          {m.origen === 'comunidad' && (
            <li className="chip chip-comunidad" title="Publicado por un rescatista independiente">
              <i className="fa-solid fa-house-chimney-medical"></i> Comunidad
            </li>
          )}
        </ul>
        <p>{m.descripcion}</p>
        <div className="tarjeta-botones">
          {/* Ficha completa de la mascota */}
          <Link className="boton boton-contorno" to={rutaMascota(m.id)} aria-label={`Conóceme, soy ${m.nombre}`}>
            Conóceme
          </Link>
          {soloPadrino
            ? (
              <Link className="boton boton-primario" to={rutaApadrinar(m.id)} aria-label={`Apadrinar a ${m.nombre}`}>
                Apadrinar <i className="fa-solid fa-heart"></i>
              </Link>
            )
            : (
              // Lleva al formulario con la mascota ya elegida
              <Link className="boton boton-primario" to={rutaDe('contacto', { mascota: m.id })}
                    aria-label={reservado ? `En espera: anotarme en la lista de ${m.nombre}` : `Adoptar a ${m.nombre}`}>
                {reservado ? <>En espera <i className="fa-solid fa-hourglass-half"></i></> : <>Adoptar <i className="fa-solid fa-paw"></i></>}
              </Link>
            )}
        </div>
      </div>
    </article>
  );
}
