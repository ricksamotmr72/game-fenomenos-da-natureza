/* =====================================================================
   Fenômenos da Natureza — canvas, escala e área visível
   ===================================================================== */
"use strict";

/* ---------------- Canvas e escala ----------------
   O mundo lógico mede 1600x900 (16:9). Ele é ampliado até caber na tela
   ("contain"); a área visível extra (V) é preenchida pelos fundos, então
   nunca aparecem faixas pretas — em tablets 4:3 o céu e o chão crescem.
   Em telas mais altas que 16:9, a sobra vai mais para cima (60%), onde ficam
   os botões, para que eles não cubram o jogo. */
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = 1600, H = 900;
let DPR = 1, scale = 1, offX = 0, offY = 0;
let dprCap = 2;                       // baixa sozinho em aparelhos lentos (ver perf no main.js)
const V = { x0: 0, x1: W, y0: 0, y1: H };

/* tamanho real da janela (no iPad, visualViewport é mais confiável) */
function viewSize() {
  const vv = window.visualViewport;
  const w = Math.round(vv ? vv.width : innerWidth), h = Math.round(vv ? vv.height : innerHeight);
  return [Math.max(1, w || innerWidth), Math.max(1, h || innerHeight)];
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, dprCap);
  const [cw, ch] = viewSize();
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
  scale = Math.min(cw / W, ch / H);
  const extraX = cw - W * scale, extraY = ch - H * scale;
  offX = extraX / 2;
  offY = extraY * .6;
  V.x0 = -offX / scale; V.x1 = W + (extraX - offX) / scale;
  V.y0 = -offY / scale; V.y1 = H + (extraY - offY) / scale;
  document.documentElement.style.setProperty('--vh', ch + 'px');
  if (typeof checkRotate === 'function') checkRotate();
}

/* Tablets giram e mostram/escondem barras do navegador: recalcula sempre,
   e de novo um pouco depois (o iPad informa o tamanho final com atraso). */
let resizeTimer = 0;
function scheduleResize() { resize(); clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 250); }
addEventListener('resize', scheduleResize);
addEventListener('orientationchange', scheduleResize);
if (window.visualViewport) visualViewport.addEventListener('resize', scheduleResize);
