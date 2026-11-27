/* =====================================================================
   Fenômenos da Natureza — efeitos sonoros sintetizados (Web Audio)
   ===================================================================== */
"use strict";

/* ---------------- Som (Web Audio, sintetizado) ---------------- */
const Snd = {
  ac: null, out: null, nb: null, muted: false,
  init() {
    try {
      if (!this.ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ac = new AC();
        this.out = this.ac.createGain(); this.out.gain.value = .55;
        const comp = this.ac.createDynamicsCompressor();
        this.out.connect(comp); comp.connect(this.ac.destination);
        const len = this.ac.sampleRate;
        this.nb = this.ac.createBuffer(1, len, this.ac.sampleRate);
        const d = this.nb.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ac.state === 'suspended') this.ac.resume();
    } catch (e) { /* sem som, tudo bem */ }
  },
  ok() { return this.ac && !this.muted; },
  tone(f, dur, { type = 'sine', vol = .2, delay = 0, to = null, attack = .012 } = {}) {
    if (!this.ok()) return;
    const t0 = this.ac.currentTime + delay;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(this.out);
    o.start(t0); o.stop(t0 + dur + .05);
  },
  noise(dur, { vol = .2, f = 800, to = null, q = 1, delay = 0 } = {}) {
    if (!this.ok()) return;
    const t0 = this.ac.currentTime + delay;
    const s = this.ac.createBufferSource(); s.buffer = this.nb; s.loop = true;
    const fl = this.ac.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t0);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    const g = this.ac.createGain();
    g.gain.setValueAtTime(.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + dur * .3);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(this.out);
    s.start(t0); s.stop(t0 + dur + .05);
  },
  pop()     { this.tone(480 + Math.random() * 220, .16, { vol: .25, to: 1100 }); },
  drip()    { this.tone(1100 + Math.random() * 700, .09, { vol: .05, to: 480 }); },
  twinkle() { this.tone(1700 + Math.random() * 900, .35, { vol: .06 }); },
  grow()    { this.tone(392, .25, { type: 'triangle', vol: .17, to: 784 }); this.tone(784, .35, { vol: .1, delay: .12, to: 1046 }); },
  hint()    { this.tone(660, .25, { vol: .1 }); this.tone(880, .3, { vol: .1, delay: .16 }); },
  whoosh(s = 1) { this.noise(.75, { vol: .16 * s, f: 450, to: 1800, q: .7 }); },
  boing(n)  { const b = [262, 330, 392][n % 3]; this.tone(b, .4, { vol: .26, to: b * 2 }); this.tone(80, .45, { vol: .18, to: 60 }); },
  erupt()   { this.noise(1.3, { vol: .18, f: 300, to: 2600, q: .5 });
              [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, .45, { type: 'triangle', vol: .12, delay: .2 + i * .1 })); },
  hoot()    { this.tone(420, .35, { vol: .18, to: 380 }); this.tone(420, .5, { vol: .18, delay: .45, to: 350 }); },
  chirp()   { for (let i = 0; i < 3; i++) this.tone(2300, .08, { vol: .06, delay: i * .1, to: 3300 }); },
  lullaby() { [784, 659, 523, 392].forEach((f, i) => this.tone(f, .7, { vol: .13, delay: i * .28 })); },
  boop()    { this.tone(330, .18, { vol: .13, to: 280 }); this.tone(300, .28, { vol: .11, delay: .17, to: 240 }); },  // "hum?" gentil
  chime()   { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, .6, { type: 'triangle', vol: .12, delay: i * .08 })); },
  splash()  { this.noise(.45, { vol: .14, f: 1400, to: 500, q: .8 }); },
  count(n)  { this.tone(440 * Math.pow(2, ((n - 1) % 8) * 2 / 12), .32, { type: 'triangle', vol: .17 }); },
  celebrate() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .35, { type: 'triangle', vol: .15, delay: i * .11 }));
    this.tone(1568, .9, { vol: .07, delay: .7 });
  }
};

