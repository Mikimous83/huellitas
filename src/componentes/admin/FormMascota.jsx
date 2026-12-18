import { useState } from 'react';
import { useVistaPrevia } from './useVistaPrevia.js';
import AvisoError from '../comunes/AvisoError.jsx';
import ErrorCampo from '../comunes/ErrorCampo.jsx';
import { archivo } from '../../utils/archivo.js';

// Formulario para agregar o editar una mascota.
// alGuardar(datos, foto) recibe los datos ya armados y, si se eligió, el archivo de la foto.
const vacia = {
  nombre: '', especie: 'perro', sexo: 'Hembra', edad: '', tamano: 'Mediano', estado: 'disponible',
  raza: '', peso: null, pelaje: null, modalidad: 'adopcion', notas: '',
  descripcion: '', historia: '', imagen: '', recorte: null, fondo: null, portada: null,
  personalidad: { energia: 3, carino: 3, independencia: 3 },
  salud: { vacunado: true, desparasitado: true, esterilizado: false },
  convive: { ninos: null, perros: null, gatos: null },
  gustos: [],
};

// Convivencia: sí / no / aún no se ha probado (null)
const OPCIONES_CONVIVE = [['si', '¡Sí!', true], ['no', 'Mejor no', false], ['?', 'No probado', null]];

function Convive({ valores, alCambiar }) {
  return (
    <div className="admin-convive">
      {[['ninos', 'Niños'], ['perros', 'Perros'], ['gatos', 'Gatos']].map(([clave, texto]) => (
        <label key={clave}>
          <span>{texto}</span>
          <select value={OPCIONES_CONVIVE.find(([, , v]) => v === valores[clave])?.[0] ?? '?'}
                  onChange={(e) => alCambiar('convive', clave, OPCIONES_CONVIVE.find(([id]) => id === e.target.value)[2])}>
            {OPCIONES_CONVIVE.map(([id, t]) => <option key={id} value={id}>{t}</option>)}
          </select>
        </label>
      ))}
    </div>
  );
}

const rasgos = [
  ['energia', 'Energía', 'Tranquilo', 'Imparable'],
  ['carino', 'Cariño', 'Reservado', 'Pegajoso'],
  ['independencia', 'Independencia', 'Te necesita', 'Independiente'],
];

function Opciones({ nombre, valor, opciones, alCambiar }) {
  return (
    <div className="admin-opciones" role="radiogroup" aria-label={nombre}>
      {opciones.map((o) => (
        <label key={o} className={valor === o ? 'activa' : undefined}>
          <input type="radio" name={nombre} value={o} checked={valor === o} onChange={() => alCambiar(o)} />
          {o}
        </label>
      ))}
    </div>
  );
}

function Casillas({ grupo, textos, valores, alCambiar }) {
  return (
    <div className="admin-casillas">
      {Object.entries(textos).map(([clave, texto]) => (
        <label key={clave}>
          <input type="checkbox" checked={valores[clave]} onChange={(e) => alCambiar(grupo, clave, e.target.checked)} />
          {texto}
        </label>
      ))}
    </div>
  );
}

export default function FormMascota({ inicial, alGuardar, alCancelar }) {
  const [m, setM] = useState(() => ({ ...vacia, ...inicial }));
  const [gustos, setGustos] = useState((inicial?.gustos ?? []).join(', '));
  const [foto, setFoto] = useState(null);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const errores = error?.campos ?? {};
  const invalido = (c) => (errores[c] ? { 'aria-invalid': true, 'aria-describedby': `error-${c}` } : {});

  const poner = (clave, valor) => setM((x) => ({ ...x, [clave]: valor }));
  const ponerEn = (grupo, clave, valor) => setM((x) => ({ ...x, [grupo]: { ...x[grupo], [clave]: valor } }));

  const vistaPrevia = useVistaPrevia(foto) || archivo(m.imagen);

  const guardar = async (e) => {
    e.preventDefault();
    if (!m.imagen && !foto) {
      setError({ message: 'Agrega una foto de la mascota.', estado: 422 });
      return;
    }
    setGuardando(true);
    setError(null);
    try {
      const { id: _id, ...datos } = m;
      await alGuardar({ ...datos, gustos: gustos.split(',').map((g) => g.trim()).filter(Boolean) }, foto);
    } catch (err) {
      setError(err);
      setGuardando(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={guardar}>
      <div className="admin-form-foto">
        {vistaPrevia
          ? <img src={vistaPrevia} alt="Vista previa" />
          : <div className="admin-sin-foto"><i className="fa-solid fa-camera"></i></div>}
        <label className="boton boton-contorno">
          <i className="fa-solid fa-upload"></i> {vistaPrevia ? 'Cambiar foto' : 'Subir foto'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden
                 onChange={(e) => setFoto(e.target.files[0] ?? null)} />
        </label>
        <small>JPG, PNG o WEBP de hasta 5 MB. Mejor cuadrada.</small>
        {m.recorte && foto && <small className="admin-nota">Al cambiar la foto se quita el efecto de "salir del marco" (era de la foto anterior).</small>}
      </div>

      <div className="admin-form-datos">
        <div className="admin-fila">
          <label className="admin-campo">
            <span>Nombre</span>
            <input value={m.nombre} onChange={(e) => poner('nombre', e.target.value)} required minLength={2} maxLength={40} />
          </label>
          <label className="admin-campo">
            <span>Edad</span>
            <input value={m.edad} onChange={(e) => poner('edad', e.target.value)} placeholder="Ej. 2 años, 6 meses" required maxLength={30} />
          </label>
        </div>

        <div className="admin-fila">
          <div className="admin-campo"><span>Especie</span>
            <Opciones nombre="especie" valor={m.especie} opciones={['perro', 'gato']} alCambiar={(v) => poner('especie', v)} />
          </div>
          <div className="admin-campo"><span>Sexo</span>
            <Opciones nombre="sexo" valor={m.sexo} opciones={['Hembra', 'Macho']} alCambiar={(v) => poner('sexo', v)} />
          </div>
        </div>

        <div className="admin-fila">
          <div className="admin-campo"><span>Tamaño</span>
            <Opciones nombre="tamano" valor={m.tamano} opciones={['Pequeño', 'Mediano', 'Grande']} alCambiar={(v) => poner('tamano', v)} />
          </div>
          <div className="admin-campo"><span>Estado</span>
            <Opciones nombre="estado" valor={m.estado} opciones={['disponible', 'reservado', 'adoptado']} alCambiar={(v) => poner('estado', v)} />
          </div>
        </div>

        <div className="admin-fila">
          <label className="admin-campo">
            <span>Raza <small>(o "Mestizo")</small></span>
            <input value={m.raza ?? ''} onChange={(e) => poner('raza', e.target.value)} maxLength={40} {...invalido('raza')} />
            <ErrorCampo errores={errores} campo="raza" />
          </label>
          <label className="admin-campo">
            <span>Peso (kg)</span>
            <input type="number" min="0.1" max="100" step="0.1" value={m.peso ?? ''}
                   onChange={(e) => poner('peso', e.target.value === '' ? null : Number(e.target.value))} {...invalido('peso')} />
            <ErrorCampo errores={errores} campo="peso" />
          </label>
        </div>

        <div className="admin-fila">
          <div className="admin-campo"><span>Pelaje</span>
            <Opciones nombre="pelaje" valor={m.pelaje ?? 'sin dato'} opciones={['corto', 'largo', 'sin dato']}
                      alCambiar={(v) => poner('pelaje', v === 'sin dato' ? null : v)} />
          </div>
          <div className="admin-campo"><span>¿Se da en adopción?</span>
            <Opciones nombre="modalidad" valor={m.modalidad === 'apadrinamiento' ? 'solo apadrinar' : 'en adopción'}
                      opciones={['en adopción', 'solo apadrinar']}
                      alCambiar={(v) => poner('modalidad', v === 'solo apadrinar' ? 'apadrinamiento' : 'adopcion')} />
          </div>
        </div>

        <label className="admin-campo">
          <span>Descripción corta <small>(se ve en la tarjeta)</small></span>
          <input value={m.descripcion} onChange={(e) => poner('descripcion', e.target.value)} required minLength={10} maxLength={200} {...invalido('descripcion')} />
          <ErrorCampo errores={errores} campo="descripcion" />
        </label>

        <label className="admin-campo">
          <span>Su historia <small>(se ve en su ficha)</small></span>
          <textarea rows="4" value={m.historia} onChange={(e) => poner('historia', e.target.value)} maxLength={1500} />
        </label>

        <label className="admin-campo">
          <span>Ten en cuenta <small>(algo que la familia debe saber, opcional)</small></span>
          <input value={m.notas ?? ''} onChange={(e) => poner('notas', e.target.value)} maxLength={300}
                 placeholder="Ej. Necesita unos días para tomar confianza" />
        </label>

        <label className="admin-campo">
          <span>Le encanta <small>(separado por comas)</small></span>
          <input value={gustos} onChange={(e) => setGustos(e.target.value)} placeholder="Pelotas, Paseos largos, Siestas al sol" />
        </label>

        <fieldset className="admin-grupo">
          <legend>Personalidad</legend>
          {rasgos.map(([clave, texto, bajo, alto]) => (
            <label key={clave} className="admin-rango">
              <span>{texto} <strong>{m.personalidad[clave]}/5</strong></span>
              <input type="range" min="1" max="5" value={m.personalidad[clave]}
                     onChange={(e) => ponerEn('personalidad', clave, Number(e.target.value))} />
              <small><span>{bajo}</span><span>{alto}</span></small>
            </label>
          ))}
        </fieldset>

        <div className="admin-fila">
          <fieldset className="admin-grupo">
            <legend>Salud</legend>
            <Casillas grupo="salud" valores={m.salud} alCambiar={ponerEn}
                      textos={{ vacunado: 'Vacunado', desparasitado: 'Desparasitado', esterilizado: 'Esterilizado' }} />
          </fieldset>
          <fieldset className="admin-grupo">
            <legend>Se lleva bien con</legend>
            <Convive valores={m.convive} alCambiar={ponerEn} />
          </fieldset>
        </div>

        <AvisoError error={error} compacto />

        <div className="admin-acciones">
          <button type="button" className="boton boton-contorno" onClick={alCancelar}>Cancelar</button>
          <button type="submit" className="boton boton-primario" disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar mascota'}
          </button>
        </div>
      </div>
    </form>
  );
}
