# Mapa da Ilha do Tesouro

## Identificação

- **Pasta:** `Mapa da Ilha do Tesouro/`; entrada `index.html` (350 linhas) + `main.js` (427 linhas). CSS e HTML são inline no `index.html` (`<style>` em `index.html:8-266`).
- **Stack:** Vanilla JS (fora do grupo de risco). Sem React/Babel.
- **Categoria:** Matemática (coordenadas e orientação espacial).
- **Chave de `HY.stars`:** `'mapa-ilha-tesouro'` (`main.js:1`, repetida em `init()` `main.js:39`).
- **Scripts em ordem** (`index.html:270-272`, `341-348`): `visual-manifest.js` e `visual-assets.js` (ambos `defer`, no `<head>`), `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `shuffle.js` → `rand.js` → `main.js`. Também `../styles/game-viewport.css` e `../styles/visual-assets.css`.
- Entrada de página: `window.onload = init` (`main.js:427`) e `window.addEventListener('keydown', onKeyDown)` (`main.js:426`).

## Fluxo de telas

Telas `.screen` alternadas por `changeScreen(id)` (`main.js:51-58`), que mostra `#screen-<id>` e esconde `#hy-hud` fora do jogo:

1. **Capa** `#screen-cover` (`index.html:279`): botão "COMEÇAR" → `changeScreen('tracks')`; botão `.hy-back-link btn-back` → `../index.html`. Mostra `⭐ N/36` (`#total-stars`).
2. **Seleção de trilha** `#screen-tracks`: `renderTracksGrid()` (`main.js:60`) chama `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: ()=>'🗺️', accentColor:'#ffa800'})`. Botão `.hy-back-link` → `changeScreen('cover')`; `.hy-back-spacer` presente.
3. **Gameplay** `#screen-game`: `startTrack(idx)` (`main.js:68`) gera o mapa, `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. Botão `.hy-back-btn` (`index.html:302`) → `changeScreen('tracks')` (abandona a trilha sem salvar).
4. **Resultado:** `finishTrack()` (`main.js:409`) chama `HY.stars.trackComplete`, `HY.elapsed.stopTrail()` e abre o modal `#result-modal` (estrelas `⭐`/`☆`). "CONTINUAR" → `handleModalContinue()` → `changeScreen('tracks')`. Não há botão de repetir/próxima trilha no modal.

## Regras e progressão por trilha

12 trilhas × 5 desafios (`TRACK_COUNT`, `CHALLENGES_PER_TRACK`, `main.js:3-4`). Desafios 1–3 = localizar no mapa 6×6 e completar coordenada; desafios 4–5 = "Rota do Pirata" em grade 8×8 (`isRouteChallenge`, `main.js:118`).

| Trilha | Ano | Ícones decorativos no mapa 6×6 (`DECOY_COUNTS`, `main.js:14`) | Curvas da rota (`segmentsForRouteTrack`, `main.js:238`) | Ícones sorteados na rota (`main.js:299-300`) |
| --- | --- | --- | --- | --- |
| 1 | 1º | 2 | 2 | 4 |
| 2 | 1º | 3 | 2 | 4 |
| 3 | 1º | 4 | 2 | 4 |
| 4 | 1º | 5 | 3 | 4 |
| 5 | 2º | 6 | 3 | 5 |
| 6 | 2º | 7 | 3 | 5 |
| 7 | 2º | 8 | 4 | 5 |
| 8 | 2º | 9 | 4 | 5 |
| 9 | 3º | 10 | 4 | 6 |
| 10 | 3º | 11 | 5 | 6 |
| 11 | 3º | 13 | 5 | 6 |
| 12 | 3º | 15 | 5 | 6 |

- Curvas: `block = min(3, floor(idx/3))`, logo `2 + block`: trilhas 1–3 = 2, 4–6 = 3, 7–9 = 4, 10–12 = 5. Cada segmento tem 1–3 casas.
- O número de alternativas de resposta da rota é sempre 3 (`main.js:321`); o que cresce com a trilha é a quantidade de ícones no tabuleiro 8×8 (1 destino + 3/4/5 "decorações", mas só 2 delas entram como alternativas).
- **Calibragem por ano:** nenhuma trilha foi calibrada pedagogicamente por ano (o CLAUDE.md lista "demais jogos — pendentes"). A progressão é apenas crescente (mais ruído e mais curvas); os blocos 1–4/5–8/9–12 não coincidem com os degraus de curvas (3 trilhas por degrau) nem de ícones. A parte de coordenadas não varia: sempre grade 6×6, letra A–F e número 1–6.

## Mecânica do desafio

**Desafios 1–3 (mapa):**
- `startTrack` → `generateMap(idx)` (`main.js:78`): sorteia `5 + decoy` ícones únicos de `ICON_POOL` (20 emojis, `main.js:8-11`) via `HY.rand.pick` e `5 + decoy` células distintas das 36; `targets = mapIcons.slice(0,5)`. O mesmo mapa vale a trilha inteira. `renderMap()` (`main.js:99`) monta a grade com rótulos (números nas colunas, letras nas linhas) em `#map-grid`.
- `loadMapChallenge()` (`main.js:131`): alvo = `targets[challengeIdx]`, `missingPart` = `'letter'` ou `'number'` com 50% (`Math.random`), mostra o ícone no cartão `#target-icon`.
- A criança clica uma célula (`onclick` inline, `handleCellClick`, `main.js:142`). Errou a célula: só `shake-anim` (400 ms), **sem `HY.score.wrong()` e sem som**. Acertou: trava o mapa (`isMapLocked`), marca `.found` e abre `#coord-panel` com uma caixa `?` (letra ou número).
- Responde **digitando no teclado físico** (`onKeyDown`, `main.js:188`): letra `/^[a-fA-F]$/` ou dígito `/^[1-6]$/`. Correto: `HY.playWin(); HY.score.correct()`, caixa verde `pop-in`, aguarda 900 ms e vai a `nextChallenge()`/`finishTrack()`. Errado: `HY.playLose(); HY.score.wrong()`, `shake-anim` na caixa; pode tentar de novo sem limite.

**Desafios 4–5 (rota):**
- `loadRouteChallenge()` (`main.js:391`) esconde `.game-layout`, chama `generateRouteChallenge()` (`main.js:286`), `renderRouteGrid()`, `renderRouteSteps()`, `renderRouteAnswers()` e exibe `#route-challenge`.
- `generateRoutePath` (`main.js:243`): ponto inicial aleatório na 8×8; cada segmento escolhe direção diferente da anterior (sempre curva) e comprimento 1–3, sem sair da grade e sem revisitar célula. Até 300 tentativas; se falhar, cai para rota de 1 segmento.
- Os ícones vêm de `mapIcons` da trilha (reaproveitamento). O destino recebe o ícone correto; as decorações ficam em células livres fora do caminho. Estão no tabuleiro o pirata `🏴‍☠️` na partida, os ícones e os "cartões de passo" (`.step-card`: número de casas + seta `→←↓↑`).
- Resposta por clique em um dos 3 botões `.route-answer-btn` (`main.js:368`). Acerto: som, `correct()`, desabilita botões, 900 ms, avança. Erro: `wrong()`, `shake-anim`; o botão errado continua clicável.

**Repetição:** ícones de alvo únicos por trilha (`HY.rand.pick` sem reposição); não há controle entre trilhas ou sessões. As duas rotas da mesma trilha são independentes (podem coincidir em traçado, improvável).

## Conteúdo e dados

- `ICON_POOL`: 20 emojis de tema pirata (💰 🦜 ⚓ 💎 🗝️ 🐚 🌴 💀 🍍 ⛵ 🥥 🦀 🐠 🏝️ 🧭 🪙 🎣 🦈 🐡 👑), `main.js:8-11`.
- `LETTERS` A–F (6×6) e `ROUTE_LETTERS` A–H (8×8), `ROUTE_DIRS` (4 direções com seta), `PIRATE_EMOJI`.
- Sem arquivos de dados externos; tudo é gerado por sorteio em tempo de execução.

## Integração com os utilitários HY

- `HY.score.reset()` em `startTrack` (`main.js:73`); `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:128`); `correct()`/`wrong()` em `checkCoordAnswer` e `checkRouteAnswer`. Clicar na célula errada do mapa não chama `wrong()`.
- `HY.playWin/playLose` presentes nos dois caminhos de resposta (não no clique em célula errada).
- `HY.elapsed.stopTrail()` em `finishTrack`; `progress.js` e `stars.js` carregados; `HY.stars.trackComplete(currentTrack)`.
- `HY.transition.next(loadChallenge)` em `nextChallenge` (`main.js:406`): o destravamento (`isMapLocked = false`) fica dentro de `loadMapChallenge`, ou seja, dentro de `fn` (conforme CLAUDE.md).
- `.hy-back-btn` no gameplay, `.hy-back-link` na capa e na seleção, `.hy-back-spacer` na seleção; `.hy-instruction` em `#coord-hint` e `.route-hint`.
- **Visual-assets:** o jogo não usa `data-hy-file`/`data-hy-object`. A arte vem do auto-decorador `utils/visual-assets.js`: a capa (`#screen-cover`) recebe `HY-MapaTesouro.png` como herói no lugar do emoji 🗺️ (manifesto, entrada "Mapa da Ilha do Tesouro", objetos island/treasure/palm, `coverSymbol` 🗺️), e emojis "folha" que existam no mapa de símbolos do manifesto podem ser trocados por PNG (`refreshLeaf`).
- Fora do padrão: `changeScreen` manipula `#hy-hud` manualmente; a classe `.game-back-btn` no CSS não é usada (código morto, `index.html:76-82` aprox.).

## Visual

- Fundo: gradiente água → areia (`--water #4fc3d8`, `--sand-light #f3dcae`, `--parchment`), texto marrom `#4a2c0f`; roxo/laranja da marca nos títulos e botões (`--hy-purple`, `--hy-orange`).
- Fontes: Luckiest Guy (títulos, contagem de passos, rótulos) e Nunito (corpo).
- Imagens: emojis nos ícones do mapa e botões; PNG apenas na capa via visual-assets.
- Animações: `shake-anim`, `pop-in` (de `game-viewport.css`), `.found` com `::after` no mapa, `.map-cell:active` scale.
- Grades CSS Grid: mapa `11% repeat(6,1fr)` e rota `9% repeat(8,1fr)`.

## Stack observada

- Variáveis globais (`currentTrack`, `challengeIdx`, `mapIcons`, `targets`, `routeData`, `isMapLocked`, `awaitingCoordInput`), DOM por `innerHTML` e `onclick` inline gerado em string.
- CSS 100% em `<style>` do HTML; sem Tailwind. Sem bibliotecas externas além dos utils.
- Singularidade: único jogo desta lote cuja resposta final exige o **teclado físico** (sem teclado na tela).

## Componentes candidatos a reutilização

1. **Grade de coordenadas com rótulos** (`renderMap`/`renderRouteGrid`, `main.js:99`, `332`): `HY.grid.render(el, {rows, cols, rowLabels, colLabels, cell: (r,c)=>html, onCell})`.
2. **Gerador de rota ortogonal sem revisita** (`generateRoutePath`, `main.js:243`): função pura `HY.rand.route(gridSize, segCount, maxLen)` retornando `{path, segments}`.
3. **Caixas de resposta por teclado / teclado na tela** (`#coord-panel` + `onKeyDown`): componente de entrada de caractere com teclado virtual, comum a jogos de digitação/coordenadas.
4. Modal de resultado `#result-modal` (idêntico em vários jogos Vanilla): `HY.result.show({stars, onContinue})`.

## Divergências com a documentação existente

- A ficha (`docs/jogos/26-...md`) cita capa `HY-MapaTesouro.png`, tesouro `HY-BauTesouro.png` e palmeira `HY-Palmeira.png` como arte do jogo; no código só a capa recebe PNG pelo auto-decorador; baú e palmeira estão no manifesto, mas não aparecem nas trilhas (o grid de trilhas usa 🗺️ no emoji e não há `.hy-track-emoji` neste jogo, `decorateTracks` não se aplica).
- `jogos-pedagogia.md` diz "distratores decorativos de 2 a 15" e "segmentos de 2 a 5": confirmado (`DECOY_COUNTS`, `segmentsForRouteTrack`). A "descrição oral do percurso" é indicador manual, o código não o mede.
- `jogos-pedagogia.md` sugere entrada 2º–5º ano, enquanto o CLAUDE.md define trilhas de 1º–3º ano; a calibragem por ano não foi feita.
- Erros de clique na célula errada não entram em `HY.score`/`HY.stars` (a documentação de "erros de linha vs coluna" não é registrada em código).

## Riscos e dívidas técnicas

- **Acessibilidade/mobile:** resposta das coordenadas só por `keydown`; em tablet/celular sem teclado físico o desafio 1–3 não pode ser concluído.
- `isMapLocked` e `awaitingCoordInput` são globais; se o jogador sai pelo `.hy-back-btn` durante o `setTimeout` de 900 ms, `nextChallenge`/`finishTrack` ainda disparam e podem abrir o modal depois da saída.
- Clique em célula errada não penaliza nem pontua; ruído sem som.
- `targets[3]` e `targets[4]` entram no mapa mas nunca são alvo (só servem como ícones do mapa/rota).
- A rota só funciona se `mapIcons.length >= 4..6` (ok com 7+ ícones); a 3 alternativas fixas, o acaso de acertar é 33% em toda a trilha, sem progressão de alternativas.
- CSS morto (`.game-back-btn`); `HY.stars.init` chamado duas vezes.
- Emojis do `ICON_POOL` podem ser substituídos pelo visual-assets de forma inconsistente entre mapa e botões de resposta.
