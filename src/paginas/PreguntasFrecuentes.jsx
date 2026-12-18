import Cabecera from '../componentes/comunes/Cabecera.jsx';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import Preguntas from '../componentes/adopcion/Preguntas.jsx';

export default function PreguntasFrecuentes() {
  return (
    <>
      <title>Preguntas frecuentes | Huellitas</title>
      <Cabecera pagina="faq" />
      <Preguntas />
      <LlamadoFinal pagina="faq" />
    </>
  );
}
