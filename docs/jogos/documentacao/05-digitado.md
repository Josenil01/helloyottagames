# Digitado

## Identificação

- **Pasta:** `Digitado/` (URL pública, não renomear). Entrada `index.html` (46 linhas); lógica em `main.js` (209 linhas). Sem CSS próprio (só `<style>` mínimo, `index.html:22-35`).
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, **grupo de risco**. Entrada `<script type="text/babel" src="main.js">` (`index.html:44`). Tailwind via CDN (`index.html:8`). Único jogo da lista sem componentes de `utils/challenges/`.
- **Categoria:** Português (digitação/transcrição de palavras).
- **Chave HY.stars:** `'digitado'` (`main.js:1`).
- **Scripts em ordem** (`index.html`): `styles/game-viewport.css` → Tailwind CDN → `vendor/react@18.3.1` → `vendor/react-dom@18.3.1` → `utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `words.js` → `shuffle.js` → `rand.js` → `vendor/babel@7.26.10` → fontes Google (Luckiest Guy, Quicksand) → `styles/visual-assets.css` → (defer) `utils/visual-manifest.js`, `visual-assets.js` → `main.js` (babel). `rand.js` vem depois de `words.js` e `shuffle.js`, como exige (`rand.js` lê `window.HYWords` na carga).
- **Fonte:** Quicksand no corpo; Luckiest Guy via `.font-game`.

## Fluxo de telas

Estado `gameState` (`main.js:23`): `cover` → `trackSelect` → `playing` → `trackComplete` → (`trackSelect` ou próxima trilha).

- **Capa** (`:130-144`): escolha do modo (`mode`: `infantil` = botão "MAIÚSCULAS", `fundamental` = botão "minúsculas") e botão "Começar!" -> `trackSelect`. Voltar: `<a class="hy-back-link absolute top-4 left-4" href="../index.html">`.
- **Seleção** (`:146-154`): "Escolha a Fase"; `HY.stars.renderGrid('hy-track-grid', { onPlay: startTrack, emoji: () => '⌨️', accentColor: '#0d9488' })` (`:72-80`). Voltar (`hy-back-link`) = `cover`.
- **Gameplay** (`:170-206`): `startTrack(i)` (`:39-53`) sorteia 5 palavras, define a 1ª, `HY.score.reset()`, `HY.score.startChallenge()`. Voltar `.hy-back-btn` (`:188`) = `trackSelect` (abandona a trilha).
- **Fim de palavra:** ao completar, 1200 ms depois `HY.transition.next(() => advanceWord(currentTrack, wordInTrack))` (`:109`); `advanceWord` (`:55-70`) avança ou, na 5ª, chama `HY.stars.trackComplete`, `HY.elapsed.stopTrail()` e vai a `trackComplete`.
- **Resultado** (`:156-168`): "Fase N Concluída!" + "Você digitou 5 palavras!"; botões "Fases" (-> `trackSelect`) e "Próxima! →" (`startTrack(currentTrack+1)`, oculto na fase 12). Não há tela final global.
- O modo escolhido na capa persiste enquanto o componente estiver montado (sem salvar).

## Regras e progressão por trilha

Cada trilha sorteia **5 palavras** de `HY.rand.PALAVRAS` (= `HYWords`, 226 itens) filtradas pelo campo `dificuldade` (`CRITERIOS`, `main.js:6-19`):

| Trilhas | Critério | Pool | Tamanho das palavras | Ano alvo (CLAUDE.md) |
| --- | --- | --- | --- | --- |
| 1-4 | `dificuldade === 'facil'` | 111 palavras | 2-6 letras | 1º |
| 5-8 | `'medio'` | 88 palavras | 5-8 letras | 2º |
| 9-12 | `'dificil'` | 27 palavras | 7-11 letras | 3º |

Acentuadas: 16 de 111 (fácil), 38 de 88 (médio), 13 de 27 (difícil) (apuradas por contagem em `words.js`). Não há outros parâmetros por trilha (tempo, quantidade): **as quatro trilhas de um mesmo ano usam exatamente o mesmo critério e pool**, então não há crescimento dentro do ano. **Nenhuma trilha foi calibrada formalmente por ano**; a divisão em fácil/médio/difícil coincide por acaso com os três anos. Sem tempo limite.

## Mecânica do desafio

- **Geração:** `HY.rand.pick(pool, 5)` = `HY.shuffle(pool).slice(0,5)` (`rand.js`): 5 palavras distintas por trilha, sem repetição dentro da trilha; entre trilhas podem repetir (o pool de 27 palavras difíceis para 4 trilhas = 108 sorteios).
- **Entrada:** teclado físico ou virtual. Há um `<input type="text">` invisível (1 x 1 px, opacidade 0, `main.js:174-185`) que mantém o foco (`useEffect` em `:88-93`, `onBlur` re-foca em `:126-128`, clique na tela também foca em `:173`). A captura é por evento `change` do React (equivale a `input`), lendo o último caractere e zerando o campo (`handleHiddenInputChange`, `:119-124`). O comentário (`:84-87`) explica o motivo: teclas mortas ABNT2 e teclados virtuais.
- **Validação** (`handleTypedChar`, `:95-117`): normaliza `NFC` e `toUpperCase`; aceita só `[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÚÜÇ]`; compara com a letra esperada (`currentWord[typedCount]`) também em maiúscula. Portanto **maiúscula/minúscula não importam**; **acentos importam** (digitar `A` onde se espera `Á` é erro).
- **Acerto de letra:** `typedCount + 1`; a letra fica verde. Ao completar a palavra: `HY.playWin(); HY.score.correct(); setIsSuccess(true)`, mensagem "✓ Correto!" e, após 1200 ms, a transição.
- **Erro de letra:** `HY.playLose(); HY.score.wrong()`; `wrongFlash` pinta a letra atual de vermelho por 400 ms. Não há pontuação extra além do padrão; o erro não recua o progresso.
- **Modos:** `getDisplayWord` (`:37`): `infantil` = tudo maiúsculo (`GATO`); `fundamental` = inicial maiúscula (`Gato`). **Só muda a exibição.**
- **Repetição:** não há; a palavra só avança no acerto completo.

## Conteúdo e dados

- Fonte única: `utils/words.js` (`window.HYWords`, 226 registros, 1946 linhas), acessada via `HY.rand.PALAVRAS`. O jogo usa apenas `palavra`, `emoji`, `dificuldade`. Todas as 226 palavras casam com a regex de entrada (verificado) e têm emoji.
- Exemplos: GATO, PATO, RATO, SAPO, URSO (fácil); GIRAFA, CAVALO, MACACO, LAGARTO, SAPATO (médio); ELEFANTE, BORBOLETA, TARTARUGA, PASSARINHO, TELEFONE (difícil).
- O pool mistura animais, objetos, alimentos, coletivos (o mesmo banco dos jogos de rima/coletivo) e palavras com acentos.
- O campo `minuscula` do banco **não é usado** (o jogo calcula a forma "Gato" com `charAt/slice`).

## Integração com os utilitários HY

- **score:** `reset` em `startTrack` (`:45`); `startChallenge` em `startTrack` (`:52`) e `advanceWord` (`:64`); `playWin+correct` (`:105-106`); `playLose+wrong` (`:112-113`). Conforme o CLAUDE.md (que pede `startChallenge` ao fim de `resetTurn`; aqui não existe `resetTurn`, o equivalente é feito inline).
- **elapsed:** `stopTrail` ao concluir (`:67`); `#hy-hud` controlado por `useLayoutEffect` (`:24-27`).
- **progress:** automático. **stars:** `init`, `renderGrid` (`:74`), `trackComplete` (`:66`).
- **transition:** `HY.transition.next` em torno de `advanceWord` (`:109`); por ser chamado dentro de `setTimeout`, a ordem fica: 1200 ms de pausa + 260 ms de fade-out + montagem + 340 ms de fade-in. O destravamento (`setIsSuccess(false)`) está dentro de `advanceWord`, ou seja, dentro de `fn`. Correto.
- **`.hy-back-btn`** (`:188`) em um `div.flex.justify-between` com um único filho (sem `.hy-back-spacer`; não é necessário); **`.hy-back-link`** na capa e seleção.
- **`.hy-instruction`:** presente em "Use o teclado para digitar a palavra" (`:203`), mas com `text-sm text-teal-100`, ou seja, discreta e sem destaque (e a instrução fica **abaixo** da palavra).
- **visual-assets:** carregado (`index.html:37-40`); manifesto: herói `HY-Teclado.png`, objetos `keyboard`, `laptop`, símbolo `⌨️`. O jogo mostra o emoji da palavra (`{currentEmoji}`, `:192`), que a camada global converte em PNG HY-* via banco `word-visuals.js` apenas se a palavra estiver escrita ao lado; aqui as letras estão em `span`s separados, então a troca depende da camada (não verificado em execução). `data-hy-file`/`data-hy-object` não são usados.

## Visual

- **Tema:** teal/água-marinha: `bg-gradient-to-b from-teal-500 to-teal-700` em todas as telas (sem fundo próprio por tela).
- **Palavra:** emoji de 8xl e uma linha de "casas" por letra (`text-4xl font-game px-3 py-2 rounded-2xl border-4`): letra digitada = verde (`bg-green-400`), letra atual = branca com `animate-pulse`, futura = `bg-white/20` com texto `white/50`, erro = vermelho `bg-red-400`.
- **Capa:** ⌨️ com `animate-bounce`, título "DIGITADO" em `font-game`, botões de modo em cápsula branca/transparente.
- **Resultado:** 🏆 e botões "Fases" / "Próxima!".
- **Fontes:** Luckiest Guy (`font-game`), Quicksand.
- **Animações:** `animate-bounce`, `animate-pulse`, `transition-all`.

## Stack observada

- Hooks `useState/useEffect/useRef/useLayoutEffect` em um `App` de ~190 linhas; 9 `useState` (`gameState`, `mode`, `currentTrack`, `wordInTrack`, `currentWord`, `currentEmoji`, `typedCount`, `wrongFlash`, `isSuccess`) e um `useRef` para as palavras da trilha (`trackWordsRef`) e outro para o input.
- Tailwind CDN em tudo; sem CSS externo. **Sem componentes compartilhados** (cada tela é JSX inline).
- Entrada por `<input>` oculto, e não por `keydown` global; o `focus` é forçado em `onBlur` e em clique (padrão único entre os jogos).
- Difere dos outros: sem drag & drop, sem banco próprio, sem gerador `HY.challenges`, sem `alert`.

## Componentes candidatos a reutilização

- **Captura de teclado por `<input>` oculto** (`main.js:82-128`, `:174-185`): resolve teclas mortas e teclado virtual; reaproveitável em qualquer jogo de digitação (Aprendendo a Digitar, Teclado Monstro, Complete a Cobra). Sugestão: hook `HY.useTypedInput(active, onChar)` retornando `{ inputProps, focus }`.
- **Linha de letras com estados** (digitada/atual/futura/erro) (`:193-199`): componente `<LetterRow word typed wrong />`, também útil em jogos de ortografia/vogais.
- **Seletor de modo (MAIÚSCULAS/minúsculas)** (`:137-140`): `<ModeToggle value onChange options />`.
- **`getDisplayWord` e normalização `NFC`/`toUpperCase` de letras com acento:** utilitário `HY.text.normalizeChar`.
- **Telas de capa/seleção/resultado teal** (idênticas às dos outros jogos React): `<GameShell>`/`<TrackDone>`.
- **Fluxo `startTrack/advanceWord/trackComplete` com 5 itens sorteados por critério** (idêntico ao de Matemática Pirata e Enigmas legado): hook `useTrackRun(pool, criterios, n)`.

## Divergências com a documentação existente

- **A ficha diz "Captura `keydown` global durante a partida, sem campo de texto":** o código faz o oposto, usa um **`<input>` oculto** e evento de entrada (`main.js:84-87, 174-185`), com `keydown` nunca usado.
- A ficha diz "modo fundamental usa inicial maiúscula e demais minúsculas": confirmado em `getDisplayWord`, mas o **botão da capa diz "minúsculas"** (`main.js:139`), o que não descreve o resultado ("Gato").
- "Cada tecla incorreta registrada penaliza": confirmado (`HY.score.wrong`), sem penalidade de progresso.
- A ficha diz "Sorteia cinco entradas por dificuldade: fácil nas trilhas 1-4, médio 5-8, difícil 9-12": confirmado. Não menciona que as quatro trilhas de cada ano têm pool idêntico (sem progressão interna).
- "Não há boletim por palavra nem pausa por perda de foco": confirmado, mas há refoco automático ao perder o foco (`onBlur`).
- A documentação de pedagogia não menciona que **acentos são obrigatórios** (nenhum atalho para letra sem acento).

## Riscos e dívidas técnicas

- **Sem teclado na tela:** em celular/tablet depende do teclado nativo abrir pelo `focus()` programático; em iOS/Android o foco sem gesto direto pode não abrir o teclado após a transição de palavra, e a criança fica sem como digitar. Não há botão para reabrir o teclado.
- **Acentos obrigatórios** (67 palavras acentuadas, 43% das médias e 48% das difíceis): a criança sem teclado ABNT2/ensino de dead keys não consegue prosseguir (sem tolerância configurável, sem dica).
- **Progressão plana:** quatro trilhas por ano com o mesmo pool; o pool difícil tem só 27 palavras para 4 trilhas (repetição entre trilhas).
- **Botão "minúsculas" rotulado errado** e modo só visual (a validação é case-insensitive).
- **`advanceWord` chamado com fechamento antigo:** usa `mode` e `currentTrack` da renderização em que a palavra foi concluída; seguro porque o modo só muda na capa, mas frágil se o modo passar a mudar durante o jogo.
- **Efeitos de foco:** `useEffect` em `[gameState, currentWord]` re-foca; `onBlur` re-foca incondicionalmente, o que pode impedir o uso de outros controles (por exemplo, selecionar texto, abrir menus do sistema) e causa "salto" do teclado virtual.
- **Instrução minúscula, posicionada abaixo** e com contraste baixo (`text-teal-100` sobre teal); sem leitura em voz alta.
- **Não há `HY.score.startChallenge` em `resetTurn`** (não existe); equivale inline, ok. A pontuação por velocidade considera o tempo desde `startChallenge`, que inclui o fade-in.
- **Tailwind CDN** é dependência externa; a fonte `font-game` depende de Luckiest Guy carregada do Google.
- Código idêntico de telas repetido em outros jogos (ver componentes).
