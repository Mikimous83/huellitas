import Cabecera from '../componentes/comunes/Cabecera.jsx';
import Contacto from '../componentes/contacto/Contacto.jsx';

export default function ContactoPagina() {
  return (
    <>
      <title>Contacto y adopción | Huellitas</title>
      <Cabecera pagina="contacto" />
      <Contacto />
    </>
  );
}
