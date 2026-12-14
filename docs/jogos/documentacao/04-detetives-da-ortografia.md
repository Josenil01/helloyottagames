# Detetives da Ortografia

## Identificação

- **Pasta:** `Detetives da Ortografia/` (URL pública, não renomear). Entrada `index.html` (60 linhas); lógica em `main.js` (305 linhas). Não há CSS próprio: só `<style>` inline com `spyFloat` e `.detective-bg` (`index.html:30-49`).
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, **grupo de risco**. Entrada `<script type="text/babel" src="main.js">` (`index.html:59`). Tailwind via CDN (`index.html:10`).
- **Categoria:** Português (ortografia).
- **Chave HY.stars:** `'detetives-ortografia'` (`main.js:1`).
- **Scripts em ordem:** `styles/game-viewport.css` → Tailwind CDN → `vendor/react@18.3.1`, `vendor/react-dom@18.3.1` → `utils/audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, **`ortografia.js`** (banco) → `vendor/babel@7.26.10` → (text/babel) `utils/challenges/ChallengeMatch.js`, `ChallengeConnect.js`, `ChallengeIntruder.js`, `ChallengeSentence.js` → `styles/visual-assets.css` → (defer) `utils/visual-manifest.js`, `visual-assets.js` → `main.js` (babel). **Não carrega** `words.js`, `challenges.js`, `shuffle.js`, `rand.js` (os desafios são fixos, não gerados).
- **Fonte:** Nunito citada em `index.html:32` mas sem `<link>` de fonte no HTML (depende de `game-viewport.css`/fallback do sistema).
- **Arquivos usados:** `main.js` + `utils/ortografia.js` (77 linhas, 60 desafios) + os 4 componentes de `utils/challenges/`.

## Fluxo de telas

Estado `gameState` (`main.js:9`): `cover` → `trackSelect` → `playing` → `trackComplete` → `trackSelect`.

- **Capa** (`:127-155`): botão "Iniciar Investigação!" -> `trackSelect`; voltar é `<a class="hy-back-link btn-back" href="../index.html">` (portal).
- **Seleção** (`:160-168`): "Escolha o Caso"; `useEffect` chama `HY.stars.renderGrid('hy-track-grid', { onPlay: startTrack, accentColor: '#eab308' })` (`:118-122`). Voltar (`hy-back-link`) = `cover`.
- **Gameplay** (`:230-301`): `startTrack(i)` (`:29-36`) define trilha, `currentPhaseIndex = i*5`, `HY.score.reset()` e `resetTurn()`. Voltar `.hy-back-btn` (`:235`) = `trackSelect`. O cabeçalho mostra também um contador `x{stars} 🔍` à direita (`:238-241`).
- **Fim de desafio:** `handleWin` (`:48-68`), 2500 ms depois, avança com `HY.transition.next(() => { setCurrentPhaseIndex(+1); resetTurn(); })`, ou no 5º chama `HY.stars.trackComplete`, `HY.elapsed.stopTrail()` e vai a `trackComplete`.
- **Resultado** (`:173-194`): "Caso N Resolvido!", `⭐ x{stars}` (sempre 5), botão "Próximo Caso" -> `trackSelect`.
- Estado `complete` (`:199-225`) **não é alcançado** e seu botão chama `startGame` que **não existe** (ReferenceError se algum dia renderizar). Recurso morto.

## Regras e progressão por trilha

60 desafios fixos em `window.HYOrtografia` (`utils/ortografia.js`), ordem fixa, 5 por trilha, sempre na sequência: **match, match, connect, intruder, sentence** (verificado em todas as 12 trilhas). Sem sorteio, sem embaralhamento, sem parâmetros de tempo.

| Trilha | Tema (comentário em `ortografia.js`) | Ano alvo | Calibrada? |
| --- | --- | --- | --- |
| 1 | X vs CH / S vs SS (l.5) | 1º | Não |
| 2 | G vs J / S vs SS (l.11) | 1º | Não |
| 3 | G vs J (l.17) | 1º | Não |
| 4 | X vs CH / Ç (l.23) | 1º | Não |
| 5 | X inicial (EXERCÍCIO, EXPLICAR) (l.29) | 2º | Não |
| 6 | G vs J entre vogais (l.35) | 2º | Não |
| 7 | Ç / ção (l.41) | 2º | Não |
| 8 | QU vs K vs C (l.47) | 2º | Não |
| 9 | Ç no meio de palavra (l.53) | 3º | Não |
| 10 | plurais e terminações (l.59) | 3º | Não |
| 11 | S vs Z / ST (l.65) | 3º | Não |
| 12 | revisão geral (l.71) | 3º | Não |

A coluna "Ano alvo" é a faixa da regra do CLAUDE.md; **o código não calibra nada por ano**: a dificuldade é só o conteúdo ortográfico, e não há ordem de dificuldade evidente (X/CH e G/J já aparecem no 1º ano; plural e "ST" só nas últimas). O número de opções é 3 em match e sentence e 4 no intruder; 3 pares no connect, em todas as trilhas.

## Mecânica do desafio

Cada tipo é renderizado pelos componentes compartilhados (`main.js:246-297`); o verificador é o mesmo do Caçadores de Coletivos.

- **match** (`HYChallenges.Match`, `layout="split"`, `tone="dark"`, `touchDrag`): mostra a palavra com lacuna (`CAI__A`), emoji grande e 3 letras/sequências (`X`, `CH`, `SS`). A criança **arrasta ou clica** a opção; `checkAnswer` compara `value === level.answer` (`main.js:70-82`). A opção correta preenche a lacuna visual: a zona de soltar mostra a **resposta isolada** (`X`), não a palavra completa.
- **connect** (`Connect`, `layout="compact"`): 3 palavras com lacuna à esquerda (ou palavras erradas, trilha 11) e 3 formas corretas à direita embaralhadas na ordem do arquivo (fixa, não aleatória). Clique ou linha arrastada (Pointer Events). Erro: `playLose`, `wrong`, sacode, descarta a seleção. Acerto de todos os pares chama `handleWin` (`:84-105`). Clicar na direita sem esquerda dá `alert("Detetive, escolha primeiro...")`.
- **intruder** (`Intruder`): 4 palavras, uma escrita **errada** (ou sem o som pedido); clique; erro deixa o botão vermelho/desabilitado.
- **sentence** (`Sentence`): frase com a palavra errada riscada (`boldText`) e 3 opções (incluindo a errada); arrastar ou clicar. Clique na lacuna sem resposta dispara `alert`.
- **Feedback:** erro `HY.playLose(); HY.score.wrong()`, opção desabilitada/cinza, `shake-anim` 400 ms; acerto `HY.playWin(); HY.score.correct()`, `isSuccess`, 2500 ms de pausa antes de avançar.
- **Anti-repetição:** erradas não repetem (`wrongAnswers`); o banco é fixo, então jogar a trilha de novo repete os mesmos desafios na mesma ordem, e **as opções também ficam na mesma ordem** (ver riscos).

## Conteúdo e dados

- `utils/ortografia.js`: array `HYOrtografia` com objetos `{id, type, ...campos, emoji, instruction}`. Match: `target` com `__`, `answer`, `options`; connect: `leftWords`, `rightWords`, `matches`; intruder: `words`, `answer`; sentence: `preText`, `boldText`, `postText`, `answer`, `options`.
- Exemplos: `CAI__A` -> `X` (`:6`); `['XÍCARA','ENXADA','XUVEIRO','CAIXA']` intruso `XUVEIRO` (`:9`); `Eu tomei um XÁ de camomila.` -> `CHÁ` (`:10`).
- A instrução é específica de cada desafio (texto longo e variado, ex.: "Atenção, detetive! Qual dessas palavras está escrita ERRADA (é a intrusa)?"), sempre exibida em maiúsculas por CSS.
- Verificação feita no código: em todos os 36 itens com `options`, a resposta está nas opções; em todos os intrusos a resposta está nas palavras; nenhum `connect` tem `rightWords` duplicado.

## Integração com os utilitários HY

- **score:** `reset` em `startTrack` (`:34`); `startChallenge` em `resetTurn` (`:45`); `playWin+correct` em `handleWin` (`:49-50`); `playLose+wrong` (`:76-77`, `:99-100`). Em conformidade com o CLAUDE.md.
- **elapsed:** `stopTrail` na conclusão (`:64`); `#hy-hud` também mostrado por `useLayoutEffect` (`:10-13`).
- **progress:** automático. **stars:** `init` (`:1`), `renderGrid` (`:120`), `trackComplete` (`:62`); `unlockedTracks` local (`:17`, `:63`) sem uso visível.
- **transition:** `HY.transition.next` com `setCurrentPhaseIndex` + `resetTurn` (`:57-60`): padrão.
- **`.hy-back-btn`** (`:235`) e **`.hy-back-link`** (capa e seleção). O cabeçalho usa `justify-end` com o contador à direita, sem `.hy-back-spacer` (não precisa: o botão não ocupa lugar na linha).
- **`.hy-instruction`: ausente** (`main.js:245` usa `uppercase` do Tailwind).
- **visual-assets:** carregado; o jogo usa emojis nas cartas, convertidos em PNG pela camada global (manifesto: herói `HY-LupaExploracao.png`, objetos `books`, `lamp`, símbolo de capa `🔍`).

## Visual

- **Tema:** detetive/mistério, escuro: fundo `.detective-bg` (gradiente slate-800 -> slate-900), cartões `slate-800/900`, destaque âmbar (`#f59e0b`), roxo-claro (`violet-200`) na instrução, botão da capa esmeralda.
- **Capa:** cartão central com 🔍 e título em Tailwind (`text-5xl`), decorações 🔦👣🔎🕵️‍♂️ com `float-anim` (keyframes `spyFloat`, `index.html:38-42`, opacidade 30%). A seleção usa `font-game` (Luckiest Guy) no título.
- **Resultado:** cartão branco com troféu 🏆 e caixa amarela.
- **Gameplay:** mesmos cartões escuros dos componentes compartilhados (Match com `tone="dark"`), emoji grande com quadro azul do componente.
- **Animações:** `pop-anim`, `shake-anim`, `line-anim`, `animate-pulse`, `spyFloat`.
- **Fontes:** Nunito (declarada); Luckiest Guy só se carregada por `game-viewport.css`.

## Stack observada

- Hooks `useState/useEffect/useLayoutEffect` em um `App` de ~295 linhas; estados de interação idênticos aos de Caçadores de Coletivos (cópia quase literal: `draggedOption`, `shakeWrong`, `wrongAnswers`, `selectedLeft`, `solvedPairs`).
- Tailwind CDN + classes utilitárias; JSX com `className`; sem CSS externo.
- Componentes compartilhados de `window.HYChallenges` (carregados como babel).
- Diferença: os desafios vêm de um **banco fixo** (`HYOrtografia`), não de `HY.challenges.buildLevels`; `LEVELS` é lido uma vez (`main.js:6`).

## Componentes candidatos a reutilização

- **`App` de trilha com 4 tipos de desafio** (`startTrack/resetTurn/handleWin/checkAnswer/handleConnectRight/drag handlers`): código idêntico em Caçadores de Coletivos, Fábrica de Rimas, Sinônimos, Opostos, VSA. Sugestão: `HYChallenges.TrackGame({levels, gameKey, theme, copy})` que encapsula estado, transição e render por `level.type`.
- **Telas de capa/seleção/resultado** com tema por cores: `HYScreens.Cover/TrackSelect/TrackDone({title, emoji, tagline, theme})`.
- **Cabeçalho com contador `x{stars} 🔍`:** `<GameHeader onBack score />`.
- **Banco de desafios tipado** (`{type, ...}`): documentar o formato como `HYChallenges.schema` e validar na carga (checagem de `answer in options`).
- **Embaralhador de opções para bancos fixos:** `HYChallenges.shuffleOptions(level)` aplicado quando o banco já traz as opções.

## Divergências com a documentação existente

- A ficha diz "12 trilhas × 5 desafios; escolhas, associação, intruso e frase": confirmado, na ordem match, match, connect, intruder, sentence (todas as trilhas).
- A ficha de pedagogia fala em "quatro modalidades reaparecem ao longo das trilhas": **na verdade as quatro modalidades aparecem em todas as trilhas, na mesma ordem fixa**.
- A pedagogia lista "terminações" na trilha 10: o código usa AMOROSO/-OS e plural de BELO/GELO/POLO, com um item sobre inicial "VENDO" (V/B/F): é mais "plural e letras iniciais" do que terminações.
- A ficha afirma "faixa 2º-5º ano" de entrada: o conteúdo (X/CH, G/J) é tratado desde a trilha 1 (1º ano pela calibragem do projeto), sem adequação por ano; **nenhuma trilha calibrada**.
- Não consta na documentação que **o gabarito está quase sempre na 1ª posição** das opções (ver riscos).

## Riscos e dívidas técnicas

- **Opções não embaralhadas:** a resposta é a 1ª opção em 32 dos 36 itens com alternativas (match e sentence) e o intruso fica na 4ª posição em 9 dos 12 intrusos (3 na 3ª). Os componentes `Match`, `Sentence` e `Intruder` renderizam a ordem recebida, e `ortografia.js` não embaralha. A criança pode aprender o padrão "o primeiro é o certo" sem ler (compromete o dado pedagógico). Solução: embaralhar em `main.js` (cópia por nível) ou em `ortografia.js`.
- **Banco fixo e estático:** 60 itens, sem variação entre partidas.
- **`alert()`** em Connect/Sentence (`main.js:86`, `ChallengeSentence.js:64`).
- **Estado `complete` morto** com `startGame` inexistente (`main.js:217`).
- **Instrução fora do padrão:** sem `.hy-instruction` (`main.js:245`) e com `text-violet-200`; estilo diverge do restante.
- **Conteúdo a revisar:** distratores com grafias criadas (`BELOZ`, `GELOSSE`, `EZERCCIO`) são plausíveis, mas alguns itens têm mais de uma resposta possível ("CORAGOSO" como `boldText` e também alternativa; `KÊJO` etc.), e no `sentence` a `boldText` errada também aparece nas opções (a criança vê o erro duas vezes). O match `HI__ÓRIA`/`ST` e `LÁ__IS`/`P` pedem sequências que a lacuna de 2 traços não deixa evidentes.
- **Nenhum feedback explicativo** quando acerta (a regra ortográfica não é dita).
- **Tailwind CDN** como dependência externa; sem `<link>` de fonte Nunito.
- **Tela de cabeçalho** (`main.js:234`) com barra escura e `p-6` ocupando a faixa do topo; o contador `x{stars}` repete a barra de etapas.
- Controle de contagem `stars` local mostra sempre 5 no resultado (não é o `HY.stars`).
