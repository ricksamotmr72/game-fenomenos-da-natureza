/* =====================================================================
   Fenômenos da Natureza — teste automático (joga as 8 fases sozinho)
   Rodado por tests/run-tests.ps1 num navegador sem janela (Edge headless).
   Cada verificação vira uma linha OK/FALHOU; o resultado vai para o
   atributo data-out do <body>, que o script lê.
   ===================================================================== */
"use strict";
(function () {
  const out = { errors: [], checks: [] };
  addEventListener('error', e => out.errors.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  const check = (name, ok) => out.checks.push([name, !!ok]);
  const run = n => { for (let f = 0; f < n; f++) { cur.update(1, f / 60, 1 / 60); updP(1); } cur.draw(1); drawP(1); hintShow = 1; const h = cur.hint && cur.hint(); if (h) drawHint(h); hintShow = 0; };
  const drag = (x1, y1, x2, y2) => { cur.down(x1, y1); for (let k = 1; k <= 10; k++) cur.move(x1 + (x2 - x1) * k / 10, y1 + (y2 - y1) * k / 10); cur.up(x2, y2); };
  const tap = (x, y) => { cur.down(x, y); cur.up(x, y); };

  function playAll() {
    // toques aleatórios em todas as cenas: nada pode quebrar
    for (let i = 0; i < SCENES.length; i++) {
      switchScene(i); run(120);
      for (let k = 0; k < 25; k++) { const x = rand(0, 1600), y = rand(0, 900); drag(x, y, x + rand(-300, 300), y + rand(-200, 200)); run(8); tap(x, y); run(4); }
      cur.help();
    }

    // 1 chuva: 3 plantas
    switchScene(0);
    let c = cur.cloud; drag(c.x, c.y, 560, 280); run(500);
    check('chuva: 1 planta não termina a fase', !cur.done);
    for (const x of [960, 1360]) { c = cur.cloud; drag(c.x, c.y, x, 280); run(500); }
    check('chuva: 3 plantas regadas terminam', cur.done && cur.bloomed === 3);

    // 2 vento: 3 patinhos
    switchScene(1); for (let k = 0; k < 6; k++) { tap(240, 170); run(30); }
    check('vento: sem chegar à ilha não termina', !cur.done);
    for (let k = 0; k < 60 && !cur.done; k++) { tap(240, 170); run(30); }
    check('vento: 3 patinhos e ilha', cur.done && cur.aboard === 3);

    // 3 dia e noite: 5 estrelas
    switchScene(2);
    let [sx, sy] = cur.body(0); tap(sx, sy); run(300);
    [sx, sy] = cur.body(1); tap(sx, sy); run(300);
    check('dia: voltar o dia sem acender estrelas não termina', !cur.done);
    [sx, sy] = cur.body(0); tap(sx, sy); run(300);
    for (const s of cur.big) { tap(s.x, s.y); run(5); }
    [sx, sy] = cur.body(1); tap(sx, sy); run(300);
    check('dia: 5 estrelas + dia termina', cur.done);

    // 4 vulcão: 6 bolhas com semente
    switchScene(3); for (let k = 0; k < 3; k++) { tap(800, 560); run(10); } run(180);
    check('vulcão: 6 bolhas prontas', cur.seeds.filter(s => cur.ready(s)).length === 6);
    for (let k = 0; k < 5; k++) { const s = cur.seeds.find(s => cur.ready(s)); tap(s.x, s.y); run(5); } run(120);
    check('vulcão: 5 bolhas não terminam', !cur.done);
    const s6 = cur.seeds.find(s => cur.ready(s)); tap(s6.x, s6.y); run(200);
    check('vulcão: 6 flores terminam', cur.done);

    // 5 ciclo da água: 6 flores, nuvem arrastável
    switchScene(4);
    for (let cyc = 0; cyc < 6 && !cur.done; cyc++) {
      for (let k = 0; k < 6; k++) { cur.down(260, 170); run(25); } run(160);
      tap(cur.cloud.x, cur.cloud.y);
      for (let k = 0; k < 16; k++) { const g = cur.dry(); if (g && cur.rain > 0) drag(cur.cloud.x, cur.cloud.y, g.x, cur.cloud.y); run(15); } run(120);
    }
    check('água: todas as flores molhadas', cur.done);

    // 6 neve: bolas em ordem + 9 peças
    switchScene(5); for (let k = 0; k < 4; k++) { cur.down(430, 180); cur.down(1130, 160); run(160); } run(100);
    const wrong = cur.order[2]; drag(wrong.x, wrong.y, 1080, 650); run(80);
    check('neve: bola errada é recusada', cur.stack.length === 0);
    for (let k = 0; k < 3; k++) { const b = cur.order[k], [tx, ty] = cur.stackPos(k); drag(b.x, b.y, tx, ty); run(80); }
    run(120);
    check('neve: boneco empilhado ainda sem roupa não termina', cur.phase === 2 && !cur.done && cur.extras.length === 9);
    for (let i = 0; i < 9; i++) { const e = cur.extras.find(e => !e.on); if (!e) break; const [dx, dy] = cur.dropPt(cur.freeSlots(e.kind)[0]); drag(e.x, e.y, dx, dy); run(20); }
    run(30);
    check('neve: 9 peças colocadas terminam', cur.done);

    // 7 maré: 8 conchinhas em duas marés
    switchScene(6); tap(800, 150); run(400);
    for (const s of cur.shells) if (cur.visible(s)) tap(s.x, s.y);
    run(150);
    check('maré: 4 conchinhas não terminam', cur.got === 4 && !cur.done);
    run(400);
    tap(cur.mx, cur.moonY(cur.mx)); run(400);
    for (const s of cur.shells) if (cur.visible(s)) tap(s.x, s.y);
    run(200);
    check('maré: 8 conchinhas terminam', cur.done);

    // 8 que tempo faz: 6 rodadas
    switchScene(7);
    const bad = cur.items.find(i => i.k !== cur.wx); drag(bad.x, bad.y, 800, 450); run(60);
    check('tempo: objeto errado não avança', cur.r === 0);
    for (let r = 0; r < 6; r++) { const it = cur.items.find(i => i.k === cur.wx); drag(it.x, it.y, 800, 450); run(200); if (r === 3) check('tempo: 4 rodadas não terminam', !cur.done); }
    check('tempo: 6 rodadas terminam', cur.done);

    // painel de Parabéns
    switchScene(0); celebrate();
    setTimeout(() => {
      check('painel de Parabéns aparece', !$('winPanel').classList.contains('hidden'));
      check('painel mostra 8 estrelas', $('winStars').children.length === 8);
      finish();
    }, 3300);
  }
  function finish() { document.body.setAttribute('data-out', JSON.stringify(out)); }

  addEventListener('load', () => setTimeout(() => {
    try { playAll(); } catch (e) { out.errors.push('TESTE: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); finish(); }
  }, 300));
})();
