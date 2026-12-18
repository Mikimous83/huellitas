import { anclaDe, bloques } from './guias.js';

// Muestra el texto de una guía como párrafos, subtítulos y listas (sin HTML).
export default function TextoGuia({ texto }) {
  return (
    <div className="guia-texto">
      {bloques(texto).map((b, i) => {
        if (b.tipo === 'titulo') return <h2 key={i} id={anclaDe(b.texto)}>{b.texto}</h2>;
        if (b.tipo === 'lista') return <ul key={i}>{b.items.map((t) => <li key={t}>{t}</li>)}</ul>;
        return <p key={i}>{b.texto}</p>;
      })}
    </div>
  );
}
