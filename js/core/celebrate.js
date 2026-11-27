/* =====================================================================
   Fenômenos da Natureza — comemoração e painel de Parabéns
   ===================================================================== */
"use strict";

/* ---------------- Comemoração ---------------- */
const celeb = { active: false, t: 0 };
const won = new Array(8).fill(false);
let allWonSaid = false;
function celebrate() {
  won[curIdx] = true; updateNav();
  Snd.celebrate(); celeb.active = true; celeb.t = 0;
  confetti(800, 240, 70);
  document.getElementById('nextBtn').classList.add('glow');
  // Depois da estrela sorridente, aparece o painel "Parabéns!"
  const scene = cur;
  clearTimeout(winTimer);
  winTimer = setTimeout(() => { if (cur === scene && mode === 'game') showWin(); }, 2800);
}
let winTimer = 0;
/* Painel de vitória: estrelas ganhas + botão grande para o próximo desafio */
const STAR_SVG = '<svg viewBox="0 0 100 100" class="%c"><path d="M50 5 L62 36 L95 37 L69 58 L78 91 L50 72 L22 91 L31 58 L5 37 L38 36 Z" fill="%f" stroke="%s" stroke-width="6" stroke-linejoin="round"/></svg>';
const HOME_SVG = '<svg viewBox="0 0 100 100"><path d="M50 14 L88 46 H77 V84 H23 V46 H12 Z" fill="#ff8a5b" stroke="#ff8a5b" stroke-width="6" stroke-linejoin="round"/><rect x="41" y="58" width="18" height="26" rx="6" fill="#fff"/></svg>';
function showWin() {
  $('winStars').innerHTML = won.map((w, i) => STAR_SVG.replace('%c', w ? 'on' : '')
    .replace('%f', w ? '#ffd93d' : '#eee6cf').replace('%s', w ? '#f2a900' : '#d9cfb4')).join('');
  [...$('winStars').children].forEach((s, i) => s.style.animationDelay = (i * .07) + 's');
  const last = curIdx === SCENES.length - 1, peek = $('winPeek');
  if (last) { peek.style.background = '#fff'; peek.innerHTML = HOME_SVG; }
  else {
    const b = document.querySelector(`.sceneBtn[data-i="${curIdx + 1}"]`);
    peek.style.background = b.style.background; peek.innerHTML = b.querySelector('svg.ic').outerHTML;
  }
  $('winPanel').classList.remove('hidden');
  Snd.chime();
  if (!allWonSaid && won.every(Boolean)) {   // todas as estrelas: festa extra
    allWonSaid = true;
    confetti(400, 200, 60); confetti(1200, 200, 60); Snd.celebrate();
    sayQ('Parabéns! Você ganhou todas as estrelas! Você é um grande explorador da natureza!');
  } else sayQ(last ? 'Parabéns! Você conseguiu!' : 'Parabéns! Toque na seta verde para o próximo desafio!');
}
function hideWin() { $('winPanel').classList.add('hidden'); }
function drawCeleb(t) {
  const k = celeb.t;
  let s = k < .6 ? easeOutBack(k / .6) : k > 2.4 ? Math.max(0, 1 - (k - 2.4) / .5) : 1 + Math.sin((k - .6) * 6) * .04;
  if (k < 2.4 && Math.random() < .3) sparkle(800 + rand(-160, 160), 230 + rand(-130, 130), 2);
  ctx.save(); ctx.translate(800, 230); ctx.scale(s, s); ctx.rotate(Math.sin(k * 3) * .08);
  const g = ctx.createRadialGradient(0, 0, 40, 0, 0, 220);
  g.addColorStop(0, 'rgba(255,240,150,.7)'); g.addColorStop(1, 'rgba(255,240,150,0)');
  circle(0, 0, 220, g);
  starPath(0, 8, 118, 0, 5, .52); ctx.fillStyle = '#ffd93d'; ctx.fill();
  ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = '#f2a900'; ctx.stroke();
  face(0, 22, 1.25, { mood: k > 1 && k < 1.3 ? 'content' : 'happy' });
  ctx.restore();
}

