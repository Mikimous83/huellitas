# 🐾 Huellitas — Adopción de mascotas (React)

Sitio web de una organización (ficticia) de adopción de perros y gatos rescatados en Lima.
Versión en **React**: es el mismo proyecto Huellitas (HTML, CSS y JavaScript), pasado a componentes de React.

## Cómo verlo

Necesita [Node.js](https://nodejs.org). En la terminal, dentro de la carpeta del proyecto:

```
npm install      ← solo la primera vez (descarga React y lo demás en node_modules/)
npm run dev      ← abre el sitio en http://localhost:5173 y se actualiza al guardar
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la versión final, lista para publicar, en `dist/` |
| `npm run preview` | Muestra esa versión final en el navegador |
| `npm run lint` | Revisa el código en busca de errores comunes (oxlint) |

## Tecnologías

- **React 19**: la interfaz, armada con componentes.
- **React Router**: las 6 páginas sin recargar el navegador.
- **Vite**: servidor de desarrollo y empaquetado.
- **CSS propio**, sin frameworks; Font Awesome y las fuentes, guardados en el proyecto (funciona sin internet).

## Estructura

```
├── index.html                  Única página HTML: React dibuja todo dentro de <div id="root">
├── public/                     Archivos que se sirven tal cual
│   ├── icon.svg
│   └── img/                    Fotos, recortes sin fondo y fondos de las mascotas
└── src/
    ├── main.jsx                Punto de entrada: arranca React y el router
    ├── App.jsx                 Qué página va en cada dirección
    ├── config/                 rutas.js (páginas del menú) y sitio.js (nombre, contacto, redes)
    ├── data/                   Mascotas, historias, estadísticas, textos de páginas, adopción, asistente
    ├── paginas/                Un componente por página (Inicio, Mascotas, ContactoPagina…)
    ├── componentes/
    │   ├── layout/             Menú, pie de página y logo (se repiten en todas las páginas)
    │   ├── inicio/             Portada animada, estadísticas, contador…
    │   ├── mascotas/           Tarjeta de mascota, barra de filtros y su lógica
    │   ├── testimonios/        Tarjetas de historias que giran
    │   ├── impacto/            Gráfico de barras, gráfico de dona y sección "Nuestro impacto"
    │   ├── adopcion/           Pasos, requisitos y preguntas frecuentes
    │   ├── contacto/           Datos de contacto y formulario de adopción
    │   ├── comunes/            Cabecera y cierre de las páginas internas
    │   └── asistente/          Asistente.jsx (lo visual) y cerebro.js (lo que entiende)
    ├── hooks/                  useFavoritos (favoritos compartidos) y useAlAparecer (animar al ver)
    ├── utils/                  Funciones pequeñas de apoyo
    ├── assets/                 Fuentes e íconos (Font Awesome)
    └── styles/                 style.css + base/ + components/ (un CSS por componente)
```

## Cómo cambiar el contenido

No hace falta tocar los componentes:

- **Agregar una mascota:** un bloque más en `src/data/mascotas.js` y su foto en `public/img/mascotas/`.
- **Teléfono, correo, redes:** `src/config/sitio.js`.
- **Cifras de los contadores y gráficos:** `src/data/estadisticas.js`.
- **Pasos, requisitos y preguntas:** `src/data/adopcion.js`.
- **Lo que responde el asistente:** `src/data/respuestas.js`.

## Notas

- Las cifras, testimonios y la mascota "Max" son **datos de ejemplo** para el proyecto.
- El formulario no envía datos a ningún servidor.
