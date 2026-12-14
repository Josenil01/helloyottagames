# Complete a Sequência

## Identificação

- **Pasta:** `Complete a Sequencia/` — entrada `index.html` (276 linhas); lógica em `main.js` (260 linhas). Sem CSS externo: `<style>` em `index.html:8-202`.
- **Stack:** Vanilla JS (fora do grupo de risco React+Babel). Funções globais, `onclick` inline, DOM por `innerHTML`.
- **Categoria:** Matemática (padrões numéricos / sequências).
- **Chave de HY.stars:** `'complete-a-sequencia'` (`main.js:1` e `main.js:68`; chamada duplicada).
- **Scripts em ordem** (`index.html:204-207`, `267-274`): `styles/game-viewport.css`, `styles/visual-assets.css`, `utils/visual-manifest.js` (defer), `utils/visual-assets.js` (defer), `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. `rand.js` não é usado em `main.js`; `HY.shuffle` sim (`main.js:165`).
- **Inicialização:** `window.onload = init` (`main.js:260`).
- **Situação de calibragem:** 1º ano (trilhas 1-4) calibrado em 14/12/2026 (`main.js:20-38`); 2º e 3º anos ainda usam a progressão antiga por blocos.

## Fluxo de telas

`changeScreen(id)` (`main.js:80-87`) alterna `div.screen`, esconde `#hy-hud` fora de `game`, atualiza estrelas e redesenha a grade ao entrar em `tracks`.

1. **Capa** `#screen-cover` (`index.html:217`): emoji 🔢, COMEÇAR -> trilhas, total `⭐ n/36`; `.hy-back-link` -> `../index.html`.
2. **Seleção de trilha:** `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🔢', accentColor: '#0a40b5'})` (`main.js:89-95`); voltar `.hy-back-link` -> capa.
3. **Gameplay:** `startTrack` (`main.js:97-103`) -> `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`; voltar `.hy-back-btn` (`index.html:240`) -> trilhas.
4. **Resultado:** `finishTrack` (`main.js:246-253`) abre `#result-modal`; CONTINUAR -> `handleModalContinue` -> trilhas.

Entre desafios: `nextChallenge` -> `HY.transition.next(loadChallenge)` (`main.js:240-244`).

## Regras e progressão por trilha

5 desafios por trilha; cada desafio é uma sequência com lacunas que a criança preenche digitando; VERIFICAR confere todas as lacunas.

**1º ano (trilhas 1-4), `FIRST_YEAR_TRACKS`** (`main.js:26-31`): sequências de 1 em 1, números de 1 a 20 (`FIRST_YEAR_MAX`); cartões grandes (`.seq-short` quando ≤ 4 termos, `main.js:198`).

**2º e 3º ano (trilhas 5-12):** `generateSequence` (`main.js:115-149`) com 10 termos (`SEQUENCE_LENGTH`), parâmetros por bloco `blockForTrack = min(3, floor(idx/3))` (`main.js:108-110`). Observação: o bloco usa grupos de 3 trilhas e não coincide com os anos de 4 trilhas.

| Trilha | Ano | Bloco | Termos | Lacunas | Passo (módulo) | Ciclo de passos | Sentido | Calibrada? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1º | 1º ano | 3 | 1, sempre no fim | 1 | 1 | crescente | Sim |
| 2 | 1º | 1º ano | 3 | 1, qualquer posição | 1 | 1 | crescente | Sim |
| 3 | 1º | 1º ano | 4 | 1 ou 2, qualquer posição | 1 | 1 | crescente | Sim |
| 4 | 1º | 1º ano | 4 | 1 ou 2, qualquer posição | 1 | 1 | 50% decrescente | Sim |
| 5 | 2º | 1 | 10 | 3 | 1-5 | 1 (PA simples) | crescente | Não |
| 6 | 2º | 1 | 10 | 3 | 1-5 | 1 | crescente | Não |
| 7 | 2º | 2 | 10 | 3 | 1-6 | 1 a 2 passos alternados | 50% decrescente | Não |
| 8 | 2º | 2 | 10 | 3 | 1-6 | 1 a 2 | 50% decrescente | Não |
| 9 | 3º | 2 | 10 | 3 | 1-6 | 1 a 2 | 50% decrescente | Não |
| 10 | 3º | 3 | 10 | 4 | 1-9 | 1 a 3 | 50% decrescente | Não |
| 11 | 3º | 3 | 10 | 4 | 1-9 | 1 a 3 | 50% decrescente | Não |
| 12 | 3º | 3 | 10 | 4 | 1-9 | 1 a 3 | 50% decrescente | Não |

Notas: (a) o bloco 0 de `STEP_COUNT_BY_BLOCK`, `STEP_MAGNITUDE_RANGE_BY_BLOCK`, `ALLOW_DESCENDING_BY_BLOCK` e `BLANK_COUNT_BY_BLOCK` (`main.js:10-18`) só seria usado pelas trilhas 1-3, que o 1º ano sobrescreve: tornou-se código morto. (b) O "ciclo" é sorteado a cada desafio entre 1 e o máximo do bloco (`cycleLen`, `main.js:121`), então a trilha 10-12 também pode gerar PA simples. (c) A calibragem 2º/3º é pendente: o salto entre as trilhas 4 (passo 1, 4 termos) e 5 (10 termos, passo até 5, 3 lacunas) é grande; os valores podem chegar a ~96 (partida até 15 + 9·9).

## Mecânica do desafio

- **Geração:** em `loadChallenge` (`main.js:175-194`): se há `cfg` do 1º ano, `generateFirstYearSequence` (`main.js:47-54`; início aleatório garantindo termos entre 1 e 20; trilha 4 desce em 50% dos desafios) e `pickFirstYearBlanks` (`main.js:56-60`; `blankAtEnd` fixa a lacuna no último termo); caso contrário `generateSequence` e `pickBlankPositions(BLANK_COUNT_BY_BLOCK[block])`.
- **Lacunas:** `pickBlankPositions` (`main.js:160-170`) embaralha posições e rejeita lacunas adjacentes (até 300 tentativas); se esgotar, aceita adjacentes. Com 4 termos e 2 lacunas as posições possíveis são limitadas; o laço evita adjacência (ex.: 0 e 2, 0 e 3, 1 e 3).
- **Decrescente sem negativos:** `generateSequence` calcula a maior queda acumulada e escolhe o início acima disso (`main.js:131-139`).
- **Anti-repetição:** chave `termos|lacunas`; repete o sorteio até 20 vezes para não repetir o desafio imediatamente anterior (`main.js:177-189`). `lastChallengeKey` não é zerado ao trocar de trilha. Não há pool nem histórico mais longo.
- **Resposta:** inputs `type="text" inputmode="numeric"` nas lacunas (`renderSequence`, `main.js:196-205`); sem `maxlength`, sem Enter para verificar, sem navegação automática entre lacunas.
- **Verificação:** `verifySequence` (`main.js:207-235`): cada lacuna recebe `state-correct` ou `state-wrong` individualmente (feedback por lacuna); acerto total -> `playWin`, `score.correct()`, 900 ms -> `finishTrack`/`nextChallenge`; erro -> `playLose`, `score.wrong()`, `shake-anim` 400 ms em `.sequence-wrap`. Lacunas já corretas permanecem marcadas, mas continuam editáveis. Sem limite de tentativas.
- **Instrução:** 1º ano tem texto por trilha (`FIRST_YEAR_INSTRUCTIONS`, `main.js:33-38`); demais usam `DEFAULT_INSTRUCTION`.

## Conteúdo e dados

Sem banco: sequências aritméticas procedurais. Exemplos: trilha 1 `4, 5, [6]`; trilha 4 descendo `12, 11, [10], 9`; trilha 8 `7, 9, 10, 12, 13, 15...` (ciclo +2,+1). Tabela de passos com `STEP_*` por bloco; 1º ano usa 1-20.

## Integração com os utilitários HY

- `HY.score.reset()` em `startTrack`; `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:193`); `correct()`/`wrong()` em `verifySequence`; `HY.playWin/playLose`.
- `HY.elapsed.stopTrail()` e `HY.stars.trackComplete()` em `finishTrack`; `HY.transition.next(loadChallenge)` (o 1º desafio é carregado direto).
- `progress.js` automático (wrap de `HY.score`).
- `.hy-back-btn` na tela de jogo, `.hy-back-link` na capa e na seleção; `.hy-instruction` em `#instruction` (`index.html:244`).
- Visual-assets: sem `data-hy-file`/`data-hy-object`; só o emoji 🔢 da capa/trilhas é candidato à troca por PNG.
- Desvios: `#hy-hud` manipulado diretamente em `changeScreen`; `.game-back-btn` CSS sem uso; `rand.js` carregado sem uso; botão VERIFICAR não é desabilitado após acerto (duplo clique em 900 ms soma `correct()` duas vezes).
- Área segura do `elapsed.js` (`html.hy-fit-area`): não há posicionamento fixo no conteúdo do desafio, exceto as carteiras decorativas `.classroom-desks` (`position: fixed`, `pointer-events: none`, `index.html:37-48`), que ficam fora da raiz do gameplay.

## Visual

**Tema de sala de aula:** fundo de piso com lajotas em xadrez e rejunte (`background-color #e8dfca` + `linear-gradient` + `conic-gradient`, 72/144 px; `index.html:16-21`), mesmo tema do Qual é o Grupo. Carteiras com material escolar vistas de cima como SVG em data-URI nas laterais (`.classroom-desks.left/.right`, `index.html:37-57`), visíveis só em telas ≥ 1180 px; ocupam do topo (96 px) até 40 px do rodapé, largura `clamp(130px, (100vw-900px)/2-40px, 210px)`. Quadro da atividade `.activity-board`: painel branco 55% com borda roxa suave e cantos 26 px (`index.html:103-115`). Cartões `.seq-cell` brancos com sombra inferior; lacunas `.seq-input` tracejadas amarelo-claro (`#fff7df`) com foco laranja; certo = borda verde sólida, errado = vermelha. Texto roxo `--hy-purple`; botão laranja `.btn-large`. Fontes Luckiest Guy (números, botões, títulos) e Nunito. Animação `shake-anim`. Sem PNG HY-*.

## Stack observada

Vanilla JS puro; estado global (`currentTrack`, `challengeIdx`, `sequenceTerms`, `blankPositions`, `lastChallengeKey`); CSS em `<style>`; inputs gerados por `innerHTML`; `window.onload`. Diferença para os demais: carteiras SVG em data-URI e piso xadrez em CSS puro (tema de sala), calibragem do 1º ano via tabela `FIRST_YEAR_TRACKS`.

## Componentes candidatos a reutilização

- **Tema "sala de aula"** (piso xadrez + carteiras + `.activity-board`, `index.html:15-57`, `103-115`), compartilhado com Qual é o Grupo: extrair para `styles/classroom-theme.css` com classes `.hy-classroom`, `.hy-classroom-desks`, `.hy-activity-board`.
- **Tabela de calibragem por trilha** (`FIRST_YEAR_TRACKS` + `*_BY_BLOCK`, `main.js:10-31`): padrão para `HY.tracks.config(idx)` com um único array de 12 objetos.
- **Anti-repetição por chave** (`lastChallengeKey`, `main.js:177-189`): `HY.rand.pickDistinct(genFn, keyFn, lastKey)`.
- **Linha de inputs numéricos com validação por campo**: `HY.ui.numberRow({terms, blanks, onVerify})`.
- **Modal de resultado e grade de trilhas** (`finishTrack`, `renderTracksGrid`, `updateGlobalStats`): comuns a todos os jogos "NN-trilha" desta série.

## Divergências com a documentação existente

- `CLAUDE.md` e a tarefa dizem que o 1º ano está calibrado: confirmado no código (`main.js:20-38`, comentário datado de 14/12/2026). `docs/jogos-mecanicas.md`/`jogos-pedagogia.md` (alterados no working tree) devem refletir a tabela acima; qualquer descrição antiga do jogo com passos por bloco desde a trilha 1 não vale mais para as trilhas 1-4.
- A documentação mais antiga fala em sequências de 10 termos em todas as trilhas: só vale a partir da trilha 5.
- O bloco 0 das tabelas por bloco continua documentado, mas não é alcançado.

## Riscos e dívidas técnicas

- 2º e 3º anos não calibrados; salto brusco da trilha 4 (4 termos, passo 1) para a 5 (10 termos, passo até 5).
- Nas trilhas 5-12 podem aparecer valores até ~96; trilhas 10-12 podem repetir o nível de PA simples (ciclo sorteado de 1 a 3).
- `pickBlankPositions` pode devolver lacunas adjacentes se `guard` estourar (improvável).
- `lastChallengeKey` persiste entre trilhas, e a trilha 1 tem apenas 18 desafios possíveis (início 1-18): repetições entre desafios não consecutivos são frequentes.
- Sem Enter para verificar, sem foco automático na primeira lacuna, sem `maxlength`; teclado numérico depende de `inputmode`.
- Duplo clique em VERIFICAR durante os 900 ms chama `correct()` duas vezes; sair pelo voltar nesse intervalo não cancela o `setTimeout` (pode abrir modal fora da tela de jogo).
- Carteiras decorativas só em ≥ 1180 px; desaparecem em telas menores, sem alternativa.
