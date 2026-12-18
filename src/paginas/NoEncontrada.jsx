import { Link } from 'react-router';

// Se muestra si la dirección no existe (por ejemplo /gatitos).
// Usa los mismos estilos que la cabecera de las páginas internas.
export default function NoEncontrada() {
  return (
    <>
      <title>Página no encontrada | Huellitas</title>
      <header className="cabecera-pagina">
        <div className="contenedor">
          <span className="cabecera-icono" aria-hidden="true"><i className="fa-solid fa-paw"></i></span>
          <h1>Error 404: página no encontrada</h1>
          <p>Parece que esta huellita se perdió. Vuelve al inicio para seguir buscando a tu mejor amigo.</p>
        </div>
      </header>
      <section className="seccion">
        <div className="contenedor centrado">
          <Link className="boton boton-primario boton-grande" to="/"><i className="fa-solid fa-house"></i> Volver al inicio</Link>
        </div>
      </section>
    </>
  );
}
