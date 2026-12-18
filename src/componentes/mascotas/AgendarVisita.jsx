import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { claveEvento, useTiempoRealStore } from '../../stores/tiempoReal.js';
import AvisoError from '../comunes/AvisoError.jsx';
import ErrorCampo from '../comunes/ErrorCampo.jsx';
import { useCarga } from '../../hooks/useCarga.js';
import { api } from '../../servicios/api.js';
import { sitio } from '../../config/sitio.js';
import { descargarIcs, enlaceGoogle, fechaHora, fechaLarga } from '../../utils/calendario.js';
import { lanzarConfeti } from '../../utils/confeti.js';

// "Conócelo en persona": la persona elige día y hora libres y deja sus datos.
// El refugio confirma la visita desde el panel. Si alguien tomó el mismo horario
// un segundo antes, la API responde 409 y aquí se recargan los horarios.
const diaCorto = (f) => fechaHora(f).toLocaleDateString('es-PE', { weekday: 'short', timeZone: 'America/Lima' }).replace('.', '');
const numeroDia = (f) => fechaHora(f).toLocaleDateString('es-PE', { day: 'numeric', timeZone: 'America/Lima' });
const mes = (f) => fechaHora(f).toLocaleDateString('es-PE', { month: 'short', timeZone: 'America/Lima' }).replace('.', '');
const horaBonita = (h) => {
  const [hh, mm] = h.split(':').map(Number);
  return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'a. m.' : 'p. m.'}`;
};

export default function AgendarVisita({ mascota }) {
  const pedirHorarios = useCallback(() => api.horariosDeVisita(mascota.id), [mascota.id]);
  const { datos: dias, error: errorCarga, cargando, recargar } = useCarga(pedirHorarios);
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [conDatos, setConDatos] = useState(false);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [lista, setLista] = useState(null);

  const [avisoVivo, setAvisoVivo] = useState('');
  const personas = useTiempoRealStore((s) => s.personas);
  const conectado = useTiempoRealStore((s) => s.conectado);

  const conLibres = (dias ?? []).filter((d) => d.horas.some((h) => h.libre));
  // Si aún no eligió día, se muestra el primero con horarios libres
  const diaActivo = (dias ?? []).find((d) => d.fecha === fecha) ?? conLibres[0];
  const invalido = (c) => (errores[c] ? { 'aria-invalid': true, 'aria-describedby': `error-${c}` } : {});

  // Tiempo real: si otra persona reserva o libera un horario de esta mascota, el calendario se
  // actualiza solo; si tomó justo la hora elegida, se avisa y se pide otra.
  const alEvento = useEffectEvent((e) => {
    recargar();
    if (e.tipo === 'visita' && e.hora === hora && e.fecha === diaActivo?.fecha) {
      setHora('');
      setAvisoVivo(`Alguien acaba de reservar ese horario (${horaBonita(e.hora)}). Elige otro, por favor.`);
    }
  });

  useEffect(() => useTiempoRealStore.subscribe((s, antes) => {
    const e = s.eventos[0];
    if (!e || e === antes.eventos[0] || e.mascota !== mascota.id) return;
    if (e.tipo === 'visita' || e.tipo === 'horario_libre') alEvento(e);
  }), [mascota.id]);

  const enviar = async (e) => {
    e.preventDefault();
    if (!hora || !diaActivo) {
      setErrores({ hora: 'Elige un horario para tu visita.' });
      return;
    }
    const formulario = Object.fromEntries(new FormData(e.currentTarget));
    setEnviando(true);
    setError(null);
    setErrores({});
    setAvisoVivo('');
    useTiempoRealStore.getState().marcarPropio(claveEvento({ tipo: 'visita', mascota: mascota.id, fecha: diaActivo.fecha, hora }));
    try {
      const visita = await api.agendarVisita({ ...formulario, personas: Number(formulario.personas), mascota: mascota.id, fecha: diaActivo.fecha, hora });
      setLista(visita);
      lanzarConfeti({ cantidad: 80 });
      // La confirmación es más corta que el formulario: se centra para que se vea
      requestAnimationFrame(() => document.getElementById('visita')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    } catch (err) {
      setError(err);
      setErrores(err.campos);
      if (err.estado === 409) {
        setHora('');
        recargar();
      }
    } finally {
      setEnviando(false);
    }
  };

  if (lista) {
    const evento = {
      id: `visita-${lista.id}`,
      titulo: `Visita a ${mascota.nombre} en Huellitas`,
      descripcion: `Visita para conocer a ${mascota.nombre}. El refugio te confirmará por WhatsApp.`,
      fecha: lista.fecha,
      hora_inicio: lista.hora,
      hora_fin: '',
      lugar: 'Refugio Huellitas',
      distrito: sitio.direccion,
      precio: 'Gratis',
    };
    return (
      <section className="visita visita-lista" id="visita" role="status">
        <span className="visita-lista-icono"><i className="fa-solid fa-calendar-check"></i></span>
        <h2>¡Tu visita está reservada!</h2>
        <p>
          Te esperamos el <strong>{fechaLarga(lista.fecha)}</strong> a las <strong>{horaBonita(lista.hora)}</strong> para conocer a {mascota.nombre}.
          Te escribiremos por WhatsApp para confirmar y darte la dirección exacta.
        </p>
        <div className="visita-lista-acciones">
          <a className="boton boton-contorno" href={enlaceGoogle(evento)} target="_blank" rel="noopener">
            <i className="fa-brands fa-google"></i> Agregar a Google Calendar
          </a>
          <button type="button" className="boton boton-contorno" onClick={() => descargarIcs(evento)}>
            <i className="fa-solid fa-calendar-plus"></i> Otro calendario (.ics)
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="visita" id="visita" aria-labelledby="visita-titulo">
      <div className="visita-intro">
        <span className="visita-icono"><i className="fa-solid fa-calendar-day"></i></span>
        <div>
          <h2 id="visita-titulo">Conoce a {mascota.nombre} en persona</h2>
          <p>Elige el día y la hora. La visita dura unos 45 minutos y es gratis.</p>
          {conectado && (
            <small className="visita-vivo">
              <span className="punto-vivo" aria-hidden="true"></span>
              Horarios en tiempo real{personas > 1 ? ` · ${personas} personas conectadas ahora` : ''}
            </small>
          )}
        </div>
      </div>

      {cargando && <div className="visita-cargando" aria-busy="true"><span></span><span></span><span></span><span></span><span></span></div>}
      <AvisoError error={errorCarga} alReintentar={recargar} />

      {dias && conLibres.length === 0 && (
        <p className="sin-resultados">Por ahora no quedan horarios libres. Escríbenos por WhatsApp y buscamos uno para ti.</p>
      )}

      {dias && conLibres.length > 0 && (
        <form className="visita-form" onSubmit={enviar}>
          <div className="visita-dias" role="radiogroup" aria-label="Día de la visita">
            {dias.map((d) => {
              const libres = d.horas.filter((h) => h.libre).length;
              const activo = d.fecha === diaActivo?.fecha;
              return (
                <button key={d.fecha} type="button" role="radio" aria-checked={activo} disabled={libres === 0}
                        className={`visita-dia${activo ? ' activo' : ''}`} onClick={() => { setFecha(d.fecha); setHora(''); }}
                        aria-label={`${fechaLarga(d.fecha)}, ${libres ? `${libres} horarios libres` : 'sin horarios'}`}>
                  <small>{diaCorto(d.fecha)}</small>
                  <strong>{numeroDia(d.fecha)}</strong>
                  <small>{mes(d.fecha)}</small>
                </button>
              );
            })}
          </div>

          <p className="visita-dia-elegido">{diaActivo && fechaLarga(diaActivo.fecha)}</p>
          <div className="visita-horas" role="radiogroup" aria-label="Hora de la visita">
            {diaActivo?.horas.map((h) => (
              <button key={h.hora} type="button" role="radio" aria-checked={hora === h.hora} disabled={!h.libre}
                      className={`visita-hora${hora === h.hora ? ' activa' : ''}`} onClick={() => { setHora(h.hora); setConDatos(true); }}>
                {horaBonita(h.hora)}
                {!h.libre && <small>Ocupado</small>}
              </button>
            ))}
          </div>
          {avisoVivo && <p className="visita-aviso-vivo" role="alert"><i className="fa-solid fa-bolt"></i> {avisoVivo}</p>}
          <ErrorCampo errores={errores} campo="hora" />
          <ErrorCampo errores={errores} campo="fecha" />

          {/* Los datos aparecen al elegir la primera hora y ya no se ocultan (para no perder lo escrito) */}
          {conDatos && (
          <div className="visita-datos">
            <div className="campo-fila">
              <label className="campo">
                <span>Tu nombre</span>
                <input name="nombre" required minLength={3} maxLength={80} autoComplete="name" {...invalido('nombre')} />
                <ErrorCampo errores={errores} campo="nombre" />
              </label>
              <label className="campo">
                <span>¿Cuántos vienen?</span>
                <select name="personas" defaultValue="1">
                  {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>)}
                </select>
              </label>
            </div>
            <div className="campo-fila">
              <label className="campo">
                <span>Celular (WhatsApp)</span>
                <input name="telefono" type="tel" required pattern="\s*9(\s?\d){8}\s*" inputMode="tel" placeholder="987 654 321"
                       title="Celular de 9 dígitos que empiece con 9" autoComplete="tel" {...invalido('telefono')} />
                <ErrorCampo errores={errores} campo="telefono" />
              </label>
              <label className="campo">
                <span>Correo</span>
                <input name="correo" type="email" required maxLength={120} autoComplete="email" {...invalido('correo')} />
                <ErrorCampo errores={errores} campo="correo" />
              </label>
            </div>
            <label className="campo">
              <span>¿Algo que debamos saber? <small>(opcional)</small></span>
              <input name="mensaje" maxLength={400} placeholder="Ej.: vendré con mi perro para ver si se llevan bien" {...invalido('mensaje')} />
              <ErrorCampo errores={errores} campo="mensaje" />
            </label>
            <div className="campo-trampa" aria-hidden="true"><input name="sitio_web" tabIndex={-1} autoComplete="off" /></div>
          </div>
          )}

          <AvisoError error={error} compacto />
          <button type="submit" className="boton boton-primario boton-grande" disabled={enviando}>
            {enviando ? 'Reservando…' : hora
              ? <>Reservar visita · {horaBonita(hora)} <i className="fa-solid fa-calendar-check"></i></>
              : <>Elige un horario <i className="fa-solid fa-arrow-up"></i></>}
          </button>
        </form>
      )}
    </section>
  );
}
