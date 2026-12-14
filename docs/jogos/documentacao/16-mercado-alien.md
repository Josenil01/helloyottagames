# Mercado Alien (título na página: "Aliens Comparadores - < = >")

## Identificação
- **Pasta:** `Mercado Alien/`; entrada `index.html` (259 linhas); lógica em `main.js` (313 linhas). Sem CSS externo do jogo: o estilo está em `<style>` (`index.html:9-120`) mais classes Tailwind.
- **Stack:** Vanilla JS (não é do grupo de risco). Tailwind via CDN (`index.html:7`), fontes Luckiest Guy e Quicksand via Google Fonts (`index.html:8`).
- **Scripts em ordem:** `cdn.tailwindcss.com` (`:7`) → `../utils/visual-manifest.js` e `../utils/visual-assets.js` (ambos `defer`, no `<head>`, `:124-125`) → `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` (`:252-256`) → `main.js` (`:257`). Também `../styles/visual-assets.css` (`:123`). Não carrega `game-viewport.css`.
- **Categoria:** Matemática (comparar números e somas com `<`, `=`, `>`).
- **Chave de HY.stars:** `'mercado-alien'` (`main.js:1`).
- **Nome ativo:** ficha chama o jogo "Mercado Alien"; a UI exibe "ALIENS COMPARADORES" (`index.html:134`).

## Fluxo de telas
Telas são `div.screen`; `showScreen(id)` (`main.js:32-42`) esconde todas, mostra a alvo, esconde `#screen-transition` e os dois modais, para o timer, e mostra/esconde `#hy-hud` (só visível em `screen-game`). Chama `renderLevelsGrid()` ao entrar em `screen-levels`.
1. **Capa** `#screen-start` (`index.html:132-141`): `.hy-back-link` para `../index.html`; botão "INICIAR MISSÃO" → `showScreen('screen-mode')`.
2. **Modo** `#screen-mode` (`:144-159`): dois cartões, `setMode('infantil')` / `setMode('fundamental')` (`main.js:45-48`) gravam `gameMode` e vão para `screen-levels`. Link "Voltar para o Menu" (`.hy-back-link`) → `screen-start`.
3. **Trilhas (Planetas)** `#screen-levels` (`:162-171`): `HY.stars.renderGrid('levels-grid', {onPlay: startLevel, emoji: ()=>'👽', accentColor:'#06b6d4'})` (`main.js:50-56`). Botão "← Voltar" (`.hy-back-link`) → `screen-start` (pula a tela de modo).
4. **Gameplay** `#screen-game` (`:174-215`): `startLevel(idx)` (`main.js:58-66`) zera fase e escudos, `HY.score.reset()`, mostra a tela e chama `generateProblem()`. O `.hy-back-btn` chama `quitGame()` (`main.js:303`) → para timer e vai para `screen-levels`.
5. **Transição** `#screen-transition` (`:218-226`): após a 5ª missão, `startTransition()` (`main.js:258`) mostra por 2 s um OVNI animado (`.travel-anim`) e planeta aleatório de `planets`.
6. **Resultado:** `showWinModal()` (`main.js:276`) → `#win-modal` ("SETOR LIMPO!"; na trilha 12 "GALÁXIA SALVA!" com botão "MENU PRINCIPAL" → `screen-levels`). Nas demais, "PRÓXIMO SETOR" → `handleNextLevelClick()` (`:297`) vai direto para a trilha seguinte (`startLevel(activeLevelIdx+1)`), sem passar pela seleção.
7. **Game over:** `#game-over-modal` ("ENERGIA ESGOTADA!") com `retryLevel()` (`:68`), que reinicia a mesma trilha.

## Regras e progressão por trilha
Config `levels` (`main.js:4-17`): 12 planetas, sempre 5 missões (`count: 5`). `range` e `time` são os parâmetros; `complex` liga expressões de soma.

| Trilha | Planeta | range | complex | tempo (s) |
|---|---|---|---|---|
| 1 | Marte | 10 | não | 15 |
| 2 | Vênus | 15 | não | 15 |
| 3 | Júpiter | 20 | não | 14 |
| 4 | Saturno | 25 | não | 14 |
| 5 | Netuno | 30 | não | 13 |
| 6 | Urano | 35 | não | 12 |
| 7 | Plutão | 40 | sim | 12 |
| 8 | Nebulosa | 45 | sim | 11 |
| 9 | Andrômeda | 50 | sim | 10 |
| 10 | Buraco Negro | 60 | sim | 9 |
| 11 | Quasar | 80 | sim | 8 |
| 12 | Infinito | 100 | sim | 7 |

- **Calibragem por ano:** nenhuma trilha foi calibrada (CLAUDE.md: demais jogos pendentes). A progressão é linear e contínua em 12 passos, sem marcos nos limites 4/8/12.
- O modo (`infantil`/`fundamental`) só altera o apoio visual (ver abaixo); não muda `range`, tempo nem escudos.
- 3 escudos (🔋) por tentativa de trilha; ao zerar, game over.

## Mecânica do desafio
- **Geração** (`generateProblem`, `main.js:85-116`), sem pool nem `HY.rand`; tudo com `Math.random`:
  - Se `config.complex && Math.random() > 0.6` (40%): soma vs número. `n1 = rand(0..range/2-1)+5`, `n2 = rand(1..10)`, `v1 = n1+n2`, exibido como `"n1+n2"`; `v2 = rand(0..range-1)+10`. Com isso `v2` pode chegar a `range+9` e `v1` a `range/2+14`: ou seja, valores além do `range` nominal e piso de 10 em `v2`.
  - Senão: dois números puros de 1 a `range`; com 15% de chance `v2 = v1` (para o "=").
  - `correct` é `<`, `=` ou `>` por comparação de `v1`/`v2` (`:106-109`).
- **Resposta:** botões `<`, `=`, `>` (`.op-btn`, `index.html:209-211`, `onclick="checkAnswer('...')"`) e atalhos de teclado (`main.js:309-313`): `<` ou `,`; `=` ou `Enter`; `>` ou `.`.
- **Verificação** (`checkAnswer`, `:161-196`): bloqueado por `canInteract`. Acerto: slot fica verde com `.correct-anim`, `HY.playWin()`, `HY.score.correct()`, após 1200 ms `nextPhase()`. Erro: `HY.playLose()`, `HY.score.wrong()`, painel balança (`.shake-anim`), perde um escudo (`updateShieldsUI`), após 800 ms ou game over ou libera de novo com timer reiniciado. O mesmo desafio permanece até acertar ou zerar escudos.
- **Timer** (`resetTimer`, `:198-214`): intervalo de 100 ms diminui `timeLeft` (0-100%) de `100/time*100`; barra muda de cor (verde >50, amarelo >20, vermelho). Ao zerar, `handleTimeOut()` (`:228-246`): balança o painel, perde 1 escudo, e reinicia o timer no mesmo desafio. **Não chama `HY.score.wrong()`** (a expiração não conta como erro em score/estrelas).
- **Ajuda visual (modo infantil):** só se `v1 <= 30 && v2 <= 30` (`:135`): dois grupos de ícones (um emoji aleatório de `alienIcons`) com `v1` e `v2` unidades. Em somas, `v1` é o resultado, então o grupo mostra a soma total contada. Acima de 30 não há ajuda.
- **Repetição:** nada impede o mesmo par de repetir (sorteio independente a cada missão).
- **Transição entre desafios:** `HY.transition.next(generateProblem)` (`:250`).

## Conteúdo e dados
Tudo gerado em tempo de execução; não usa `utils/words.js`. Dados locais: `levels` (12 itens), `planets` (10 emojis, `:29`; 🌑 aparece duas vezes), `alienIcons` (👽 👾 🤖 👻 🐙, `:30`). Exemplos de desafio: `7 ? 12`; na trilha 9, `18+6 ? 33`.

## Integração com os utilitários HY
- `HY.stars.init('mercado-alien')` (`:1`); `renderGrid` (`:50`); `HY.stars.trackComplete(activeLevelIdx)` e `getUnlocked()` em `showWinModal` (`:277-278`).
- `HY.score.reset()` em `startLevel` (`:61`); `startChallenge()` ao fim de `renderPhase` (`:158`) (padrão); `correct()`/`wrong()` em `checkAnswer`. Timeout fora do padrão (sem `wrong()`).
- `HY.elapsed.stopTrail()` no `showWinModal` (`:294`). `progress.js`/`stars.js` automáticos via wrap do score.
- `HY.transition.next` usado na troca de missão; mas o destravamento (`canInteract = true`) acontece dentro de `renderPhase`, que roda no `fn` (conforme o padrão).
- `.hy-back-btn` na tela de jogo com `aria-label="Voltar"` e `.hy-back-spacer` (`index.html:177`). `.hy-back-link` na capa, modo e trilhas (`:133,158,165`).
- **Falta/foge do padrão:** o enunciado do gameplay não existe (não há instrução em texto, só o painel `? `), portanto não há `.hy-instruction`; `data-hy-file`/`data-hy-object` ausentes: apesar de carregar `visual-assets.js`, o jogo usa só emojis (a ficha cita HY-Alienigena/Foguete/Carrinho, que o HTML/JS não referenciam). Após um erro, o desafio é refeito só com `resetTimer()` (`:191`), sem novo `HY.score.startChallenge()`, então o bônus de velocidade da resposta certa conta desde a primeira apresentação.
- Cabeçalho do gameplay (`index.html:176-187`) tem `#level-title`, `#phase-counter` ("MISSÃO n / 5") e `#shields-ui`; o painel `#hy-hud` é escondido/mostrado por `showScreen`.

## Visual
- Tema espacial escuro: fundo `#020617`, gradientes `slate-900 → black`, ciano/roxo/verde; painel arredondado `rounded-[4rem]`. Fundo estrelado `.stars` (radial-gradient fixo, opacidade 0,05, `z-index:-1`, `index.html:109-119`).
- Fontes: Luckiest Guy (`.font-game`) e Quicksand.
- Imagens: nenhuma PNG; emojis 🛸 👽 🧠 👾 🪐 🔋 🪫 💥. Sem SVG.
- Animações CSS: `correct-flash`, `shake`, `saucer-float` (OVNI da capa), `travel` (transição). Hover/active nos `.op-btn`.

## Stack observada
- Estado em variáveis globais `let` (`main.js:19-27`); funções globais chamadas por `onclick` inline.
- DOM manipulado com `innerText`/`innerHTML`/`createElement`; classes Tailwind longas repetidas como string (o slot do operador tem a mesma string 3 vezes, `:121,172,181`).
- `showWinModal` sobrescreve `btn.onclick` e o HTML também tem `onclick="handleNextLevelClick()"` (redundante).
- Diferenças: usa Tailwind CDN em jogo vanilla; `window.addEventListener('keydown')` global; `<title>` não bate com o nome público.

## Componentes candidatos a reutilização
- **Barra de tempo por desafio** (`#timer-bar` + `resetTimer/stopTimer/updateTimerUI`, `main.js:198-232`): sugestão `HY.timerBar.start(ms, onTimeout)`; `utils/timer.js` já existe, ver se cobre.
- **Escudos/vidas** (`shields`, `updateShieldsUI`, game over modal): `HY.lives.init(n, {onEmpty})`.
- **Comparador de três símbolos** (`.op-btn` + slot): reutilizável por qualquer jogo de comparação (ex.: Mercado Maior ou Menor): `HY.compareSymbols`.
- **Transição de planeta** (`startTransition`): animação de viagem entre trilhas.
- **Grade de trilhas:** já é `HY.stars.renderGrid`.
- **Modal de vitória/game over:** padrão repetido em vários jogos.

## Divergências com a documentação existente
- A ficha lista arte `HY-Alienigena.png`, `HY-Foguete.png`, `HY-Carrinho.png`; o código não usa nenhuma imagem (só emojis).
- `jogos-mecanicas.md` diz que a expressão passa a existir "na trilha 7": confirmado (`complex: true` de Plutão em diante), mas é sorteada (40%) e não garantida.
- A documentação cita "modos de apresentação": só existe `infantil` vs `fundamental`, e a diferença é apenas a ajuda visual (condicionada a valores ≤30).
- Confirmado: range 10-100 e tempo 15-7 s; a geração excede o `range` nominal (documentado na pedagogia).

## Riscos e dívidas técnicas
- Timeout não conta como erro em `HY.score`/estrelas; perde escudo mas não a pontuação, e o timer reinicia infinitamente se escudos restam.
- Em trilhas complexas, `v2 = rand(range)+10` quebra o `range` e torna o desafio mais fácil de prever (números sempre ≥10); `n1+n2` nunca é < 6.
- `handleNextLevelClick` (`:297`) incrementa `activeLevelIdx` sem checar o limite; na trilha 12 o `onclick` é trocado por `showScreen`, mas o atributo inline do HTML continua `handleNextLevelClick`, só sobrescrito em `showWinModal`.
- `Enter` aciona `=`: pode disparar resposta ao pressionar Enter em botões focados (clique + keydown, bloqueado só por `canInteract`).
- `showScreen` mexe em `#hy-hud` por `style.display`, em paralelo à lógica de `html.hy-playing` do `elapsed.js` (redundância herdada).
- Acessibilidade: botões `<`/`>` sem `aria-label`; símbolo em texto cru no HTML (`<`, `>` não escapados em `index.html:209,211`: funciona no browser, frágil).
- Emojis dependem da fonte do sistema; Tailwind e Google Fonts vindos de CDN externos (requer rede).
- Timers (`setInterval`, `setTimeout` de 1200/800/600 ms) não são cancelados ao sair da tela de jogo no meio de um acerto: `quitGame()` chama `stopTimer()`, mas o `setTimeout(nextPhase)` pendente pode gerar o próximo problema na tela de trilhas.
