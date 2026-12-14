# Complete a Cobra

## Identificação

- **Pasta:** `Complete a Cobra/` (URL pública; não renomear). Entrada: `index.html` (450 linhas). Lógica: `main.js` (530 linhas). CSS num `<style>` em `index.html:8-373`.
- **Stack:** Vanilla JS; fora do grupo de risco.
- **Categoria:** Matemática (padrões repetitivos, sequência de cores) / Lógica.
- **Chave de `HY.stars`:** `complete-a-cobra` (`main.js:1` e de novo em `main.js:62`, dentro de `init`).
- **Scripts em ordem:** `<head>`: `../styles/game-viewport.css` (`index.html:6`), `../styles/visual-assets.css` (`:376`), `defer` `visual-manifest.js` e `visual-assets.js` (`:377-378`). Fim do `<body>` (`index.html:441-448`): `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. `rand.js` é carregado mas não usado; `HY.shuffle` é usado.
- **Arte (`visual-manifest.js`):** herói `HY-Cobra.png`, objetos `snake` e `tree`, `coverSymbol` 🐍, sem `guards`.
- **Calibragem:** 1º ano (trilhas 1-4) calibrado; 2º e 3º anos pendentes.

## Fluxo de telas

- **Capa** `#screen-cover` (`index.html:385`): 🐍, título, "Continue o padrão de cores!", COMEÇAR (`changeScreen('tracks')`), `#total-stars`. Voltar `.hy-back-link.btn-back` vai a `../index.html`.
- **Seleção de trilha** `#screen-tracks` (`index.html:397`): `renderTracksGrid` (`main.js:84`) com `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🐍', accentColor: '#01bebc'})`. Voltar `.hy-back-link.stat-badge` + `.hy-back-spacer` leva à capa.
- **Gameplay** `#screen-game` (`index.html:408`): `startTrack` (`main.js:92`) zera índices, `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. `.hy-back-btn` (`index.html:409`) volta à seleção de trilha (`changeScreen('tracks')`).
- **Resultado:** `finishTrack` (`main.js:517`) mostra o modal `#result-modal`; CONTINUAR (`handleModalContinue`, `main.js:525`) volta à seleção.
- `changeScreen` (`main.js:74`) incrementa `slitherToken` (cancela a animação de comemoração se a criança sair), liga/desliga `#hy-hud` e atualiza estrelas. Início por `window.onload = init` (`main.js:530`).

## Regras e progressão por trilha

Todas as trilhas têm 5 desafios (`CHALLENGES_PER_TRACK`, `main.js:4`). A cobra mostra o padrão pintado **duas vezes** (`precoloredCount = min(snakeLen, colors*2)`, `main.js:165`); a criança pinta o restante. Trilhas 1-4 vêm de `TRACK_CONFIG` (`main.js:24-29`); as demais, dos blocos de 3 trilhas (`blockForTrack = min(3, floor(idx/3))`, `main.js:31-33`). O grid vem do bloco, não de `TRACK_CONFIG`.

| Trilha | Ano | Cores no padrão | Pré-pintadas | A pintar | Células | Grid (cols x rows, paisagem) | Calibrada |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1º | 2 | 4 | 2 | 6 | 8x7 | Sim |
| 2 | 1º | 3 | 6 | 4 | 10 | 8x7 | Sim |
| 3 | 1º | 4 | 8 | 6 | 14 | 8x7 | Sim |
| 4 | 1º | 5 | 10 | 8 | 18 | 9x8 | Sim |
| 5 | 2º | 4 | 8 | 8 | 16 | 9x8 | Não |
| 6 | 2º | 4 | 8 | 8 | 16 | 9x8 | Não |
| 7 | 2º | 5 | 10 | 10 | 20 | 10x9 | Não |
| 8 | 2º | 5 | 10 | 10 | 20 | 10x9 | Não |
| 9 | 3º | 5 | 10 | 10 | 20 | 10x9 | Não |
| 10 | 3º | 6 | 12 | 12 | 24 | 11x10 | Não |
| 11 | 3º | 6 | 12 | 12 | 24 | 11x10 | Não |
| 12 | 3º | 6 | 12 | 12 | 24 | 11x10 | Não |

- Em tela estreita (`window.innerWidth < 700`) linhas e colunas são trocadas (`gridSizeForTrack`, `main.js:48-51`).
- A paleta tem 7 cores (`COLOR_PALETTE`, `main.js:6`); cada desafio sorteia `patternLen` delas.
- **Regressão na progressão:** a trilha 5 (4 cores, 16 células) é mais fácil que a 4 (5 cores, 18 células). Trilhas 5-6 são idênticas entre si, assim como 7-8-9 e 10-11-12; a divisão por ano (5-8, 9-12) não bate com os blocos de 3.
- Sem tempo limite e sem número de opções variável: as opções da bandeja são sempre as cores do padrão.

## Mecânica do desafio

**Geração** (`loadChallenge`, `main.js:155-181`): `generateSnakePath(rows, cols, snakeLen)` (`main.js:110`) faz passeio aleatório com backtracking, sem revisitar células e exigindo "folga" (nenhum vizinho ortogonal do novo passo, exceto a origem, pode já estar no caminho). Até 400 tentativas com início aleatório; devolve `null` se falhar. `patternColors = HY.shuffle(COLOR_PALETTE).slice(0, patternLen)`; a cor da célula `i` é `patternColors[i % patternLen]`. A bandeja mostra as cores do padrão embaralhadas (`renderTray`, `main.js:280`).

**Resposta**
- Pointer Events (`startSwatchDrag`, `main.js:300`): um **toque sem mover** (limiar 6 px) pinta direto a célula ativa; **arrastar** cria um fantasma `.drag-ghost` e só pinta se soltar sobre a célula ativa (`findActiveCellAtPoint`, `main.js:365`, via `elementFromPoint` + `closest('.snake-cell.active')`).
- A ordem é obrigatória: só a próxima célula (`activeIndex`) é pintada; as demais ficam `pending`.

**Verificação** (`tryFillActive`, `main.js:375`)
- Cor igual à da célula: `filled = true`, `activeIndex++`, `renderSnake()`. Ao completar, `challengeComplete = true`, `HY.playWin()`, `HY.score.correct()` (uma vez por desafio, não por célula) e, após 350 ms, `slitherSnake(advanceChallenge)`.
- Cor errada: `HY.playLose()`, `HY.score.wrong()` (a cada erro), `showWrongFeedback` (`main.js:409`): a célula ativa exibe a cor errada com X vermelho e treme, a bolinha escolhida treme em vermelho, a área pisca e o enunciado vira "Ops! Essa cor não segue o padrão. Tente outra!" por 1,5 s (`wrongTimer`), depois volta a "Continue pintando a cobra com o mesmo padrão!". Tentativas ilimitadas.

**Comemoração** (`slitherSnake`, `main.js:451`): a cobra pronta anda por 3 s (`SLITHER_MS`), um passo a cada 170 ms, seguindo reto com 60% de chance; sem saída, inverte (`cellsState.reverse()`); depois chama `advanceChallenge` (`main.js:507`), que usa `HY.transition.next(loadChallenge)` ou `finishTrack` no 5º.

**Repetição:** cada desafio sorteia novo caminho e novas cores; não há registro de padrões já vistos, mas a aleatoriedade torna repetição exata improvável.

## Conteúdo e dados

Não há banco de palavras. Dados locais: `COLOR_PALETTE` (7 hex da marca: `#48076a #ffa800 #d046d9 #01bebc #6ce67d #ff3041 #0a40b5`), `TRACK_CONFIG` (4 entradas), `PATTERN_LEN_BY_BLOCK [3,4,5,6]`, `SNAKE_LEN_BY_BLOCK [12,16,20,24]`, `GRID_BY_BLOCK` (4 grids). Os blocos de 3 só valem hoje para trilhas 5-12 (os dois primeiros valores de `PATTERN_LEN_BY_BLOCK` e `SNAKE_LEN_BY_BLOCK` ficam sem uso, pois as trilhas 1-4 têm `TRACK_CONFIG`; apenas `GRID_BY_BLOCK` ainda atende as trilhas 1-4).

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | `startTrack` (`main.js:95`). |
| `HY.score.startChallenge()` | Fim de `loadChallenge` (`main.js:180`). |
| `correct()`/`wrong()` + `playWin`/`playLose` | `tryFillActive` (`main.js:386-387`, `393-394`). |
| `HY.elapsed.stopTrail()` | `finishTrack` (`main.js:519`). |
| `HY.stars` | `trackComplete(currentTrack)`, `getStars`, `renderGrid`. |
| `HY.transition.next(loadChallenge)` | Usado (`main.js:513`). |
| `.hy-back-btn` / `.hy-back-link` / `.hy-instruction` | Corretos (`index.html:409`, `386`, `399`, `422`). |
| `data-hy-object` | Decoração da praia: `beach-palm`, `beach-coconut`, `beach-shell`, `crab` (`index.html:413-419`); escondida abaixo de 900 px. |

Observações: o texto do enunciado é trocado por `textContent` no erro; a classe `hy-instruction` permanece. O fit automático da área segura (`elapsed.js`) coexiste com `fitSnakeCells`, que reduz/aumenta a célula por conta própria (`main.js:190-219`).

## Visual

- Tema de praia: areia (`.beach`), decoração com assets HY, cobra feita de quadrados coloridos (`.snake-cell`) com rosto na cabeça (olhos que piscam, língua animada, `addFace`, `main.js:260`), orientado para o lado oposto ao pescoço.
- Fundo e acentos teal `#01bebc`; botão laranja `.btn-large`; Nunito e Luckiest Guy.
- Animações: `snakeBlink`, língua, `shake-anim`, `wrong-try`, `wrong-pick`, `wrong-flash`, `slithering` (contorno verde), fantasma de arraste.
- Células com `--cell-size` calculado (28-88 px) em desktop; em < 700 px vale o CSS.

## Stack observada

- Estado em variáveis globais (`main.js:53-59`); DOM construído com `createElement` e `innerHTML = ''` em `renderSnake` (a cobra é toda re-renderizada a cada acerto e a cada passo da comemoração).
- Pointer Events manuais para arrastar (padrão citado como o mesmo da Fábrica das Formas). `HY.shuffle` é usado na geração e na bandeja.
- `requestAnimationFrame` duplo e `resize` para o ajuste de células. `slitherToken` é um cancelamento por contador.
- CSS 100% inline no HTML; sem Tailwind.

## Componentes candidatos a reutilização

- **Arrastar-ou-tocar com limiar e fantasma** (`startSwatchDrag` ... `findActiveCellAtPoint`, `main.js:297-370`). Interface sugerida: `HY.drag.attach(el, {payload, dropTarget: sel, onDrop, threshold})`. Duplicado em Fábrica das Formas e outros.
- **Geração de caminho sem cruzar** (`generateSnakePath`, `main.js:110`): `HY.path.selfAvoiding(rows, cols, len, {clearance})`, útil para jogos de percurso/mapa.
- **Feedback de erro com texto temporário no enunciado** (`showWrongFeedback`, `main.js:409`): `HY.feedback.wrong({cell, swatch, area, instruction, text, ms})`.
- **Modal de resultado e grade de trilhas** (já duplicados em vários jogos).

## Divergências com a documentação existente

- `jogos-mecanicas.md` e `jogos-pedagogia.md` descrevem corretamente a calibragem e a tabela (consistentes com o código).
- A documentação diz que a trilha 5 tem "menos cores que a 4"; confirmado no código. Porém `PATTERN_LEN_BY_BLOCK`/`SNAKE_LEN_BY_BLOCK` ainda trazem valores `[3,4,...]`/`[12,16,...]` dos blocos 0 e 1 que não se aplicam mais às trilhas 1-4 (o bloco 1 só serve às trilhas 5-6; o bloco 0 não é usado para tamanho).
- O comentário em `main.js:8-9` ("trilhas 1-3 = 3 cores...") descreve a progressão antiga e já não reflete as trilhas 1-4.
- Pedagogia agrupa "7–9: 2º–3º ano"; no código a trilha 9 pertence ao 3º ano e usa o bloco de 5 cores.

## Riscos e dívidas técnicas

- `generateSnakePath` pode retornar `null` (400 tentativas, backtracking exponencial no pior caso); `path.map` em `loadChallenge` (`main.js:167`) quebraria sem tratamento. Em grids portrait de 24 células é o ponto mais pesado.
- Progressão não monotônica entre trilhas 4 e 5; trilhas dentro do mesmo bloco idênticas. Calibragem de 2º e 3º anos pendente.
- Cores como única pista: sem símbolo adicional, inacessível a daltonismo (a própria documentação pedagógica recomenda símbolos).
- `slitherSnake` altera `cellsState` (reverso e posições); se a criança voltar durante a comemoração, o token cancela, mas nenhum estado é reiniciado (novo `startTrack` recarrega).
- `window.innerWidth < 700` define orientação só na geração; girar a tela no meio de um desafio não regera o grid (apenas refaz o fit).
- `rand.js` não usado; `HY.stars.init` duplicado; `slitherToken` declarado depois de `changeScreen` (funciona só porque a chamada ocorre depois do carregamento).
