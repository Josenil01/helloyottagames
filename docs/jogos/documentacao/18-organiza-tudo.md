# Organiza Tudo

## Identificação
- **Pasta:** `Organiza Tudo/`; entrada `index.html` (46 linhas); lógica em `main.js` (450 linhas), carregado como `<script type="text/babel" src="main.js">` (`index.html:45`).
- **Stack:** React 18.3.1 + Babel standalone 7.26.10 com `main.js` externo. **Grupo de risco** (CLAUDE.md): não alterar o ponto de entrada nem a ordem dos scripts.
- **Scripts em ordem** (`index.html`): `../styles/game-viewport.css` (`:6`) → Tailwind CDN (`:10`) → `../vendor/react@18.3.1...` e `react-dom` (`:13-14`) → `../utils/audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js` (`:18-23`) → `../vendor/babel@7.26.10.min.js` (`:24`) → `<style>` com `.no-scrollbar` (`:26-35`) → `visual-assets.css` e `visual-manifest.js`/`visual-assets.js` (`defer`, `:38-40`) → `main.js` (`:45`). Não usa `utils/challenges/`.
- **Categoria:** Lógica / classificação (cor, forma, tema).
- **Chave de HY.stars:** `'organiza-tudo'` (`main.js:1`, protegida por `if (window.HY && window.HY.stars)`).
- **Nota:** o `<html lang>` é `pt-PT` e o texto usa português europeu em parte ("Escolhe a Fase", "Arrumaste", "Voltar às Fases").

## Fluxo de telas
Estado `gameState` (`useState('cover')`, `main.js:125`): `cover` → `levelSelect` → `playing` → `levelComplete`. Retorno condicional por `if` (um retorno por estado, `:260-493`).
1. **Capa** (`:260-285`): `<a className="hy-back-link" href="../index.html">`; botão "JOGAR" → `setGameState('levelSelect')`.
2. **Seleção** (`:290-298`): `.hy-back-link` → `cover`; `<div id="hy-track-grid">` preenchido por `useEffect` com `HY.stars.renderGrid('hy-track-grid', { onPlay: (i) => startLevel(i + 1), accentColor: '#10b981' })` (`:251-255`).
3. **Gameplay** (`:337-492`): `startLevel(levelId)` (`:143-160`). O `.hy-back-btn` (`:340`) → `levelSelect`.
4. **Fase concluída** (`:303-332`): botão "Próxima Fase" (`startLevel(currentLevel.id + 1)`, só se `id < LEVELS.length`) e "Voltar às Fases" (→ `levelSelect`).
`React.useLayoutEffect` esconde/mostra `#hy-hud` conforme `gameState === 'playing'` (`:126-129`). Sem `window.onload`; montagem com `ReactDOM.createRoot` (`:449-450`).

## Regras e progressão por trilha
O código tem **6 fases**, não 12 trilhas: `LEVELS` (`main.js:6-121`) com `id` 1-6. Cada fase = 1 desafio com 9 itens e 3 caixas (3 itens por caixa). O grid de `HY.stars.renderGrid` sempre mostra 12 cartões (`stars.js:5`).

| Trilha/Fase | Título | Critério | Caixas | Itens |
|---|---|---|---|---|
| 1 | Cores Divertidas | cor | Vermelho, Azul, Amarelo | 9 emojis |
| 2 | Mundo das Formas | forma | Círculos, Quadrados, Triângulos | 9 |
| 3 | Mistura Maluca | tema | Animais, Frutas, Veículos | 9 |
| 4 | Natureza Mágica | elemento | Água, Fogo, Terra | 9 |
| 5 | Guarda-Roupa | parte do corpo | Cabeça, Corpo, Pés | 9 |
| 6 | Hora do Lanche | tipo de alimento | Doces, Salgados, Bebidas | 9 |
| 7-12 | inexistentes | — | — | — |

- **Calibragem por ano:** nenhuma; não há estrutura de 12 trilhas (1-4 / 5-8 / 9-12) nem progressão de tamanho ou de opções: todas as fases têm 3 caixas e 9 itens; a dificuldade só varia pelo conceito classificado.
- Sem tempo limite nem vidas.

## Mecânica do desafio
- **Geração:** sem sorteio de conteúdo; cada fase usa o array fixo. Apenas a ordem dos itens pendentes é embaralhada com `HY.shuffle(levelData.items)` (`:145`).
- **Resposta (dois modos):**
  - *Arrastar* com HTML5 Drag and Drop: `draggable="true"` em cada peça (`:470`), `onDragStart` guarda o item em `dataTransfer` (JSON) e em estado (`:203-209`); a caixa tem `onDragOver/onDragLeave/onDrop` (`:211-232`).
  - *Toque/clique em dois passos*: clicar na peça (`handleItemClick`, seleciona, anel azul) e depois na caixa (`handleZoneClick`, `:241-249`). Esse é o único caminho em telas de toque (o drag nativo HTML5 não dispara em toque).
- **Verificação** (`handleAttempt`, `:163-200`): `item.category === zoneId`.
  - Acerto: `HY.playWin()`, `HY.score.correct()`, item vai para `sortedItems[zoneId]` e sai de `pendingItems`. Quando `pendingItems` zera, após 800 ms: `HY.stars.trackComplete(currentLevel.id - 1)`, incrementa `unlockedLevels` se for a fase atual, `HY.elapsed.stopTrail()`, `setGameState('levelComplete')`.
  - Erro: `HY.playLose()`, `HY.score.wrong()`, caixa balança (`shake-anim` por 400 ms) e a seleção é limpa. O item volta à "bagunça" (nunca saiu).
- **Feedback visual:** contador `n/3` por caixa (verde ao completar), caixa `scale-105` ao passar com item selecionado, borda tracejada e ícone 📥 ao arrastar sobre ela, itens aceitos com `pop-anim`, texto "Tudo arrumado! 🎉".
- **Repetição:** não existe: cada fase tem um conjunto único; só a ordem muda entre partidas.
- **Transição entre desafios:** não aplica (um desafio por fase; CLAUDE.md já registra que Organiza Tudo não usa `HY.transition`).

## Conteúdo e dados
- Dados locais em `LEVELS` (`main.js:6-121`): 6 fases × 9 itens (emojis com `category`); zonas com `id`, `label`, `icon` opcional e classes Tailwind de cor (`color`, `border`, `shadow`).
- Exemplos: fase 1 `🍎🚗🎈` (vermelho), `🐳👖🧢` (azul), `⭐🍌🌻` (amarelo); fase 4 `🧊🌊🌧️` (água), `🌋🧨🎇` (fogo), `🪨🪴🌲` (terra).
- Não usa `utils/words.js`. Cuidado pedagógico: a fase 4 mistura "fogo" com 🧨/🎇 e 🌋; a fase 2 pede forma de objetos reais (🍕 como triângulo, 🪙 círculo) — ambíguo.

## Integração com os utilitários HY
- `HY.stars.init` (`:1`), `getUnlocked()` no estado (`:130`), `renderGrid` (`:253`), `trackComplete(currentLevel.id - 1)` (`:180`).
- `HY.score.reset()` e `HY.score.startChallenge()` em `startLevel` (`:158-159`); `correct()`/`wrong()` em `handleAttempt`.
- `HY.elapsed.stopTrail()` (`:184`); `progress.js` automático via wrap do score. Note que `progress.js` conta 5 etapas por trilha, mas cada fase só tem 9 colocações corretas: a barra de etapas (5 blocos) vai acender 5 vezes no meio da fase (efeito do wrap de `correct()`); não foi verificado no navegador.
- `.hy-back-btn` com `aria-label="Voltar"` (`:338-343`); sem `.hy-back-spacer` (não há linha `justify-between` no cabeçalho). `.hy-back-link` na capa (`:263`) e na seleção (`:293`).
- `.hy-instruction` aplicado ao texto da instrução e à dica de arrastar (`:351,354`).
- `HY.shuffle` (`utils/shuffle.js`) usado em `startLevel`.
- `visual-assets.js` carregado, mas o jogo não usa `data-hy-file`/`data-hy-object`: só emojis. `HY.transition` não aplicado (justificado: sem troca de tela).

## Visual
- Fundos por tela: capa `bg-sky-400`, seleção `bg-emerald-600`, jogo `bg-indigo-50`, conclusão `bg-yellow-100`; caixas coloridas por zona; cartões brancos arredondados.
- Fontes: `.font-game` (Luckiest Guy, vem de `game-viewport.css`) só no título da seleção; o restante usa Tailwind `font-sans`/`font-extrabold`.
- Imagens: emojis em todos os itens; capa com 4 emojis flutuantes (`float-anim`) e 📦.
- Animações: `float-anim`, `pop-anim`, `shake-anim` (de `game-viewport.css`), hover/scale do Tailwind.

## Stack observada
- React com `useState` (9 estados: `gameState`, `unlockedLevels`, `currentLevel`, `pendingItems`, `sortedItems`, `draggedItem`, `selectedItem`, `dragOverZone`, `shakeZone`).
- Tailwind via CDN (única exceção às dependências de `/vendor/`) + classes `.hy-*`; `<style>` mínimo.
- Padrão `useEffect` para `renderGrid` (conforme CLAUDE.md); `key` em `levelSelect` e `playing`.
- Diferencia-se por: drag nativo HTML5 sem Pointer Events (outros jogos React usam `HYChallenges.usePointerDrag`), e 6 fases com um desafio cada em vez de 5 desafios por trilha.

## Componentes candidatos a reutilização
- **Zona de soltar com contador n/total** (`main.js:359-415`): sugestão `<DropBox zone items total isHovered isShaking onDropItem />`.
- **Arrastar + selecionar-e-tocar**: já existe `HYChallenges.usePointerDrag` (em `utils/challenges/ChallengeMatch.js`), que cobriria o toque; Organiza Tudo poderia adotar `pd.bind`/`dropRef`.
- **Cartões de peça** (`div.draggable` com anel de seleção): `<DraggableTile item selected onSelect />`.
- **Tela "Fase concluída"** (`:303-332`): modal de resultado padronizável (`<ResultCard title next onNext onBack />`).
- **Capa e seleção** (emojis flutuantes, botão JOGAR): padrão de todos os jogos React.
- **Dados de classificação**: moldável para `HY.rand`/pool com critérios por trilha.

## Divergências com a documentação existente
- A ficha `18-organiza-tudo.md` e `jogos-mecanicas.md` já registram corretamente 6 conjuntos de 9 objetos e a pendência da trilha 7 (`LEVELS.find` sem conteúdo): confirmado pelo código. O padrão geral "12 trilhas × 5 desafios" do CLAUDE.md não vale para este jogo.
- A ficha cita arte `HY-CaixaPapelao.png`, `HY-Caixote.png`, `HY-Maca.png`, `HY-Carro.png`: o código usa só emojis; nenhum `data-hy-file`/`data-hy-object`.
- A integração `HY.score.startChallenge()` é chamada só uma vez por fase (início), não por colocação.
- O CLAUDE.md prevê `HY.playWin(); HY.score.correct();` "antes de `setIsSuccess(true)`": aqui não há `isSuccess`; a vitória da fase é um timeout de 800 ms.

## Riscos e dívidas técnicas
- **Bug provável (crash/tela branca):** concluir a fase 6 chama `HY.stars.trackComplete(5)`, que define `unlocked = 7` (`stars.js:82`); o cartão 7 do grid passa a ficar clicável. `startLevel(7)` faz `LEVELS.find` → `undefined` e `levelData.items` falha em `main.js:145` (TypeError dentro do handler; o estado não muda e nada acontece, ou tela quebrada se `setCurrentLevel(undefined)` chegar a renderizar `currentLevel.title`, `:350`). Os cartões 7-12 existem no grid, sem conteúdo. (Inferência por leitura; não testado no navegador.)
- Arrastar nativo não funciona em toque; depende do fluxo de clique em dois passos.
- Em `onDrop`, o item é reconstruído de JSON (`:226-228`) em vez de procurar em `pendingItems`; `selectedItem` e `draggedItem` duplicam estado.
- `setTimeout` de 800 ms no vencedor não é cancelado se a criança sair (`.hy-back-btn`) logo após o último acerto: pode mudar para `levelComplete` depois de ter voltado à seleção.
- `setPendingItems` executa `setTimeout`/`trackComplete` dentro de um *updater* (efeito colateral em função que o React pode chamar duas vezes em modo estrito); em produção (`react.production`) roda uma vez.
- `unlockedLevels` local e `HY.stars.getUnlocked()` podem divergir.
- Itens ambíguos pedagogicamente (🍕 triângulo, 🪙 círculo, 🧨/🎇 fogo) e itens sem rótulo para leitores de tela.
- Tailwind CDN externo; português misto PT-PT/BR.
