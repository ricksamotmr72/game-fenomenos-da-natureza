/* =====================================================================
   Fenômenos da Natureza — cena 6: neve e boneco de neve
   ===================================================================== */
"use strict";

/* =====================================================================
   CENA 6 — NEVE E BONECO DE NEVE (desafio de ordem por tamanho)
   Tocar nas nuvens faz nevar. Com bastante neve, surgem 3 bolas:
   empilhar da maior para a menor. Depois, montar o boneco com 9 peças
   (olhos, nariz, boca, botões, braços, chapéu e cachecol).
   ===================================================================== */
const SSnow = {
  intro: 'Toque nas nuvens para fazer nevar!',
  sx: 1080, R: [95, 70, 50],
  gy(x) { return 770 + 14 * Math.sin(x / 210); },
  init() {
    this.done = false; this.phase = 0; this.snow = 0; this.wave = 0; this.wrong = 0; this.grab = null; this.allDressed = false;
    this.clouds = [{ x: 430, y: 180, t: 0, wob: 0 }, { x: 1130, y: 160, t: 0, wob: 0 }];
    this.flakes = []; this.balls = []; this.stack = []; this.extras = []; this.order = [];
    this.used = {}; this.placedN = { eye: 0, arm: 0 }; this.hintItem = null;
    this.trees = [[110, 1], [250, .8], [1650, 1]];
    this.bg = mkClouds(2, 90, 220);
  },
  stackPos(i) {
    const R = this.R, y0 = this.gy(this.sx) - R[0] + 10, y1 = y0 - R[0] - R[1] + 20, y2 = y1 - R[1] - R[2] + 14;
    return [this.sx, [y0, y1, y2][i]];
  },
  /* Lugares de cada peça no boneco (olhos e braços têm dois lugares cada) */
  slotPos(name) {
    const hx = this.sx, hy = this.stackPos(2)[1], my = this.stackPos(1)[1];
    return {
      hat: [hx, hy - 42], scarf: [hx, hy + 44], nose: [hx + 4, hy + 2], mouth: [hx, hy + 12],
      eyeL: [hx - 18, hy - 12], eyeR: [hx + 18, hy - 12], buttons: [hx, my],
      armL: [hx - 55, my - 10], armR: [hx + 55, my - 10]
    }[name];
  },
  slotsOf(kind) { return kind === 'eye' ? ['eyeL', 'eyeR'] : kind === 'arm' ? ['armL', 'armR'] : [kind]; },
  freeSlots(kind) { return this.slotsOf(kind).filter(s => !this.used[s]); },
  /* ponto de encaixe (onde o dedo deve soltar a peça) */
  dropPt(slot) { const [x, y] = this.slotPos(slot); return slot === 'armL' ? [x - 50, y - 28] : slot === 'armR' ? [x + 50, y - 28] : slot === 'nose' ? [x + 22, y] : slot === 'mouth' ? [x, y + 14] : slot === 'scarf' ? [x, y + 14] : slot === 'hat' ? [x, y - 30] : [x, y]; },
  /* desenha uma peça; no lugar (slot) ou solta na bandeja */
  drawPart(kind, x, y, slot, t) {
    const ink = '#2d2d3a';
    if (kind === 'hat') drawHat(x, y);
    else if (kind === 'scarf') drawScarf(x, y);
    else if (kind === 'nose') drawCarrot(x, y);
    else if (kind === 'eye') { circle(x, y, 8, ink); circle(x + 2.5, y - 2.5, 2.6, '#fff'); }
    else if (kind === 'mouth') for (let k = 0; k < 5; k++) { const a = Math.PI * (.2 + .6 * k / 4); circle(x + Math.cos(a) * 22, y + Math.sin(a) * 18, 4, ink); }
    else if (kind === 'buttons') for (let k = 0; k < 3; k++) circle(x, y - 30 + k * 30, 8, ink);
    else if (kind === 'arm') {
      const side = slot === 'armL' ? -1 : 1, wave = slot === 'armR' ? Math.sin(t * 12) * .5 * Math.min(1, this.wave) : 0;
      ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.translate(x, y); ctx.scale(side, 1); ctx.rotate(-.55 + wave);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(100, 0); ctx.moveTo(72, 0); ctx.lineTo(92, -26); ctx.moveTo(50, 0); ctx.lineTo(62, 18); ctx.stroke();
      ctx.restore();
    }
  },
  /* na bandeja, cada peça é desenhada centralizada no seu círculo */
  drawTray(e, t) {
    const off = { hat: [0, 30], scarf: [0, -24], nose: [-23, 0], mouth: [0, -10], arm: [-44, 26] }[e.kind] || [0, 0];
    // peças pequenas aparecem maiores na bandeja; ao arrastar, ficam do tamanho real
    const s = e.drag ? 1 : ({ eye: 2.4, mouth: 1.7, nose: 1.4 }[e.kind] || 1);
    ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s); ctx.translate(-e.x, -e.y);
    this.drawPart(e.kind, e.x + off[0], e.y + off[1], e.kind === 'arm' ? 'armR' : null, 0);
    ctx.restore();
  },
  makeBalls() {
    const xs = shuffle([300, 520, 740]);
    this.balls = this.R.map((r, i) => {
      const hx = xs[i], hy = this.gy(hx) - r + 8;
      return { r, x: V.x0 - 150 - i * 90, y: hy, hx, hy, tx: hx, ty: hy, ret: true, placed: false, glow: 0, drag: false };
    });
    this.order = [...this.balls];   // grande → média → pequena
  },
  finish() {
    // boneco montado: agora a criança coloca TODAS as peças (olhos, boca, nariz, botões, braços, chapéu, cachecol)
    this.phase = 2; Snd.chime(); sparkle(this.sx, 450, 16);
    say('Que lindo! Agora monte o boneco: os olhos, o nariz, a boca, os botões, os braços, o chapéu e o cachecol!');
    this.used = {}; this.placedN = { eye: 0, arm: 0 }; this.hintItem = null;
    const spots = shuffle([[250, 430], [420, 430], [590, 430], [250, 585], [420, 585], [590, 585], [250, 740], [420, 740], [590, 740]]);
    this.extras = ['eye', 'eye', 'nose', 'mouth', 'buttons', 'arm', 'arm', 'hat', 'scarf'].map((k, i) => {
      const [hx, hy] = spots[i];
      return { kind: k, x: V.x0 - 120 - i * 50, y: hy, hx, hy, tx: hx, ty: hy, ret: true, on: false, slot: null, drag: false, glow: 0, r: 42 };
    });
  },
  down(x, y) {
    const list = this.phase === 1 ? this.balls.filter(b => !b.placed) : this.phase === 2 ? this.extras.filter(e => !e.on) : [];
    for (const o of list) if (dist(x, y, o.x, o.y) < o.r + 45) { this.grab = { o, ox: o.x - x, oy: o.y - y }; o.drag = true; o.ret = false; Snd.pop(); return; }
    for (const c of this.clouds) if (dist(x, y, c.x, c.y) < 175) { c.t = 2.5; c.wob = 1; Snd.twinkle(); return; }
    if (this.phase === 2 && Math.abs(x - this.sx) < 110 && y > 330 && y < 780) { this.wave = 1.6; Snd.chirp(); sparkle(x, y, 6); return; }
    if (y < 480) {   // tocar no céu também faz nevar na nuvem mais próxima
      const c = this.clouds.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
      c.t = Math.max(c.t, 1.6); c.wob = .7; Snd.twinkle(); return;
    }
    sparkle(x, y, 5); Snd.twinkle();
  },
  move(x, y) { const g = this.grab; if (g) { g.o.x = x + g.ox; g.o.y = y + g.oy; } },
  up() {
    const g = this.grab; if (!g) return; this.grab = null;
    const o = g.o; o.drag = false;
    const back = () => { o.tx = o.hx; o.ty = o.hy; o.ret = true; };
    if (this.phase === 1) {
      const i = this.stack.length, next = this.order[i], [tx, ty] = this.stackPos(i);
      if (Math.abs(o.x - this.sx) < 230 && o.y > 250) {
        if (o === next) {
          o.placed = true; o.tx = tx; o.ty = ty; o.ret = true; this.stack.push(o); this.wrong = 0;
          Snd.grow(); sparkle(tx, ty, 10);
          if (this.stack.length === 3) this.finish();
        } else {
          back(); Snd.boop(); this.wrong++; next.glow = 3; pokeHint();
          if (this.wrong <= 2) say(i === 0 ? 'Hum... primeiro a bola maior!' : i === 1 ? 'Hum... agora a bola média!' : 'Agora a bolinha pequena!');
        }
      } else back();
    } else if (this.phase === 2) {
      // encaixa no lugar livre mais perto (para olhos e braços, qualquer um dos dois)
      let best = null, bd = 1e9;
      for (const s of this.freeSlots(o.kind)) { const [dx, dy] = this.dropPt(s), d = dist(o.x, o.y, dx, dy); if (d < bd) { bd = d; best = s; } }
      const tol = o.kind === 'eye' || o.kind === 'nose' || o.kind === 'mouth' ? 120 : 160;
      if (best && bd < tol) {
        o.on = true; o.slot = best; o.ret = false; this.used[best] = true; this.hintItem = null;
        Snd.grow(); sparkle(...this.dropPt(best), 10);
        if (o.kind === 'arm' && best === 'armR') this.wave = 1.2;
        const n = o.kind in this.placedN ? ++this.placedN[o.kind] : 0;
        const names = { hat: 'O chapéu!', scarf: 'O cachecol!', nose: 'O nariz de cenoura!', mouth: 'A boca sorrindo!', buttons: 'Os botões!',
                        eye: n === 2 ? 'Dois olhos!' : 'Um olho!', arm: n === 2 ? 'Dois braços!' : 'Um braço!' };
        if (this.extras.some(e => !e.on)) say(names[o.kind]);
      } else { back(); this.hintItem = o; if (!this.done) pokeHint(); }
    }
  },
  hint() {
    if (this.phase === 0) { const c = this.clouds[0]; return { tap: true, path: () => [c.x, c.y + 10] }; }
    if (this.phase === 1) {
      const n = this.order[this.stack.length]; if (!n) return null;
      const [tx, ty] = this.stackPos(this.stack.length);
      return { path: u => [lerp(n.hx, tx, u), lerp(n.hy, ty, u) - Math.sin(u * Math.PI) * 90] };
    }
    if (this.phase === 2 && !this.done) {
      const e = (this.hintItem && !this.hintItem.on) ? this.hintItem : this.extras.find(e => !e.on); if (!e) return null;
      const [ax, ay] = this.dropPt(this.freeSlots(e.kind)[0]);
      return { path: u => [lerp(e.hx, ax, u), lerp(e.hy, ay, u) - Math.sin(u * Math.PI) * 80] };
    }
    return null;
  },
  help() {
    return this.phase === 0 ? this.intro
      : this.phase === 1 ? 'Monte o boneco: primeiro a bola grande, depois a média e por último a pequena.'
      : 'Arraste as peças para o boneco: olhos, nariz, boca, botões, braços, chapéu e cachecol!';
  },
  update(dt, t, dts) {
    updClouds(this.bg, dt);
    for (const c of this.clouds) {
      c.wob = Math.max(0, c.wob - dts * 2);
      if (c.t > 0) { c.t -= dts; if (Math.random() < .9 * dt) this.flakes.push({ x: c.x + rand(-110, 110), y: c.y + 50, vy: rand(1.6, 2.6), ph: rand(0, 6), r: rand(7, 13), rot: rand(0, 6) }); }
    }
    if (this.phase > 0 && Math.random() < .08 * dt) this.flakes.push({ x: rand(V.x0, V.x1), y: V.y0 - 20, vy: rand(1, 2), ph: rand(0, 6), r: rand(5, 9), rot: 0 });
    for (let i = this.flakes.length - 1; i >= 0; i--) {
      const f = this.flakes[i]; f.y += f.vy * dt; f.x += Math.sin(t * 2 + f.ph) * .8 * dt; f.rot += .02 * dt;
      if (f.y > this.gy(f.x) - 5) { this.flakes.splice(i, 1); if (this.phase === 0) this.snow = Math.min(1, this.snow + .0035); }
    }
    if (this.phase === 0 && this.snow >= 1) {
      this.phase = 1; this.makeBalls(); Snd.chime();
      say('Quanta neve! Agora monte o boneco: primeiro a bola grande, depois a média e por último a pequena.');
    }
    for (const o of [...this.balls, ...this.extras]) {
      if (o.glow > 0) o.glow -= dts;
      if (o.ret && !o.drag) {
        const k = 1 - Math.pow(.85, dt);
        o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k;
        if (Math.abs(o.tx - o.x) < .5 && Math.abs(o.ty - o.y) < .5) { o.x = o.tx; o.y = o.ty; o.ret = false; }
      }
    }
    this.wave = Math.max(0, this.wave - dts);
    if (this.phase === 2 && !this.allDressed && this.extras.every(e => e.on)) {
      this.allDressed = true; this.done = true; this.wave = 2.5; celebrate(); say('Você montou o boneco de neve inteirinho! Ele está dando tchau!');
    }
  },
  draw(t) {
    const s = this.snow;
    skyGrad('#9fb4ea', '#eef2ff', 760);
    drawSun(1430, 130, 45, t);
    drawClouds(this.bg, 'rgba(255,255,255,.8)');
    groundPath(x => 650 + 45 * Math.sin(x / 300 + 1), css(mixA('#b5d6a4', '#f3f6ff', s)));
    for (const [tx, sc] of this.trees) drawPine(tx, this.gy(tx) + 10, sc, s);
    groundPath(x => this.gy(x), css(mixA('#9cc78a', '#ffffff', s)));
    for (const c of this.clouds)
      drawCloud(c.x + Math.sin(t * 30) * c.wob * 5, c.y, .95, { face: true, mood: c.t > 0 ? 'wow' : 'happy', blink: blink(t, c.x * .01), color: '#f4f7ff' });
    // contorno-guia de onde vai a próxima bola
    if (this.phase === 1 && this.stack.length < 3) {
      const i = this.stack.length, [tx, ty] = this.stackPos(i), pul = .5 + .5 * Math.sin(t * 4);
      ctx.save(); ctx.globalAlpha = .45 + .3 * pul; ctx.setLineDash([14, 14]); ctx.lineDashOffset = -t * 20;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(tx, ty, this.R[i], 0, TAU); ctx.stroke(); ctx.restore();
    }
    const [hx, hy] = this.stackPos(2);
    const placed = this.extras.filter(e => e.on);
    // braços ficam atrás das bolas de neve
    for (const e of placed) if (e.kind === 'arm') this.drawPart('arm', ...this.slotPos(e.slot), e.slot, t);
    for (const b of this.stack) drawSnowball(b.x, b.y, b.r);
    if (this.phase === 2) {
      ctx.save(); ctx.globalAlpha = .5; ellipse(hx - 34, hy + 8, 9, 5, '#ff8fa3'); ellipse(hx + 34, hy + 8, 9, 5, '#ff8fa3'); ctx.restore();
      // ao arrastar uma peça, o lugar dela aparece "fantasminha" piscando no boneco
      const g = this.grab && this.grab.o, ghost = g && this.extras.includes(g) ? g : (hintShow > 0 && !this.done ? (this.hintItem && !this.hintItem.on ? this.hintItem : this.extras.find(e => !e.on)) : null);
      if (ghost) for (const s of (g ? this.freeSlots(ghost.kind) : this.freeSlots(ghost.kind).slice(0, 1))) {
        ctx.save(); ctx.globalAlpha = .28 + .2 * Math.sin(t * 6); this.drawPart(ghost.kind, ...this.slotPos(s), s, 0); ctx.restore();
      }
    }
    // peças já colocadas (o cachecol e o chapéu por cima)
    for (const k of ['buttons', 'eye', 'mouth', 'nose', 'scarf', 'hat'])
      for (const e of placed) if (e.kind === k) this.drawPart(k, ...this.slotPos(e.slot), e.slot, t);
    for (const b of this.balls) if (!b.placed) {
      if (b.glow > 0) { ctx.save(); ctx.globalAlpha = .5 + .4 * Math.sin(t * 8); circle(b.x, b.y, b.r + 22, '#fff6a8'); ctx.restore(); }
      drawSnowball(b.x, b.y, b.r);
    }
    // bandeja de peças (a que está sendo arrastada fica por cima)
    for (const e of this.extras) if (!e.on && !e.drag) {
      ctx.save(); ctx.globalAlpha = .6; circle(e.x, e.y, 62, '#fff'); ctx.restore();
      if (e.glow > 0) { ctx.save(); ctx.globalAlpha = .5 + .4 * Math.sin(t * 8); circle(e.x, e.y, 70, '#fff6a8'); ctx.restore(); }
      this.drawTray(e, t);
    }
    for (const e of this.extras) if (!e.on && e.drag) this.drawTray(e, t);
    for (const f of this.flakes) drawFlake(f.x, f.y, f.r, f.rot);
  }
};

