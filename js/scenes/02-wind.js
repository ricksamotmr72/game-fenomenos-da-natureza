/* =====================================================================
   Fenômenos da Natureza — cena 2: vento
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 2 — VENTO
   Deslizar o dedo (ou tocar na nuvem) cria vento. Desafio: resgatar 3 patinhos
   no caminho e chegar à ilha; uma correnteza leve puxa o barco de volta.
   ===================================================================== */
const SWind = {
  intro: 'Passe o dedo no céu para fazer vento! Pegue os patinhos e leve o barquinho até a ilha!',
  seaY: 640, target: 1250, wc: { x: 240, y: 170 },
  init() {
    this.done = false; this.wind = 0; this.boat = { x: 380, vx: 0 };
    // Três patinhos boiando no caminho: o barco para um pouquinho para cada um subir
    this.ducks = [620, 850, 1070].map(x => ({ x, on: false, hop: 0 }));
    this.aboard = 0;
    this.pin = 0; this.puff = 0; this.drag = null; this.gustT = 0; this.crab = 0; this.flag = 0;
    this.leaves = [];
    for (let i = 0; i < 12; i++) this.leaves.push({ x: rand(-100, 1700), y: rand(200, 560), rot: rand(0, 6), ph: rand(0, 6), col: pick(['#ff9f43', '#ffd93d', '#ff6b6b', '#8bd450']) });
    this.balloons = [];
    this.bg = mkClouds(4, 90, 300);
  },
  blow() {
    this.wind = clamp(this.wind + 3.5, -7, 7); this.puff = 1; Snd.whoosh(1);
    for (let i = 0; i < 9; i++)
      addP({ type: 'streak', x: this.wc.x + 130 + rand(0, 50), y: this.wc.y + rand(-50, 60), vx: rand(10, 16), vy: rand(-.4, .4), size: rand(60, 120), decay: .02 });
  },
  down(x, y) {
    if (dist(x, y, this.wc.x, this.wc.y) < 165) { this.blow(); return; }
    if (dist(x, y, 1440, this.seaY - 30) < 75) { this.crab = 1.2; Snd.pop(); sparkle(1440, this.seaY - 60, 6); return; }
    this.drag = { lx: x, ly: y, moved: 0 };
  },
  move(x, y) {
    const d = this.drag; if (!d) return;
    const dx = x - d.lx, dy = y - d.ly;
    d.moved += Math.hypot(dx, dy);
    this.wind = clamp(this.wind + dx * .012, -7, 7);
    if (Math.abs(dx) > 3) addP({ type: 'streak', x, y, vx: dx * .6 + Math.sign(dx) * 2, size: clamp(Math.abs(dx) * 2.5, 40, 130), decay: .03 });
    if (Math.abs(dx) > 12 && this.gustT <= 0) { Snd.whoosh(.8); this.gustT = .35; }
    d.lx = x; d.ly = y;
  },
  up(x, y) {
    const d = this.drag; this.drag = null;
    if (!d || d.moved >= 20) return;
    // Toque simples: no modo livre solta um balão; antes disso, dá um soprinho
    if (this.done && y < this.seaY - 60) { this.balloons.push({ x, y, col: pick(COLORS), ph: rand(0, 6), s: 0 }); Snd.pop(); }
    else {
      this.wind = clamp(this.wind + 1.6, -7, 7); Snd.whoosh(.5);
      for (let i = 0; i < 4; i++) addP({ type: 'streak', x: x + rand(-20, 20), y: y + rand(-30, 30), vx: rand(8, 12), size: rand(50, 90), decay: .03 });
    }
  },
  hint() {
    if (this.done) return null;
    return { path: u => [lerp(480, 1000, u), 420 + Math.sin(u * Math.PI) * -30] };
  },
  help() { return this.intro; },
  update(dt, t, dts) {
    this.gustT -= dts; this.puff = Math.max(0, this.puff - dts * 1.5);
    this.wind *= Math.pow(.985, dt);
    const b = this.boat;
    // correnteza suave puxa o barco de volta: é preciso continuar soprando
    const current = this.done ? 0 : -.55;
    b.vx += (this.wind * 1.1 + current - b.vx) * (1 - Math.pow(.96, dt));
    b.x += b.vx * dt;
    if (b.x < 330) { b.x = 330; b.vx = 0; }
    if (b.x > this.target + 15) { b.x = this.target + 15; b.vx = 0; }
    for (const d of this.ducks) {
      d.hop = Math.max(0, d.hop - dts * 1.6);
      if (!d.on && Math.abs(b.x + 60 - d.x) < 50) {
        d.on = true; d.hop = 1; this.aboard++;
        this.wind *= .15; b.vx *= .15;                       // parada rápida para o patinho subir
        Snd.count(this.aboard); Snd.chirp(); sparkle(d.x, this.seaY - 40, 10);
        if (!this.done) say(['Um patinho!', 'Dois patinhos!', 'Três patinhos! Agora para a ilha!'][this.aboard - 1]);
      }
    }
    if (!this.done && b.x >= this.target) {
      this.done = true; celebrate(); this.crab = 2.5;
      say('O vento levou o barquinho e os patinhos até a ilha!');
    }
    this.pin += (.012 + Math.abs(this.wind) * .06) * dt * (this.wind < -.2 ? -1 : 1);
    this.flag += dts * (2 + Math.abs(this.wind));
    this.crab = Math.max(0, this.crab - dts);
    updClouds(this.bg, dt, this.wind * .5);
    for (const l of this.leaves) {
      l.x += (this.wind * 2 + .35) * dt + Math.sin(t * 2 + l.ph) * .5;
      l.y += Math.sin(t * 1.5 + l.ph) * .8;
      l.y = clamp(l.y, 160, 580);
      l.rot += (.02 + Math.abs(this.wind) * .03) * dt;
      if (l.x > V.x1 + 40) l.x = V.x0 - 40;
      if (l.x < V.x0 - 50) l.x = V.x1 + 40;
    }
    for (let i = this.balloons.length - 1; i >= 0; i--) {
      const bl = this.balloons[i];
      bl.s = Math.min(1, bl.s + .08 * dt);
      bl.y -= 1.3 * dt; bl.x += (this.wind * 1.5 + Math.sin(t + bl.ph) * .4) * dt;
      if (bl.y < V.y0 - 160) this.balloons.splice(i, 1);
    }
    if (Math.abs(this.wind) > 1 && Math.random() < Math.abs(this.wind) * .05 * dt)
      addP({ type: 'streak', x: rand(V.x0, V.x1), y: rand(120, 580), vx: this.wind * 3, size: rand(50, 110), decay: .02, color: 'rgba(255,255,255,.9)' });
  },
  drawPinwheel(x, y) {
    ctx.save(); ctx.strokeStyle = '#c98b5e'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 165); ctx.stroke();
    ctx.translate(x, y); ctx.rotate(this.pin);
    ['#ff5a8a', '#ffd93d', '#4d96ff', '#6bcb77'].forEach(col => {
      ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -82);
      ctx.quadraticCurveTo(40, -70, 52, -28); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    });
    circle(0, 0, 11, '#fff'); ctx.restore();
  },
  /* patinho amarelo (boiando ou no barco) */
  drawDuckling(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ellipse(0, 6, 34, 22, '#ffd93d'); ellipse(-22, -6, 12, 9, '#ffd93d', -.6);
    circle(14, -22, 20, '#ffe14d');
    ellipse(34, -18, 13, 6, '#ff9f1c');
    circle(19, -27, 4.5, '#3b2b2b'); circle(20.5, -28.5, 1.6, '#fff');
    ellipse(-2, 6, 14, 9, '#ffc61a', .3);
    ctx.restore();
  },
  drawBoat(x, y, tilt, bulge, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    rr(-5, -205, 10, 175, 5, '#8b5a2b');
    // bandeirinha no mastro
    const fw = Math.sin(this.flag * 3) * 6;
    ctx.beginPath(); ctx.moveTo(5, -205); ctx.quadraticCurveTo(25, -200 + fw, 42, -192); ctx.lineTo(5, -180); ctx.closePath(); ctx.fillStyle = '#ff5a5f'; ctx.fill();
    // velas (estufam com o vento)
    ctx.beginPath(); ctx.moveTo(8, -178); ctx.quadraticCurveTo(40 + bulge * 70, -115, 115 + bulge * 18, -48); ctx.lineTo(8, -48); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#d4e3f2'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -160); ctx.quadraticCurveTo(-30 + bulge * 40, -105, -78 + bulge * 18, -52); ctx.lineTo(-8, -52); ctx.closePath();
    ctx.fillStyle = '#ffd93d'; ctx.fill();
    // patinho passageiro
    circle(-62, -48, 25, '#ffe14d'); ellipse(-38, -44, 12, 6, '#ff9f1c');
    circle(-58, -55, 4.5, '#3b2b2b'); circle(-56.5, -56.5, 1.6, '#fff');
    // patinhos resgatados sentam no convés
    let k = 0;
    for (const d of this.ducks) if (d.on) {
      const hop = Math.sin(d.hop * Math.PI) * 30;
      this.drawDuckling(-10 + k * 52, -46 - hop, .72); k++;
    }
    // casco
    ctx.beginPath(); ctx.moveTo(-145, -32); ctx.lineTo(145, -32); ctx.quadraticCurveTo(120, 40, 80, 42); ctx.lineTo(-80, 42);
    ctx.quadraticCurveTo(-120, 40, -145, -32); ctx.closePath(); ctx.fillStyle = '#ff6b6b'; ctx.fill();
    rr(-138, -32, 276, 14, 7, '#fff');
    for (const px of [-60, 0, 60]) { circle(px, 6, 11, '#fff'); circle(px, 6, 7, '#8fd3ff'); }
    ctx.restore();
  },
  draw(t) {
    skyGrad('#7fd3ff', '#e3f6ff', 640);
    drawSun(1440, 130, 55, t);
    drawClouds(this.bg);
    const s = 1 + this.puff * .18;
    if (!this.done) { ctx.save(); ctx.globalAlpha = .25 + .15 * Math.sin(t * 3); circle(this.wc.x, this.wc.y + 10, 150, '#fff'); ctx.restore(); }
    drawCloud(this.wc.x, this.wc.y, .95 * s, { face: true, mood: this.puff > .05 ? 'blow' : 'happy', blink: blink(t, 2) });
    // terra à esquerda com catavento
    ctx.beginPath(); ctx.moveTo(V.x0 - 10, V.y1); ctx.lineTo(V.x0 - 10, 560); ctx.lineTo(200, 560);
    ctx.quadraticCurveTo(285, 560, 305, 720); ctx.lineTo(305, V.y1); ctx.closePath(); ctx.fillStyle = '#7ccf5a'; ctx.fill();
    drawTuft(80, 562); drawTuft(230, 562);
    this.drawPinwheel(150, 400);
    // ilha à direita
    ellipse(1520, this.seaY + 25, 280, 90, '#ffe08a');
    drawPalm(1570, this.seaY - 20, 1, t);
    ctx.save(); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1340, this.seaY - 5); ctx.lineTo(1340, this.seaY - 175); ctx.stroke(); ctx.restore();
    const fw = Math.sin(this.flag * 3) * (6 + Math.abs(this.wind) * 2);
    ctx.beginPath(); ctx.moveTo(1344, this.seaY - 175); ctx.quadraticCurveTo(1380, this.seaY - 170 + fw, 1420, this.seaY - 155);
    ctx.quadraticCurveTo(1380, this.seaY - 140 - fw, 1344, this.seaY - 130); ctx.closePath(); ctx.fillStyle = '#b46bff'; ctx.fill();
    // caranguejo amigo
    const cj = this.crab > 0 ? Math.abs(Math.sin(t * 9)) * 34 : 0;
    const cx = 1440, cy = this.seaY - 22 - cj;
    ctx.save(); ctx.strokeStyle = '#e8483f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sx * 12, cy - 14); ctx.lineTo(cx + sx * 16, cy - 36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + sx * 34, cy); ctx.lineTo(cx + sx * 52, cy - 16); ctx.stroke(); }
    ctx.restore();
    circle(cx - 52, cy - 22, 13, '#ff6b5f'); circle(cx + 52, cy - 22, 13, '#ff6b5f');
    ellipse(cx, cy, 42, 26, '#ff6b5f');
    for (const sx of [-1, 1]) { circle(cx + sx * 16, cy - 40, 9, '#fff'); circle(cx + sx * 16, cy - 40, 4.5, '#3b2b2b'); }
    ctx.save(); ctx.strokeStyle = '#3b2b2b'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + 2, 10, .2 * Math.PI, .8 * Math.PI); ctx.stroke(); ctx.restore();
    // mar (camada de trás)
    wave(this.seaY, 10, 90, 1.2, '#59b9ea', t, 0);
    if (!this.done) {
      const pul = .5 + .5 * Math.sin(t * 4);
      ctx.save(); ctx.globalAlpha = .35 + .3 * pul; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.setLineDash([16, 14]);
      ctx.beginPath(); ctx.ellipse(this.target, this.seaY + 40, 150 + pul * 10, 34, 0, 0, TAU); ctx.stroke(); ctx.restore();
    }
    const b = this.boat;
    const by = this.seaY + 22 + Math.sin(b.x / 90 + t * 1.2) * 10;
    const tilt = Math.cos(b.x / 90 + t * 1.2) * .06 + clamp(this.wind, -7, 7) * .006;
    this.drawBoat(b.x, by, tilt, clamp(this.wind / 5, -1, 1), t);
    // patinhos esperando na água (com brilho para chamar atenção)
    for (const d of this.ducks) if (!d.on) {
      const dy = this.seaY + 30 + Math.sin(t * 2.2 + d.x) * 7;
      ctx.save(); ctx.globalAlpha = .35 + .2 * Math.sin(t * 4 + d.x); circle(d.x, dy - 10, 52, '#fff6a8'); ctx.restore();
      this.drawDuckling(d.x, dy - 6, 1);
    }
    wave(this.seaY + 42, 12, 120, 1.6, 'rgba(46,150,214,.88)', t, 2);
    wave(this.seaY + 120, 9, 70, 2, '#2a88c9', t, 4);
    for (const l of this.leaves) ellipse(l.x, l.y, 16, 8, l.col, l.rot);
    for (const bl of this.balloons) {
      ctx.save(); ctx.translate(bl.x, bl.y); ctx.scale(bl.s, bl.s);
      ctx.strokeStyle = 'rgba(80,80,80,.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 46); ctx.quadraticCurveTo(10, 80, 0, 110); ctx.stroke();
      ellipse(0, 0, 36, 46, bl.col); ellipse(-12, -16, 8, 13, 'rgba(255,255,255,.6)', -.4);
      ctx.restore();
    }
  }
};

