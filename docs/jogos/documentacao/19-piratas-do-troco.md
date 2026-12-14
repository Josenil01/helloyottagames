# Piratas do Troco

## Identificação
- **Pasta:** `Piratas do Troco/`; entrada `index.html` (385 linhas); lógica em `main.js` (243 linhas). CSS em `<style>` (`index.html:9-274`).
- **Stack:** Vanilla JS (fora do grupo de risco). Sem Tailwind. Fonte Baloo 2 via Google Fonts (`index.html:8`).
- **Scripts em ordem:** `../styles/game-viewport.css` (`:6`) → Google Fonts (`:8`) → `visual-assets.css` e `visual-manifest.js`/`visual-assets.js` (`defer`, `:276-278`) → no fim do `<body>`: `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `main.js` (`:378-383`). Não carrega `shuffle.js` nem `rand.js`.
- **Categoria:** Matemática (subtração por moedas: pagar e guardar o troco).
- **Chave de HY.stars:** `'piratas-troco'` (`main.js:1`).

## Fluxo de telas
`changeScreen(id)` (`main.js:53-59`) troca `.screen.active`, mostra `#hy-hud` só em `game` e redesenha a grade ao entrar em `levels`.
1. **Capa** `#screen-home` (`index.html:330-336`): `.hy-back-link` → `../index.html`; "COMECAR!" → `changeScreen('levels')`.
2. **Mapa das Ilhas** `#screen-levels` (`:338-342`): `HY.stars.renderGrid('level-grid', {onPlay: startLevel, emoji: ()=>'🏴‍☠️', label: 'Ilha N', accentColor:'#f59e0b'})` (`main.js:61-68`); `.hy-back-link` "← Voltar" → `home`.
3. **Gameplay** `#screen-game` (`:345-366`): `startLevel(idx)` (`main.js:70-108`). `.hy-back-btn` (`:349`) → `changeScreen('levels')`. Cabeçalho: contador `Tira: x / y`, `Ilha n — i/5`.
4. **Resultado** `#result-modal` (`:369-376`, "MUITO BEM!"): aparece no 5º desafio; botão "PROXIMA ILHA" chama `handleNext()` (`main.js:239`), que fecha o modal e volta a `levels` (não avança direto).
Sem modal de erro/game over. `window.onload = () => renderLevels()` (`:243`).

## Regras e progressão por trilha
`LEVELS` (`main.js:3-28`): 60 pares `[custo, total]` (5 por trilha, `currentLevelIdx = trilha*5 + n`). A conta é `total - custo`; o troco é `total - custo`.

| Trilha | Total de moedas | Custo | Troco |
|---|---|---|---|
| 1 | 4-7 | 1-3 | 3-5 |
| 2 | 6-10 | 2-5 | 3-7 |
| 3 | 7-12 | 3-6 | 3-7 |
| 4 | 10-14 | 4-8 | 5-7 |
| 5 | 12-16 | 6-9 | 5-8 |
| 6 | 15-19 | 7-11 | 7-9 |
| 7 | 15-20 | 9-13 | 5-8 |
| 8 | 18-23 | 11-15 | 6-8 |
| 9 | 20-26 | 12-16 | 5-12 |
| 10 | 25-32 | 10-20 | 12-15 |
| 11 | 30-38 | 16-22 | 12-16 |
| 12 | 38-50 | 18-30 | 20 |

(Faixas calculadas a partir dos 5 pares de cada trilha.)
- Crescimento contínuo, sem regime por ano; sem tempo, sem vidas. **Calibragem por ano:** nenhuma (1º ano = trilhas 1-4 com totais até 14; 2º = 5-8 até 23; 3º = 9-12 até 50).
- O total de moedas é desenhado literalmente: até 50 elementos no DOM.

## Mecânica do desafio
Cada desafio tem duas etapas na mesma tela:
1. **Pagar:** o texto diz `Tens {total} moedas. Gasta {custo} para pagar!` e a equação `total - custo = ?`. A criança **clica** em `custo` moedas (`handleCoinClick`, `main.js:119-139`); cada uma ganha `.spent` e o contador `Tira: x / custo` sobe. Ao atingir `custo`, `isComplete = true` e `prepareChestPhase()` (`:141-155`).
2. **Guardar o troco:** a equação passa a `total - custo = troco`, aparece o baú (`#chest-zone.active`), as moedas restantes ficam `.locked` e `draggable`. Instrução: `Agora guarda o teu troco de N moedas no BAU!`. Dois modos: **clicar numa moeda e depois no baú** (`chestClicked`, `:157`; `selectedCoin`) ou **arrastar** (HTML5 DnD: `ondragstart` na moeda, `ondragover="allowDrop"`/`ondrop="dropCoin"` no baú, `:163-174`). `moveToChest` (`:176-189`) marca `.spent` e incrementa `chestCount`; contador `No BAU: x / troco`.
3. Ao `chestCount === troco`, após 600 ms `showVictory()` (`:191-206`): `HY.playWin()`, `HY.score.correct()`; se não é o 5º desafio, após 1000 ms `HY.transition.next(nextChallenge)`; no 5º, `HY.elapsed.stopTrail()`, abre modal, `HY.stars.trackComplete(currentTrack)`.
- **Verificação:** não há resposta errada possível: qualquer moeda serve; o sistema só conta quantidades. A criança não digita o resultado: ela *executa* a subtração e o jogo mostra a conta resolvida no fim da etapa 1. Não há repetição por sorteio: os 60 pares são fixos.
- **Feedback:** som procedural (`playSfx`) por clique, moeda `.spent` some/ fica apagada, baú ganha `.drag-over` durante o arrasto, equação revelada.
- **Erro:** inexistente (documentado: "Piratas do Troco não usa `wrong()`"). Estrelas dependem só do tempo.

## Conteúdo e dados
- Só o array `LEVELS` (60 pares). Moeda = `<div class="coin">$</div>` criada por JS (`:91-105`, `:223-235`). O cenário (navio pirata, onda) é SVG inline em `index.html:282-325`. Sem `utils/words.js`.

## Integração com os utilitários HY
- `HY.stars.init('piratas-troco')` (`:1`); `renderGrid` (`:62`); `trackComplete(currentTrack)` (`:203`).
- `HY.score.reset()` e `startChallenge()` em `startLevel` (`:75-76`); `startChallenge()` ao fim de `nextChallenge` (`:236`); `correct()` em `showVictory`; **`wrong()` nunca** (exceção do CLAUDE.md).
- Como `correct()` só ocorre no fim da etapa 2, o bônus de velocidade mede o desafio inteiro (pagar + guardar), tipicamente zerado em trilhas longas (≥10 s).
- `HY.elapsed.stopTrail()` (`:202`); `HY.transition.next(nextChallenge)` (`:198`); o fade esmaece `.hy-play-root` que inclui o baú.
- `.hy-back-btn` com `aria-label` (`index.html:349`) + `.hy-back-spacer` (`:346`); `.hy-back-link` na capa (`:331`) e no mapa (`:341`); `.hy-instruction` em `#instruction-text` (`:353`).
- `visual-assets.js` é carregado, mas não há `data-hy-file`/`data-hy-object`; a ficha cita `HY-BauTesouro.png`/`HY-Moeda.png`, que o código não usa (moeda é um div com "$", baú é CSS).
- Foge do padrão: `HY.playLose()`/`wrong()` ausentes; `unlocked` local é morto.

## Visual
- Tema pirata: fundo azul oceano (`--ocean #0ea5e9`), navio SVG e `.wave` animada (`.scenery`, `.ship-container`), areia/ouro (`--gold #f59e0b`, `--wood`). Paleta própria; não usa tokens `--hy-*`.
- Fonte Baloo 2; `body` `overflow:hidden`, `user-select:none`.
- Moedas em CSS (`.coin`, `index.html:122-155`: normal, `.spent`, `.locked`, `.selected`); baú em CSS com `.chest-lock`.
- Emojis: 🏴‍☠️ (capa, grade), 💰 (modal).
- Animações: ondas, balanço do navio, `.drag-over` no baú; `game-viewport.css` fornece `shake`/`pop`.

## Stack observada
- Variáveis globais: `unlocked`, `currentLevelIdx`, `currentTrack`, `challengeInTrack`, `spentCount`, `chestCount`, `isComplete`, `selectedCoin` (`main.js:30-37`); `onclick`/`ondragover`/`ondrop` inline no HTML.
- `AudioContext` próprio e `playSfx` (`:39-51`) além de `HY.playWin()`.
- Criação de moedas duplicada entre `startLevel` e `nextChallenge`.
- Diferenças: etapa dupla por desafio (pagar → guardar); DnD nativo HTML5; texto em português europeu ("Tens", "Gasta", "Contaste", "BAU" sem acento).

## Componentes candidatos a reutilização
- **Contador de moedas / cartas clicáveis** (`.coin`, `handleCoinClick`): `HY.tokens.render(n, {onToggle})`; também servível a Digite o Resultado/Trem da Soma.
- **Baú como dropzone** (`#treasure-chest`, `allowDrop/dropCoin/chestClicked`): `HY.dropzone(el, {onDrop})` com seleção-por-toque (ver Organiza Tudo).
- **`playSfx` procedural** (idêntico em Mercado Maior ou Menor): `HY.audio.beep`.
- **Bloco de montagem do desafio** duplicado: `renderChallenge(idx)`.
- **Equação em destaque** (`.equation`): componente `HY.equation(text)`.
- **Mapa de trilhas e modal final**: já padrão (`HY.stars.renderGrid`).

## Divergências com a documentação existente
- A ficha diz "o fluxo não chama `HY.score.wrong()`": confirmado, e não existe caminho de erro algum.
- A ficha diz "arrastar ou selecionar": confirmado; porém a etapa de pagar é só clique (sem arrastar).
- A ficha lista arte `HY-BauTesouro.png`/`HY-Moeda.png`: o código não referencia imagens (moeda é CSS + "$"; baú é CSS).
- `HY.stars` registra estrelas por tempo/erros: como erros são sempre 0, 3★ só depende de ≤8 s/desafio (o que em trilhas altas, com até 50 moedas, é inviável de se fazer tocando uma a uma).

## Riscos e dívidas técnicas
- **Estrelas:** sem erros possíveis, pontuação e estrelas viram só velocidade, penalizando as trilhas longas (cliques unitários em até 50 moedas).
- **Arrastar por toque não funciona** (DnD nativo); o caminho tocar-moeda → tocar-baú é a alternativa (e a instrução em texto não explica isso).
- Moedas gastas recebem `pointer-events: none` (`index.html:141-145`), então não podem ser re-clicadas nem re-arrastadas; o contador não é adulterável por esse caminho.
- `setTimeout` de 600/1000 ms não é cancelado ao sair pelo `.hy-back-btn`: `showVictory`/`nextChallenge` rodam depois, possivelmente abrindo o modal na tela de mapas.
- `unlocked` (`:30`, `:204`) é variável morta; a expressão `currentLevelIdx + 1 >= unlocked` não influencia nada.
- Desafios longos criam 50 elementos e dependem de fluxo em `.coins-container` (overflow em telas pequenas, `body` `overflow:hidden`).
- `.coin` é `div` sem `role`/foco (inacessível ao teclado); botão voltar do mapa usa `.btn-large`.
- Mensagem do modal usa "BAU" sem acento; português europeu misturado.
