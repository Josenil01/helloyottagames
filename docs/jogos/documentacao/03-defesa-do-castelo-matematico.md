# Defesa do Castelo Matemático

## Identificação

- **Pasta:** `Defesa do Castelo Matematico/` (URL pública, não renomear). Entrada: `index.html` (430 linhas, com ~330 de CSS inline) e `main.js` (438 linhas).
- **Stack:** Vanilla JS (sem React; **fora do grupo de risco**). Estado em variáveis globais de módulo; DOM por `innerHTML`/`createElement`; handlers inline `onclick="changeScreen('levels')"` e `onclick="handleModalAction()"` (`index.html:382, 399, 419`). `window.onload = init` (`main.js:438`).
- **Categoria:** Matemática (adição e subtração de pequenos números).
- **Chave HY.stars:** `'defesa-castelo'` (`main.js:1`). Há ainda um segundo armazenamento próprio em `localStorage` (`SKEY = 'math_castle_cannon_v3'`, `main.js:30`).
- **Scripts e CSS em ordem:** `styles/game-viewport.css`, Google Fonts (Baloo 2), `<style>` inline, `styles/visual-assets.css`, (`defer`) `utils/visual-manifest.js` e `utils/visual-assets.js`; no fim do `<body>`: `utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `main.js`. Sem `shuffle.js`/`rand.js` (usa `Math.random` e `sort`).
- **Telas (`.screen`, só uma com `.active`):** `screen-home`, `screen-levels`, `screen-game`, mais o modal `#result-modal`.

## Fluxo de telas

`changeScreen(id)` (`main.js:154-166`) esconde o HUD, para o timer, troca a classe `.active`, e na tela `levels` redesenha a grade e os totais.

- **Home** (`index.html:377-384`): botão "DEFENDER!" -> `changeScreen('levels')`. Voltar `<a class="hy-back-link btn-back" href="../index.html">`. Mostra `⭐ N/36` (`#total-stars`).
- **Levels** (`:387-394`): "Selecione a Torre"; grade = `HY.stars.renderGrid('level-grid', {onPlay: startLevel, emoji: '🏰', label: 'Torre N', accentColor: '#f59e0b'})` (`main.js:145-152`). Voltar (`hy-back-link stat-badge` + `hy-back-spacer`) = `changeScreen('home')`.
- **Game** (`:397-410`): `startLevel(i)` (`main.js:168-193`) zera estado, `HY.score.reset()`, `changeScreen('game')`, `setupChallenge()`, `loadQuestion()`, `startTimer()`. Voltar `.hy-back-btn` = `changeScreen('levels')` (para o timer; abandona a trilha).
- **Fim de desafio -> modal** (`endLevel`, `main.js:363-400`): **cada um dos 5 desafios abre o modal** ("Vitoria!/Trilha Completa!/Derrota!"). Botão `handleModalAction` (`:402-413`): derrota -> `startLevel(currentTrack)` (**recomeça a trilha inteira do desafio 1**); vitória intermediária -> `HY.transition.next(startNextChallenge)`; vitória do 5º -> `changeScreen('levels')`. Rótulos: "RECONSTRUIR", "PROXIMO DESAFIO", "PROXIMA TRILHA" (na trilha 12, "MENU"). O texto "PROXIMA TRILHA" volta à lista, **não inicia a próxima trilha**.

## Regras e progressão por trilha

12 trilhas ("torres") x 5 desafios. Cada desafio tem **3 contas** consecutivas e 3 zumbis; cada conta certa derruba um zumbi (`CALCS_PER_CHALLENGE = 3`). `LEVELS` (`main.js:3-28`) tem 60 triplas `[a, op, b]`, 5 por trilha; a 1ª conta do desafio é a do `LEVELS`, as outras duas são geradas por `buildChallengeCalcs` (`:54-76`) sorteando `a` e `b` entre o mínimo e o máximo dos 5 itens da trilha para a mesma operação (subtração exige `b < a`; não repete conta).

| Trilha | Ano (alvo CLAUDE.md) | Operação e faixas em `LEVELS` |
| --- | --- | --- |
| 1 | 1º | soma, parcelas 1-3 (resultado <= 4) |
| 2 | 1º | soma, parcelas 2-5 (<= 8) |
| 3 | 1º | soma, 1-7 (<= 9) |
| 4 | 1º | soma, 2-9 (<= 12) |
| 5 | 2º | subtração, minuendo 6-10, subtraendo 2-4 |
| 6 | 2º | subtração, minuendo 7-11, subtraendo 3-6 |
| 7 | 2º | subtração, minuendo 9-13, subtraendo 4-7 |
| 8 | 2º | subtração, minuendo 10-15, subtraendo 5-8 |
| 9 | 3º | soma, 5-12 (resultado até 18) |
| 10 | 3º | subtração, minuendo 14-18, subtraendo 6-9 |
| 11 | 3º | soma, 6-14 (até 21) |
| 12 | 3º | mista: subtração 16-20 (7-11) e soma 15-17 (8-9, até 26) |

A progressão por trilha é crescente nas faixas numéricas, mas **nenhuma trilha foi calibrada formalmente por ano** (calibragem pendente neste jogo). Nem o 1º ano tem multiplicação: só soma/subtração; do 2º ao 3º ano não há dezenas completas nem vai-um explícito.

Pressão: o tempo de cada desafio é 100 unidades que caem a cada 150 ms (`startTimer`, `main.js:195-213`): `timeLeft -= (0.5/3) * BASE_SPEED(1.5) * approachSpeed`, isto é, ~60 s sem acertos. A cada zumbi derrubado `approachSpeed *= 1.5` (1x, 1,5x, 2,25x). O tempo vale para as 3 contas e **pausa durante o disparo** (`isLocked`). Não há variação de tempo por trilha.

## Mecânica do desafio

- **Pergunta:** `loadQuestion` (`main.js:221-249`) monta uma "parede" com `a op b = ?` (pedras `.stone`, alvo `#target-stone`).
- **Alternativas:** 3 escudos `.shield-btn`: resposta + 2 distratores `max(0, ans + (-3..+3))` sem repetição (`Set`); ordem aleatória por `sort(() => Math.random()-0.5)`. Só clique (sem teclado numérico/arrastar).
- **Acerto** (`checkAnswer`, `:251-284`): trava (`isLocked`), `SFX.correct()` (WebAudio próprio) + `HY.playWin()` + `HY.score.correct()`, `HY.progress.show(challengeInTrack + (lastCalc?1:0), 5)`, a pedra alvo fica verde com o número, e `animateCannonShot` (`:286-361`): canhão gira -14º, bala em arco parabólico por `requestAnimationFrame` (800 ms) até o zumbi da vez, o zumbi ganha `.defeated` (1,5 s). Se não é a última conta: `approachSpeed *= 1.5` e, após 700 ms, `HY.transition.next(() => { calcIdx++; isLocked = false; loadQuestion(); })` (destrava dentro de `fn`, como manda o CLAUDE.md). Na 3ª conta: 1,5 s depois `endLevel(true)`.
- **Erro:** `tries++`, `SFX.wrong()`, `HY.playLose()`, `HY.score.wrong()`, o grupo de zumbis cresce (`wolfScale += 0.4`, sem limite), escudo fica opaco 0,3 e desabilitado, e **`timeLeft -= 20`** (~12 s, 20% do desafio). Os zumbis avançam proporcionalmente (`right = (100 - timeLeft) * 0.7 %`).
- **Derrota:** `timeLeft <= 0` -> `destroyCastle` (castelo `.destroyed` 1 s) -> `endLevel(false)`.
- **Estrelas (locais):** `earned = tries === 0 ? 3 : tries === 1 ? 2 : 1`, **calculado só com os erros do 5º desafio** (`tries` é zerado a cada desafio; `startNextChallenge:416`), e salvo em `userData.stars[currentTrack]` (`:376`). O `HY.stars.trackComplete` (3 estrelas por erros totais da trilha e tempo, `stars.js`) é chamado em paralelo (`:375`).
- **Repetição:** não existe banco por sorteio: a 1ª conta é sempre a mesma por posição; só as contas 2 e 3 variam.

## Conteúdo e dados

- `LEVELS`: 60 triplas fixas locais (exemplo: `[2,'+',1]`, `[20,'-',11]`). Operandos até 20 (soma gerada chega a 26 na trilha 12). Sem uso de `utils/words.js`.
- Cenário: nuvens criadas por JS (`createScenery`, 5 `div.cloud` com tamanho/duração aleatórios), chão `.ground`, castelo em **SVG inline** (`index.html:354-362`), canhão (PNG), 3 zumbis (PNG).
- Textos do modal em português sem acentos ("Vitoria", "PROXIMO", "RECONSTRUIR", "Os zumbis invadiram!").

## Integração com os utilitários HY

- **score:** `reset` em `startLevel` (`:175`); `startChallenge` ao fim de `loadQuestion` (`:248`), **uma vez por conta (3 por desafio)**; `playWin+correct` (`:259-260`); `playLose+wrong` (`:273-274`). Observação: como a pontuação/velocidade é por conta, a barra de etapas é corrigida manualmente com `HY.progress.show(...)` (`:262`).
- **elapsed:** `HY.elapsed.stopTrail()` é chamado em **todo** `endLevel` (`:398`), inclusive nos desafios intermediários. Como só `HY.score.reset()` reinicia o cronômetro (`elapsed.js:316-324`) e `startNextChallenge` não chama `reset`, o selo ⏱ fica parado em "Total" depois do 1º desafio e `getTotal()` guarda só o tempo até o 1º desafio. O HUD `#hy-hud` é ligado/desligado por `changeScreen` (`:155-156`).
- **progress:** manual via `HY.progress.show` (o wrapper automático conta cada `correct()` = cada conta, e é sobrescrito).
- **stars:** `init` (`:1`), `renderGrid` (`:146`), `trackComplete` (`:375`); duplicado por `userData` (localStorage), usado para `⭐ N/36` (`:139-143`).
- **transition:** usado nas contas (`:349`) e entre desafios (`:409`). Os destravamentos ficam dentro de `fn`. `startNextChallenge` sempre chama `HY.score.startChallenge` (via `loadQuestion`), então o fade-in de fallback também dispara.
- **`.hy-back-btn`** no gameplay (`index.html:399`); **`.hy-back-link`** em home e seleção; `.hy-back-spacer` na seleção (`:389`). O cabeçalho do jogo (`.hud`, `index.html:398`) fica com o botão só.
- **`.hy-instruction`: ausente.** O desafio não tem frase de instrução (só a conta e a pergunta implícita "?").
- **visual-assets:** `data-hy-object="defense-cannon"` e `zombie-girl|redhead|cap` (`index.html:364, 370-372`).
- **Áudio:** além de `HY.playWin/playLose`, o jogo cria seu próprio `AudioContext` e toca tons com osciladores (`:89-107`).

## Visual

- **Tema:** castelo medieval contra zumbis, céu azul claro (`#bae6fd`) com nuvens animadas, chão verde, castelo cinza em SVG, canhão PNG (`HY-Canhao.png`) à esquerda; zumbis à direita (`#wolf-pack`, ids antigos de "lobos" mantidos).
- **Paleta própria** (`index.html:10-19`): pedra `#64748b`, ouro `#f59e0b`, sucesso `#22c55e`, perigo `#ef4444`, madeira `#78350f`, botões laranja `#ea580c`. Escudos brancos com borda dourada e cantos arredondados em "escudo".
- **Fonte:** Baloo 2 (`index.html:8`).
- **Imagens:** `HY-Canhao.png`, `HY-Zumbi.png`. **As três chaves** `zombie-girl`, `zombie-redhead` e `zombie-cap` apontam **para o mesmo arquivo `HY-Zumbi.png`** no manifesto, ou seja, os zumbis ficam visualmente idênticos (o desenho "distinto" só existe nas fontes Blockie). Capa do jogo: `HY-Castelo.png` no manifesto, mas a tela inicial usa emojis 🏰 e ⚔️ no texto.
- **Animações:** `move` (nuvens), `fire-recoil`, `explode-wolves` (zumbi voa e gira 1080º), `shake-destroy` (castelo cai), escala crescente dos zumbis a cada erro.

## Stack observada

- Vanilla com globais (`userData`, `currentLevel`, `currentTrack`, `challengeInTrack`, `timeLeft`, `timerInterval`, `isLocked`, `tries`, `wolfScale`, `calcIdx`, `approachSpeed`, `challengeCalcs`).
- CSS e HTML na mesma página (`<style>` de ~300 linhas), sem arquivo `.css`; sem Tailwind.
- Handlers `onclick` inline + `btn.onclick`; `setInterval` 150 ms e `requestAnimationFrame`.
- Difere dos outros jogos: dois sistemas de persistência (sessionStorage de `HY.stars` e localStorage próprio), SFX próprio, cena com elementos posicionados fora do fluxo (castelo, zumbis, bala), modal por desafio, timer de ~60 s por desafio.

## Componentes candidatos a reutilização

- **Modal de resultado** (`#result-modal`, `endLevel`/`handleModalAction`): título, estrelas, mensagem e botão de ação; serve a qualquer jogo. Sugestão: `HY.modal.show({title, stars, msg, label, onAction})`.
- **Barra/medidor de tempo com penalidade e pausa** (`startTimer`, `timeLeft`, `isLocked`): `HY.timer` já existe em `utils/timer.js`; unificar com `HY.timer.create({duration, onTick, onEnd})`.
- **Tiro parabólico do canhão** (`animateCannonShot`): efeito reutilizável (também em Matemática Pirata / canhões). Sugestão: `HY.fx.arc(from, to, {duration, height})`.
- **Gerador de contas por faixa da trilha** (`buildChallengeCalcs`): `HY.rand.pickByTrack` já cobre parte; extrair `HY.math.makeCalcs(items, n)`.
- **Gerador de distratores numéricos** (`ans±3`, sem repetição, não negativo): comum a vários jogos de matemática.
- **Cenário de nuvens animadas** (`createScenery`) e **SFX com osciladores** (`SFX.correct/wrong/shot`): mover para `utils/`.
- **Trilha de estrelas duplicada (`userData`)**: eliminar em favor de `HY.stars`.

## Divergências com a documentação existente

- A ficha (`03-...md`/`jogos-mecanicas.md`) diz "Escolha do resultado entre alternativas, cronômetro e animação de disparo" e "3 zumbis distintos": o código tem 3 zumbis, mas o manifesto os mapeia para o mesmo PNG; a distinção visual não existe com os PNGs atuais.
- A ficha diz "duração cerca de 60 s sem acertos": confirmado pelo cálculo (400 ticks x 150 ms).
- A ficha de pedagogia diz "adições nas trilhas 1-4, subtrações em 5-8 e alternância posterior, com números maiores": confirmado; as trilhas 9 e 11 são só soma, a 10 só subtração e a 12 mista.
- "Cada conta certa faz o canhão acertar o próximo zumbi" e "restantes 50% mais rápido, acumulativo": confirmado (`SPEEDUP_PER_ZOMBIE = 1.5`).
- A ficha não menciona o **modal após cada desafio** nem que a derrota reinicia a trilha no desafio 1, nem a penalidade de -20 de tempo por erro, nem o armazenamento paralelo em localStorage (`math_castle_cannon_v3`).
- O texto de ajuda de telemetria cita "alternativas apresentadas": sim, 3 valores ordem aleatória.

## Riscos e dívidas técnicas

- **Cronômetro ⏱ parado após o 1º desafio** (`stopTrail` em todo `endLevel`, sem novo `reset`): `⏱ Total` fica congelado e `HY.elapsed.getTotal()` é inexato; também o 3★ de `HY.stars` usa o tempo desde o último `reset` (início da trilha), o que não é afetado, mas a exibição sim.
- **Estrelas locais só do 5º desafio** (`tries` zerado por desafio), divergindo de `HY.stars` (erros de toda a trilha); o contador `⭐ N/36` (localStorage) pode discordar dos cartões (sessionStorage).
- **Botão "PROXIMA TRILHA"** não inicia a próxima trilha (volta à seleção).
- **`AudioContext` criado no carregamento** (`:89`) sem `resume()`: em navegadores com política de autoplay os tons podem ficar mudos até um gesto; `new (window.AudioContext || webkitAudioContext)()` pode lançar em ambientes sem áudio, derrubando o script.
- **Derrota recomeça a trilha inteira** (`handleModalAction`): pode ser frustrante para o 1º ano; talvez deva repetir só o desafio.
- **Distratores `ans ± 3`** com `max(0, ...)` podem coincidir ao fundo (resposta 0-2) e o laço usa `Set` até 3 valores: seguro, mas gera alternativas muito próximas.
- **`wolfScale` sem limite** (cada erro +0,4): com muitos erros os zumbis saem da tela/cobrem o cenário.
- **Área segura/layout:** cena com `position:absolute` fora da raiz do jogo (`#castle-container`, `#wolf-pack`, `.ground`), `body{overflow:hidden}` e `.container{height:100vh}`; a regra de área segura do `elapsed.js` não encaixa esses elementos (CLAUDE.md pede não posicionar assim). Em celulares o castelo (180 px) e os zumbis (3 x 84 px) disputam espaço com a parede de contas.
- **Sem instrução** (`.hy-instruction`) e **textos sem acento** ("Vitoria", "PROXIMO", "Matematico" no `<title>`), contra a convenção do projeto.
- **Handlers inline** e globais dificultam testes; `window.onload = init` (permitido em Vanilla, ao contrário do React).
- IDs/classes legados ("wolf") mantidos para zumbis (confusão de manutenção); `.cannon-ball` e `#flash` aparecem em coordenadas de tela com `position: fixed`.
