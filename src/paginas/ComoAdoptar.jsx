import Cabecera from '../componentes/comunes/Cabecera.jsx';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import Pasos from '../componentes/adopcion/Pasos.jsx';
import Requisitos from '../componentes/adopcion/Requisitos.jsx';

export default function ComoAdoptar() {
  return (
    <>
      <title>¿Cómo adoptar? | Huellitas</title>
      <Cabecera pagina="como-adoptar" />
      <Pasos />
      <Requisitos />
      <LlamadoFinal pagina="como-adoptar" />
    </>
  );
}
