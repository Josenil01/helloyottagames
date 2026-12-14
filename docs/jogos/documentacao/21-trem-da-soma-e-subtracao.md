# Trem da Soma e Subtração

## Identificação
- **Pasta:** `Trem da Soma e Subtracao/` (URL pública; não renomear). Entrada: `index.html` (343 linhas). Lógica: `main.js` (299 linhas). Sem CSS externo do jogo: todo o estilo está em `<style>` (`index.html:9-270`).
- **Nome exibido:** o `<title>` e a capa dizem "Expresso da Matemática" (`index.html:7`, `index.html:285-286`); o nome público da plataforma é "Trem da Soma e Subtração".
- **Stack:** Vanilla JS, sem React, fora do grupo de risco. Estado em variáveis globais (`main.js:19-29`) e DOM manipulado com `innerHTML`/`createElement`. Entra por `window.onload = init` (`main.js:299`).
- **Scripts em ordem** (`index.html:272-275`, `334-341`): `styles/game-viewport.css` e `styles/visual-assets.css`; `utils/visual-manifest.js` e `utils/visual-assets.js` (defer, no `<head>`); depois `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `shuffle.js` → `rand.js` → `main.js`. Não carrega `animations.js` nem `words.js`.
- **Categoria:** Matemática (adição e subtração).
- **Chave de `HY.stars`:** `'trem-soma'` (`main.js:1`).
- **Fonte externa:** Google Fonts "Baloo 2" (`index.html:8`), fora de `/vendor/`.

## Fluxo de telas
Três telas `.screen` e um modal; `changeScreen(id)` (`main.js:111-118`) troca a classe `active`, esconde o `#hy-hud` fora do jogo e toca um clique sonoro.
1. **Capa** `#screen-home` (`index.html:283-290`): título, trem decorativo (`#home-train`, montado em `init`, `main.js:67`), botão "VAMOS LA!" → `changeScreen('levels')` e total de estrelas. O link `← Voltar` (`.hy-back-link`) leva a `../index.html`.
2. **Seleção de trilha** `#screen-levels` (`index.html:293-300`): `renderLevelGrid()` chama `HY.stars.renderGrid('level-grid', { onPlay: startLevel, emoji: () => '🚂', accentColor: '#ef4444' })` (`main.js:97-103`). O botão `← Voltar` (`.hy-back-link`) volta à capa.
3. **Gameplay** `#screen-game` (`index.html:303-321`): `.hy-back-btn` → `changeScreen('levels')`; barra de tempo; trem com a conta; três botões de opção.
4. **Resultado** `#result-modal` (`index.html:325-332`): aparece após **cada** desafio, não só ao fim da trilha (`endLevel`, `main.js:228-264`). O botão único chama `handleModalAction()` (`main.js:266-283`):
   - sucesso e desafio < 5: esconde o modal e `HY.transition.next(startNextChallenge)`;
   - sucesso no 5º desafio: volta à seleção de trilha (`changeScreen('levels')`);
   - falha (tempo): `startLevel(currentTrack)` reinicia a trilha inteira, com novo sorteio.

## Regras e progressão por trilha
Cada trilha sorteia 5 contas de `HY.rand.NUMEROS.filter(CRITERIOS[idx])` (`main.js:123`). Todos os critérios exigem `unknown === 'answer'` (o resultado é sempre a incógnita). "Itens" é a contagem real de elegíveis hoje em `utils/rand.js` (calculada sobre o banco de 91 entradas, 61 com `unknown:'answer'`).

| Trilha | Critério (`main.js:5-16`) | Itens elegíveis |
|---|---|---|
| 1 | soma, `valorMax` ≤ 5 | **4** |
| 2 | soma, ≤ 8 | 9 |
| 3 | soma, ≤ 10 | 13 |
| 4 | soma, ≤ 15 | 15 |
| 5 | subtração, ≤ 10 | 11 |
| 6 | subtração, ≤ 15 | 13 |
| 7 | subtração, ≤ 20 | 20 |
| 8 | soma, ≤ 21 | 28 |
| 9 | soma, ≤ 25 | 29 |
| 10 | subtração, ≤ 28 | 23 |
| 11 | soma, `valorMax` > 20 | 8 |
| 12 | qualquer operação, `valorMax` > 30 | 8 |

- Tempo: 30 s por desafio (`timeLeft = 30`, barra decrescendo 1 s por tique; `main.js:25`, `133-141`).
- Número de opções: sempre 3.
- **Calibragem por ano:** nenhuma foi feita (todas pendentes, conforme `CLAUDE.md`). Os comentários do código ("Soma simples", "Soma mista"…) não separam 1º/2º/3º ano; a trilha 8 (soma até 21) é mais fácil que a 7 em alguns itens, e a 11 repete soma sem subtração. A progressão não é monotônica por ano.
- **Defeito:** a trilha 1 tem apenas 4 itens, então `HY.rand.pick(..., 5)` devolve 4 e o 5º desafio faz `trackChallenges[4]` ser `undefined` → `TypeError` em `loadQuestion` (`main.js:144`). Na prática a trilha 1 não consegue ser concluída.

## Mecânica do desafio
- **Geração** (`loadQuestion`, `main.js:143-173`): lê `{ n1, op, n2 }` do item da vez, monta o trem (`engine-box` + vagões `a`, `op`, `b`, `=`, vagão alvo `?`) e calcula `ans = a ± b`. As opções do pool (`options` em `rand.js`) **não são usadas**: o jogo cria os distratores sozinho, `ans + (aleatório de -4 a +4)` com piso 0, até haver 3 valores distintos em um `Set` (`main.js:156-161`), e embaralha com `sort(() => Math.random() - 0.5)`. Usa `Math.random` e não `HY.shuffle`, embora carregue `shuffle.js`.
- **Resposta:** clique em um dos 3 botões `.opt-btn` (`checkAnswer`, `main.js:175-226`). Não há teclado nem arrastar.
- **Acerto:** trava (`isLocked = true`), para o cronômetro, toca `SFX.correct` + `HY.playWin()` + `HY.score.correct()`. Um `div.flying-num` voa do botão ao vagão `?` (Web Animations, 600 ms); ao terminar preenche o vagão (`.filled`, verde) e, 600 ms depois, chama `endLevel(true)`.
- **Erro:** `SFX.wrong` + `HY.playLose()` + `HY.score.wrong()`; o número voa para baixo girando e some; o botão errado fica com opacidade 0.3 e `disabled`. O desafio **não** trava e o tempo continua; não há limite de erros (a mensagem "muitos erros" em `main.js:258` não corresponde a nenhuma regra).
- **Fim por tempo:** `timeLeft <= 0` → `endLevel(false)`: "Ué, parou?", ícone ⏰, botão "TENTAR DENOVO".
- **Repetição:** `HY.rand.pick` embaralha o pool filtrado e fatia, portanto sem repetição dentro da trilha. Entre execuções da mesma trilha, o sorteio é novo.
- **Estrelas (duas contas paralelas):** no 5º desafio `earned = (tries === 1 && timeLeft > 15) ? 3 : (tries <= 2 && timeLeft > 5) ? 2 : 1` (`main.js:244`), calculado só sobre o **último** desafio (`tries` e `timeLeft` são zerados a cada desafio), gravado em `userData.stars` e exibido no modal. A grade usa `HY.stars.trackComplete(currentTrack)` (`main.js:245`), que calcula 1–3★ de outro jeito (erros e tempo médio da trilha). As duas notas podem divergir.

## Conteúdo e dados
- Banco: `HY.rand.NUMEROS` em `utils/rand.js:59-170`, 91 entradas `{ n1, n2, op, answer, unknown, options, valorMax }`; o jogo só usa as 61 com `unknown:'answer'`. As entradas `unknown:'n1'|'n2'` (parcela oculta) nunca são sorteadas.
- Exemplos: `{ n1:2, n2:3, op:'+', answer:5 }`, `{ n1:10, n2:3, op:'-', answer:7 }`, `{ n1:50, n2:30, op:'-', answer:20 }`.
- Arte: locomotiva em SVG inline `SVG_ENGINE` (`main.js:31-39`) e vagões de CSS. O manifesto visual lista `HY-Trem.png`/`HY-VagaoTrem.png`, mas o jogo não usa nenhum `data-hy-file`/`data-hy-object`.

## Integração com os utilitários HY
| Item | Situação |
|---|---|
| `HY.score.reset` | em `startLevel` (`main.js:127`). |
| `HY.score.startChallenge` | em `loadQuestion` (`main.js:172`) e de novo em `startNextChallenge` (`main.js:289`), ou seja, 2 chamadas a cada desafio a partir do 2º. |
| `HY.score.correct/wrong`, `HY.playWin/playLose` | corretos (`main.js:191-192`, `211-212`). |
| `HY.elapsed.stopTrail()` | chamado em todo `endLevel`, também entre desafios (`main.js:262`). |
| `HY.progress` | automático via wrap de `HY.score`. |
| `HY.stars` | `init`, `renderGrid` e `trackComplete`; mantém também `localStorage` próprio `math_train_v4` (`main.js:21`, `88-95`), com `unlocked` que nenhuma tela lê (o bloqueio real é o de `HY.stars`). |
| `HY.transition.next` | usado só ao passar de desafio (`main.js:272`); o primeiro desafio não faz fade. O destravamento (`isLocked = false`) está dentro de `startNextChallenge`, como o `CLAUDE.md` pede. |
| `.hy-back-btn` / `.hy-back-link` | `.hy-back-btn` na tela de jogo (`index.html:305`); `.hy-back-link` na capa e na seleção (`index.html:284`, `295`). Há um `.hy-back-spacer` na seleção (`index.html:295`) que ali não cumpre função. |
| `.hy-instruction` | **ausente**: o jogo não tem enunciado em texto; a conta é a própria instrução. |
| `#hy-hud` | `changeScreen` o esconde fora do jogo (`main.js:112-113`), redundante com a regra CSS de `elapsed.js`. |
| Visual assets | só carrega os scripts, sem marcar elementos. |

## Visual
Tema céu e campo: fundo `.scenery` fixo (`index.html:32-37`) com gradiente azul, 6 nuvens animadas criadas em `createScenery` (`main.js:70-86`) e faixa de grama. Paleta própria Tailwind-like (`--primary #3b82f6`, `--secondary #f59e0b`, `--success #22c55e`, `--danger #ef4444`), **não** usa os tokens `--hy-*`. Fonte Baloo 2. Vagões azuis (operador cinza, alvo tracejado), locomotiva vermelha em SVG. Animações: `bounce` nos vagões, `move` nas nuvens, voo do número, `transition` no vagão preenchido. Botões "3D" feitos com `box-shadow` próprio, não `.btn-3d`.

## Stack observada
Vanilla puro, estilo em `<style>` único, `onclick` inline no HTML e atribuições `btn.onclick` no JS. Áudio próprio por `AudioContext` (`main.js:41-61`) criado no carregamento, além de `HY.playWin/playLose` (os dois sons tocam juntos). Não usa Tailwind, ao contrário dos jogos de teclado/sílabas. Sorteio e embaralho sem `HY.shuffle`. `body{overflow:hidden}` e `.container{height:100vh}`.

## Componentes candidatos a reutilização
- **Opções numéricas com voo até a lacuna** (`checkAnswer`, `main.js:175-226`): padrão de resposta por clique com animação até o alvo. Interface sugerida: `HY.fly(fromEl, toEl, { ok, onDone })`.
- **Gerador de distratores numéricos** (`main.js:156-161`): `HY.rand.numericOptions(answer, n, spread)` com piso e sem duplicata; aproveitaria Mercado Alien, Matemática Pirata e outros.
- **Vagões/trem de conta** (`loadQuestion`): "equação em blocos" reutilizável por jogos de sequência.
- **Modal de resultado por desafio** (`#result-modal`) e **cronômetro com barra** (`startTimer`): hoje cada jogo reimplementa.
- **Cenário animado de céu/grama** (`createScenery`).

## Divergências com a documentação existente
- `jogos-mecanicas.md`/ficha 21 dizem "resultado desconhecido nas primeiras trilhas" e que a incógnita varia: o código filtra **todas** as 12 trilhas por `unknown === 'answer'`; o resultado é sempre a incógnita e as 30 entradas com parcela oculta do banco ficam sem uso.
- A ficha diz "cronômetro", mas não diz que o tempo vale por desafio (30 s) e que o estouro reinicia a trilha toda.
- A ficha alerta que `pick` pode devolver menos de 5 itens; o código confirma e o caso é concreto na trilha 1 (4 itens), com falha de execução.
- A progressão descrita ("somas até 5, 8, 10 e 15; subtrações até 10, 15 e 20; retomadas…") confere nas trilhas 1-7, mas a trilha 8 é "soma ≤ 21", a 9 "soma ≤ 25", a 10 "subtração ≤ 28" e as 11-12 usam `valorMax > 20/30`.
- A ficha cita `HY-Trem.png`/`HY-VagaoTrem.png` como arte; o jogo desenha o trem em SVG/CSS.

## Riscos e dívidas técnicas
1. **Trilha 1 quebra no 5º desafio** (4 itens elegíveis; `main.js:123`, `144`). Resolver aumentando o pool ou o critério (ex.: `valorMax <= 6`), ou fazendo `pick` completar a trilha.
2. Trilhas 11 e 12 têm 8 itens cada: repetição alta entre execuções.
3. Estrelas duplicadas e inconsistentes (`earned` do último desafio × `HY.stars`); `userData.unlocked` morto.
4. `HY.score.startChallenge` é chamado duas vezes por desafio (sem efeito prático além de reiniciar o relógio).
5. `HY.elapsed.stopTrail()` toda vez que o modal abre, mostrando "Total" no meio da trilha.
6. Falha por tempo reinicia a trilha inteira (punição pesada para 1º ano), com mensagem sobre "muitos erros" que não existe.
7. Resposta errada não bloqueia e não há limite; clique rápido em vários erros lança vários `flying-num`.
8. Sem enunciado `.hy-instruction`; sem leitura para quem não sabe ler a conta.
9. Dependência de fonte externa (Google Fonts) e `AudioContext` criado antes de gesto do usuário (aviso de autoplay).
10. `closeModal()` é código legado sem uso (`main.js:294-298`); cores e botões ignoram `--hy-*`.
