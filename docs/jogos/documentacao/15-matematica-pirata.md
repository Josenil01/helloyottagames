# Matemática Pirata

## Identificação

- **Pasta:** `Matematica Pirata/` (URL pública, não renomear). Entrada: `index.html` (71 linhas). Título: "Matemática Pirata!".
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, `main.js` externo (477 linhas). **Grupo de risco React+Babel**: não alterar `<script type="text/babel" src="main.js">` (`index.html:68`) nem a ordem dos scripts.
- **Arquivos do jogo:** `index.html` (71), `main.js` (477), `pirate-assets.js` (45), `pirate-assets.css` (100), `cannon-feedback.js` (48), `cannon-feedback.css` (12). Tailwind (CDN) e `<style>` inline (`index.html:35-62`) completam o estilo.
- **Scripts carregados, em ordem** (`index.html:8-67`): `../styles/game-viewport.css` → `https://cdn.tailwindcss.com` → fonte Google Fredoka → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `shuffle.js` → `rand.js` → `cannon-feedback.css` → `../vendor/babel@7.26.10.min.js` → `<script type="text/babel" src="pirate-assets.js">` → `<script type="text/babel" src="cannon-feedback.js">` → `<style>` → `pirate-assets.css` → `../styles/visual-assets.css` → `visual-manifest.js`/`visual-assets.js` (defer) → no `<body>`: `<script type="text/babel" src="main.js">`.
  `pirate-assets.js` precisa vir antes de `cannon-feedback.js` (que usa `window.PirateArt`) e de `main.js`; as dependências são globais (`window.PirateAssets`, `window.PirateArt`, `window.PirateScenery`, `window.PirateCannonFeedback`).
- **Categoria:** Matemática (adição, subtração e termo desconhecido, com apoio visual de quantidades).
- **Chave de `HY.stars`:** `matematica-pirata` (`main.js:1`).

## Fluxo de telas

Estado `gameState` (`main.js:109`): `cover` → `trackSelect` → `playing` → `trackComplete`.

1. **Capa** (`:303-333`): céu, nuvens (emoji), mar `.sea-bg` com navio PNG (`PirateArt name="ship-pirate-large"`), `PirateScenery` (ilhas com palmeira, pedra e baú), cartão com bandeira pirata PNG e botão "Jogar!" (`setGameState('trackSelect')`). Voltar: `<a class="hy-back-link" href="../index.html">`.
2. **Seleção de trilha** (`:338-347`, "Escolha a Ilha"): `HY.stars.renderGrid('hy-track-grid', {onPlay: startTrack, accentColor: '#fbbf24', emoji: i => '<img class="pirate-track-art" src=PirateAssets.trackSrc(i)>'})` num `useEffect` (`:147-151`). Voltar: botão `.hy-back-link` → `cover`.
3. **Gameplay** (`:370-473`): `startTrack(i)` (`:131`) sorteia as 5 contas, `HY.score.reset()` e `HY.score.startChallenge()`. Voltar: `.hy-back-btn` (`:379`) → `trackSelect`.
4. **Acerto** (dentro do gameplay): `isSuccess` mostra `PirateCannonFeedback` sobre o mar (animação de 900 ms + explosão); depois de 2 s segue.
5. **Fim de trilha** (`:352-365`): "Ilha N Conquistada!", baú PNG, botões "Mapa" (`trackSelect`) e "Próxima! →" (`startTrack(currentTrack + 1)`, só se < 12).

Entre desafios: `scheduleFeedback(..., 2000)` e `HY.transition.next(() => {answerLocked.current = false; setCurrentPhaseIndex(+1); setIsSuccess(false); setWrongAnswers([]); setDraggedOption(null); setShakeWrong(false); HY.score.startChallenge();})` (`:177-188`). Na 5ª conta: `HY.stars.trackComplete`, `HY.elapsed.stopTrail()`, `trackComplete`.

## Regras e progressão por trilha

`startTrack` faz `HY.rand.pick(HY.rand.NUMEROS.filter(CRITERIOS[trackIdx]), 5)` (`:133`). `CRITERIOS` (`:9-22`) filtra `NUMEROS` (91 contas pré-calculadas em `utils/rand.js:59`, campos `n1, n2, op, answer, unknown, options[3], valorMax`) e `pick` embaralha e pega 5 sem repetição. Tamanho do pool e faixas (calculados sobre `NUMEROS`):

| Trilha | Ano | Critério | Contas no pool | Faixa de n1 / n2 / resultado | Termo oculto |
| --- | --- | --- | --- | --- | --- |
| 1 | 1º | soma, valorMax <= 10 | 13 | n1 1-7, n2 2-9, res. 3-10 | resultado |
| 2 | 1º | subtração, valorMax <= 10 | 11 | n1 5-10, n2 1-7, res. 3-8 | resultado |
| 3 | 1º | igual à trilha 1 (**mesmo filtro**) | 13 | idem T1 | resultado |
| 4 | 1º | `valorMax <= 10`, `unknown === 'n2'` | 8 (soma e subtração) | n1 2-9, n2 2-5, res. 4-10 | 2º termo |
| 5 | 2º | `valorMax <= 10`, `unknown === 'n1'` | 6 | n1 4-9, n2 2-4, res. 5-10 | 1º termo |
| 6 | 2º | soma, valorMax <= 20 | 24 | n1 1-15, n2 2-9, res. 3-20 | resultado |
| 7 | 2º | subtração, valorMax <= 20 | 20 | n1 5-20, n2 1-9, res. 3-15 | resultado |
| 8 | 2º | soma, valorMax <= 21 | 28 | n1 1-16, n2 2-9, res. 3-21 | resultado |
| 9 | 3º | subtração, valorMax <= 25 | 22 | n1 5-25, n2 1-10, res. 3-15 | resultado |
| 10 | 3º | `valorMax <= 23`, `unknown !== 'answer'` | 27 | n1 2-20, n2 2-15, res. 4-23 | 1º ou 2º termo |
| 11 | 3º | `valorMax > 20`, resultado oculto | 17 | n1 13-50, n2 5-30, res. 13-42 | resultado |
| 12 | 3º | `valorMax > 30`, resultado oculto | 8 | n1 25-50, n2 8-30, res. 18-42 | resultado |

Observações: a trilha 3 repete a 1 ("Soma até 10") em vez de aumentar a dificuldade; os pools das trilhas 4, 5 e 12 são pequenos (6 a 8 contas, sorteando 5, então repetição entre partidas é alta); T6 e T8 incluem contas com n1 = 1 (somas triviais) porque o filtro só impõe teto, não piso.

**Calibragem por ano:** o enquadramento 1-4 = 1º ano, 5-8 = 2º, 9-12 = 3º **não** está calibrado (CLAUDE.md: pendente). A progressão atual é: até 10 (T1-T5), até 20-21 (T6-T8), até 25 (T9-T10), até 50 (T11-T12). O número de opções é sempre 3; não há tempo.

## Mecânica do desafio

- **Equação na tela** (`:402-425`): três caixas `n1 op n2 = resultado`. A que corresponde a `level.unknown` (`n1`, `n2` ou `answer`) é a `Dropzone` ("?" com borda tracejada); as outras são `StaticBox` que mostram o número como **quantidade visual** (`RenderVisualItems`, `:224`): para `count < 10`, grade de barris PNG (2x2, 3x2 ou 3x3) e para `count >= 10`, baús PNG = dezenas (`Math.floor(count/10)`) + barris = unidades, com o número impresso no canto. Uma tabela lateral "Quanto vale?" (`.pirate-reference`) explica barril = 1 unidade e baú = 10 unidades.
- **Resposta:** três botões grandes na parte inferior (`.pirate-option`), com o número como texto. Responde-se **clicando** (`onClick`) ou **arrastando** o botão para a caixa "?" (HTML5 drag-and-drop: `onDragStart` guarda `text/plain`, `Dropzone` trata `onDragOver`/`onDrop` e converte com `parseInt`). Não há arrasto por toque (só clique no celular).
- **Gabarito:** `level[level.unknown || 'answer']` (`:165`, `:273`).
- **Acerto:** `answerLocked.current = true`, `HY.playWin()`, `HY.score.correct()`, `isSuccess`, `coins + 1` e animação da moeda (`coin-anim`), `PirateCannonFeedback` (navio recua, bala parabólica de 900 ms, barril explode; `prefers-reduced-motion` pula a bala). O valor aparece na `Dropzone` em verde. Após 2 s, transição para a próxima conta.
- **Erro:** `HY.playLose()`, `HY.score.wrong()`, o valor entra em `wrongAnswers` (botão cinza e `disabled`), a caixa treme 400 ms (`shake-anim`). Sem limite de tentativas; se errar 2 de 3 o último é a resposta.
- **Repetição:** as 5 contas de uma trilha são distintas (`pick` sem repetição). Entre partidas da mesma trilha nada impede repetir.
- **Posição da resposta:** `options` vem do pool **sem embaralhar** (`level.options.map`, `:442`; `HY.shuffle` não é chamado em `main.js`). Em todas as 91 contas de `NUMEROS` a resposta correta é exatamente o item do **meio** (`options[1]`, em ordem crescente). Veja riscos.

## Conteúdo e dados

- `HY.rand.NUMEROS` (`utils/rand.js:59-170`): 91 contas, 49 somas e 42 subtrações; `unknown`: `answer` 61, `n2` 17, `n1` 13. `valorMax` até 50, n2 até 30. Todas validadas por script (conta correta, opção correta presente, sem duplicatas): 0 inconsistências.
- `TRACK_EMOJIS` (`main.js:6`): 12 emojis (☠️ 🪙 💎 🦜 ⚓ 🐙 ⛵ 💣 🗡️ 👑 🏴‍☠️ 🎲), um por trilha, usados como **fallback** do ícone de contagem (`level.emoji`) quando a imagem do barril falha. Como `barrel` mapeia a `HY-Barril`, normalmente aparece o PNG.
- `_LEVELS_LEGADO` (`main.js:25-99`): ~75 linhas de contas antigas fixas, sem uso na execução.
- `PirateAssets` (`pirate-assets.js:3-20`): mapa nome -> PNG de `../assets/image/Assets/`: `HY-PedraRio`, `HY-Palmeira`, `HY-Caixote`, `HY-Barril`, `HY-Barco`, `HY-Canhao`, `HY-BalaDeCanhao`, `HY-Navio` (small/medium/large), `HY-Torre`, `HY-BauTesouro`, `HY-BandeiraPirata`; `patch-sand`/`patch-grass`/`patch-sand-foliage` = `null` (peça não desenhada). `tracks`: 12 PNG de emblemas das trilhas (`HY-Palmeira`, `HY-Ancora`, `HY-Bussola`, `HY-LunetaPirata`, `HY-Caixote`, `HY-Barril`, `HY-Barco`, `HY-Canhao`, `HY-PapagaioPirata`, `HY-Torre`, `HY-Navio`, `HY-BauTesouro`).

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | `startTrack` (`:139`). OK. |
| `HY.score.startChallenge()` | `startTrack` (`:144`) e dentro da transição (`:187`). `resetTurn` (`:153`) também chama, mas **não é usado** (código morto). |
| `HY.playWin(); HY.score.correct()` | `checkAnswer`, antes de `setIsSuccess(true)` (`:170-172`). OK. |
| `HY.playLose(); HY.score.wrong()` | Ramo de erro (`:197-198`). OK. |
| `elapsed.js` | `stopTrail()` ao fim (`:191`). `useLayoutEffect` força `#hy-hud` em `playing` (`:115-118`); redundante. |
| `progress.js` | Carregado; barra automática. |
| `stars.js` | `init`, `renderGrid` (com `<img>` HTML no `emoji`), `trackComplete`. A tela final não mostra estrelas. |
| `HY.transition` | Sim (`:180`), com `answerLocked = false` dentro da função, como o CLAUDE.md pede. |
| `.hy-back-btn` | Sim (`:379`), `aria-label="Voltar"`. O cabeçalho é `justify-end` com o contador de moedas; **sem `.hy-back-spacer`**. |
| `.hy-back-link` | Capa e seleção. |
| `.hy-instruction` | **Ausente.** O jogo não tem enunciado textual; o objetivo é implícito na equação e na tabela "Quanto vale?". |
| `HY.rand` / `HY.shuffle` | `HY.rand.pick` e `NUMEROS`. `HY.rand.pickByTrack` não é usado: o jogo define `CRITERIOS` localmente. `shuffle.js` carregado, mas `HY.shuffle` não é usado em `main.js` (só dentro de `pick`). |
| `visual-assets` | Scripts carregados; `coverRoot()` reconhece `.pirate-cover` e **pula** a composição padrão ("Pirate and Sphinx scenes already have dedicated composition"); a arte é gerenciada por `pirate-assets.js` (PNG `HY-*`) sem `data-hy-*`. |
| Pontuação e moedas | O contador `x{coins}` (baús ganhos) é independente de `HY.score`; mostra só acertos (0-5). |

## Visual

- Tema pirata/mar: céu `bg-sky-200`, mar `.sea-bg` (`#4299E1 -> #2B6CB0`; `pirate-assets.css` sobrescreve para `#33adbb -> #176b94`), ilhas decorativas (`PirateScenery`), nuvens ☁️ (emoji). Cores principais: índigo `#312e81`/`indigo-900`, ciano, amarelo `yellow-400` e botões de resposta em roxo `#6A045E` com borda `#4A0241` (cor própria, **não** é `--hy-purple`).
- Fonte: **Fredoka** (Google Fonts), diferente das fontes do padrão (Luckiest Guy/Nunito).
- Imagens: 20+ PNG `HY-*` em `assets/image/Assets/` (arte da nova identidade). Cada `PirateArt` tem `onError` -> fallback emoji/SVG (barril 🛢️, baú 🧰). O navio do feedback tem um SVG inline do antigo navio como `children` de fallback (`cannon-feedback.js:76-86`).
- Animações: `coinJump` (moeda), `pop-anim` nos itens, `shake-anim` no erro, `pirate-sail` (navio da capa), `pirate-recoil` e `pirate-barrel-explode` (feedback), bala parabólica por `requestAnimationFrame`.
- Layout: `h-screen`, mar ocupa 35vh/40vh na parte inferior com as opções; `body` com `overflow-hidden` (sem rolagem). Caixas `w-28 md:w-48 lg:w-64` e botões `w-32 md:w-48 lg:w-56` com números até `8rem`.

## Stack observada

- React 18 com `useState`/`useEffect`/`useLayoutEffect`/`useRef`. Refs para `trackChallengesRef` (as 5 contas), `feedbackTimers` (timeouts limpos ao trocar de estado) e `answerLocked`.
- **Componentes definidos dentro de `App`** (`RenderVisualItems`, `Dropzone`, `StaticBox`, `:224-298`): são recriados a cada render, então remontam e reiniciam `pop-anim` e os filhos; funciona, mas é frágil e custoso.
- Componentes globais separados em arquivos próprios (`pirate-assets.js`, `cannon-feedback.js`) como `type="text/babel"` externos, o que adiciona XHR do Babel (pontos de falha do grupo de risco).
- Tailwind por CDN mais CSS local em arquivos (diferente dos jogos que usam só `<style>` inline).
- Diferenças em relação aos outros jogos: arte PNG com fallback por componente, feedback animado dedicado, tabela de referência e agrupamento em dezenas (barril/baú).

## Componentes candidatos a reutilização

1. **`PirateCannonFeedback`** (`cannon-feedback.js`): animação de acerto com trajetória parabólica por `requestAnimationFrame` e `prefers-reduced-motion`. Sugestão: `HYFeedback.Projectile({from, to, duration, onHit})` em `utils/`, aproveitável em Enigmas da Esfinge (origem do feedback) e Defesa do Castelo.
2. **`PirateArt`** (`pirate-assets.js:22`): `<img>` com fallback em emoji/children e `onError`. Sugestão: `HYArt({name, fallback})` genérico sobre `HYArtwork`/`visual-manifest`, no lugar de mapas locais por jogo.
3. **`RenderVisualItems` (quantidade visual com dezenas e unidades):** reutilizável em Mercado Matemágico, Piratas do Troco e Contando as Patas. Sugestão: `HYMath.QuantityGrid({count, unit, ten})` com a regra barril/baú.
4. **`Dropzone` + `StaticBox` + botões de opção arrastáveis:** padrão de equação com termo oculto também no Trem da Soma e Subtração. Sugestão: `HYMath.Equation({n1, n2, op, answer, unknown, onDropValue})`.
5. **Tabela "Quanto vale?" (`.pirate-reference`)**: legenda de unidades reaproveitável (`HYMath.ValueLegend`).
6. **Seleção de trilha com `emoji` HTML** (`renderGrid` recebendo `<img>`): sugestão oficializar `renderGrid(..., {icon: i => url})`.
7. **`CRITERIOS` por trilha**: o padrão de `HY.rand.pickByTrack` já existe; mover o array para um arquivo de dados por jogo.

## Divergências com a documentação existente

- **Ficha/pedagogia: "início com soma/subtração até 10; segundo termo oculto na trilha 4 e primeiro na 5; depois faixas maiores e nova retomada de termos ocultos na 10":** confirmado. Faltam três detalhes: a trilha 3 usa o mesmo filtro da 1 (não é "soma até 10" distinta); a trilha 4 mistura soma e subtração; e as trilhas 11-12 têm pools de 17 e 8 contas.
- **"Sorteia de `HY.rand.NUMEROS` pelos critérios":** confirmado, mas `HY.rand.pickByTrack` não é usado (usa `pick` + `filter`).
- **"Alternativas podem ser selecionadas/arrastadas; erros são desabilitados":** confirmado. Não consta que a ordem das alternativas **não é embaralhada** e que a correta está sempre no meio.
- **"`_LEVELS_LEGADO` não define os itens":** confirmado (`main.js:25-99`, sem referência).
- **"Arte: HY-Navio.png (capa), HY-BauTesouro.png":** o manifesto os define; o jogo usa `PirateAssets` próprio com mais PNGs (barril, caixote, canhão, torre etc.). O manifesto não cobre toda a arte.
- **Comentário em `pirate-assets.css:1`** ainda cita "Kenney Pirate Kit, CC0", mas o arquivo `pirate-assets.js` já usa PNG HY (comentário defasado).
- **`lang="pt-PT"`** em `index.html:2`, enquanto o projeto é pt-BR (leitores de tela podem usar voz portuguesa de Portugal).

## Riscos e dívidas técnicas

- **Resposta sempre no meio:** `NUMEROS.options` é crescente com o gabarito centralizado e `main.js` não embaralha. A criança descobre o padrão ("clicar no do meio") sem fazer a conta. Em 91 de 91 contas o gabarito é `options[1]`. Correção simples: `HY.shuffle(level.options)` ao montar a conta (no `startTrack`), mantendo a regra de edição do grupo de risco.
- **Distratores pouco informativos:** são gabarito -1 e +1 em 78 das 91 contas (ex.: `[2,3,4]` para 3), o que permite resolver por eliminação/contagem de apenas um item.
- **Trilha 3 duplicada da 1** e pools pequenos (T4: 8, T5: 6, T12: 8): repetição constante. A faixa até 10 ocupa 5 das 12 trilhas.
- **Calibragem por ano pendente:** o 3º ano (T9-T12) mistura subtração até 25 e somas até 50 sem reagrupamento explícito; há pouco apoio ao reagrupamento (a representação em dezenas é só visual).
- **Componentes dentro de `App`:** remontagem a cada render; as animações `pop-anim` recomeçam quando muda `isSuccess`, `wrongAnswers` ou `shakeWrong`.
- **Dependência de CDN (Tailwind e Google Fonts)** e de dois `type="text/babel"` externos mais `main.js`; se `pirate-assets.js` não carregar antes de `cannon-feedback.js`, `window.PirateArt` fica indefinido (tela branca).
- **Código morto:** `_LEVELS_LEGADO`, `resetTurn`, `draggedOption` (apenas gravado), `animateCoin` limpo por timer. Manter por regra, mas documentado.
- **Acessibilidade:** botões de resposta sem rótulo extra (o número é lido); a quantidade é lida via `alt` ("Uma unidade", "Um baú representa dez unidades") para cada imagem, o que gera leitura muito longa (até 50 itens); `PirateCannonFeedback` tem `role="status"`. O drag exige mouse; no toque só o clique.
- **Layout:** `h-screen` com `overflow-hidden` e mar fixo em 35-40vh; em telas baixas os botões de 128-224 px e as caixas de até 256 px podem ser cortados. A faixa superior do `elapsed.js` compete com o cabeçalho `p-6` que tem `justify-end`.
- **Idioma:** `lang="pt-PT"`.
- **`HY.stars`** não é mostrado ao concluir; `coins` é um contador paralelo ao `HY.score`.
