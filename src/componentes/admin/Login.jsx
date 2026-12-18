import { useState } from 'react';
import { Link } from 'react-router';
import Logo from '../layout/Logo.jsx';
import AvisoError from '../comunes/AvisoError.jsx';
import { api } from '../../servicios/api.js';

// Pantalla de ingreso al panel. La contraseña está en api/.env (ADMIN_PASSWORD).
export default function Login({ alEntrar, aviso }) {
  const [password, setPassword] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const ingresar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const { token } = await api.login(password);
      alEntrar(token);
    } catch (err) {
      setError(err);
      setPassword('');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="admin-login">
      <title>Ingresar al panel | Huellitas</title>
      <meta name="robots" content="noindex" />
      <form className="admin-login-caja" onSubmit={ingresar}>
        <span className="admin-login-logo"><Logo /></span>
        <h1>Panel de Huellitas</h1>
        <p>Ingresa la contraseña de administración.</p>

        {aviso && <p className="admin-mensaje">{aviso}</p>}

        <label className="admin-campo">
          <span>Contraseña</span>
          <div className="admin-password">
            <input type={ver ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                   autoComplete="current-password" required autoFocus />
            <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              <i className={`fa-solid ${ver ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            </button>
          </div>
        </label>

        <AvisoError error={error} compacto />

        <button type="submit" className="boton boton-primario boton-bloque" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
        <Link className="admin-volver" to="/"><i className="fa-solid fa-arrow-left"></i> Volver a la web</Link>
      </form>
    </div>
  );
}
