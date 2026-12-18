# 🐾 Huellitas — adopción de mascotas rescatadas

[![CI](https://github.com/Mikimous83/huellitas/actions/workflows/ci.yml/badge.svg)](https://github.com/Mikimous83/huellitas/actions/workflows/ci.yml)

Plataforma web para dar en adopción perros y gatos rescatados en Lima. Une a los refugios con las familias: catálogo con filtros, test de compatibilidad, agenda de visitas **en tiempo real**, rescates de la comunidad, tienda solidaria, guías y un panel de administración.

Proyecto del **Grupo 01** · Ingeniería de Software, Ciclo V · Universidad Autónoma
Flores, Johan · Flores, Francisco · Morales, Josep — Docente: Jose Ramos Gonzales Calderon

## Tecnologías

| Capa | Herramientas |
|---|---|
| Interfaz | React 19 (hooks, `lazy`/`Suspense`, `useEffectEvent`), React Router 7, CSS propio Mobile First |
| Estado global | Zustand 5 (`persist` + selectores) para bolsa, favoritos y tiempo real; Context para los datos de la API |
| Tiempo real | WebSocket nativo (`/api/ws`) con reconexión y backoff |
| API | Python 3.13 · FastAPI · Pydantic v2 · Uvicorn · almacenamiento JSON con escritura atómica |
| Pruebas | Vitest + Testing Library + jsdom (web) · pytest + TestClient (API) · cobertura v8 / pytest-cov |
| Calidad | oxlint · Lighthouse (script `npm run auditar` y Lighthouse CI) |
| CI/CD | GitHub Actions → Vercel (web) y Render (API) |

## Instalación

Necesitas [Node.js 22+](https://nodejs.org) y [Python 3.13](https://www.python.org).

```bash
git clone https://github.com/Mikimous83/huellitas.git
cd huellitas
npm install

# API
cd api
python -m venv .venv
.venv\Scripts\activate          # en Linux/Mac: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env           # en Linux/Mac: cp .env.example .env  → completa ADMIN_PASSWORD y CLAVE_SECRETA
cd ..

npm run dev                      # web en http://localhost:5173 + API en http://localhost:8000
```

La documentación interactiva de la API queda en http://localhost:8000/docs.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta la web (Vite) y la API (Uvicorn) juntas |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run lint` | Revisa el código con oxlint |
| `npm test` | Corre las pruebas de la web (Vitest) |
| `npm run coverage` | Pruebas + reporte de cobertura en `coverage/` |
| `npm run auditar` | Lighthouse del build (móvil y escritorio) → `docs/lighthouse/` |
| `cd api && pytest --cov` | Pruebas de la API con cobertura |

## Arquitectura

```
React (Vite) ──fetch /api──▶ FastAPI ──▶ datos/*.json (candado + escritura atómica)
     ▲                          │
     └──── WebSocket /api/ws ◀──┘  avisos: visita, horario_libre, solicitud, rescate, adopción
```

```
src/
├── App.jsx            Rutas (Inicio carga al instante; el resto con lazy())
├── paginas/           19 páginas: Mascotas, Detalle, Tienda, Guías, Directorio, Admin…
├── componentes/       Componentes por sección (layout, mascotas, tienda, guías…)
├── stores/            Zustand: carrito, favoritos, tiempoReal
├── hooks/             useTiempoReal (WebSocket), useCarrito, ProveedorDatos (Context)…
├── servicios/api.js   Cliente HTTP: reintentos, timeouts, errores 4xx/5xx entendibles
└── pruebas/           Configuración de Vitest y prueba de todas las rutas
api/
├── main.py            App FastAPI, CORS, manejo de errores común
├── rutas/             73 endpoints (mascotas, visitas, solicitudes, rescates, ws…)
├── tiempo_real.py     Hub de WebSocket (difunde desde rutas síncronas)
└── tests/             pytest
```

Decisiones clave:

- **Zustand en vez de solo Context** para lo que cambia seguido (bolsa, favoritos): cada componente se suscribe solo a lo que usa, así un cambio no vuelve a renderizar toda la app.
- **WebSocket para horarios**: si otra persona reserva la hora que estás mirando, se marca ocupada al instante y se te avisa antes de enviar.
- **La web nunca queda en blanco**: si la API falla, se usan los datos locales y se muestran mensajes claros (sin conexión, 429 con tiempo de espera, 422 por campo).
- **Code splitting**: cada página se descarga cuando se visita.

## Calidad

- **Pruebas**: 58 en la web (unitarias, componentes, integración de todas las rutas) y 22 en la API (validación, seguridad, reglas de visitas, WebSocket).
- **Lighthouse**: los reportes HTML están en [`docs/lighthouse/`](docs/lighthouse/) y el resumen en `docs/lighthouse/resumen.json`.
- **Accesibilidad**: textos alternativos, nombres accesibles en botones, contraste AA en botones y etiquetas, áreas táctiles de 24 px, navegación con teclado y `prefers-reduced-motion`.

## Despliegue

**Web en Vercel**: importa el repositorio, framework *Vite*. Variable de entorno `VITE_API_URL` = URL de la API. `vercel.json` redirige cualquier ruta a `index.html`, así recargar `/mascotas/luna` no da 404.

**API en Render**: *New → Blueprint* con este repositorio (lee `render.yaml`). Completa `ADMIN_PASSWORD` y `CORS_ORIGENES` (la URL de Vercel). `CLAVE_SECRETA` se genera sola.

Cada push a `main` corre el CI (lint, pruebas con cobertura, build, pytest y Lighthouse); Vercel publica al terminar y Render despliega solo si los checks pasan.

## Seguridad

- Las claves van en `api/.env` (fuera de Git; ver `api/.env.example`).
- Sesiones del panel firmadas con HMAC y con vencimiento.
- Límite de intentos por IP en login y formularios (429 + `Retry-After`).
- Campo trampa contra bots y validación estricta con Pydantic.

## Créditos

Las fotos de mascotas son de [Pexels](https://www.pexels.com) (ver `public/img/mascotas/CREDITOS.txt`). Huellitas es una organización ficticia creada para el curso.
