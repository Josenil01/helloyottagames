# Aprendendo a Digitar

> Antigo "Monster Typer I" (o jogo não tem monstros). Pasta, slug da API e chave de estrelas mantêm o nome antigo.

## Identificação
- **Pasta:** `monster_typer I/` (URL pública; não renomear). Entrada: `index.html` (199 linhas). Lógica: `main.js` (241 linhas). CSS em `<style>` (`index.html:10-95`) mais classes Tailwind.
- **Stack:** Vanilla JS + **Tailwind via CDN** (`https://cdn.tailwindcss.com`, `index.html:8`). Fora do grupo de risco. Estado em variáveis globais (`main.js:70-81`).
- **Scripts em ordem** (`index.html:8`, `98-100`, `192-197`): Tailwind CDN; `visual-manifest.js` e `visual-assets.js` (defer); `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `main.js`. **Não carrega `animations.js`, `shuffle.js` nem `rand.js`** (ver riscos).
- **Categoria:** Português (letra inicial e teclado).
- **Chave de `HY.stars`:** `'monster-typer-1'` (`main.js:1`). Também grava `mt1_unlockedTracks` em `localStorage` (`main.js:70`, `234`).
- **Fontes externas:** Google Fonts Luckiest Guy e Quicksand.

## Fluxo de telas
`showScreen(id)` (`main.js:83-91`) esconde o `#hy-hud` fora de `screen-game`, para o timer, troca `.active-screen`, esconde o `#win-modal` e, ao entrar em `screen-levels`, redesenha a grade.
1. **Capa** `#screen-start` (`index.html:105-114`): botão "COMEÇAR!" → `goToTracks()` (`main.js:99-102`), que fixa `gameMode = 'fundamental'` e vai direto a `screen-levels`. Link `← Voltar` (`.hy-back-link`) → `../index.html`.
2. **"Quem vai jogar?"** `#screen-mode` (`index.html:116-134`): **removida do fluxo**. O bloco HTML e a função `setMode()` (`main.js:94-97`) continuam no código, mas nenhum botão leva a eles. O modo é fixo em `fundamental` ("A a" e palavra com inicial maiúscula). O ramo `gameMode === 'infantil'` em `initPhase` (`main.js:131-136`, `147`) é código morto.
3. **Seleção de trilha** `#screen-levels` (`index.html:137-146`): `renderTracksGrid()` → `HY.stars.renderGrid('levels-grid', { onPlay: startTrack, emoji, label, accentColor: '#14b8a6' })` (`main.js:104-111`). Emoji do cartão = emoji da palavra-modelo da 1ª letra (`main.js:53`). `← Voltar` (`.hy-back-link`) → capa. Título da tela: "ESCOLHA O NÍVEL".
4. **Gameplay** `#screen-game` (`index.html:149-178`): `.hy-back-btn` → `quitGame()` (para o timer, volta a `screen-levels`).
5. **Resultado** `#win-modal` (`index.html:181-190`): aparece só ao fim da trilha; "CONTINUAR" → `showScreen('screen-levels')`.

## Regras e progressão por trilha
Cada trilha tem **5 letras distintas** (`TRACK_LETTERS`, `main.js:34-47`), um desafio por letra, sem repetir letra dentro da trilha; a ordem dos 5 desafios é embaralhada (`buildTrackPhases`, `main.js:57-68`).

| Trilha | Letras | Ano |
|---|---|---|
| 1 | A E I O U | 1º |
| 2 | B C D F G | 1º |
| 3 | L M N P R | 1º |
| 4 | S T V X Z | 1º |
| 5 | A B C D E | 2º |
| 6 | F G H I J | 2º |
| 7 | L M N O P | 2º |
| 8 | Q R S T U | 2º |
| 9 | H J Q X Z | 3º |
| 10 | C G R S V | 3º |
| 11 | B D P F T | 3º |
| 12 | E L M N U | 3º |

- Tempo fixo de 10 s por desafio (`PHASE_TIME = 10000`, `main.js:81`) em todas as trilhas; só a letra muda.
- Em todas as trilhas o aluno digita **uma tecla** (a letra), nunca a palavra.
- **Calibragem por ano:** os comentários do código declaram a intenção por ano (1º: vogais e letras regulares; 2º: alfabeto em blocos; 3º: letras raras e pares confundíveis), mas **não há parâmetro de dificuldade** (tempo, número de teclas, caixa) que varie; só o conjunto de letras muda. `CLAUDE.md` lista a calibragem deste jogo como pendente; o que existe é a distribuição de letras, não uma calibragem medida.

## Mecânica do desafio
- **Geração** (`startTrack` → `buildTrackPhases`, `main.js:113-120`, `57-68`): para cada letra da trilha, escolhe ao acaso uma entrada de `LETTER_WORDS[letra]` (`{ word, emoji }`) e embaralha as 5 fases (Fisher-Yates próprio). A palavra e o emoji são só ilustração; a resposta é a letra.
- **Tela do desafio** (`initPhase`, `main.js:122-151`): emoji grande, letra grande "A a" (`letter.toUpperCase() + ' ' + letter.toLowerCase()`), nome da palavra com inicial maiúscula e o texto "Carregue na tecla correta!" (`.hy-instruction`, `index.html:174`), barra de tempo no topo.
- **Resposta:** teclado físico, `keydown` na `window` (`main.js:201-222`). Compara `e.key.toUpperCase()` com a letra-alvo.
  - **Acerto:** `canType = false`, para o timer, `HY.playWin()`, `HY.score.correct()`, letra fica verde com `correct-anim`; 1100 ms depois chama `nextPhase`.
  - **Erro:** só penaliza se for tecla de um caractere que seja letra (`/[a-zA-Záàâãéèêíïóôõúüç]/`); toca `HY.playLose()`, `HY.score.wrong()` e `HY.shake(bigLetter)`. Teclas como Enter, Shift e números são ignoradas. Não há botões de tela: no celular/tablet sem teclado físico o jogo é inutilizável.
- **Tempo esgotado** (`handleTimeOut`, `main.js:184-194`): para o timer, sacode a letra e, 500 ms depois, reinicia o timer **sem penalidade e sem trocar de desafio**: o aluno pode ficar para sempre na mesma letra.
- **Fim de fase** (`nextPhase`, `main.js:224-241`): ao 5º acerto, `HY.stars.trackComplete`, atualiza `unlockedTracks`, define o título ("TRILHA CONCLUÍDA!" ou "JOGO CONCLUÍDO!" na trilha 12), `HY.elapsed.stopTrail()` e abre o modal. Nas fases 2 a 5, `HY.transition.next(initPhase)`.
- **Repetição:** sem repetição de letra na trilha. A palavra sorteada para a letra varia a cada execução (2 a 5 opções por letra).

## Conteúdo e dados
- `LETTER_WORDS` (`main.js:5-29`): 23 letras (A-J, L-V, X, Z; faltam K, W, Y). 2 a 5 palavras por letra: todas têm 5, exceto N (3), Q, X e Z (2) e R e U (4). Exemplos: `A: ABELHA 🐝`, `H: HIPOPÓTAMO 🦛`, `Q: QUEIJO 🧀`, `Z: ZERO 0️⃣`.
- Total: 102 pares palavra/emoji locais. **Não usa `utils/words.js`**, apesar da regra "nunca hardcode listas de palavras" do próprio banco.
- Emojis ambíguos: `MÃO` e `DEDO` usam o mesmo 🤚; `HARPA` 🎵, `GAIOLA` 🐦, `HÉLICE` 🌀 são só aproximações.

## Integração com os utilitários HY
| Item | Situação |
|---|---|
| `HY.score.reset` | em `startTrack` (`main.js:116`). |
| `HY.score.startChallenge` | no fim de `initPhase` (`main.js:150`). |
| `correct`/`wrong`/`playWin`/`playLose` | corretos (`main.js:209-210`, `217-218`). |
| `HY.stars` | `init`, `renderGrid`, `trackComplete`, `getUnlocked`; mais `mt1_unlockedTracks` redundante em `localStorage`. |
| `HY.transition.next` | só entre desafios (`main.js:227`). |
| `HY.elapsed.stopTrail` | ao concluir a trilha. |
| `.hy-back-btn` | no gameplay (`index.html:152`); `.hy-back-link` na capa, na seleção e no `screen-mode` morto. |
| `.hy-instruction` | `<p id="instruction-text">` (`index.html:174`). |
| `visual-assets` | só carrega os scripts; nenhum `data-hy-file`/`data-hy-object`. |
| `#hy-hud` | `showScreen` o esconde fora do jogo, redundante com `elapsed.js`. |
| **`HY.shake`** | usado em `main.js:187` e `219`, mas definido só em `utils/animations.js`, que **não** é carregado (ver riscos). |

## Visual
Fundo claro verde-água (`#f0fdfa`), capa em degradê teal→azul (`from-teal-400 to-blue-500`), cartão central branco arredondado. Acento `#14b8a6` (teal), botões amarelos 3D com `border-b-8`. Fontes Luckiest Guy (`.font-game`) e Quicksand. Letra gigante `clamp(3.5rem, 14vw, 10rem)`; emoji de 8xl/9xl como ilustração. Animações CSS `success-pop` (acerto) e `shake` (erro), via classes `.correct-anim` e `.shake-anim`. Barra de tempo com cor por faixa (teal > 50%, amarelo > 20%, vermelho). Cores fora da paleta `--hy-*`.

## Stack observada
Tailwind por CDN em produção (dependência externa, contra a regra de `/vendor/`); `<style>` local; variáveis globais; `window.addEventListener('keydown')` global; `onclick` inline. Diferença para os outros: `localStorage` próprio para trilhas liberadas, que se soma ao `sessionStorage` de `HY.stars` (e `renderGrid` só lê o de `HY.stars`).

## Componentes candidatos a reutilização
- **Teclado alvo** (`keydown` + comparação de letra): `HY.keys.expect(letter, { onHit, onMiss })` com filtro de teclas-letra; compartilhado com Teclado Monstro e Vogais.
- **Barra de tempo por desafio** (`resetTimer`/`updateTimerUI`): `HY.timerBar(el, ms, onTimeout)`; também em Teclado Monstro (vertical) e Trem (30 s).
- **Banco de letra → palavra/emoji** (`LETTER_WORDS`): migrar para `HY.words` com campo de letra inicial; reaproveitável em Vogais e Sílabas.
- **Distribuição de letras por trilha** (`TRACK_LETTERS`) como configuração declarativa.
- **Modal de fim de trilha** (`#win-modal`).

## Divergências com a documentação existente
- A ficha (mecânicas/pedagogia) diz "trilhas por A, B, C, D, E, F, G, H, I, J, L e M, com cinco exemplos por letra" (texto pedagógico antigo): o código atual usa `TRACK_LETTERS` com letras distintas por trilha e não seguidas em ordem alfabética (ex.: trilha 3 = L M N P R; trilha 9 = H J Q X Z). A parte de mecânica da ficha, que já descreve `TRACK_LETTERS`, está correta.
- A pedagogia afirma "a letra já está exposta e se repete na trilha": hoje não se repete; cada trilha tem 5 letras diferentes.
- A ficha cita `HY-Teclado.png`/`HY-Livro.png`/`HY-Notebook.png`; o jogo não usa nenhuma imagem do manifesto (só emojis).
- A ficha afirma que "o prazo de 10 s é fixo" e fala em indicadores de expiração, mas a expiração só reinicia o relógio, sem registro de erro nem avanço.
- `screen-mode` e o modo infantil seguem descritos como "mantidos no código, sem acesso"; confere.

## Riscos e dívidas técnicas
1. **`HY.shake` não existe nesta página**: `animations.js` não está em `index.html`. Todo erro de tecla (`main.js:219`) e todo tempo esgotado (`main.js:187`) lançam `TypeError: HY.shake is not a function`. No erro, `HY.score.wrong()` já rodou, mas a letra não treme; no timeout, o `setTimeout` que reinicia o timer nunca é registrado, então o timer fica parado e o aluno trava sem feedback. Correção: adicionar `<script src="../utils/animations.js">` antes de `main.js`, ou usar a classe `shake-anim` local.
2. Tempo esgotado não avança nem penaliza (loop infinito no mesmo desafio).
3. Só funciona com teclado físico; sem teclado virtual.
4. Tailwind CDN e Google Fonts exigem rede; falha offline deixa o layout sem estilo.
5. Estado de liberação duplicado (`mt1_unlockedTracks` e `HY.stars`), sem uso real do primeiro.
6. Código morto: `screen-mode`, `setMode`, ramo `infantil` (`main.js:131-136`).
7. Texto "Carregue na tecla correta!" usa "carregue" (variante regional de "pressione"); vale revisar com a equipe pedagógica.
8. Banco de palavras duplica o conteúdo de `utils/words.js` (que já tem `emoji` e `palavra`).
9. Letras K, W e Y não aparecem; Q, X e Z têm 2 palavras só (pouca variação de sorteio).
10. Emoji de `MÃO` e `DEDO` repetido; ícones aproximados podem confundir a associação.
