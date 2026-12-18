import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './componentes/layout/Layout.jsx';
import ErrorPantalla from './componentes/layout/ErrorPantalla.jsx';
import Inicio from './paginas/Inicio.jsx';
import ProveedorDatos from './hooks/ProveedorDatos.jsx';
import { useCarritoStore } from './stores/carrito.js';
import { useTiempoReal } from './hooks/useTiempoReal.js';

// Inicio viene en el paquete principal (es lo primero que se ve: mejor LCP).
// El resto de páginas se descarga recién cuando se visitan (code splitting).
const Mascotas = lazy(() => import('./paginas/Mascotas.jsx'));
const DetalleMascota = lazy(() => import('./paginas/DetalleMascota.jsx'));
const ComoAdoptar = lazy(() => import('./paginas/ComoAdoptar.jsx'));
const CasosExito = lazy(() => import('./paginas/CasosExito.jsx'));
const PreguntasFrecuentes = lazy(() => import('./paginas/PreguntasFrecuentes.jsx'));
const ContactoPagina = lazy(() => import('./paginas/ContactoPagina.jsx'));
const TestCompatibilidad = lazy(() => import('./paginas/TestCompatibilidad.jsx'));
const Ayudar = lazy(() => import('./paginas/Ayudar.jsx'));
const Club = lazy(() => import('./paginas/Club.jsx'));
const Perdidos = lazy(() => import('./paginas/Perdidos.jsx'));
const Actividades = lazy(() => import('./paginas/Actividades.jsx'));
const Tienda = lazy(() => import('./paginas/Tienda.jsx'));
const PublicarRescate = lazy(() => import('./paginas/PublicarRescate.jsx'));
const Guias = lazy(() => import('./paginas/Guias.jsx'));
const DetalleGuia = lazy(() => import('./paginas/DetalleGuia.jsx'));
const Directorio = lazy(() => import('./paginas/Directorio.jsx'));
const NoEncontrada = lazy(() => import('./paginas/NoEncontrada.jsx'));
const Admin = lazy(() => import('./paginas/Admin.jsx'));

// Qué página se muestra en cada dirección (deben coincidir con config/rutas.js).
// Las páginas públicas usan el mismo Layout: menú arriba, pie abajo y el asistente.
// ProveedorDatos trae mascotas e historias de la API; favoritos y bolsa viven en Zustand (stores/).
export default function App() {
  const cargarCatalogo = useCarritoStore((s) => s.cargarCatalogo);
  useEffect(() => { cargarCatalogo(); }, [cargarCatalogo]);
  useTiempoReal();

  return (
    <ProveedorDatos>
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
    </ProveedorDatos>
  );
}
