import { Component } from 'react';

// Si un componente se rompe al dibujarse, en vez de quedar la pantalla en
// blanco se muestra este aviso. React solo permite capturar estos errores
// con un componente de clase (no existe un hook equivalente).
// En Layout.jsx va con key={ruta}: al cambiar de página se reinicia solo.
export default class ErrorPantalla extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Error al mostrar la página:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="error-pantalla">
        <span className="error-pantalla-icono" aria-hidden="true"><i className="fa-solid fa-bone"></i></span>
        <h1>¡Ups! Algo se rompió</h1>
        <p>Una huellita mordió un cable. Recarga la página; si vuelve a pasar, escríbenos y lo arreglamos.</p>
        <div className="error-pantalla-botones">
          <button type="button" className="boton boton-primario" onClick={() => window.location.reload()}>
            <i className="fa-solid fa-rotate-right"></i> Recargar
          </button>
          <a className="boton boton-contorno" href="/">Ir al inicio</a>
        </div>
      </section>
    );
  }
}
