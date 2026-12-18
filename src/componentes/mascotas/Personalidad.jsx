import { useAlAparecer } from '../../hooks/useAlAparecer.js';

// Medidores de personalidad con huellitas que se "llenan" al aparecer en pantalla.
//   <Personalidad valores={{ energia: 4, carino: 5, independencia: 2 }} />
const rasgos = [
  { clave: 'energia', texto: 'Energía', icono: 'fa-bolt', bajo: 'Tranquilo', alto: 'Imparable' },
  { clave: 'carino', texto: 'Cariño', icono: 'fa-heart', bajo: 'Reservado', alto: 'Pegajoso' },
  { clave: 'independencia', texto: 'Independencia', icono: 'fa-feather', bajo: 'Te necesita cerca', alto: 'Muy independiente' },
];

export default function Personalidad({ valores }) {
  const [ref, visible] = useAlAparecer({ threshold: 0.3 });
  if (!valores) return null;

  return (
    <ul className={`personalidad${visible ? ' visible' : ''}`} ref={ref}>
      {rasgos.map((r) => {
        const valor = valores[r.clave] ?? 0;
        return (
          <li key={r.clave}>
            <div className="personalidad-titulo">
              <span><i className={`fa-solid ${r.icono}`}></i> {r.texto}</span>
              <small>{valor <= 2 ? r.bajo : valor >= 4 ? r.alto : 'Equilibrado'}</small>
            </div>
            <div className="huellas" role="img" aria-label={`${r.texto}: ${valor} de 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} className={`fa-solid fa-paw${n <= valor ? ' llena' : ''}`} style={{ '--i': n }}></i>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
