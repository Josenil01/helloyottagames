# Digite o Resultado

## Identificação

- **Pasta:** `Digite o resultado/` (U minúsculo, sem acento; URL pública, não renomear). Entrada: `index.html`.
- **Título/capa no código:** `<title>` "Matemática Divertida - Adição e Subtração" (`index.html:7`) e `<h1>` "MATEMÁTICA DIVERTIDA" (`index.html:113`). O nome público do catálogo é Digite o Resultado.
- **Stack:** Vanilla JS (sem React, não é do grupo de risco). Tailwind via CDN (`https://cdn.tailwindcss.com`, `index.html:8`), um bloco `<style>` próprio (`index.html:10-101`) e JS global em `main.js`.
- **Arquivos e linhas:** `index.html` (214 linhas), `main.js` (243 linhas). Não há CSS externo da pasta.
- **Scripts carregados, em ordem:** Tailwind CDN (head) → `../styles/game-viewport.css` (link, `index.html:6`) → `../styles/visual-assets.css` (`:104`) → `../utils/visual-manifest.js` e `../utils/visual-assets.js` (ambos `defer`, `:105-106`) → no fim do body: `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `main.js` (`index.html:207-212`). Não carrega `shuffle.js`, `rand.js`, `timer.js`, `screen.js` nem `animations.js`.
- **Categoria:** Matemática (adição e subtração com resposta digitada).
- **Chave de `HY.stars`:** `'digite-resultado'` (`main.js:1`).
- **Arte (`utils/visual-manifest.js`, entrada `"Digite o resultado"`):** hero `HY-Calculadora.png`, objetos `keyboard` e `food-apple`, `coverSymbol` vazio, `guards` vazio. A capa (`#screen-start`) é reconhecida por `visual-assets.js` como raiz de capa.

## Fluxo de telas

Telas são `<div class="screen">` e só uma tem `.active-screen` (`index.html:22-31`). A troca é feita por `showScreen(id)` (`main.js:30-38`): para o timer, tira `.active-screen` de todas, ativa a pedida, esconde `#win-modal` e, se for `screen-levels`, chama `renderLevelsGrid()`. Também esconde/mostra `#hy-hud` por `display` (resíduo de um padrão antigo; `elapsed.js` já controla a visibilidade).

1. `screen-start` (capa): botão "VAMOS CONTAR!" → `showScreen('screen-mode')` (`index.html:117`). Link `← Voltar` com `hy-back-link btn-back` leva a `../index.html` (`:112`).
2. `screen-mode` (modo): dois cartões, `setMode('infantil')` e `setMode('fundamental')` (`:126,132`); `setMode` grava `gameMode` e vai para `screen-levels` (`main.js:40-43`). Botão "Voltar ao início" (`hy-back-link`) → `screen-start` (`:138`).
3. `screen-levels` (trilhas): grade `#levels-grid` preenchida por `HY.stars.renderGrid('levels-grid', {onPlay: startLevel, accentColor:'#f43f5e'})` (`main.js:45-50`); sem `emoji`/`label`, então usa os padrões do `stars.js` (🎮, "Trilha N"). O `← Voltar` (`hy-back-link`) leva a **`screen-start`**, e não ao seletor de modo (`index.html:145`), o que pula `screen-mode`.
4. `screen-game`: `startLevel(i)` (`main.js:52-58`) zera `activePhaseIdx`, chama `HY.score.reset()`, `showScreen('screen-game')` e `generateNewOperation()`. Botão `hy-back-btn` chama `quitGame()` → para o timer e volta a `screen-levels` (`main.js:166-169`).
5. Resultado: `#win-modal` (sobreposição `fixed`, `index.html:196-205`), aberto por `nextPhase()` ao fim das 5 operações. Botão CONTINUAR → `showScreen('screen-levels')`. Não há tela de resultado separada; o modal mostra "NÍVEL CONCLUÍDO!" ou, na trilha 12, "MESTRE!" (`main.js:240-242`). O texto `#modal-msg` é fixo ("Você é fera na matemática!") e as estrelas não aparecem no modal; só na grade de trilhas.

## Regras e progressão por trilha

Tabela `gameLevels` (`main.js:3-16`), `count: 5` em todas. Faixas de ano segundo o CLAUDE.md (1–4 = 1º, 5–8 = 2º, 9–12 = 3º). **Nenhuma trilha foi calibrada por ano** (a calibragem registrada no CLAUDE.md só cobre Complete a Cobra); os valores abaixo são os originais.

| Trilha | Ano | `maxVal` | Operações | Prazo por operação |
| --- | --- | --- | --- | --- |
| 1 | 1º | 5 | + | 15 s |
| 2 | 1º | 10 | + | 15 s |
| 3 | 1º | 10 | - | 15 s |
| 4 | 1º | 15 | + | 15 s |
| 5 | 2º | 15 | - | 12 s |
| 6 | 2º | 20 | + | 12 s |
| 7 | 2º | 20 | - | 12 s |
| 8 | 2º | 20 | + e - sorteadas | 10 s |
| 9 | 3º | 30 | + e - | 10 s |
| 10 | 3º | 50 | + e - | 10 s |
| 11 | 3º | 75 | + e - | 8 s |
| 12 | 3º | 100 | + e - | 8 s |

Semântica real de `maxVal` (`main.js:60-76`):
- Adição: `n1` em 1..`maxVal-1`; `n2` em 1..`maxVal-n1`; portanto **a soma nunca passa de `maxVal`** (o teto vale para o resultado, não só para o operando).
- Subtração: `n1` em 2..`maxVal`; `n2` em 1..`n1-1`; resultado sempre de 1 a `maxVal-1`. Nunca há zero nem resultado negativo.
- Não há controle de "passagem de dezena", de tamanho do resultado nem de repetição; só o teto.
- Modo (infantil/fundamental) **não altera as faixas nem o prazo**; só liga a ajuda visual de ícones (ver abaixo). O texto do cartão Fundamental ("Desafios até 100!") vale apenas na trilha 12, e o de Infantil ("Adição simples") não é verdadeiro: o modo infantil também gera subtrações nas trilhas 3, 5, 7-12.

## Mecânica do desafio

- **Geração:** `generateNewOperation()` (`main.js:60-85`) sorteia a operação em `config.ops` com `Math.random`, gera `n1`/`n2`/`result` (acima), guarda em `currentOperation`, zera `typedInput` e sorteia um ícone entre 10 emojis (`🍎 ⭐️ 🐶 🍕 ⚽️ 🧸 🍭 🍓 🐝 🍦`, `:81-82`). Depois `renderPhase()`.
- **Exibição:** `renderPhase()` (`:99-124`) escreve nos três `<span>` de `#math-op-display` (`n1`, operador, `n2`) e deixa `#answer-slot` com "?". `canType = true`. No modo infantil e se `n1 + n2 <= 20`, monta ajuda visual em `#visual-aid`: grupo de `n1` ícones, o sinal, grupo de `n2` ícones (`createIconGroup`, `:87-97`); na subtração também mostra os dois grupos (não risca nem remove). Reinicia o timer e chama `HY.score.startChallenge()`.
- **Resposta (teclado físico):** um único listener global `window.addEventListener('keydown', ...)` (`:171-227`). Só age se `#screen-game` estiver ativo e `canType`. Dígitos `0-9` são concatenados em `typedInput` e mostrados em `#answer-slot`; `Backspace` apaga **tudo** (não só o último dígito). Não há `<input>`, botões numéricos na tela, nem tecla Enter: a conferência é automática.
- **Verificação:** compara `typedInput` com `result.toString()` como texto.
  - **Acerto** (`typedInput === alvo`, `:182-209`): `canType=false`, para o timer, anima `correct-anim`, `HY.playWin(); HY.score.correct();`. No modo infantil (soma <= 20) substitui a ajuda por "Total!" e um grupo verde com `result` ícones. Após 1500 ms chama `nextPhase()`.
  - **Erro** (`typedInput.length >= alvo.length` e diferente, `:210-221`): `HY.playLose(); HY.score.wrong();`, anima `shake-anim` por 500 ms e limpa a entrada. Com resultado de dois dígitos, o primeiro dígito errado não penaliza; só ao completar o comprimento.
  - **Tempo esgotado** (`handleTimeOut`, `:156-164`): para o timer, treme a conta, e após 500 ms reinicia o timer cheio na mesma operação. **Não há penalidade** (`wrong()` não é chamado), não passa para a próxima conta e não conta como erro; o desafio pode ser repetido indefinidamente. A barra `#timer-bar` vai de verde (>50%) a amarelo (>20%) a vermelho (`:148-154`); tick de 100 ms por `setInterval`.
- **Avanço:** `nextPhase()` (`:229-244`) incrementa `activePhaseIdx`; se ainda há operações, `HY.transition.next(generateNewOperation)`; senão `HY.stars.trackComplete(activeLevelIdx)`, atualiza `unlockedLevels` (variável local sem uso real, pois a grade usa `HY.stars`), define o título do modal, `HY.elapsed.stopTrail()` e mostra o modal.
- **Repetição:** não há mecanismo anti-repetição; duas operações iguais seguidas são possíveis, principalmente nas trilhas com `maxVal` baixo (trilha 1 tem apenas 10 pares de soma possíveis).

## Conteúdo e dados

Não há banco externo. Todo o conteúdo é gerado: dois operandos inteiros aleatórios por `Math.random` e 10 emojis de ícone (acima). Os 12 objetos `gameLevels` são a única "tabela de dados" (`main.js:3-16`). Texto estático em `index.html`: títulos, instrução "Digite o número no teclado!" (`hy-instruction`, `index.html:189`), mensagens do modal.

## Integração com os utilitários HY

| Item | Estado |
| --- | --- |
| `HY.stars.init` | `main.js:1`, chave `'digite-resultado'`. |
| `HY.stars.renderGrid` | Usado (`:46`); `trackComplete` e `getUnlocked` em `nextPhase`. |
| `HY.score.reset` | Em `startLevel` (`:55`). |
| `HY.score.startChallenge` | No fim de `renderPhase` (`:123`), a cada operação. |
| `HY.score.correct` / `wrong` | Acerto (`:188-189`) e erro por comprimento (`:211-212`). Timeout não usa `wrong`. |
| `HY.playWin` / `HY.playLose` | Presentes junto de `correct`/`wrong`. |
| `HY.elapsed.stopTrail` | No modal (`:242`). |
| `HY.progress` | Automático (wrap de `HY.score`). |
| `HY.transition.next` | Em `nextPhase` (`:233`), envolve a geração da próxima operação. O destravamento `canType = true` fica em `renderPhase`, dentro de `fn`, como o CLAUDE.md pede. |
| `.hy-back-btn` | Botão de `screen-game` (`index.html:159`), com `aria-label="Voltar"`. A linha em `justify-between` não tem `.hy-back-spacer` (a linha só tem o botão, sem efeito prático). |
| `.hy-back-link` | Capa (`:112`), modo (`:138`), níveis (`:145`). |
| `.hy-instruction` | Aplicado à instrução (`:189`). |
| `visual-assets` | Carregado; não há `data-hy-file`/`data-hy-object` no HTML. A substituição de emoji por PNG é automática (por texto da folha), então os 10 ícones de contagem e 🍎/🚀 do modo podem virar PNG se mapeados. |

Desvios do padrão: (a) o acesso a `document.getElementById('hy-hud')` em `showScreen` é redundante; (b) o `.hy-play-root`/área segura são aplicados automaticamente a `#screen-game`; o contêiner interno usa `min-h-[500px]`, o que pode forçar o encaixe de redução (zoom) em telas baixas; (c) o botão `screen-levels` usa `hy-back-link` no gameplay de níveis (correto).

## Visual

- **Tema:** capa em gradiente `from-rose-400 to-orange-500`, demais telas `bg-rose-50`; fundo do `body` `#fdf2f8`. Card branco arredondado (`rounded-[4rem]`) para a conta (`index.html:167`).
- **Paleta:** rosa/laranja (classes Tailwind `rose-*`, `orange-*`, `yellow-*`) e verde para sucesso (`#22c55e`, `#10b981`); não usa as variáveis `--hy-*` diretamente.
- **Fontes:** Luckiest Guy (`.font-game`, letter-spacing 2px) e Quicksand 500/700, carregadas do Google Fonts (`index.html:9`). O CLAUDE.md prevê Nunito para corpo; este jogo usa Quicksand.
- **Imagens:** emoji (capa mostra o texto "2+3" em círculo branco, `index.html:115`; 🍎, 🚀, 🏆, ⌨️), sem PNG explícito.
- **Animações:** `success-pop`, `result-bounce` (ícones do total), `shake`, hover levantando cartões (`.level-card`, `.mode-card`); `.counter-icon` com sombra. `.locked` está definido, mas a grade usa `hy-locked` de `stars.js`.

## Stack observada

- Estado em variáveis globais soltas (`unlockedLevels`, `activeLevelIdx`, `activePhaseIdx`, `canType`, `gameMode`, `currentOperation`, `typedInput`, `currentIcon`, `timeLeft`, `timerInterval`; `main.js:18-28`). O arquivo está indentado como se estivesse dentro de um bloco (resíduo de colagem).
- DOM manipulado com `getElementById`, `classList`, `innerText`, `innerHTML=''` e `createElement` (ícones). Handlers por `onclick` inline no HTML.
- Timer próprio com `setInterval` (100 ms), sem usar `utils/timer.js`.
- Diferenças em relação a outros jogos: entrada por teclado físico (sem `<input>` nem teclado na tela), timer por questão com retentativa infinita, ajuda visual de ícones, modal `fixed` em vez de tela de resultado.

## Componentes candidatos a reutilização

- **Teclado numérico na tela / entrada de resposta numérica** (`main.js:171-227`): hoje só aceita `keydown`. Sugestão: `HY.numpad.mount(el, {onDigit, onBackspace, onSubmit})` que também dispare os mesmos callbacks com o teclado físico; resolveria o bloqueio em celular/tablet (ver dívidas).
- **Barra de tempo por questão** (`resetTimer`/`updateTimerUI`, `:126-154` + `.timer-container`): sugestão `HY.questionTimer.start(ms, {onTimeout, onTick})`, que devolva a porcentagem e controle cor; reaproveitável em jogos com prazo (Mercado Alien, Defesa do Castelo).
- **Gerador de operação aritmética com teto** (`generateNewOperation`, `:60-85`): `HY.math.pickOperation({max, ops})` retornando `{n1, n2, op, result}`; hoje cada jogo de aritmética reimplementa.
- **Grupo de ícones de contagem** (`createIconGroup`, `:87-97`): `HY.visual.countGroup(n, icon, opts)` para ajuda de quantidade.
- **Modal de fim de trilha** (`#win-modal`): padronizar com `HY.resultModal.show({title, message, onContinue})`.

## Divergências com a documentação existente

Documentos: `docs/jogos-mecanicas.md` (seção 6), `docs/jogos-pedagogia.md` (seção 6), `docs/jogos/06-digite-o-resultado.md`.

1. **Teto da soma.** A ficha avisa que "o teto de um operando não deve ser confundido com teto do resultado de uma soma". No código, o teto (`maxVal`) vale também para a soma e para a diferença: nenhum resultado passa de `maxVal` (`main.js:65-75`). Há ainda a subtração com resultado >= 1.
2. **Modo infantil.** A documentação diz que o modo "acrescenta representações visuais" (confirmado), mas o cartão do HTML o descreve como "Adição simples" e a ficha lê-o como modo de adição; no código o modo infantil usa as mesmas `ops` da trilha, inclusive subtração. A ajuda visual só aparece quando `n1 + n2 <= 20` (limite não documentado).
3. **Prazo e expiração.** A documentação cita prazo de 15 a 8 s (confirmado: 15/12/10/8), mas a ficha de telemetria implica que a expiração é um evento de erro ("taxa de expiração"). No código o fim do tempo apenas reinicia a barra e não registra evento nem erro.
4. **Entrada de resposta.** A ficha de pedagogia fala em "correção da entrada antes do envio" e "valor digitado e submetido". Não existe envio: a conferência é automática no último dígito, e Backspace apaga a entrada inteira.
5. **Navegação.** O botão voltar da seleção de trilhas pula a seleção de modo (leva à capa), o que a documentação não registra.

## Riscos e dívidas técnicas

- **Sem teclado na tela:** em celular/tablet não há como digitar (não existe `<input>` nem botões), tornando o jogo injogável sem teclado físico. É o principal risco de acessibilidade/responsividade.
- **Penalidade em cascata:** após um erro, `typedInput` só é limpo depois de 500 ms; dígitos digitados nesse intervalo são acrescentados, e como `typedInput.length >= alvo.length` continua verdadeiro, **cada tecla extra chama `HY.score.wrong()` de novo** (`main.js:210-221`).
- **Timers órfãos:** `nextPhase` roda 1500 ms após o acerto (`:209`). Se a criança clicar em Voltar nesse intervalo, `quitGame` para o timer, mas depois `nextPhase` ainda executa: pode abrir o modal sobre a tela de trilhas ou, via `HY.transition.next` sem tela de jogo, chamar `generateNewOperation` e reiniciar o `setInterval` com `#screen-game` oculto; o timeout roda em loop em segundo plano até o próximo `showScreen`.
- **Timeout infinito:** não há saída por tempo; a criança pode deixar o relógio zerar para sempre sem consequência (nem em estrelas).
- **Código morto/sem efeito:** `unlockedLevels` (apenas escrito), `.locked`, `.level-card`, `quitGame` redundante com `showScreen`, `hy-hud` em `showScreen`.
- **Dependência de CDN:** Tailwind (`cdn.tailwindcss.com`) e Google Fonts exigem rede; o CLAUDE.md pede `/vendor/` apenas para React, mas a falta de rede quebra o estilo.
- **Idioma:** uso de "Você" (pt-BR) coerente; mas `<title>` genérico não corresponde ao nome do jogo.
- **Calibragem por ano pendente:** `maxVal` salta de 20 para 30/50/75/100 nas trilhas 9-12, e as trilhas 1-4 incluem `maxVal` 15 (subtração e adição até 15 no 1º ano) sem validação pedagógica.
