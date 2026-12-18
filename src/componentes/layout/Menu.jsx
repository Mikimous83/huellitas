import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import Logo from './Logo.jsx';
import { grupos, rutas, rutaDe } from '../../config/rutas.js';
import { sitio } from '../../config/sitio.js';
import { useUnidadesBolsa } from '../../hooks/useCarrito.js';
import { useCarritoStore } from '../../stores/carrito.js';

// Menú superior, armado a partir de config/rutas.js.
// Efectos:
//  - En Inicio flota transparente sobre la portada (clase "sobre-hero").
//  - Al bajar la página cambia de fondo y se achica (clase "con-scroll").
//  - En celular se abre y cierra con el botón ☰ (clase "menu-abierto").
//  - Las páginas con "grupo" van dentro de un submenú (Comunidad, Ayudar).

// Submenú: se abre al pasar el mouse (computadora) o al tocarlo (celular y teclado)
function Submenu({ nombre, paginas, alNavegar }) {
  const { pathname } = useLocation();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  const activo = paginas.some((p) => pathname.startsWith(p.ruta));

  // Se cierra al tocar fuera o con Escape
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => !caja.current?.contains(e.target) && setAbierto(false);
    const escape = (e) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('keydown', escape);
    };
  }, [abierto]);

  return (
    <li className={`submenu${abierto ? ' abierto' : ''}`} ref={caja}
        onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setAbierto(true)}
        onMouseLeave={() => window.matchMedia('(hover: hover)').matches && setAbierto(false)}>
      <button type="button" className={`submenu-boton${activo ? ' actual' : ''}`} aria-expanded={abierto}
              onClick={() => setAbierto(!abierto)}>
        {nombre} <i className="fa-solid fa-chevron-down"></i>
      </button>
      <ul className="submenu-panel">
        {paginas.map((p) => (
          <li key={p.id}>
            <NavLink to={p.ruta} onClick={() => { setAbierto(false); alNavegar(); }}
                     className={({ isActive }) => (isActive ? 'actual' : undefined)}>
              <span className="submenu-icono"><i className={`fa-solid ${p.icono}`}></i></span>
              <span>
                <strong>{p.nombre}</strong>
                <small>{p.texto}</small>
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  );
}

export default function Menu() {
  const { pathname } = useLocation();
  const unidades = useUnidadesBolsa();
  const abrir = useCarritoStore((s) => s.abrir);
  const [conScroll, setConScroll] = useState(false);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const actualizar = () => setConScroll(window.scrollY > 40);
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
    return () => window.removeEventListener('scroll', actualizar);
  }, []);

  const clases = [
    'menu-navegacion',
    pathname === '/' && 'sobre-hero',            // la portada solo está en Inicio
    conScroll && 'con-scroll',
    abierto && 'menu-abierto',
  ].filter(Boolean).join(' ');

  const cerrar = () => setAbierto(false);

  // Cada grupo se dibuja una sola vez, donde aparece su primera página
  const enMenu = rutas.filter((r) => r.menu !== false);
  const elementos = enMenu.filter((r, i) => !r.grupo || enMenu.findIndex((x) => x.grupo === r.grupo) === i);

  return (
    <nav className={clases}>
      <div className="menu-contenido contenedor">
        {/* Al tocar cualquier enlace, el menú del celular se cierra solo */}
        <Link className="menu-logo" to="/" onClick={cerrar}>
          <Logo />
          <span className="menu-logo-texto">{sitio.nombre}</span>
        </Link>

        {(unidades > 0 || pathname === rutaDe('tienda')) && (
          <button type="button" className="menu-bolsa" onClick={() => { cerrar(); abrir(); }}
                  aria-label={`Abrir bolsa (${unidades} ${unidades === 1 ? 'producto' : 'productos'})`}>
            <i className="fa-solid fa-bag-shopping"></i>
            {unidades > 0 && <span key={unidades} className="menu-bolsa-numero">{unidades}</span>}
          </button>
        )}

        <button
          type="button"
          className="menu-boton"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          <i className={`fa-solid ${abierto ? 'fa-xmark' : 'fa-bars'}`}></i>
        </button>

        <ul className={abierto ? 'abierto' : undefined}>
          {elementos.map((r) => (r.grupo
            ? <Submenu key={r.grupo} nombre={grupos[r.grupo]} paginas={enMenu.filter((x) => x.grupo === r.grupo)} alNavegar={cerrar} />
            : (
              <li key={r.id}>
                {/* "end" solo en Inicio: así Mascotas queda marcado también en /mascotas/luna */}
                <NavLink to={r.ruta} end={r.ruta === '/'} onClick={cerrar}
                         className={({ isActive }) => (isActive ? 'actual' : undefined)}>
                  {r.nombre}
                </NavLink>
              </li>
            )))}
          {/* Botón destacado del test */}
          <li className="menu-cta-item">
            <NavLink to={rutaDe('test')} className="menu-cta" onClick={cerrar}>
              <i className="fa-solid fa-wand-magic-sparkles"></i> Haz el test
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
}
