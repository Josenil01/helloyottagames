# Qual é o Próximo

## Identificação

- **Pasta:** `Qual e o proximo/` (nome do `<title>`: "Qual é o próximo"); entrada `index.html` (313 linhas; CSS inline) + `main.js` (472 linhas).
- **Stack:** Vanilla JS (fora do grupo de risco).
- **Categoria:** Lógica (padrões e rotação de figuras; sequência).
- **Chave de `HY.stars`:** `'qual-e-o-proximo'` (`main.js:1`, `main.js:46`).
- **Scripts em ordem:** `<head>`: `../styles/game-viewport.css`, `../styles/visual-assets.css`, `visual-manifest.js` e `visual-assets.js` (`defer`, `index.html:252-254`); fim do body (`index.html:304-311`): `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `shuffle.js` → `rand.js` → `main.js`.
- Entrada: `window.onload = init` (`main.js:472`); `window.addEventListener('resize', scheduleLayoutSequence)` (`main.js:357`).

## Fluxo de telas

`changeScreen(id)` (`main.js:58`) alterna `#screen-<id>`, esconde `#hy-hud` fora do jogo e renderiza as trilhas ao entrar em `tracks`.

1. **Capa** `#screen-cover`: "COMEÇAR" → trilhas; `.hy-back-link btn-back` → `../index.html`.
2. **Trilhas**: `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: ()=>'🔮', accentColor:'#01bebc'})` (`main.js:67-73`); `.hy-back-link` + `.hy-back-spacer` → capa.
3. **Gameplay**: `startTrack` (`main.js:75`) → `HY.score.reset()` → `changeScreen('game')` → `loadChallenge()`. `.hy-back-btn` → `changeScreen('tracks')`.
4. **Resultado**: `finishTrack` (`main.js:459`) → `HY.stars.trackComplete`, `HY.elapsed.stopTrail()`, `#result-modal`; "CONTINUAR" → trilhas.

## Regras e progressão por trilha

Só a camada de figuras muda com a trilha (`tierForTrack`, `main.js:34`):

| Trilha | Ano | Camada | Células da figura | Figuras no pool |
| --- | --- | --- | --- | --- |
| 1–4 | 1º | `facil` | 4 (tetraminós I,O,T,S,Z,J,L) | 7 |
| 5–8 | 2º | `medio` | 5 (pentaminós) | 8 |
| 9–12 | 3º | `dificil` | 6–7 | 5 |

Em **todas** as trilhas: 5 desafios, 3 alternativas, sequência de 4 a 8 cartas antes do "?" (`cardCount = 4 + floor(rand·5)`, `main.js:157`, independente da trilha), e giro de 90° ou de 180° misturados (2 ou 3 desafios de 90° por trilha, o resto 180°, embaralhados em `startTrack`, `main.js:80-83`).

- Não há progressão dentro de cada bloco de 4 trilhas: trilhas 1, 2, 3 e 4 são estatisticamente iguais.
- **Calibragem por ano:** os três degraus de camada coincidem com os anos, mas a calibragem fina (4 trilhas por ano crescendo) não foi feita (CLAUDE.md: demais jogos pendentes).

## Mecânica do desafio

- **Geração** (`generateChallenge`, `main.js:150`): sorteia uma figura da camada, cria `base` com uma cor única por célula (`instantiateShape`, paleta de 7 cores da marca, embaralhada). `rotateStep = trackIncrements[challengeIdx]` (`rotate90` ou `rotate180`). A sequência é `states[0..cardCount-1]`, aplicando o giro a cada passo; a resposta correta é `states[cardCount]`.
- **Distratores:** `wrong1` = um giro além do correto; `wrong2` = primeiro candidato **não repetido** entre: espelho horizontal do correto, espelho do `wrong1`, espelho da base, dois giros além, e por último as cores embaralhadas no mesmo contorno (`main.js:168-176`). Se nenhum for único, usa o último (embaralhado), que pode coincidir.
- **Rotação** (`rotate90`/`rotate180`, `main.js:113-129`): gira o contorno e leva as cores junto; 90° troca `rows` e `cols`.
- **Resposta:** clique **ou** arraste (pointer events) um dos 3 cartões até a casa "?" (`enableOptionDrag`, `main.js:365`; limiar de 8 px; área de soltura com folga de 24 px). Acerto (`handleChoice`, `main.js:431`): trava, `playWin`, `correct()`, a peça aparece no "?" (`fillPlaceholder`), cartão `state-correct pop-in`, 900 ms, `advanceChallenge`. Erro: `playLose`, `wrong()`, `shake-anim`, e o cartão fica `wrong-disabled` após 400 ms; sem limite de tentativas.
- **Repetição:** figura sorteada por desafio com `Math.random` sem exclusão; o mesmo contorno pode repetir na trilha (cores diferentes).

## Layout (parte relevante da mecânica)

- Em largura < 900 px: sequência em fileira com quebra, opções abaixo (CSS).
- Em largura ≥ 900 px (`DESKTOP_MIN_W`, `main.js:239`): `layoutSequence` (`main.js:273`) escolhe o número de colunas que dá o maior cartão `S` (máx. 260 px), monta uma **serpentina** em CSS Grid com setas SVG entre cartas (→ na 1ª linha, ↓, ← na 2ª...), e coloca as 3 opções empilhadas à direita (`--opt-col`). Remedido em 2 `requestAnimationFrame` porque a faixa do topo ajusta o padding depois (`scheduleLayoutSequence`).

## Conteúdo e dados

- `SHAPE_DEFS` (`main.js:11-32`): 20 poliminós (7 facil, 8 medio, 5 dificil) por `rows`, `cols`, `cells`.
- `COLOR_PALETTE` (7 cores da marca, `main.js:6`).
- Instrução fixa: "Observe o giro das cores e escolha o próximo!" (`index.html:286`); modal: "Parabéns, você descobriu o padrão!".

## Integração com os utilitários HY

- `HY.score.reset()` (`main.js:84`); `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:229`); `correct()`/`wrong()` e `playWin/playLose` em `handleChoice`.
- `HY.transition.next(loadChallenge)` em `advanceChallenge` (`main.js:455`); `locked = false` é criado dentro de `loadChallenge`, ou seja, dentro de `fn`.
- `HY.stars.trackComplete`, `HY.elapsed.stopTrail()`, `progress.js` carregado.
- `.hy-back-btn`, `.hy-back-link`, `.hy-back-spacer`, `.hy-instruction` presentes (`index.html:284,286`).
- Visual-assets: sem `data-hy-*`; capa via auto-decorador (`HY-Prisma.png`, objetos `cube`/`cylinder`, `coverSymbol` 🔮). O manifesto não protege nada (`guards: []`), mas as peças são `div` coloridos, sem texto.
- Cuidado: `layoutSequence` posiciona elementos com tamanhos fixos em px e `position` do grid; a regra "conteúdo dentro da área segura" do `elapsed.js` (zoom) interage com esses cálculos (mede `window.innerHeight`, não a altura da raiz).

## Visual

- Tema "cartas" bege: `--card-bg #fdf5e6`, `--card-border #d9b98a`; peças com as 7 cores da marca; seta branca com contorno roxo (SVG inline, `arrowSvg`).
- Tamanho das casas `--cell-size: clamp(10px,3vw,16px)` (opções `--cell-size-mini`), recalculado em px no desktop.
- Animações: `pop-in`, `shake-anim`, fantasma de arraste `.drag-ghost`, realce `.drag-over` no "?", `touch-action: none` nas opções.
- Fontes Luckiest Guy / Nunito.

## Stack observada

- Variáveis globais (`currentChallenge`, `trackIncrements`, `challengeIdx`), DOM criado com `createElement` e `innerHTML`; handlers por `onclick` e `addEventListener` de pointer events em `window` (removidos em `pointerup/cancel`).
- Sem bibliotecas; CSS inline; contém o único cálculo de layout adaptativo em JS dentre os jogos deste lote.
- `main.js` repete `SHAPE_DEFS`, `COLOR_PALETTE`, `renderShapeGrid`, `instantiateShape` e a lógica de modal já presentes em `Espelho Magico/main.js` (cópia literal, com pool menor).

## Componentes candidatos a reutilização

1. **Poliminós e transformações** (`SHAPE_DEFS`, `rotate90/180`, `mirrorH`, `instantiateShape`, `renderShapeGrid`): módulo `HY.shapes` compartilhado com Espelho Magico e Fábrica das Formas.
2. **Arrastar alternativa até um alvo** (`enableOptionDrag`, `main.js:365`): `HY.drag.toTarget(card, {target, onDrop})`, via pointer events com limiar e fantasma; reaproveitável em Organiza Tudo, Combinando Sorvete, etc.
3. **Layout em serpentina com setas** (`layoutSequence`, `arrowSvg`): `HY.layout.serpent(container, items, {maxCard})`, útil em Complete a Sequência e Trem.
4. **Cartão de alternativa com estados** (`.option-card` + `state-correct`/`wrong-disabled`): componente de múltipla escolha de 3 opções.

## Divergências com a documentação existente

- O texto de `jogos-pedagogia.md`/`jogos-mecanicas.md` sobre este jogo não foi reconferido linha a linha aqui; o que o código mostra: dificuldade só por tamanho da figura; sequência de 4–8 cartas e giro 90°/180° não variam por trilha (a ficha pode sugerir progressão numérica).
- A instrução na tela fala em "giro das cores", mas o que gira é a peça inteira (contorno + cores); com 180° a sequência alterna entre dois estados (período 2) e com 90° repete a cada 4 passos.
- A documentação cita arte `HY-Prisma.png`: confirmado só na capa via auto-decorador.

## Riscos e dívidas técnicas

- Sequências de 4–8 cartas com giro de 180° (período 2) ou 90° (período 4) repetem estados; com `cardCount` ≥ 5 é repetição pura de padrão, o que facilita acertar por padrão e não por raciocínio.
- Fallback do `wrong2` (cores embaralhadas) pode igualar o correto em figuras de uma só cor efetiva, mas como as cores são únicas por célula a chance é pequena.
- Peça `I` 1×4 e `O` 2×2: o 180° da `O` mantém contorno e só muda as cores; o 90° da `I` produz 4×1, o que obriga `shapeMaxDim` a ajustar a casa.
- Arrastar usa `window` listeners; se o `pointerup` ocorrer fora da janela sem `pointercancel`, o fantasma pode ficar no `body` (raro).
- Layout desktop depende de `window.innerHeight`; com `html.hy-fit-area`/zoom do `elapsed.js` pode ficar sobrando espaço ou reduzir a área.
- Sem tela de feedback explicando o erro; sem limite de tentativas (cada erro: −50 pontos e conta em estrelas).
- Duplicação de código com Espelho Magico e Fábrica das Formas.
