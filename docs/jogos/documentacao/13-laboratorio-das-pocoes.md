# Laboratório das Poções

## Identificação

- **Pasta:** `Laboratorio das Pocoes/` (URL pública, não renomear). Entrada: `index.html` (341 linhas). Nome na tela: "Laboratório das Poções • Color Sort".
- **Stack:** Vanilla JS (fora do grupo de risco).
- **Arquivos da pasta:** `index.html` (341), `color-sort.js` (207, jogo ativo), `color-sort.css` (30), `color-sort.test.cjs` (59, teste Node), `main.js` (263, **legado aritmético, não carregado**).
- **Scripts carregados, em ordem** (`index.html:333-339`): `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `color-sort.js`. No `<head>`: `../styles/game-viewport.css`, fonte Google "Baloo 2" (`:8`), `<style>` inline, `color-sort.css` (`:267`), `../styles/visual-assets.css`, `visual-manifest.js` e `visual-assets.js` (defer, `:270-272`). Não carrega `shuffle.js`, `rand.js`, `timer.js`.
- **Categoria:** Matemática/Lógica (separação por cor, classificação e planejamento; o conteúdo aritmético do jogo antigo foi substituído).
- **Chave de `HY.stars`:** `laboratorio-pocoes-color-sort` (`color-sort.js:206`). O `main.js` legado usa `laboratorio-pocoes` (`main.js:1`) e nunca roda.

## Fluxo de telas

Três telas `.screen` com `class="active"` alternada por `changeScreen(id)` (`color-sort.js:61`):

1. **`#screen-home` (capa):** título, botão "ENTRAR" (`onclick="changeScreen('levels')"`) e `⭐ N/36`. Voltar: `<a class="hy-back-link btn-back" href="../index.html">`.
2. **`#screen-levels` (trilhas):** `HY.stars.renderGrid('level-grid', {onPlay: startLevel, emoji: () => '🧪', label: i => 'Trilha N', accentColor: '#8b5cf6'})` (`:71-73`). Voltar: `.hy-back-link` (com `.hy-back-spacer`) que chama `changeScreen('home')`. Mostra `⭐ N`.
3. **`#screen-game` (poções):** `startLevel(i)` (`:77`) → `changeScreen('game')`, `HY.score.reset()` e `loadPuzzle()`. Voltar: `.hy-back-btn` → `changeScreen('levels')` (`index.html:303`).
4. **`#result-modal`** (modal, não é tela): `finishPuzzle()` (`:184`) mostra o resultado de cada poção; `handleModalAction()` (`:200`) avança: se `challengeInTrack < 4`, `HY.transition.next(loadPuzzle)`; no 5º volta para `changeScreen('levels')`. Não há "próxima trilha" direta.

`changeScreen` esconde o modal e, ao sair do jogo, chama `HY.elapsed.stopTrail()`, `HY.elapsed.hide()`, `HY.score.hide()`, `HY.progress.hide()` (`:65-70`).

## Regras e progressão por trilha

Cada trilha = 5 poções (`challengeInTrack` 0-4). Capacidade fixa `CAPACITY = 4` camadas por frasco. Cada tabuleiro tem `colorCount` cores com 4 camadas cada + **2 frascos vazios**: total de frascos = `colorCount + 2`.

- `colorCount = Math.min(6, 2 + Math.floor(currentTrack / 2))` (`:86`, `currentTrack` 0-based).
- Passos de embaralhamento = `12 + currentTrack*5 + challengeInTrack*3` (`:87`).

| Trilha | Ano | Cores | Frascos | Passos de embaralhamento (poção 1 a 5) |
| --- | --- | --- | --- | --- |
| 1 | 1º | 2 | 4 | 12, 15, 18, 21, 24 |
| 2 | 1º | 2 | 4 | 17, 20, 23, 26, 29 |
| 3 | 1º | 3 | 5 | 22 a 34 (passo 3) |
| 4 | 1º | 3 | 5 | 27 a 39 |
| 5 | 2º | 4 | 6 | 32 a 44 |
| 6 | 2º | 4 | 6 | 37 a 49 |
| 7 | 2º | 5 | 7 | 42 a 54 |
| 8 | 2º | 5 | 7 | 47 a 59 |
| 9 | 3º | 6 | 8 | 52 a 64 |
| 10 | 3º | 6 | 8 | 57 a 69 |
| 11 | 3º | 6 | 8 | 62 a 74 |
| 12 | 3º | 6 | 8 | 67 a 79 |

**Calibragem por ano:** não declarada. A dificuldade cresce de forma contínua (mais cores e mais passos). Por acaso, cada par de trilhas aumenta uma cor, e o máximo de 6 cores é atingido na trilha 9 (início do 3º ano). Segundo o CLAUDE.md, a calibragem está pendente. Sem tempo limite; as 6 cores têm símbolo (`●◆★▲♥✚`) além da cor, apoiando daltonismo.

## Mecânica do desafio

**Geração** (`generatePuzzle`, `:22-42`): parte do tabuleiro resolvido (um frasco por cor, mais 2 vazios) e aplica `steps` movimentos aleatórios **reversíveis** (cada passo é o inverso de uma transferência legal: só retira de um frasco cujo topo forma bloco de camadas iguais de tamanho 1 ou cujo topo difere da camada abaixo; só põe em frasco com espaço e cor de topo diferente; não desfaz o movimento anterior). Isso garante que o tabuleiro tenha solução (o teste `color-sort.test.cjs` verifica 300 tabuleiros nas 12 trilhas por busca em profundidade). Se o resultado já estiver resolvido, `loadPuzzle` o troca por um tabuleiro com duas camadas permutadas (`:89-93`).

**Resposta:** toque/clique em um frasco (origem), depois em outro (destino) (`selectTube`, `:136`). Cada frasco é um `<button class="sort-tube">` com `aria-pressed` e `aria-label` descrevendo as camadas do topo à base.
- Tocar de novo no mesmo frasco cancela a seleção. Tocar num frasco vazio como origem mostra aviso.
- `pourCount(board, from, to)` (`:44`): 0 se origem = destino, origem vazia, destino cheio ou topo diferente; senão transfere o bloco contíguo de mesma cor do topo, limitado ao espaço livre (`min(run, 4 - destino.length)`). Transferência de várias camadas de uma vez.
- Movimento inválido: feedback de texto em `#sort-feedback` + `HY.playLose()`; **não** chama `HY.score.wrong()` (exceção documentada no CLAUDE.md) e **não** conta como movimento. A seleção de origem é mantida (`return` sem limpar `selectedTube`).
- Movimento válido: guarda cópia em `history` (para Desfazer), incrementa `moves`.
- Fim: `isSolved(tubes)` (`:18`) — cada frasco vazio ou completo (4 camadas da mesma cor). Chama `finishPuzzle()`: `isLocked = true`, `HY.playWin()`, `HY.score.correct()`, modal de resultado "Poções organizadas!" com número de movimentos; no 5º, `HY.stars.trackComplete` e `⭐` (1-3).
- Beco sem saída: se nenhum `pourCount` for possível, mostra a mensagem "Sem movimentos disponíveis. Use Desfazer ou Reiniciar..." (`:158-160`).
- Controles: **Desfazer** (`undoMove`, `:165`, ilimitado) e **Reiniciar** (`restartPuzzle`, `:174`, volta a `initialTubes`).
- Contador de movimentos `#move-count`, mas **não** é usado para pontuação nem estrelas.

**Repetição:** nenhuma memória. Cada `loadPuzzle` gera tabuleiro novo aleatório; tabuleiros podem ser fáceis demais com poucos passos (o embaralhamento pode se anular).

## Conteúdo e dados

- `COLORS` (`:4-11`): 6 entradas `{name, hex, symbol}`: rosa `#f472b6` ●, azul `#38bdf8` ◆, amarela `#facc15` ★, verde `#4ade80` ▲, roxa `#c084fc` ♥, laranja `#fb923c` ✚. Os nomes aparecem apenas nos `aria-label`.
- Os tabuleiros são gerados em tempo de execução; não há banco de palavras ou números. Cada camada `.potion-layer` é um bloco de 25% da altura do frasco com a cor via `--potion` e o símbolo como texto.
- O `main.js` antigo (matriz `LEVELS` de pares `[a, b]`, aritmética) não é carregado; o comentário de `index.html:338` o registra como preservado.

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | Em `startLevel` (`:81`). |
| `HY.score.startChallenge()` | No fim de `loadPuzzle` (`:102`). |
| `HY.playWin()` + `HY.score.correct()` | Em `finishPuzzle` (`:186-187`), **uma vez por poção** (não por movimento). |
| `HY.playLose()` | Em movimento inválido (`:149`). |
| `HY.score.wrong()` | **Nunca** chamado (movimento inválido não é erro; exceção do CLAUDE.md). Consequência: `HY.stars` conta 0 erros sempre e a nota depende só do tempo. |
| `elapsed.js` | `stopTrail()` no 5º desafio (`:188`). `hide()` ao sair do jogo. Painel e botão voltar padrão. |
| `progress.js` | Carregado; barra de etapas automática (a cada `correct()` acende a próxima). |
| `stars.js` | `init`, `renderGrid`, `trackComplete` (somente na 5ª poção, `:189`), `getStars` em `updateGlobalStats`. |
| `HY.transition` | `HY.transition.next(loadPuzzle)` (`:202`), com modal fechado antes. Entrada/saída de trilha sem transição. |
| `.hy-back-btn` | Em `#screen-game` (`index.html:303`), com `aria-label="Voltar"`. Está dentro de `.hud`, sem spacer (a barra tem só esse botão). |
| `.hy-back-link` | Capa (`:281`) e mapa (`:293`, com `hy-back-spacer`). |
| `.hy-instruction` | Em `.sort-instructions` (`:308`). OK. |
| `visual-assets` | Scripts carregados, **sem uso de `data-hy-*`**; a arte é CSS/emoji (🧪, ✨), sem PNG HY. |
| `HY.rand`/`shuffle` | Não usado; o sorteio é próprio. |

## Visual

- Tema laboratório noturno: fundo `radial-gradient(#1e1b4b -> #0f172a)` (`index.html:37`), estrelas piscando (`@keyframes twinkle`, `#scenery`), frascos flutuando (`@keyframes float`). Variáveis próprias `--magic-purple #6d28d9`, `--magic-cyan #22d3ee`, `--magic-pink #db2777`, `--night`. **Não usa** a paleta `--hy-*`.
- Fonte: **Baloo 2** (não Luckiest Guy nem Nunito).
- Frascos: `.tube-glass` 66 x 180 px (52 x 144 em telas <= 480 px), bordas em lavanda (`#a5b4fc`), selecionado sobe 12 px com brilho ciano, completo com borda verde `#6ce67d`. Camadas coloridas com símbolo.
- Modal central com estrelas (`⭐⭐☆`) ou `🧪✨`.
- `prefers-reduced-motion` desliga `.sort-tube` transition e animações `.sparkle`/`.flask` (`color-sort.css:28-30`).

## Stack observada

- Vanilla JS global (sem IIFE; funções e variáveis no escopo global): `tubes`, `initialTubes`, `history`, `selectedTube`, `moves`, `currentTrack`, `challengeInTrack`, `isLocked`.
- DOM recriado a cada `renderBoard()` (`replaceChildren` + `createElement`); `onclick` inline no HTML para navegação e `button.onclick` no JS para frascos.
- CSS em três lugares: `<style>` inline (legado da interface original), `color-sort.css` (regras de Color Sort) e `visual-assets.css`.
- Testável: `color-sort.test.cjs` carrega `color-sort.js` em `vm` com `HY`/`document` falsos; `generatePuzzle`, `pourCount`, `isSolved` aceitam `random` injetável. Único jogo com verificação formal de solubilidade.
- Difere dos demais: estado de jogo com histórico (undo), sem aleatoriedade de pool, sem erros contabilizados.

## Componentes candidatos a reutilização

1. **`generatePuzzle` / `pourCount` / `isSolved`** (`color-sort.js:15-51`): lógica pura de "ordenar/separar" reusável em outros quebra-cabeças de classificação. Sugestão: módulo `utils/sort-puzzle.js` (`HY.sortPuzzle.generate(colors, steps)`), com o mesmo teste.
2. **Barra de ações Desfazer/Reiniciar + contador de movimentos** (`index.html:314-319`, `undoMove`, `restartPuzzle`): sugestão `HY.history.create(initialState)` e um componente `<hy-controls>`.
3. **Modal de resultado** (`#result-modal`, `finishPuzzle`): padrão repetido em vários jogos Vanilla. Sugestão: `HY.resultModal.show({title, stars, message, nextLabel, onNext})`.
4. **Seleção origem -> destino com `aria-pressed`** (`selectTube`): reusável em Organiza Tudo e Mercado Alien. Sugestão: `HY.pairSelect({onPair})`.
5. **Grid de trilhas com `emoji`/`label`** (já `HY.stars.renderGrid`): usado aqui sem teclado; ver Galáxia Geométrica para a melhoria de acessibilidade.
6. **Tema "laboratório"** (`#scenery`, estrelas piscantes): fundo reaproveitável em `styles/`.

## Divergências com a documentação existente

- **Ficha: "jogo ativo `color-sort.js`, `main.js` não carregado":** confirmado.
- **Documentação sobre `HY.score`:** o CLAUDE.md diz que Poções não registra transferências inválidas como erro em `HY.score`; confirmado (`score.wrong()` nunca é chamado). A documentação pedagógica pode sugerir erros por movimento inválido: o código só toca som e mensagem.
- **Estrelas só dependem do tempo:** como `_wrongs` fica em 0, 3★ ocorre com <= 8 s por poção (média da trilha) e 2★ com qualquer trilha (porque `_wrongs <= 1` sempre vale). Efetivamente, **o piso é 2★**: 1★ nunca é atribuída (`stars.js:_calc` devolve 2 quando `_wrongs <= 1`). Isso não aparece nas fichas.
- **Padrão de cálculo de erros:** o jogo não é chamado de "5 desafios por trilha" em lugar nenhum além do rótulo `Poção N/5` (confirmado: 5 por trilha).
- **Comentário no HTML** diz que a versão aritmética está "em main.js"; o `main.js` está intacto (263 linhas), mas é irrelevante para o jogo.

## Riscos e dívidas técnicas

- **Calibragem incompleta e piso de 2 estrelas** (acima): sem `wrong()`, a nota de erros nunca penaliza. Decisão pedagógica a rever (por exemplo, registrar tentativas inválidas só para `HY.stars` sem descontar pontos).
- **Tabuleiros triviais:** os primeiros passos aleatórios de 12 a 24 podem se desfazer e gerar quase já resolvido (2 cores, 12 passos). Não há verificação de dificuldade mínima nem de movimentos mínimos.
- **Beco sem saída:** mensagem e Desfazer/Reiniciar resolvem, mas o tabuleiro gerado é sempre solúvel desde o início, enquanto o jogador pode ficar preso e precisa reiniciar.
- **Código legado:** `main.js` (263 linhas) e boa parte do `<style>` inline e `.flask`/`.sparkle`/`op` pertencem ao jogo antigo; `#scenery` e `.level-grid` ainda são usados. Manter conforme regra.
- **Globais no escopo de página:** `tubes`, `moves`, `COLORS`, etc.; o teste usa `vm`; risco de colisão com `elapsed.js`/`stars.js` (nenhum observado).
- **Acessibilidade:** botões com `aria-label` e `role="status"` (bom); mas as seleções por cor dependem de símbolos de 21 px; foco gerenciado em `renderBoard(focusIndex)`; modal tem `role="dialog"` mas não prende foco.
- **Responsividade:** frascos quebram linha (`flex-wrap`); com 8 frascos a tela estreita usa 52 px por frasco (breakpoint 480 px).
- **Navegação:** sem botão "próxima trilha"; o aluno volta ao mapa. A fonte "Baloo 2" vem do Google Fonts (depende de rede).
- **Transição:** `HY.transition.next(loadPuzzle)` é chamada com `challengeInTrack` já incrementado; se o aluno clicar duas vezes em "PRÓXIMA POÇÃO" a proteção do utilitário ignora a segunda chamada (modal já fechado).
