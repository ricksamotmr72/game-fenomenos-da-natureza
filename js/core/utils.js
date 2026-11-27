/* =====================================================================
   Fenômenos da Natureza — utilidades matemáticas e cores
   ===================================================================== */
"use strict";

/* ---------------- Utilidades ---------------- */
const rand  = (a, b) => a + Math.random() * (b - a);
const pick  = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const dist  = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const ease  = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const blink = (t, seed) => ((t + seed * 1.7) % 4) < .13;
const TAU = Math.PI * 2;
const FONT = '"Baloo 2","Fredoka","Nunito","Arial Rounded MT Bold","Comic Sans MS",system-ui,sans-serif';
const COLORS = ['#ff5a8a', '#ffd93d', '#6bcb77', '#4d96ff', '#b46bff', '#ff9f43'];

/* Cores: aceita "#rrggbb" ou [r,g,b] */
function hex(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }
const C = c => typeof c === 'string' ? hex(c) : c;
const mixA = (a, b, t) => { a = C(a); b = C(b); return a.map((v, i) => v + (b[i] - v) * t); };
const css = (a, al = 1) => `rgba(${C(a).map(Math.round).join(',')},${al})`;


/* Números falados na contagem */
const NUMS = ['Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'];
