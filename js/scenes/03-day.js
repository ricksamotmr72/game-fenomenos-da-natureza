/* =====================================================================
   Fenômenos da Natureza — cena 3: dia e noite
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 3 — DIA E NOITE
   Arrastar o céu gira a "roda" do Sol e da Lua: o céu muda de cor,
   estrelas aparecem, a corujinha acorda e as luzes da casa acendem.
   Desafio: trazer a noite, acender as 5 estrelinhas e trazer o dia de volta.
   ===================================================================== */
const SDay = {
  intro: 'Arraste o Sol para baixo e veja a noite chegar!',
  cx: 800, cy: 1040, R: 780,
  init() {
    this.a = -Math.PI / 2 - .45; this.av = 0; this.grab = null; this.auto = null;
    this.phase = 0; this.done = false; this.prevD = 1;
    this.stars = []; for (let i = 0; i < 50; i++) this.stars.push({ x: rand(-300, 1900), y: rand(30, 540), r: rand(2.5, 5.5), ph: rand(0, 6) });
    this.flies = []; for (let i = 0; i < 12; i++) this.flies.push({ x: rand(100, 1500), y: rand(560, 820), ph: rand(0, 6) });
    this.owlB = 0; this.birdB = 0; this.houseB = 0; this.zT = 1; this.chirpT = 2;
    this.flowers = [[150, '#ff6fa8'], [300, '#ffd93d'], [560, '#b46bff'], [700, '#ff9f43'], [1010, '#4d96ff'], [1400, '#ff6fa8'], [1520, '#ffd93d']];
    // Desafio da noite: 5 estrelinhas dormindo para acender com um toque
    this.big = [[230, 150], [520, 90], [1080, 90], [1370, 160], [800, 440]].map(([x, y]) => ({ x, y, lit: 0, pop: 0 }));
    this.litN = 0;
  },
  /* fase: 0 = trazer a noite, 1 = acender estrelas, 2 = trazer o dia, 3 = pronto */
  day() { return smooth(.3, .62, -Math.sin(this.a)); },
  body(moon) { const a = this.a + (moon ? Math.PI : 0); return [this.cx + this.R * Math.cos(a), this.cy + this.R * Math.sin(a)]; },
  down(x, y) {
    if (dist(x, y, 400, 560) < 75) { this.owlB = 1; Snd.hoot(); sparkle(400, 540, 6); return; }
    if (dist(x, y, 905, 625) < 60) { this.birdB = 1; Snd.chirp(); addP({ type: 'text', txt: '♪', x: 930, y: 590, vy: -1.2, vx: .5, size: 34, color: '#ff6b9a', decay: .015 }); return; }
    if (x > 1060 && x < 1300 && y > 470 && y < 710) { this.houseB = 1; Snd.twinkle(); sparkle(1180, 590, 10); return; }
    if (this.day() < .4) for (const s of this.big) if (!s.lit && dist(x, y, s.x, s.y) < 80) {
      s.lit = 1; s.pop = 1; this.litN++; Snd.count(this.litN); sparkle(s.x, s.y, 14);
      if (this.phase === 1 && this.litN < this.big.length) say(NUMS[this.litN - 1] + '!');
      return;
    }
    const [sx, sy] = this.body(0), [mx, my] = this.body(1);
    const onBody = dist(x, y, sx, sy) < 150 || dist(x, y, mx, my) < 150;
    if (onBody || y < 700) { this.grab = { on: onBody, la: Math.atan2(y - this.cy, x - this.cx), moved: 0 }; this.auto = null; this.av = 0; }
  },
  move(x, y) {
    const g = this.grab; if (!g) return;
    const ang = Math.atan2(y - this.cy, x - this.cx);
    let da = ang - g.la;
    while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    this.a += da; g.moved += Math.abs(da); this.av = clamp(da, -.08, .08); g.la = ang;
  },
  up(x, y) {
    const g = this.grab; this.grab = null; if (!g) return;
    if (g.moved < .03) {
      this.av = 0;
      if (g.on) { this.auto = this.a + Math.PI; Snd.pop(); }       // tocar no Sol/Lua: gira sozinho
      else if (this.day() < .4) {                                   // à noite: estrela cadente
        addP({ type: 'shoot', x, y, vx: rand(9, 13), vy: rand(3, 5), size: 12, decay: .02 }); Snd.twinkle();
      } else { sparkle(x, y, 6); Snd.twinkle(); }
    }
  },
  hint() {
    if (this.done) return null;
    if (this.phase === 1 && this.day() < .4) {
      const s = this.big.find(s => !s.lit);
      if (s) return { tap: true, path: () => [s.x, s.y] };
    }
    const a0 = this.a + (this.day() > .5 ? 0 : Math.PI);
    return { path: u => { const a = a0 + u * 1.3; return [this.cx + (this.R - 10) * Math.cos(a), this.cy + (this.R - 10) * Math.sin(a)]; } };
  },
  help() {
    return this.phase === 1 ? (this.day() < .4 ? 'Toque nas estrelinhas para acender!' : 'Traga a noite de novo para acender as estrelinhas!')
      : this.phase === 2 ? 'Agora traga o Sol de volta!' : this.intro;
  },
  update(dt, t, dts) {
    if (this.auto !== null) {
      this.a += (this.auto - this.a) * (1 - Math.pow(.95, dt));
      if (Math.abs(this.auto - this.a) < .005) { this.a = this.auto; this.auto = null; }
    } else if (!this.grab) {
      this.a += this.av * dt; this.av *= Math.pow(.9, dt);
    }
    // mantém o ângulo entre 0 e 2π, deslocando o alvo automático junto
    const na = ((this.a % TAU) + TAU) % TAU;
    if (this.auto !== null) this.auto += na - this.a;
    this.a = na;
    const d = this.day();
    if (this.prevD > .5 && d <= .5) setTimeout(() => Snd.hoot(), 300);
    if (this.prevD < .5 && d >= .5) Snd.chirp();
    if (this.phase === 0 && d < .06) {
      this.phase = 1; Snd.lullaby(); sparkle(800, 250, 18);
      say('Boa noite! As estrelinhas estão dormindo. Toque nelas para acender!');
    } else if (this.phase === 1 && this.litN >= this.big.length) {
      this.phase = 2; Snd.chime();
      say('Que céu lindo! Agora traga o Sol de volta!');
    } else if (this.phase === 2 && d > .94) {
      this.phase = 3; this.done = true; celebrate(); say('Bom dia! O Sol voltou!');
    }
    for (const s of this.big) s.pop = Math.max(0, s.pop - dts * 2);
    this.prevD = d;
    this.owlB = Math.max(0, this.owlB - dts * 1.5); this.birdB = Math.max(0, this.birdB - dts * 1.5); this.houseB = Math.max(0, this.houseB - dts);
    this.zT -= dts;
    if (this.zT <= 0) {
      this.zT = 1.1;
      const zp = d < .4 ? [925, 600] : d > .6 ? [430, 520] : null;   // dorme o passarinho à noite; a coruja de dia
      if (zp) addP({ type: 'text', txt: 'z', x: zp[0], y: zp[1], vx: .5, vy: -.7, size: rand(24, 34), color: '#fff', decay: .009 });
    }
    this.chirpT -= dts;
    if (d > .7 && this.chirpT <= 0) { this.chirpT = rand(4, 7); addP({ type: 'text', txt: '♪', x: 930, y: 590, vy: -1, vx: .6, size: 30, color: '#ff6b9a', decay: .012 }); }
    for (const f of this.flies) f.ph += dts;
  },
  draw(t) {
    const d = this.day(), n = 1 - d, sunset = Math.max(0, 1 - Math.abs(d - .5) * 2.2);
    let top = mixA('#141a4a', '#5cc3ff', d), bot = mixA('#3e3a8c', '#cdf1ff', d);
    top = mixA(top, '#ff8fa3', sunset * .25); bot = mixA(bot, '#ffb36b', sunset * .75);
    skyGrad(css(top), css(bot), 700);
    if (n > .02) for (const s of this.stars) {
      ctx.save(); ctx.globalAlpha = n * (.55 + .45 * Math.sin(t * 2.5 + s.ph));
      ctx.fillStyle = '#fff8c8'; starPath(s.x, s.y, s.r * 2, 0, 4, .35); ctx.fill(); ctx.restore();
    }
    // estrelinhas grandes: dormindo (cinza) ou acesas (amarelas e sorrindo)
    if (n > .02) for (const s of this.big) {
      const sc = 1 + Math.sin(s.pop * Math.PI) * .35 + (s.lit ? Math.sin(t * 3 + s.x) * .04 : 0);
      ctx.save(); ctx.globalAlpha = n; ctx.translate(s.x, s.y); ctx.scale(sc, sc);
      if (s.lit) {
        const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 90);
        g.addColorStop(0, 'rgba(255,240,150,.55)'); g.addColorStop(1, 'rgba(255,240,150,0)'); circle(0, 0, 90, g);
      } else if (this.phase === 1) { ctx.globalAlpha = n * (.25 + .2 * Math.sin(t * 4 + s.x)); circle(0, 0, 70, '#fff'); ctx.globalAlpha = n; }
      starPath(0, 4, 50, 0, 5, .5); ctx.fillStyle = s.lit ? '#ffd93d' : '#8d93b8'; ctx.fill();
      ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = s.lit ? '#f2a900' : '#6b7199'; ctx.stroke();
      face(0, 10, .5, { mood: s.lit ? 'happy' : 'sleep' });
      ctx.restore();
    }
    if (!this.done) {
      ctx.save(); ctx.globalAlpha = .22; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.setLineDash([4, 24]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(this.cx, this.cy, this.R, Math.PI, TAU); ctx.stroke(); ctx.restore();
    }
    const [sx, sy] = this.body(0), [mx, my] = this.body(1);
    drawMoon(mx, my, 72, t);
    drawSun(sx, sy, 80, t);
    const hill = css(mixA('#2c4870', '#8fdc6f', d));
    groundPath(x => 640 + 45 * Math.sin(x / 320 + 2), hill);
    // árvore com corujinha
    const trunk = css(mixA('#4a3526', '#8b5a2b', d)), leaf = css(mixA('#1f4a3a', '#4caf50', d));
    rr(375, 470, 50, 240, 20, trunk);
    for (const [ox, oy, r] of [[0, -40, 110], [-90, 10, 80], [90, 10, 80], [-40, 60, 70], [50, 60, 70]]) circle(400 + ox, 430 + oy, r, leaf);
    ellipse(400, 565, 42, 52, '#2a1c14');
    const peek = n * 12 + this.owlB * 10, ox = 400, oy = 578 - peek;
    ctx.save(); ctx.beginPath(); ctx.ellipse(400, 565, 42, 52, 0, 0, TAU); ctx.clip();
    circle(ox, oy, 36, '#b07a4a'); ellipse(ox, oy + 16, 20, 18, '#e6c39a');
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(ox - 30, oy - 26); ctx.lineTo(ox - 22, oy - 46); ctx.lineTo(ox - 12, oy - 30); ctx.fillStyle = '#b07a4a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(ox + 30, oy - 26); ctx.lineTo(ox + 22, oy - 46); ctx.lineTo(ox + 12, oy - 30); ctx.fill();
    const owlAwake = n > .5 || this.owlB > 0;
    for (const s of [-1, 1]) {
      circle(ox + s * 15, oy - 6, 13, '#fff');
      if (owlAwake) { circle(ox + s * 15, oy - 6, 7, '#3b2b2b'); circle(ox + s * 15 + 2, oy - 9, 2.5, '#fff'); }
      else { ctx.save(); ctx.strokeStyle = '#3b2b2b'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ox + s * 15, oy - 8, 7, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); ctx.restore(); }
    }
    ctx.beginPath(); ctx.moveTo(ox - 6, oy + 6); ctx.lineTo(ox + 6, oy + 6); ctx.lineTo(ox, oy + 16); ctx.closePath(); ctx.fillStyle = '#ff9f1c'; ctx.fill();
    // casinha
    const hx = 1180, hy = 700;
    ctx.save(); ctx.translate(hx, hy); const hs = 1 + Math.sin(this.houseB * Math.PI) * .04; ctx.scale(hs, 2 - hs); ctx.translate(-hx, -hy);
    rr(hx - 110, hy - 150, 220, 152, 14, css(mixA('#8a76a0', '#ffe1b3', d)));
    ctx.beginPath(); ctx.moveTo(hx - 138, hy - 142); ctx.lineTo(hx, hy - 255); ctx.lineTo(hx + 138, hy - 142); ctx.closePath();
    ctx.fillStyle = css(mixA('#8a3b5a', '#ff6b6b', d)); ctx.lineJoin = 'round'; ctx.fill();
    rr(hx - 26, hy - 88, 52, 90, 14, css(mixA('#5c3a2a', '#b5653a', d)));
    for (const wx of [hx - 92, hx + 42]) {
      if (n > .1) { const g = ctx.createRadialGradient(wx + 25, hy - 100, 5, wx + 25, hy - 100, 90); g.addColorStop(0, `rgba(255,226,122,${.6 * n})`); g.addColorStop(1, 'rgba(255,226,122,0)'); circle(wx + 25, hy - 100, 90, g); }
      rr(wx, hy - 125, 50, 50, 10, css(mixA('#bfe8ff', '#ffe27a', n)));
      ctx.fillStyle = css(mixA('#ffffff', '#c98b2e', n)); ctx.fillRect(wx + 23, hy - 125, 4, 50); ctx.fillRect(wx, hy - 102, 50, 4);
    }
    ctx.restore();
    // cerca + passarinho
    ctx.fillStyle = css(mixA('#6d5a50', '#e8c79a', d));
    for (let fx = 820; fx <= 1000; fx += 45) rr(fx, 640, 18, 70, 8, ctx.fillStyle);
    ctx.fillRect(812, 658, 200, 12);
    const bj = this.birdB * Math.abs(Math.sin(t * 12)) * 14, bx = 905, byy = 628 - bj, awake = d > .5 || this.birdB > 0;
    ellipse(bx, byy, 26, 20, '#5ab0ff'); circle(bx + 18, byy - 14, 15, '#5ab0ff');
    ellipse(bx - 8, byy + 2, 14, 9, '#3d8fe0', .3);
    ctx.beginPath(); ctx.moveTo(bx + 31, byy - 16); ctx.lineTo(bx + 44, byy - 12); ctx.lineTo(bx + 31, byy - 8); ctx.fillStyle = '#ff9f1c'; ctx.fill();
    if (awake) { circle(bx + 22, byy - 17, 4, '#3b2b2b'); circle(bx + 23, byy - 18.5, 1.4, '#fff'); }
    else { ctx.save(); ctx.strokeStyle = '#3b2b2b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(bx + 22, byy - 18, 4.5, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); ctx.restore(); }
    // chão da frente e flores (fecham à noite)
    groundPath(x => 705 + 15 * Math.sin(x / 200), css(mixA('#24425f', '#6cc24a', d)));
    for (const [fx, col] of this.flowers) drawSmallFlower(fx, 790 + 10 * Math.sin(fx / 200), d, col, t, 1.1);
    if (n > .05) for (const f of this.flies) {
      const x = f.x + Math.sin(f.ph * .8) * 60, y = f.y + Math.cos(f.ph * 1.1) * 30, a = n * (.4 + .6 * Math.abs(Math.sin(f.ph * 2)));
      const g = ctx.createRadialGradient(x, y, 1, x, y, 18); g.addColorStop(0, `rgba(255,250,150,${a})`); g.addColorStop(1, 'rgba(255,250,150,0)');
      circle(x, y, 18, g);
    }
  }
};

