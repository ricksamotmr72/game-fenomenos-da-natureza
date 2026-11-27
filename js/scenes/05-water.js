/* =====================================================================
   Fenômenos da Natureza — cena 5: ciclo da água
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 5 — CICLO DA ÁGUA (desafio em etapas)
   Tocar no Sol esquenta o lago: gotinhas sobem e enchem a nuvem (5 gotinhas).
   Nuvem cheia → tocar faz chover; arrastar a nuvem mira a chuva. Desafio: molhar as 6 flores.
   ===================================================================== */
const SWater = {
  intro: 'Toque no Sol para esquentar a água do lago!',
  lakeX: 540,
  gy(x) { return 720 + 18 * Math.sin(x / 240); },
  init() {
    this.done = false; this.cloud = { x: 1240, y: 215, w: 0, wob: 0 }; this.grab = null;
    this.lake = 1; this.river = 0; this.vapors = []; this.drops = [];
    this.rain = 0; this.sunP = 0; this.cd = 0; this.acc = 0; this.dripT = 0; this.saidFull = false; this.saidMove = false;
    this.fish = [{ j: 0, x0: 400 }, { j: 0, x0: 600 }];
    // 6 flores espalhadas: é preciso arrastar a nuvem para regar todas (e encher a nuvem mais de uma vez)
    this.flowers = [1000, 1090, 1180, 1300, 1390, 1480].map((x, i) => ({ x, wet: 0, col: ['#ff6fa8', '#ffd93d', '#b46bff', '#ff9f43', '#4d96ff', '#ff5a8a'][i] }));
    this.bg = mkClouds(2, 90, 170);
  },
  cs() { return .65 + .08 * Math.min(this.cloud.w, 6); },
  full() { return this.cloud.w >= 5; },
  heat() {
    if (this.cd > 0) return;
    this.cd = .3; this.sunP = 1;
    this.vapors.push({ x0: rand(320, 760), t: 0, ph: rand(0, 6) });
    this.lake = Math.max(.55, this.lake - .05);
    Snd.tone(523, .25, { type: 'triangle', vol: .12, to: 784 });
  },
  tapCloud() {
    const c = this.cloud; c.wob = 1;
    if (this.rain > 0) return;
    if (this.full() || (this.done && c.w >= 1)) {
      this.rain = Math.floor(c.w) * .8; Snd.whoosh(.4);
      if (!this.done) say(this.saidMove ? 'Choveu de novo!' : 'Choveu! Arraste a nuvem para molhar todas as flores.');
      this.saidMove = true;
    } else { Snd.boop(); pokeHint(); }   // ainda não está cheia: mostra o Sol
  },
  down(x, y) {
    const c = this.cloud;
    if (dist(x, y, c.x, c.y) < 200 * this.cs()) { this.grab = { ox: c.x - x, moved: 0 }; return; }   // tocar = chover; arrastar = mover
    if (dist(x, y, 260, 170) < 150 || (y > 700 && Math.abs(x - this.lakeX) < 420)) { this.heat(); return; }
    sparkle(x, y, 5); Snd.twinkle();
  },
  move(x) {
    const g = this.grab; if (!g) return;
    const nx = clamp(x + g.ox, 960, 1500); g.moved += Math.abs(nx - this.cloud.x); this.cloud.x = nx;
  },
  up() {
    const g = this.grab; this.grab = null;
    if (g && g.moved < 15) this.tapCloud();
  },
  /* flor com sede mais perto da nuvem */
  dry() {
    let best = null;
    for (const f of this.flowers) if (f.wet < 1 && (!best || Math.abs(f.x - this.cloud.x) < Math.abs(best.x - this.cloud.x))) best = f;
    return best;
  },
  hint() {
    if (this.done) return null;
    const c = this.cloud, f = this.dry();
    if (this.rain > 0) {
      if (!f || Math.abs(f.x - c.x) < 70) return null;
      return { path: u => [lerp(c.x, f.x, u), c.y + 10] };     // arraste a nuvem até a flor seca
    }
    if (this.full()) return { tap: true, path: () => [c.x, c.y + 10] };
    return { tap: true, path: () => [260, 175] };
  },
  help() {
    return this.rain > 0 ? 'Arraste a nuvem até as flores secas!'
      : this.full() ? 'A nuvem está cheia! Toque nela para chover.'
      : this.flowers.some(f => f.wet > 0) ? 'Ainda tem flor com sede! Toque no Sol para encher a nuvem de novo.' : this.intro;
  },
  update(dt, t, dts) {
    const c = this.cloud;
    this.cd -= dts; this.sunP = Math.max(0, this.sunP - dts * 2); c.wob = Math.max(0, c.wob - dts * 2);
    updClouds(this.bg, dt);
    for (let i = this.vapors.length - 1; i >= 0; i--) {
      const v = this.vapors[i]; v.t += .007 * dt;
      if (v.t >= 1) {
        this.vapors.splice(i, 1); c.w = Math.min(8, c.w + 1); c.wob = .6; Snd.pop(); sparkle(c.x, c.y, 6);
        if (!this.done && this.full() && !this.saidFull) { this.saidFull = true; say('A nuvem ficou cheia de gotinhas! Toque nela para chover.'); }
      }
    }
    if (this.rain > 0) {
      this.rain -= dts; c.w = Math.max(0, c.w - dts * 1.25);
      this.acc += .9 * dt;
      while (this.acc >= 1) { this.acc--; this.drops.push({ x: c.x + rand(-120, 120) * this.cs(), y: c.y + 55, vy: rand(6, 9) }); }
      this.dripT -= dts; if (this.dripT <= 0) { Snd.drip(); this.dripT = rand(.08, .18); }
      if (this.rain <= 0) {
        this.rain = 0; c.w = 0; this.saidFull = false;
        setTimeout(() => {   // espera as últimas gotas caírem antes de avisar
          if (cur === this && !this.done && this.rain <= 0 && !this.full()) { say('A nuvem esvaziou! Toque no Sol para encher de novo.'); pokeHint(); }
        }, 1000);
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i]; d.vy = Math.min(d.vy + .4 * dt, 18); d.y += d.vy * dt;
      const gy = this.gy(d.x);
      if (d.y >= gy) {
        this.drops.splice(i, 1);
        addP({ x: d.x, y: gy, vx: rand(-2, 2), vy: rand(-4, -2), g: .3, size: 4, color: '#8ccfff', decay: .07 });
        for (const f of this.flowers) if (Math.abs(f.x - d.x) < 45 && f.wet < 1) {
          f.wet = Math.min(1, f.wet + .035);
          if (f.wet >= 1) { Snd.grow(); sparkle(f.x, gy - 40, 8); }
        }
        this.river = Math.min(1, this.river + .006); this.lake = Math.min(1, this.lake + .002);
      }
    }
    if (!this.done && this.flowers.every(f => f.wet >= 1)) {
      this.done = true; celebrate(); say('A água deu uma volta: subiu, virou nuvem e choveu!');
    }
    for (const f of this.fish) {
      if (f.j > 0) f.j = Math.max(0, f.j - dts * .9);
      else if ((this.done || this.river > .4) && Math.random() < .005 * dt) { f.j = 1; f.x0 = rand(300, 650); }
    }
  },
  draw(t) {
    skyGrad('#6fc6ff', '#e0f5ff', 720);
    if (this.sunP > 0) {
      ctx.save(); ctx.globalAlpha = this.sunP * .35; ctx.fillStyle = '#fff3a0';
      ctx.beginPath(); ctx.moveTo(220, 210); ctx.lineTo(320, 190); ctx.lineTo(920, 770); ctx.lineTo(180, 800); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    drawSun(260, 170, 70 * (1 + this.sunP * .12), t, { mood: this.sunP > .2 ? 'wow' : 'happy' });
    drawClouds(this.bg);
    // montanhas
    ctx.beginPath(); ctx.moveTo(1000, 700); ctx.lineTo(1300, 380); ctx.lineTo(1600, 700); ctx.closePath(); ctx.fillStyle = '#9db8d8'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(1240, 444); ctx.lineTo(1300, 380); ctx.lineTo(1360, 444); ctx.quadraticCurveTo(1300, 430, 1240, 444); ctx.fillStyle = '#fff'; ctx.fill();
    groundPath(x => 640 + 40 * Math.sin(x / 280 + .5), '#a6e38f');
    const wetAvg = this.flowers.reduce((a, f) => a + f.wet, 0) / this.flowers.length;
    const lg = ctx.createLinearGradient(900, 0, 1500, 0);
    lg.addColorStop(0, '#76cc52'); lg.addColorStop(1, css(mixA('#d9b77a', '#76cc52', wetAvg)));
    groundPath(x => this.gy(x), lg);
    // riacho do jardim até o lago
    ctx.save(); ctx.lineCap = 'round';
    const river = () => { ctx.beginPath(); ctx.moveTo(1190, this.gy(1190) + 14); ctx.quadraticCurveTo(1060, 800, 900, 782); };
    ctx.strokeStyle = '#c9a77a'; ctx.lineWidth = 34; river(); ctx.stroke();
    if (this.river > 0) { ctx.globalAlpha = this.river; ctx.strokeStyle = '#4aa8ff'; ctx.lineWidth = 24; river(); ctx.stroke(); }
    ctx.restore();
    // lago
    ellipse(this.lakeX, 780, 410, 82, '#c9a77a');
    const L = this.lake, wg = ctx.createLinearGradient(0, 720, 0, 860);
    wg.addColorStop(0, '#5cc0ff'); wg.addColorStop(1, '#2f8fe0');
    ellipse(this.lakeX, 780 + (1 - L) * 18, 400 * (.7 + .3 * L), 74 * L, wg);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const sx = this.lakeX - 220 + i * 140 + Math.sin(t + i) * 20; ctx.beginPath(); ctx.moveTo(sx, 770 + i % 2 * 20); ctx.lineTo(sx + 40, 770 + i % 2 * 20); ctx.stroke(); }
    ctx.restore();
    for (const f of this.fish) if (f.j > 0) {
      const p = 1 - f.j, fx = f.x0 + p * 140, fy = 780 - Math.sin(p * Math.PI) * 130;
      drawFish(fx, fy, (p - .5) * 1.6);
      if (p > .9) addP({ x: fx, y: 785, vx: rand(-3, 3), vy: rand(-5, -2), g: .3, size: 5, color: '#bfe9ff', decay: .05 });
    }
    // jardim (flores murchas ganham cor com a chuva)
    for (const f of this.flowers) drawSmallFlower(f.x, this.gy(f.x) + 22, f.wet, css(mixA('#b9a58c', f.col, f.wet)), t, 1.3 + .6 * f.wet);
    // gotinhas subindo (evaporação)
    const c = this.cloud;
    for (const v of this.vapors) {
      let [x, y] = qpt(v.x0, 750, v.x0 + 160, 320, c.x, c.y + 30, v.t);
      x += Math.sin(t * 5 + v.ph) * 16 * (1 - v.t);
      ctx.save(); ctx.globalAlpha = .9; drawDroplet(x, y, .95 * (1 - v.t * .4), t, '#bfe6ff'); ctx.restore();
    }
    // nuvem que enche
    const w = Math.min(c.w, 5) / 5;
    drawCloud(c.x + Math.sin(t * 30) * c.wob * 6, c.y, this.cs(),
      { face: true, mood: this.full() && this.rain <= 0 ? 'wow' : 'happy', blink: blink(t, 6), color: css(mixA('#ffffff', '#a9bdd6', w)) });
    if (!this.done) for (let i = 0; i < 5; i++) {
      const on = i < Math.floor(c.w);
      drawDroplet(c.x - 100 + i * 50, c.y - 100 * this.cs() - 30, on ? .42 : .32, t, on ? '#4aa8ff' : 'rgba(255,255,255,.7)', false);
    }
    ctx.fillStyle = '#4aa8ff';
    for (const dr of this.drops) {
      ctx.beginPath(); ctx.moveTo(dr.x, dr.y - 14);
      ctx.quadraticCurveTo(dr.x + 7, dr.y, dr.x, dr.y + 4); ctx.quadraticCurveTo(dr.x - 7, dr.y, dr.x, dr.y - 14); ctx.fill();
    }
  }
};

