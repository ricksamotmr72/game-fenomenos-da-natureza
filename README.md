# Fenômenos da Natureza

Jogo educativo para crianças de **4 anos**. São 8 fases curtas sobre chuva, vento, dia e noite, vulcão, ciclo da água, neve, maré e o tempo.

A criança não precisa saber ler. O jogo usa só imagens, animações, sons e narração em português.
Não há cronômetro, pontos negativos nem "fim de jogo". Errar só faz a peça voltar com carinho, e uma mãozinha mostra o caminho.

Funciona com toque e mouse, em tablets, celulares e computadores, inclusive sem internet. Não depende de nenhuma biblioteca externa.

---

## Como abrir

| Situação | O que fazer |
|---|---|
| **No computador** | Dar dois cliques em `index.html`. |
| **Enviar para alguém** (e-mail, pendrive, WhatsApp) | Enviar o arquivo único `dist/fenomenos-da-natureza.html`. Ele contém o jogo inteiro. |
| **Em tablets da escola** | Hospedar a pasta num site (qualquer hospedagem estática, por exemplo GitHub Pages ou o servidor da escola). No tablet, abrir o endereço e usar **"Adicionar à tela de início"**. O jogo abre em tela cheia, na horizontal, e funciona sem internet depois da primeira visita. |

> Para testar no computador como se estivesse hospedado, use qualquer servidor local na pasta.
> Exemplo, se você tiver Python: `python -m http.server`. Depois, abra `http://localhost:8000`.

---

## Estrutura de pastas

```
index.html               Página: botões da interface + lista de scripts (na ordem)
manifest.webmanifest     Dados para instalar como app (nome, ícone, tela cheia, horizontal)
sw.js                    Cache para funcionar sem internet (só quando hospedado em http/https)
css/
  styles.css             Visual dos botões e painéis (tamanhos acompanham a tela)
assets/icons/            Ícone do app (SVG + PNG 180/192/512)
js/
  core/                  Motor do jogo (compartilhado por todas as fases)
    utils.js             Matemática, cores e números falados (NUMS)
    canvas.js            Canvas, escala 1600x900 e ajuste à tela (tablets, giro)
    audio.js             Efeitos sonoros sintetizados (Web Audio), objeto Snd
    voice.js             Narração em voz: say() e sayQ()
    draw.js              Desenhos básicos: nuvem, sol, lua, flores, rostinhos…
    draw-extras.js       Desenhos de neve, praia, ursinho e acessórios
    particles.js         Partículas: estrelas, confete, bolhas, brilhos
    hints.js             Dica visual (mãozinha + caminho pontilhado)
    celebrate.js         Estrela de comemoração e painel "Parabéns!"
  scenes/                Uma fase por arquivo
    01-rain.js … 08-dress.js
    title.js             Tela inicial
  main.js                Controle geral: troca de fases, toque/mouse, botões, laço de animação
tools/
  build.ps1              Gera dist/fenomenos-da-natureza.html (arquivo único)
tests/
  playthrough.js         Teste automático que joga as 8 fases
  run-tests.ps1          Roda o teste no Microsoft Edge (sem abrir janela)
dist/                    Saída do build (gerada; não editar à mão)
```

Os scripts são **arquivos clássicos, não módulos ES**. Assim o jogo funciona também ao abrir o `index.html` direto do disco, sem servidor.
Todos compartilham o mesmo escopo global, e **a ordem das tags `<script>` no `index.html` importa**: o motor (`core/`) vem primeiro, depois as fases e por último o `main.js`.

---

## Como funciona uma fase

Cada fase é um objeto com a mesma "interface". O `main.js` chama esses métodos:

```js
const SExemplo = {
  intro: 'Frase narrada ao entrar na fase',
  init() {},                // prepara o estado; deve definir this.done = false
  update(dt, t, dts) {},    // dt = quadros (1 = 1/60 s), t = tempo total, dts = segundos
  draw(t) {},               // desenha no mundo lógico 1600x900
  down(x, y) {}, move(x, y) {}, up(x, y) {},   // toque/mouse, já em coordenadas do mundo
  hint() { return { path: u => [x, y] } },      // caminho da mãozinha (u de 0 a 1); { tap: true } = tocar
  help() { return 'Frase da lâmpada de dica' },
};
```

Quando o objetivo é cumprido, a fase faz `this.done = true; celebrate();`.
Isso acende a estrela da fase e, cerca de 3 segundos depois, mostra o painel "Parabéns!".

### Adicionar uma fase nova

1. Crie `js/scenes/09-nome.js` com o objeto da fase (copie uma fase parecida como base).
2. Inclua `<script defer src="js/scenes/09-nome.js"></script>` no `index.html`, antes de `title.js`.
3. Acrescente o objeto em `SCENES` (`js/main.js`) e aumente `won` para 9 em `js/core/celebrate.js`.
4. Adicione um botão `.sceneBtn` com `data-i="8"` no mapa de cenas (`index.html`).
5. Inclua o arquivo na lista `FILES` do `sw.js` e aumente `VERSION`.
6. Escreva verificações para a fase em `tests/playthrough.js`.

---

## Tablets e telas diferentes

- O mundo do jogo tem **1600x900** e é ampliado até caber na tela. A sobra é preenchida pelo céu e pelo chão, então nunca aparecem faixas pretas.
  - Em telas mais altas que 16:9 (iPad 4:3, por exemplo), 60% da sobra fica em cima, onde estão os botões. Assim eles não cobrem o jogo.
  - Nesses tablets, as setas de fase descem para os cantos de baixo.
- Os botões usam tamanhos em `vmin`, com mínimo de 60px (bons para dedos pequenos) e máximo para telas grandes.
- Com o tablet ou celular em pé, aparece um aviso visual para girar. O ✓ permite continuar assim mesmo.
- Ao tocar em **Jogar**, o jogo sempre entra em tela cheia, em qualquer aparelho. Em tablets e celulares, também trava na horizontal, quando o navegador permite.
- O jogo trata giro de tela, barras do navegador que aparecem e somem (`visualViewport`) e o recorte de tela (`safe-area`).
- Também impede zoom e rolagem acidentais e pausa o som quando o app vai para o fundo.
- **Desempenho:** em tablets antigos que não chegam a 60 quadros por segundo, a resolução interna baixa sozinha (2× → 1,5× → 1×).

---

## Manutenção

```powershell
# testar as 8 fases (precisa do Microsoft Edge instalado)
powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1

# gerar o arquivo único para distribuir
powershell -ExecutionPolicy Bypass -File tools\build.ps1

# testar o arquivo único gerado
powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1 -Dist
```

Ao mudar arquivos do jogo, aumente `VERSION` em `sw.js`. Assim os tablets que já instalaram recebem a versão nova.
