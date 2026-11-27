/* =====================================================================
   Fenômenos da Natureza — controle geral: cenas, entrada, interface e laço
   ===================================================================== */
"use strict";

/* =====================================================================
   CONTROLE GERAL: cenas, transições, entrada e interface
   ===================================================================== */
const SCENES = [SRain, SWind, SDay, SVolc, SWater, SSnow, STide, SDress];
let mode = 'title', curIdx = 0, cur = null;
let fade = 0, fadeDir = 0, pending = null;
const $ = id => document.getElementById(id);

function goTo(target) {
  if (fadeDir !== 0) return;
  pending = target; fadeDir = 1;
}
function switchScene(target) {
  P.length = 0; hintShow = 0; idle = 0; celeb.active = false;
  $('nextBtn').classList.remove('glow');
  $('menu').classList.add('hidden');
  hideWin(); clearTimeout(winTimer);
  try { speechSynthesis.cancel(); } catch (e) {}
  if (target === 'title') {
    mode = 'title'; cur = null;
    $('ui').classList.add('hidden'); $('playBtn').classList.remove('hidden');
  } else {
    mode = 'game'; curIdx = target; cur = SCENES[target]; cur.init();
    $('ui').classList.remove('hidden'); $('playBtn').classList.add('hidden');
    updateNav();
    setTimeout(() => { if (cur === SCENES[target]) say(cur.intro); }, 450);
  }
  checkRotate();
}
function updateNav() {
  document.querySelectorAll('.sceneBtn').forEach(b => {
    const i = +b.dataset.i;
    b.classList.toggle('active', mode === 'game' && i === curIdx);
    b.classList.toggle('won', won[i]);
  });
}

/* Ponteiro (mouse e toque unificados) */
let activePointer = null;
function toL(e) { return { x: (e.clientX - offX) / scale, y: (e.clientY - offY) / scale }; }
cv.addEventListener('pointerdown', e => {
  Snd.init();
  if (activePointer !== null) return;
  activePointer = e.pointerId;
  try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  const p = toL(e); idle = 0; hintShow = 0;
  if (mode === 'game' && cur && fadeDir === 0) cur.down(p.x, p.y);
  else if (mode === 'title') { sparkle(p.x, p.y, 8); Snd.twinkle(); }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== activePointer) return;
  const p = toL(e);
  if (mode === 'game' && cur) cur.move(p.x, p.y);
});
function endPointer(e) {
  if (e.pointerId !== activePointer) return;
  activePointer = null;
  const p = toL(e); idle = 0;
  if (mode === 'game' && cur) cur.up(p.x, p.y);
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', endPointer);
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
// iPad/Safari: impede rolagem, zoom com dois dedos e o efeito elástico da página
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.target === cv) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());

/* Botões */
function uiClick(idOrEl, fn) {
  const el = typeof idOrEl === 'string' ? $(idOrEl) : idOrEl;
  el.addEventListener('click', e => { Snd.init(); Snd.pop(); fn(e); });
}
/* Ao tocar em Jogar: SEMPRE entra em tela cheia (computador, tablet ou celular)
   e, em aparelhos de toque, trava na horizontal (quando o navegador permite).
   Precisa acontecer dentro do clique, senão o navegador recusa.
   A primeira fala também precisa nascer de um toque para o iPad liberar a voz. */
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
function enterFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || document.fullscreenElement || document.webkitFullscreenElement) return;
  try {
    const p = req.call(el, { navigationUI: 'hide' });
    const lock = () => { if (isTouch) try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
    if (p && p.then) p.then(lock).catch(() => {}); else lock();
  } catch (e) {}
}
$('playBtn').addEventListener('click', enterFullscreen);   // primeiro de tudo, ainda dentro do clique
uiClick('playBtn', () => { sayQ('Vamos lá!'); goTo(0); });
uiClick('homeBtn', () => goTo('title'));
uiClick('prevBtn', () => goTo((curIdx + SCENES.length - 1) % SCENES.length));
uiClick('nextBtn', () => goTo((curIdx + 1) % SCENES.length));
uiClick('helpBtn', () => { if (cur) { pokeHint(); say(cur.help()); } });
document.querySelectorAll('.sceneBtn').forEach(b => uiClick(b, e => { e.stopPropagation(); $('menu').classList.add('hidden'); goTo(+b.dataset.i); }));
uiClick('mapBtn', () => { updateNav(); $('menu').classList.remove('hidden'); });
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') $('menu').classList.add('hidden'); });
uiClick('winNext', () => { hideWin(); goTo(curIdx === SCENES.length - 1 ? 'title' : curIdx + 1); });
uiClick('winStay', () => { hideWin(); try { speechSynthesis.cancel(); } catch (e) {} say('Vamos brincar mais um pouco!'); });
const MUTE_ON  = '<path d="M16 38 H32 L54 20 V80 L32 62 H16 Z" fill="#4d96ff" stroke="#4d96ff" stroke-width="4" stroke-linejoin="round"/><path d="M66 36 Q76 50 66 64 M74 26 Q92 50 74 74" stroke="#4d96ff" stroke-width="8" fill="none" stroke-linecap="round"/>';
const MUTE_OFF = '<path d="M16 38 H32 L54 20 V80 L32 62 H16 Z" fill="#9aa7b8" stroke="#9aa7b8" stroke-width="4" stroke-linejoin="round"/><path d="M66 38 L88 62 M88 38 L66 62" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round"/>';
$('muteIcon').innerHTML = MUTE_ON;
$('muteBtn').addEventListener('click', () => {
  Snd.init();
  Snd.muted = !Snd.muted;
  $('muteIcon').innerHTML = Snd.muted ? MUTE_OFF : MUTE_ON;
  if (Snd.muted) { try { speechSynthesis.cancel(); } catch (e) {} } else Snd.pop();
});

/* Sugestão de girar o aparelho: em qualquer tablet ou celular em pé.
   O jogo funciona em pé também (fica menor); o ✓ continua assim mesmo. */
let rotateDismissed = false;
function checkRotate() {
  const el = $('rotate'); if (!el) return;
  const [w, h] = viewSize();
  const show = mode === 'game' && !rotateDismissed && isTouch && h > w * 1.05;
  el.classList.toggle('hidden', !show);
}
$('rotate').addEventListener('click', () => { rotateDismissed = true; checkRotate(); });

/* Ao sair do app/aba (tablet bloqueado, troca de app): silencia e pausa o som;
   ao voltar, retoma sem "pulo" na animação. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    try { speechSynthesis.cancel(); } catch (e) {}
    try { if (Snd.ac) Snd.ac.suspend(); } catch (e) {}
  } else {
    last = performance.now();
    try { if (Snd.ac) Snd.ac.resume(); } catch (e) {}
    scheduleResize();
  }
});

/* Desempenho: se o aparelho não aguenta 60 quadros (tablets antigos),
   reduz a resolução interna aos poucos (2 → 1.5 → 1). */
const perf = { acc: 0, n: 0, slow: 0 };
function watchPerf(rawDts) {
  if (document.hidden || rawDts > .25) return;            // ignora pausas
  perf.acc += rawDts; perf.n++;
  if (perf.n < 120) return;
  const avg = perf.acc / perf.n; perf.acc = 0; perf.n = 0;
  perf.slow = avg > 1 / 42 ? perf.slow + 1 : 0;
  if (perf.slow >= 2 && dprCap > 1) { dprCap = dprCap > 1.5 ? 1.5 : 1; perf.slow = 0; resize(); }
}

/* Funciona sem internet depois da primeira visita (só quando servido por http/https) */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* ---------------- Laço principal ---------------- */
let last = performance.now(), T = 0;
function frame(now) {
  const raw = Math.max(0, (now - last) / 1000), dts = Math.min(.05, raw); last = now; T += dts;
  watchPerf(raw);
  const dt = dts * 60;

  if (mode === 'game' && cur) {
    cur.update(dt, T, dts);
    idle += dts;
    if (!cur.done && idle > 7 && hintShow <= 0 && activePointer === null) { pokeHint(); idle = 0; }
  } else updClouds(titleClouds, dt);
  if (hintShow > 0) { hintShow -= dts; hintT += dts; }
  updP(dt);
  if (celeb.active) { celeb.t += dts; if (celeb.t > 2.9) celeb.active = false; }
  if (fadeDir === 1) { fade += dts * 3.2; if (fade >= 1) { fade = 1; switchScene(pending); fadeDir = -1; } }
  else if (fadeDir === -1) { fade -= dts * 3.2; if (fade <= 0) { fade = 0; fadeDir = 0; } }

  ctx.setTransform(DPR * scale, 0, 0, DPR * scale, DPR * offX, DPR * offY);
  if (mode === 'game' && cur) cur.draw(T); else drawTitle(T);
  drawP(T);
  if (mode === 'game' && cur && hintShow > 0) { const h = cur.hint(); if (h) drawHint(h); }
  if (celeb.active) drawCeleb(T);
  if (fade > 0) { ctx.fillStyle = `rgba(255,250,240,${fade})`; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0); }
  requestAnimationFrame(frame);
}

resize();
requestAnimationFrame(frame);
