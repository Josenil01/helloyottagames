# Mercado Maior ou Menor (título na página: "Mercado dos Gigantes - Comparação")

## Identificação
- **Pasta:** `Mercado Maior ou Menor/`; entrada `index.html` (270 linhas); lógica em `main.js` (245 linhas). CSS em `<style>` (`index.html:8-202`); sem arquivo .css do jogo.
- **Stack:** Vanilla JS (fora do grupo de risco). Sem Tailwind. Fonte Baloo 2 via Google Fonts (`index.html:7`).
- **Scripts em ordem:** `../styles/visual-assets.css` (`:205`), `../utils/visual-manifest.js` e `visual-assets.js` (`defer`, `:206-207`), depois no fim do `<body>`: `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `main.js` (`:263-268`). Não carrega `game-viewport.css`, `shuffle.js` nem `rand.js`.
- **Categoria:** Matemática (comparação de grandezas visuais; tema "gigante").
- **Chave de HY.stars:** `'mercado-maior-menor'` (`main.js:1`). Mantém também um `localStorage` próprio `mercado_gigantes_v1` (`main.js:112-118`).

## Fluxo de telas
`changeScreen(id)` (`main.js:125-132`) toca um bip, remove `.active` das `.screen`, ativa `#screen-<id>`, ajusta `#hy-hud` (visível só em `game`) e redesenha a grade ao entrar em `levels`.
1. **Capa** `#screen-home` (`index.html:217-224`): `.hy-back-link` → `../index.html`; botão "AJUDAR!" → `changeScreen('levels')`; mostra `⭐ n/12` (`#total-stars`).
2. **Trilhas** `#screen-levels` (`:227-234`): `.hy-back-link` "← Voltar" → `changeScreen('home')`; `HY.stars.renderGrid('level-grid', {onPlay: startLevel, emoji:'🛒', label:'Pedido N', accentColor:'#10b981'})` (`main.js:134-141`).
3. **Gameplay** `#screen-game` (`:237-250`): `startLevel(idx)` (`main.js:149-178`) monta o 1º desafio e chama `changeScreen('game')`. `.hy-back-btn` → `changeScreen('levels')`.
4. **Resultado:** ao acertar o 5º desafio, `#result-modal` ("Muito bem!", `index.html:254-261`) com `HY.elapsed.stopTrail()`; o botão "PRÓXIMO" executa `handleModalAction()` (`main.js:219-222`) que fecha o modal e volta a `levels` (nunca avança direto para a próxima trilha).
Não há modal de erro nem de game over.

## Regras e progressão por trilha
Dados em `LEVELS` (`main.js:10-83`): 60 desafios fixos, 5 por trilha (`currentLevelIdx = trilha*5 + n`). Cada desafio traz `type` (fruit, bread, bottle, ladder), `task` (`maior`/`menor`) e `items` com `val` (tamanho em px passado ao SVG) e `label` (rótulo não exibido).

| Trilha | Desafios | Alternativas | Tipos/tarefas | val (min-max) |
|---|---|---|---|---|
| 1 | 1-5 | 2 | fruit/bread/bottle/ladder; maior, menor, maior, menor, maior | 40-180 |
| 2 | 6-10 | 2 no 1º, 3 nos outros 4 | mistos, mais "menor" | 40-200 |
| 3 | 11-15 | 3 | mistos | 30-200 |
| 4 | 16-20 | 3 | mistos | 35-210 |
| 5 | 21-25 | 3 | mistos | 45-205 |
| 6 | 26-30 | 3 | mistos | 45-215 |
| 7 | 31-35 | 3 | mistos | 40-220 |
| 8 | 36-40 | 3 | mistos | 50-220 |
| 9 | 41-45 | 3 | mistos | 45-225 |
| 10 | 46-50 | 3 | mistos | 35-230 |
| 11 | 51-55 | 3 | mistos | 30-240 |
| 12 | 56-60 | 3 | mistos | 25-245 |

- A dificuldade quase não muda: da trilha 3 em diante todas têm 3 itens e o que varia é o tipo/tarefa e a distância entre valores (diferenças de ~30 a 90 px). Não há progressão monotônica comprovada.
- **Calibragem por ano:** nenhuma trilha calibrada (1º/2º/3º ano não diferenciados).
- Último item `val` das trilhas altas chega a 245 px (SVG com `width`/`height` = `val`); cabe em 900 px de container só porque são 3 itens.

## Mecânica do desafio
- **Geração:** não há sorteio. O desafio é lido de `LEVELS[currentTrack*5 + challengeInTrack]`; `startLevel`/`nextChallenge` (`main.js:224-244`) duplicam o mesmo bloco de montagem. A ordem dos itens na tela é a do array (já "embaralhada" à mão). Mesma sequência a cada partida.
- **Resposta:** clicar (ou tocar) em um `.item-box` (`box.onclick`, `:172`). Não há teclado nem arrastar.
- **Alvo:** `targetVal = max` ou `min` dos `val` conforme `task` (`:156-158`); compara por `item.val === targetVal`.
- **Instrução:** `#instruction` recebe `Escolha o MAIOR!` ou `Escolha o MENOR!` (`:179`); o elemento tem `.hy-instruction` (`index.html:244`).
- **Acerto** (`handleChoice`, `:180-217`): `isLocked = true`, bip agudo, `HY.playWin()`, `HY.score.correct()`, o item cresce e ganha brilho dourado; após 800 ms `HY.transition.next(nextChallenge)` ou, no 5º, modal de fim. No 5º acerto: `HY.stars.trackComplete(currentTrack)`, `stars[currentTrack]=1`, `unlocked`, `saveProgress()` e `updateStats()`.
- **Erro** (`:210-216`): bip grave, `HY.playLose()`, `HY.score.wrong()`, `el.style.animation = 'shake 0.4s'` por 400 ms. Não bloqueia nem registra o erro: a mesma opção errada pode ser clicada repetidamente e cada clique desconta 50 pontos.
- **Repetição:** impossível dentro de uma trilha (lista fixa); entre partidas é idêntica.
- **Transição:** `HY.transition.next(nextChallenge)`; `isLocked = false` é feito dentro de `nextChallenge` (`:227`), conforme o padrão.

## Conteúdo e dados
- `TYPES` (`main.js:3-7`): quatro funções que retornam SVG inline (`viewBox 100x100`; a escada `50x100`): fruta (maçã vermelha), pão, garrafa azul, escada de madeira. O parâmetro é o tamanho em px, aplicado como `width`/`height`.
- `LEVELS`: 60 entradas, ~15 por tipo. Os `label` (Pequena, Grande, Pãozão, "Garrfona" com erro de digitação em `main.js:15`) não aparecem na tela.
- Sem uso de `utils/words.js`.

## Integração com os utilitários HY
- `HY.stars.init('mercado-maior-menor')` (`:1`), `renderGrid` (`:135`), `trackComplete` (`:195`).
- `HY.score.reset()` e `startChallenge()` em `startLevel` (`:154-155`); `startChallenge()` em `nextChallenge` (`:228`); `correct()`/`wrong()` em `handleChoice`.
- `HY.elapsed.stopTrail()` ao abrir o modal (`:207`); `progress.js` automático.
- `HY.transition.next(nextChallenge)` (`:204`).
- `.hy-back-btn` (`index.html:239`) + `.hy-back-spacer`; `.hy-back-link` na capa (`:218`) e trilhas (`:229`); `.hy-instruction` na instrução (`:244`).
- `visual-assets.js` é carregado, mas nenhum elemento usa `data-hy-file`/`data-hy-object`; a ficha cita `HY-Mercado.png`, `HY-Carrinho.png`, `HY-Maca.png`, que o código não referencia.
- Foge do padrão: progresso duplicado (`HY.stars` e `localStorage` próprio `mercado_gigantes_v1`); som próprio via `AudioContext` além de `HY.playWin/Lose`.

## Visual
- Tema "cozinha de gigante": fundo azul-céu (`--sky #bae6fd`) com `.scenery` fixo e `.shelf` marrom (`--wood`) em `bottom:150px`. Paleta própria: `--primary #8b5cf6`, `--secondary`, `--success`, `--danger` (`index.html:9-17`); não usa os tokens `--hy-*`.
- Fonte "Baloo 2" (declarada `"Baloo 2", cursive`); `body` `overflow:hidden`, `user-select:none`.
- Imagens: SVG inline (ver acima); emojis 🍎 ⚖️ 😋 🛒 ⭐. Sem PNG HY.
- Animações: `bounce` no cartão de instrução, transição de `transform` com cubic-bezier nos itens (`:123`), `scale(1.3) translateY(-20px)` no acerto. O `shake` do erro não tem `@keyframes` definido neste HTML nem em `elapsed.js`, e `game-viewport.css` não é carregado: provavelmente não anima (verificar no navegador).

## Stack observada
- Variáveis globais (`unlocked`, `stars`, `currentLevelIdx`, `currentTrack`, `challengeInTrack`, `isLocked`; `main.js:85-90`) e `onclick` inline.
- `window.onload = init` (`:246`): `loadProgress`, `renderLevelGrid`, `updateStats`.
- DOM por `innerHTML` com templates de SVG; `box.onclick` atribuído por item.
- Diferenças: som próprio com `AudioContext` criado no carregamento; persistência em `localStorage`; layout `.container` `100vh` com `overflow:hidden` no body.

## Componentes candidatos a reutilização
- **Bloco de montagem do desafio** duplicado (`startLevel` vs `nextChallenge`): extrair `renderChallenge(idx)`.
- **Contador de progresso/estrelas na capa** (`updateStats`): sugestão `HY.stars.totalStars()`.
- **Bip procedural** (`playSfx`, `:92-104`): repete em Piratas do Troco (`playSfx` idêntico); mover para `HY.audio.beep(freq, type, dur)`.
- **Grade de trilhas e modal final:** já padrão (`HY.stars.renderGrid`; modal de "Muito bem").
- **Biblioteca de SVGs de itens (`TYPES`)**: parametrizar por `HY.visual`/manifesto em vez de SVG inline.
- **Efeito de acerto** (scale + brilho): candidato a classe CSS compartilhada.

## Divergências com a documentação existente
- `jogos-mecanicas.md` diz "duas alternativas em itens iniciais e três em muitos posteriores": confirmado; na verdade 2 alternativas só nos 6 primeiros desafios (trilha 1 e 1º da 2) e 3 em todo o resto.
- `jogos-mecanicas.md` afirma que o gabarito usa os valores dos itens (tamanho): confirmado, sem preço envolvido.
- A documentação menciona `localStorage` e `HY.stars`: ambos existem de fato (dois sistemas de progresso).
- A ficha lista arte `HY-Mercado.png`/`HY-Carrinho.png`/`HY-Maca.png`: não há uso de PNG no código.
- A documentação trata como "12 trilhas × 5 desafios": confirmado (60 entradas), porém fixas e sem sorteio.

## Riscos e dívidas técnicas
- Erro não é rastreado: clicar repetidamente na mesma opção errada pune várias vezes; sem feedback visual de "já tentado".
- `shake` possivelmente sem `@keyframes` (erro sem animação visível).
- Progresso duplicado: `unlocked` local (`:85`) e `stars[]` do `localStorage` são gravados mas só alimentam `updateStats`; o desbloqueio real vem de `HY.stars` (sessionStorage). Os dois podem divergir (ex.: `⭐ n/12` persiste após fechar a aba, enquanto as trilhas voltam a bloquear).
- `isLocked` só é liberado em `nextChallenge`; ao sair pelo `.hy-back-btn` durante os 800 ms depois do acerto, o `setTimeout` pendente ainda chama `nextChallenge`/abre o modal.
- Ordem das opções é fixa; a resposta correta aparece sempre em posições previsíveis dentro de cada desafio (mas varia entre eles).
- Rótulo com erro de digitação ("Garrfona"), não exibido.
- `AudioContext` criado no carregamento (política de autoplay pode deixá-lo suspenso até gesto; `playSfx` engole o erro).
- Sem `aria-label` nos itens clicáveis (`div.item-box`, não focáveis por teclado).
- Escada com `width = size/2`; em 3 itens grandes pode estourar largura em telas estreitas (layout com `gap:40px` e `min-width:150px`).
