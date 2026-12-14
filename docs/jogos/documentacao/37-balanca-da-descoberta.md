# Balança da Descoberta

## Identificação

- **Pasta:** `Balanca da Descoberta/` — entrada `index.html` (286 linhas); lógica em `main.js` (499 linhas). Sem CSS externo: tudo em `<style>` (`index.html:8-208`).
- **Stack:** Vanilla JS (fora do grupo de risco React+Babel). Funções globais, `onclick` inline, SVG por `innerHTML`.
- **Categoria:** Matemática (equivalência / soma de dois valores).
- **Chave de HY.stars:** `'balanca-descoberta'` (`main.js:1` e `main.js:42`, chamada duplicada).
- **Scripts em ordem** (`index.html:210-213`, `277-284`): `styles/game-viewport.css`, `styles/visual-assets.css`, `utils/visual-manifest.js` (defer), `utils/visual-assets.js` (defer), `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. `HY.rand` só é usado no código morto (`main.js:305`).
- **Inicialização:** `window.onload = init` (`main.js:499`).

## Fluxo de telas

`changeScreen(id)` (`main.js:54-61`) alterna `div.screen` (`.active`), esconde `#hy-hud` fora da tela `game`, atualiza estrelas e redesenha a grade ao entrar em `tracks`.

1. **Capa** `#screen-cover` (`index.html:220`): emoji ⚖️, título, COMEÇAR -> `changeScreen('tracks')`, total `⭐ n/36`. Voltar `.hy-back-link` -> `../index.html`.
2. **Seleção de trilha** `#screen-tracks`: `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '⚖️', accentColor: '#d046d9'})` (`main.js:63-69`). Voltar `.hy-back-link` -> capa.
3. **Gameplay** `#screen-game`: `startTrack` (`main.js:71-77`) -> `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. Voltar `.hy-back-btn` (`index.html:243`) -> `changeScreen('tracks')`.
4. **Resultado:** `finishTrack` (`main.js:485-492`) mostra o modal `#result-modal` com estrelas; CONTINUAR (`handleModalContinue`) -> trilhas.

Entre desafios: `nextChallenge` -> `HY.transition.next(loadChallenge)` (`main.js:479-483`).

## Regras e progressão por trilha

Cada trilha tem 5 desafios, **todos do mesmo tipo** "Descubra o Peso" (`loadChallenge` chama sempre `loadWeightChallenge`, `main.js:90-97`). O comentário em `main.js:91-94` registra que os desafios 4-5 (drag-and-drop "Equilibre a Balança") foram desativados a pedido do usuário. **Nenhum parâmetro depende da trilha** no fluxo ativo: as 12 trilhas são idênticas (a faixa do peso desconhecido é fixa, 2 a 20, `main.js:184`, `MAX_OBJECT_WEIGHT = 20`).

| Trilhas | Ano | Conteúdo ativo | Calibrada? |
| --- | --- | --- | --- |
| 1-4 | 1º | peso desconhecido 2-20, 5 objetos fixos | Não (idêntico às demais) |
| 5-8 | 2º | idem | Não |
| 9-12 | 3º | idem | Não |

Parâmetros existentes mas **sem efeito** (código morto, `loadBalanceChallenge`): `WEIGHT_RANGE_BY_BLOCK` (faixas 1-10, 1-20, 1-30, 1-40 por bloco de 3 trilhas) e `TRAY_SIZE_BY_BLOCK` ([2,3,4,5]) (`main.js:16-22`); `blockForTrack` = `min(3, floor(idx/3))`; `isBalanceChallenge` (`main.js:86`) nunca é chamada.

## Mecânica do desafio

**Ativa — Descubra o Peso** (`loadWeightChallenge`, `main.js:207-229`):
- Uma tabela `#object-table` mostra 5 objetos fixos `FIXED_OBJECTS = ['🍎','🍌','🎈','⚽','📚']` (`main.js:13`) com seus pesos; um deles tem `?`.
- `generateFixedObjectWeights` (`main.js:176-194`) sorteia o objeto-alvo (`blankIdx`), dois outros objetos (par) cujos pesos somam exatamente o alvo (`generateSummingParts(blankWeight, 2)`, `main.js:157-170`, cada parte ≥ 1) e 2 objetos "decorativos" com pesos 1-20 (ruído).
- A balança SVG (`buildScaleSvg`, `main.js:103-118`) mostra o objeto-alvo no prato esquerdo (fonte 34) e o par no direito (fonte 26).
- A criança digita um número (`input#weight-guess-input`, `inputmode="numeric"`, sem `maxlength`) e clica VERIFICAR. Enquanto digita, `updateWeightGuess` inclina a viga (`computeTiltAngle(pesoReal, palpite)`, máx. 15° com sensibilidade 2,5 por unidade, `main.js:24-25`, `142-145`, `231-236`). Observação: a inclinação usa o **peso real** como referência, então o sentido da inclinação (e quando fica a 0°) revela se o palpite está acima, abaixo ou igual à resposta: é uma pista de feedback (confirmada em `jogos-pedagogia.md`).
- `verifyWeightGuess` (`main.js:238-264`): correto se `guess === currentWeights[currentBlankIdx]`. Acerto -> `HY.playWin()`, `HY.score.correct()`, `state-correct` no input, viga a 0°, 900 ms depois `finishTrack()` ou `nextChallenge()`. Erro -> `HY.playLose()`, `HY.score.wrong()`, `state-wrong`, `shake-anim` 400 ms em `#weight-scale-wrap`. Sem limite de tentativas.
- Nada impede repetição: tudo é sorteio livre por `Math.random`/`HY.shuffle`. O conteúdo não depende de pool; os mesmos 5 emojis aparecem sempre (a diversidade vem só dos pesos).

**Inativa — Equilibre a Balança** (`loadBalanceChallenge`, `main.js:281-317`; nunca chamada): arrasta objetos da bandeja (`tray`) para o prato esquerdo até a soma igualar o peso do alvo à direita; `isSubsetSumUnique` (`main.js:269-279`) garante solução única; arrasto por Pointer Events com fantasma (`startPointerDrag`..`findZoneElAtPoint`, `main.js:383-474`), seleção por toque + clique no prato (`handleZoneClick`, `main.js:147-152`), remover tocando no item do prato (`removeFromPan`). Verificação `verifyBalance` (`main.js:356-378`).

## Conteúdo e dados

- `FIXED_OBJECTS`: 5 emojis fixos (ativo). `OBJECT_POOL`: 16 emojis (`main.js:6-9`), usado só no modo inativo.
- Pesos: alvo 2-20; par soma o alvo; decorativos 1-20. Exemplo: alvo 🍌 = 14, par 🍎 = 6 + ⚽ = 8, decorativos 🎈 = 3, 📚 = 17.
- Textos: instrução "Some o peso dos 2 objetos na balança e descubra o peso que falta na tabela!" (`main.js:210`).

## Integração com os utilitários HY

- `HY.score.reset()` em `startTrack`; `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:96`); `correct()` e `wrong()` nos verificadores; `HY.playWin/playLose`.
- `HY.elapsed.stopTrail()` e `HY.stars.trackComplete()` em `finishTrack`; `renderGrid` na trilha; `HY.transition.next(loadChallenge)` entre desafios (o 1º desafio carrega direto).
- `progress.js` automático via wrap de `HY.score`.
- `.hy-back-btn` na tela de jogo (`index.html:243`, `aria-label="Voltar"`); `.hy-back-link` na capa e na seleção; `.hy-instruction` em `#instruction` (`index.html:246`).
- Visual-assets: sem `data-hy-file`/`data-hy-object`; `visual-assets.js` substitui emojis pelos PNG conforme o manifesto da pasta (os emojis da tabela e dos pratos são texto SVG/HTML). Verificar no navegador se a troca ocorre nos `<text>` SVG.
- Desvios: manipulação direta de `#hy-hud` em `changeScreen` (além de `html.hy-playing`); `.game-back-btn` no CSS não usado; botão VERIFICAR não é desabilitado após acerto no modo ativo (um segundo clique durante 900 ms chama `correct()` de novo).

## Visual

Fundo gradiente laranja->rosa `linear-gradient(160deg, #ffa800, #d046d9)`; texto branco; destaques roxos (`#7a2d99`, `--hy-purple`). Fontes Luckiest Guy (títulos, botões, input) e Nunito. Balança em SVG inline (base marrom, viga `#8b5e34`, pino amarelo, pratos `#c9924a`); viga e pratos giram juntos por `transform` com transição 0,4 s. Emojis como objetos. Cartões brancos da tabela; célula do alvo com tracejado laranja. Animação `shake-anim` no erro. Modal branco com cantos 30 px. Sem tema de sala de aula.

## Stack observada

Vanilla JS, estado em variáveis globais (`currentWeights`, `currentBlankIdx`, `currentPairIndices`, `trayItems`, `pointerDrag`...), CSS em `<style>`, SVG montado por `innerHTML`, handlers `onclick` em strings. Diferença: é o único com tabela de referência + balança que inclina dinamicamente com o palpite; infraestrutura de drag-and-drop por Pointer Events presente mas inativa.

## Componentes candidatos a reutilização

- **Balança SVG** (`buildScaleSvg`, `setScaleAngle`, `renderPanItems`, `computeTiltAngle`, `main.js:103-145`): `HY.scale.mount(svg, {left, right, angle})`.
- **Drag-and-drop por Pointer Events com fantasma** (`main.js:383-474`): `HY.drag.enable(el, {onDrop(zoneEl), threshold})` (já há padrão parecido em outros jogos de arrastar).
- **Modal de resultado com estrelas e grade de trilhas** (`finishTrack`, `renderTracksGrid`, `updateGlobalStats`): `HY.result.show`, `HY.stars.mountTrackScreen`.
- **Shake de erro** (`void el.offsetWidth` + classe): `HY.fx.shake(el)`.
- **Gerador de partes que somam um alvo** (`generateSummingParts`, `main.js:157-170`): `HY.rand.partition(total, n)`.

## Divergências com a documentação existente

- `docs/jogos-pedagogia.md` (seção 37) já registra que só "Descubra o Peso" está ativo e que as faixas crescentes pertencem à mecânica inativa: **confirmado pelo código**. `docs/jogos-mecanicas.md` ainda descreve o jogo com duas mecânicas por trilha (desafios 1-3 e 4-5) e progressão por bloco; isso não corresponde ao comportamento atual.
- A ficha `docs/jogos/37-*.md` cita "12 trilhas × 5 desafios" com progressão; na prática as 12 trilhas são iguais.
- Documentação pedagógica sugere entrada 1º-3º ano; não há calibragem por ano no código.

## Riscos e dívidas técnicas

- Sem progressão real entre trilhas (faixa fixa 2-20); a calibragem por ano está pendente e precisaria reativar/derivar parâmetros (ex.: usar `WEIGHT_RANGE_BY_BLOCK` ou nova tabela por trilha).
- Código morto relevante (~200 linhas de arrasto e equilíbrio) mantido por regra de não apagar.
- A inclinação da viga usa o peso real, dando pista de acerto/direção; pode favorecer tentativa e erro sem calcular.
- Input aceita qualquer texto (`parseInt` de "12abc" = 12), sem `maxlength`; teclado numérico só por `inputmode`.
- Clique duplo em VERIFICAR durante os 900 ms pode registrar `correct()` duas vezes (botão do modo ativo não é desabilitado; só `verify-balance-btn` o é).
- Sair pelo botão voltar durante o `setTimeout` de 900 ms pode abrir o modal/avançar fora da tela de jogo (timer não cancelado).
- Os mesmos 5 emojis para sempre: baixa variedade visual; o par e o alvo aparecem em posições diferentes mas o contexto é repetitivo.
- Acessibilidade: SVG sem rótulos; alvo `?` só visual.
