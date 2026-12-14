# Contando as Patas

## Identificação

- **Pasta:** `Contando as Patas/` — entrada `index.html` (519 linhas, formatado com indentação de 2 espaços); lógica em `main.js` (273 linhas). Sem CSS externo: `<style>` em `index.html:8-355`.
- **Stack:** Vanilla JS (fora do grupo de risco React+Babel). Funções globais, `onclick` inline, DOM por `innerHTML`, `ResizeObserver`.
- **Categoria:** Matemática (contagem em grupos, base da multiplicação).
- **Chave de HY.stars:** `'contando-as-patas'` (`main.js:1` e `main.js:47`; chamada duplicada).
- **Scripts em ordem** (`index.html:356-358`, `510-517`): `styles/game-viewport.css`, `styles/visual-assets.css`, `utils/visual-manifest.js` (defer), `utils/visual-assets.js` (defer), `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. `rand.js` e `shuffle.js` não são usados em `main.js` (o sorteio é por `Math.random` direto).
- **Inicialização:** `window.onload = init` (`main.js:273`).

## Fluxo de telas

`changeScreen(id)` (`main.js:59-66`) alterna `div.screen`, esconde `#hy-hud` fora da tela `game`, atualiza estrelas e redesenha a grade ao entrar em `tracks`.

1. **Capa** `#screen-cover` (`index.html:363`): emoji 🐾, título, COMEÇAR -> trilhas, total `⭐ n/36`; `.hy-back-link` -> `../index.html`.
2. **Seleção de trilha:** `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🐾', accentColor: '#2e7d32'})` (`main.js:68-74`); voltar `.hy-back-link` -> capa.
3. **Gameplay:** `startTrack` (`main.js:76-82`) -> `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`; voltar `.hy-back-btn` (`index.html:411`) -> trilhas.
4. **Resultado:** `finishTrack` (`main.js:259-266`) abre `#result-modal`; CONTINUAR (`handleModalContinue`) -> trilhas.

Entre desafios: `nextChallenge` -> `HY.transition.next(loadChallenge)` (`main.js:253-257`).

## Regras e progressão por trilha

5 desafios por trilha, todos com a mesma estrutura de 3 perguntas. Parâmetros por bloco `blockForTrack = min(3, floor(idx/3))` (`main.js:87-89`): grupos de 3 trilhas, **não coincidem** com os anos (4 trilhas).

| Trilha | Ano | Bloco | Patas possíveis | Tamanho do grupo (animais) | Mesmo animal nas perguntas 1 e 3? | Total máx. de patas | Calibrada? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1-3 | 1º | 0 | 2, 4 | 2-4 | Sim | 16 | Não |
| 4 | 1º | 1 | 2, 4, 6 | 2-6 | Sim | 36 | Não |
| 5-6 | 2º | 1 | 2, 4, 6 | 2-6 | Sim | 36 | Não |
| 7-8 | 2º | 2 | 2, 4, 6 | 2-8 | Sim | 48 | Não |
| 9 | 3º | 2 | 2, 4, 6 | 2-8 | Sim | 48 | Não |
| 10-12 | 3º | 3 | 2, 4, 6 | 2-10 | Não (sorteios independentes) | 60 | Não |

Tabelas: `LEG_OPTIONS_BY_BLOCK`, `GROUP_RANGE_BY_BLOCK`, `SAME_ANIMAL_BY_BLOCK` (`main.js:26-40`). A pergunta 2 (quantos animais) usa a mesma faixa `GROUP_RANGE_BY_BLOCK`. Não há tempo, nem número de opções (resposta digitada). **Nenhuma trilha foi calibrada por ano**: a trilha 4 (1º ano) já usa mosquito de 6 patas e grupos até 6 (36 patas), e a trilha 9 (3º ano) repete a faixa da 7-8.

## Mecânica do desafio

- **Estrutura de um desafio:** um quadro (`.board`) com enunciado e 3 cartões lado a lado (grade de 3 colunas; empilhados no celular ≤ 700 px, `index.html:260-305`), cada um com figura, pergunta e campo numérico: (1) "Quantas patas tem esse animal?" (animal único `#single-animal`); (2) "Quantos animais tem no grupo?" (`#count-animals`); (3) "Quantas patas tem o grupo todo?" (`#group-animals`).
- **Geração** (`generateChallenge`, `main.js:103-144`): sorteia nº de patas (`pickLegCount`) e animal (`pickAnimal`) do banco `LEG_ANIMALS`; o animal do grupo é o mesmo (blocos 0-2) ou outro sorteio independente (bloco 3); `groupSize` sorteado na faixa do bloco; `groupTotal = patas × groupSize`. O cartão 2 é independente: sorteia outro animal diferente dos dos cartões 1 e 3 (`countAnimal`) e outra quantidade diferente da do grupo (até 20 tentativas, depois ±1), para não repetir figura nem resposta.
- **Resposta:** três `input type="text" inputmode="numeric"` (`index.html:437-480`); Enter avança para o campo seguinte e, no último, verifica (`main.js:203-211`); botão VERIFICAR (`verifyChallenge`).
- **Verificação** (`main.js:213-248`): confere os 3 campos de uma vez, marcando `state-correct`/`state-wrong` em cada um; só passa se os três estiverem certos. Acerto -> `playWin`, `score.correct()`, 900 ms -> `finishTrack` ou `nextChallenge`. Erro -> `playLose`, `score.wrong()`, `shake-anim` 400 ms em `.panels-wrap`. Uma mesma tentativa que erra um dos três já desconta -50; campos certos permanecem verdes e editáveis.
- **Repetição:** nenhuma proteção (sem chave do desafio anterior, sem pool consumível); consecutivos podem repetir animal e valores.
- **Encaixe do grupo:** `renderGroup` cria N `div.animal[data-hy-file]` e `fitGroup` calcula o maior tamanho `--pg` (máx. 150 px, mín. 24 px, folga 2 px) que cabe no quadro por teste de colunas (`main.js:152-170`); `refitGroups` em `resize` e `ResizeObserver` (`main.js:172-182`).

## Conteúdo e dados

Banco `LEG_ANIMALS` (`main.js:9-24`), PNG em `assets/image/Assets/` (todos existem): 2 patas — galinha `HY-Galinha.png`, pato `HY-Pato.png`, pinguim `HY-Pinguim.png`; 4 patas — cavalo `HY-Cavalo.png`, zebra `HY-Afrika-Zebra.png`, ovelha `HY-Ovelha.png`; 6 patas — só mosquito `HY-Mosquito.png` (formiga comentada porque a arte mostra só parte das patas). Total 7 animais. Não existe animal de 8 patas. Exemplo de desafio: pergunta 1 cavalo (4); pergunta 2 galinhas x5 (5); pergunta 3 cavalos x3 (12).

## Integração com os utilitários HY

- `HY.score.reset()` em `startTrack`; `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:200`); `correct()`/`wrong()` em `verifyChallenge`; `HY.playWin/playLose`.
- `HY.elapsed.stopTrail()` e `HY.stars.trackComplete()` em `finishTrack`; `HY.transition.next(loadChallenge)` (1º desafio carregado direto).
- `progress.js` automático via wrap de `HY.score`.
- `.hy-back-btn` na tela de jogo (`index.html:411`), `.hy-back-link` na capa e na seleção; `.hy-instruction` no enunciado (`index.html:420`) **e** nas três perguntas (`.panel-question.hy-instruction`), todas em maiúsculas.
- **Visual-assets:** é o jogo desta leva que usa `data-hy-file` de fato (`animalFigure` define `dataset.hyFile` em `main.js:147-150`; grupos usam `data-hy-file` por animal, `main.js:154`); `visual-assets.js:221-222` pinta qualquer `[data-hy-file]`. `animalFigure` é chamado para `#single-animal` em `loadChallenge` (`main.js:189`).
- Desvios: `#hy-hud` manipulado em `changeScreen`; `.game-back-btn` CSS sem uso; VERIFICAR não é desabilitado após acerto (duplo clique em 900 ms soma `correct()` duas vezes). `hy-instruction` foi aplicado também às perguntas (consistente com o CLAUDE.md, pois são comandos ao aluno).

## Visual

Tema savana africana: fundo com SVG inline em data-URI (morros dourados repetidos na base, `index.html:20-23`), sol em `radial-gradient` (82% / 20%), céu em `linear-gradient` de `#ffe3a0` a `#e9a050`. Quadro `.board` creme translúcido (`rgba(255,246,222,.72)`) com borda marrom e cantos 28 px; cartões brancos com cantos 22 px; figuras em caixas `#fffaf0` com borda roxa. Inputs Luckiest Guy com borda roxa, foco laranja; certo = verde, errado = vermelho. Botão `.btn-large` roxo. Texto de instrução roxo `--hy-purple`; títulos brancos. Fontes: Luckiest Guy e Nunito. Imagens: PNG `HY-*` (7 animais). Animação `shake-anim`. Responsivo: grade de 3 colunas no desktop; no celular (≤700 px) os cartões empilham com figura à esquerda; segunda regra para ≤700 px de altura (`index.html:307-333`). `.panels-wrap` usa `justify-content: safe center` para rolar em vez de cortar.

## Stack observada

Vanilla JS; estado global (`currentChallenge`, `currentTrack`, `challengeIdx`); CSS em `<style>` com formatação Prettier (indentação de 2 espaços, diferente dos demais jogos desta série, que usam 4); `window.onload`; `ResizeObserver` + `resize` para ajuste dinâmico do tamanho dos animais com variável CSS `--pg` (único jogo com encaixe dinâmico por cálculo de grade); `dataset.hyFile` para integração com a biblioteca visual (os outros jogos da série não usam PNG).

## Componentes candidatos a reutilização

- **Encaixe de grupo de figuras num quadro** (`fitGroup`/`refitGroups`/`renderGroup`, `main.js:152-182`): `HY.layout.fitGrid(container, count, {max, min, gap})` devolvendo/atribuindo `--pg`; útil também em Qual é o Grupo, Contando e jogos de quantidade.
- **Três cartões figura + pergunta + resposta** (`.panels-row`/`.panel`, `index.html:260-305`): `HY.ui.questionPanels([{figure, question, answerId}])`.
- **Enter encadeia campos e verifica no último** (`main.js:203-211`): `HY.ui.chainInputs(ids, onSubmit)`.
- **Banco de animais por nº de patas** (`LEG_ANIMALS`): mover para dados compartilhados (`utils/word-visuals.js`/`visual-manifest.js`) para reuso em jogos de ciências.
- **Modal de resultado e grade de trilhas:** duplicados em todos os jogos.

## Divergências com a documentação existente

- `docs/jogos-pedagogia.md` (seção 39) afirma "Erro conceitual a revisar: o banco inclui polvo no grupo de oito patas": **o código não tem 8 patas nem polvo**; o máximo é 6 (mosquito). A documentação está desatualizada nesse ponto; o próprio parágrafo de progressão ("Entram animais de 2/4 patas, depois 6 (não há modelo ... de 8 patas)") concorda com o código.
- `jogos-pedagogia.md` diz "entrada sugerida 2º-4º ano", mas o jogo está distribuído nas 12 trilhas desde o 1º ano; sem calibragem por ano.
- `jogos-mecanicas.md` descreve ilustrações PNG com `data-hy-file` (confere) e "formiga, joaninha..." fora do banco (confere; só o comentário da formiga permanece no código).
- Documentos antigos podem descrever o jogo com emojis/SVG; hoje só PNG.

## Riscos e dívidas técnicas

- Calibragem por ano pendente; a trilha 1-3 já exige 3 respostas em simultâneo (patas, contagem, total), o que é denso para o 1º ano; multiplicação por 6 e grupos de 10 em 3º ano.
- Sem proteção contra desafios repetidos consecutivos.
- Só há um animal de 6 patas (mosquito): sempre que sai 6 patas a figura é a mesma, e o cartão 2 pode sortear animais de 2 ou 4 patas.
- Acerto parcial: um erro em qualquer um dos 3 campos desconta -50 e aplica `state-wrong` só aos errados; o aluno pode "chutar" campo a campo (estratégia de tentativa e erro com punição única por clique).
- `fitGroup` mede `clientWidth/Height` no momento da renderização; se o cartão estiver oculto (display none) o cálculo é adiado ao `ResizeObserver` (tratado). Mínimo de 24 px pode estourar a caixa com 10 animais em telas muito pequenas (o container tem `overflow: hidden`, cortando figuras).
- Duplo clique em VERIFICAR durante os 900 ms chama `correct()` duas vezes; timer de 900 ms não é cancelado ao voltar.
- Acessibilidade: figuras com `aria-label` e `role="img"`; inputs rotulados; bom. Falta anúncio de feedback para leitores de tela.
