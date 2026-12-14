# Espelho Mágico

## Identificação

- **Pasta:** `Espelho Magico/`; entrada `index.html` (291 linhas, CSS inline em `<style>` `index.html:8-210`) + `main.js` (378 linhas).
- **Stack:** Vanilla JS (fora do grupo de risco).
- **Categoria:** Lógica / Matemática (simetria e reflexão; a ficha trata como Matemática-Lógica).
- **Chave de `HY.stars`:** `'espelho-magico'` (`main.js:1` e `main.js:64`).
- **Scripts em ordem:** no `<head>` `visual-manifest.js` e `visual-assets.js` (`defer`, `index.html:213-214`) + `../styles/visual-assets.css`; no fim do body (`index.html:282-289`) `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `shuffle.js` → `rand.js` → `main.js`. Também `../styles/game-viewport.css`.
- Entrada: `window.onload = init` (`main.js:378`).

## Fluxo de telas

`changeScreen(id)` (`main.js:76`) alterna `#screen-<id>`, esconde `#hy-hud` fora do jogo e re-renderiza a grade de trilhas quando `id === 'tracks'`.

1. **Capa** `#screen-cover`: "COMEÇAR" → `changeScreen('tracks')`; `.hy-back-link btn-back` → `../index.html`.
2. **Trilhas** `#screen-tracks`: `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: ()=>'🪞', accentColor:'#d046d9'})` (`main.js:85-91`). `.hy-back-link` → `changeScreen('cover')`, com `.hy-back-spacer`.
3. **Gameplay** `#screen-game`: `startTrack(idx)` (`main.js:93`) monta as 5 figuras da trilha, `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. `.hy-back-btn` → `changeScreen('tracks')`.
4. **Resultado:** `finishTrack()` (`main.js:365`): `HY.stars.trackComplete`, `HY.elapsed.stopTrail()`, abre `#result-modal`; "CONTINUAR" → `changeScreen('tracks')`.

## Regras e progressão por trilha

5 desafios por trilha: `CHALLENGE_TYPES = [mirror-select ×3, color-fill ×2]` (`main.js:5`). A dificuldade vem de duas funções:

| Trilha | Ano | Camada de figuras (`tierForTrack`, `main.js:46`) | Células por figura | Dicas no "colorir" (`hintPercentForTrack`, `main.js:52`) |
| --- | --- | --- | --- | --- |
| 1–4 | 1º | `facil` (7 tetraminós do Tetris) | 4 | 60% das células já coloridas |
| 5–8 | 2º | `medio` (9 pentaminós) | 5 | 30% |
| 9–12 | 3º | `dificil` (10 hexa/heptaminós) | 6–7 | 0% (tudo em branco) |

- Dentro de cada bloco de 4 trilhas **nada muda**: as 4 trilhas do mesmo ano têm o mesmo pool, a mesma proporção de dicas e a mesma estrutura (não há progressão crescente dentro do ano, o que o CLAUDE.md exige).
- Número de células em branco no "colorir": `max(1, round(n·(1−dica)))` (`main.js:288`): facil 4 → 2 em branco; medio 5 → 4; dificil → todas.
- **Calibragem por ano:** a estrutura já usa três degraus que coincidem com 1º/2º/3º ano, mas não foi uma calibragem formal pela equipe pedagógica por trilha (CLAUDE.md: demais jogos pendentes) e não há progressão interna a cada ano.

## Mecânica do desafio

- **Sorteio por trilha** (`startTrack`, `main.js:93-111`): `fullPool` = figuras da camada. Para o tipo 1 usa `type1Pool` (só figuras com `rows > 1 && cols > 1`, o que exclui a peça I) e sorteia 3 sem repetição com `HY.rand.pick`; para o tipo 2 sorteia 2 do pool completo (pode repetir uma figura já usada no tipo 1). `challengeShapeDefs` = 3 do tipo 1 + 2 do tipo 2.
- **Instância** (`instantiateShape`, `main.js:131`): cada célula recebe uma cor única da paleta de 7 cores da marca (`COLOR_PALETTE`, `main.js:8`), embaralhada. Por isso nenhuma figura tem mais de 7 células.
- **Tipo 1 – "Qual é o reflexo correto?"** (`setupType1`, `main.js:203`): sorteia o lado do espelho (`pickSide`, evita eixo inexistente em figuras de 1 linha/coluna), desenha figura + barra `🪞` nesse lado (`figure-area side-*`), e 3 cartões: reflexo correto no eixo do espelho, reflexo no outro eixo e reflexo duplo (`'hv'`). Resposta por **clique em um cartão** (`handleType1Choice`, `main.js:257`). Acerto: trava, `playWin`, `correct()`, `state-correct pop-in`, 900 ms, `advanceChallenge`. Erro: `playLose`, `wrong()`, `shake-anim` e o cartão fica `wrong-disabled` (opacidade 30%, sem clique) após 400 ms; sem limite de tentativas.
- **Tipo 2 – "Clique num quadrado vazio e depois na cor certa"** (`setupType2`, `main.js:277`): mostra "Original" e "Espelhada" lado a lado; a espelhada tem células em branco. A criança clica numa célula `.blank` (seleciona, `handleType2CellClick`), depois numa cor da paleta (`handlePaletteClick`, `main.js:324`). A paleta contém exatamente as cores da figura original, embaralhadas. Cor certa: `playWin`, pinta a célula, decrementa `remaining`; ao zerar chama `HY.score.correct()` e avança em 900 ms. Cor errada: `playLose`, `HY.score.wrong()`, `shake-anim` no botão de cor. Clicar numa cor sem célula selecionada é ignorado.
- **Repetição:** figuras do tipo 1 não se repetem na trilha; as duas do tipo 2 não repetem entre si, mas podem coincidir com as do tipo 1. Cores são re-sorteadas a cada desafio.

## Conteúdo e dados

- `SHAPE_DEFS` (`main.js:13-44`): 26 poliminós definidos por `rows`, `cols`, `cells [[r,c]]`: 7 `facil` (I, O, T, S, Z, J, L), 9 `medio`, 10 `dificil`. A peça I (1×4) só entra no tipo 2.
- `COLOR_PALETTE`: roxo `#48076a`, laranja `#ffa800`, rosa `#d046d9`, verde-água `#01bebc`, verde `#6ce67d`, vermelho `#ff3041`, azul `#0a40b5`.
- Textos de instrução fixos em `setupType1/2` (escritos em `#instruction`).

## Integração com os utilitários HY

- `HY.score.reset()` em `startTrack` (`main.js:108`); `startChallenge()` ao fim de `loadChallenge` (`main.js:197`); `correct()`/`wrong()` e `playWin/playLose` nos handlers. No tipo 2, `correct()` conta **uma vez por figura** (ao terminar), enquanto `playWin` toca a cada célula certa.
- `HY.transition.next(loadChallenge)` em `advanceChallenge` (`main.js:361`); não há flag de travamento a destravar (o `currentChallenge` é recriado em `setupType*`, dentro de `fn`).
- `HY.stars.trackComplete`, `HY.elapsed.stopTrail`, `progress.js` carregado.
- `.hy-back-btn` (`index.html:244`), `.hy-back-link` + `.hy-back-spacer` (capa e trilhas), `.hy-instruction` em `#instruction` (`index.html:246`).
- Sem `data-hy-file`/`data-hy-object`: arte da capa vem do auto-decorador (`HY-Espelho.png`, objeto `mirror`; `coverSymbol` 🪞). Os emojis 🪞 da barra do espelho e do card de trilha podem ser substituídos pelo decorador de folhas.

## Visual

- Tema claro azul-água/lilás: `--mirror-bg #cdeef7`, `--mirror-line #7fd4e8`, `--card-bg #fdf5ff`, `--card-border #e2c6f0`; botões e títulos em roxo/laranja da marca.
- Fontes Luckiest Guy (títulos) e Nunito.
- Células de tamanho `--cell-size: clamp(24px, 6.5vw, 42px)` (mini `clamp(14px,4vw,22px)`); a figura é desenhada com `div.shape-cell` coloridos em CSS Grid, sem imagens.
- Animações `pop-in`, `shake-anim`; `.blank.selected` destaca a célula escolhida; `.option-card:active` encolhe.

## Stack observada

- Globais `currentTrack`, `challengeIdx`, `challengeShapeDefs`, `currentChallenge` (objeto de estado por desafio); DOM por `innerHTML` e `onclick` atribuído por propriedade.
- CSS inline no HTML; sem Tailwind; só utils HY. Geometria de reflexão em funções puras (`reflectInstance`, `cloneInstance`).

## Componentes candidatos a reutilização

1. **Renderizador de poliminó em grade** (`renderShapeGrid`, `main.js:154`): `HY.shapes.render(container, instance, {onCellClick})`; útil para Fábrica das Formas e Qual é o Grupo.
2. **Operações de reflexão/rotação** (`reflectInstance`, `cloneInstance`, `validSidesFor`): módulo `HY.shapes.reflect(instance, axis)` (e rotate) reutilizável em jogos de simetria/geometria.
3. **Banco de poliminós por camada** (`SHAPE_DEFS` + `tierForTrack`): `HY.shapes.pool(tier)`.
4. **Paleta de cores clicável** (`palette-row`/`palette-swatch`): componente de seleção "célula → cor" para jogos de colorir.
5. Modal de resultado e `renderTracksGrid` duplicados em vários jogos Vanilla.

## Divergências com a documentação existente

- `jogos-pedagogia.md` (item 27) diz "proporção de pistas de ~60% para 30% e depois zero": confirmado (`main.js:52-56`). "Complexidade das figuras muda": confirmado (camadas por células). Diz "reconhecimento entre alternativas e construção por preenchimento": confirmado.
- A ficha pode sugerir progressão crescente por trilha; no código a dificuldade é constante dentro de cada bloco de quatro trilhas.
- Documentação de arte cita `HY-Espelho.png`: confirmado só na capa por auto-decoração.

## Riscos e dívidas técnicas

- **Eixo ambíguo no tipo 2:** o sorteio do `side` define o eixo (`main.js:283`) mas o tipo 2 não mostra barra de espelho nem indica o lado; nas trilhas 9–12 (0% de dicas) a criança não tem como saber se a reflexão é horizontal ou vertical, e figuras assimétricas dão respostas diferentes. Também nas trilhas 5–8 só 1 célula em 5 tem dica.
- `HY.score.correct()` conta uma vez por figura no tipo 2, mas cada célula certa já toca `playWin`; sem pontuação parcial.
- Em figuras de 7 células (heptominós) e 7 cores, a paleta usa todas as cores; todas as cores distintas, mas contraste entre `#48076a` e `#0a40b5` é baixo para daltonismo.
- **Bug aparente no tipo 2:** o `onclick` é ligado a todas as células em branco no render (`main.js:177-179`) e não é removido ao preencher a célula (`main.js:332-334`). Clicar de novo numa célula já pintada e depois na cor certa passa de novo por `target.color === color` e decrementa `remaining` outra vez (`main.js:336`), podendo zerar antes da hora (figura declarada completa com células ainda em branco) e disparar `HY.score.correct()`/`advanceChallenge` mais de uma vez.
- Pool `facil` sem a peça I no tipo 1 reduz variedade (6 figuras para 3 sorteios).
- CSS morto: `.game-back-btn` no `<style>`.
- Reflexo "duplo" como distrator e "outro eixo" podem coincidir visualmente em figuras simétricas, mas as cores únicas por célula evitam colisões.
