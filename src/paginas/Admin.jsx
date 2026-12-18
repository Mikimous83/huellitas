import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import Logo from '../componentes/layout/Logo.jsx';
import Login from '../componentes/admin/Login.jsx';
import PanelSolicitudes from '../componentes/admin/PanelSolicitudes.jsx';
import PanelClub from '../componentes/admin/PanelClub.jsx';
import PanelReportes from '../componentes/admin/PanelReportes.jsx';
import PanelVisitas from '../componentes/admin/PanelVisitas.jsx';
import PanelRescates from '../componentes/admin/PanelRescates.jsx';
import PanelSuscriptores from '../componentes/admin/PanelSuscriptores.jsx';
import PanelMascotas from '../componentes/admin/PanelMascotas.jsx';
import PanelColeccion from '../componentes/admin/PanelColeccion.jsx';
import PanelTestimonios from '../componentes/admin/PanelTestimonios.jsx';
import { colecciones } from '../componentes/admin/colecciones.js';
import { api } from '../servicios/api.js';
import { sitio } from '../config/sitio.js';

// Panel de administración (/admin). No sale en el menú.
// La sesión se guarda en sessionStorage: dura hasta cerrar la pestaña
// (o hasta que venza el token, ver HORAS_SESION en api/.env).
const CLAVE = 'huellitas-admin';

// "pendiente" = clave del resumen de la API que se muestra como numerito
const secciones = [
  { id: 'solicitudes', texto: 'Solicitudes', icono: 'fa-inbox', pendiente: 'solicitudes', grupo: 'Bandeja' },
  { id: 'visitas', texto: 'Visitas', icono: 'fa-calendar-day', pendiente: 'visitas', grupo: 'Bandeja' },
  { id: 'rescates', texto: 'Rescates de la comunidad', icono: 'fa-house-chimney-medical', pendiente: 'rescates', grupo: 'Bandeja' },
  { id: 'club', texto: 'Club y padrinos', icono: 'fa-users', pendiente: 'club', grupo: 'Bandeja' },
  { id: 'perdidos', texto: 'Perdidos y encontrados', icono: 'fa-magnifying-glass-location', pendiente: 'reportes', grupo: 'Bandeja' },
  { id: 'boletin', texto: 'Boletín', icono: 'fa-envelope-open-text', grupo: 'Bandeja' },
  { id: 'mascotas', texto: 'Mascotas', icono: 'fa-paw', grupo: 'Contenido' },
  { id: 'actividades', texto: 'Actividades', icono: 'fa-calendar-days', grupo: 'Contenido' },
  { id: 'tienda', texto: 'Tienda', icono: 'fa-bag-shopping', grupo: 'Contenido' },
  { id: 'guias', texto: 'Guías', icono: 'fa-book-open', grupo: 'Contenido' },
  { id: 'directorio', texto: 'Directorio', icono: 'fa-map-location-dot', grupo: 'Contenido' },
  { id: 'aliados', texto: 'Aliados', icono: 'fa-handshake-angle', grupo: 'Contenido' },
  { id: 'historias', texto: 'Casos de éxito', icono: 'fa-heart', grupo: 'Contenido' },
];

function leerToken() {
  try {
    return sessionStorage.getItem(CLAVE) || '';
  } catch {
    return '';
  }
}

export default function Admin() {
  const [token, setToken] = useState(leerToken);
  const [aviso, setAviso] = useState('');
  const [seccion, setSeccion] = useState('solicitudes');
  const [pendientes, setPendientes] = useState({});

  const salir = useCallback((motivo = '') => {
    try { sessionStorage.removeItem(CLAVE); } catch { /* sin almacenamiento: no hay nada que borrar */ }
    setToken('');
    setAviso(motivo);
  }, []);

  const entrar = (nuevo) => {
    try { sessionStorage.setItem(CLAVE, nuevo); } catch { /* la sesión dura hasta recargar */ }
    setToken(nuevo);
    setAviso('');
  };

  // Todas las llamadas del panel pasan por aquí: agrega el token y, si la API
  // responde 401 (sesión vencida), vuelve al login.
  const llamar = useCallback(async (fn, ...args) => {
    try {
      return await fn(token, ...args);
    } catch (e) {
      if (e.estado === 401) salir(e.message);
      throw e;
    }
  }, [token, salir]);

  // Numeritos de pendientes: al entrar y cada vez que se cambia de sección
  const actualizarPendientes = useCallback(() => {
    llamar(api.resumen).then(setPendientes).catch(() => {});
  }, [llamar]);

  useEffect(() => {
    if (!token) return undefined;
    let vigente = true;
    // Además de los numeritos, sirve para notar al entrar si la sesión ya venció (401)
    api.resumen(token)
      .then((r) => vigente && setPendientes(r))
      .catch((e) => vigente && e.estado === 401 && salir(e.message));
    return () => { vigente = false; };
  }, [token, seccion, salir]);

  if (!token) return <Login alEntrar={entrar} aviso={aviso} />;

  const panel = {
    solicitudes: <PanelSolicitudes llamar={llamar} alCambiar={actualizarPendientes} />,
    visitas: <PanelVisitas llamar={llamar} alCambiar={actualizarPendientes} />,
    rescates: <PanelRescates llamar={llamar} alCambiar={actualizarPendientes} />,
    boletin: <PanelSuscriptores llamar={llamar} />,
    guias: <PanelColeccion key="guias" llamar={llamar} config={colecciones.guias} />,
    directorio: <PanelColeccion key="directorio" llamar={llamar} config={colecciones.directorio} />,
    club: <PanelClub llamar={llamar} alCambiar={actualizarPendientes} />,
    perdidos: <PanelReportes llamar={llamar} alCambiar={actualizarPendientes} />,
    mascotas: <PanelMascotas llamar={llamar} />,
    // "key": cada colección tiene su propio estado (no se mezcla lo que se estaba editando)
    actividades: <PanelColeccion key="actividades" llamar={llamar} config={colecciones.actividades} />,
    tienda: <PanelColeccion key="tienda" llamar={llamar} config={colecciones.tienda} />,
    aliados: <PanelColeccion key="aliados" llamar={llamar} config={colecciones.aliados} />,
    historias: <PanelTestimonios llamar={llamar} />,
  }[seccion];

  return (
    <div className="admin">
      <title>Panel de administración | Huellitas</title>
      <meta name="robots" content="noindex" />

      <aside className="admin-lateral">
        <div className="admin-marca">
          <Logo />
          <div>
            <strong>{sitio.nombre}</strong>
            <small>Panel de administración</small>
          </div>
        </div>

        <nav className="admin-secciones" aria-label="Secciones del panel">
          {['Bandeja', 'Contenido'].map((grupo) => (
            <div key={grupo} className="admin-grupo-nav">
              <span>{grupo}</span>
              {secciones.filter((s) => s.grupo === grupo).map((s) => (
                <button key={s.id} type="button" className={seccion === s.id ? 'activa' : undefined}
                        aria-current={seccion === s.id ? 'page' : undefined} onClick={() => setSeccion(s.id)}>
                  <i className={`fa-solid ${s.icono}`}></i> {s.texto}
                  {s.pendiente && pendientes[s.pendiente] > 0 && (
                    <span className="admin-pendientes" aria-label={`${pendientes[s.pendiente]} pendientes`}>{pendientes[s.pendiente]}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-salida">
          <Link to="/" target="_blank"><i className="fa-solid fa-arrow-up-right-from-square"></i> Ver la web</Link>
          <button type="button" onClick={() => salir()}><i className="fa-solid fa-right-from-bracket"></i> Salir</button>
        </div>
      </aside>

      <main className="admin-contenido">{panel}</main>
    </div>
  );
}
