import Portada from '../componentes/inicio/Portada.jsx';
import Cinta from '../componentes/inicio/Cinta.jsx';
import Estadisticas from '../componentes/inicio/Estadisticas.jsx';
import MascotasDestacadas from '../componentes/inicio/MascotasDestacadas.jsx';
import InvitacionTest from '../componentes/inicio/InvitacionTest.jsx';
import ProximaActividad from '../componentes/inicio/ProximaActividad.jsx';
import Historias from '../componentes/inicio/Historias.jsx';
import TiendaDestacada from '../componentes/inicio/TiendaDestacada.jsx';
import GuiasInicio from '../componentes/inicio/GuiasInicio.jsx';
import LlamadoAccion from '../componentes/inicio/LlamadoAccion.jsx';

export default function Inicio() {
  return (
    <>
      <title>Huellitas | Adopta una mascota</title>
      <meta name="description" content="Adopta un perro o un gato y cámbiale la vida. Conoce a las mascotas que buscan un hogar." />
      <Portada />
      <Estadisticas />
      <Cinta />
      <MascotasDestacadas limite={4} />
      <ProximaActividad />
      <InvitacionTest />
      <Historias limite={3} />
      <TiendaDestacada />
      <GuiasInicio />
      <LlamadoAccion />
    </>
  );
}
