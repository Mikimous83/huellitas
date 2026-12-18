import { Link, useSearchParams } from 'react-router';
import Cabecera from '../componentes/comunes/Cabecera.jsx';
import LlamadoFinal from '../componentes/comunes/LlamadoFinal.jsx';
import BarraFiltros from '../componentes/mascotas/BarraFiltros.jsx';
import TarjetaMascota from '../componentes/mascotas/TarjetaMascota.jsx';
import { cumpleFiltros, escribirFiltros, leerFiltros, textoContador } from '../componentes/mascotas/filtrarMascotas.js';
import { useFavoritos } from '../hooks/useFavoritos.js';
import { useDatos } from '../hooks/useDatos.js';
import { rutaDe } from '../config/rutas.js';

// Página Mascotas: cabecera con contador, filtros y todas las tarjetas.
// Los filtros viven en la dirección (/mascotas?especie=gato) → se pueden compartir.
export default function Mascotas() {
  const [parametros, setParametros] = useSearchParams();
  const filtros = leerFiltros(parametros);
  const { favoritos } = useFavoritos();
  const { mascotas } = useDatos();

  // replace: escribir en el buscador no llena el historial del navegador
  const cambiarFiltros = (nuevos) => setParametros(escribirFiltros(nuevos), { replace: true });

  const lista = mascotas.filter((m) => cumpleFiltros(m, filtros, favoritos));
  const cantidadFavoritos = mascotas.filter((m) => favoritos.includes(m.id)).length;

  return (
    <>
      <title>Mascotas disponibles | Huellitas</title>
      <meta name="description" content="Perros y gatos rescatados, vacunados y listos para adoptar en Lima. Filtra por especie, tamaño y carácter." />
      <Cabecera pagina="mascotas" contador={textoContador(lista, filtros)} />

      <section className="seccion seccion-mascotas">
        <div className="contenedor">
          <BarraFiltros filtros={filtros} alCambiar={cambiarFiltros} cantidadFavoritos={cantidadFavoritos} />

          {/* Atajo al test para quien no sabe cuál elegir */}
          <Link className="aviso-test" to={rutaDe('test')}>
            <span className="aviso-test-icono" aria-hidden="true"><i className="fa-solid fa-wand-magic-sparkles"></i></span>
            <span><strong>¿No sabes a quién elegir?</strong> Haz el test de 1 minuto y descubre tu mascota ideal.</span>
            <i className="fa-solid fa-arrow-right"></i>
          </Link>

          <div className="mascotas-grid">
            {lista.length > 0
              ? lista.map((m, i) => <TarjetaMascota key={m.id} mascota={m} orden={i} />)
              : (
                <div className="sin-resultados">
                  <span className="sin-resultados-icono" aria-hidden="true"><i className="fa-solid fa-magnifying-glass"></i></span>
                  <p>
                    {filtros.soloFavoritos
                      ? <>Aún no tienes favoritos con estos filtros. Toca el <i className="fa-solid fa-heart"></i> de una mascota para guardarla.</>
                      : 'No hay mascotas con estos filtros por ahora.'}
                  </p>
                  <button type="button" className="boton boton-primario" onClick={() => cambiarFiltros(leerFiltros(new URLSearchParams()))}>
                    Ver todas
                  </button>
                </div>
              )}
          </div>
        </div>
      </section>

      <LlamadoFinal pagina="mascotas" />
    </>
  );
}
