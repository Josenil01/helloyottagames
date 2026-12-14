# Escola de Magia VSA

## Identificação

- **Pasta:** `Escola de Magia VSA/` (URL pública, não renomear). Entrada: `index.html`.
- **Stack:** React 18.3.1 + Babel standalone 7.26.10 com `main.js` externo. **Grupo de risco** (os 12 jogos React+Babel do CLAUDE.md). Tailwind via CDN.
- **Arquivos e linhas:** `index.html` (53), `main.js` (276). Dados em `utils/gramatica.js` (77) e componentes em `utils/challenges/` (`ChallengeMatch.js` 232, `ChallengeConnect.js` 173, `ChallengeIntruder.js` 39, `ChallengeSentence.js` 69).
- **Scripts carregados, em ordem (`index.html`):** `../styles/game-viewport.css` (`:6`) → Tailwind CDN (`:10`) → `../vendor/react@18.3.1.production.min.js` (`:13`) → `../vendor/react-dom@18.3.1.production.min.js` (`:14`) → `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `gramatica.js` (`:18-23`) → `../vendor/babel@7.26.10.min.js` (`:24`) → `<script type="text/babel" src="../utils/challenges/ChallengeMatch.js">`, `ChallengeConnect.js`, `ChallengeIntruder.js`, `ChallengeSentence.js` (`:25-28`) → `../styles/visual-assets.css` e `visual-manifest.js`/`visual-assets.js` (`defer`, `:45-47`) → no body `<script type="text/babel" src="main.js">` (`:52`). Fica de acordo com a ordem do CLAUDE.md (utils antes do Babel); os quatro componentes de desafio são carregados por Babel e **devem preceder `main.js`**, pois `main.js` usa `HYChallenges.*` no render.
- **Categoria:** Português (classes gramaticais: substantivo, verbo, adjetivo).
- **Chave de `HY.stars`:** `'escola-magia'` (`main.js:1`, protegida por `window.HY && window.HY.stars`).
- **Arte (`visual-manifest.js`, entrada `"Escola de Magia VSA"`):** hero `HY-Mago.png`, objetos `potion` e `books`, `coverSymbol` `🧙‍♂️`.
- **Título:** `<title>` "Escola de Magia: Classes Gramaticais"; capa mostra "Escola de Magia".

## Fluxo de telas

Estado `gameState` em `App` (`main.js:10`): `'cover'` → `'trackSelect'` → `'playing'` → `'trackComplete'`. O `return` é uma cadeia de `if (gameState === ...)` seguida do gameplay como retorno final.

1. **Capa** (`:128-156`): `<a class="hy-back-link" href="../index.html">◀ Voltar</a>`; botão "Escolher Trilha" → `setGameState('trackSelect')`. Decoração de emoji `🪄 📜 🧪 🔮` com `float-anim`.
2. **Seleção** (`:161-169`): título "Escolha a Aula"; botão `hy-back-link` `← Voltar` → `setGameState('cover')`; `<div id="hy-track-grid">` preenchido por `useEffect` (`:119-123`) com `HY.stars.renderGrid('hy-track-grid', {onPlay: startTrack, accentColor:'#c026d3'})` quando `gameState === 'trackSelect'` (padrão do CLAUDE.md). Sem `emoji`/`label` personalizados.
3. **Gameplay:** `startTrack(i)` (`:30-37`) faz `setCurrentTrack(i)`, `setCurrentPhaseIndex(i*5)`, `setStars(0)`, `setGameState('playing')`, `HY.score.reset()`, `resetTurn()`. O botão `hy-back-btn` (`:205`) → `setGameState('trackSelect')`.
4. **Resultado** (`:174-195`): tela "Aula N Completa!" com 🎓, `x{stars}` e botão "Próxima Aula" → `trackSelect` (nome do botão sugere avançar, mas só volta à seleção). Não há botão de voltar à capa nem de repetir.

Dentro do gameplay, o cabeçalho (`:204-213`) mostra `hy-back-btn`, um `div` vazio e o contador local "x{stars} 🧪" (acertos da trilha). Além disso há o painel ⭐/⏱ do `elapsed.js`.

## Regras e progressão por trilha

`LEVELS = window.HYGramatica` (`main.js:6`): 60 itens fixos, `LEVELS[trilha*5 + fase]`. **Cada trilha tem sempre a mesma sequência de tipos:** 1 e 2 = `match`, 3 = `connect`, 4 = `intruder`, 5 = `sentence` (`gramatica.js`). Não há sorteio de itens nem de opções: o conteúdo e a ordem são fixos. Nenhuma trilha foi calibrada por ano (1–4 = 1º, 5–8 = 2º, 9–12 = 3º); todas usam as mesmas três classes, só muda o vocabulário.

| Trilha | Ano | Classe nos dois `match` | Vocabulário principal | Observação |
| --- | --- | --- | --- | --- |
| 1 | 1º | verbo (PULAR), substantivo (CACHORRO) | PULAR, CACHORRO, BOLA, LENTO, CAIR, MENINO, GATO | Introdução às 3 classes; sentença "O gato [AÇÃO] o muro alto." |
| 2 | 1º | adjetivo (FELIZ), substantivo (GATO) | FELIZ, GATO, CANTAR, NOVO, SOPA | |
| 3 | 1º | substantivo (ÁGUA), adjetivo (NOVO) | ÁGUA, ALTO, DORMIR, CORRER, GRANDE | |
| 4 | 1º | verbo (NADAR), substantivo (MESA) | NADAR, MESA, VERDE, VOAR, CARRO, RINDO | `RINDO` (gerúndio) é o intruso da trilha 4. |
| 5 | 2º | adjetivo (PEQUENO), substantivo (LIVRO) | PEQUENO, LIVRO, QUENTE, ESCREVER, ESCOLA | |
| 6 | 2º | verbo (DORMIR), substantivo (PATO) | DORMIR, PATO, BRAVO, PULAR, SOL | |
| 7 | 2º | substantivo (MONTANHA), adjetivo (ALTA) | MONTANHA, ALTA, TRISTE, ANDAR, CIDADE | Os dois `match` usam as mesmas três opções. |
| 8 | 2º | verbo (PINTAR), substantivo (TINTA) | PINTAR, TINTA, COLORIDA, SUAVE, PÃO | Mesmas opções nos dois `match`. |
| 9 | 3º | adjetivo (GELADO), substantivo (SORVETE) | GELADO, SORVETE, FRIO, BRINCAR, PARQUE | Mesmas opções nos dois `match`. |
| 10 | 3º | verbo (ESTUDAR), substantivo (ESCOLA) | ESTUDAR, ESCOLA, INTELIGENTE, PENSAR, LÁPIS, ESFORÇADO | |
| 11 | 3º | adjetivo (VELOZ), substantivo (TREM) | VELOZ, TREM, VIAJAR, VENDER, MERCADO, COZINHAR | |
| 12 | 3º | verbo (PESCAR), substantivo (PEIXE) | PESCAR, PEIXE, SALGADO, NADAR, OCEANO | "Revisão geral". |

A progressão efetiva é lexical (palavras mais longas/menos frequentes nas trilhas 9-12) e de formas verbais, sem aumento de número de opções (sempre 3 em `match`/`sentence`, 4 palavras no `intruder`, 3 pares no `connect`).

## Mecânica do desafio

Há quatro tipos, todos renderizados por `HYChallenges.*` (`main.js:217-268`); o enunciado é `level.instruction` mostrado num `<span>` acima do componente (`:216`).

- **`match`** (`HYChallenges.Match`, `layout="split"`, `tone="dark"`, `touchDrag`): imagem emoji grande, `target` ("AÇÃO (VERBO)", "NOME (SUBSTANTIVO)", "QUALIDADE (ADJETIVO)") `=` zona de soltar; 3 opções amarelas. A criança **arrasta a opção** para a zona (HTML5 drag no desktop, Pointer Events com "fantasma" em toque, `usePointerDrag` em `ChallengeMatch.js:7-64`) ou **clica** na opção (`onClick={() => onAnswer(opt)}`). A zona tem o texto "Arraste a letra aqui!" (herdado de outro jogo).
- **`connect`** (`Connect`, `layout="compact"`, `touchDrag`): três palavras à esquerda e três categorias à direita. Clicar numa palavra da esquerda a seleciona (`onSelectLeft`), clicar numa da direita tenta ligar (`onConnectRight`); também é possível segurar a esquerda e arrastar uma linha até a direita (`ChallengeConnect.js:19-55`). Clicar à direita sem selecionar esquerda abre `alert("Jovem Mago, escolha primeiro uma palavra da coluna da esquerda!")` (`main.js:86-88`). Linhas SVG douradas desenham os pares certos. O desafio só termina com os 3 pares (`solvedPairs.length === level.leftWords.length`).
- **`intruder`** (`Intruder`): grade 2×2 de palavras; clicar na que não pertence (não é da mesma classe).
- **`sentence`** (`Sentence`, `touchDrag`): frase com lacuna riscada (`boldText` como "[AÇÃO]") e 3 opções arrastáveis ou clicáveis; clicar na lacuna mostra um `alert` de ajuda (`ChallengeSentence.js:24-26`).

**Verificação (`main.js:71-106`):**
- `checkAnswer(value)`: ignora se `isSuccess` ou se `value` já está em `wrongAnswers`; se `value === level.answer` → `handleWin()`; senão `HY.playLose(); HY.score.wrong();`, acrescenta a `wrongAnswers` (a opção fica cinza/desabilitada) e `shakeWrong` por 400 ms.
- `handleConnectRight(rightWord)`: se `level.matches[selectedLeft] === rightWord` adiciona o par; se completar os 3, `handleWin()`. Se errar: `playLose`, `score.wrong`, `shakeWrong` e limpa a seleção.
- `handleWin()` (`:49-69`): `HY.playWin(); HY.score.correct();`, `isSuccess=true`, `stars+1`. Após **2500 ms**: se há próxima fase na trilha, `HY.transition.next(() => { setCurrentPhaseIndex(prev=>prev+1); resetTurn(); })`; senão `HY.stars.trackComplete(currentTrack)`, `setUnlockedTracks`, `HY.elapsed.stopTrail()` e `setGameState('trackComplete')`.
- `resetTurn()` (`:39-47`) limpa estados e chama `HY.score.startChallenge()`.

**Repetição:** nenhuma proteção; como o banco é fixo, repetir a trilha repete as mesmas perguntas e as mesmas opções na mesma ordem. Não há embaralhamento das opções (`options`, `words`, `rightWords` vêm na ordem do arquivo).

## Conteúdo e dados

- `utils/gramatica.js`: `window.HYGramatica` com 60 objetos `{id, type, emoji, instruction, ...}` por tipo: `match {target, answer, options[3]}`, `connect {leftWords[3], rightWords[3], matches{}}`, `intruder {words[4], answer}`, `sentence {preText, boldText, postText, answer, options[3]}`. O cabeçalho do arquivo informa "60 desafios × 12 trilhas × 5 fases" (o certo é 12 × 5 = 60).
- Exemplos: `{id:1, type:'match', target:'AÇÃO (VERBO)', answer:'PULAR', options:['PULAR','BOLA','TRISTE']}`; `{id:4, type:'intruder', words:['CANTOU','FALOU','PULOU','MENINO'], answer:'MENINO'}`; `{id:50, type:'sentence', preText:'O aluno é muito ', boldText:'[QUALIDADE]', answer:'ESFORÇADO'}`.
- O emoji do nível (🏃‍♂️, 🐶, 🔮, 🧙‍♂️ etc.) é a "figura" do desafio; o `visual-assets.js` pode trocá-lo por PNG quando houver mapeamento. O intruso usa sempre 🧙‍♂️ (não revela a resposta).
- O jogo **não usa `utils/words.js` (`HYWords`)**; o campo `classe` ali não substituiu este banco (confirmado pela ficha).

## Integração com os utilitários HY

| Item | Estado |
| --- | --- |
| `HY.stars.init` | `main.js:1`. |
| `renderGrid` | Via `useEffect` (`:119-123`); `trackComplete` em `handleWin`. |
| `HY.score.reset` | `startTrack` (`:35`). |
| `HY.score.startChallenge` | `resetTurn` (`:46`). |
| `correct` / `wrong` | `handleWin` e erros em `checkAnswer`/`handleConnectRight`. |
| `HY.playWin` / `HY.playLose` | Presentes. |
| `HY.elapsed.stopTrail` | `handleWin`, última fase. |
| `HY.transition.next` | `handleWin`; o reset de estado fica dentro de `fn` (conforme CLAUDE.md). |
| `.hy-back-btn` | Cabeçalho do gameplay, com `aria-label="Voltar"`; o texto interno fica oculto. Em `justify-between` o botão ocupa um lugar sem `.hy-back-spacer` (o `div` vazio ao lado serve de preenchimento). |
| `.hy-back-link` | Capa (link) e seleção de trilha (botão). |
| `.hy-instruction` | **Faltando:** o `<span>` com `level.instruction` (`main.js:216`) usa `uppercase` do Tailwind, mas não tem `className="hy-instruction"` como pede o CLAUDE.md. |
| `visual-assets` | Carregado; sem `data-hy-*`. |

Uso extra: `HY.stars.getUnlocked()` em estado inicial (`:18`) é lido, mas o estado `unlockedTracks` só é escrito (a grade usa `HY.stars`), então é inócuo. `useLayoutEffect` esconde/mostra `#hy-hud` por `display` (`:11-14`), padrão herdado.

## Visual

- **Tema:** "magia". Fundo `body #3b0764` e `.magic-bg` (`linear-gradient(135deg, #2e1065, #4a044e)`), texto `fuchsia-50`; cartões `fuchsia-900/60` com bordas `fuchsia-400`; botões âmbar (`bg-amber-400`).
- **Fonte:** `font-family: Nunito` no `body` (`index.html:32`); a fonte vem do `@import` do Google Fonts em `styles/game-viewport.css:41` (Nunito e Luckiest Guy); títulos com `font-black`/`.font-game`.
- **Imagens:** só emoji (`🧙‍♂️` na capa, `🧪` como moeda de acertos, `🎓` no resultado), substituíveis por PNG pelo `visual-assets.js`; o hero do manifesto é `HY-Mago.png`.
- **Animações:** `float-anim`, `pop-anim`, `shake-anim`, `line-anim` (de `game-viewport.css`), `animate-pulse` nas dicas.

## Stack observada

- React com `useState`/`useEffect`/`useLayoutEffect` (`const { useState, useEffect } = React;`), componente único `App` com ~10 estados (`gameState`, `currentPhaseIndex`, `stars`, `currentTrack`, `unlockedTracks`, `draggedOption`, `isSuccess`, `shakeWrong`, `wrongAnswers`, `selectedLeft`, `solvedPairs`).
- Estilo 100% por Tailwind (classes) + um `<style>` mínimo (`.magic-bg`, `body`). Sem estilo inline relevante.
- Uso de `alert()` nativo em dois pontos (Connect e Sentence).
- Dados e componentes externos (diferente dos jogos antigos com dados dentro do `main.js`).
- Nenhum `window.onload`/`DOMContentLoaded`; `ReactDOM.createRoot(...).render(<App />)` ao final.

## Componentes candidatos a reutilização

- Os quatro `HYChallenges` já são compartilhados com Detetives, Coletivos, Rimas, Opostos e Sinônimos. O que ainda está duplicado em cada `main.js`:
  - **Hook `useChallengeEngine`** com `checkAnswer`, `handleConnectRight`, `handleWin`, `resetTurn` e os estados `wrongAnswers`, `solvedPairs`, `selectedLeft`, `shakeWrong`: o código dos jogos VSA, Rimas, Coletivos etc. é praticamente idêntico (`main.js:30-117`). Sugestão: `HYChallenges.useEngine({levels, onTrackComplete, trackIdx})` devolvendo `{level, props por tipo, startTrack}`.
  - **Telas de capa/seleção/resultado**: `HYScreens.Cover({title, subtitle, emoji, theme})`, `TrackSelect` (já `renderGrid`) e `TrackComplete` (🎓/x{stars}).
  - **`HYChallenges.Round`** que escolha o componente por `level.type` (o `switch` nas linhas 217-268).
- `usePointerDrag` (`ChallengeMatch.js:7`) já é utilitário; poderia ir para `utils/` separado do arquivo de Match, pois `ChallengeSentence.js` depende dele por carga implícita (testa `window.HYChallenges.usePointerDrag ? ... : stub`, `ChallengeSentence.js:5`).
- Cabeçalho do gameplay com contador "x{stars}": padrão repetido em Rimas e VSA.

## Divergências com a documentação existente

Fontes: `docs/jogos-mecanicas.md` (seção 8), `docs/jogos-pedagogia.md` (seção 8), `docs/jogos/08-escola-de-magia-vsa.md`.

1. **Faixa etária.** A ficha pedagógica sugere entrada no "3º–5º ano". As 12 trilhas do jogo estão no mesmo esquema das demais (1º–3º ano pelo CLAUDE.md) e o conteúdo (PULAR, GATO, BOLA, SOPA) é de 1º/2º ano; a diferença não foi conciliada.
2. **Ordem de scripts.** A ficha lista `visual-manifest.js`/`visual-assets.js` entre os componentes e o `main.js`; no HTML eles estão no `<head>` com `defer` (executam depois do parse, sem alterar a ordem dos scripts Babel).
3. **Estrutura por trilha.** A ficha diz "escolhas, associação, intruso e frases"; o código fixa exatamente 2 `match`, 1 `connect`, 1 `intruder` e 1 `sentence` por trilha, sempre nessa ordem, sem sorteio.
4. **"Verbo = ação".** Na prática, o jogo tem verbos no infinitivo e conjugados, e no intruso da trilha 4 o intruso é `RINDO` (gerúndio), ainda classificado como ação (documentado como "formas verbais variadas").
5. **Telemetria "alternativas apresentadas em qual ordem":** a ordem é sempre a do arquivo; não há embaralhamento.

## Riscos e dívidas técnicas

- **Clique em Voltar durante os 2,5 s do acerto:** `handleWin` agenda `setTimeout` sem cancelamento; se a criança sair para `trackSelect` nesse tempo, o callback ainda roda e chama `setGameState('trackComplete')` (última fase) ou incrementa `currentPhaseIndex` e dispara `resetTurn`, levando a uma tela inesperada. O mesmo vale se ela iniciar outra trilha.
- **`.hy-instruction` ausente**, `alert()` nativos e o texto "Arraste a letra aqui!" em desafios de palavras.
- **Ordem fixa e opções fixas:** a resposta correta ocupa posição repetida em itens parecidos e é memorizável; trilhas 7-9 reaproveitam as mesmas 3 palavras em dois `match` seguidos (o aluno aprende o segundo pelo primeiro).
- **Ambiguidades de conteúdo para revisão pedagógica:** palavras como `ALTO` (adjetivo na trilha 3 e na 11 como par de `connect`), `PÃO`, `BRAVO`; `MESA`/`SOL` como nome. A trilha 7 (`SUBIR`, `MONTANHA`, `ALTA`) dá as mesmas opções nos dois `match` e a trilha 8 (`PINTAR`/`TINTA`/`COLORIDA`) idem.
- **Conexão `connect` assume exatamente 3 itens:** as linhas SVG usam `['16.66%','50%','83.33%']` (`ChallengeConnect.js:133-134`).
- **Estado sem uso:** `draggedOption`, `unlockedTracks` e a relação `stars` (acertos locais) com o nome idêntico ao de estrelas do HY podem confundir.
- **Frágil por natureza (Babel em runtime):** `XHR` para buscar `main.js` e os quatro `Challenge*.js`; não abre por `file://`, e erro de sintaxe vira tela branca. Qualquer novo util deve ser inserido antes do Babel.
- **Tailwind CDN** e o `@import` de fontes de `game-viewport.css` dependem de rede.
