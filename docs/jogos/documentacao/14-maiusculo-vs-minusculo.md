# Maiúsculo vs Minúsculo

## Identificação

- **Pasta:** `Maisculo vs Minusculo/` (URL pública, não renomear). Entrada: `index.html` (213 linhas). Título da aba: "ABC Pares Perfeitos - Maiúsculo vs Minúsculo".
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, `main.js` externo (277 linhas). **Grupo de risco React+Babel**: não alterar `<script type="text/babel" src="main.js">` (`index.html:210`) nem a ordem dos scripts.
- **Arquivos do jogo:** `index.html`, `main.js`. Sem CSS externo: ~190 linhas de `<style>` inline (`index.html:25-196`) com a "sala de aula".
- **Scripts carregados, em ordem** (`index.html:5-20`, `204-210`): `../styles/game-viewport.css` → `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `letters.js` → `../vendor/babel@7.26.10.min.js` → (fonte Quicksand do Google) → `<style>` → `../styles/visual-assets.css` → `visual-manifest.js` e `visual-assets.js` (defer) → no `<body>`: `../utils/shuffle.js` → `<script type="text/babel" src="main.js">`. Observação: `shuffle.js` vem no fim do `<body>`, depois do Babel, mas antes de `main.js`; a ordem funciona, porém foge do "util novo antes do babel" do CLAUDE.md.
- **Categoria:** Português (alfabetização: correspondência entre letra maiúscula e minúscula).
- **Chave de `HY.stars`:** `maisculo-minusculo` (`main.js:1`).

## Fluxo de telas

Estado `gameState` em `App` (`main.js:90`): `cover` → `trackSelect` → `playing` → `trackComplete`.

1. **Capa** (`:177-194`): fundo parede de sala (`.mvm-wall-bg`), cartazes laterais (`WallSides`), emblema `🔤` (substituído pela imagem `HY-Caderno.png` pelo `visual-assets.js`, que detecta a capa e aplica `hy-art-cover`/`hy-art-scene`; veja Visual), seletor de modo `A → a` / `a → A` (`setMode`, `:187-188`) e botão "Jogar!" que vai a `trackSelect`. Voltar: `<a class="hy-back-link" href="../index.html">`.
2. **Seleção de trilha** (`:196-205`): `HY.stars.renderGrid('hy-track-grid', {onPlay: startTrack, emoji: i => primeira letra da trilha, accentColor: '#d046d9'})` num `useEffect` (`:164-172`). Voltar: `.hy-back-link` que faz `setGameState('cover')`. O modo escolhido na capa permanece em `mode`; só se pode mudá-lo voltando à capa.
3. **Gameplay** (`:221-273`): `startTrack(i)` (`:128`) → `setGameState('playing')`, `HY.score.reset()`, `startLetter(trackIdx, 0, mode)`. Voltar: `.hy-back-btn` (`:230`) → `setGameState('trackSelect')`. Cenário: sala de aula com quadro-negro central e duas colunas de cartazes (3 + 3).
4. **Fim de trilha** `trackComplete` (`:207-219`): "Trilha N Concluída!", "5 letras dominadas!", botões "Trilhas" (`trackSelect`) e "Próxima! →" (`startTrack(currentTrack + 1)`, só se não for a 12ª).

Entre desafios: `handleAnswer` espera 1,5 s e executa `HY.transition.next(() => { setLetterInTrack(next); startLetter(...) })`. Na 5ª letra: `HY.stars.trackComplete(currentTrack)`, `HY.elapsed.stopTrail()` e `trackComplete`.

## Regras e progressão por trilha

Estrutura: `TRACKS` (`main.js:14-27`), 12 listas fixas de 5 índices do alfabeto (0 = A ... 25 = Z). **Não há sorteio de letras**: a ordem é a mesma em toda partida. Cada letra de uma trilha gera uma pergunta. O modo (`upperToLower` ou `lowerToUpper`) vale para todas as 12 trilhas e é escolhido antes de entrar.

| Trilha | Ano | Letras | Observação |
| --- | --- | --- | --- |
| 1 | 1º | A B C D E | introdução |
| 2 | 1º | F G H I J | |
| 3 | 1º | K L M N O | K é `dificil` |
| 4 | 1º | P Q R S T | Q é `dificil` |
| 5 | 2º | U V W X Y | |
| 6 | 2º | Z, A, E, I, O | Z + revisão das vogais |
| 7 | 2º | B D G J Q | "oclusivas" (e letras de formas parecidas: b/d/p/q) |
| 8 | 2º | C F L N S | "fricativas" |
| 9 | 3º | H K M P V | "mistas" |
| 10 | 3º | R T W X Y | "difíceis" |
| 11 | 3º | A C E K U | vogais + K e U |
| 12 | 3º | B G L Q V | revisão |

O número de opções é constante (3) e não há tempo. A única variação por trilha é o conjunto de letras e os cartazes da parede (`wallCardsForTrack`).

**Calibragem por ano:** os grupos de 4 trilhas não foram calibrados (o CLAUDE.md lista o jogo como pendente). As trilhas 1-5 percorrem o alfabeto em ordem, e as de 6 a 12 são revisões por tema; essa estrutura não corresponde ao esquema 1-4 / 5-8 / 9-12 (a 5ª trilha, do 2º ano, ainda introduz letras novas; só a 6ª em diante revisa). A dificuldade por letra (`dificuldade`: 4 `facil`, 2 `dificil`, restante `medio`) não é usada pelo jogo.

## Mecânica do desafio

- **Pergunta:** `currentLetterData = ALPHABET_DATA[TRACKS[currentTrack][letterInTrack]]`. No modo `upperToLower`, mostra a maiúscula (`question`) e pede "Qual é a minúscula?"; no outro, mostra a minúscula e pede "Qual é a maiúscula?" (`:222`, `:239`).
- **Opções** (`generateOptionsForLetter`, `:105-116`): a resposta correta + 2 distratores sorteados dos 3 de `distratoresLower`/`distratoresUpper` (`HY.shuffle(...).slice(0, 2)`), embaralhados com `HY.shuffle`. Total: 3 botões. Os distratores são letras de formato parecido (b/d/p/q, m/n/w, i/j/l/t).
- **Resposta:** clicar na opção (`onClick={() => handleAnswer(opt)}`) ou arrastar o botão para a letra do quadro (`onDragStart` grava `text/plain`; `onDragOver`/`onDrop` na `.mvm-question`). Somente HTML5 drag-and-drop, **sem arrasto por toque** (em celular só funciona o clique).
- **Verificação** (`handleAnswer`, `:136`): ignora se `isSuccess` ou se a opção já foi errada. Acerto: `HY.playWin()`, `HY.score.correct()`, `isSuccess`; a opção fica verde (`scale-110`), a letra da pergunta fica verde. Erro: `HY.playLose()`, `HY.score.wrong()`, a opção entra em `wrongAnswers` (fica vermelha, `disabled`). Sem limite de tentativas.
- **Cartazes:** `wallCardsForTrack` (`:55-61`) filtra `WALL_CARDS` (20 itens, figura + letra inicial) removendo os cartazes cuja letra pertence à trilha, para o cartaz não entregar a resposta. Retorna até 6, em ordem rotacionada por `trackIdx * 3`. Bug latente: a rotação usa `pool[(trackIdx*3 + k) % pool.length]`, então a ordem varia mas o conjunto é praticamente o mesmo.
- **Repetição:** letras só repetem entre trilhas (as de revisão). Dentro de uma trilha não há repetição.

## Conteúdo e dados

- `window.HYLetters` (`utils/letters.js`, 31 linhas): 26 itens `{maiusculo, minusculo, indice, dificuldade, eConsoante, distratoresUpper[3], distratoresLower[3]}`. `ALPHABET_DATA` os remapeia para `{u, l, d_u, d_l}` (`main.js:6-11`). Exemplo: A -> distratores maiúsculos `E, O, R`, minúsculos `e, o, c`.
- `TRACKS`: 12 x 5 = 60 itens (`main.js:14-27`).
- `WALL_CARDS`: 20 cartazes `{l, w, img}` (letra, palavra, PNG), p. ex. `{l: 'A', w: 'Abelha', img: 'HY-Abelha'}`; arquivos em `../assets/image/Assets/HY-*.png` (`:67`). `WALL_TILTS` define as inclinações (graus).
- Texto das instruções fixo no JSX.

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | Em `startTrack` (`:132`). OK. |
| `HY.score.startChallenge()` | No fim de `startLetter` (`:125`). OK. |
| `HY.playWin(); HY.score.correct();` | Em `handleAnswer`, antes de `setIsSuccess(true)` (`:140-142`). OK. |
| `HY.playLose(); HY.score.wrong();` | No ramo de erro (`:158-159`). OK. |
| `elapsed.js` | `HY.elapsed.stopTrail()` ao fim da trilha (`:153`). `useLayoutEffect` força `#hy-hud` visível só em `playing` (`:91-94`), redundante com `html.hy-playing`. |
| `progress.js` | Carregado; barra de etapas automática. |
| `stars.js` | `init`, `renderGrid`, `trackComplete`. A tela de fim não mostra as estrelas obtidas. |
| `HY.transition` | Sim, entre desafios. `startTrack(currentTrack+1)` ("Próxima!") não usa transição. `data-hy-fade` em `.mvm-board-inner` (`:236`) limita o fade ao conteúdo do quadro. |
| `.hy-back-btn` | Sim (`:230`), com `aria-label`. Posicionado antes de `.mvm-stage`. Sem `.hy-back-spacer` (não há linha `justify-between`). |
| `.hy-back-link` | Capa e seleção. |
| `.hy-instruction` | Sim, em "Qual é a minúscula?/maiúscula?" (`:239`). |
| `visual-assets` | Scripts carregados e **efetivos**: `visual-assets.js:coverRoot()` identifica `#root > :first-child` com `h1` e botão "Jogar!" e adiciona `hy-art-cover`/`hy-art-scene`, trocando `🔤` por `HY-Caderno.png` e pintando livros (`HY-Livro.png`) e teclado (`HY-Teclado.png`) nos cantos (`manifest`: hero `HY-Caderno.png`, objetos `books`, `keyboard`). O CSS local ajusta essa decoração em `.mvm-wall-bg.hy-art-scene::before` (`index.html:165-168`). O jogo não usa `data-hy-file`/`data-hy-object` manualmente. |
| `HY.shuffle` | `utils/shuffle.js`, carregado no `<body>`. `HY.rand` não usado. |

## Visual

- Tema **sala de aula** (`.mvm-*`, `index.html:34-196`): parede creme com listras e rodapé de madeira (`.mvm-wall-bg`), quadro-negro verde com moldura marrom e bandeja de giz (`.mvm-board`, `::before`/`::after`), cartazes brancos inclinados com fita adesiva (`.mvm-poster`, borda `#ffd27a`/verde/azul alternadas). Letra do quadro com `text-shadow` de giz. A tela de fim usa gradiente `#48076a` -> `#d046d9`.
- Paleta: mistura dos tokens da marca (`#48076a`, `#d046d9`, `#0a40b5` nas letras dos cartazes) com marrons da sala; opções brancas com borda lilás (`border-purple-200`), correto verde, erro vermelho translúcido. Os tokens não são acessados por `var(--hy-*)`; as cores estão fixas.
- Fontes: Quicksand (corpo, `index.html:21`), `font-game` Luckiest Guy nos títulos, letra do quadro e botões (`font-game` vem de `game-viewport.css`).
- Imagens: 20 PNG `HY-*` nos cartazes (animais e frutas), PNG da capa (via visual-assets). Emoji `🔤` e `🏆`.
- Tamanhos: `.mvm-question` `clamp(7rem, 24vh, 15rem)`, `.mvm-option` `clamp(92px, 10vw, 170px)`. Layout responsivo: abaixo de 900 px esconde as colunas de cartazes; abaixo de 1100 px esconde as laterais de capa/trilhas; com altura <= 640 px esconde o 3º cartaz.
- Animações: `transition-all`, `scale-110` no acerto, `hover:-translate-y-2` nas opções. Sem shake no erro.

## Stack observada

- React 18 com `useState`/`useEffect`/`useLayoutEffect`. Estado local em `App`: `gameState`, `mode`, `currentTrack`, `letterInTrack`, `options`, `wrongAnswers`, `isSuccess`, `isDragOver`. Componentes locais pequenos: `WallPoster`, `WallSides`.
- Tailwind via CDN (`https://cdn.tailwindcss.com`) mais CSS inline extenso para o cenário.
- Dados 100% de `utils/letters.js`, sem arrays de desafio no `main.js` (o `TRACKS` aponta índices).
- Difere de outros jogos React por: tema próprio de sala de aula, escolha de modo na capa, ausência de `HY.rand`, arrastar só por mouse, e por colocar `shuffle.js` no `<body>`.

## Componentes candidatos a reutilização

1. **Cartazes de parede (`WallPoster`, `WallSides`, `wallCardsForTrack`)**: podem servir a Fábrica de Acentos/Digitado. Sugestão: `HYScene.WallPoster({card, tilt})` e `HYScene.wallCardsFor(exclude)` em `utils/`.
2. **Quadro-negro (`.mvm-board` + bandeja de giz)**: fundo de "lousa" reaproveitável; sugestão `styles/classroom.css` com `.hy-chalkboard`.
3. **Seletor de modo na capa** (`mode`): padrão repetido em Fábrica de Acentos; sugestão `<ModeToggle options value onChange/>`.
4. **Pergunta + 3 opções com clique/arrasto** (`:240-265`): duplica `HYChallenges.Match`; sugestão migrar para `HYChallenges.Match` com `touchDrag` (já oferece Pointer Events).
5. **Fluxo `cover/trackSelect/playing/trackComplete` e `handleAnswer` com `HY.transition`**: igual aos demais jogos React (ver Galáxia dos Opostos). Sugestão: `HYGame.useTrackFlow`.
6. **Gerador de alternativas** `generateOptionsForLetter`: sugestão `HY.rand.options(correct, distractors, n)`.

## Divergências com a documentação existente

- **Ficha: "O sorteio solicitado a partir do segundo desafio da trilha 6 ainda está pendente":** confirmado no código: a trilha 6 é `[25, 0, 4, 8, 14]` fixa; o código não sorteia nada. Fora esta pendência, nenhum item de sorteio existe.
- **Ficha: ordem de scripts (visual-manifest, visual-assets, depois shuffle):** no código o `shuffle.js` aparece no `<body>`, depois do Babel, e os `visual-*` ficam no `<head>` com `defer`.
- **Ficha: "A–Y nas cinco primeiras trilhas":** confirmado (índices 0 a 24).
- **Ficha: "Permite maiúscula → minúscula ou o inverso, por clique/arrastar":** confirmado; faltou registrar que o arrasto não funciona por toque e que o modo só muda na capa.
- **Ficha: "Arte HY-Livro.png e HY-Teclado.png":** confirmado via manifesto (aplicados pela biblioteca visual), mas o `main.js` não os referencia.
- **Pedagogia: 1º-2º ano:** o CLAUDE.md define 1º-3º ano (12 trilhas). A trilha 9-12 (3º ano) apenas revisa as mesmas letras, sem novo conteúdo; a pedagogia não distingue.

## Riscos e dívidas técnicas

- **Sem aleatoriedade entre partidas:** a ordem das letras é fixa; o aluno decora a sequência. O sorteio pendente está registrado nas fichas.
- **Calibragem incompleta:** todas as trilhas têm exatamente a mesma estrutura (3 opções, sem tempo); só a combinação de letras muda. Letras visualmente ambíguas (I maiúsculo e l minúsculo em fontes sem serifa; `b/d/p/q`) são usadas como distratores na mesma tela sem apoio (o modo `lowerToUpper` pergunta "l" com opções `I`, `J`, `T`).
- **Arrastar sem toque:** `draggable` e `onDragStart` (HTML5) não funcionam em celular; o clique funciona.
- **Acessibilidade:** botões das opções sem `aria-label` (leem a letra, aceitável); os cartazes são `aria-hidden`; o quadro depende de cor para acerto/erro (verde/vermelho), mas o botão errado também fica `disabled`.
- **Cartazes e dica:** `wallCardsForTrack` evita só letras da trilha atual; letras de distratores podem aparecer nos cartazes, e a mesma letra aparece em maiúscula e minúscula (`A a`), o que ensina a correspondência de outras letras durante o desafio; cartazes de 20 itens para 26 letras (letras sem cartaz: D, F, H, I, J, K, N, O, Q, S, W, X, Y, Z).
- **Tela de fim sem estrelas:** `HY.stars.trackComplete` retorna as estrelas, mas a interface ignora.
- **Tailwind CDN** e **Google Fonts** exigem rede; `style` inline de 190 linhas dificulta manutenção.
- **Código redundante:** `useLayoutEffect` que mexe em `#hy-hud` (já tratado por `elapsed.js`); `isDragOver` é estado definido e nunca usado visualmente.
- **Altura do cenário:** `.mvm-stage` usa `calc(100dvh - var(--hy-root-pad, 106px) - 34px)` e `overflow: hidden` no quadro; em alturas muito pequenas (< 520 px) a letra e as opções podem ser cortadas apesar do `clamp`.
- **Pastas:** nome da pasta "Maisculo vs Minusculo" (sem o "ú") é o URL público; não corrigir.
