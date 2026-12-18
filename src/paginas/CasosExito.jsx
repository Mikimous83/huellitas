import Cabecera from '../componentes/comunes/Cabecera.jsx';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import Testimonios from '../componentes/testimonios/Testimonios.jsx';
import SeccionImpacto from '../componentes/impacto/SeccionImpacto.jsx';

export default function CasosExito() {
  return (
    <>
      <title>Casos de éxito | Huellitas</title>
      <Cabecera pagina="casos-exito" />
      <section className="seccion">
        <div className="contenedor">
          <Testimonios />
        </div>
      </section>
      <SeccionImpacto />
      <LlamadoFinal pagina="casos-exito" />
    </>
  );
}
