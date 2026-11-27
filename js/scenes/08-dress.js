/* =====================================================================
   Fenômenos da Natureza — cena 8: que tempo faz?
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 8 — QUE TEMPO FAZ? (desafio de associação)
   O tempo muda (sol, chuva, neve, vento) e a criança arrasta para o
   ursinho o objeto certo (6 rodadas). Errar só faz o objeto voltar com um "hum?".
   No modo livre, o objeto escolhido muda o tempo.
   ===================================================================== */
const WX = { sun: ['#5cc3ff', '#d8f3ff'], rain: ['#7d93b2', '#c9d4e2'], snow: ['#a9b8e0', '#eef2ff'], wind: ['#7fd3ff', '#e3f6ff'] };
const SDress = {
  prompts: {
    sun: 'Está sol! O que o ursinho precisa?',
    rain: 'Está chovendo! O que o ursinho precisa?',
    snow: 'Está nevando! O que vai esquentar o ursinho?',
    wind: 'Está ventando! Com o que o ursinho pode brincar?'
  },
  bx: 800, by: 450,
  init() {
    // desafio: 6 rodadas (os 4 tempos + 2 repetidos), sem repetir o mesmo tempo seguido
    const a = shuffle(['sun', 'rain', 'snow', 'wind']), b = shuffle(['sun', 'rain', 'snow', 'wind'].filter(k => k !== a[3])).slice(0, 2);
    this.done = false; this.order = [...a, ...b]; this.r = 0;
    this.wx = this.pwx = this.order[0]; this.wk = 1;
    this.wear = null; this.nextT = 0; this.wrong = 0; this.tilt = 0; this.happy = 0; this.grab = null; this.fx = []; this.acc = 0;
    this.items = ['sun', 'rain', 'snow', 'wind'].map(k => ({ k, x: 800, y: V.y1 + 120, hx: 0, hy: 0, tx: 0, ty: 0, ret: true, drag: false, glow: 0, hide: false }));
    this.layout();
    this.intro = this.prompts[this.wx];
  },
  layout() {
    const xs = shuffle([380, 650, 950, 1220]);
    this.items.forEach((it, i) => { it.hx = it.tx = xs[i]; it.hy = it.ty = 760; it.ret = true; it.hide = false; it.glow = 0; });
  },
  setWx(k) { if (k === this.wx) return; this.pwx = this.wx; this.wx = k; this.wk = 0; },
  down(x, y) {
    for (const it of this.items) if (!it.hide && dist(x, y, it.x, it.y) < 90) { this.grab = { it, ox: it.x - x, oy: it.y - y }; it.drag = true; it.ret = false; Snd.pop(); return; }
    if (dist(x, y, this.bx, this.by + 20) < 190) { this.happy = Math.max(this.happy, .8); Snd.chirp(); sparkle(this.bx, this.by - 140, 6); return; }
    sparkle(x, y, 5); Snd.twinkle();
  },
  move(x, y) { const g = this.grab; if (g) { g.it.x = x + g.ox; g.it.y = y + g.oy; } },
  up() {
    const g = this.grab; if (!g) return; this.grab = null;
    const it = g.it; it.drag = false;
    const back = () => { it.tx = it.hx; it.ty = it.hy; it.ret = true; };
    if (dist(it.x, it.y, this.bx, this.by) > 270) { back(); return; }
    if (this.done) { this.wear = it.k; this.setWx(it.k); this.happy = 1; Snd.grow(); sparkle(this.bx, this.by - 100, 10); back(); return; }
    if (this.nextT > 0) { back(); return; }
    if (it.k === this.wx) {
      this.wear = it.k; it.hide = true; this.happy = 1.4; this.wrong = 0;
      Snd.grow(); Snd.chime(); sparkle(this.bx, this.by - 100, 14);
      say(pick(['Muito bem!', 'Isso mesmo!', 'Acertou!'])); this.nextT = 2.4;
    } else {
      back(); this.tilt = 1; Snd.boop(); this.wrong++;
      if (this.wrong === 1) say('Hum... vamos tentar outro?');
      if (this.wrong >= 2) { this.items.find(i => i.k === this.wx).glow = 4; pokeHint(); }
    }
  },
  hint() {
    if (this.done || this.nextT > 0) return null;
    const it = this.items.find(i => i.k === this.wx);
    return { path: u => [lerp(it.hx, this.bx, u), lerp(it.hy, this.by - 20, u) - Math.sin(u * Math.PI) * 60] };
  },
  help() { return this.done ? 'Leve um objeto até o ursinho e veja o tempo mudar!' : this.prompts[this.wx]; },
  update(dt, t, dts) {
    this.wk = Math.min(1, this.wk + .02 * dt);
    this.happy = Math.max(0, this.happy - dts); this.tilt = Math.max(0, this.tilt - dts * 1.2);
    for (const it of this.items) {
      if (it.glow > 0) it.glow -= dts;
      if (it.ret && !it.drag) {
        const k = 1 - Math.pow(.85, dt); it.x += (it.tx - it.x) * k; it.y += (it.ty - it.y) * k;
        if (Math.abs(it.tx - it.x) < .5 && Math.abs(it.ty - it.y) < .5) { it.x = it.tx; it.y = it.ty; it.ret = false; }
      }
    }
    if (this.nextT > 0) {
      this.nextT -= dts;
      if (this.nextT <= 0) {
        this.r++;
        if (this.r >= this.order.length) { this.done = true; celebrate(); say('Você ajudou o ursinho em todo tipo de tempo!'); this.layout(); }
        else {
          const k = this.order[this.r]; this.setWx(k); this.wear = null; this.layout();
          setTimeout(() => { if (cur === this && this.wx === k && !this.done) say(this.prompts[k]); }, 700);
        }
      }
    }
    // efeitos do tempo
    const W = this.wx, a = this.wk;
    this.acc += (W === 'rain' ? 1.4 : W === 'snow' ? .5 : 0) * a * dt;
    while (this.acc >= 1) {
      this.acc--;
      this.fx.push(W === 'rain' ? { s: false, x: rand(V.x0, V.x1), y: rand(V.y0 - 40, 120), vy: rand(10, 14) }
                                : { s: true, x: rand(V.x0, V.x1), y: V.y0 - 20, vy: rand(1.4, 2.4), ph: rand(0, 6), sz: rand(6, 11), rot: 0 });
    }
    const ux = this.bx + 65, uy = this.by - 274;
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i]; f.y += f.vy * dt;
      if (f.s) { f.x += Math.sin(t * 2 + f.ph) * .7 * dt; f.rot += .02 * dt; }
      let hit = f.y > 660;
      if (!f.s && this.wear === 'rain' && f.y < uy + 5 && dist(f.x, f.y, ux, uy) < 150) hit = true;
      if (hit) { if (!f.s) addP({ x: f.x, y: f.y, vx: rand(-2, 2), vy: rand(-3, -1), g: .3, size: 4, color: '#cfe6ff', decay: .08 }); this.fx.splice(i, 1); }
    }
    if (W === 'wind' && Math.random() < .12 * a * dt) addP({ type: 'streak', x: rand(V.x0, V.x1), y: rand(120, 560), vx: rand(10, 15), size: rand(60, 120), decay: .02 });
    if (W === 'wind' && Math.random() < .05 * a * dt) addP({ type: 'leaf', x: V.x0 - 20, y: rand(150, 600), vx: rand(6, 10), vy: rand(-1, 1), size: 14, color: pick(['#ff9f43', '#ffd93d', '#8bd450']), decay: .005, vr: .1 });
  },
  drawItem(it, t) {
    const { x, y } = it;
    if (it.glow > 0) { ctx.save(); ctx.globalAlpha = .5 + .4 * Math.sin(t * 8); circle(x, y, 86, '#fff6a8'); ctx.restore(); }
    ctx.save(); ctx.shadowColor = 'rgba(0,40,90,.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; circle(x, y, 64, '#fff'); ctx.restore();
    if (it.k === 'sun') icoGlasses(x, y, 1);
    else if (it.k === 'rain') umbrellaAt(x, y - 16, 44);
    else if (it.k === 'snow') icoBeanie(x, y + 4, 1);
    else icoKite(x, y - 14, .9, t);
  },
  draw(t) {
    const A = WX[this.pwx], B = WX[this.wx], k = this.wk;
    skyGrad(css(mixA(A[0], B[0], k)), css(mixA(A[1], B[1], k)), 640);
    const amt = w => (this.wx === w ? k : 0) + (this.pwx === w && this.pwx !== this.wx ? 1 - k : 0);
    const sunA = Math.min(1, amt('sun') + amt('wind') * .8);
    if (sunA > .01) { ctx.save(); ctx.globalAlpha = sunA; drawSun(1350, 150, 65, t); ctx.restore(); }
    const cl = amt('rain') + amt('snow');
    if (cl > .01) {
      ctx.save(); ctx.globalAlpha = Math.min(1, cl);
      const col = amt('rain') > .5 ? '#dfe7f2' : '#f4f7ff';
      drawCloud(420, 150, 1, { face: true, color: col, blink: blink(t, 7) });
      drawCloud(1180, 130, .9, { face: true, color: col, blink: blink(t, 8) });
      ctx.restore();
    }
    const sn = amt('snow');
    groundPath(x => 560 + 40 * Math.sin(x / 300), css(mixA('#a6e38f', '#eef3ff', sn)));
    drawTree(180, 640, 1, sn); drawTree(1440, 640, .9, sn);
    groundPath(x => 640 + 12 * Math.sin(x / 200), css(mixA('#76cc52', '#f8fbff', sn * .9)));
    const rn = amt('rain');
    if (rn > .01) { ctx.save(); ctx.globalAlpha = rn * .6; ellipse(520, 690, 80, 14, '#8fb8e8'); ellipse(1100, 700, 60, 11, '#8fb8e8'); ctx.restore(); }
    const shiver = this.wx === 'snow' && this.wear !== 'snow' && this.happy <= 0 ? Math.sin(t * 40) * 3 : 0;
    drawBear(this.bx + shiver, this.by, t, {
      bounce: this.happy > 0 ? Math.abs(Math.sin(this.happy * 8)) * 26 : 0,
      tilt: Math.sin(this.tilt * 10) * .12 * this.tilt,
      happy: this.happy > 0, hmm: this.tilt > 0,
      squint: this.wx === 'sun' && this.wear !== 'sun',
      wear: this.wear, blink: blink(t, 9)
    });
    for (const f of this.fx) {
      if (f.s) drawFlake(f.x, f.y, f.sz, f.rot);
      else { ctx.strokeStyle = 'rgba(80,140,230,.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - 3, f.y - 18); ctx.stroke(); }
    }
    rr(250, 684, 1100, 152, 56, 'rgba(255,255,255,.5)');
    for (const it of this.items) if (!it.hide && !it.drag) this.drawItem(it, t);
    for (const it of this.items) if (!it.hide && it.drag) this.drawItem(it, t);
    // progresso: um coração para cada rodada certa
    if (!this.done) for (let i = 0; i < this.order.length; i++) {
      const x = 800 + (i - (this.order.length - 1) / 2) * 62, y = 60, on = i < this.r || (i === this.r && this.nextT > 0);
      circle(x, y, 26, on ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.5)');
      ctx.save(); ctx.translate(x, y + 2); ctx.scale(on ? 1 : .8, on ? 1 : .8);
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-26, -6, -12, -24, 0, -10); ctx.bezierCurveTo(12, -24, 26, -6, 0, 12);
      ctx.fillStyle = on ? '#ff5a8a' : 'rgba(200,190,210,.9)'; ctx.fill(); ctx.restore();
    }
  }
};

