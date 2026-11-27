/* =====================================================================
   Fenômenos da Natureza — dicas visuais (mãozinha)
   ===================================================================== */
"use strict";

/* ---------------- Dicas (mãozinha + caminho pontilhado) ---------------- */
let hintShow = 0, hintT = 0, idle = 0;
function pokeHint() { hintShow = 3.6; hintT = 0; Snd.hint(); }
function drawHint(h) {
  const cyc = 1.8, p = (hintT % cyc) / cyc;
  ctx.save(); ctx.globalAlpha = Math.min(1, hintShow * 2, hintT * 3);
  if (h.tap) {
    const [x, y] = h.path(0);
    ctx.strokeStyle = `rgba(255,255,255,${1 - p})`; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(x, y, 24 + p * 80, 0, TAU); ctx.stroke();
    const pr = Math.max(0, Math.sin(p * TAU));
    drawHand(x + 6, y + 6 + (1 - pr) * 18, pr);
  } else {
    ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 6;
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, [x, y] = h.path(u);
      const lit = ((u - p) % 1 + 1) % 1 < .2 ? 1 : .55;
      circle(x, y, 8, `rgba(255,255,255,${lit})`);
    }
    const [ax, ay] = h.path(.94), [bx, by] = h.path(1.06), an = Math.atan2(by - ay, bx - ax);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(an); ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-14, -24); ctx.lineTo(-14, 24); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.shadowBlur = 0;
    const u = p < .15 ? 0 : p < .8 ? ease((p - .15) / .65) : 1;
    const press = p < .8 ? 1 : Math.max(0, 1 - (p - .8) / .1);
    const [hx, hy] = h.path(u);
    drawHand(hx, hy, press, p > .9 ? 1 - (p - .9) / .1 : 1);
  }
  ctx.restore();
}

