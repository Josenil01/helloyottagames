# Caçadores de Coletivos

## Identificação

- **Pasta:** `Caçadores de Coletivos/` (URL pública; não renomear). Entrada: `index.html` (56 linhas); lógica em `main.js` (304 linhas). Não há CSS próprio além de um `<style>` inline (`index.html:32-44`).
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, **grupo de risco**. Ponto de entrada `<script type="text/babel" src="main.js">` (`index.html:54`). Tailwind via CDN (`index.html:11`, exceção à regra "sem CDN" para React; só o Tailwind é CDN).
- **Categoria:** Português (coletivos).
- **Chave HY.stars:** `'cacadores-coletivos'` (`main.js:1`).
- **Scripts carregados, em ordem** (`index.html`): `https://cdn.tailwindcss.com` → `vendor/react@18.3.1…` → `vendor/react-dom@18.3.1…` → `utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `words.js` → `challenges.js` → `vendor/babel@7.26.10` → (todos `type="text/babel"`) `utils/challenges/ChallengeMatch.js`, `ChallengeConnect.js`, `ChallengeIntruder.js`, `ChallengeSentence.js` → (`defer`) `utils/visual-manifest.js`, `utils/visual-assets.js` → `main.js` (babel, no fim do `<body>`). CSS: `styles/game-viewport.css` e `styles/visual-assets.css`. Fontes Google (Luckiest Guy, Nunito).
- **Arquivos efetivamente usados:** `main.js` + `utils/challenges.js` (gerador) + 4 componentes de `utils/challenges/` + `utils/words.js` (banco, 1946 linhas). Nada legado carregado.

## Fluxo de telas

Estado único `gameState` (`main.js:16`): `cover` → `trackSelect` → `playing` → `trackComplete` → `trackSelect`.

- **Capa** (`main.js:140-166`): botão "Iniciar Expedição!" faz `setGameState('trackSelect')`. Voltar = `<a href="../index.html" class="hy-back-link btn-back">` (leva ao portal).
- **Seleção de trilha** (`main.js:171-179`): `useEffect` chama `HY.stars.renderGrid('hy-track-grid', { onPlay: startTrack, accentColor: '#ffa800' })` (`main.js:131-135`). Voltar (`hy-back-link`) = `setGameState('cover')`.
- **Gameplay** (`main.js:236-300`): `startTrack(i)` (`main.js:38-45`) define a trilha, `currentPhaseIndex = i*5`, zera estrelas locais, `HY.score.reset()`, `resetTurn()`. Voltar (`.hy-back-btn`, `main.js:241`) = `setGameState('trackSelect')` (abandona a trilha sem salvar).
- **Fim de desafio** (`handleWin`, `main.js:58-78`): marca sucesso, após 2500 ms avança com `HY.transition.next(...)` ou, no 5º desafio, chama `HY.stars.trackComplete`, `HY.elapsed.stopTrail()` e vai a `trackComplete`.
- **Resultado `trackComplete`** (`main.js:184-205`): "Expedição N Completa!", pílula `⭐ x{stars}` (sempre 5 numa trilha completa; é contador local, não as estrelas 1-3 de `HY.stars`). Botão leva a `trackSelect`.
- Estado `complete` (`main.js:210-231`) existe, mas **nenhum código chama `setGameState('complete')`**: tela morta.

## Regras e progressão por trilha

12 trilhas x 5 desafios = 60 níveis gerados uma única vez no carregamento da página (`main.js:6-11`, `HY.challenges.buildLevels('coletivo', HYWords, 12)`). A trilha `t` usa os níveis `t*5 … t*5+4`.

Não há parâmetros por trilha: todas as trilhas têm a mesma receita, e o conteúdo vem de um embaralhamento do banco (sem ordem de dificuldade; `challenges.js:243`).

| Desafio | Tipo (componente) | Conteúdo |
| --- | --- | --- |
| 1 | `match` (`Match`, layout `split`) | palavra-alvo (individuo) -> escolher o coletivo entre 3 opções |
| 2 | `match` | idem, outra palavra |
| 3 | `connect` (`Connect`, layout `compact`) | ligar 3 animais/itens ao coletivo (2 pares se só houver 2 valores distintos) |
| 4 | `intruder` (`Intruder`) | 4 palavras; alterna por trilha: trilhas pares (índice 0,2,…) "Qual NÃO é um coletivo?", ímpares "Qual É um coletivo?" (`challenges.js:282`) |
| 5 | `sentence` (`Sentence`) | frase com trecho riscado a substituir pelo coletivo, 3 opções (fallback: `match`) |

| Trilha | Ano | Calibrada? |
| --- | --- | --- |
| 1-4 | 1º | Não |
| 5-8 | 2º | Não |
| 9-12 | 3º | Não |

Nenhuma trilha foi calibrada por ano; a dificuldade não cresce (o campo `dificuldade` do banco não é usado). Há apenas variação de modo do intruso por paridade da trilha.

## Mecânica do desafio

- **Geração** (`utils/challenges.js`): `buildLevels` embaralha as palavras com `coletivo` (34 no banco), e por trilha pega `w1..w5` em sequência (`idx += 5`; reembaralha quando `idx+3 > pool.length`, `challenges.js:257-260`). `gerarMatch` (`:83`): resposta = coletivo da palavra + 2 distratores sorteados de coletivos de outras palavras com valor diferente da resposta. `gerarConnect` (`:99`), `gerarIntruderRelacional` (`:172`), `gerarSentence` (`:211`). Se algum dos 5 desafios falha, a trilha vira 3 matches + 2 cópias do 3º (`challenges.js:307-309`).
- **Match / Sentence** (resposta única): clique na opção **ou** arrastar até a zona de soltar (HTML5 DnD com `onDragStart/onDrop` de `main.js:120-129` mais `touchDrag` = Pointer Events em `usePointerDrag`). Verificação em `checkAnswer` (`main.js:81-93`): `value === level.answer`. Erro: `HY.playLose(); HY.score.wrong()`, opção vira cinza/desabilitada (`wrongAnswers`), anima `shake-anim` por 400 ms. Acerto: `handleWin`, opções somem, zona fica verde com a resposta.
- **Intruder**: clique em uma das 4 palavras, mesma verificação; erro deixa o botão vermelho e desabilitado.
- **Connect** (`handleConnectRight`, `main.js:96-117`): seleciona esquerda (clique, ou arrasta uma linha com Pointer Events), depois direita. Acerto adiciona a `solvedPairs` (linha SVG desenhada); ao fechar todos os pares chama `handleWin`. Erro: `playLose/score.wrong`, sacode a direita, **deseleciona** a esquerda. Clicar na direita sem esquerda dispara `alert(...)` (`main.js:98`).
- **Sentence**: clicar na lacuna sem resposta dispara `alert(...)` (`ChallengeSentence.js:64`).
- **Anti-repetição:** opção errada não pode ser clicada de novo; resposta durante o sucesso é ignorada (`isSuccess` em `checkAnswer`; durante os 2500 ms de espera o `Match` desabilita os botões, mas **Connect não tem trava em `isSuccess`**). Não há anti-repetição entre trilhas: o banco tem 34 itens para 60 níveis, então palavras reaparecem. `LEVELS` é fixo até recarregar a página: jogar a mesma trilha duas vezes repete os mesmos desafios.

## Conteúdo e dados

- **Banco:** `utils/words.js` (`window.HYWords`, 226 registros). Têm `coletivo` 34 palavras (26 coletivos distintos): ex. GATO→GATARIA, PATO→NINHADA, LEÃO→ALCATEIA, PEIXE→CARDUME, ABELHA→ENXAME, BOI→BOIADA, ESTRELA→CONSTELAÇÃO, LIVRO→BIBLIOTECA. Cada registro traz `emoji`, `dificuldade` (facil/medio/dificil, ignorada), `frases`.
- **Frases:** só 4 palavras têm frase válida para coletivo (LOBO→ALCATEIA, PEIXE→CARDUME, ABELHA→ENXAME, FLOR→RAMALHETE), então o desafio 5 cicla essas 4 frases por todas as 12 trilhas (`challenges.js:249, 294-297`).
- **Textos de instrução** em `challenges.js:67-73` (`INSTRUCTIONS.coletivo`).
- **Intruso:** "negativo" = 3 coletivos + 1 palavra comum; "positivo" = 3 palavras + 1 coletivo; descarta combinações em que as "não coletivas" também são coletivo de alguém e repete até 20 vezes (`challenges.js:177-207`). O emoji do intruso é neutro `🔍`.

## Integração com os utilitários HY

- **score:** `reset` em `startTrack` (`main.js:43`); `startChallenge` em `resetTurn` (`:54`); `playWin+correct` em `handleWin` (`:59-60`); `playLose+wrong` em `checkAnswer` (`:87-88`) e `handleConnectRight` (`:111-112`). Conforme o CLAUDE.md. A ordem em `startTrack` chama `reset` antes de `resetTurn`, correto.
- **elapsed:** `stopTrail()` na conclusão (`:74`); HUD `#hy-hud` também é mostrado/escondido manualmente por `useLayoutEffect` (`:17-20`) além da regra `html.hy-playing`.
- **progress:** automático. **stars:** `init` (`:1`), `trackComplete` (`:72`), `renderGrid` (`:133`); `unlockedTracks` local (`:24`, `:73`) não é usado para nada visível.
- **transition:** `HY.transition.next` com `setCurrentPhaseIndex + resetTurn` (`:67-70`), padrão do CLAUDE.md.
- **`.hy-back-btn`** no gameplay (`:241`), **`.hy-back-link`** na capa e seleção. Falta `.hy-back-spacer` (o cabeçalho é uma barra escura vazia, ver riscos).
- **`.hy-instruction`: ausente.** A instrução (`main.js:245`) usa `uppercase` do Tailwind, não a classe padrão.
- **visual-assets:** carregados (`index.html:47-49`); sem atributos `data-hy-file`/`data-hy-object` no jogo; a troca emoji→PNG é feita pela camada global `visual-assets.js`.
- **`window.HYWords` sem `rand.js`:** o jogo não usa `HY.rand` nem `HY.shuffle` (usa o `_shuffle` interno de `challenges.js`).

## Visual

- **Tema:** safári/aventura. Capa/seleção/resultado usam `hy-stage hy-full hy-theme-safari` (`game-viewport.css:321-348`, roxo/laranja) com `hy-deco` de emojis (🗺️🦁🦒🧭🚙⭐🎖️), `hy-hero` (🔦), `hy-title`, `hy-tagline`, `hy-cta`, `hy-badge`, `hy-heading`, `hy-pill-btn`, `hy-stars-pill`. O gameplay usa `.safari-bg` (gradiente âmbar #fef3c7→#fde68a, `index.html:40-43`) com cartões escuros (slate-800).
- **Imagens:** os emojis dos desafios viram PNG HY-* via `visual-assets.js` (capa `HY-LupaExploracao.png`, leão/girafa/árvore mapeados na ficha); o quadro da figura é azul (sky-200). Cores de feedback: âmbar (opção), verde (acerto), vermelho (erro), cinza (opção errada).
- **Fontes:** Nunito no corpo (`index.html:34`); Luckiest Guy carregada, mas o jogo usa as classes de `game-viewport.css`.
- **Animações:** `pop-anim`, `shake-anim`, `line-anim`, `animate-pulse`.

## Stack observada

- Hooks `useState/useEffect` (mais `React.useLayoutEffect`) em um único componente `App` de 290 linhas; muitos `useState` de interação (`draggedOption`, `shakeWrong`, `wrongAnswers`, `selectedLeft`, `solvedPairs`).
- Tailwind CDN por classes utilitárias (inclusive valores arbitrários `clamp(...)` nos componentes compartilhados) + classes `hy-*` do CSS compartilhado.
- Componentes compartilhados em `window.HYChallenges` carregados como `text/babel` externos (padrão que os outros jogos de palavras também usam); gerador `window.HY.challenges` em JS puro.
- Difere dos jogos Vanilla: o DOM é todo React; nenhuma manipulação de DOM por id além do `#hy-track-grid` e `#hy-hud`.

## Componentes candidatos a reutilização

- **Grade de trilhas/`trackSelect` + `trackComplete` + capa temática safári:** repetem o mesmo esqueleto em todos os jogos React. Sugestão: `HYScreens.Cover/TrackSelect/TrackDone({title, emoji, theme, onStart, onBack})`.
- **Fluxo de rodada (`startTrack/resetTurn/handleWin/transition` com 2500 ms):** estado, pontuação e transição são idênticos aos de outros jogos baseados em `utils/challenges`. Sugestão: hook `HYChallenges.useTrackRun(levels, {trackSize:5, gameKey})` retornando `level, isSuccess, wrongAnswers, shakeWrong, checkAnswer, connect, restart`.
- **`usePointerDrag` + drop zone** (`ChallengeMatch.js:7-57`): já compartilhado; falta documentar na interface.
- **`handleDragStart/handleDragOver/handleDrop`** (`main.js:120-129`): copiados em cada jogo; podem ser absorvidos pelo hook acima.
- **Cabeçalho com `.hy-back-btn`:** padronizar em um componente `<GameHeader onBack>`.

## Divergências com a documentação existente

- A ficha diz "normalmente dois match, uma associação, um intruso e uma frase": confirmado (`challenges.js:301`). A pendência "múltipla escolha, múltipla escolha, associação, associação, frase" **continua não implementada**.
- A ficha diz que o intruso se baseia na ausência do atributo; **para coletivo isso não vale**: o jogo usa `gerarIntruderRelacional` com modos "NÃO é" / "É um coletivo" alternados por trilha (`challenges.js:172, 280-283`). A ficha de pedagogia ("intruso pela ausência do atributo no banco") está desatualizada para este jogo; o limite sobre "revisar a presença de coletivos" foi tratado por `_ehValorDoAtributo`.
- A ficha cita `LupaExploracao`/leão/girafa/árvore como arte: o código do jogo não referencia nenhum PNG diretamente (é a camada global que resolve emojis).
- "Não escala lexical crescente": confirmado, não há ordenação por `dificuldade`.

## Riscos e dívidas técnicas

- **Duplicatas nas opções:** `_distractors` (`challenges.js:36-46`) não remove valores repetidos (ex.: BANDO vale para 4 palavras, CACHO para 2, MANADA para 2, MATILHA para 2, NUVEM para 2). Um `match` pode ter duas opções com o mesmo texto; `wrongAnswers.includes` marca ambas como erradas e a opção duplicada correta pode coincidir com o texto da resposta de outra forma, e as chaves `key={i}` são por índice.
- **Cabeçalho morto:** `main.js:240` tem a classe `flexjustify-between` (typo: falta espaço/hífen) e `h-[60px]` com `p-6` e fundo escuro sem conteúdo (o botão fica fixo pelo CSS). Ocupa espaço da área segura.
- **`.hy-instruction` ausente** (instrução usa `text-black-200`, classe Tailwind inexistente).
- **Conteúdo pouco variado:** 34 palavras e 4 frases para 60 desafios; banco de coletivos inclui equivalências arbitrárias (MATILHA para CACHORRO e TIGRE, BANDO para baleia/pássaro).
- **`alert()`** em `Connect` (`main.js:98`) e `Sentence` (`ChallengeSentence.js:64`) bloqueia a interface.
- **Connect não bloqueia cliques após a vitória** (os 2500 ms) e os `y` das linhas assumem exatamente 3 pares (`ChallengeConnect.js:133-134`).
- **Tela `complete` e `unlockedTracks`** sem uso; `stars` local mostra sempre `x5`.
- **Tailwind CDN** é dependência externa (viola a regra "sem CDN" em espírito; sem rede o jogo perde o layout).
- **LEVELS** gerados uma vez por carregamento (sem `try/catch`): se `HY.challenges` falhar, `LEVELS = []` e `level.type` quebra a tela (tela branca).
