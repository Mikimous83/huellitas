// Lluvia de confeti con huellitas y corazones (sin librerías).
//   lanzarConfeti();                       → desde el centro de arriba
//   lanzarConfeti({ x: 0.5, y: 0.6 });     → desde un punto (0 a 1 del ancho/alto)
// Dibuja en un <canvas> temporal que se borra solo al terminar.
// Si la persona prefiere menos movimiento, no hace nada.
const COLORES = ['#ff7a59', '#ffc857', '#22c55e', '#4fa3ff', '#ff5a8a', '#ffffff'];
const FORMAS = ['papel', 'papel', 'papel', 'huella', 'corazon'];

function dibujarHuella(ctx, t) {
  ctx.beginPath();
  ctx.ellipse(0, t * 0.25, t * 0.38, t * 0.3, 0, 0, Math.PI * 2);
  [[-0.38, -0.15], [-0.14, -0.42], [0.14, -0.42], [0.38, -0.15]].forEach(([x, y]) => {
    ctx.moveTo(x * t + t * 0.13, y * t);
    ctx.arc(x * t, y * t, t * 0.13, 0, Math.PI * 2);
  });
  ctx.fill();
}

function dibujarCorazon(ctx, t) {
  const s = t / 2;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.6);
  ctx.bezierCurveTo(-s * 1.2, -s * 0.2, -s * 0.5, -s * 1.1, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.5, -s * 1.1, s * 1.2, -s * 0.2, 0, s * 0.6);
  ctx.fill();
}

export function lanzarConfeti({ x = 0.5, y = 0.35, cantidad = 140 } = {}) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const lienzo = document.createElement('canvas');
  lienzo.className = 'confeti';
  lienzo.setAttribute('aria-hidden', 'true');
  const escala = window.devicePixelRatio || 1;
  lienzo.width = window.innerWidth * escala;
  lienzo.height = window.innerHeight * escala;
  document.body.appendChild(lienzo);
  const ctx = lienzo.getContext('2d');
  ctx.scale(escala, escala);

  const origenX = window.innerWidth * x;
  const origenY = window.innerHeight * y;

  const piezas = Array.from({ length: cantidad }, () => {
    const angulo = Math.random() * Math.PI * 2;
    const fuerza = 6 + Math.random() * 10;
    return {
      x: origenX,
      y: origenY,
      vx: Math.cos(angulo) * fuerza,
      vy: Math.sin(angulo) * fuerza - 7,
      giro: Math.random() * Math.PI,
      velGiro: (Math.random() - 0.5) * 0.3,
      tamano: 8 + Math.random() * 10,
      color: COLORES[Math.floor(Math.random() * COLORES.length)],
      forma: FORMAS[Math.floor(Math.random() * FORMAS.length)],
      vida: 1,
    };
  });

  let ultimo = performance.now();
  const paso = (ahora) => {
    const dt = Math.min((ahora - ultimo) / 16.67, 3);    // normaliza a 60 fps
    ultimo = ahora;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    let vivas = 0;
    piezas.forEach((p) => {
      p.vy += 0.35 * dt;              // gravedad
      p.vx *= 0.985;                  // roce del aire
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.giro += p.velGiro * dt;
      p.vida -= 0.006 * dt;
      if (p.vida <= 0 || p.y > window.innerHeight + 40) return;
      vivas += 1;

      ctx.save();
      ctx.globalAlpha = Math.min(1, p.vida * 2);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.giro);
      ctx.fillStyle = p.color;
      if (p.forma === 'huella') dibujarHuella(ctx, p.tamano * 1.3);
      else if (p.forma === 'corazon') dibujarCorazon(ctx, p.tamano * 1.4);
      else ctx.fillRect(-p.tamano / 2, -p.tamano / 4, p.tamano, p.tamano / 2);
      ctx.restore();
    });

    if (vivas > 0) requestAnimationFrame(paso);
    else lienzo.remove();
  };
  requestAnimationFrame(paso);
}
