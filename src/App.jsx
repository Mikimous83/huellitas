import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './componentes/layout/Layout.jsx';
import Inicio from './paginas/Inicio.jsx';
import Mascotas from './paginas/Mascotas.jsx';
import DetalleMascota from './paginas/DetalleMascota.jsx';
import ComoAdoptar from './paginas/ComoAdoptar.jsx';
import CasosExito from './paginas/CasosExito.jsx';
import PreguntasFrecuentes from './paginas/PreguntasFrecuentes.jsx';
import ContactoPagina from './paginas/ContactoPagina.jsx';
import TestCompatibilidad from './paginas/TestCompatibilidad.jsx';
import Ayudar from './paginas/Ayudar.jsx';
import Club from './paginas/Club.jsx';
import Perdidos from './paginas/Perdidos.jsx';
import Actividades from './paginas/Actividades.jsx';
import Tienda from './paginas/Tienda.jsx';
import PublicarRescate from './paginas/PublicarRescate.jsx';
import Guias from './paginas/Guias.jsx';
import DetalleGuia from './paginas/DetalleGuia.jsx';
import Directorio from './paginas/Directorio.jsx';
// El panel solo lo usa el refugio: se descarga aparte, así la web pública carga más rápido
const Admin = lazy(() => import('./paginas/Admin.jsx'));
import ErrorPantalla from './componentes/layout/ErrorPantalla.jsx';
import NoEncontrada from './paginas/NoEncontrada.jsx';
import ProveedorDatos from './hooks/ProveedorDatos.jsx';
import ProveedorFavoritos from './hooks/ProveedorFavoritos.jsx';
import ProveedorCarrito from './hooks/ProveedorCarrito.jsx';

// Qué página se muestra en cada dirección (deben coincidir con config/rutas.js).
// Las páginas públicas usan el mismo Layout: menú arriba, pie abajo y el asistente.
// El panel /admin va aparte, con su propio diseño.
// ProveedorDatos trae las mascotas y las historias de la API (ver hooks/);
// ProveedorCarrito, el catálogo de la tienda y la bolsa.
export default function App() {
  return (
    <ProveedorDatos>
      <ProveedorFavoritos>
        <ProveedorCarrito>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Inicio />} />
              <Route path="/mascotas" element={<Mascotas />} />
              <Route path="/mascotas/:id" element={<DetalleMascota />} />
              <Route path="/como-adoptar" element={<ComoAdoptar />} />
              <Route path="/casos-exito" element={<CasosExito />} />
              <Route path="/ayudar" element={<Ayudar />} />
              <Route path="/club" element={<Club />} />
              <Route path="/perdidos" element={<Perdidos />} />
              <Route path="/actividades" element={<Actividades />} />
              <Route path="/tienda" element={<Tienda />} />
              <Route path="/publicar-rescate" element={<PublicarRescate />} />
              <Route path="/guias" element={<Guias />} />
              <Route path="/guias/:id" element={<DetalleGuia />} />
              <Route path="/directorio" element={<Directorio />} />
              <Route path="/faq" element={<PreguntasFrecuentes />} />
              <Route path="/contacto" element={<ContactoPagina />} />
              <Route path="/test" element={<TestCompatibilidad />} />
              <Route path="*" element={<NoEncontrada />} />
            </Route>
            <Route path="/admin" element={(
              <ErrorPantalla>
                <Suspense fallback={<p className="admin-cargando">Cargando el panel…</p>}>
                  <Admin />
                </Suspense>
              </ErrorPantalla>
            )} />
          </Routes>
        </ProveedorCarrito>
      </ProveedorFavoritos>
    </ProveedorDatos>
  );
}
