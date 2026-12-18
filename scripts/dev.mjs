// npm run dev → arranca la API (Python) y la web (Vite) juntas, en una sola terminal.
// Si la API ya está corriendo en otra terminal, solo arranca la web.
// Ctrl + C cierra las dos.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';

const PUERTO_API = 8000;
const COLORES = { api: '\x1b[35m', web: '\x1b[36m' };
const procesos = [];

const ocupado = (puerto) => new Promise((resolver) => {
  const prueba = net.connect(puerto, '127.0.0.1');
  prueba.once('connect', () => { prueba.end(); resolver(true); });
  prueba.once('error', () => resolver(false));
});

function arrancar(nombre, comando) {
  const proceso = spawn(comando, { shell: true, stdio: ['inherit', 'pipe', 'pipe'] });
  const prefijo = `${COLORES[nombre]}[${nombre}]\x1b[0m `;
  const mostrar = (salida) => (datos) => {
    for (const linea of datos.toString().split(/\r?\n/)) if (linea.trim()) salida.write(prefijo + linea + '\n');
  };
  proceso.stdout.on('data', mostrar(process.stdout));
  proceso.stderr.on('data', mostrar(process.stderr));
  proceso.on('exit', (codigo) => {
    if (codigo) console.log(`${prefijo}se cerró con código ${codigo}`);
  });
  procesos.push(proceso);
  return proceso;
}

function cerrarTodo() {
  for (const p of procesos) {
    if (p.exitCode !== null) continue;
    // En Windows hay que cerrar el árbol completo (uvicorn --reload abre otro proceso)
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { stdio: 'ignore' });
    else p.kill('SIGINT');
  }
  setTimeout(() => process.exit(0), 300);
}

process.on('SIGINT', cerrarTodo);
process.on('SIGTERM', cerrarTodo);

if (await ocupado(PUERTO_API)) {
  console.log(`La API ya está encendida en el puerto ${PUERTO_API}: solo arranco la web.`);
} else if (!existsSync('api/.venv')) {
  console.log('No encuentro api/.venv: la web usará los datos locales. (Instrucciones en api/README.md)');
} else {
  arrancar('api', 'npm run api');
}
// Sin la web no tiene sentido dejar la API sola encendida
arrancar('web', 'npm run dev:web').on('exit', cerrarTodo);
