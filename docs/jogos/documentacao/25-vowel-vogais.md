# Vogais (Complete a Palavra)

## Identificação
- **Pasta:** `vowel/` (URL pública; não renomear). **Entrada: `vowel.html`** (248 linhas), não `index.html`. Lógica: `main.js` (151 linhas). CSS em `<style>` (`vowel.html:10-132`) mais Tailwind e classes de `styles/game-viewport.css` (`hy-stage`, `hy-theme-vowel`, `hy-panel`, `hy-cta`…, definidas a partir de `game-viewport.css:303`).
- **Nome exibido:** `<title>` "Complete a Palavra - Vogais"; capa "Complete a Palavra".
- **Stack:** Vanilla JS + **Tailwind via CDN** (`vowel.html:8`). Fora do grupo de risco. Estado em globais (`main.js:12-16`).
- **Scripts em ordem** (`vowel.html:8`, `135-137`, `240-246`): Tailwind CDN; `visual-manifest.js` e `visual-assets.js` (defer); `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `words.js` → `main.js`. Não carrega `animations.js` (ver riscos).
- **Categoria:** Português (vogal faltante).
- **Chave de `HY.stars`:** `'vowel'` (`main.js:1`). `<body class="hy-brand">`.

## Fluxo de telas
`showScreen(id)` (`main.js:18-25`): troca `.active-screen`, esconde `#hy-hud` fora de `screen-game`, esconde o `#win-modal` e redesenha a grade em `screen-levels`.
1. **Capa** `#screen-start` (`vowel.html:144-160`): "Jogar!" → `showScreen('screen-mode')`. Link `← Voltar` (`.hy-back-link`) → `../index.html`.
2. **Modo** `#screen-mode` (`vowel.html:163-179`): "Como vamos jogar?": INFANTIL (maiúsculas) ou ESCOLA (maiúsculas e minúsculas), `setMode(mode)` grava `gameMode` e vai a `screen-levels`. Padrão: `'infantil'` (`main.js:16`). Esta tela **continua ativa** (diferente de Aprendendo a Digitar). "← Voltar ao início" (`.hy-back-link`) → capa.
3. **Seleção** `#screen-levels` (`vowel.html:182-191`), título "Níveis": `renderTracksGrid()` com `emoji: i => LEVELS[i*5] ? LEVELS[i*5].emoji : '🎮'` e `accentColor: '#3b82f6'` (`main.js:32-38`). Volta (`← Voltar`, `.hy-back-link`) à **capa** (`showScreen('screen-start')`), não ao modo.
4. **Gameplay** `#screen-game` (`vowel.html:194-226`): `.hy-back-btn` → `quitGame()` → `screen-levels`.
5. **Resultado** `#win-modal` (`vowel.html:229-238`): só ao fim da trilha; "Continuar" → `showScreen('screen-levels')`.

## Regras e progressão por trilha
`LEVELS` (`main.js:3-10`) é a lista de `HYWords` com `vogalFaltante` não nulo, **na ordem do arquivo**, mapeada para `{ prefix, vowel, suffix, emoji }`. O item do desafio é `LEVELS[currentTrack*5 + challengeInTrack]` (`main.js:54`, `104`).

O banco atual tem **39 itens** (de 226 palavras). Cobertura:

| Trilha | Itens |
|---|---|
| 1 | GAT[O], P[A]TO, RAT[O], SAP[O], URS[O] |
| 2 | F[O]CA, L[E]ÃO, Z[E]BRA, B[O]LA, CAS[A] |
| 3 | MES[A], DAD[O], BÔL[O], F[A]CA, T[E]LA |
| 4 | R[O]DA, B[O]TA, L[A]TA, M[A]LA, C[O]PO |
| 5 | CARR[O], BANC[O], NAVI[O], LAG[O], FOG[O] |
| 6 | UV[A], FRUT[A], L[U]A, R[U]A, HORT[A] |
| 7 | N[O]ITE, ESCOL[A], V[E]LA, L[U]VA, DENT[E] |
| 8 | LOB[O], [O]VO, JOG[O], MAT[A] (**só 4 itens**) |
| 9-12 | **vazias** |

- Distribuição da vogal-alvo: O 20, A 11, E 5, U 3, **I nunca** aparece como resposta.
- **Falta conteúdo para 4 trilhas e meia.** `floor(39/5) = 7` trilhas completas. A trilha 8 tem 4 itens; as trilhas 9-12 não têm nenhum.
- Sem tempo-limite, sem tentativas máximas. Cinco opções fixas (A E I O U).
- **Calibragem por ano:** não há; a ordem é a do arquivo `words.js`, sem gradação (trilha 1 já mistura 3 e 4 letras no mesmo padrão "vogal final"). Pendente conforme `CLAUDE.md`.

## Mecânica do desafio
- **Geração** (`initPhase`, `main.js:53-88`): coloca o emoji, escreve `prefix` e `suffix` e um traço `_` (`#word-gap`, classe `text-transparent` e `border-b-8`). Em `gameMode === 'infantil'` tudo em maiúsculas (`uppercase`); em `fundamental`, prefixo com inicial maiúscula e resto minúsculo, sufixo minúsculo (quando não há prefixo, o sufixo fica minúsculo e a vogal sai maiúscula).
- **Resposta (dois modos):** botões na tela `#btn-A`…`#btn-U` (`onclick="checkVowel('A')"`) ou teclado físico (`keydown`, só A/E/I/O/U; `main.js:128-134`). Em ambos, `checkVowel` (`main.js:95-126`) pisca o botão (`active-press`, 150 ms).
- **Acerto:** `canType = false`, mostra a vogal no lugar do traço (minúscula/maiúscula conforme o modo), `HY.playWin()`, `HY.score.correct()`, vogal verde com `correct-anim`; 1200 ms depois `nextPhase`.
- **Erro:** `HY.playLose()`, `HY.score.wrong()`, `HY.shake(gapEl)`. O desafio continua aberto; sem limite de erros.
- **Fim de desafio** (`nextPhase`, `main.js:136-151`): `challengeInTrack++`; se < 5, `HY.transition.next(initPhase)`; senão `trackComplete`, título "JOGO CONCLUÍDO!" quando `currentTrack + 1 >= floor(LEVELS.length/5)` (trilha 7 hoje) ou "TRILHA CONCLUÍDA!", `HY.elapsed.stopTrail()` e abre o modal.
- **Repetição:** não há sorteio; a ordem é sempre a mesma. Não há como repetir palavra dentro da trilha por construção.

## Conteúdo e dados
`window.HYWords` (`utils/words.js`), campo `vogalFaltante: { vogal, prefix, suffix }`: preenchido em 39 das 226 palavras. Exemplos: `GATO → { vogal:'O', prefix:'GAT', suffix:'' }`, `PATO → { vogal:'A', prefix:'P', suffix:'TO' }`, `OVO → prefix ''`. A vogal é única por item, sem distratores; o emoji acompanha a palavra. Observação: `BÔL[O]` mantém o acento no prefixo (`BÔLO`).

## Integração com os utilitários HY
| Item | Situação |
|---|---|
| `HY.score.reset` | em `startTrack` (`main.js:43`). |
| `HY.score.startChallenge` | no fim de `initPhase` (`main.js:87`). |
| `correct`/`wrong`/`playWin`/`playLose` | corretos. |
| `HY.stars` | `init`, `renderGrid`, `trackComplete`, `getUnlocked` (variável `unlockedTracks` local sem efeito). |
| `HY.transition.next` | entre desafios (`main.js:139`). |
| `HY.elapsed.stopTrail` | só ao fim da trilha. |
| `.hy-back-btn` / `.hy-back-link` | `.hy-back-btn` no gameplay (`vowel.html:197`); `.hy-back-link` na capa, modo e seleção. |
| `.hy-instruction` | **ausente**: nenhum enunciado em texto. |
| `visual-assets` | só carrega scripts; sem `data-hy-*`. Usa a identidade `hy-*` de `game-viewport.css` na capa, modo, seleção e modal, mas não no gameplay. |
| **`HY.shake`** | usado em `main.js:124`, mas só `utils/animations.js` o define e **não** está carregado. |

## Visual
Fundo azul-claro com radial e silhueta de parque em SVG data-URI fixa (`.bg-silhouette`). Capa/modo/seleção usam o tema `hy-theme-vowel` (rosa) de `game-viewport.css` com emojis decorativos (`hy-deco`) e CTA "Jogar!". Gameplay: cartão do emoji (branco, borda azul), palavra em ~6rem com traço `#word-gap`, cinco botões coloridos 3D (roxo, vermelho, verde, azul, rosa) em `font-game`. Animações locais `success-pop` e `shake` (`vowel.html:45-61`). Fontes Luckiest Guy, Quicksand, Nunito. Mistura paleta `--hy-*` (capa/modal) com cores Tailwind (botões).

## Stack observada
Tailwind CDN; `<style>` local; classes `hy-*` de `game-viewport.css` (único jogo desta lista que usa o tema `hy-brand`); globais; `onclick` inline. Diferença: tem seleção de modo (maiúscula/minúscula) ativa, botões de vogal na tela e teclado. Sem timer.

## Componentes candidatos a reutilização
- **Teclado virtual de vogais** (`#btn-A`…): `HY.keypad.render(el, ['A','E','I','O','U'], { onKey })`, com animação `active-press` e atalho do teclado físico; serve a Aprendendo a Digitar (hoje sem teclado de tela).
- **Seletor de caixa** infantil/escola (`setMode`/`formatText`): `HY.caseMode` compartilhado com Aprendendo a Digitar (modo morto) e Maiúsculo vs Minúsculo.
- **Palavra com lacuna** (`#word-prefix/gap/suffix`): `HY.gapWord.render(container, { prefix, gap, suffix })`; serviria a Fábrica de Acentos e a Detetives da Ortografia.
- **Telas com tema `hy-stage`** (capa, modo, seleção, modal): padrão visual a espalhar para os demais jogos Tailwind.
- **Filtro de itens por campo de `HYWords`** (`LEVELS`).

## Divergências com a documentação existente
- A ficha diz que o banco "cobre sete trilhas completas e quatro itens da oitava" e "39 itens": confirmado. A ficha omite que as trilhas 9-12 estão vazias (erro certo no primeiro desafio) e que a grade as mostra como jogáveis (`renderGrid` usa o fallback `🎮`).
- A ficha afirma "a falta do quinto item da trilha 8 pode interromper o fluxo": o código confirma e é pior: `LEVELS[39]` é `undefined`, `initPhase` lança `TypeError` em `data.emoji` e a trilha 8 não termina.
- Ficha e pedagogia citam `HY-Teclado.png`/`HY-Livro.png`; o jogo não usa imagem do manifesto (só emojis).
- A pedagogia menciona "modos de caixa": confirmado (infantil/escola); esse seletor permanece ativo, ao contrário de Aprendendo a Digitar.

## Riscos e dívidas técnicas
1. **Trilhas 9-12 vazias e trilha 8 incompleta:** iniciar uma trilha vazia mostra a tela de jogo sem conteúdo (`LEVELS[...]` indefinido em `initPhase`, `main.js:54-60`) e a trilha 8 trava no 5º desafio. Solução: completar `vogalFaltante` em `words.js` (60 itens) ou limitar `renderGrid`/`HY.stars` a `floor(LEVELS.length/5)` trilhas.
2. **`HY.shake` indefinido** (`animations.js` ausente, `main.js:124`): todo erro de vogal lança `TypeError` depois de `HY.score.wrong()`; o traço não treme.
3. Mesmo `data.vowel` pode vir de `BÔL[O]` com acento no prefixo.
4. A vogal **I** nunca é resposta e U/E aparecem pouco; viés (O: 20 de 39).
5. Sem enunciado; só emoji + lacuna; sem leitura em voz.
6. Estado de caixa guardado em `gameMode` global e perdido ao recarregar; voltar da seleção leva à capa, não à escolha de modo.
7. Dependência de Tailwind CDN e Google Fonts; `unlockedTracks` morto.
8. Teclado físico: aceita só A/E/I/O/U sem acento; letras acentuadas de `HYWords` (LEÃO) usam prefix/suffix, mas teclas mortas não são tratadas.
9. Duas animações próprias (`shake`, `success-pop`) duplicam as de `game-viewport.css`.
10. O `HY.score`/estrelas contam erros normalmente, porém a falta de limite permite adivinhar por tentativa (5 opções).
