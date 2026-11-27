/* =====================================================================
   Fenômenos da Natureza — primitivas e desenhos da natureza
   ===================================================================== */
"use strict";

/* ---------------- Primitivas de desenho ---------------- */
function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function ellipse(x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function rrPath(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function rr(x, y, w, h, r, fill) { ctx.beginPath(); rrPath(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function starPath(x, y, r, rot = 0, n = 5, inner = .5) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r * inner : r, a = rot + i * Math.PI / n - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
}
function heartPath(x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * .45);
  ctx.bezierCurveTo(x - s * 1.1, y - s * .2, x - s * .45, y - s * 1, x, y - s * .4);
  ctx.bezierCurveTo(x + s * .45, y - s * 1, x + s * 1.1, y - s * .2, x, y + s * .45);
  ctx.closePath();
}
function qpt(x0, y0, cx, cy, x1, y1, u) {
  const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
  return [a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1];
}
function skyGrad(top, bottom, endY = 800) {
  const g = ctx.createLinearGradient(0, V.y0, 0, endY);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0);
}
function groundPath(fn, fill) {
  ctx.beginPath(); ctx.moveTo(V.x0 - 10, V.y1 + 10);
  for (let x = V.x0 - 10; x <= V.x1 + 30; x += 20) ctx.lineTo(x, fn(x));
  ctx.lineTo(V.x1 + 30, V.y1 + 10); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function wave(y0, amp, len, speed, fill, t, off) {
  groundPath(x => y0 + Math.sin(x / len + t * speed + off) * amp, fill);
}

/* Rostinho fofo (usado em sol, nuvens, flores, vulcão...) */
function face(x, y, s, o = {}) {
  const mood = o.mood || 'happy', ex = 20 * s, ey = y - 6 * s, ink = '#3b2b2b';
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 4.5 * s;
  for (const sx of [-1, 1]) {
    const X = x + sx * ex;
    if (mood === 'sleep') { ctx.beginPath(); ctx.arc(X, ey - 2 * s, 7 * s, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
    else if (o.blink || mood === 'content') { ctx.beginPath(); ctx.arc(X, ey + 3 * s, 7 * s, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
    else { circle(X, ey, 8.5 * s, ink); circle(X + 2.8 * s, ey - 3 * s, 3 * s, '#fff'); }
  }
  ctx.globalAlpha *= .55;
  ellipse(x - ex - 12 * s, y + 8 * s, 9 * s, 5.5 * s, '#ff8fa3');
  ellipse(x + ex + 12 * s, y + 8 * s, 9 * s, 5.5 * s, '#ff8fa3');
  ctx.globalAlpha /= .55;
  if (mood === 'wow') ellipse(x, y + 14 * s, 7 * s, 9 * s, '#8a3443');
  else if (mood === 'blow') ellipse(x + 5 * s, y + 12 * s, 6 * s, 6 * s, '#8a3443');
  else if (mood === 'sleep') { ctx.beginPath(); ctx.arc(x, y + 9 * s, 5 * s, .1, Math.PI - .1); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(x, y + 6 * s, 12 * s, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
  ctx.restore();
}

function drawCloud(x, y, s, o = {}) {
  const parts = [[-70, 10, 50], [-20, -25, 62], [45, -10, 55], [88, 18, 40], [0, 25, 60], [-98, 30, 32], [55, 32, 45]];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const blob = (dx, dy) => { ctx.beginPath(); for (const [cx, cy, r] of parts) { ctx.moveTo(cx + dx + r, cy + dy); ctx.arc(cx + dx, cy + dy, r, 0, TAU); } ctx.fill(); };
  ctx.fillStyle = 'rgba(40,90,150,.13)'; blob(5, 10);
  ctx.fillStyle = o.color || '#fff'; blob(0, 0);
  if (o.face) face(0, 14, 1, o);
  ctx.restore();
}

function drawSun(x, y, r, t, o = {}) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, r * .8, 0, 0, r * 2.4);
  g.addColorStop(0, 'rgba(255,232,120,.55)'); g.addColorStop(1, 'rgba(255,232,120,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, TAU); ctx.fill();
  ctx.save(); ctx.rotate(t * .25); ctx.fillStyle = '#ffc93c';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(-r * .2, -r * 1.02);
    ctx.lineTo(0, -r * (1.48 + Math.sin(t * 3 + i) * .07)); ctx.lineTo(r * .2, -r * 1.02); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const b = ctx.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r);
  b.addColorStop(0, '#fff6b0'); b.addColorStop(1, '#ffc22e');
  circle(0, 0, r, b);
  face(0, r * .12, r / 52, { mood: o.mood, blink: blink(t, 3) });
  ctx.restore();
}

function drawMoon(x, y, r, t) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, r * .9, 0, 0, r * 2.4);
  g.addColorStop(0, 'rgba(220,230,255,.45)'); g.addColorStop(1, 'rgba(220,230,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, TAU); ctx.fill();
  circle(0, 0, r, '#fff4c4');
  circle(-r * .45, -r * .4, r * .16, 'rgba(225,205,140,.55)');
  circle(r * .5, -r * .2, r * .11, 'rgba(225,205,140,.55)');
  circle(r * .35, r * .55, r * .13, 'rgba(225,205,140,.55)');
  face(0, r * .12, r / 52, { mood: 'content' });
  ctx.restore();
}

function drawRainbow(cx, cy, r, prog, alpha = 1, band = 26) {
  const cols = ['#ff5a5f', '#ff9f43', '#ffd93d', '#6bcb77', '#4d96ff', '#9b5de5'];
  ctx.save(); ctx.globalAlpha *= alpha; ctx.lineWidth = band + 1; ctx.lineCap = 'butt';
  cols.forEach((c, i) => {
    ctx.beginPath(); ctx.strokeStyle = c;
    ctx.arc(cx, cy, r - i * band, Math.PI, Math.PI + Math.PI * clamp(prog, 0, 1)); ctx.stroke();
  });
  ctx.restore();
}

/* Plantinha que cresce (g: 0..1) e floresce (b: 0..1) */
function drawPlant(x, y, g, b, t, col) {
  ellipse(x, y + 4, 44, 13, '#8b5a3c');
  const h = 18 + 210 * g, sw = Math.sin(t * 1.6 + x * .01) * 8 * g;
  const tx = x + sw, ty = y - h, cx = x - 14 * g, cy = y - h * .5;
  ctx.save();
  ctx.strokeStyle = '#3ea34a'; ctx.lineWidth = 8 + 5 * g; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, tx, ty); ctx.stroke();
  const leaf = (u, side, size) => {
    const [lx, ly] = qpt(x, y, cx, cy, tx, ty, u);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(side * -.55 + Math.sin(t * 2 + u * 5) * .08);
    ellipse(side * size * .9, 0, size, size * .45, '#5cc85a');
    ctx.strokeStyle = '#3ea34a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(side * size * 1.6, 0); ctx.stroke();
    ctx.restore();
  };
  if (g < .3) { const s = 12 + 50 * g; leaf(.96, -1, s); leaf(.96, 1, s); }
  else {
    const k = Math.min(1, (g - .3) * 2.2);
    leaf(.3, -1, 22 + 16 * k); leaf(.5, 1, 22 + 16 * k);
    if (g > .6) leaf(.72, -1, 18 + 14 * k);
  }
  if (b > 0) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * .2;
      ellipse(tx + Math.cos(a) * 30 * b, ty + Math.sin(a) * 30 * b, 24 * b, 15 * b, col, a);
    }
    circle(tx, ty, 25 * b, '#ffd93d');
    face(tx, ty + 2, .55 * b, { blink: blink(t, x) });
  } else if (g > .55) {
    const k = (g - .55) / .45;
    ellipse(tx, ty, 10 + 6 * k, 15 + 8 * k, '#5cc85a');
    ellipse(tx, ty - 8 - 6 * k, 7 + 4 * k, 8 + 5 * k, col);
  }
  ctx.restore();
}

function drawSmallFlower(x, y, open, col, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#3ea34a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const sw = Math.sin(t * 1.5 + x) * 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -22, sw, -44); ctx.stroke();
  ellipse(-9, -16, 10, 5, '#5cc85a', -.5);
  const r = 5 + 9 * open;
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; circle(sw + Math.cos(a) * r * .9, -44 + Math.sin(a) * r * .9, r * .75, col); }
  circle(sw, -44, 5 + 2 * open, '#ffd93d');
  ctx.restore();
}

function drawTuft(x, y, col = '#4fa83a') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const d of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(x + d * .4, y); ctx.quadraticCurveTo(x + d, y - 14, x + d * 1.6, y - 22); ctx.stroke(); }
  ctx.restore();
}

function drawButterfly(x, y, t, col, s = 1) {
  const f = Math.abs(Math.sin(t * 13)) * .8 + .2;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.scale(f, 1);
  ellipse(-15, -8, 15, 19, col, -.4); ellipse(15, -8, 15, 19, col, .4);
  ellipse(-11, 11, 10, 12, col, .3); ellipse(11, 11, 10, 12, col, -.3);
  ctx.globalAlpha *= .6; circle(-15, -10, 5, '#fff'); circle(15, -10, 5, '#fff');
  ctx.restore();
  ellipse(0, 0, 4.5, 15, '#5a3a2a');
  ctx.restore();
}

function drawPalm(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#b07a4a'; ctx.lineWidth = 24; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-24, -110, 26, -220); ctx.stroke();
  ctx.translate(26, -220);
  for (const a of [-2.75, -2.15, -1.45, -.8, -.15]) {
    ctx.save(); ctx.rotate(a + Math.sin(t * 1.3 + a) * .05);
    ellipse(70, 8, 76, 19, '#3fae4a', .18); ctx.restore();
  }
  circle(-8, 12, 11, '#8b5a2b'); circle(10, 16, 11, '#8b5a2b');
  ctx.restore();
}

/* Mãozinha que aparece nas dicas */
function drawHand(x, y, press = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
  if (press > 0) circle(0, 0, 36, `rgba(255,255,255,${.5 * press})`);
  ctx.rotate(-.35); const s = 1 - press * .1; ctx.scale(s, s);
  const shapes = () => {
    ctx.beginPath();
    rrPath(-13, -4, 26, 74, 13);
    rrPath(-30, 48, 64, 74, 26);
    rrPath(-46, 64, 34, 22, 11);
    rrPath(10, 40, 18, 30, 9); rrPath(22, 46, 16, 28, 8);
  };
  ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 10;
  ctx.lineWidth = 9; ctx.strokeStyle = '#7a4a2a'; ctx.lineJoin = 'round'; shapes(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = '#ffe0c0'; shapes(); ctx.fill();
  ctx.restore();
}

