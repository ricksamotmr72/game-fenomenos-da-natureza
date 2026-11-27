/* =====================================================================
   Fenômenos da Natureza — sistema de partículas
   ===================================================================== */
"use strict";

/* ---------------- Partículas ---------------- */
const P = [];
function addP(o) {
  if (P.length > 700) P.shift();
  P.push(Object.assign({ type: 'circle', x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, life: 1, decay: .02, size: 8, rot: 0, vr: 0, grow: 0, color: '#fff' }, o));
}
function sparkle(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), sp = rand(2, 6);
    addP({ type: 'sparkle', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: rand(8, 16), color: pick(['#fff', '#fff6a8', '#ffd93d']), decay: .03, drag: .95, vr: rand(-.1, .1) });
  }
}
function confetti(x, y, n = 60) {
  for (let i = 0; i < n; i++) {
    addP({ type: pick(['confetti', 'star', 'confetti', 'heart']), x: x + rand(-40, 40), y, vx: rand(-13, 13), vy: rand(-16, -3), g: .32, drag: .99,
      size: rand(12, 22), color: pick(COLORS), decay: rand(.008, .014), rot: rand(0, TAU), vr: rand(-.2, .2) });
  }
}
function updP(dt) {
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.vy += p.g * dt;
    if (p.drag) { const k = Math.pow(p.drag, dt); p.vx *= k; p.vy *= k; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.grow) p.size += p.grow * dt;
    p.life -= p.decay * dt;
    if (p.life <= 0 || p.y > V.y1 + 200 || p.y < V.y0 - 400) P.splice(i, 1);
  }
}
function drawBubble(x, y, r, t) {
  const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.7, 'rgba(200,235,255,.25)'); g.addColorStop(1, 'rgba(255,160,230,.6)');
  circle(x, y, r, g);
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ellipse(x - r * .38, y - r * .38, r * .22, r * .13, 'rgba(255,255,255,.95)', -.7);
}
function drawP(t) {
  for (const p of P) {
    ctx.save(); ctx.globalAlpha = clamp(p.life, 0, 1); ctx.translate(p.x, p.y);
    switch (p.type) {
      case 'star': ctx.rotate(p.rot); ctx.fillStyle = p.color; starPath(0, 0, p.size); ctx.fill(); break;
      case 'sparkle': ctx.rotate(p.rot); ctx.fillStyle = p.color; starPath(0, 0, p.size, 0, 4, .3); ctx.fill(); break;
      case 'heart': ctx.rotate(p.rot * .3); ctx.fillStyle = p.color; heartPath(0, 0, p.size); ctx.fill(); break;
      case 'confetti': ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); break;
      case 'bubble': drawBubble(Math.sin(t * 2 + p.size) * 4, 0, p.size, t); break;
      case 'smoke': circle(0, 0, p.size, p.color); break;
      case 'leaf': ctx.rotate(p.rot); ellipse(0, 0, p.size, p.size * .5, p.color); break;
      case 'streak': {
        ctx.strokeStyle = p.color; ctx.lineWidth = 6; ctx.lineCap = 'round';
        const L = p.size * (p.vx < 0 ? -1 : 1);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-L * .5, -10, -L, 0); ctx.stroke(); break;
      }
      case 'shoot': {
        const g = ctx.createLinearGradient(0, 0, -p.vx * 14, -p.vy * 14);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-p.vx * 14, -p.vy * 14); ctx.stroke();
        ctx.fillStyle = '#fff6a8'; starPath(0, 0, p.size); ctx.fill(); break;
      }
      case 'text': ctx.fillStyle = p.color; ctx.font = `bold ${p.size}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(p.txt, 0, 0); break;
      default: circle(0, 0, p.size, p.color);
    }
    ctx.restore();
  }
}

/* Nuvens de fundo que passeiam */
function mkClouds(n, y0, y1) {
  const a = []; for (let i = 0; i < n; i++) a.push({ x: rand(-200, 1800), y: rand(y0, y1), s: rand(.45, .8), sp: rand(.15, .4) });
  return a;
}
function updClouds(list, dt, extra = 0) {
  for (const c of list) {
    c.x += (c.sp + extra) * dt;
    if (c.x > V.x1 + 220) c.x = V.x0 - 200;
    if (c.x < V.x0 - 240) c.x = V.x1 + 200;
  }
}
function drawClouds(list, color = 'rgba(255,255,255,.92)') { for (const c of list) drawCloud(c.x, c.y, c.s, { color }); }

