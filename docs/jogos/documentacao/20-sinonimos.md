# Sinônimos (título na página: "Exploradores de Sinônimos")

## Identificação
- **Pasta:** `Sinonimos/`; entrada `index.html` (59 linhas); lógica em `main.js` (389 linhas), carregado como `<script type="text/babel" src="main.js">` (`index.html:58`). Componentes compartilhados em `utils/challenges/` (`ChallengeMatch.js` 232, `ChallengeConnect.js` 173, `ChallengeIntruder.js` 39, `ChallengeSentence.js` 69 linhas) e gerador em `utils/challenges.js` (351 linhas); banco em `utils/words.js` (1946 linhas, 226 palavras).
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, `main.js` externo. **Grupo de risco** (não alterar o ponto de entrada nem a ordem dos scripts).
- **Scripts em ordem** (`index.html`): `../styles/game-viewport.css` (`:6`) → Tailwind CDN (`:10`) → `react` e `react-dom` de `../vendor/` (`:13-14`) → `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `words.js`, `challenges.js` (`:18-24`) → `../vendor/babel@7.26.10.min.js` (`:25`) → quatro `<script type="text/babel" src="../utils/challenges/Challenge{Match,Connect,Intruder,Sentence}.js">` (`:26-29`) → `<style>` (`:31-48`) → `visual-assets.css`, `visual-manifest.js`/`visual-assets.js` (`defer`, `:51-53`) → `main.js` (`:58`). Os componentes de `utils/challenges/` são JSX transpilados pelo Babel, por isso ficam **depois** do Babel.
- **Categoria:** Português (relações de significado).
- **Chave de HY.stars:** `'sinonimos'` (`main.js:1`).

## Fluxo de telas
`gameState` (`useState('cover')`, `main.js:90`): `cover` → `trackSelect` → `playing` → `trackComplete` → `trackSelect`. Existe também o estado `complete` (`:285-311`), nunca definido por nenhum `setGameState`.
1. **Capa** (`:215-241`): `.hy-back-link` → `../index.html`; "Iniciar Aventura!" → `trackSelect`.
2. **Seleção** (`:246-254`): `.hy-back-link` → `cover`; `useEffect` chama `HY.stars.renderGrid('hy-track-grid', {onPlay: startTrack, accentColor:'#10b981'})` (`:206-210`).
3. **Gameplay** (`:316-385`, retorno padrão): `startTrack(i)` (`:112-119`) define `currentPhaseIndex = i*5`, zera estrelas locais, `HY.score.reset()` e `resetTurn()`. `.hy-back-btn` (`:321`) → `trackSelect`.
4. **Trilha completa** (`:259-280`): "🏆 Trilha N Completa!", `⭐ x{stars}` (acertos, até 5), botão "Escolher Próxima Trilha" → `trackSelect`.
`useLayoutEffect` liga `#hy-hud` apenas em `playing` (`:91-94`). Montagem com `ReactDOM.createRoot` (`:388`).

## Regras e progressão por trilha
`LEVELS` é gerado **uma vez no carregamento**: `HY.challenges.buildLevels('sinonimos', window.HYWords, 12)` (`main.js:6-11`) → até 60 desafios (5 por trilha). Em `buildLevels` (`utils/challenges.js:242-325`), cada trilha usa o mesmo molde:

| Posição | Tipo | Detalhe |
|---|---|---|
| 1 | `match` | palavra-alvo + 3 opções (1 certa + 2 distratores) |
| 2 | `match` | idem |
| 3 | `connect` | até 3 pares com valores distintos |
| 4 | `intruder` | 3 palavras com sinônimo + 1 sem; clicar na intrusa |
| 5 | `sentence` | frase com palavra destacada; arrastar/clicar o sinônimo; fallback para `match` |

- As 12 trilhas têm **exatamente a mesma estrutura**; o que muda é só o sorteio de palavras, sem critério por trilha (nem `dificuldade`, nem tamanho, nem ano). `pool` é embaralhado uma vez e consumido de 5 em 5; com 52 palavras elegíveis em `HYWords`, o pool se esgota por volta da trilha 10 e é re-embaralhado (palavras podem se repetir entre trilhas).
- **Calibragem por ano:** nenhuma; não há ordem de dificuldade 1º/2º/3º ano. O CLAUDE.md lista Sinônimos como pendente.
- Sem tempo e sem vidas; sem limite de tentativas (erros marcam a opção como inválida).

## Mecânica do desafio
- **Geração** (`utils/challenges.js`): `gerarMatch` (alvo + `answer = primeiro sinônimo` + 2 distratores com sinônimo diferente), `gerarConnect` (3 palavras distintas; direita embaralhada), `gerarIntruder` (3 + 1 palavra do banco que **não tem** sinônimos; o emoji mostrado é o da intrusa), `gerarSentence` (primeira frase cuja `resposta` está na lista de sinônimos; 2 distratores). Sorteio por `_shuffle` (Fisher-Yates local; não usa `HY.rand`).
- **Match / Sentence** (`checkAnswer`, `main.js:155-167`): clicar na opção ou arrastar para a zona (HTML5 DnD com `handleDragStart/Over/Drop`, mais `touchDrag` via Pointer Events em `HYChallenges.usePointerDrag`, `ChallengeMatch.js:1-65`). Verifica `value === level.answer`.
  - Acerto → `handleWin()`: `HY.playWin()`, `HY.score.correct()`, `setIsSuccess(true)`, `stars+1`; após 2500 ms, próximo desafio via `HY.transition.next(() => { setCurrentPhaseIndex(+1); resetTurn(); })` ou, no 5º, `HY.stars.trackComplete`, `HY.elapsed.stopTrail()`, `trackComplete`.
  - Erro → `HY.playLose()`, `HY.score.wrong()`, a opção entra em `wrongAnswers` (fica vermelha e desabilitada) e balança 400 ms (`shakeWrong`). Não pode repetir a mesma opção errada.
- **Intruder:** clicar em uma das 4 palavras (`ChallengeIntruder.js:3-39`); mesma verificação `checkAnswer`.
- **Connect** (`handleConnectRight`, `:170-192`): selecionar uma palavra à esquerda (ou, com `touchDrag`, arrastar a linha até a direita) e depois uma à direita. Se não há esquerda selecionada, mostra `alert("Escolha primeiro uma palavra da coluna da esquerda!")`. Acerto marca o par em `solvedPairs`; ao completar todos, `handleWin()`. Erro: só balança a palavra direita e limpa a seleção, **sem `HY.playLose()` nem `HY.score.wrong()`**.
- **Repetição:** não há guarda explícita contra palavras iguais em desafios diferentes; `buildLevels` evita repetição só dentro da trilha enquanto há palavras no pool.
- **Instrução:** `level.instruction` vem do texto fixo de `INSTRUCTIONS.sinonimos` em `utils/challenges.js:49-54`.

## Conteúdo e dados
- Banco: `utils/words.js` (`window.HYWords`, 226 registros). Para este jogo importam o atributo `sinonimos` (array) e `frases`: **52** palavras têm `sinonimos`, **24** delas têm `frases`; 174 registros sem `sinonimos` servem de "intrusos".
- Exemplos: `GATO → FELINO/BICHANO`; `FELIZ → CONTENTE/ALEGRE/ANIMADO`. Frase: `{pre:'O menino ficou muito ', destaque:'TRISTE', pos:' com a notícia.', resposta:'ABATIDO'}`.
- Há um array `_oldLevels` (60 desafios manuais) preservado como código morto (`main.js:13-86`), não usado.
- Dados com defeitos (ver riscos): `PEQUENO: [..., 'TINY']`, `CORRER: ['APRESSAR-SE','CORRER']` e `PULAR: ['SALTAR','PULAR']` (sinônimo igual à palavra).

## Integração com os utilitários HY
- `HY.stars.init('sinonimos')` (`:1`), `renderGrid` (`:208`), `trackComplete(currentTrack)` (`:146`).
- `HY.score.reset()` em `startTrack` (`:117`); `startChallenge()` em `resetTurn` (`:128`); `correct()` em `handleWin`, `wrong()` em `checkAnswer`. Connect erra sem `wrong()` (exceção não documentada no CLAUDE.md).
- `HY.elapsed.stopTrail()` (`:148`); `HY.transition.next` (`:141`) com destravamento (`resetTurn`) dentro do `fn`: segue o padrão.
- `.hy-back-btn` com `aria-label` (`:321`); `.hy-back-link` na capa e na seleção (`:218`, `:249`). **Sem `.hy-instruction`:** a instrução (`:329`) usa `uppercase` do Tailwind, não a classe do padrão. **Sem `.hy-back-spacer`** (cabeçalho `justify-end`).
- O cabeçalho do gameplay mostra `x{stars} ⭐` próprio (`:322-325`), em paralelo ao badge `⭐ N` de `HY.score`/painel `#hy-hud`: duas contagens diferentes (acertos vs pontos).
- `visual-assets.js` carregado, sem `data-hy-file`/`data-hy-object`; a ficha cita `HY-Bussola.png`, `HY-PapagaioPirata.png`, `HY-Tree.png`, `HY-Livro.png`, mas o código usa emojis (🧭 🌿 🦜 🐒 🏆).
- Usa `utils/challenges/` (Match, Connect, Intruder, Sentence); o CLAUDE.md lista Sinônimos como consumidor.

## Visual
- Tema selva: `.jungle-bg` gradiente verde (`#bbf7d0 → #4ade80`, `index.html:44-47`), folhas e animais emoji flutuando (`.leaf-anim`, `leafFloat`, `:38-42`); cartões brancos com borda esmeralda `border-8 border-emerald-600`.
- Fonte `Nunito` declarada no `body`, mas sem `<link>` de fonte neste HTML (depende de `game-viewport.css`); títulos usam `.font-game`.
- Imagens: emojis (🧭, 🌿, 🦜, 🐒, 🏆, ⭐ e o `level.emoji` do desafio). Sem PNG HY nem SVG.
- Animações: `leafFloat`, `pop-anim` e `shake-anim` de `game-viewport.css`.

## Stack observada
- React com `useState` (`gameState`, `currentPhaseIndex`, `stars`, `currentTrack`, `unlockedTracks`, `draggedOption`, `isSuccess`, `shakeWrong`, `wrongAnswers`, `selectedLeft`, `solvedPairs`; `:90-108`). O desbloqueio local (`unlockedTracks`) é mantido mas não usado na grade (que lê `HY.stars`).
- Tailwind via CDN + `<style>` mínimo; sem arquivo .css.
- Lógica de desafio **delegada** a componentes globais `window.HYChallenges.*` (padrão compartilhado com Detetives, VSA, Coletivos, Rimas e Opostos); `main.js` só orquestra estado.
- Diferença: único dos jogos React cujo conteúdo é inteiramente gerado em runtime a partir de `HYWords` + `HY.challenges`.

## Componentes candidatos a reutilização
- **`HYChallenges.*`** já reutilizados; falta também extrair o **orquestrador** `App` (estado, `checkAnswer`, `handleWin`, `handleConnectRight`, `resetTurn`): é praticamente idêntico em Rimas/Opostos/Coletivos/Detetives. Sugestão: `<ChallengeRunner attribute="sinonimos" tracks={12} theme={...} />` ou hook `useChallengeTrack()`.
- **Telas de capa/seleção/trilha completa:** `<Cover title emoji theme />`, `<TrackSelect />` (usa `HY.stars.renderGrid`), `<TrackComplete stars />`.
- **`handleConnectRight`**: mover para dentro de `HYChallenges.Connect` (hoje a lógica de acerto/erro vive no jogo e só o visual no componente).
- **Tema de fundo `.jungle-bg`**: variável de tema por jogo (ver os outros jogos React).
- **`usePointerDrag`** (`ChallengeMatch.js:6-65`): candidato a ficar em `utils/` próprio e ser reaproveitado por Organiza Tudo e Piratas do Troco.

## Divergências com a documentação existente
- Ficha diz "Oferece escolhas, associação, intruso e frases com fallbacks": confirmado. Fallbacks: sem frase válida, a 5ª vira `match` com outra palavra (`challenges.js:296-297`); se qualquer desafio da trilha falhar, a trilha repete o 3º `match` (`:307-309`).
- Ficha diz "a ordem das trilhas não constitui escala lexical validada": confirmado; não há ordem alguma (sorteio livre) e as 12 trilhas são equivalentes.
- Ficha diz "2º-5º ano": o jogo não separa dificuldade por ano.
- A arte citada na ficha (`HY-Bussola.png` etc.) não é usada no código.
- Ficha diz "12 trilhas × 5 desafios gerados": o número é esse apenas se o `buildLevels` conseguir montar as 12 trilhas (`LEVELS` pode ter menos de 60 itens; com 52 palavras, confirmado montável).

## Riscos e dívidas técnicas
- **Conteúdo inválido no banco:** `TINY` (inglês), `CORRER → CORRER`/`PULAR → PULAR` (opção igual ao alvo) e distratores que podem ser sinônimos do alvo (a verificação de distratores só compara o *primeiro* sinônimo; outros sinônimos de outra palavra podem coincidir semanticamente). `gerarMatch` usa sempre o 1º sinônimo, então só 52 respostas distintas existem.
- **Connect sem `wrong()`/`playLose()`:** erro não pontua nem toca som; estrelas ignoram erros de ligação.
- `alert()` nativo bloqueia a interface e destoa do resto (`main.js:172`).
- `LEVELS` gera aleatoriamente a cada carregamento da página: o desafio muda ao recarregar; se `HYWords`/`HY.challenges` não carregarem, `LEVELS` fica `[]` e o render quebra em `level.type` (`main.js:331`).
- `HY.transition.next` após 2500 ms de espera fixa; sair pelo `.hy-back-btn` nesse intervalo não cancela o `setTimeout`, que pode fazer `trackComplete` ou `setGameState('trackComplete')` depois de a criança já ter voltado.
- Estado `complete` e `_oldLevels` são código morto; `unlockedTracks` não é usado.
- Instrução sem `.hy-instruction` e sem acento visual (usa `uppercase` Tailwind): conteúdo igual, mas fora do padrão.
- Acessibilidade: setas e arraste exigem ponteiro; Match/Sentence têm clique, Connect exige duas seleções; emojis sem texto alternativo.
- Tailwind CDN externo; `font-family: 'Nunito'` sem carregamento explícito.
