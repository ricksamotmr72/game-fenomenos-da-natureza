/* =====================================================================
   Fenômenos da Natureza — cena 4: vulcão
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 4 — VULCÃO DIVERTIDO
   Tocar no vulcão 3 vezes: ele entra em erupção e solta 6 bolhas grandes com
   sementinhas. Cada bolha estourada vira uma flor na encosta (desafio: as 6).
   ===================================================================== */
const SVolc = {
  intro: 'Toque no vulcão para ver a surpresa!',
  cx: 800, baseY: 800, topY: 380, th: 92, bh: 440,
  init() {
    this.done = false; this.taps = 0; this.heat = 0; this.wob = 0; this.erupt = 0; this.acc = 0; this.bloom = false;
    this.popped = 0; this.goal = 6; this.erupted = false;
    this.bg = mkClouds(4, 80, 260);
    this.flowers = [[-1, .3], [1, .38], [-1, .6], [1, .68], [-1, .88], [1, .92], [-1, .45], [1, .2]]
      .map(([s, k], i) => ({ s, k, g: 0, d: 0, grow: false, col: COLORS[i % COLORS.length] }));
    // Desafio: a erupção solta 6 BOLHAS GRANDES, cada uma com uma sementinha de flor.
    // Elas ficam paradas no céu (sem pressa). Tocar estoura a bolha, a semente cai e nasce uma flor.
    this.seeds = [[300, 330], [470, 200], [680, 135], [920, 135], [1130, 200], [1290, 340]]
      .map(([x, y], i) => ({ hx: x, hy: y, x: this.cx, y: this.topY, t: -i * .22, popped: false, fall: null, f: this.flowers[i] }));
  },
  flowerPos(f) { const y = lerp(this.topY + 140, this.baseY - 30, f.k); return [this.cx + f.s * (this.halfAt(y) - 60), y]; },
  /* bolha de semente pronta para estourar (já chegou ao lugar) */
  ready(s) { return this.erupted && !s.popped && s.t >= 1; },
  halfAt(y) { const k = clamp((y - this.topY) / (this.baseY - this.topY), 0, 1); return lerp(this.th, this.bh, Math.pow(k, 1.6)); },
  hit(x, y) { return y > this.topY - 70 && y < this.baseY + 20 && Math.abs(x - this.cx) < this.halfAt(y) + 60; },
  down(x, y) {
    // 1º: bolhas de semente (o desafio)
    for (const s of this.seeds) if (this.ready(s) && dist(x, y, s.x, s.y) < 95) { this.popSeed(s); return; }
    // bolhinhas soltas (só no modo livre, por diversão)
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      if (p.type === 'bubble' && dist(x, y, p.x, p.y) < p.size + 28) {
        P.splice(i, 1); Snd.pop(); sparkle(p.x, p.y, 9);
        for (let k = 0; k < 6; k++) addP({ x: p.x, y: p.y, vx: rand(-4, 4), vy: rand(-4, 4), size: 4, color: '#fff', decay: .06 });
        return;
      }
    }
    if (this.hit(x, y)) { this.tap(); return; }
    sparkle(x, y, 5); Snd.twinkle();
  },
  popSeed(s) {
    s.popped = true; this.popped++;
    Snd.pop(); Snd.count(this.popped); sparkle(s.x, s.y, 14);
    for (let k = 0; k < 10; k++) addP({ x: s.x, y: s.y, vx: rand(-5, 5), vy: rand(-5, 5), size: 5, color: '#fff', decay: .05 });
    const [fx, fy] = this.flowerPos(s.f);
    s.fall = { x0: s.x, y0: s.y, x1: fx, y1: fy, t: 0 };   // a sementinha cai até a encosta
    const left = this.goal - this.popped;
    if (left > 0) say(left === 3 ? 'Muito bem! Faltam três!' : left === 1 ? 'Só falta uma bolha!' : NUMS[this.popped - 1] + '!');
  },
  tap() {
    this.wob = 1;
    if (this.erupt > 0) { for (let i = 0; i < 6; i++) this.emit(); Snd.pop(); return; }
    if (this.done) { this.startErupt(1.8); return; }                 // modo livre: um toque basta
    if (this.erupted) { Snd.boop(); pokeHint(); say('Estoure as bolhas com sementinhas!'); return; }
    this.taps++; Snd.boing(this.taps);
    for (let i = 0; i < 7; i++)
      addP({ type: 'smoke', x: this.cx + rand(-40, 40), y: this.topY - 10, vx: rand(-1.5, 1.5), vy: rand(-3, -1.5), size: rand(14, 24), grow: .5, color: pick(['#ffd6ec', '#d6ecff', '#fff3c4', '#e0d6ff']), decay: .016, drag: .98 });
    if (this.taps >= 3) {
      this.taps = 0; this.erupted = true; this.startErupt(2.4);
      say('Uau! Saíram bolhas com sementinhas! Toque nelas para estourar.');
    }
  },
  startErupt(dur) { this.erupt = dur; Snd.erupt(); },
  move() {}, up() {},
  emit() {
    const x = this.cx + rand(-55, 55), y = this.topY - 5, r = Math.random();
    // bolhinhas soltas só no modo livre (no desafio, as bolhas que contam são as grandes com semente)
    if (r < .42) { if (this.done) addP({ type: 'bubble', x, y, vx: rand(-8, 8), vy: rand(-7, -3.5), g: .004, drag: .97, size: rand(24, 38), decay: .0028 }); }
    else if (r < .72) addP({ type: 'star', x, y, vx: rand(-7, 7), vy: rand(-19, -10), g: .38, drag: .995, size: rand(12, 22), color: pick(COLORS), decay: .011, vr: rand(-.15, .15) });
    else if (r < .87) addP({ type: 'heart', x, y, vx: rand(-6, 6), vy: rand(-18, -10), g: .38, drag: .995, size: rand(14, 22), color: pick(['#ff5a8a', '#ff8fd8', '#ff9f43']), decay: .011 });
    else addP({ type: 'confetti', x, y, vx: rand(-8, 8), vy: rand(-20, -10), g: .35, drag: .99, size: rand(12, 18), color: pick(COLORS), decay: .01, vr: rand(-.3, .3) });
  },
  hint() {
    if (this.done) return null;
    if (this.erupted) {
      const s = this.seeds.find(s => this.ready(s));
      return s ? { tap: true, path: () => [s.x, s.y] } : null;
    }
    return { tap: true, path: () => [this.cx, this.topY + 190] };
  },
  help() { return this.erupted ? 'Toque nas bolhas grandes para soltar as sementinhas!' : this.intro; },
  update(dt, t, dts) {
    this.wob = Math.max(0, this.wob - dts * 2);
    updClouds(this.bg, dt);
    if (this.erupt > 0) {
      this.erupt -= dts;
      this.acc += 2.3 * dt; while (this.acc >= 1) { this.acc--; this.emit(); }
      if (this.erupt <= 0) this.erupt = 0;
    }
    const target = this.erupt > 0 ? 1 : this.taps / 3;
    this.heat += (target - this.heat) * (1 - Math.pow(.92, dt));
    // bolhas de semente: saem da cratera, vão para o lugar e ficam boiando
    if (this.erupted) for (const s of this.seeds) {
      if (!s.popped) {
        if (s.t < 1) { s.t = Math.min(1, s.t + dts * .9); if (s.t >= 1) Snd.twinkle(); }
        const u = easeOutBack(clamp(s.t, 0, 1));
        s.x = lerp(this.cx, s.hx, u) + Math.sin(t * 1.3 + s.hx) * 10 * clamp(s.t, 0, 1);
        s.y = lerp(this.topY, s.hy, u) + Math.sin(t * 1.7 + s.hy) * 12 * clamp(s.t, 0, 1);
      } else if (s.fall) {
        s.fall.t += dts * 1.3;
        if (s.fall.t >= 1) {
          s.fall = null; s.f.grow = true; Snd.grow(); sparkle(...this.flowerPos(s.f), 8);
          if (!this.done && this.flowers.every((f, i) => i >= this.goal || f.grow)) {
            this.done = true; this.bloom = true; celebrate(); say('Todas as sementinhas viraram flores! O vulcão ficou florido!');
            this.flowers.forEach((f, i) => { if (i >= this.goal) { f.grow = true; f.d = (i - this.goal + 1) * 20; } });
          }
        }
      }
    }
    for (const f of this.flowers) if (f.grow) { if (f.d > 0) f.d -= dt; else if (f.g < 1) f.g = Math.min(1, f.g + .03 * dt); }
  },
  bodyPath() {
    const { cx, topY, baseY, th, bh } = this;
    ctx.beginPath(); ctx.moveTo(cx - bh, baseY);
    ctx.bezierCurveTo(cx - bh * .55, baseY - 40, cx - th * 1.3, topY + 120, cx - th, topY);
    ctx.quadraticCurveTo(cx, topY + 18, cx + th, topY);
    ctx.bezierCurveTo(cx + th * 1.3, topY + 120, cx + bh * .55, baseY - 40, cx + bh, baseY);
    ctx.closePath();
  },
  draw(t) {
    skyGrad('#ffd3ea', '#c9ecff', 760);
    drawSun(1380, 150, 60, t);
    drawClouds(this.bg);
    groundPath(x => 660 + 50 * Math.sin(x / 260), '#a8e6a0');
    const { cx, topY, baseY, th } = this;
    // brilho acima da cratera
    if (this.heat > .02) {
      const g = ctx.createRadialGradient(cx, topY, 10, cx, topY, 200 * this.heat + 40);
      g.addColorStop(0, `rgba(255,240,150,${.65 * this.heat})`); g.addColorStop(1, 'rgba(255,200,230,0)');
      circle(cx, topY, 200 * this.heat + 40, g);
    }
    ctx.save();
    const sh = this.wob * Math.sin(t * 50) * 6 + (this.erupt > 0 ? Math.sin(t * 40) * 2 : 0);
    const sq = Math.sin(this.wob * Math.PI) * .06;
    ctx.translate(cx + sh, baseY); ctx.scale(1 + sq, 1 - sq); ctx.translate(-cx, -baseY);
    const bg = ctx.createLinearGradient(0, topY, 0, baseY);
    bg.addColorStop(0, '#c49a84'); bg.addColorStop(1, '#94695a');
    this.bodyPath(); ctx.fillStyle = bg; ctx.fill();
    // cobertura colorida (tipo glacê) — muda de cor ao "esquentar"
    ctx.save(); this.bodyPath(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(cx - 200, topY - 20); ctx.lineTo(cx + 200, topY - 20); ctx.lineTo(cx + 200, topY + 55);
    const drips = [[150, 60], [110, 100], [70, 64], [30, 110], [-10, 70], [-50, 104], [-90, 62], [-130, 96], [-200, 58]];
    let px = cx + 200;
    for (const [dx, dy] of drips) { const nx = cx + dx; ctx.quadraticCurveTo((px + nx) / 2, topY + dy + 18, nx, topY + 55); px = nx; }
    ctx.closePath(); ctx.fillStyle = css(mixA('#ff9ec7', '#ffcf3f', this.heat)); ctx.fill();
    ctx.restore();
    ellipse(cx, topY + 3, th - 6, 17, css(mixA('#5a3a30', '#fff0a0', this.heat)));
    const mood = this.erupt > 0 ? 'content' : this.wob > .1 ? 'wow' : 'happy';
    face(cx, topY + 210, 1.6, { mood, blink: mood === 'happy' && blink(t, 4) });
    ctx.restore();
    // flores nascendo nas encostas
    for (const f of this.flowers) {
      if (f.g <= 0) continue;
      const y = lerp(topY + 140, baseY - 30, f.k), x = cx + f.s * (this.halfAt(y) - 60);
      drawSmallFlower(x, y, f.g, f.col, t, .5 + .5 * easeOutBack(f.g));
    }
    drawPalm(230, 810, 1.05, t); drawPalm(1390, 815, .95, t);
    const gg = ctx.createLinearGradient(0, 780, 0, 900); gg.addColorStop(0, '#7ccf5a'); gg.addColorStop(1, '#58ad3f');
    groundPath(x => 800 + 12 * Math.sin(x / 180), gg);
    for (let x = -200; x < 1800; x += 140) drawTuft(x, 830 + 10 * Math.sin(x));
    // contador visual de toques (3 bolinhas)
    if (!this.done && !this.erupted && this.erupt <= 0) for (let i = 0; i < 3; i++) {
      const on = i < this.taps;
      circle(cx - 50 + i * 50, topY + 300, on ? 17 : 13, on ? '#ffcf3f' : 'rgba(255,255,255,.6)');
    }
    // lugarzinhos marcados na encosta onde cada flor vai nascer
    if (this.erupted && !this.done) for (const s of this.seeds) if (!s.f.grow) {
      const [fx, fy] = this.flowerPos(s.f);
      ctx.save(); ctx.globalAlpha = .55 + .2 * Math.sin(t * 4 + fx); ellipse(fx, fy + 4, 30, 10, '#6b4a3a'); ctx.restore();
    }
    // bolhas grandes com sementinha dentro
    if (this.erupted) for (const s of this.seeds) {
      if (!s.popped && s.t > 0) {
        const r = 62 * (.4 + .6 * clamp(s.t, 0, 1));
        if (this.ready(s)) { ctx.save(); ctx.globalAlpha = .25 + .2 * Math.sin(t * 4 + s.hx); circle(s.x, s.y, r + 18, '#fff6a8'); ctx.restore(); }
        this.drawSeed(s.x, s.y + 6, s.f.col, r / 62);
        drawBubble(s.x, s.y, r, t);
      } else if (s.fall) {
        const u = ease(Math.min(1, s.fall.t));
        const x = lerp(s.fall.x0, s.fall.x1, u), y = lerp(s.fall.y0, s.fall.y1, u) - Math.sin(u * Math.PI) * 60;
        this.drawSeed(x, y, s.f.col, 1);
      }
    }
  },
  /* sementinha com um brotinho colorido */
  drawSeed(x, y, col, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ellipse(0, 10, 16, 20, '#a8744f'); ellipse(-5, 4, 4, 7, 'rgba(255,255,255,.35)', -.3);
    ctx.strokeStyle = '#3ea34a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(3, -20, 0, -28); ctx.stroke();
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(Math.cos(a) * 9, -34 + Math.sin(a) * 9, 7, col); }
    circle(0, -34, 6, '#fff3a0');
    ctx.restore();
  }
};

