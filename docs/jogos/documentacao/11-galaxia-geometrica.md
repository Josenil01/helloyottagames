# Galáxia Geométrica

## Identificação

- **Pasta:** `Galáxia da Matemática/` (nome público: Galáxia Geométrica; URL pública, não renomear). Entrada: `index.html` (299 linhas).
- **Stack:** Vanilla JS (não é do grupo de risco React+Babel).
- **Arquivos da pasta:** `index.html` (299), `geometry.js` (304, UI e pilotagem), `geometry-core.js` (58, regras puras), `geometry-score.js` (12, pontuação própria), `geometry.css` (70), `geometry.test.cjs` (124, teste Node sem navegador), `main.js` (287, **legado aritmético, não carregado**).
- **Scripts carregados, em ordem** (`index.html:128-129`, `292-297`):
  `../utils/visual-manifest.js` (defer) → `../utils/visual-assets.js` (defer) → `../utils/audio.js` → `geometry-score.js` → `../utils/elapsed.js` → `../utils/stars.js` → `geometry-core.js` → `geometry.js`.
  CSS: `../styles/game-viewport.css`, `<style>` inline (herdado do jogo antigo, `index.html:9-123`), `geometry.css`, `../styles/visual-assets.css`. Fontes Google: Luckiest Guy e Quicksand (`index.html:8`).
- **Não carrega** `score.js`, `progress.js`, `shuffle.js`, `rand.js`. `geometry-score.js` define o próprio `HY.score` antes de `elapsed.js` e `stars.js`, que o encapsulam (wrap).
- **Categoria:** Matemática/Lógica (reconhecimento de figuras planas).
- **Chave de `HY.stars`:** `galaxia-geometrica` (`geometry.js:303`). O `main.js` legado usava `galaxia-matematica` (`main.js:1`); não é executado, então não há colisão.

## Fluxo de telas

Três cenas, todas `<section>` dentro de `<main id="geometry-app">`, alternadas por `showScene(name)` (`geometry.js:18-36`), que usa o atributo `hidden`:

1. **Capa** `#geo-home` (`index.html:249`): título, botão `#geo-launch` ("INICIAR MISSÃO") leva a `showScene('levels')` (`geometry.js:295`). Voltar: link `.hy-back-link` para `../index.html`.
2. **Seleção de trilha** `#geo-levels` (`index.html:260`): `HY.stars.renderGrid('geo-grid', {onPlay: startTrack, emoji: () => '🚀', accentColor: '#818cf8'})` (`geometry.js:24`). Depois o código adiciona `role="button"`, `aria-disabled`, `tabIndex` e `onkeydown` (Enter/Espaço) em cada `.hy-track-card` (`:26-33`). Mostra `⭐ N / 36` em `#geo-stars` (`:34`). Voltar: `#geo-home-btn` (`.hy-back-link`) para a capa.
3. **Gameplay** `#geo-game` (`index.html:265`): `startTrack(i)` (`:37`) sorteia as 3 perguntas, mostra a cena, chama `HY.score.reset()` e `startChallenge()`. Cada trilha tem 5 desafios (fases 0-4): fases 0-2 = reconhecimento (`#geo-recognition`), fases 3-4 = voo (`#geo-flight`).
   - Botão voltar `#geo-exit` (`.hy-back-btn`, `aria-label="Voltar"`) leva a `showScene('levels')`, abandonando a trilha.
4. **Resultado de desafio** `#geo-result` (dentro da mesma cena, `:285`): `finishChallenge()` (`:109`) esconde reconhecimento/voo e mostra título, texto, estrelas e `#geo-next`. Não há tela de resultado separada: o resultado da trilha (fase 4) é a mesma seção.
   - `nextChallenge()` (`:126`): fases 0-3 chamam `HY.transition.next(() => { phase++; startChallenge(); })`; na fase 4, trilha 11 volta ao mapa (`showScene('levels')`) e as demais chamam `startTrack(track + 1)` (sem `HY.transition`). `#geo-result-map` volta às trilhas.

## Regras e progressão por trilha

Estrutura fixa: 12 trilhas x 5 desafios (3 reconhecimentos + 2 voos de 10 coletas cada). O que varia por trilha vem de `LIMITS` (`geometry-core.js:26`) e de condições `track >= 5`, `track >= 8`, `track` no cálculo de velocidade.

`SHAPES` (`geometry-core.js:11-24`), em ordem: círculo, quadrado, triângulo, retângulo, oval, losango, estrela, trapézio, pentágono, hexágono, octógono, heptágono. O repertório da trilha é `SHAPES.slice(0, LIMITS[track])`.

| Trilha | Ano | Figuras no repertório (`LIMITS`) | Alvos no voo | Rotação nas opções | Intervalo de surgimento (s) | Vel. dos objetos (x largura/s) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1º | 3 (círculo, quadrado, triângulo) | 1 fixo | não | 1,15 | 0,100 |
| 2 | 1º | 4 (+ retângulo) | 1 | não | 1,115 | 0,1035 |
| 3 | 1º | 5 (+ oval) | 1 | não | 1,08 | 0,107 |
| 4 | 1º | 6 (+ losango) | 1 | não | 1,045 | 0,1105 |
| 5 | 2º | 7 (+ estrela) | 1 | não | 1,01 | 0,114 |
| 6 | 2º | 8 (+ trapézio) | 3 (muda em 3 e 6 coletas) | não | 0,975 | 0,1175 |
| 7 | 2º | 9 (+ pentágono) | 3 | não | 0,94 | 0,121 |
| 8 | 2º | 10 (+ hexágono) | 3 | não | 0,905 | 0,1245 |
| 9 | 3º | 11 (+ octógono) | 3 | sim (0, 15, -15 graus) | 0,87 | 0,128 |
| 10 | 3º | 11 | 3 | sim | 0,835 | 0,1315 |
| 11 | 3º | 12 (+ heptágono) | 3 | sim | 0,80 | 0,135 |
| 12 | 3º | 12 | 3 | sim | 0,765 | 0,1385 |

Fórmulas: intervalo = `Math.max(.65, 1.15 - track*.035)` (`geometry.js:235`); velocidade = `width * (.10 + track*.0035)` (`:236`), com `track` 0-based; a nave anda `max(135, min(300, width*.48))` px/s (`:225`). O piso 0,65 s não é atingido (mínimo 0,765 s na trilha 12).

**Calibragem por ano:** não há calibragem explícita por ano no código. A progressão é contínua (mais figuras a cada trilha). O `CLAUDE.md` registra que apenas "Complete a Cobra" tem o 1º ano calibrado, então este jogo está pendente. Observação: a rotação só começa na trilha 9 (3º ano) e a troca de alvo na trilha 6 (2º ano), o que coincide por acaso com as fronteiras de ano, mas não é uma calibragem declarada.

## Mecânica do desafio

**Reconhecimento (fases 0-2)** — `G.questions(track)` (`geometry-core.js:36-40`):
- `available = pool(track)`. Alvos = a figura mais avançada da trilha (última do repertório) + 2 outras distintas sorteadas das anteriores, embaralhadas. Ou seja, 3 alvos distintos por trilha (não repete figura dentro da trilha); a última sempre aparece.
- Cada pergunta tem 3 opções: o alvo + 2 distratores sorteados do repertório, embaralhados. Cores sorteadas de `PALETTE` (5 cores) por `G.shuffle(G.PALETTE)` a cada exibição (`geometry.js:71`).
- Enunciado `#geo-question`: "Encontre: <nome>" (`:67`, classe `hy-instruction`).
- Resposta: clique numa opção (`aria-pressed`) habilita `#geo-confirm`; a verificação só ocorre ao confirmar (`confirmAnswer`, `:89`). Acerto: `HY.score.correct()`, `HY.playWin()`, `finishChallenge()`. Erro: `HY.score.wrong()`, `HY.playLose()`, a opção errada fica `disabled` com classe `wrong`, a seleção é limpa e o jogador tenta de novo (sem limite de tentativas; cada erro custa 50 pontos). Mensagem de feedback textual em `#geo-answer-feedback`.
- Trilhas 9-12 (`track >= 8`): rotaciona o SVG de cada opção em `[0, 15, -15][index]` graus com escala 0,9 (`:78`).

**Voo (fases 3-4)** — `startFlight()` (`:148`):
- `flight.targets = G.flightTargets(track)`: embaralha o repertório e pega 1 (trilhas 1-5) ou 3 (trilhas 6-12) figuras (`geometry-core.js:41-43`). `targetIndex` troca o alvo ao atingir 3 e 6 coletas apenas a partir da trilha 6 (`:44`).
- Meta: 10 coletas corretas. Um overlay "Prepare sua nave!" exige clicar `#geo-resume` ("COMEÇAR VOO"). Loop por `requestAnimationFrame` (`tick`, `:217`), com `dt` limitado a 0,05 s.
- Surgimento (`spawnShape`, `:177`): a cada 3 surgimentos o 1º é o alvo; fora isso, 25% de chance de ser o alvo, senão figura aleatória do repertório (que pode ser o alvo). Cor aleatória. Entram pela direita (`x = width + 30`), y aleatório.
- Controle: ponteiro (mouse segue o cursor; toque usa `setPointerCapture` e desloca 48 px acima do dedo), ou setas do teclado com a arena focada (`:260-279`). A nave persegue o alvo por `G.moveToward` com suavização.
- Colisão: caixa 37 x 31 px (`:240`). Coleta correta: `HY.score.correct()`, `collected++`; ao chegar a 10, `HY.playWin()` e `finishChallenge()`. Coleta errada: `HY.score.wrong()` e `HY.playLose()`; a nave pisca (`.hit` por 0,35 s); as coletas já feitas são mantidas.
- Troca de alvo (trilha >= 6, em 3 e 6 coletas): limpa objetos na tela, zera `spawnCount`, mostra overlay "NOVO ALVO!" por 2,5 s e retoma sozinho (`switchRemaining`, `:136-147`, `:198-207`).
- Pausa: botão `#geo-pause`, evento `blur` da janela e `visibilitychange` chamam `pauseFlight` (`:173`, `:280-281`); a simulação não avança com `document.hidden`.
- Figuras que passam sem contato (`x < -30`) são removidas sem penalidade.

**Pontuação:** +100 por acerto/coleta, -50 por erro, piso 0, sem bônus de velocidade (`geometry-score.js`). Resumo da trilha: `Pontuação da trilha: N`.

**Repetição:** dentro da trilha, os 3 alvos de reconhecimento são distintos. Entre trilhas e entre as duas fases de voo não há memória (cada voo sorteia `flightTargets` independentemente; os 2 voos da mesma trilha podem ter alvos iguais).

## Conteúdo e dados

- 12 figuras como strings de SVG em `SHAPES` (`geometry-core.js:11-24`), sem imagens externas. Estrela e polígonos regulares são gerados por funções (`regular(n)`, `star`). A paleta de preenchimento tem 5 cores (`['#67e8f9','#f9a8d4','#fde68a','#a7f3d0','#c4b5fd']`, `:25`). `G.svg(shape, color)` devolve `<svg viewBox="0 0 100 100">` com traço branco.
- Nomes em português exibidos ao aluno: Círculo, Quadrado, Triângulo, Retângulo, Oval, Losango, Estrela, Trapézio, Pentágono, Hexágono, Octógono, Heptágono. Os rótulos acessíveis incluem o nome da figura (`aria-label="Opção N: <nome>"`, `geometry.js:75`), ou seja, o leitor de tela revela a resposta.
- Textos de interface estão embutidos em `geometry.js` e `index.html`; não há pool externo nem `utils/words.js`.

## Integração com os utilitários HY

| Utilitário | Situação |
| --- | --- |
| `HY.score` | **Substituído** por `geometry-score.js` (`window.HY.score` próprio: `reset`, `correct`, `wrong`, `startChallenge` vazio, `hide` vazio, `get`). Atualiza `#geo-score` ("N pontos"). Exceção documentada no CLAUDE.md. `HY.score.reset()` em `startTrack` (`:43`); `startChallenge()` é chamado (`:59`) mas é no-op. |
| `elapsed.js` | Carregado depois do score próprio; wrapa `HY.score`. Chamadas: `HY.elapsed.stopTrail()` e `hide()` fora do gameplay (`:22`) e `stopTrail()` na trilha concluída (`:119`). O painel `#hy-hud` é **escondido** por `#hy-hud{display:none!important}` em `geometry.css:8`; o jogo exibe a pontuação e a fase no seu próprio cabeçalho. Foge do padrão do CLAUDE.md (painel ⭐/⏱ da faixa do topo). |
| `progress.js` | **Não carregado.** O jogo usa barra própria `.geo-progress` (`#geo-progress-fill`, `role="progressbar"`, 5 etapas, `updateProgress`, `geometry.js:46`). Foge do padrão da barra de etapas inclinada. |
| `stars.js` | `HY.stars.init('galaxia-geometrica')`, `renderGrid` na seleção, `trackComplete(track)` na fase 4 (`:119`); `getStars`/`getUnlocked` usados para o total e o teclado. O cálculo usa `CHALLENGES` de `stars.js` (5) como divisor do tempo, e a trilha inteira inclui dois voos longos, então 3 estrelas dependem do ritmo (veja riscos). |
| `HY.transition` | Usado entre fases 0-4 (`:129`). Não é usado de uma trilha para a próxima (`startTrack(track+1)`). |
| `.hy-back-btn` | `#geo-exit` no gameplay (`index.html:266`), com `hy-back-spacer` antes dele. `elapsed.js` reconhece `#geo-game` como raiz (`elapsed.js:142`). |
| `.hy-back-link` | Capa (`:250`) e seleção de trilha (`:261`). |
| `.hy-instruction` | Em `#geo-question` e no parágrafo de ajuda (`:270`). Não está no enunciado do voo (`geo-flight-help`, texto de ajuda). |
| `HY.rand` / `HY.shuffle` | Não usados; `G.shuffle` próprio (Fisher-Yates) em `geometry-core.js`. |
| Visual-assets | `visual-manifest.js` e `visual-assets.js` são carregados, mas não há nenhum `data-hy-file`/`data-hy-object` em `index.html` (contagem 0). A arte do jogo é emoji (`🚀`, `🌟`) e SVG inline; o foguete `HY-Foguete.png` e o cristal `HY-Cristal.png` apontados em `graphify`/ficha não aparecem no código ativo. |
| `HY.playWin` / `playLose` | Chamados em acerto e erro (`:95-99`, `:197`, `:210`). |

## Visual

- Tema espacial escuro: fundo `#0b1026` com gradiente radial roxo e pontos (estrelas) (`geometry.css:3,9`). Texto claro `#eef2ff`.
- Cores: índigo (`#6366f1`, `#818cf8`), ciano (`#67e8f9`), amarelo `#fde68a` para a pontuação, rosa `#f9a8d4` para figuras. **Não usa a paleta oficial `--hy-*`** (roxo `#48076a`, laranja `#ffa800` etc.).
- Fontes: Luckiest Guy no título; Quicksand no corpo (o padrão do projeto cita Nunito).
- Nave: SVG inline de 64x48 com chama; `#geo-ship.hit` aplica `filter: sepia/hue-rotate`. Arena `#geo-arena` com altura `clamp(310px, 57dvh, 590px)` e fundo de estrelas.
- Cabeçalho do gameplay: `#geo-phase` ("Trilha N · Desafio X/5") e `#geo-score`. Ícone de resultado `🌟`. Estrelas finais em texto (`⭐⭐☆`).
- Animações: transição de largura da barra (`.3s`, desativada com `prefers-reduced-motion`), `@keyframes` do `<style>` inline pertencem ao jogo antigo e não são usados pela interface ativa.

## Stack observada

- Vanilla JS com IIFE; `geometry-core.js` é um módulo UMD simples (`module.exports` em Node, `window.Geometry` no navegador), com teste Node em `geometry.test.cjs`.
- Estado em variáveis locais do closure (`track`, `phase`, `quiz`, `flight`, `selected`, `answered`, `completed`).
- DOM por `document.getElementById`, `innerHTML` para SVG, `replaceChildren`. Sem Tailwind na interface ativa (Tailwind do jogo antigo está só dentro de `<template id="legacy-math-interface">`, `index.html:132-246`, que o navegador não renderiza).
- `ResizeObserver` na arena reescala nave, objetos e ponteiro (`:282`).
- Diferenças em relação aos outros jogos: pontuação própria sem bônus de tempo, `requestAnimationFrame`, `PointerEvents`, `ResizeObserver`, `#hy-hud` oculto, sem `progress.js`, sem `visual-assets`, módulo testável em Node.

## Componentes candidatos a reutilização

1. **Teclado/acesso na grade de trilhas** (`geometry.js:26-33`): adiciona `role="button"`, `aria-disabled`, `tabindex` e Enter/Espaço aos `.hy-track-card`. Sugestão: mover para `HY.stars.renderGrid` (opção `keyboard: true` por padrão), beneficiando todos os jogos.
2. **Loop de simulação com pausa** (`tick`, `pauseFlight`, `overlay` por blur/visibilitychange): útil para Defesa do Castelo e Teclado Monstro. Sugestão: `HY.loop.create({update, onPause})` em `utils/`.
3. **Controle de ponteiro/teclado para nave** (`setPointer`, `moveToward`): sugestão `HY.steer(arena, {onMove})` com compensação de dedo (48 px).
4. **Pontuação fixa +100/-50** (`geometry-score.js`): duplica `score.js` sem bônus; sugestão: opção `HY.score.configure({speedBonus: false})`, eliminando o arquivo.
5. **Cartões de múltipla escolha com confirmar** (`.geo-option` + `#geo-confirm`): padrão "selecionar e confirmar" reutilizável como `HY.choice.render(container, options, onConfirm)`.
6. **Gerador de formas SVG** (`G.svg`, `SHAPES`): reaproveitável em Fábrica das Formas e Contando as Patas.

## Divergências com a documentação existente

- **Título do jogo / pasta:** a ficha chama de Galáxia Geométrica e a pasta é `Galáxia da Matemática`; confere com o CLAUDE.md. Manter a pasta.
- **"Pontuação fixa +100/-50":** confirmado. A ficha diz `HY.stars` usa "tempo de relógio dividido por cinco" e que a pausa da simulação não é descontada: confirmado (`stars.js:_calc` usa `Date.now()-_trackStart` e `CHALLENGES`; o jogo não pausa nem o relógio de `stars`, nem o de `elapsed`).
- **"Arte (utils/visual-manifest.js): capa HY-Foguete.png; cristal HY-Cristal.png":** a ficha gerada aponta essas imagens, mas o `index.html` não usa nenhuma (`data-hy-*` ausente; capa usa emoji `🚀` e texto `△ ⬡`). A associação vem só do manifesto, não do código.
- **"Barra de progresso própria":** confirmado. Também confirmado que `main.js` aritmético não é carregado.
- **"Nave guiada por mouse, toque ou setas":** confirmado. A documentação diz "a partir da 9, opções podem aparecer rotacionadas": no código é sempre rotacionada (`[0,15,-15]`), não "podem".
- **"Erros não removem coletas":** confirmado (`collect`, `:208-213`).
- Detalhes não presentes nas fichas: o alvo mais avançado da trilha sempre cai nos reconhecimentos; a coleta correta é favorecida (1 em 3 surgimentos garantido); o jogador pode errar quantas vezes quiser no reconhecimento.

## Riscos e dívidas técnicas

- **Código legado carregado no HTML:** `<template id="legacy-math-interface">` com ~115 linhas (`index.html:132-246`) e `<style>` inline de ~115 linhas do jogo antigo; `main.js` (287 linhas) fica na pasta sem uso. Inofensivos, mas confundem; ficam por regra "nunca apagar código".
- **`pointsAfter` não é usado pelo jogo** (só pelo teste); `geometry-score.js` duplica a regra. Risco de divergência.
- **Estrelas:** `stars.js` mede o tempo de parede da trilha / 5. O voo exige 10 coletas, de 14 a 20+ s cada, mais o overlay de início (sem limite): 3★ (<= 8 s por desafio, ou 40 s a trilha) é praticamente inatingível; 2★ exige no máximo 1 erro ou <= 90 s. Pausas contam como tempo. Convém reavaliar ou fornecer uma API de descontar pausa.
- **Painel padrão ⭐/⏱ oculto** por `#hy-hud{display:none}` e barra de etapas própria: foge do padrão e pode causar sobreposição com a faixa do topo (`--hy-band`); o cabeçalho `.geo-header` convive com `hy-back-btn` fixo.
- **Acessibilidade:** `aria-label` revela o nome da figura (fino para leitor de tela, mas tira a avaliação de reconhecimento visual); a pilotagem exige mouse/toque ou setas e não tem alternativa sem coordenação motora; `role="progressbar"` sem atualização de `aria-valuenow` em todos os pontos (atualizada em `updateProgress`, ok).
- **Linha `hidden` + `display`:** o CSS força `[hidden]{display:none!important}` (`geometry.css:7`), necessário porque as seções têm `display` definido.
- **Responsividade:** a arena é ajustada por `ResizeObserver`, mas as medidas da caixa de colisão (37 x 31 px) e dos objetos (46 px) não escalam com a tela; em telas pequenas as figuras ficam proporcionalmente grandes. Mouse: `pointermove` só funciona com a nave correndo (`flight.running`).
- **Falta `HY.score.startChallenge` real:** o bônus de velocidade não existe aqui, então `elapsed`/`stars` só contam o total.
- **Ordem de scripts:** `geometry-score.js` precisa vir antes de `elapsed.js` e `stars.js` (eles encapsulam `HY.score` na carga); mudar a ordem quebra o wrap.
- **Dois voos podem ter o mesmo alvo** e, nas trilhas 1-5, o alvo é único por voo, o que torna a trilha repetitiva.
- **Foco:** `$('geo-next').focus()` após o resultado, bom para teclado; `arena.focus()` ao retomar.
