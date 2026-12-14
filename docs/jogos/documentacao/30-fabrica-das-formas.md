# Fábrica das Formas

## Identificação

- **Pasta:** `Fabrica das Formas/`; entrada `index.html` (240 linhas; CSS inline) + `main.js` (410 linhas).
- **Stack:** Vanilla JS (fora do grupo de risco).
- **Categoria:** Lógica (transformação de atributos: tamanho e cor; sequência).
- **Chave de `HY.stars`:** `'fabrica-das-formas'` (`main.js:1`, `main.js:47`).
- **Scripts em ordem:** `<head>`: `../styles/game-viewport.css`, `../styles/visual-assets.css`, `visual-manifest.js` e `visual-assets.js` (`defer`, `index.html:179-181`); fim do body (`index.html:231-238`): `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `shuffle.js` → `rand.js` → `main.js`. (`HY.shuffle`/`HY.rand` não são usados em `main.js`; só `Math.random`.)
- Entrada: `window.onload = init` (`main.js:410`).

## Fluxo de telas

`changeScreen(id)` (`main.js:59`) alterna `#screen-<id>`, esconde `#hy-hud` fora do jogo e renderiza as trilhas ao entrar em `tracks`.

1. **Capa** `#screen-cover`: "COMEÇAR" → trilhas; `.hy-back-link btn-back` → `../index.html`.
2. **Trilhas**: `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: ()=>'🏭', accentColor:'#64748b'})` (`main.js:68-74`); `.hy-back-link` + `.hy-back-spacer` → capa.
3. **Gameplay**: `startTrack` (`main.js:76`) → `HY.score.reset()` → `changeScreen('game')` → `loadChallenge()`. `.hy-back-btn` → `changeScreen('tracks')`.
4. **Resultado**: `finishTrack` (`main.js:397`) → `trackComplete`, `HY.elapsed.stopTrail()`, `#result-modal`; "CONTINUAR" → trilhas.

## Regras e progressão por trilha

Só a camada muda (`tierForTrack`, `chainLengthForTier`, `twoAttrChanceForTier`, `main.js:22-38`):

| Trilha | Ano | Camada | Figuras na corrente (espaços em branco) | Chance de uma etapa mudar tamanho **e** cor |
| --- | --- | --- | --- | --- |
| 1–4 | 1º | `facil` | 4 (3 espaços) | 0% (sempre 1 atributo por etapa) |
| 5–8 | 2º | `medio` | 5 (4 espaços) | 40% |
| 9–12 | 3º | `dificil` | 6 (5 espaços) | 60% |

- 5 desafios por trilha; mesmas 5 cartas de ação em todas as trilhas; 3 tamanhos e 3 cores.
- Não há progressão dentro de cada bloco de 4 trilhas (as 4 trilhas do ano são idênticas).
- **Calibragem por ano:** degraus coincidem com os anos, mas não houve calibragem pedagógica formal por trilha (CLAUDE.md: pendente).

## Mecânica do desafio

- **Geração** (`generateChain`, `main.js:88`): sorteia uma forma (`circle`, `square`, `triangle`, `star`, `diamond`, `main.js:6`), estado inicial `{size 0–2, color 0–2}` e, para cada figura seguinte, decide o que muda:
  - Com probabilidade `twoAttrChance`, muda tamanho e cor; senão muda só um deles (sorteado entre `size` e `color`).
  - Tamanho: se pode crescer e encolher, 50/50; nos extremos só a direção possível (um degrau por etapa: 44 → 64 → 88 px). Carta exigida `aumentar` ou `diminuir`.
  - Cor: sorteia nova cor diferente da anterior; carta exigida `cor-azul|cor-vermelha|cor-amarela`.
  - `requiredCardsPerBlank[i]` = lista de cartas necessárias no espaço entre a figura *i* e *i+1* (1 ou 2 cartas).
- **Renderização** (`renderChain`, `main.js:152`): figuras alternadas com `.blank-slot.dropzone` (recebem `data-blank-idx`); a bandeja `#cards-tray` mostra as 5 cartas fixas (`ACTION_CARDS`: ⬆️ Aumentar, ⬇️ Diminuir, e 3 cores) sempre na mesma ordem.
- **Resposta:** arrastar uma carta da bandeja até um espaço (Pointer Events com fantasma, limiar 6 px, `main.js:218-311`) **ou** tocar/clicar a carta (seleciona, borda laranja) e depois o espaço (`slot.onclick`, `main.js:163`). Soltar sem espaço sob o ponteiro não faz nada.
- **Verificação** (`tryPlaceCard`, `main.js:340`): se a carta não está em `required` do espaço: `playLose`, `HY.score.wrong()`, `shake-anim` no espaço. Se está: entra como chip (cartas já colocadas são ignoradas). Quando o espaço recebe todas as cartas exigidas, trava (`locked`, borda verde); chips de espaços destravados podem ser removidos clicando (`removeChip`). Ao travar o último espaço (`checkChainComplete`, `main.js:378`): `playWin`, `correct()`, 900 ms, `advanceChallenge`.
- A ordem das duas cartas num espaço duplo é livre.
- **Repetição:** a forma e as cores são sorteadas por desafio sem memória; formas iguais seguidas são possíveis.

## Conteúdo e dados

- `SHAPE_TYPES` (5 formas, desenhadas por CSS: `border-radius` e `clip-path`), `SIZES` = `[44, 64, 88]` px, `COLORS` = azul `#0a40b5`, vermelha `#ff3041`, amarela `#ffa800` (`main.js:6-12`), `ACTION_CARDS` (5 cartas, `main.js:14-20`).
- Instrução: "Arraste os cards certos pros espaços em branco!" (`index.html:213`).

## Integração com os utilitários HY

- `HY.score.reset()` (`main.js:79`); `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:334`); `correct()` ao completar a corrente, `wrong()` a cada carta errada; `HY.playWin/playLose`.
- `HY.transition.next(loadChallenge)` em `advanceChallenge` (`main.js:393`); estado (`slotsState`, `selectedCardId`) é reiniciado em `loadChallenge`, dentro de `fn`. Durante o fade-out os espaços do desafio antigo continuam travados (todos `locked`), então não há risco de clique duplo.
- `HY.stars.trackComplete`, `HY.elapsed.stopTrail()`, `progress.js`.
- `.hy-back-btn`, `.hy-back-link`, `.hy-back-spacer`, `.hy-instruction` presentes. Usa as classes padrão `.dropzone`, `.draggable`, `.dragging`, `.drag-over`.
- Visual-assets: sem `data-hy-*`; capa pelo auto-decorador (`HY-RoboBraco.png`, objetos `conveyor`/`robot-arm`, `coverSymbol` 🏭). As figuras são CSS, não emojis.

## Visual

- Tema fábrica: cartas bege `--card-bg #fdf5e6`, `--card-border #d9b98a`; acento de trilha `#64748b` (cinza-azulado); cores das figuras = azul/vermelho/amarelo da marca.
- Figuras 100% em CSS (círculo, quadrado arredondado, triângulo/estrela/losango por `clip-path`); sombra `0 3px 0` nas formas sem `clip-path`.
- Cartas `.action-card` com emoji (⬆️/⬇️) ou bolinha `swatch` colorida e rótulo; chip no espaço mostra o emoji ou a cor.
- Animações `shake-anim`, `.drag-over`, `.dragging` (opacidade 0,35), `.selected` (borda laranja).
- Fontes Luckiest Guy / Nunito.

## Stack observada

- Globais `currentChallenge`, `slotsState`, `selectedCardId`, `pointerDrag`; DOM por `createElement` e `innerHTML`; eventos de ponteiro anexados ao elemento-fonte com `setPointerCapture` (diferente de `Qual e o proximo`, que usa `window`).
- CSS inline, sem bibliotecas; destaque para o arrasto próprio com `elementFromPoint` em vez de HTML5 DnD.

## Componentes candidatos a reutilização

1. **Arrastar carta para zona de soltura** (`startPointerDrag`, `createGhost`, `findSlotAtPoint`, `main.js:218-311`): `HY.drag.attach(el, {zoneSelector, onDrop, onSelect})`; unifica com `enableOptionDrag` de Qual é o Próximo e o DnD de Organiza Tudo/Combinando Sorvete.
2. **Seleção por toque como alternativa ao arraste** (`selectedCardId` + `updateTraySelection`): padrão "tocar carta, tocar espaço" para telas de toque.
3. **Formas CSS** (`.shape-visual.*` com `clip-path`): `HY.shapes.css(type)`; reaproveitável em Qual é o Grupo e Galáxia Geométrica.
4. **Gerador de corrente de estados** (`generateChain`): `HY.seq.chain({attrs, steps, twoAttrChance})`.
5. Grade de trilhas e modal de resultado repetidos.

## Divergências com a documentação existente

- A ficha/doc de pedagogia deste jogo não foi reconferida linha a linha; o código confirma: três camadas por blocos de 4 trilhas, corrente de 4/5/6 figuras, mudança dupla de atributo de 0%/40%/60%.
- O número de cartas disponíveis (5) e de alternativas por espaço é fixo; a documentação pode sugerir "mais cartas nos níveis altos", mas o código não aumenta o conjunto.
- Arte `HY-RoboBraco.png` só na capa, via auto-decorador.

## Riscos e dívidas técnicas

- Cartas "Aumentar"/"Diminuir" mudam um degrau; se a criança interpretar "aumentar" como salto até o máximo, em figuras de 44 → 88 px não existe esse caso (impossível por geração), mas o texto da carta não explicita "um tamanho".
- Em desafios de dois atributos (trilhas 5–12) a criança precisa colocar as duas cartas num mesmo espaço; uma carta errada penaliza a pontuação mesmo quando é só falta de entendimento do modelo de espaço duplo (não há dica visual de quantas cartas o espaço pede).
- `chain-row` com 6 figuras de até 88 px + 5 espaços pode exceder a largura em celulares (quebra de linha / `overflow` não verificada).
- Se o `pointerup` ocorrer após a perda de captura, o fantasma é limpo por `pointercancel`; `setPointerCapture` envolto em `try`.
- `slot.onclick` limpa a seleção mesmo quando a carta é recusada (`clearSelection` sempre chamado), exigindo reselecionar a carta após cada erro.
- `rand.js` e `shuffle.js` carregados sem uso; código de arrasto duplicado em outros jogos.
- Sem proteção contra desafios triviais: com 1 atributo por etapa e só 3 espaços (trilhas 1–4) a chance de acerto por tentativa e erro é alta, e cada erro custa só 50 pontos.
