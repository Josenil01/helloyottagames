# O Caminho Mais Rápido

## Identificação

- **Pasta:** `O Caminho Mais Rapido/` — entrada `index.html` (308 linhas); lógica em `main.js` (830 linhas). Nenhum `.css` externo: estilos em `<style>` (`index.html:8-224`).
- **Stack:** Vanilla JS (sem React/Babel; fora do grupo de risco). Funções globais, `onclick` inline, SVG montado por `innerHTML`.
- **Categoria:** Matemática (grafos / menor caminho). `data-category` definido no `index.html` raiz.
- **Chave de HY.stars:** `'caminho-mais-rapido'` (`main.js:1` e `main.js:99`; chamada duplicada, inofensiva).
- **Scripts em ordem** (`index.html:226-229` e `299-306`): `styles/game-viewport.css`, `styles/visual-assets.css`, `utils/visual-manifest.js` (defer), `utils/visual-assets.js` (defer), `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. Nota: `rand.js` é carregado mas **não é usado** (nenhuma chamada a `HY.rand` em `main.js`); `HY.shuffle` é usado.
- **Inicialização:** `window.onload = init` (`main.js:830`).

## Fluxo de telas

Telas são `div.screen` alternadas por `changeScreen(id)` (`main.js:111-118`), que mostra `#hy-hud` só em `'game'`, troca `.active`, atualiza o contador de estrelas e, ao ir para `tracks`, chama `renderTracksGrid()`.

1. **Capa** `#screen-cover` (`index.html:236`): emoji 🗺️, título, botão COMEÇAR (`changeScreen('tracks')`), total `⭐ n/36`. Botão voltar `.hy-back-link` -> `../index.html`.
2. **Seleção de trilha** `#screen-tracks` (`index.html:248`): `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🗺️', accentColor: '#0a40b5'})` (`main.js:120-126`). Voltar (`.hy-back-link`, com `.hy-back-spacer`) -> `changeScreen('cover')`.
3. **Gameplay** `#screen-game` (`index.html:258`): `startTrack(idx)` (`main.js:128-134`) zera `challengeIdx`, chama `HY.score.reset()`, muda de tela e `loadChallenge()`. Botão voltar `.hy-back-btn` -> `changeScreen('tracks')` (não pede confirmação nem para o cronômetro explicitamente).
4. **Resultado:** modal `#result-modal` (`index.html:291`) aberto por `finishTrack()` (`main.js:816-823`) com estrelas; CONTINUAR -> `handleModalContinue()` fecha o modal e vai para `tracks`.

Entre desafios: `nextChallenge()` incrementa `challengeIdx` e `HY.transition.next(loadChallenge)` (`main.js:810-814`).

## Regras e progressão por trilha

5 desafios por trilha (`CHALLENGES_PER_TRACK`). Desafios 1-3 (índices 0-2) = caminho único; 4-5 (índices 3-4) = multi-personagem (`isMultiChallenge`, `main.js:151`). Número de nós: `round(6 + 6·idx/11)` (`main.js:139`). Personagens: `[2,2,3,4][min(3, floor(idx/3))]` (`main.js:24`, `143-149`). Distância mínima início-casa no caminho único: 2 se n ≤ 8, senão 3 (`main.js:382-386`).

| Trilha | Nós | Personagens (desafios 4-5) | Dist. mín. início-casa (desafios 1-3) | Ano |
| --- | --- | --- | --- | --- |
| 1 | 6 | 2 | 2 | 1º (não calibrada) |
| 2 | 7 | 2 | 2 | 1º |
| 3 | 7 | 2 | 2 | 1º |
| 4 | 8 | 2 | 2 | 1º |
| 5 | 8 | 2 | 2 | 2º |
| 6 | 9 | 2 | 3 | 2º |
| 7 | 9 | 3 | 3 | 2º |
| 8 | 10 | 3 | 3 | 2º |
| 9 | 10 | 3 | 3 | 3º |
| 10 | 11 | 4 | 3 | 3º |
| 11 | 11 | 4 | 3 | 3º |
| 12 | 12 | 4 | 3 | 3º |

Observação: o bloco de personagens é por grupos de 3 trilhas (idx/3), não por ano (4 trilhas); logo a divisão de dificuldade não coincide com a calibragem por ano. **Nenhuma trilha foi calibrada por ano** (sem parâmetros por ano; a dificuldade é uma rampa contínua em número de nós).

## Mecânica do desafio

**Caminho único** (`loadSingleChallenge`, `main.js:406-425`): mede o container (`measureGraphContainer`, `main.js:15-22`, mínimo 280 px) e usa a medida como `viewBox`; gera grafo (`generateGraph`); `pickStartHouse` (`main.js:388-404`) sorteia início com BFS e casa a distância ≥ mínima (200 tentativas, fallback: nó mais distante do nó 0). A criança clica em nós: clicar no último nó remove-o do caminho (desfaz), clicar em vizinho ainda não visitado do último o adiciona (`handleSingleNodeClick`, `main.js:427-436`). VERIFICAR fica habilitado só quando o último nó é a casa (`updateSingleHud`). `verifySinglePath` (`main.js:500-524`): correto se `passos === shortestDistance`; acerto -> `HY.playWin()`, `HY.score.correct()`, botão desabilitado, após 900 ms `finishTrack()` ou `nextChallenge()`; erro -> `HY.playLose()`, `HY.score.wrong()` e `shake-anim` por 400 ms no `.graph-wrap`. Não há limite de tentativas.

**Multi-personagem** (`loadMultiChallenge`, `main.js:660-687`): 2 a 4 personagens (abas coloridas, `renderCharacterTabs`), cada um com início e casa tais que o único caminho mínimo passa por um nó "hub". Condições em `pickPairThroughHub` (`main.js:585-610`): o hub é obrigatório (`isHubMandatory`, `main.js:529`), o caminho mínimo é único (`countShortestPathsAndReconstruct`, `pathCount === 1`) e não divide arestas com os de outros personagens. A criança traça o caminho de cada personagem (troca de aba preserva caminhos) e digita a letra do hub num input de 1 caractere. `verifyMultiPath` (`main.js:765-796`): todos os caminhos terminam na casa com `passos === shortest` **e** letra igual ao hub (maiúscula forçada). Marca `state-correct`/`state-wrong` apenas conforme a letra (o input fica verde mesmo quando um caminho está errado). Acerto/erro como no caminho único.

**Geração do grafo:** `generateNodePositions` (`main.js:159-180`, amostragem com distância mínima, margem 34 px, relaxa 15% a cada 1500 tentativas); `generateEdges` (`main.js:254-293`, árvore geradora aleatória + `round(n·0.4)` arestas extras) com ângulo mínimo de 30° entre arestas do mesmo nó (`MIN_EDGE_ANGLE_DEG`, `main.js:185`); melhor de até 15 (ou 40 com hub) tentativas (`generateGraph`, `generateGraphWithHub`). `connectHubFirst` garante grau do hub ≥ `min(n-1, 2·personagens)`. `generateMultiChallenge` (`main.js:643-658`) tem degradação: 25 tentativas com N personagens, 25 com N-1, 60 com 2; se tudo falhar lança `Error` (tela travada, sem tratamento).

**Repetição:** nada impede repetição; tudo é sorteado por `Math.random`/`HY.shuffle` a cada desafio, sem pool nem histórico.

## Conteúdo e dados

Sem banco de dados: o conteúdo é 100% procedural. Identificadores `LETTERS` A-Z (`main.js:7`; até 12 nós usados). Cores dos personagens `CHARACTERS_META` (`#ff3041`, `#0a40b5`, `#ffa800`, `#6ce67d`; `main.js:28-33`); caminho único usa laranja `#ffa800`. Ícones de pessoa e casa são SVG inline (`personIconSvg`, `houseIconSvg`, `main.js:37-54`), ancorados abaixo do nó, ou acima se não couber (`clampMarkerAnchor`, `main.js:66-77`, `MARKER_GAP = 54`).

## Integração com os utilitários HY

- `HY.score.reset()` em `startTrack` (`main.js:131`); `startChallenge()` ao fim de `loadChallenge` (`main.js:807`); `correct()`/`wrong()` nos dois verificadores. `HY.playWin/playLose` presentes.
- `HY.elapsed.stopTrail()` em `finishTrack` (`main.js:818`); `HY.stars.trackComplete` (`main.js:817`); `renderGrid` na seleção.
- `HY.transition.next(loadChallenge)` (`main.js:813`). O primeiro desafio não usa transição (chamada direta).
- `progress.js`: automático via wrap de `HY.score`.
- `.hy-back-btn` na tela de jogo (`index.html:259`, `aria-label="Voltar"`); `.hy-back-link` na capa e seleção. `.hy-instruction` em `#instruction` (`index.html:262`).
- Visual-assets: não há `data-hy-file`/`data-hy-object` no jogo; `visual-assets.js` troca emojis por PNG via `library.games[pasta]` e o emoji 🗺️ da capa/trilhas pode ser substituído pelo mapeamento do manifesto. Ícones SVG de pessoa/casa **não** passam pela biblioteca (a ficha em `docs/jogos/36-*.md` cita HY-Casa1/Estrada/Carro, mas o código não os usa explicitamente).
- Desvios do padrão: `#hy-hud` é manipulado diretamente em `changeScreen` (`display` flex/none) além da regra `html.hy-playing`; botão voltar `.game-back-btn` está definido no CSS (`index.html:80`) mas não é usado (código morto); existe `.btn-back` em classes da capa sem CSS próprio. Falta `HY.stars.init` chamado só uma vez (ok).

## Visual

Fundo gradiente `linear-gradient(160deg, #0a40b5, #01bebc)`, texto branco. Fontes: Luckiest Guy (`.font-game`, botões, letras dos nós) e Nunito. Nós: círculos brancos r=15 com borda roxa `--hy-purple`; no caminho viram laranja `--hy-orange`. Arestas brancas 35% de opacidade; caminho traçado com `stroke-width: 5`. Botões `.btn-large` 3D laranja, `.btn-restart` branco, `.step-counter` cápsula branca, modal com cantos 30 px. Animações: `shake-anim` (de `game-viewport.css`) e transição do `HY.transition`. Sem tema de sala de aula.

## Stack observada

Vanilla JS puro; estado em variáveis globais (`graph`, `currentPath`, `multiGraph`, `characters`, `characterPaths`, ...); DOM por `innerHTML` (todo o SVG é redesenhado a cada clique) e handlers `onclick="handleSingleNodeClick(i)"` embutidos em strings. CSS em `<style>` do `index.html`. Sem bibliotecas externas. Diferenças: geração procedural de grafos com SVG (único jogo assim), medição do container em tempo de execução para definir o espaço de coordenadas.

## Componentes candidatos a reutilização

- **Modal de resultado com estrelas** (`index.html:291`, `finishTrack`/`handleModalContinue`): padrão repetido em vários jogos. Sugestão: `HY.result.show({stars, onContinue})`.
- **Grade de trilhas + contador total de estrelas** (`updateGlobalStats`, `renderTracksGrid`, `main.js:103-126`): `HY.stars.mountTrackScreen({gameKey, emoji, accent})`.
- **Gerador/renderizador de grafos SVG** (`generateGraph`, `svgNodesHtml`, `svgEdgesHtml`, `clampMarkerAnchor`): módulo `utils/graph.js` com `HY.graph.generate(n, w, h, opts)` e `HY.graph.render(svg, state, onNodeClick)`.
- **Animação de erro** (`shake-anim` com reflow forçado, `main.js:519-522`): `HY.fx.shake(el)`.
- **Troca de telas** `changeScreen`: igual em muitos jogos vanilla; `HY.screen` já existe em `utils/screen.js` (não usado aqui).

## Divergências com a documentação existente

- `docs/jogos-pedagogia.md` diz "6 a 12 pontos" e personagens "2, 2, 3 e 4 por blocos de três trilhas": confirmado. A ficha diz "6 a 12 nós": confirmado.
- A ficha de `docs/jogos/36-*.md` lista objetos house/road/car da capa; o código não referencia imagens, só emojis e SVG inline.
- `jogos-pedagogia.md` sugere "3º-5º ano" de entrada; a calibragem do CLAUDE.md é 1º-3º ano e o jogo não tem parâmetros por ano.
- Na documentação a verificação multi exibe "letra do cruzamento"; no código o feedback visual do input depende só da letra, não dos caminhos.

## Riscos e dívidas técnicas

- `generateMultiChallenge` pode lançar `Error` sem captura (tela em branco no desafio).
- Em `finishTrack` / voltar durante `setTimeout(900)`: sair para `tracks` antes de o timeout disparar ainda chama `nextChallenge`/`finishTrack` (bug potencial; sem cancelamento do timer).
- Clique duplo em VERIFICAR no multi-personagem durante os 900 ms contabiliza `correct()` mais de uma vez (o botão do multi não é desabilitado, ao contrário do caminho único).
- `window.onload = init` e `HY.stars.init` duplicado; `rand.js` sem uso; CSS `.game-back-btn` morto.
- Acessibilidade: nós SVG sem `role`/foco/teclado; só cliques. Input de letra sem `inputmode`.
- Layout depende de `getBoundingClientRect` no momento do carregamento; rotação/redimensionamento não regenera nem reescala (o `viewBox` fixo mantém proporção).
- Aleatoriedade total: dificuldade real varia (grafos esparsos ou densos), sem controle pedagógico por trilha além de n.
