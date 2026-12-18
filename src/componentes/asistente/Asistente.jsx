import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import Logo from '../layout/Logo.jsx';
import { responder, saludo } from './cerebro.js';
import { useDatos } from '../../hooks/useDatos.js';
import { sitio } from '../../config/sitio.js';
import { rutaDe } from '../../config/rutas.js';
import { archivo } from '../../utils/archivo.js';
import { nombreEspecie } from '../../utils/formato.js';

// Asistente virtual: burbuja flotante con un chat (en todas las páginas).
// La parte visual está aquí; lo que entiende y responde está en cerebro.js.
//
// Cada mensaje es un objeto:
//   { de: 'usuario', texto }                       → lo que escribe la persona (como TEXTO)
//   { de: 'bot', html, acciones?, mascotas? }      → respuesta (textos nuestros, con HTML)
//   { de: 'escribiendo' }                          → los tres puntitos

// Tarjetita de una mascota dentro del chat
function FichaMini({ m }) {
  const reservado = m.estado === 'reservado';
  return (
    <Link className="asistente-mascota" to={rutaDe('contacto', { mascota: m.id })}>
      <img src={archivo(m.imagen)} alt="" />
      <div>
        <strong>{m.nombre}</strong>
        <small>{nombreEspecie(m.especie)} · {m.edad} · {m.tamano}</small>
      </div>
      <span className={reservado ? 'es-reservado' : ''}>{reservado ? 'Reservado' : 'Adoptar'}</span>
    </Link>
  );
}

// Botón debajo de una respuesta: enlace a una página o pregunta rápida
function Accion({ accion, preguntar }) {
  if (accion.ruta) {
    return (
      <Link className="asistente-enlace" to={rutaDe(accion.ruta)}>
        {accion.texto} <i className="fa-solid fa-arrow-right"></i>
      </Link>
    );
  }
  return (
    <button type="button" className="asistente-chip" onClick={() => preguntar(accion.pregunta || accion.texto)}>
      {accion.texto}
    </button>
  );
}

function Mensaje({ mensaje, preguntar }) {
  if (mensaje.de === 'usuario') return <div className="mensaje usuario">{mensaje.texto}</div>;
  if (mensaje.de === 'escribiendo') return <div className="mensaje bot escribiendo"><span></span><span></span><span></span></div>;

  const { html, acciones = [], mascotas: fichas = [] } = mensaje;
  return (
    <div className="mensaje bot">
      {/* HTML armado en cerebro.js: los datos que vienen de la API se escapan allí */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {fichas.map((m) => <FichaMini key={m.id} m={m} />)}
      {acciones.length > 0 && (
        <div className="asistente-acciones">
          {acciones.map((a) => <Accion key={a.texto} accion={a} preguntar={preguntar} />)}
        </div>
      )}
    </div>
  );
}

export default function Asistente() {
  const [abierto, setAbierto] = useState(false);
  const [globo, setGlobo] = useState(false);
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState('');
  const caja = useRef(null);
  const entrada = useRef(null);
  const yaSaludo = useRef(false);
  const { mascotas } = useDatos();

  // Globo de bienvenida: aparece a los 3 s y se va solo a los 11 s
  useEffect(() => {
    const mostrar = setTimeout(() => setGlobo(true), 3000);
    const ocultar = setTimeout(() => setGlobo(false), 11000);
    return () => { clearTimeout(mostrar); clearTimeout(ocultar); };
  }, []);

  // Escape cierra el chat
  useEffect(() => {
    const alPresionar = (e) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, []);

  // Siempre muestra el último mensaje
  useEffect(() => {
    if (caja.current) caja.current.scrollTop = caja.current.scrollHeight;
  }, [mensajes]);

  const abrir = () => {
    setAbierto(true);
    setGlobo(false);
    if (!yaSaludo.current) {
      yaSaludo.current = true;
      setMensajes([{ de: 'bot', ...saludo(sitio) }]);
    }
    setTimeout(() => entrada.current?.focus(), 0);
  };

  const preguntar = (pregunta) => {
    const limpio = pregunta.trim();
    if (limpio === '') return;
    setTexto('');
    setMensajes((lista) => [...lista, { de: 'usuario', texto: limpio }, { de: 'escribiendo' }]);

    // "Escribiendo..." un momento, para que se sienta natural
    setTimeout(() => {
      const respuesta = responder(limpio, { mascotas, sitio });
      setMensajes((lista) => [...lista.filter((m) => m.de !== 'escribiendo'), { de: 'bot', ...respuesta }]);
    }, 600 + Math.random() * 500);
  };

  return (
    <div className={`asistente${abierto ? ' abierto' : ''}`}>
      <button type="button" className="asistente-burbuja" aria-expanded={abierto}
              aria-label={abierto ? 'Cerrar asistente' : 'Abrir asistente'}
              onClick={() => (abierto ? setAbierto(false) : abrir())}>
        <i className="fa-solid fa-paw icono-abrir"></i>
        <i className="fa-solid fa-xmark icono-cerrar"></i>
      </button>

      <span className={`asistente-globo${globo && !abierto ? ' visible' : ''}`}>¿Te ayudo a encontrar a tu mejor amigo?</span>

      <section className="asistente-panel" role="dialog" aria-label={`Asistente de ${sitio.nombre}`}>
        <header className="asistente-cabecera">
          <span className="asistente-avatar"><Logo /></span>
          <div>
            <strong>Asistente {sitio.nombre}</strong>
            <small><span className="punto-en-linea"></span> En línea</small>
          </div>
          <button type="button" className="asistente-cerrar" aria-label="Cerrar asistente" onClick={() => setAbierto(false)}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </header>

        <div className="asistente-mensajes" aria-live="polite" ref={caja}>
          {mensajes.map((m, i) => <Mensaje key={i} mensaje={m} preguntar={preguntar} />)}
        </div>

        <form className="asistente-formulario" onSubmit={(e) => { e.preventDefault(); preguntar(texto); }}>
          <input ref={entrada} type="text" placeholder="Escribe tu pregunta..." aria-label="Escribe tu pregunta"
                 autoComplete="off" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button type="submit" aria-label="Enviar"><i className="fa-solid fa-paper-plane"></i></button>
        </form>
      </section>
    </div>
  );
}
