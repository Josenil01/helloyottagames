# Que horas são

## Identificação

- **Pasta:** `Que horas sao/` (URL pública; não renomear). Entrada: `index.html` (217 linhas). Lógica: `main.js` (346 linhas). Sem CSS externo próprio: o estilo está num `<style>` em `index.html:8-137`.
- **Stack:** Vanilla JS (sem React, sem Babel). Fora do grupo de risco.
- **Categoria:** Matemática (leitura de horas).
- **Chave de `HY.stars`:** `que-horas-sao` (`main.js:1` e de novo em `main.js:35`, dentro de `init`).
- **Scripts carregados, em ordem:**
  1. `<link>` `../styles/game-viewport.css` (`index.html:7`) e `../styles/visual-assets.css` (`index.html:137`).
  2. `defer`: `../utils/visual-manifest.js`, `../utils/visual-assets.js` (`index.html:139-140`, no `<head>`).
  3. Fim do `<body>` (`index.html:208-215`): `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`.
- **Arte (`utils/visual-manifest.js`, entrada "Que horas sao"):** herói `HY-RelogioEstacao.png`, objetos `["house"]`, `coverSymbol` `🕐`, `guards: ["#clock-svg"]` (o relógio SVG não é trocado por imagem), `heroBlockie` `games/que-horas-sao.svg`.
- `shuffle.js` e `rand.js` são carregados mas **não usados** em `main.js` (o sorteio usa `Math.random` direto).

## Fluxo de telas

Três telas `.screen` dentro de `.container` (`index.html:144-197`) mais um modal de resultado (`index.html:200-206`). Só uma tem a classe `active`.

- **Capa** (`#screen-cover`, `index.html:147`): emoji 🕐, título, subtítulo, botão COMEÇAR (`changeScreen('tracks')`) e `#total-stars` (`⭐ N/36`). Botão voltar `.hy-back-link.btn-back` vai a `../index.html` (`window.location.href`).
- **Seleção de trilha** (`#screen-tracks`, `index.html:159`): `changeScreen('tracks')` chama `renderTracksGrid()` (`main.js:53`, `56-62`), que usa `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🕐', accentColor: '#0a40b5'})`. Voltar (`.hy-back-link.stat-badge` + `.hy-back-spacer`) volta à capa. Selo `#tracks-star-count`.
- **Gameplay** (`#screen-game`, `index.html:169`): `startTrack(idx)` (`main.js:64`) zera `challengeIdx`, chama `HY.score.reset()`, `changeScreen('game')` e `loadChallenge()`. Voltar `.hy-back-btn` (`aria-label="Voltar"`, texto "←") chama `changeScreen('tracks')`, sem confirmação e sem parar o cronômetro explicitamente.
- **Resultado:** após o 5º acerto `finishTrack()` (`main.js:333`) calcula estrelas, para o cronômetro e exibe o modal `#result-modal`. `handleModalContinue()` (`main.js:341`) esconde o modal e volta à seleção de trilha.
- `changeScreen` (`main.js:47`) também mostra o `#hy-hud` (injetado por `elapsed.js`) só na tela `game` (`display: flex` ou `none`) e atualiza as estrelas globais.
- Inicialização por `window.onload = init` (`main.js:346`): `HY.stars.init` e `updateGlobalStats`.

## Regras e progressão por trilha

12 trilhas x 5 desafios (`TRACK_COUNT`, `CHALLENGES_PER_TRACK`, `main.js:3-4`). Tipos por posição do desafio (`CHALLENGE_TYPES`, `main.js:5`): desafios 1-3 `drag`, 4-5 `type`. A dificuldade vem só do `tier` (`tierForTrack`, `main.js:15-19`) que controla os minutos possíveis (`minuteOptionsForTier`, `main.js:21-25`). A hora é sempre 1-12 (`main.js:77`).

| Trilhas | Ano | Tier | Minutos sorteados | Desafios | Calibrada por ano? |
| --- | --- | --- | --- | --- | --- |
| 1-4 | 1º | `facil` | 0 ou 30 | 3 arrastar + 2 digitar | Não (as 4 trilhas são idênticas entre si) |
| 5-8 | 2º | `medio` | 0, 15, 30, 45 | 3 arrastar + 2 digitar | Não (idem) |
| 9-12 | 3º | `dificil` | qualquer 0-59 | 3 arrastar + 2 digitar | Não (idem) |

- A divisão do tier (4/4/4) coincide com a faixa por ano do `CLAUDE.md`, mas **dentro de cada ano não há progressão crescente**: trilhas 1, 2, 3 e 4 geram desafios com a mesma distribuição. Nenhum tempo, número de opções ou limite de tentativas varia.
- Nenhuma trilha foi calibrada pela equipe pedagógica (situação do `CLAUDE.md`: só Complete a Cobra, 1º ano).

## Mecânica do desafio

**Geração** (`generateTime`, `main.js:75-81`): `hour = 1 + floor(random*12)`; `minute` sorteado da lista do tier, ou `floor(random*60)` no difícil. `loadChallenge` (`main.js:221`) monta `currentChallenge = {type, hour, minute}`, zera `clockState`, redesenha mostrador (`buildClockFace`, `main.js:87`: 60 marcas e números 1-12 em SVG) e esconde os ponteiros. **Não há controle de repetição**: o mesmo horário pode sair duas vezes na mesma trilha (sorteio independente, sem `HY.rand` e sem lista de usados).

**Tipo `drag` (desafios 1-3)**
- Instrução: `Agora são H:MM` em texto numérico (`main.js:237`), no elemento `.hy-instruction`; o CSS `uppercase` deixa em caixa alta. A ficha antiga fala em "horário por extenso", mas o código escreve numericamente.
- A criança pressiona o pino central (`#center-dot`): se a hora ainda não foi posicionada, arrasta o ponteiro da hora; senão, o dos minutos (`main.js:243-246`). Depois de posicionados, cada ponteiro pode ser rearrastado pelo seu traço invisível largo (`#hour-hand-hit`/`#minute-hand-hit`, `stroke-width` 18, `main.js:247-248`).
- Pointer Events com `setPointerCapture` no SVG (`startHandDrag`, `main.js:160`); `angleFromPointer` (`main.js:143`) converte a posição para ângulo (0° = 12h); `snapAngle` (`main.js:155`) prende a 12 posições (hora) ou 60 (minuto). **Mesmo nos tiers fácil e médio o minuto aceita qualquer das 60 posições**: o tier só afeta o alvo, não o encaixe.
- O botão VERIFICAR (`#verify-btn`) só aparece quando os dois ponteiros foram posicionados (`updateVerifyButtonVisibility`, `main.js:210`).
- Verificação (`handleVerify`, `main.js:277-291`): compara o ângulo da hora com `(hour % 12) * 30` e o do minuto com `minute * 6`. O ponteiro da hora é desenhado sempre no ângulo exato da hora cheia, sem deslocamento proporcional aos minutos (ex.: às 3:30 ele aponta exatamente o 3).

**Tipo `type` (desafios 4-5)**
- Instrução fixa "Que horas o relógio está marcando?" (`main.js:250`). O relógio já mostra os dois ponteiros (`main.js:265-268`), `#center-dot` fica oculto e os ponteiros não são arrastáveis.
- Dois `<input type="number">` (`#input-hour` min 1 max 12; `#input-minute` min 0 max 59, `index.html:189-191`), digitação por teclado/teclado virtual (`inputmode="numeric"`). Compara `parseInt` com o alvo (`main.js:293-296`); campo vazio dá `NaN`, tratado como erro. Não há tratamento da tecla Enter.

**Feedback** (`finishVerify`, `main.js:311-321`)
- Acerto (hora e minuto certos): `challengeLocked = true`, `HY.playWin()`, `HY.score.correct()`, e `setTimeout(advanceChallenge, 1000)`. Ponteiros ficam verdes (classe `state-correct`) ou campos verdes.
- Erro: `HY.playLose()` e `HY.score.wrong()`; cada parte errada fica vermelha (ponteiro ou campo, que também recebe `shake-anim` por 400 ms, `main.js:304-305`). Sem limite de tentativas: a criança corrige e verifica de novo. No tipo `drag`, ao arrastar de novo o ponteiro volta a `state-neutral` (`main.js:184`); no tipo `type`, as classes de erro permanecem até a próxima verificação.
- Avanço (`advanceChallenge`, `main.js:323`): do 5º desafio vai a `finishTrack`; nos demais incrementa `challengeIdx` e chama `HY.transition.next(loadChallenge)`.

## Conteúdo e dados

Não há banco de palavras nem arrays de conteúdo. Tudo é gerado: hora 1-12 e minutos conforme o tier. O mostrador é SVG de 200x200 (viewBox), centro (100,100), raios constantes em `main.js:7-13` (traço da hora 48, do minuto 76). Tamanho exibido `--clock-size: clamp(200px, 42vw, 300px)` (`index.html:10`). Universo de horários: fácil 24, médio 48, difícil 720.

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | Em `startTrack` (`main.js:67`). |
| `HY.score.startChallenge()` | Fim de `loadChallenge` (`main.js:271`). |
| `HY.score.correct()` / `wrong()` | `finishVerify` (`main.js:315`, `319`), com `playWin`/`playLose`. |
| `HY.elapsed.stopTrail()` | `finishTrack` (`main.js:335`). O painel e o cronômetro são automáticos. |
| `HY.progress` | Automático via wrap de `HY.score`. |
| `HY.stars` | `init`, `getStars`, `trackComplete(currentTrack)` (`main.js:334`), `renderGrid`. Resultado mostra `⭐` repetido + `☆`. |
| `HY.transition.next(loadChallenge)` | Usado (`main.js:329`). O destrave (`challengeLocked = false`) está dentro de `loadChallenge`, ou seja, dentro de `fn`. |
| `.hy-back-btn` | Na tela de jogo (`index.html:170`). |
| `.hy-back-link` | Capa e seleção de trilha. |
| `.hy-instruction` | `index.html:172`. |
| `visual-assets` | Carregado; usa `coverSymbol` 🕐 e herói. O relógio está protegido por `guards`. Sem `data-hy-file`/`data-hy-object` no HTML. |

Foge do padrão: `init` repete `HY.stars.init`; `window.onload` é usado (permitido em Vanilla). Não usa `HY.rand`/`HY.shuffle`. Classe `.game-back-btn` (`index.html:67-71`) é CSS morto.

## Visual

- Fundo gradiente `linear-gradient(160deg, #0a40b5, #48076a)` no `body` (`index.html:23`); texto branco.
- Mostrador creme `#fdf5e6` com borda `#d9b98a`; marcas `#a08256`, longas `#3a2a10`; ponteiros `#1a1a1a`, verdes `var(--hy-green)`, vermelhos `var(--hy-red)`.
- Fontes: Luckiest Guy (`.font-game`, botões, campos) e Nunito (corpo).
- Botão grande laranja 3D `.btn-large` com `var(--hy-orange)`. Modal branco arredondado. Emoji 🕐 na capa, trocado pelo PNG do herói por `visual-assets.js`.
- Animação: `shake-anim` nos campos errados; transição de `stroke` 0,2 s nos ponteiros; fade de `HY.transition`.

## Stack observada

- Estado em variáveis globais (`currentTrack`, `challengeIdx`, `currentChallenge`, `clockState`, `activeDrag`, `challengeLocked`, `main.js:27-32`); funções globais chamadas por `onclick` inline.
- DOM via `getElementById`, `innerHTML` (marcas e números) e atributos SVG; atribuição `onpointerdown` (sobrescreve a cada desafio, sem acumular listeners). Listeners de `pointermove/up/cancel` são adicionados e removidos a cada arraste.
- CSS num único `<style>` do HTML; sem Tailwind. Diferença para os outros: desenho do relógio em SVG com Pointer Events e `touch-action: none`.
- A tela de jogo tem `overflow-y: auto`, mas o `.container` usa `height: 100dvh` e `body` `overflow: hidden`.

## Componentes candidatos a reutilização

- **Relógio analógico SVG** (`buildClockFace`, `pointOnCircle`, `setHandVisual`, `angleFromPointer`, `snapAngle`, `main.js:87-158`). Poderia virar `HY.clock.mount(svg, {onChange})`, útil também para jogos de duração.
- **Par de campos numéricos com estado correto/errado** (`index.html:188-192`, `main.js:293-307`). Sugestão: `HY.inputs.check(fields, expected)`, devolvendo quais campos acertaram e aplicando shake.
- **Modal de resultado com estrelas** (`index.html:200-206`, `main.js:333-344`). Sugestão: `HY.result.show({stars, onContinue})`, hoje duplicado em outros jogos.
- **Sequência fixa de tipos por desafio** (`CHALLENGE_TYPES`) e sorteio com anti-repetição por `HY.rand`.

## Divergências com a documentação existente

- `jogos-mecanicas.md:851+` diz que o horário é mostrado por extenso; o código escreve `Agora são 3:00` numérico (`main.js:237`). `jogos-pedagogia.md` já registra isso.
- `jogos-mecanicas.md` diz que a granularidade "aumenta por trilha"; é verdade só por faixa de 4 trilhas. Dentro de cada faixa as trilhas são idênticas.
- O tier restringe o horário-alvo mas não o encaixe do minuto (fixo em 60 passos), algo que a documentação não menciona.
- A ficha cita arte (casa `HY-Casa1.png`) como objeto; o HTML não usa nenhum objeto, só o herói da capa.

## Riscos e dívidas técnicas

- Sem anti-repetição de horários; trilhas do mesmo ano sem progressão; calibragem por ano pendente.
- Ponteiro da hora não se desloca com os minutos: leitura de "meia hora" fica pedagogicamente imprecisa (3:30 mostra a hora em 3 exato).
- Voltar durante o jogo não zera `activeDrag`/`challengeLocked`; um timeout de 1 s pendente (`advanceChallenge`) pode disparar `loadChallenge` ou `finishTrack` depois de a criança sair da tela.
- Enter não confirma; teclado numérico deve cobrir o relógio em celulares (`overflow` da tela).
- Chamada duplicada de `HY.stars.init`; `const tier` não usado em `loadChallenge` (`main.js:222`); `.game-back-btn` morto; `shuffle.js`/`rand.js` carregados sem uso.
- Acessibilidade: ponteiros arrastáveis sem alternativa de teclado; `aria-label` só nos botões voltar.
