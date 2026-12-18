# API de Huellitas

API hecha con **FastAPI** (Python). Guarda los datos en archivos JSON dentro de `datos/`.

## Arrancar

Necesitas dos terminales en la raíz del proyecto:

```bash
npm run api   # API en http://127.0.0.1:8000
npm run dev   # Web en http://localhost:5173
```

Documentación interactiva (puedes probar cada ruta desde el navegador):
**http://127.0.0.1:8000/docs**

En desarrollo la web no llama directo al puerto 8000: Vite reenvía `/api` y `/uploads`
a la API (ver `proxy` en `vite.config.js`). Si la API está apagada, la web sigue
funcionando con los datos de `src/data/`.

## Instalar en otra computadora

```bash
cd api
py -3.13 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env      # y completa ADMIN_PASSWORD y CLAVE_SECRETA
```

> En esta PC el comando `python` es el que trae Inkscape: usa `py -3.13`.

## Rutas

| Método | Ruta | Quién | Para qué |
|---|---|---|---|
| GET | `/api/mascotas` | público | Lista (sin las adoptadas). Filtros: `?especie=gato`, `?estado=reservado`, `?incluir_adoptadas=true` |
| GET | `/api/mascotas/{id}` | público | Ficha de una mascota |
| POST | `/api/mascotas` | admin | Agregar mascota |
| PUT | `/api/mascotas/{id}` | admin | Editar mascota |
| POST | `/api/mascotas/{id}/foto` | admin | Subir foto (JPG, PNG o WEBP, hasta 5 MB) |
| DELETE | `/api/mascotas/{id}` | admin | Eliminar mascota |
| POST | `/api/solicitudes` | público | Enviar solicitud de adopción (máx. 5 cada 10 min por persona) |
| GET | `/api/solicitudes` | admin | Ver solicitudes (`?estado=nueva`) |
| PATCH | `/api/solicitudes/{id}` | admin | Cambiar estado (`nueva`, `en_revision`, `aprobada`, `rechazada`) o nota |
| DELETE | `/api/solicitudes/{id}` | admin | Eliminar solicitud |
| GET | `/api/testimonios` | público | Casos de éxito |
| POST / PUT / DELETE | `/api/testimonios[/{id}]` | admin | Administrar casos de éxito |
| POST | `/api/testimonios/{id}/foto` | admin | Subir foto de la historia |
| POST | `/api/club` | público | Unirse al Club o apadrinar (máx. 5 cada 10 min) |
| GET / PATCH / DELETE | `/api/club[/{id}]` | admin | Inscripciones (`nueva`, `contactado`, `activa`, `baja`) |
| GET | `/api/reportes` | público | Avisos de perdidos y encontrados **ya aprobados** |
| POST | `/api/reportes` | público | Enviar aviso con foto (formulario multipart). Queda `pendiente` hasta aprobarlo |
| GET | `/api/reportes/todos` | admin | Todos los avisos, también los pendientes |
| PATCH / DELETE | `/api/reportes/{id}` | admin | `publicado`, `resuelto`, `rechazado` o eliminar |
| GET | `/api/visitas/horarios/{mascota}` | público | Días (sin domingos ni feriados) y horas libres para visitar a una mascota |
| POST | `/api/visitas` | público | Agendar visita (máx. 3 cada 30 min). **409** si el horario ya lo tomó otra persona |
| GET / PATCH / DELETE | `/api/visitas[/{id}]` | admin | `pendiente`, `confirmada`, `realizada`, `cancelada` (cancelar libera el horario) |
| POST | `/api/rescates` | público | Rescatista publica un animal con foto (multipart, máx. 3 por hora). Queda `pendiente` |
| GET | `/api/rescates` | admin | Rescates enviados |
| POST | `/api/rescates/{id}/aprobar` | admin | Crea la ficha en Mascotas con origen "comunidad" (**409** si ya estaba publicado) |
| PATCH / DELETE | `/api/rescates/{id}` | admin | Rechazar, anotar o eliminar el envío |
| POST | `/api/boletin` | público | Suscribirse al boletín (**409** si el correo ya está) |
| GET / DELETE | `/api/boletin[/{id}]` | admin | Suscriptores |
| GET | `/api/boletin/exportar` | admin | Descargar suscriptores en CSV (abre bien en Excel) |
| GET | `/api/estadisticas` | público | Cifras en vivo (adopciones por año y especie, mascotas esperando) |
| GET | `/api/eventos` | público | Actividades (próximas primero, luego las pasadas) |
| GET | `/api/productos` | público | Tienda solidaria (agotados al final; `precio_anterior` = oferta, `destacado` = sale en Inicio) |
| GET | `/api/aliados` | público | Aliados |
| GET | `/api/guias` | público | Guías (las más nuevas primero). El id sale del título: `/api/guias/primera-semana-en-casa` |
| GET | `/api/lugares` | público | Directorio de veterinarias, servicios y lugares pet friendly |
| GET | `/api/{eventos,productos,aliados,guias,lugares}/{id}` | público | Ver uno |
| POST / PUT / DELETE | `/api/{eventos,productos,aliados,guias,lugares}[/{id}]` | admin | Administrar |
| POST | `/api/{eventos,productos,aliados,guias,lugares}/{id}/foto` | admin | Subir foto o logo |
| POST | `/api/auth/login` | público | `{ "password": "..." }` → token para las rutas de admin |
| GET | `/api/auth/resumen` | admin | Pendientes (solicitudes, visitas, rescates, club, avisos por revisar) |

Horarios de visita y feriados: `VISITA_HORAS`, `VISITA_DIAS` y `FERIADOS` en `config.py`.

Las rutas de **admin** piden la cabecera `Authorization: Bearer <token>`.
El panel de la web (`/admin`) ya lo hace por ti.

## Errores

Todos los errores responden con el mismo formato:

```json
{ "error": { "estado": 422, "mensaje": "Revisa los datos enviados.", "campos": { "telefono": "Debe ser un celular de 9 dígitos que empiece con 9" } } }
```

| Código | Cuándo |
|---|---|
| 400 | El cuerpo no es un JSON válido |
| 401 | Ruta de admin sin sesión o con la sesión vencida |
| 403 | Acción no permitida (por ejemplo, adoptar una mascota que es solo para apadrinar) |
| 404 | La ruta o el registro no existe |
| 405 | Método no permitido en esa ruta |
| 413 / 415 | Foto de más de 5 MB / archivo que no es JPG, PNG o WEBP |
| 422 | Datos que no cumplen las reglas; `campos` dice qué falló en cada uno (en español) |
| 429 | Demasiados intentos seguidos; la cabecera `Retry-After` dice cuántos segundos esperar |
| 500 | Error inesperado; trae `referencia` para buscarlo en la consola de la API |
| 503 | Mantenimiento: pon `MANTENIMIENTO=1` en `.env` y reinicia la API |

La web traduce cada código a un mensaje claro (`src/servicios/api.js`) y reintenta sola
las lecturas cuando el servidor no responde (502, 503, 504 o sin conexión).

> Los límites de intentos cuentan por IP. Si publicas la API detrás de un proxy (Nginx,
> Render, etc.), arráncala con `--proxy-headers` para que vea la IP real de cada visitante.

## Archivos

```
api/
├── main.py           arranque, CORS y rutas
├── config.py         lee el .env
├── modelos.py        validación de datos (Pydantic)
├── almacen.py        lectura y escritura de los JSON
├── seguridad.py      login, token y límite de intentos
├── fotos.py          subida de fotos
├── rutas/            una ruta por tema
├── datos/            mascotas.json, solicitudes.json, testimonios.json
└── uploads/          fotos subidas desde el panel
```

Los JSON de `datos/` son la "base de datos": haz una copia de esa carpeta antes de
probar cambios grandes.
