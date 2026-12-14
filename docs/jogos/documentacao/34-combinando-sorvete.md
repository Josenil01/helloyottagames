# Combinando Sorvete

## Identificação

- **Pasta:** `Combinando Sorvete/` (URL pública). Entrada: `index.html` (374 linhas, HTML formatado em várias linhas por tag). Lógica: `main.js` (340 linhas). CSS num `<style>` em `index.html:8-277`.
- **Stack:** Vanilla JS; fora do grupo de risco.
- **Categoria:** Matemática (combinatória: pares com repetição).
- **Chave de `HY.stars`:** `combinando-sorvete` (`main.js:1` e `main.js:44`, duplicada em `init`).
- **Scripts em ordem:** `<head>`: `game-viewport.css` (`index.html:6`), `visual-assets.css` (`:279`), `defer` `visual-manifest.js` e `visual-assets.js` (`:280-281`). `<body>` (`:365-372`): `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. `rand.js` carregado e não usado.
- **Arte (`visual-manifest.js`):** herói `HY-Sorvete.png`, objetos `food-ice-cream` e `food-ice-cream-cne`, `coverSymbol` 🍦, `guards: ["#cones-row", "#flavor-box"]` (esses blocos são montados por JS e protegidos da troca de imagens).
- **Calibragem por ano:** pendente.

## Fluxo de telas

- **Capa** `#screen-cover` (`index.html:286`): 🍦, título, "Monte todas as combinações possíveis!", COMEÇAR, `#total-stars`. Voltar `.hy-back-link.btn-back` vai a `../index.html`.
- **Seleção de trilha** `#screen-tracks` (`:313`): `renderTracksGrid` (`main.js:65`) com `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🍦', accentColor: '#ff3041'})`. Voltar (`.hy-back-link.stat-badge` + `.hy-back-spacer`) leva à capa.
- **Gameplay** `#screen-game` (`:331`): `startTrack` (`main.js:73`) -> `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. `.hy-back-btn` volta à seleção de trilha.
- **Resultado:** `finishTrack` (`main.js:327`) abre `#result-modal` ("Parabéns, você combinou todos os sabores!"); CONTINUAR volta à seleção.
- `changeScreen` (`main.js:56`) liga/desliga `#hy-hud`; início por `window.onload = init`.

## Regras e progressão por trilha

Cinco desafios por trilha. Número de sabores por bloco de 3 trilhas (`FLAVOR_COUNT_BY_BLOCK = [2,3,4,5]`, `blockForTrack = min(3, floor(idx/3))`, `main.js:17-25`). O número de casquinhas é `n(n+1)/2` (`combinationsCount`, `main.js:27`): todas as combinações de 2 bolas com repetição, sem ordem.

| Trilhas | Ano | Sabores | Casquinhas a montar | Calibrada |
| --- | --- | --- | --- | --- |
| 1-3 | 1º | 2 | 3 | Não |
| 4 | 1º | 3 | 6 | Não |
| 5-6 | 2º | 3 | 6 | Não |
| 7-9 | 2º/3º | 4 | 10 | Não |
| 10-12 | 3º | 5 | 15 | Não |

- A divisão em blocos de 3 não coincide com a faixa por ano (1-4/5-8/9-12): a trilha 4 (1º ano) já tem 3 sabores/6 casquinhas, a trilha 8 (2º ano) tem 4 sabores/10 casquinhas, a trilha 9 (3º ano) ainda tem 4 sabores.
- Dentro de cada bloco todas as trilhas são idênticas. Não há tempo, não há número de tentativas.

## Mecânica do desafio

**Geração** (`loadChallenge`, `main.js:84-95`): sorteia `n` sabores com `HY.shuffle(FLAVOR_POOL.slice()).slice(0, n)` (8 sabores no pool) e cria `n(n+1)/2` casquinhas vazias (`{scoops: [], locked: false}`). O universo de respostas é totalmente determinado pelo conjunto sorteado; não existe "resposta pré-calculada".

**Resposta** (duas formas, convergem em `tryAddScoop`, `main.js:266`)
- **Arrastar:** Pointer Events (`startPointerDrag`..`findConeAtPoint`, `main.js:164-255`): arrastar um cartão de sabor cria fantasma, destaca o cone com `.drag-over` e solta sobre `.cone-card`; limiar de 6 px.
- **Selecionar e tocar:** toque sem mover no cartão seleciona o sabor (`selectedFlavorId`, classe `selected`); tocar numa casquinha adiciona uma bola (`card.onclick`, `main.js:136`). A seleção **permanece** depois de cada bola colocada (não é limpa em `tryAddScoop`).
- Tocar numa bola de uma casquinha ainda aberta a remove (`removeScoop`, `main.js:292`); casquinhas fechadas (`locked`) não podem ser alteradas.

**Verificação:**
- 1ª bola: só entra (`scoops.push`), a casquinha tem 2 vagas (`main.js:287-288`).
- 2ª bola: calcula a chave do par ordenado (`[first, flavorId].sort().join('|')`) e compara com todas as outras casquinhas **fechadas** (`pairKeyOf`, `main.js:100`, `274`). Se já existe, é erro: `HY.playLose()`, `HY.score.wrong()`, `shakeCone` (400 ms) e a 2ª bola não entra. Se é nova, entra, a casquinha fecha (`locked = true`) e `checkChallengeComplete`.
- Repetir o mesmo sabor (chocolate+chocolate) é permitido e conta como par próprio; a ordem não distingue pares (A+B = B+A).
- Concluir: quando todas as casquinhas estão fechadas, `HY.playWin()`, `HY.score.correct()` (uma vez por desafio) e `setTimeout(advanceChallenge, 900)`. Como há exatamente `n(n+1)/2` casquinhas e nenhum par repetido, completar todas equivale a ter enumerado todos os pares.
- O único erro é "par duplicado"; nunca há um par "errado" em outro sentido.

**Repetição:** cada desafio sorteia novos sabores; não há controle de repetição entre desafios.

## Conteúdo e dados

`FLAVOR_POOL` (`main.js:6-15`): 8 sabores com `id`, `label`, `hex`: morango `#ff3041`, chocolate `#6b4226`, baunilha `#f0d9a8`, limão `#ffde59`, uva `#8e44ad`, menta `#6ce67d`, laranja `#ffa800`, mirtilo `#4a69bd`. Cada bola é desenhada só com a cor (`slot.style.background`), a identificação é pelo rótulo do cartão e pela cor. Instrução fixa: "Monte cada cone com 2 bolas de sorvete. Pode repetir os mesmos sabores" (`index.html:341-343`).

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | `startTrack` (`main.js:76`). |
| `HY.score.startChallenge()` | Fim de `loadChallenge` (`main.js:94`). |
| `HY.score.correct()` | `checkChallengeComplete` (`main.js:313`). |
| `HY.score.wrong()` | Só no par duplicado (`main.js:277`). |
| `HY.elapsed.stopTrail()` | `finishTrack` (`main.js:329`). |
| `HY.stars` | `trackComplete`, `getStars`, `renderGrid`. |
| `HY.transition.next(loadChallenge)` | Usado (`main.js:323`). |
| `.hy-back-btn`, `.hy-back-link`, `.hy-instruction` | Corretos (`index.html:335`, `289`, `318`, `341`). |
| `data-hy-object` / `data-hy-file` | Não há. |

Foge do padrão: não há trava de interação (`challengeComplete`) durante o atraso de 900 ms; o jogador ainda pode tocar nas casquinhas fechadas (mas elas não respondem) ou nos cartões. Sem `HY.rand`.

## Visual

- Fundo gradiente laranja `#ffa800` -> vermelho `#ff3041` (`index.html:21`).
- Casquinha (`.cone-card.dropzone`): duas bolas empilhadas (`.scoops-stack`, `.scoop-slot`, sobrepostas por margem negativa de 28%) sobre `.cone-shape`; bolas vazias tracejadas; fechada recebe `.locked`.
- Caixa de sabores `#flavor-box`: cartões `.flavor-card.draggable` com bola colorida e rótulo; fantasma `.drag-ghost` no arraste; `.drag-over` no cone de destino.
- Tamanho da bola `--scoop-size: clamp(30px, 7vw, 44px)`. Fontes Nunito e Luckiest Guy; `user-select: none`.
- A imagem do sorvete do herói vem de `visual-assets`.

## Stack observada

- Estado global (`main.js:37-41`); `renderCones` e `renderFlavorBox` reconstroem o DOM com `createElement`/`innerHTML`; `onclick` atribuído por casquinha e por bola.
- Pointer Events manuais (mesmo padrão dos jogos irmãos). Cores apenas por CSS inline do JS (`style.background`); sem SVG nem emoji de sorvete no jogo.
- HTML formatado em estilo Prettier (indentação 2 espaços), enquanto Sudoku/Cobra/Mercado usam 4; o `<style>` também usa 2.

## Componentes candidatos a reutilização

- **Arrastar bandeja para alvo com `.drag-over`** (`main.js:164-255`): `HY.drag.attach(el, {dropSelector, onDrop, onSelect})`; é o terceiro jogo com a mesma cópia.
- **Seleção persistente de origem + toque no alvo** (`selectedFlavorId`, `main.js:136-138`, `257-261`): padrão "pegar e colocar" para toque.
- **Enumeração de pares sem ordem e chave canônica** (`pairKeyOf`): `HY.combo.key(list)`/`HY.combo.countWithRepetition(n)` para jogos de contagem.
- **Modal de resultado e grade de trilhas** (duplicados em todos).

## Divergências com a documentação existente

- `jogos-pedagogia.md` e `jogos-mecanicas.md` descrevem 2/3/4/5 sabores e 3/6/10/15 pares: confirmado. A documentação não explicita que a divisão em blocos de 3 diverge da faixa por ano do `CLAUDE.md`.
- A documentação diz que o jogo "impede combinações duplicadas": é uma validação **ao fechar** a casquinha; enquanto há só 1 bola não existe validação nem aviso, e duas casquinhas abertas podem acabar com o mesmo par candidato (a segunda a fechar é a rejeitada).
- A ficha atual fala em "casquinhas" como cones; o cone em código (`.cone-card`) é apenas o contêiner, e não há desenho próprio do cone além de `.cone-shape` em CSS.

## Riscos e dívidas técnicas

- Calibragem por ano pendente; blocos de 3 trilhas idênticas, sem progressão dentro do bloco.
- Sabores diferenciados quase só por cor (chocolate `#6b4226` vs laranja, baunilha vs limão): problema de daltonismo e de ambiguidade; sem ícone ou padrão. O rótulo só aparece no cartão da bandeja, não nas bolas.
- A bola 1 de uma casquinha pode ser removida só enquanto aberta; uma vez fechada, um par errado "no lugar" não pode ser desfeito (não há par errado, mas a criança pode querer reorganizar).
- Sem trava durante os 900 ms finais; um toque extra após `checkChallengeComplete` não faz nada, mas `advanceChallenge` não pode ser cancelado ao voltar (pode abrir o modal ou carregar desafio depois de sair).
- Feedback de erro apenas o tremor; não explica "esse par já existe" nem indica qual casquinha o contém.
- Com 15 casquinhas em celular, `#cones-row` com `flex-wrap` pode exceder a altura da tela (área segura reduz por `zoom` em desktop; celular não tem a regra).
- `rand.js` não usado; `HY.stars.init` duplicado; `.game-back-btn` morto se existir no CSS.
