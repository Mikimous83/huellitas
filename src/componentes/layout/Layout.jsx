import { Outlet, useLocation } from 'react-router';
import Menu from './Menu.jsx';
import PiePagina from './PiePagina.jsx';
import Boletin from './Boletin.jsx';
import IrAlCambiar from './IrAlCambiar.jsx';
import BarraProgreso from './BarraProgreso.jsx';
import ErrorPantalla from './ErrorPantalla.jsx';
import AvisoConexion from './AvisoConexion.jsx';
import Asistente from '../asistente/Asistente.jsx';
import Bolsa from '../tienda/Bolsa.jsx';

// Lo que se repite en TODAS las páginas: menú, pie y asistente.
// <Outlet /> es el lugar donde React Router pone la página actual.
export default function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <IrAlCambiar />
      <BarraProgreso />
      <Menu />
      <main>
        {/* Si la página se rompe, el menú y el pie siguen funcionando */}
        <ErrorPantalla key={pathname}>
          <Outlet />
        </ErrorPantalla>
      </main>
      <Boletin />
      <PiePagina />
      <Asistente />
      <Bolsa />
      <AvisoConexion />
    </>
  );
}
