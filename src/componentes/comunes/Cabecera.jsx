import { paginas } from '../../data/paginas.js';

// Cabecera de las páginas internas (ícono que flota, título y texto).
// Los textos salen de data/paginas.js:
//   <Cabecera pagina="faq" />
//   <Cabecera pagina="mascotas" contador="7 amigos esperando un hogar" />
// Con "contador", deja espacio abajo para la barra de filtros.
export default function Cabecera({ pagina, contador }) {
  const d = paginas[pagina]?.cabecera;
  if (!d) return null;

  return (
    <header className={`cabecera-pagina${d.contador ? ' cabecera-con-barra' : ''}`}>
      <div className="contenedor">
        <span className="cabecera-icono" aria-hidden="true"><i className={`fa-solid ${d.icono}`}></i></span>
        <h1>{d.titulo}</h1>
        <p>{d.texto}</p>
        {d.contador && (
          <span className="cabecera-contador">
            <i className="fa-solid fa-heart" aria-hidden="true"></i>{' '}
            <span>{contador}</span>
          </span>
        )}
      </div>
    </header>
  );
}
