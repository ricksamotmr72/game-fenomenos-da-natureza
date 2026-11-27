/* =====================================================================
   Fenômenos da Natureza — cena 7: maré e conchinhas
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 7 — MARÉ E CONCHINHAS (desafio de contagem)
   Tocar na Lua faz o mar baixar e aparecem 4 conchinhas. Quando a praia esvazia,
   o mar volta sozinho com mais. Desafio: 8 conchinhas no balde, contando juntos.
   ===================================================================== */
const STide = {
  intro: 'Toque na Lua! Ela puxa o mar e aparecem conchinhas.',
  bk: [1400, 770],
  init() {
    this.done = false; this.mx = 800; this.mdrag = null; this.mauto = null; this.tide = 1; this.got = 0;
    this.fly = []; this.bucketB = 0; this.saidLow = false; this.returnT = 0; this.moonB = 0;
    this.goal = 8;   // desafio: 8 conchinhas, em duas marés (4 de cada vez)
    this.crab = { x: 300, dir: 1, j: 0 };
    this.bg = mkClouds(3, 70, 220);
    this.spawnShells();
  },
  spawnShells() {
    const pos = shuffle([[330, 705], [560, 650], [760, 740], [980, 672], [1170, 722], [450, 768], [1080, 615], [660, 600]]).slice(0, 4);
    this.shells = pos.map(([x, y]) => ({ x, y, kind: pick(['shell', 'shell', 'star', 'snail']), col: pick(['#ff8fb1', '#ffb36b', '#c9a0ff', '#ffd93d', '#7fd6d0']), rot: rand(-.4, .4), got: false }));
  },
  edge() { return lerp(570, 800, this.tide); },
  moonY(x) { const k = (x - 800) / 620; return 150 + k * k * 120; },
  crabY() { return Math.max(this.edge() + 60, 800); },
  visible(s) { return !s.got && s.y > this.edge() + 14; },
  down(x, y) {
    if (dist(x, y, this.mx, this.moonY(this.mx)) < 150) { this.mdrag = { ox: this.mx - x, moved: 0 }; this.mauto = null; Snd.pop(); return; }
    for (const s of this.shells) if (this.visible(s) && dist(x, y, s.x, s.y) < 80) { this.collect(s); return; }
    if (dist(x, y, this.crab.x, this.crabY()) < 80) { this.crab.j = 1; Snd.pop(); return; }
    if (y > 420 && y < this.edge()) {
      for (let i = 0; i < 10; i++) addP({ x, y, vx: rand(-5, 5), vy: rand(-9, -3), g: .4, size: rand(5, 9), color: pick(['#fff', '#bfe9ff']), decay: .03 });
      Snd.splash(); return;
    }
    sparkle(x, y, 5); Snd.twinkle();
  },
  move(x) { const m = this.mdrag; if (!m) return; const nx = clamp(x + m.ox, 150, 1450); m.moved += Math.abs(nx - this.mx); this.mx = nx; },
  up() {
    const m = this.mdrag; this.mdrag = null;
    if (!m || m.moved >= 15) return;
    // toque na Lua: ela anda sozinha para o lado e o mar baixa
    if (this.tide > .5) { this.mauto = this.mx >= 800 ? 1380 : 220; this.moonB = 1; Snd.whoosh(.5); }
    else if (this.done) this.mauto = 800;                       // modo livre: o mar volta
    else { this.moonB = 1; sparkle(this.mx, this.moonY(this.mx), 8); Snd.twinkle(); pokeHint(); }  // mar já baixo: a dica mostra as conchas
  },
  /* o pequeno pode tocar na Lua? (mar alto, sem conchas à vista) */
  moonTurn() { return !this.done && this.tide > .6 && this.returnT <= 0 && this.mauto === null && !this.shells.some(s => this.visible(s)); },
  collect(s) {
    s.got = true; this.got++;
    this.fly.push({ s, t: 0, x0: s.x, y0: s.y });
    Snd.count(this.got); sparkle(s.x, s.y, 8);
    say(this.got <= NUMS.length ? NUMS[this.got - 1] + '!' : 'Mais uma!');
  },
  hint() {
    if (this.done) return null;
    const vis = this.shells.find(s => this.visible(s));
    if (vis) return { tap: true, path: () => [vis.x, vis.y] };
    if (this.moonTurn()) return { tap: true, path: () => [this.mx, this.moonY(this.mx)] };
    return null;
  },
  help() {
    return this.shells.some(s => this.visible(s)) ? 'Toque nas conchinhas e vamos contar juntos!' : this.intro;
  },
  update(dt, t, dts) {
    if (this.mauto !== null) { this.mx += (this.mauto - this.mx) * (1 - Math.pow(.94, dt)); if (Math.abs(this.mauto - this.mx) < 1) this.mauto = null; }
    const target = clamp(1 - Math.abs(this.mx - 800) / 480, 0, 1);
    this.tide += (target - this.tide) * (1 - Math.pow(.975, dt));
    if (!this.saidLow && !this.done && this.tide < .35) { this.saidLow = true; Snd.chime(); say(this.got === 0 ? 'O mar baixou! Toque nas conchinhas.' : 'Mais conchinhas! Vamos continuar contando.'); }
    this.moonB = Math.max(0, this.moonB - dts * 1.5);
    updClouds(this.bg, dt);
    this.bucketB = Math.max(0, this.bucketB - dts * 2);
    const cr = this.crab; cr.x += cr.dir * .7 * dt; if (cr.x > 1200) cr.dir = -1; if (cr.x < 150) cr.dir = 1; cr.j = Math.max(0, cr.j - dts * 1.2);
    for (let i = this.fly.length - 1; i >= 0; i--) {
      const f = this.fly[i]; f.t += dts * 1.4;
      if (f.t >= 1) { this.fly.splice(i, 1); this.bucketB = 1; Snd.pop(); sparkle(this.bk[0], this.bk[1] - 60, 6); }
    }
    if (!this.done && this.got >= this.goal && this.fly.length === 0) { this.done = true; celebrate(); say('Oito conchinhas! A Lua puxa o mar e faz a maré.'); }
    const empty = this.shells.every(s => s.got);
    // praia vazia: a Lua volta SOZINHA para o meio e o mar sobe trazendo mais conchinhas
    if (!this.done && empty && this.fly.length === 0 && this.got < this.goal && this.returnT <= 0 && this.tide < .5 && this.mauto === null) {
      this.returnT = 1.4; say('Muito bem! Olha, o mar está voltando e trazendo mais conchinhas!');
    }
    if (this.returnT > 0) { this.returnT -= dts; if (this.returnT <= 0) { this.returnT = 0; this.mauto = 800; Snd.splash(); } }
    if (empty && this.tide > .9) {
      this.spawnShells(); this.saidLow = false;
      if (!this.done && this.got > 0) setTimeout(() => { if (cur === this && !this.done) { say('Toque na Lua de novo!'); pokeHint(); } }, 600);
    }
  },
  drawBucket(t) {
    const [bx, by] = this.bk, s = 1 + Math.sin(this.bucketB * Math.PI) * .1;
    const inB = this.got - this.fly.length;
    // contador: 8 conchinhas (2 fileiras de 4) que ganham cor ao entrar no balde
    if (!this.done) {
      rr(bx - 118, by - 268, 236, 128, 30, 'rgba(255,255,255,.55)');
      for (let i = 0; i < this.goal; i++) {
        const on = i < inB, x = bx - 81 + (i % 4) * 54, y = by - 235 + Math.floor(i / 4) * 58;
        drawShell(x, y, 'shell', on ? ['#ff8fb1', '#ffd93d', '#c9a0ff', '#7fd6d0'][i % 4] : '#d9cbb4', on ? .62 : .5);
      }
    }
    ctx.save(); ctx.translate(bx, by); ctx.scale(s, 2 - s);
    ctx.strokeStyle = '#c94a4a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -55, 62, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    for (let i = 0; i < Math.min(6, inB); i++) drawShell(-40 + i * 16, -62 - (i % 2) * 8, 'shell', ['#ff8fb1', '#ffd93d', '#c9a0ff'][i % 3], .5);
    ctx.beginPath(); ctx.moveTo(-62, -55); ctx.lineTo(62, -55); ctx.lineTo(46, 50); ctx.lineTo(-46, 50); ctx.closePath(); ctx.fillStyle = '#ff5a5f'; ctx.fill();
    rr(-68, -64, 136, 18, 9, '#ff8a8a');
    ellipse(-20, 0, 8, 24, 'rgba(255,255,255,.35)', .1);
    ctx.restore();
  },
  draw(t) {
    skyGrad('#86ccff', '#ffe6c9', 430);
    drawClouds(this.bg);
    // Lua brilha e pulsa quando é a vez de tocar nela
    const my = this.moonY(this.mx);
    if (this.moonTurn()) {
      const p = (t * .8) % 1;
      ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${.9 * (1 - p)})`; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(this.mx, my, 80 + p * 70, 0, TAU); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = .3 + .15 * Math.sin(t * 4); circle(this.mx, my, 100, '#fff6c8'); ctx.restore();
    }
    const ms = 1 + Math.sin(this.moonB * Math.PI) * .15 + (this.moonTurn() ? Math.sin(t * 4) * .04 : 0);
    ctx.save(); ctx.translate(this.mx, my); ctx.scale(ms, ms); drawMoon(0, 0, 64, t); ctx.restore();
    const E = this.edge();
    const sg = ctx.createLinearGradient(0, 420, 0, 900); sg.addColorStop(0, '#f7dca0'); sg.addColorStop(1, '#efc77f');
    ctx.fillStyle = sg; ctx.fillRect(V.x0, 420, V.x1 - V.x0, V.y1 - 420);
    const wg = ctx.createLinearGradient(0, E - 10, 0, E + 60); wg.addColorStop(0, 'rgba(190,150,90,.45)'); wg.addColorStop(1, 'rgba(190,150,90,0)');
    ctx.fillStyle = wg; ctx.fillRect(V.x0, E - 10, V.x1 - V.x0, 70);
    for (const s of this.shells) if (!s.got) {
      // conchinhas à vista ganham um círculo claro e pulsam, para ficar claro que dá para pegar
      if (this.visible(s)) { const p = .5 + .5 * Math.sin(t * 4 + s.x); ctx.save(); ctx.globalAlpha = .35 + .25 * p; circle(s.x, s.y, 58 + p * 6, '#fffbe6'); ctx.restore(); }
      drawShell(s.x, s.y, s.kind, s.col, this.visible(s) ? 1.3 + Math.sin(t * 4 + s.x) * .05 : 1.1, s.rot);
    }
    const wavy = x => E + Math.sin(x / 90 + t * 1.5) * 8 + Math.sin(x / 37 + t * 2.3) * 3;
    ctx.beginPath(); ctx.moveTo(V.x0 - 10, 420); ctx.lineTo(V.x1 + 10, 420);
    for (let x = V.x1 + 10; x >= V.x0 - 30; x -= 20) ctx.lineTo(x, wavy(x));
    ctx.closePath();
    const sea = ctx.createLinearGradient(0, 420, 0, 800); sea.addColorStop(0, '#2f9fe0'); sea.addColorStop(1, '#8fe0f5');
    ctx.save(); ctx.globalAlpha = .88; ctx.fillStyle = sea; ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
    for (let x = V.x0 - 10; x <= V.x1 + 10; x += 20) ctx.lineTo(x, wavy(x));
    ctx.stroke(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(V.x0, 420, V.x1 - V.x0, 5);
    for (const s of this.shells) if (this.visible(s)) {
      ctx.save(); ctx.globalAlpha = .5 + .5 * Math.sin(t * 4 + s.x); ctx.fillStyle = '#fff'; starPath(s.x + 26, s.y - 26, 11, 0, 4, .3); ctx.fill(); ctx.restore();
    }
    const cr = this.crab;
    drawCrab(cr.x, this.crabY() - (cr.j > 0 ? Math.abs(Math.sin(cr.j * 9)) * 30 : 0) + Math.abs(Math.sin(t * 6)) * 3, .8);
    this.drawBucket(t);
    for (const f of this.fly) {
      const u = ease(Math.min(1, f.t)), [x, y] = qpt(f.x0, f.y0, (f.x0 + this.bk[0]) / 2, 330, this.bk[0], this.bk[1] - 60, u);
      drawShell(x, y, f.s.kind, f.s.col, 1 - u * .4, f.t * 6);
    }
  }
};

