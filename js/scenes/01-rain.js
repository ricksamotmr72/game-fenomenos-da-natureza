/* =====================================================================
   Fenômenos da Natureza — cena 1: chuva e arco-íris
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 1 — CHUVA, CRESCIMENTO E ARCO-ÍRIS
   Desafio: arrastar a nuvem e regar as 3 plantinhas até florescerem.
   Depois, sol + chuva formam um arco-íris; no modo livre, tocar no chão planta sementes.
   ===================================================================== */
const SRain = {
  intro: 'Arraste a nuvem e regue todas as plantinhas!',
  gy(x) { return 730 + 22 * Math.sin(x / 230 + 1); },
  init() {
    this.done = false;
    this.cloud = { x: 250, y: 200, hx: 250, hy: 200, drag: false, ox: 0, oy: 0, tx: null, ty: null };
    // Três plantinhas com sede: é preciso regar TODAS para passar de fase
    this.plants = [[560, '#ff6fa8'], [960, '#ffd93d'], [1360, '#b46bff']]
      .map(([x, col]) => ({ x, g: 0, b: 0, col, main: true, lvl: 0 }));
    this.drops = []; this.dim = 0; this.rainbow = 0; this.flies = []; this.dripT = 0; this.acc = 0;
    this.raining = false; this.saidGrow = false; this.bloomed = 0;
    this.bg = mkClouds(3, 90, 260);
    this.deco = [];
    for (let x = -300; x < 1900; x += rand(90, 160)) {
      if (this.plants.some(p => Math.abs(x - p.x) < 120)) continue;
      this.deco.push({ x, f: Math.random() < .35, col: pick(['#ffd93d', '#ff8fd8', '#fff', '#b46bff']) });
    }
  },
  down(x, y) {
    const c = this.cloud;
    if (dist(x, y, c.x, c.y + 10) < 175) { c.drag = true; c.ox = c.x - x; c.oy = c.y - y; c.tx = null; Snd.pop(); return; }
    for (const f of this.flies) if (dist(x, y, f.x, f.y) < 70) { f.spin = 1; sparkle(f.x, f.y, 10); Snd.twinkle(); return; }
    // Modo livre: tocar no chão planta uma sementinha nova
    if (this.done && y > this.gy(x) - 50 && this.plants.length < 9 && x > V.x0 + 60 && x < V.x1 - 60 &&
        this.plants.every(p => Math.abs(p.x - x) > 110)) {
      this.plants.push({ x, g: .02, b: 0, col: pick(['#ff6fa8', '#ffd93d', '#b46bff', '#ff9f43', '#4d96ff']), lvl: 0 });
      Snd.pop(); sparkle(x, this.gy(x), 6); return;
    }
    sparkle(x, y, 5); Snd.twinkle();
  },
  move(x, y) {
    const c = this.cloud;
    if (c.drag) { c.x = clamp(x + c.ox, V.x0 + 130, V.x1 - 130); c.y = clamp(y + c.oy, 120, 460); }
  },
  up() {
    const c = this.cloud; if (!c.drag) return; c.drag = false;
    if (this.done) return;
    const m = this.thirsty(c.x);
    if (m && Math.abs(c.x - m.x) < 230) { c.tx = m.x; c.ty = clamp(c.y, 200, 320); }  // perto de uma planta com sede: encaixa
    else { c.tx = null; pokeHint(); }                                                  // longe: fica onde está e mostra a dica
  },
  /* plantinha com sede mais próxima de x */
  thirsty(x) {
    let best = null;
    for (const p of this.plants) if (p.main && p.g < 1 && (!best || Math.abs(p.x - x) < Math.abs(best.x - x))) best = p;
    return best;
  },
  hint() {
    if (this.done) return null;
    const c = this.cloud, m = this.thirsty(c.x); if (!m) return null;
    return { path: u => [lerp(c.x, m.x, u), lerp(c.y + 20, 290, u)] };
  },
  help() { return this.bloomed > 0 ? 'Ainda tem plantinha com sede! Leve a nuvem até ela.' : this.intro; },
  update(dt, t, dts) {
    const c = this.cloud;
    if (c.tx !== null) {
      const k = 1 - Math.pow(.9, dt);
      c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k;
      if (Math.abs(c.tx - c.x) < 1 && Math.abs(c.ty - c.y) < 1) c.tx = null;
    }
    const over = this.plants.some(p => p.g < 1 && Math.abs(p.x - c.x) < 150);
    this.raining = c.drag || over;
    this.dim += ((this.raining ? 1 : 0) - this.dim) * (1 - Math.pow(.95, dt));
    updClouds(this.bg, dt);

    if (this.raining) {
      this.acc += .9 * dt;
      while (this.acc >= 1) { this.acc--; this.drops.push({ x: c.x + rand(-95, 95), y: c.y + 60 + rand(0, 20), vy: rand(6, 9) }); }
      this.dripT -= dts; if (this.dripT <= 0) { Snd.drip(); this.dripT = rand(.08, .18); }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy = Math.min(d.vy + .4 * dt, 18); d.y += d.vy * dt;
      const gy = this.gy(d.x);
      if (d.y >= gy - 4) {
        this.drops.splice(i, 1);
        addP({ x: d.x, y: gy - 4, vx: rand(-2, 2), vy: rand(-4, -2), g: .3, size: 4, color: '#8ccfff', decay: .07 });
        for (const p of this.plants) {
          if (Math.abs(p.x - d.x) < 75 && p.g < 1) {
            p.g = Math.min(1, p.g + (p.main ? .0065 : .012));
            const lvl = Math.floor(p.g * 4);
            if (lvl > p.lvl) {
              p.lvl = lvl; Snd.grow(); sparkle(p.x, gy - (20 + 210 * p.g), 8);
              if (p.main && lvl === 1 && !this.saidGrow) { this.saidGrow = true; say('Olha! A plantinha está crescendo!'); }
            }
          }
        }
      }
    }
    for (const p of this.plants) {
      if (p.g >= 1 && p.b < 1) {
        p.b = Math.min(1, p.b + .025 * dt);
        if (p.b >= 1) {
          sparkle(p.x, this.gy(p.x) - 228, 14);
          if (p.main && !this.done) {
            this.bloomed++; Snd.count(this.bloomed);
            const left = this.plants.filter(q => q.main && q.b < 1).length;
            if (left === 0) this.win();
            else say(this.bloomed === 1 ? 'Uma flor! Agora regue as outras plantinhas.' : 'Mais uma! Falta só uma plantinha!');
          }
        }
      }
    }
    if (this.done) this.rainbow = Math.min(1, this.rainbow + .008 * dt);
    for (const f of this.flies) {
      f.ph += dts; f.spin = Math.max(0, f.spin - dts);
      f.x = f.cx + Math.sin(f.ph * .7 + f.o) * f.rx;
      f.y = f.cy + Math.sin(f.ph * 1.3 + f.o) * 60 - f.spin * 40;
    }
  },
  win() {
    this.done = true; celebrate();
    say('Chuva e sol juntos fazem o arco-íris!');
    ['#ff8fd8', '#ffd93d', '#8fd3ff'].forEach(col =>
      this.flies.push({ cx: rand(450, 1250), cy: rand(380, 540), rx: rand(150, 320), o: rand(0, 6), ph: 0, x: 0, y: 0, col, spin: 0 }));
  },
  draw(t) {
    const d = this.dim * .55;
    skyGrad(css(mixA('#5ec4ff', '#9db4cf', d)), css(mixA('#d8f3ff', '#e2e8f0', d)));
    drawSun(1400, 170, 70, t);
    if (this.rainbow > 0) drawRainbow(800, this.gy(800) + 60, 660, ease(this.rainbow), .9);
    drawClouds(this.bg);
    groundPath(x => 620 + 40 * Math.sin(x / 300), '#a6e38f');
    const gg = ctx.createLinearGradient(0, 680, 0, 900);
    gg.addColorStop(0, '#76cc52'); gg.addColorStop(1, '#4fa83a');
    groundPath(x => this.gy(x), gg);
    for (const k of this.deco) {
      const y = this.gy(k.x) + 20;
      if (k.f) drawSmallFlower(k.x, y, 1, k.col, t, .8); else drawTuft(k.x, y);
    }
    // Alvo brilhante sob cada plantinha com sede
    if (!this.done) {
      const pul = .5 + .5 * Math.sin(t * 4), near = this.thirsty(this.cloud.x);
      for (const m of this.plants) if (m.main && m.g < 1) {
        ctx.save(); ctx.globalAlpha = .3 + .3 * pul; ellipse(m.x, this.gy(m.x) + 4, 95 + pul * 12, 24, '#fff7b0'); ctx.restore();
      }
      if (this.cloud.drag && near) {
        ctx.save(); ctx.globalAlpha = .45 + .25 * pul; ctx.setLineDash([14, 16]); ctx.lineDashOffset = -t * 30;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(near.x, 290, 150, 95, 0, 0, TAU); ctx.stroke(); ctx.restore();
      }
      // contador: uma florzinha acende para cada planta que floresceu
      this.plants.filter(p => p.main).forEach((p, i) => {
        const x = 800 + (i - 1) * 78, on = p.b >= 1;
        circle(x, 62, 34, on ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.55)');
        drawSmallFlower(x, 96, on ? 1 : .7, on ? p.col : '#bdb6c9', t, .8);
      });
    }
    for (const p of this.plants) drawPlant(p.x, this.gy(p.x), p.g, p.b, t, p.col);
    ctx.fillStyle = '#4aa8ff';
    for (const dr of this.drops) {
      ctx.beginPath(); ctx.moveTo(dr.x, dr.y - 14);
      ctx.quadraticCurveTo(dr.x + 7, dr.y, dr.x, dr.y + 4); ctx.quadraticCurveTo(dr.x - 7, dr.y, dr.x, dr.y - 14); ctx.fill();
    }
    const c = this.cloud;
    drawCloud(c.x, c.y, c.drag ? 1.06 : 1 + Math.sin(t * 2) * .015,
      { face: true, mood: c.drag ? 'wow' : 'happy', blink: blink(t, 1), color: this.raining ? '#eef3fa' : '#fff' });
    for (const f of this.flies) drawButterfly(f.x, f.y, t, f.col, 1 + f.spin * .4);
  }
};

