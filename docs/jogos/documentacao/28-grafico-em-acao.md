# Gráfico em Ação

## Identificação

- **Pasta:** `Grafico em Acao/`; entrada `index.html` (271 linhas; CSS inline em `<style>`) + `main.js` (437 linhas).
- **Stack:** Vanilla JS (fora do grupo de risco).
- **Categoria:** Matemática (contagem, leitura e construção de gráficos).
- **Chave de `HY.stars`:** `'grafico-em-acao'` (`main.js:1`, `main.js:58`).
- **Scripts em ordem:** `<head>`: `../styles/game-viewport.css`, `../styles/visual-assets.css`, `visual-manifest.js` e `visual-assets.js` (`defer`, `index.html:197-199`); fim do body (`index.html:262-269`): `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `shuffle.js` → `rand.js` → `main.js`. (`rand.js` é carregado mas o código chama `HY.rand`? Não: usa só `HY.shuffle`; `rand.js` é desnecessário.)
- Entrada: `window.onload = init` (`main.js:437`).

## Fluxo de telas

`changeScreen(id)` (`main.js:70`): alterna `#screen-<id>`, esconde `#hy-hud` fora do jogo e renderiza as trilhas ao entrar em `tracks`.

1. **Capa** `#screen-cover`: "COMEÇAR" → trilhas; `.hy-back-link btn-back` → `../index.html`.
2. **Trilhas**: `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: i => {vbar:'📊', hbar:'📈', pie:'🥧', line:'📉'}[chartTypeForTrack(i)], accentColor:'#ffa800'})` (`main.js:79-85`). `.hy-back-link` + `.hy-back-spacer` → capa.
3. **Gameplay**: `startTrack` (`main.js:87`) fixa o tipo de gráfico da trilha, `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. `.hy-back-btn` → `changeScreen('tracks')`.
4. **Resultado**: `finishTrack` (`main.js:424`) → `trackComplete`, `HY.elapsed.stopTrail()`, `#result-modal`; "CONTINUAR" → trilhas.

## Regras e progressão por trilha

Dois eixos (`chartTypeForTrack`, `main.js:33`; `totalItemsRangeForTrack`, `main.js:40`):

| Trilha | Ano | Tipo de gráfico | Total de itens na cena (sorteado no intervalo) |
| --- | --- | --- | --- |
| 1 | 1º | barras verticais (`vbar`) | 6–8 |
| 2 | 1º | `vbar` | 8–11 |
| 3 | 1º | `vbar` | 10–14 |
| 4 | 1º | barras horizontais (`hbar`) | 6–8 |
| 5 | 2º | `hbar` | 8–11 |
| 6 | 2º | `hbar` | 10–14 |
| 7 | 2º | pizza (`pie`) | 6–8 |
| 8 | 2º | `pie` | 8–11 |
| 9 | 3º | `pie` | 10–14 |
| 10 | 3º | linha (`line`) | 6–8 |
| 11 | 3º | `line` | 8–11 |
| 12 | 3º | `line` | 10–14 |

- O tipo de gráfico muda a cada 3 trilhas e o total de itens repete o ciclo 6–8/8–11/10–14 (`idx % 3`). Os blocos de ano (1–4/5–8/9–12) **não coincidem** com as famílias de gráfico (3 trilhas cada): o 1º ano mistura barra vertical e horizontal, o 3º mistura pizza e linha.
- Sempre 4 categorias por painel, valor máximo por categoria 8 (`MAX_VALUE`), mínimo 1.
- **Calibragem por ano:** não feita; progressão crescente só dentro de cada tipo.

## Mecânica do desafio

- **Geração** (`generateScene`, `main.js:130`): sorteia um tema (roupas, frutas, formas, animais), um total de itens no intervalo da trilha, duas partições aleatórias do total em 4 partes (`randomPartition`, 1–8): uma por **tipo** e outra por **cor**; `buildContingencyTable` cruza as duas partições garantindo que as somas por linha/coluna batam, e gera os itens `{type, color}`.
- **Cena** (`renderScene`, `main.js:174`): nuvem de itens (emoji do tipo sobre fundo colorido pela cor) em posições aleatórias numa grade de células com jitter e rotação ±15° (`layoutPositions`).
- **Dois painéis por desafio:** "Por tipo" e "Por cor" (`#panel-type`, `#panel-color`), cada um com 4 categorias; a criança conta os itens e monta os dois gráficos:
  - `vbar`/`line` (`renderTrackVertical`): colunas de 8 células; clicar na célula *i* define o valor *i+1* (`handleCellClick`, `main.js:362`). Em `line`, só a célula do valor vira ponto (`.dot-active`) e `drawLineOverlay` desenha o SVG com linhas e pontos entre as colunas.
  - `hbar` (`renderTrackHorizontal`): mesma ideia em linhas.
  - `pie` (`renderPie`): círculo com `totalItems` fatias iguais (uma por item); clica numa fatia (`handleWedgeClick`) e depois na cor/ícone da legenda (`handleSwatchClick`) para atribuir; `recomputeValuesFromPie` conta as fatias por categoria.
- **Verificação** (`handleVerify`, `main.js:391`): botão "VERIFICAR" compara `values` com `correct` das 8 categorias; marca borda verde/vermelha em cada categoria (`currentChallengeState`). Tudo certo: `playWin`, `correct()`, desabilita o botão, 1100 ms, `advanceChallenge`. Algo errado: `playLose`, `wrong()`; a criança corrige e verifica de novo, sem limite.
- **Repetição:** tema e números são sorteados a cada desafio sem memória; o mesmo tema pode repetir em desafios consecutivos.

## Conteúdo e dados

- `THEMES` (`main.js:7-24`): 4 temas × 4 tipos (roupas 🧢👕👖🧣; frutas 🍎🍌🍇🍓; formas ●■▲★; animais 🐶🐱🐰🐦) com `label` (plural) **nunca exibido** na tela.
- `COLORS` (`main.js:26-31`): Verde `#6ce67d`, Azul-claro `#01bebc`, Laranja `#ffa800`, Azul `#0a40b5`.
- Categorias de cor aparecem com ícone `🖌️` (igual para as 4) e `label` (nome da cor) também não exibido.
- Nenhum dado externo.

## Integração com os utilitários HY

- `HY.score.reset()` (`main.js:91`), `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:208`), `correct()`/`wrong()` + `HY.playWin/playLose` em `handleVerify`.
- `HY.transition.next(loadChallenge)` em `advanceChallenge` (`main.js:420`); o botão é reabilitado em `loadChallenge`, dentro de `fn` (`main.js:204`).
- `HY.stars.trackComplete`, `HY.elapsed.stopTrail()`, `progress.js` presente.
- `.hy-back-btn`, `.hy-back-link`, `.hy-back-spacer`, `.hy-instruction` em `#instruction` (`index.html:231`, texto trocado por tipo em `main.js:197-203`).
- Visual-assets: sem `data-hy-*`; capa pelo auto-decorador (`HY-Grafico.png`, objetos `food-apple`/`food-banana`, `coverSymbol` 📊). O manifesto protege `#scene-area`, `#panel-type`, `#panel-color` (`guards`) para que os emojis do jogo não sejam trocados por PNG, preservando a contagem.

## Visual

- Painéis translúcidos (`--panel-bg`) sobre fundo do jogo; cartão de cena com altura `clamp(100px,18vh,150px)`; células `--track-cell`; pizza em SVG `viewBox 0 0 150 150`.
- Cores das categorias da marca (verde/ciano/laranja/azul) reutilizadas para tipo e cor.
- Fontes Luckiest Guy e Nunito; modal com título em `--hy-blue`.
- Sem animações próprias além de `game-viewport.css`; bordas verde/vermelha de feedback por categoria.

## Stack observada

- Estado global (`scene`, `panels`, `values`, `pieAssign`, `selectedWedge`, `currentChallengeState`); re-renderização total dos painéis a cada clique (`renderPanels` via `innerHTML` e `onclick` inline em string).
- SVG montado por strings (pizza) e por `createElementNS` (linha). CSS inline; sem bibliotecas.
- Peculiaridade: único jogo do lote com gráficos SVG e `getBoundingClientRect` para desenhar a linha.

## Componentes candidatos a reutilização

1. **Gerador de cenas contáveis** (`randomPartition`, `buildContingencyTable`, `generateScene`): `HY.data.contingency(total, parts)`.
2. **Construtor de gráfico clicável** (barra vertical/horizontal/linha/pizza, `renderPanels`): `HY.chart.render(container, {type, categories, values, onChange})`.
3. **Nuvem de itens espalhados** (`layoutPositions`/`renderScene`): `HY.scatter(container, items)`; útil em jogos de contagem (Contando as Patas).
4. **Pizza SVG** (`wedgePath`, `polarToCartesian`): utilitário geométrico.
5. Modal de resultado e grade de trilhas, repetidos em vários Vanilla.

## Divergências com a documentação existente

- A ficha diz que a progressão é de barra vertical → horizontal → pizza → linha: confirmado, mas em blocos de 3 trilhas, não de 4 (não alinha aos anos).
- Rótulos (`label`) dos tipos/cores existem no código mas não são mostrados; qualquer documentação que mencione "legendas com nome" não se confirma.
- `rand.js` listado pelo padrão mas não usado.

## Riscos e dívidas técnicas

- **Painel "Por cor" sem identificação:** as 4 categorias têm o mesmo ícone `🖌️` e as células vazias são transparentes (`.cell` `rgba(255,255,255,0.12)`); a cor da coluna só aparece depois do primeiro clique. Na pizza a legenda tem a cor, mas nas barras/linha a criança não sabe qual coluna é qual cor antes de preencher.
- No painel "Por tipo" a cor de cada categoria vem de `COLORS[i]` — a mesma paleta das cores dos itens (ex.: "Gorros" em verde, mesma cor que "Verde"), o que confunde tipo e cor.
- `currentChallengeState` só é zerado em `advanceChallenge`; sair pelo voltar após uma verificação errada deixa as bordas verde/vermelha na primeira cena da próxima trilha (`startTrack` não zera).
- Valor 0 não pode ser definido nas barras/linha (o clique sempre ≥1), coerente com o mínimo 1 das partições, mas impede corrigir um valor para baixo até 0.
- `drawLineOverlay` depende de `getBoundingClientRect` durante o render: em redimensionamento a linha não é recalculada até o próximo clique.
- Em celular, 8 células por coluna × 4 colunas × 2 painéis + cena podem exceder a área segura (usa `--track-cell`/`--pie-size`, não verificados neste levantamento).
- Sem limite de tentativas no VERIFICAR: dá para acertar por tentativa e erro (cada erro tira 50 pontos e conta em `HY.stars`).
