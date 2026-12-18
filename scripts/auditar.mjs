// Auditoría Lighthouse del build de producción.
//
//   npm run build && npm run auditar
//
// Sirve dist/ con gzip y caché (como lo haría Vercel), pasa /api y /uploads a la
// API local (puerto 8000) y guarda los reportes en docs/lighthouse/.
import { createServer, request } from 'node:http';
import { readFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
import { spawn } from 'node:child_process';

import { existsSync } from 'node:fs';
import { setTimeout as esperar } from 'node:timers/promises';

// Asíncrono a propósito: con execFileSync el servidor de abajo quedaría congelado.
// En Windows Lighthouse a veces no cierra su Chrome al terminar, así que cuando el
// reporte ya está escrito se cierra el proceso (y sus hijos) desde aquí.
async function lighthouse(args, reporte) {
  const proceso = spawn('npx', args, { stdio: 'ignore', shell: process.platform === 'win32' });
  let termino = false;
  proceso.on('exit', () => { termino = true; });
  for (let s = 0; s < 180 && !termino; s++) {
    if (existsSync(reporte)) {
      await esperar(3000);
      break;
    }
    await esperar(1000);
  }
  if (!termino) {
    if (process.platform === 'win32') spawn('taskkill', ['/PID', String(proceso.pid), '/T', '/F'], { stdio: 'ignore' });
    else proceso.kill();
  }
  if (!existsSync(reporte)) throw new Error(`Lighthouse no generó ${reporte}`);
}

const DIST = join(import.meta.dirname, '..', 'dist');
const SALIDA = join(import.meta.dirname, '..', 'docs', 'lighthouse');
const PUERTO = 4180;
const RUTAS = { inicio: '/', mascotas: '/mascotas', detalle: '/mascotas/luna', tienda: '/tienda' };
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain',
};
const COMPRIMIBLES = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt']);

function aLaApi(req, res) {
  const ida = request({ host: '127.0.0.1', port: 8000, path: req.url, method: req.method, headers: req.headers }, (vuelta) => {
    res.writeHead(vuelta.statusCode, vuelta.headers);
    vuelta.pipe(res);
  });
  ida.on('error', () => res.writeHead(502).end());
  req.pipe(ida);
}

const servidor = createServer(async (req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (ruta.startsWith('/api') || ruta.startsWith('/uploads')) return aLaApi(req, res);

  let archivo = join(DIST, normalize(ruta));
  let contenido = await readFile(archivo).catch(() => null);
  if (!contenido) {
    // Ruta de React Router: se responde index.html (lo mismo que el rewrite de vercel.json)
    archivo = join(DIST, 'index.html');
    contenido = await readFile(archivo);
  }
  const ext = extname(archivo);
  const cabeceras = {
    'Content-Type': TIPOS[ext] ?? 'application/octet-stream',
    'Cache-Control': ruta.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  };
  if (COMPRIMIBLES.has(ext) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
    contenido = gzipSync(contenido);
    cabeceras['Content-Encoding'] = 'gzip';
  }
  res.writeHead(200, cabeceras).end(contenido);
});

await new Promise((listo) => servidor.listen(PUERTO, '127.0.0.1', listo));
await mkdir(SALIDA, { recursive: true });

const resumen = [];
for (const [nombre, ruta] of Object.entries(RUTAS)) {
  for (const equipo of ['movil', 'escritorio']) {
    const destino = join(SALIDA, `${nombre}-${equipo}`);
    await rm(`${destino}.report.json`, { force: true });
    console.log(`Auditando ${ruta} (${equipo})…`);
    await lighthouse([
      '--yes', 'lighthouse@12', `http://127.0.0.1:${PUERTO}${ruta}`, '--quiet',
      '--chrome-flags=--headless=new', '--output=json', '--output=html', `--output-path=${destino}`,
      ...(equipo === 'escritorio' ? ['--preset=desktop'] : []),
    ], `${destino}.report.json`);

    const r = JSON.parse(await readFile(`${destino}.report.json`, 'utf8'));
    const puntaje = (c) => Math.round(r.categories[c].score * 100);
    resumen.push({
      pagina: nombre, equipo,
      rendimiento: puntaje('performance'), accesibilidad: puntaje('accessibility'),
      practicas: puntaje('best-practices'), seo: puntaje('seo'),
      lcp: r.audits['largest-contentful-paint'].displayValue,
      cls: r.audits['cumulative-layout-shift'].displayValue,
      tbt: r.audits['total-blocking-time'].displayValue,
    });
  }
}
servidor.close();

await writeFile(join(SALIDA, 'resumen.json'), JSON.stringify(resumen, null, 2));
console.table(resumen);
