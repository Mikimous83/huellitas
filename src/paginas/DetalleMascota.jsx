import { Link, useParams } from 'react-router';
import NoEncontrada from './NoEncontrada.jsx';
import TarjetaMascota from '../componentes/mascotas/TarjetaMascota.jsx';
import Personalidad from '../componentes/mascotas/Personalidad.jsx';
import AgendarVisita from '../componentes/mascotas/AgendarVisita.jsx';
import BotonCompartir from '../componentes/comunes/BotonCompartir.jsx';
import { useDatos } from '../hooks/useDatos.js';
import { rutaApadrinar, rutaDe } from '../config/rutas.js';
import { useFavoritos } from '../hooks/useFavoritos.js';
import { archivo } from '../utils/archivo.js';
import { esSenior, kilos, nivelActividad, nombreEspecie, textoConvive } from '../utils/formato.js';
import { enlaceWhatsapp } from '../utils/whatsapp.js';
import { lanzarConfeti } from '../utils/confeti.js';

// Ficha completa de UNA mascota: /mascotas/luna
// Todo sale de data/mascotas.js (personalidad, salud, convive, gustos, historia).
const salud = [
  { clave: 'vacunado', si: 'Vacunas al día', no: 'Vacunas pendientes', icono: 'fa-syringe' },
  { clave: 'desparasitado', si: 'Desparasitado', no: 'Desparasitación pendiente', icono: 'fa-shield-heart' },
  { clave: 'esterilizado', si: 'Esterilizado', no: 'Se esteriliza al tener edad', icono: 'fa-stethoscope' },
];

const convivencia = [
  { clave: 'ninos', texto: 'Niños', icono: 'fa-children' },
  { clave: 'perros', texto: 'Perros', icono: 'fa-dog' },
  { clave: 'gatos', texto: 'Gatos', icono: 'fa-cat' },
];

// Mascotas parecidas: misma especie primero, luego las demás (sin repetir)
function parecidas(m, mascotas) {
  const otras = mascotas.filter((x) => x.id !== m.id);
  return [...otras.filter((x) => x.especie === m.especie), ...otras.filter((x) => x.especie !== m.especie)].slice(0, 4);
}

export default function DetalleMascota() {
  const { id } = useParams();
  const { mascotas, buscarMascota, cargando } = useDatos();
  const m = buscarMascota(id);
  const { esFavorito, alternar } = useFavoritos();

  // Una mascota recién agregada en el panel aún no está en los datos locales:
  // se espera a la API antes de decir que no existe.
  if (!m && cargando) {
    return (
      <section className="detalle detalle-cargando" aria-busy="true">
        <i className="fa-solid fa-paw"></i>
        <p>Buscando a esta mascota…</p>
      </section>
    );
  }
  if (!m) return <NoEncontrada />;

  const favorito = esFavorito(m.id);
  const reservado = m.estado === 'reservado';
  const soloPadrino = m.modalidad === 'apadrinamiento';
  const especie = nombreEspecie(m.especie).toLowerCase();

  const marcar = (evento) => {
    if (!favorito) {
      const caja = evento.currentTarget.getBoundingClientRect();
      lanzarConfeti({ x: (caja.left + caja.width / 2) / window.innerWidth, y: caja.top / window.innerHeight, cantidad: 50 });
    }
    alternar(m.id);
  };

  return (
    <>
      <title>{`${m.nombre}, ${especie} en adopción | Huellitas`}</title>
      <meta name="description" content={`${m.nombre}: ${m.descripcion} Conoce su historia y adóptalo en Huellitas.`} />

      <section className="detalle">
        <div className="contenedor">
          <Link className="detalle-volver" to={rutaDe('mascotas')}>
            <i className="fa-solid fa-arrow-left"></i> Todas las mascotas
          </Link>

          <div className="detalle-grid">
            {/* Foto con la mascota saliendo del marco */}
            <div className="detalle-visual">
              {/* Dos copias de la mascota sin fondo (se ven como una sola):
                  una dentro de la mancha (el cuerpo se corta con su forma) y
                  otra encima que solo deja ver la mitad de arriba (la cabeza sale) */}
              <div className="detalle-foto">
                <img src={archivo(m.fondo && m.recorte ? m.fondo : m.imagen)} alt="" />
                {m.recorte && <img className="detalle-recorte" src={archivo(m.recorte)} alt="" />}
              </div>
              {m.recorte && <img className="detalle-recorte detalle-recorte-arriba" src={archivo(m.recorte)} alt="" />}
              <span className="sr-only">{`Foto de ${m.nombre}, ${especie} en adopción`}</span>

              <span className={`detalle-sello ${reservado ? 'reservado' : ''}`}>
                {reservado ? <><i className="fa-solid fa-hourglass-half"></i> Reservado</> : <><i className="fa-solid fa-house-chimney"></i> ¡Busca hogar!</>}
              </span>
              <span className="detalle-burbuja" aria-hidden="true">¡Hola! Soy {m.nombre} <i className="fa-solid fa-paw"></i></span>
            </div>

            {/* Datos */}
            <div className="detalle-info">
              <span className="detalle-especie">
                <i className={`fa-solid ${m.especie === 'gato' ? 'fa-cat' : 'fa-dog'}`}></i> {nombreEspecie(m.especie)}
              </span>
              <h1>{m.nombre}</h1>
              {m.raza && <p className="detalle-raza">{m.raza}</p>}
              {m.origen === 'comunidad' && (
                <p className="detalle-comunidad">
                  <i className="fa-solid fa-house-chimney-medical"></i>
                  <span>Rescate de la comunidad{m.rescatista && <>: lo rescató <strong>{m.rescatista}</strong></>}. Huellitas coordina su adopción.</span>
                </p>
              )}
              <ul className="chips chips-grandes">
                <li className="chip"><i className="fa-solid fa-venus-mars"></i> {m.sexo}</li>
                <li className="chip"><i className="fa-solid fa-cake-candles"></i> {m.edad}</li>
                <li className="chip"><i className="fa-solid fa-ruler"></i> {m.tamano}</li>
                {m.peso && <li className="chip"><i className="fa-solid fa-weight-scale"></i> {kilos(m.peso)}</li>}
                {m.pelaje && <li className="chip"><i className="fa-solid fa-scissors"></i> Pelo {m.pelaje}</li>}
                <li className="chip"><i className="fa-solid fa-bolt"></i> {nivelActividad(m.personalidad?.energia).texto}</li>
                {esSenior(m) && <li className="chip chip-senior"><i className="fa-solid fa-star"></i> Senior</li>}
              </ul>
              <p className="detalle-historia">{m.historia || m.descripcion}</p>

              {m.gustos?.length > 0 && (
                <div className="detalle-bloque">
                  <h2>Le encanta</h2>
                  <ul className="gustos">
                    {m.gustos.map((g) => <li key={g}><i className="fa-solid fa-star"></i> {g}</li>)}
                  </ul>
                </div>
              )}

              {m.notas && (
                <p className="detalle-notas"><i className="fa-solid fa-circle-info"></i> <span><strong>Ten en cuenta:</strong> {m.notas}</span></p>
              )}

              <div className="detalle-acciones">
                {soloPadrino
                  ? (
                    <>
                      <p className="detalle-padrino">
                        {m.nombre} no se da en adopción, pero puedes darle una vida mejor desde lejos.
                      </p>
                      <Link className="boton boton-primario boton-grande boton-brillo" to={rutaApadrinar(m.id)}>
                        Apadrinar a {m.nombre} <i className="fa-solid fa-heart"></i>
                      </Link>
                    </>
                  )
                  : (
                    <>
                      <Link className="boton boton-primario boton-grande boton-brillo" to={rutaDe('contacto', { mascota: m.id })}>
                        {reservado ? 'Unirme a la lista de espera' : `Quiero adoptar a ${m.nombre}`} <i className="fa-solid fa-paw"></i>
                      </Link>
                      {!reservado && (
                        <a className="boton boton-contorno" href="#visita"
                           onClick={(e) => { e.preventDefault(); document.getElementById('visita')?.scrollIntoView({ behavior: 'smooth' }); }}>
                          <i className="fa-solid fa-calendar-day"></i> Agendar una visita
                        </a>
                      )}
                    </>
                  )}
                <a className="boton boton-whatsapp" target="_blank" rel="noopener"
                   href={enlaceWhatsapp(`¡Hola! Me interesa adoptar a ${m.nombre} 🐾 ¿Me pueden dar más información?`)}>
                  <i className="fa-brands fa-whatsapp"></i> Preguntar por WhatsApp
                </a>
                <div className="detalle-acciones-chicas">
                  <button type="button" className={`boton boton-contorno boton-fav${favorito ? ' activo' : ''}`}
                          aria-pressed={favorito} onClick={marcar}>
                    <i className={`${favorito ? 'fa-solid' : 'fa-regular'} fa-heart`}></i> {favorito ? 'En favoritos' : 'Guardar'}
                  </button>
                  <BotonCompartir titulo={`Conoce a ${m.nombre}`}
                                  texto={`¡Mira a ${m.nombre}! ${m.descripcion} Busca un hogar en Huellitas 🐾`} />
                </div>
                {!soloPadrino && (
                  <Link className="detalle-apadrinar" to={rutaApadrinar(m.id)}>
                    <i className="fa-solid fa-hand-holding-heart"></i>
                    <span>¿No puedes adoptar? <strong>Apadrina a {m.nombre}</strong> desde S/ 100 al mes</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Tres tarjetas: personalidad, salud, convivencia */}
          <div className="detalle-tarjetas">
            <article className="detalle-tarjeta">
              <h2><i className="fa-solid fa-face-smile-beam"></i> Personalidad</h2>
              <Personalidad valores={m.personalidad} />
            </article>

            {m.salud && (
              <article className="detalle-tarjeta">
                <h2><i className="fa-solid fa-notes-medical"></i> Salud</h2>
                <ul className="lista-salud">
                  {salud.map((s) => {
                    const ok = m.salud[s.clave];
                    return (
                      <li key={s.clave} className={ok ? 'ok' : 'pendiente'}>
                        <span><i className={`fa-solid ${s.icono}`}></i></span>
                        {ok ? s.si : s.no}
                        <i className={`fa-solid ${ok ? 'fa-circle-check' : 'fa-clock'} marca`}></i>
                      </li>
                    );
                  })}
                </ul>
              </article>
            )}

            {m.convive && (
              <article className="detalle-tarjeta">
                <h2><i className="fa-solid fa-people-roof"></i> Se lleva bien con</h2>
                <ul className="convive">
                  {convivencia.map((c) => {
                    const valor = m.convive[c.clave];
                    const clase = valor === true ? 'si' : valor === false ? 'no' : 'sin-probar';
                    return (
                      <li key={c.clave} className={clase}>
                        <i className={`fa-solid ${c.icono}`}></i>
                        <strong>{c.texto}</strong>
                        <small>{textoConvive(valor)}</small>
                      </li>
                    );
                  })}
                </ul>
              </article>
            )}
          </div>

          {/* "key" reinicia el calendario al pasar de una ficha a otra */}
          {!soloPadrino && !reservado && <AgendarVisita key={m.id} mascota={m} />}
        </div>
      </section>

      <section className="seccion seccion-blanca">
        <div className="contenedor">
          <h2 className="seccion-titulo">También te pueden enamorar</h2>
          <p className="seccion-subtitulo">Otros amigos que buscan una familia como la tuya.</p>
          <div className="mascotas-grid">
            {parecidas(m, mascotas).map((x) => <TarjetaMascota key={x.id} mascota={x} />)}
          </div>
        </div>
      </section>
    </>
  );
}
