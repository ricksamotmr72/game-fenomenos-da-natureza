/* =====================================================================
   Fenômenos da Natureza — desenhos extras (neve, praia, ursinho)
   ===================================================================== */
"use strict";

/* ---------- Desenhos extras usados nas novas cenas ---------- */
function drawFlake(x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, r * .25); ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3); ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * .55); ctx.lineTo(r * .3, -r * .8);
    ctx.moveTo(0, -r * .55); ctx.lineTo(-r * .3, -r * .8); ctx.stroke();
  }
  ctx.restore();
}
function drawDroplet(x, y, s, t, col = '#4aa8ff', withFace = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.bezierCurveTo(14, -14, 26, 0, 26, 12);
  ctx.arc(0, 12, 26, 0, Math.PI); ctx.bezierCurveTo(-26, 0, -14, -14, 0, -34); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ellipse(-9, 2, 6, 10, 'rgba(255,255,255,.6)', .4);
  if (withFace) face(0, 15, .42, { blink: blink(t, x * .01) });
  ctx.restore();
}
function drawFish(x, y, a, col = '#ff9f43') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-40, -15); ctx.lineTo(-40, 15); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ellipse(0, 0, 27, 15, col); circle(12, -4, 4, '#3b2b2b'); circle(13, -5, 1.4, '#fff');
  ctx.restore();
}
function drawShell(x, y, kind, col, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (kind === 'star') {
    starPath(0, 0, 32, 0, 5, .48); ctx.fillStyle = col; ctx.fill();
    ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.stroke();
    face(0, 4, .36, {});
  } else if (kind === 'snail') {
    circle(0, 0, 26, col);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.beginPath();
    for (let a = 0; a < TAU * 2.2; a += .2) { const r = 2 + a * 1.6; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.arc(0, 0, 32, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 1; k < 5; k++) { const a = Math.PI * (1.1 + .8 * k / 5); ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(Math.cos(a) * 29, Math.sin(a) * 29); ctx.stroke(); }
    rr(-9, 16, 18, 10, 4, col);
  }
  ctx.restore();
}
function drawCrab(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#e8483f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * 12, -14); ctx.lineTo(sx * 16, -36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx * 34, 0); ctx.lineTo(sx * 52, -16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx * 30, 12); ctx.lineTo(sx * 44, 26); ctx.stroke();
  }
  circle(-52, -22, 13, '#ff6b5f'); circle(52, -22, 13, '#ff6b5f'); ellipse(0, 0, 42, 26, '#ff6b5f');
  for (const sx of [-1, 1]) { circle(sx * 16, -40, 9, '#fff'); circle(sx * 16, -40, 4.5, '#3b2b2b'); }
  ctx.strokeStyle = '#3b2b2b'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, 2, 10, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
  ctx.restore();
}
function drawPine(x, y, s, snow) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-14, -40, 28, 50, 6, '#8b5a2b');
  for (let i = 0; i < 3; i++) {
    const b = -30 - i * 62, hw = 95 - i * 22, tip = b - 115;
    ctx.beginPath(); ctx.moveTo(-hw, b); ctx.lineTo(0, tip); ctx.lineTo(hw, b); ctx.closePath(); ctx.fillStyle = '#2f8f5b'; ctx.fill();
    if (snow > 0) {
      ctx.save(); ctx.globalAlpha *= snow; ctx.beginPath();
      ctx.moveTo(-hw * .45, tip + 52); ctx.lineTo(0, tip); ctx.lineTo(hw * .45, tip + 52); ctx.quadraticCurveTo(0, tip + 40, -hw * .45, tip + 52);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}
function drawTree(x, y, s, snowA = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-16, -120, 32, 125, 12, '#8b5a2b');
  for (const [ox, oy, r] of [[0, -190, 85], [-60, -140, 60], [60, -140, 60]]) circle(ox, oy, r, '#4caf50');
  if (snowA > 0) { ctx.globalAlpha *= snowA; ellipse(0, -258, 55, 20, '#fff'); ellipse(-62, -192, 36, 14, '#fff'); ellipse(62, -192, 36, 14, '#fff'); }
  ctx.restore();
}
function drawSnowball(x, y, r) {
  const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d3def2');
  circle(x, y, r, g);
  ctx.strokeStyle = 'rgba(140,160,200,.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
}
function drawHat(x, y) { rr(x - 36, y - 74, 72, 70, 8, '#2d2d3a'); rr(x - 36, y - 26, 72, 14, 2, '#ff5a5f'); rr(x - 58, y - 10, 116, 16, 8, '#2d2d3a'); }
function drawCarrot(x, y) {
  ctx.beginPath(); ctx.moveTo(x - 4, y - 10); ctx.lineTo(x + 50, y + 2); ctx.lineTo(x - 4, y + 10); ctx.closePath();
  ctx.fillStyle = '#ff8c1a'; ctx.fill();
  ctx.strokeStyle = 'rgba(160,70,0,.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const k of [12, 26]) { ctx.beginPath(); ctx.moveTo(x + k, y - 6); ctx.lineTo(x + k + 4, y + 1); ctx.stroke(); }
}
function drawScarf(x, y) {
  rr(x - 60, y - 14, 120, 28, 14, '#ff5a5f'); rr(x + 16, y, 28, 66, 12, '#ff5a5f');
  ctx.fillStyle = '#ffd93d'; ctx.fillRect(x - 30, y - 14, 10, 28); ctx.fillRect(x + 2, y - 14, 10, 28); ctx.fillRect(x + 16, y + 40, 28, 8);
}
/* Objetos do ursinho */
function icoGlasses(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#2b2b3a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -4); ctx.quadraticCurveTo(0, -11, 8, -4); ctx.stroke();
  rr(-46, -16, 40, 30, 13, '#2b2b3a'); rr(6, -16, 40, 30, 13, '#2b2b3a');
  ellipse(-33, -7, 7, 4, 'rgba(255,255,255,.6)', -.4); ellipse(19, -7, 7, 4, 'rgba(255,255,255,.6)', -.4);
  ctx.restore();
}
function umbrellaAt(x, y, r) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#6b4a3a'; ctx.lineWidth = Math.max(4, r * .09); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r * 1.3); ctx.arc(-r * .14, r * 1.3, r * .14, 0, Math.PI); ctx.stroke();
  const cols = ['#ff5a5f', '#ffd93d', '#4d96ff', '#6bcb77'];
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); ctx.closePath();
    ctx.fillStyle = cols[i]; ctx.fill();
  }
  circle(0, -r, r * .08, '#6b4a3a');
  ctx.restore();
}
function icoBeanie(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 12, 40, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#ff5a5f'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.3)'; for (const k of [-18, 0, 18]) ctx.fillRect(k - 3, -22 + Math.abs(k) * .5, 6, 32 - Math.abs(k) * .5);
  rr(-44, 6, 88, 18, 9, '#ffd93d'); circle(0, -30, 12, '#ffd93d');
  ctx.restore();
}
function icoKite(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2) * .12);
  const pts = [[0, -40], [30, -4], [0, 40], [-30, -4]], cols = ['#ff5a5f', '#ffd93d', '#4d96ff', '#6bcb77'];
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4];
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill();
  }
  ctx.strokeStyle = '#6b4a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 40);
  for (let k = 1; k <= 4; k++) ctx.lineTo(Math.sin(t * 4 + k) * 8, 40 + k * 14);
  ctx.stroke();
  for (let k = 1; k <= 3; k++) {
    const bx = Math.sin(t * 4 + k) * 8, by = 40 + k * 14; ctx.fillStyle = cols[k];
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 9, by - 6); ctx.lineTo(bx - 9, by + 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 9, by - 6); ctx.lineTo(bx + 9, by + 6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/* Ursinho (o.wear: 'sun' | 'rain' | 'snow' | 'wind') */
function drawBear(x, y, t, o = {}) {
  const fur = '#b5835a', light = '#efcfa8', dark = '#946640', w = o.wear;
  const armUp = w === 'rain' || w === 'wind';
  ctx.save(); ctx.translate(x, y - (o.bounce || 0));
  ellipse(-48, 168, 42, 26, dark); ellipse(48, 168, 42, 26, dark);
  ellipse(-104, 70, 30, 54, fur, .45);
  if (armUp) ellipse(108, -20, 28, 56, fur, -.35); else ellipse(104, 70, 30, 54, fur, -.45);
  ellipse(0, 85, 108, 102, fur); ellipse(0, 100, 64, 64, light);
  // cabeça
  ctx.save(); ctx.translate(0, -70); ctx.rotate(o.tilt || 0);
  circle(-74, -72, 32, fur); circle(74, -72, 32, fur); circle(-74, -72, 17, light); circle(74, -72, 17, light);
  circle(0, 0, 102, fur); ellipse(0, 38, 48, 36, light);
  const closed = o.happy || o.squint || o.blink;
  ctx.strokeStyle = '#3b2b2b'; ctx.lineCap = 'round'; ctx.lineWidth = 6;
  for (const s of [-1, 1]) {
    if (closed && w !== 'sun') { ctx.beginPath(); ctx.arc(s * 36, -8, 10, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
    else { circle(s * 36, -12, 12, '#3b2b2b'); circle(s * 36 + 4, -16, 4, '#fff'); }
  }
  ellipse(-62, 22, 14, 8, 'rgba(255,143,163,.55)'); ellipse(62, 22, 14, 8, 'rgba(255,143,163,.55)');
  ellipse(0, 22, 15, 11, '#3b2b2b'); ellipse(-4, 18, 5, 3, 'rgba(255,255,255,.6)');
  ctx.lineWidth = 5;
  if (o.happy) ellipse(0, 50, 14, 12, '#8a3443');
  else if (o.hmm) { ctx.beginPath(); ctx.moveTo(-12, 52); ctx.quadraticCurveTo(0, 46, 12, 52); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-10, 36, 10, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); ctx.beginPath(); ctx.arc(10, 36, 10, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
  if (w === 'sun') icoGlasses(0, -12, 1.3);
  if (w === 'snow') icoBeanie(0, -86, 2.2);
  ctx.restore();
  if (w === 'snow') {
    rr(-86, 2, 172, 34, 17, '#ff5a5f'); rr(36, 22, 32, 82, 14, '#ff5a5f');
    ctx.fillStyle = '#ffd93d'; ctx.fillRect(-40, 2, 12, 34); ctx.fillRect(0, 2, 12, 34); ctx.fillRect(36, 80, 32, 10);
  }
  if (w === 'rain') { ctx.save(); ctx.translate(127, -73); ctx.rotate(-.3); umbrellaAt(0, -210, 150); ctx.restore(); }
  if (w === 'wind') {
    ctx.strokeStyle = 'rgba(90,70,60,.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(127, -73); ctx.quadraticCurveTo(250, -100, 330, -258); ctx.stroke();
    icoKite(330, -330, 1.8, t);
  }
  if (armUp) circle(127, -73, 22, light);
  ctx.restore();
}

