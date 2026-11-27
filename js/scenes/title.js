/* =====================================================================
   Fenômenos da Natureza — tela inicial
   ===================================================================== */
"use strict";

const titleClouds = mkClouds(4, 80, 300);
function drawTitleText(str, y, size, t, off) {
  ctx.save(); ctx.font = `900 ${size}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const chars = [...str], ws = chars.map(c => ctx.measureText(c).width), total = ws.reduce((a, b) => a + b, 0);
  let x = 800 - total / 2;
  chars.forEach((ch, i) => {
    const yy = y + Math.sin(t * 2.5 + i * .5 + off) * 8;
    ctx.lineWidth = size * .24; ctx.strokeStyle = '#fff';
    ctx.shadowColor = 'rgba(0,60,120,.25)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 8;
    ctx.strokeText(ch, x, yy);
    ctx.shadowOffsetY = 0; ctx.fillStyle = COLORS[(i + off) % COLORS.length]; ctx.fillText(ch, x, yy);
    x += ws[i];
  });
  ctx.restore();
}
function drawTitle(t) {
  skyGrad('#6ccaff', '#e8f8ff', 700);
  drawRainbow(800, 880, 760, 1, .85, 30);
  drawSun(1390, 170, 70, t);
  drawClouds(titleClouds);
  drawCloud(260, 200, .9, { face: true, blink: blink(t, 5) });
  groundPath(x => 650 + 40 * Math.sin(x / 280), '#a6e38f');
  groundPath(x => 740 + 20 * Math.sin(x / 200 + 1), '#6cc24a');
  for (let x = -200, i = 0; x < 1800; x += 120, i++) drawSmallFlower(x, 790 + 12 * Math.sin(x / 200 + 1), 1, COLORS[i % COLORS.length], t, .9);
  drawButterfly(300 + Math.sin(t * .6) * 180, 560 + Math.sin(t * 1.3) * 40, t, '#ff8fd8');
  drawButterfly(1250 + Math.sin(t * .5 + 2) * 160, 520 + Math.sin(t * 1.1) * 40, t, '#ffd93d', .9);
  drawTitleText('Fenômenos', 165, 132, t, 0);
  drawTitleText('da Natureza', 300, 108, t, 3);
  if (won.some(Boolean)) for (let i = 0; i < won.length; i++) {
    ctx.save(); starPath(800 - (won.length - 1) * 37 + i * 74, 405, 28, 0, 5, .5);
    ctx.fillStyle = won[i] ? '#ffd93d' : 'rgba(255,255,255,.5)'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = won[i] ? '#f2a900' : 'rgba(255,255,255,.8)'; ctx.stroke(); ctx.restore();
  }
}

