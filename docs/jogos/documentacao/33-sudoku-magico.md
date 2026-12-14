# Sudoku Mágico

## Identificação

- **Pasta:** `Sudoku Magico/` (URL pública). Entrada: `index.html` (238 linhas). Lógica: `main.js` (588 linhas). CSS num `<style>` em `index.html:8-175`.
- **Stack:** Vanilla JS; fora do grupo de risco.
- **Categoria:** Matemática / Lógica (Sudoku com símbolos).
- **Chave de `HY.stars`:** `sudoku-magico` (`main.js:1` e `main.js:53`, duplicada em `init`).
- **Scripts em ordem:** `<head>`: `game-viewport.css` (`index.html:6`), `visual-assets.css` (`:177`), `defer` `visual-manifest.js` e `visual-assets.js` (`:178-179`). `<body>` (`:229-236`): `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. `rand.js` não é usado; `HY.shuffle` é.
- **Arte (`visual-manifest.js`):** herói `HY-Cubo.png`, objeto `cube`, `coverSymbol` 🧩, sem `guards`.
- **Calibragem por ano:** pendente.

## Fluxo de telas

- **Capa** `#screen-cover` (`index.html:187`): 🧩, título, "Complete o quebra-cabeça!", COMEÇAR, `#total-stars`. Voltar `.hy-back-link.btn-back` vai a `../index.html`.
- **Seleção de trilha** `#screen-tracks`: `renderTracksGrid` (`main.js:74`) usa `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🧩', accentColor: '#d046d9'})`. Voltar (`.hy-back-link.stat-badge` + `.hy-back-spacer`) volta à capa.
- **Gameplay** `#screen-game`: `startTrack` (`main.js:82`) -> `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. `.hy-back-btn` volta à seleção de trilha (`index.html:219`).
- **Resultado:** `finishTrack` (`main.js:575`) abre `#result-modal`; CONTINUAR (`handleModalContinue`) volta à seleção.
- `changeScreen` (`main.js:65`) controla `#hy-hud`, a classe `.active` e as estrelas. Início: `window.onload = init` (`main.js:588`). Ao contrário de Complete a Cobra, não há token que cancele temporizadores ao sair da tela.

## Regras e progressão por trilha

Cinco desafios por trilha (`main.js:4`). O tamanho do grid depende só da trilha (`gridSizeForTrack`, `main.js:26-30`); a **categoria de símbolo depende só do número do desafio** (`CATEGORY_ORDER`, `main.js:5`): 1 cores, 2 formas, 3 emoji, 4 números, 5 letras, igual em todas as trilhas.

| Trilhas | Ano | Grid | Quadrantes | Revelados (teto total / por símbolo) | Calibrada |
| --- | --- | --- | --- | --- | --- |
| 1-3 | 1º | 3x3 (3 símbolos) | nenhum, só linha/coluna | até 3 / 1 | Não |
| 4 | 1º | 4x4 (4 símbolos) | 2x2 | até 5 / 2 | Não |
| 5-6 | 2º | 4x4 | 2x2 | até 5 / 2 | Não |
| 7-8 | 2º | 6x6 (6 símbolos) | 2x3 (2 linhas x 3 colunas) | até 12 / 3 | Não |
| 9-12 | 3º | 6x6 | 2x3 | até 12 / 3 | Não |

- A divisão do código (3 / 3 / 6 trilhas) **não coincide** com a divisão por ano do `CLAUDE.md` (4/4/4): a trilha 4 (1º ano) já é 4x4 e as trilhas 7-8 (2º ano) já são 6x6.
- Trilhas 7 a 12 são idênticas em dificuldade (sem novo aumento depois da trilha 7).
- Os símbolos-emoji mudam por trilha: `emojiCategoryForTrack` = `EMOJI_CATEGORIES[idx % 4]` (animais, frutas, roupas, veículos). Fora isso, a trilha não altera nada.
- Sem tempo limite, sem número de tentativas e sem opções distratoras: a bandeja tem exatamente `n` símbolos.

## Mecânica do desafio

**Geração** (`loadChallenge`, `main.js:303`)
1. `generateSolution(n, box)` (`main.js:94`): backtracking sobre `n*n` casas com candidatos embaralhados (`HY.shuffle`), respeitando linha, coluna e quadrante.
2. `makePuzzle(solution, n, box)` (`main.js:266`): até 40 chamadas de `attemptPuzzle` (`main.js:198`). Cada uma percorre as casas em ordem aleatória e só esvazia a casa se o tabuleiro continuar resolvível **somente por eliminação de candidato único** (`isSolvableByElimination`, `main.js:162`; considera linha, coluna e quadrante). Depois garante pelo menos uma casa revelada por linha e por coluna, priorizando símbolos pouco revelados (`ensureGivenPerLine`, `main.js:226`). Mede a violação dos tetos `maxTotalGivens = floor(n*n/3)` e `maxGivensPerSymbol = max(1, floor(n/2))` (`main.js:191-196`); aceita a primeira tentativa sem violação, ou a melhor encontrada (os tetos podem ser excedidos).
3. `symbolPoolForCategory(category, n)` (`main.js:282`): `n` símbolos; cores e formas e emojis são sorteados e embaralhados; números `1..n` e letras `A..` ficam em ordem.
4. O índice de símbolo `solutionIdx` (0..n-1) de cada casa vem da solução; os símbolos são só a "pele".

**Resposta:** duas formas equivalentes.
- **Clique:** selecionar uma casa vazia e um símbolo da bandeja, em qualquer ordem; ao ter os dois, tenta preencher (`onCellClick`, `onSymbolClick`, `attemptFillFromSelection`, `main.js:420-443`). Clicar de novo no mesmo item o desmarca.
- **Arrastar:** Pointer Events com limiar de 6 px; um toque sem mover cai no fluxo de clique (`onSymbolDragEnd`, `main.js:476-487`); arrastar cria um fantasma e solta numa casa `.sudoku-cell.blank` (`findBlankCellAtPoint`, `main.js:519`).

**Verificação** (`tryFillCell`, `main.js:529`): compara `symIdx === cell.solutionIdx`. A solução é única por construção (resolução por eliminação), portanto "certo" equivale a "não viola linha, coluna nem quadrante".
- Certo: `filled = true`, `renderGrid()`, `checkComplete()`. Ao preencher tudo: `challengeComplete = true`, `HY.playWin()`, `HY.score.correct()`, `setTimeout(advanceChallenge, 900)`.
- Errado: `HY.playLose()`, `HY.score.wrong()`, `shakeCell` (400 ms); não há mensagem de texto nem indicação de qual regra foi violada. A seleção é limpa. Tentativas ilimitadas.
- Não há destaque de dica nem de conflito.

**Repetição:** cada desafio gera um tabuleiro novo e embaralha símbolos; não há controle de repetição.

## Conteúdo e dados

- `COLOR_PALETTE`: 7 cores da marca (`main.js:7`); `SHAPE_GLYPHS`: `● ■ ▲ ★ ◆ ⬢` (6); `LETTERS`: A-Z (usa as `n` primeiras).
- `EMOJI_CATEGORIES`: 4 categorias com 8 emojis cada (`main.js:11-16`): animais, frutas, roupas, veículos. A de veículos inclui 🚀.
- `INSTRUCTION_BY_CATEGORY` (`main.js:18-24`): enunciados por categoria ("Complete o Sudoku com as cores certas!" etc.).
- Dimensões 3, 4 e 6 com quadrantes 2x2 e 2x3 (`boxDimsForSize`, `main.js:32`).

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | `startTrack` (`main.js:85`). |
| `HY.score.startChallenge()` | Fim de `loadChallenge` (`main.js:327`). |
| `HY.score.correct()` | Ao completar o tabuleiro, uma vez por desafio (`main.js:561`). |
| `HY.score.wrong()` | A cada símbolo errado (`main.js:540`). |
| `HY.elapsed.stopTrail()` | `finishTrack` (`main.js:577`). |
| `HY.stars` | `trackComplete(currentTrack)`, `getStars`, `renderGrid`. |
| `HY.transition.next(loadChallenge)` | Usado (`main.js:571`); `challengeComplete` é zerado dentro de `loadChallenge`. |
| `.hy-back-btn`, `.hy-back-link`, `.hy-instruction` | Corretos (`index.html:219`, `188`, `191`, `220`). |
| `data-hy-object` | Não há; a arte vem só do herói da capa. |

Foge do padrão: sem anúncio acessível do erro; `HY.rand` não usado.

## Visual

- Fundo gradiente roxo `#48076a` -> rosa `#d046d9` (`index.html:21`); grade com bordas translúcidas; casas reveladas bege `#fdf5e6`, preenchidas verde claro `#eafff0`, vazias tracejadas com seleção laranja.
- Quadrantes marcados por bordas mais grossas (`.box-right`, `.box-bottom`).
- **Setas "sentido sem repetição":** uma faixa extra no fim de cada linha (seta →) e de cada coluna (seta → girada 90°), no mesmo grid CSS (`renderGrid`, `main.js:375-390`), com `calc(var(--cell-size) * 0.55)`.
- Tamanho da casa `--cell-size: clamp(34px, 8vw, 54px)`; bandeja de swatches `clamp(42px, 9vw, 58px)` com `touch-action: none`.
- Fontes Nunito e Luckiest Guy; botão laranja 3D. `user-select: none` em tudo.
- Animações: `shake-anim`, fantasma elevado no arraste.

## Stack observada

- Estado em variáveis globais (`main.js:42-50`); `renderGrid` recria todo o DOM do grid a cada preenchimento (`gridEl.innerHTML = ''`); `onclick` por casa vazia.
- Estrutura quase idêntica à de Complete a Cobra, Combinando Sorvete e Mercado Matemágico (cópia do mesmo esqueleto: capa/trilhas/jogo/modal e arraste de bandeja).
- CSS só inline no HTML; sem Tailwind. Gerador de sudoku próprio (backtracking + eliminação) sem biblioteca.

## Componentes candidatos a reutilização

- **Arrastar/clicar da bandeja para a casa** (`startSymbolDrag`..`findBlankCellAtPoint`, `main.js:450-524`), idêntico ao de Complete a Cobra: `HY.drag.attach`.
- **Seleção em dois toques (casa + símbolo)** (`main.js:420-443`): modo alternativo ao arrastar, útil em toque e acessibilidade; poderia ser `HY.pick.pair(onPair)`.
- **Gerador de Latin square/sudoku com quadrantes** (`generateSolution`, `makePuzzle`): `HY.sudoku.generate(n, box, {maxGivens})`.
- **Pool de símbolos por categoria** (`symbolPoolForCategory`): `HY.symbols.pool(category, n)`.
- **Modal de resultado e grade de trilhas** (duplicados).

## Divergências com a documentação existente

- `jogos-mecanicas.md` diz "tamanho do grid cresce por bloco de trilhas"; confirmado (3 / 4 / 6), mas a documentação não explicita que os blocos (1-3, 4-6, 7-12) divergem da faixa por ano (1-4, 5-8, 9-12).
- `jogos-pedagogia.md` registra "6x6 em 7-12", confirmado. Indica entrada 2º-5º ano, enquanto o jogo começa com 3x3 na trilha 1 (1º ano pela regra da equipe).
- A documentação trata os tetos de reveladas como garantia; no código são **melhor esforço** (`makePuzzle` devolve a melhor tentativa se as 40 falharem, `main.js:276`).
- A documentação não menciona que a categoria de símbolo é fixa por número de desafio, nem que as setas das faixas extras são parte do grid.

## Riscos e dívidas técnicas

- Sem calibragem por ano: 3x3 com apenas 3 revelados no máximo e 1 por símbolo é muito pequeno; 6x6 por eliminação simples pode ser alto para o 3º ano em trilhas 7-12 idênticas.
- Em 3x3 (um por linha e coluna exigido por `ensureGivenPerLine`) o limite de 3 revelados pode ficar no limite, e a solução 3x3 sem quadrante é trivial; progressão achatada dentro do mesmo tamanho.
- Sem aviso do tipo de violação; para criança pequena, o único feedback de erro é um tremor.
- Cores e formas como símbolos sem rótulo: dependência de cor (daltonismo); sem `aria-label` nas casas.
- `generateSolution` e `attemptPuzzle` são síncronos; em 6x6 repetidos até 40 vezes com chamadas de `isSolvableByElimination` por casa. Custo baixo hoje, mas está no caminho de cada desafio.
- Temporizador `setTimeout(advanceChallenge, 900)` não é cancelado se a criança voltar; pode carregar o próximo desafio ou o modal depois de sair.
- `rand.js` carregado sem uso; `HY.stars.init` duplicado; `.game-back-btn` morto (`index.html:68-72`).
