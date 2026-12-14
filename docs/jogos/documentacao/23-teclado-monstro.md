# Teclado Monstro

> Antigo "Monster Typer II". Pasta, slug da API e chave de estrelas mantêm o nome antigo.

## Identificação
- **Pasta:** `monster_typer II/` (URL pública; não renomear). Entrada: `index.html` (234 linhas). Lógica: `main.js` (193 linhas). CSS em `<style>` (`index.html:10-118`) mais Tailwind.
- **Stack:** Vanilla JS + **Tailwind via CDN** (`index.html:8`). Fora do grupo de risco. Estado em globais (`main.js:18-26`); referências de DOM guardadas no carregamento (`main.js:28-34`; o script fica no fim do `<body>`, então os elementos já existem).
- **Scripts em ordem** (`index.html:8`, `121-123`, `227-232`): Tailwind CDN; `visual-manifest.js` e `visual-assets.js` (defer); `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `main.js`. Não carrega `animations.js`, `shuffle.js` nem `rand.js`; não precisa deles (usa só classes CSS locais).
- **Categoria:** Português (digitação de palavras).
- **Chave de `HY.stars`:** `'monster-typer-2'` (`main.js:1`); `localStorage` extra `mt2_unlockedTracks` (`main.js:18`, `153`).
- **Fontes externas:** Google Fonts Luckiest Guy e Quicksand.

## Fluxo de telas
`showScreen(el)` (`main.js:36-41`) recebe o **elemento** (não o id), esconde o `#hy-hud` fora de `screen-game` e troca `.active-screen`.
1. **Capa** `#screen-start` (`index.html:128-149`): tartaruga-monstro em SVG; "JOGAR!" → `startGame()` → `showTrackSelectScreen()`. Link `← Voltar` (`.hy-back-link`) → `../index.html`.
2. **Seleção de trilha** `#screen-tracks` (`index.html:152-156`): `renderTrackSelect()` → `HY.stars.renderGrid('track-grid', { onPlay: startTrack, label, accentColor: '#14b8a6' })` (sem `emoji`, então usa o 🎮 padrão). `← Voltar` → capa.
3. **Gameplay** `#screen-game` (`index.html:159-213`): monstro SVG ao centro, palavra embaixo, barra de tempo **vertical** à direita, botão de pausa. `.hy-back-btn` → `showTrackSelectScreen()` (para o jogo e o timer, volta à seleção).
4. **Resultado** `#modal-feedback` (`index.html:216-225`): só no fim da trilha. "PRÓXIMO" → `nextLevel()` (`main.js:162-170`): inicia direto a **próxima trilha** (`startTrack(currentTrack + 1)`), sem passar pela seleção; na trilha 12 volta à seleção.

## Regras e progressão por trilha
Cada trilha é uma lista fixa de 5 palavras (`TRACKS`, `main.js:3-16`), jogadas **sempre na mesma ordem** e sem sorteio. Tempo: 20 s por palavra, igual em todas as trilhas (`timeLeft -= 0.5` a cada 100 ms, `main.js:92`).

| Trilha | Palavras | Tamanho |
|---|---|---|
| 1 | GATO CASA BOLA DADO FOGO | 4 |
| 2 | LAGO MESA SAPO URSO RATO | 4 |
| 3 | ZEBRA NAVIO PIANO FRUTA HORTA | 5 |
| 4 | AMIGO BANCO CARRO DENTE ESCOLA | 5-6 |
| 5 | FESTA GELO HARPA ILHA JOGO | 4-5 |
| 6 | LIVRO MACA NOITE OURO PORTA | 4-5 |
| 7 | QUEIJO ROUPA SAPATO TERRA UVA | 3-6 |
| 8 | VENTO XADREZ ARROZ BALAO COPO | 4-6 |
| 9 | DOCE ERVA FILHO GOTA HORA | 4-5 |
| 10 | IATE JOIA LATA MEIA NUVEM | 4-5 |
| 11 | OLHO PEIXE QUADRO RUA SALTO | 3-6 |
| 12 | TORRE VALE AGUA BOLSA CAIXA | 4-5 |

- **Calibragem por ano:** não há. O comprimento das palavras não cresce por ano (a trilha 9, do 3º ano, tem palavras de 4 e 5 letras, mais curtas que a 4; a 1 e a 2 têm só 4 letras). `CLAUDE.md` lista o jogo como pendente. Dificuldade real depende só da palavra; tempo e quantidade são constantes.
- Palavras sem acento (`MACA`, `AGUA`, `BALAO`) para evitar teclas mortas; pedagogicamente grafam errado a palavra (maçã, água, balão) diante de uma criança em alfabetização.

## Mecânica do desafio
- **Geração:** `nextWord()` (`main.js:67-74`) pega `TRACKS[currentTrack][wordInTrack]`, zera `typedIndex`, desenha uma `span.letter-slot` por letra (branca pendente; vermelha `.letter-correct` já digitada; `renderWord`, `main.js:76-84`) e reinicia o timer. Não há sorteio.
- **Resposta:** teclado físico. `keydown` (`main.js:111-133`) ignora tudo que não seja uma letra única (`/^[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÚÜÇ]$/`).
  - **Acerto** (tecla = letra esperada): avança `typedIndex`, repinta e dá um pulso de escala 1.1 no monstro; ao completar a palavra chama `wordComplete`. Letras certas não pontuam individualmente.
  - **Erro:** `HY.playLose()`, `HY.score.wrong()`, tremida da palavra (`shake-ui`, 300 ms) e olhos do monstro vermelhos por 400 ms. O progresso na palavra **não** é perdido.
- **Fim de palavra** (`wordComplete`, `main.js:135-145`): `HY.playWin()`, `HY.score.correct()` (uma vez por palavra), para o timer, `wordInTrack++`; se faltam palavras, `HY.transition.next(nextWord)` após 300 ms; se foi a 5ª, `showTrackComplete()` imediatamente.
- **Tempo esgotado** (`handleTimeOut`, `main.js:105-109`): monstro treme e, 500 ms depois, `HY.transition.next(nextWord)`. Como `wordInTrack` não é incrementado, o jogo **repete a mesma palavra** do início, sem registro de erro nem perda de estrela (a troca de tempo afeta só `HY.stars`, que calcula a média de tempo da trilha).
- **Pausa** (`pauseGame`, `main.js:186-193`): alterna `gameActive`; ao despausar, `resetTimer()` devolve os 20 s completos (dá para ganhar tempo pausando).
- **Fim de trilha** (`showTrackComplete`, `main.js:147-160`): `trackComplete`, atualiza liberação, `HY.elapsed.stopTrail()`, abre o modal ("TRILHA CONCLUÍDA!" ou "JOGO CONCLUÍDO!").
- **Repetição:** sem sorteio, a trilha é idêntica a cada vez.

## Conteúdo e dados
`TRACKS` (`main.js:3-16`): 12 listas × 5 palavras = 60 palavras locais, comprimento 3 a 6 letras, todas maiúsculas e sem acento. Não usa `utils/words.js`; o banco global não é consultado, e nenhuma palavra tem imagem (o monstro é decorativo e igual em todas).

## Integração com os utilitários HY
| Item | Situação |
|---|---|
| `HY.score.reset` | em `startTrack` (`main.js:62`). |
| `HY.score.startChallenge` | no fim de `nextWord` (`main.js:73`). |
| `correct`/`wrong`/`playWin`/`playLose` | corretos. |
| `HY.stars` | `init`, `renderGrid`, `trackComplete`, `getUnlocked`; mais `mt2_unlockedTracks` redundante. |
| `HY.transition.next` | entre palavras e no timeout; o primeiro desafio não faz fade. |
| `HY.elapsed.stopTrail` | ao fim da trilha. |
| `.hy-back-btn` / `.hy-back-link` | `.hy-back-btn` no gameplay (`index.html:163`, sem `.hy-back-spacer`: o cabeçalho é `justify-end`, então o pause fica à direita); `.hy-back-link` na capa e na seleção. |
| `.hy-instruction` | **ausente**: não há enunciado ("digite a palavra" não é escrito). |
| `visual-assets` | só carrega os scripts; sem `data-hy-*`. |
| `HY.shake` | não usado (usa `.shake-ui` local), então não sofre o problema de Aprendendo a Digitar. |

## Visual
Capa em `bg-teal-600`; seleção `bg-teal-900`; gameplay `.game-bg` (céu azul `#7dd3fc` em 60% e relva verde). Monstro verde-tartaruga com cogumelo vermelho em SVG inline (`index.html:172-192`), animado por `monster-bounce`. Palavra em caixa escura translúcida (`.word-display-box`), letras Luckiest Guy brancas que ficam vermelhas ao acertar. Barra de tempo vertical amarela (vermelha abaixo de 30%) com 3 marcadores de estrela decorativos (sem função). Painel de madeira (`.wood-panel`) para pausa e modal. Cores fora do `--hy-*` (variáveis locais `--forest-green` etc., não usadas).

## Stack observada
Tailwind CDN, `<style>` local, globais, `keydown` na `window`, `onclick` inline. `body` com `overflow:hidden`; `.screen` sem altura própria (usa `h-full` do pai). O `#screen-tracks` usa `overflow-y-auto` para rolar. Diferenças: telas recebem elemento em vez de id, modal usa `.hidden/.flex`, e o botão de pausa é exclusivo.

## Componentes candidatos a reutilização
- **Palavra letra a letra com destaque** (`renderWord`, `main.js:76-84`): `HY.typing.renderWord(container, word, typedIndex)`; útil em Digitado e Aprendendo a Digitar.
- **Barra de tempo vertical/horizontal** (`resetTimer`/`updateTimerUI`): mesma lógica de Aprendendo a Digitar e Trem.
- **Pausa** (`pauseGame`): hoje exclusivo; deveria suspender também `HY.elapsed`.
- **Mascote reativo** (monstro com olhos vermelhos no erro, pulso no acerto): `HY.mascot` com estados `ok`/`err`.
- **Filtro de teclas-letra** (`main.js:114`), repetido em Aprendendo a Digitar e Vogais.
- **Modal de fim de trilha em painel de madeira.**

## Divergências com a documentação existente
- A ficha e `jogos-mecanicas.md` confirmam: 12 trilhas × 5 palavras fixas, `MACA`/`BALAO`/`AGUA`, `HY.stars` mais `mt2_unlockedTracks`, ponto positivo ao concluir a palavra e negativo na tecla errada. O código confirma tudo isso.
- A ficha afirma que o timer "reinicia a apresentação" ao expirar; o código confirma e precisa: repete a **mesma** palavra do início (`typedIndex = 0`), sem contar erro.
- A ficha cita `HY-MonstroTecla.png`, `HY-Alienigena.png` e `HY-Teclado.png` como arte do manifesto; o jogo usa só um monstro SVG inline e nenhum PNG (sem `data-hy-*`).
- A ficha não registra a corrida de teclas após completar a palavra, nem que a pausa devolve o tempo cheio.
- A ficha diz que "listas posteriores voltam a palavras curtas": confere (trilhas 9-12 têm 3 a 6 letras, com 4 e 5 predominando).

## Riscos e dívidas técnicas
1. **Teclas após completar a palavra contam como erro.** Entre a última letra certa e o fim do fade (300 ms + 260 ms) `gameActive` continua verdadeiro, `typedIndex === currentWord.length`, e `currentWord[typedIndex]` é `undefined`: qualquer letra digitada vira erro, com `HY.score.wrong()` e perda de estrela. Falta uma trava como `canType = false`.
2. **Corrida no timeout:** durante os 500 ms após `handleTimeOut`, o teclado ainda funciona; completar a palavra nesse intervalo faz `wordComplete` e o `nextWord` já agendado rodar juntos (palavra repetida ou índice fora do limite).
3. **Palavra repete no timeout** sem limite de tentativas e sem punição; o aluno pode ficar parado indefinidamente.
4. **Pausa dá tempo cheio** ao despausar; também não pausa o cronômetro `HY.elapsed`.
5. Palavras sem acento (`MACA`, `AGUA`, `BALAO`) ensinam a grafia errada.
6. Sem enunciado nem imagem; o aluno não sabe o que fazer além de ver letras brancas.
7. Só teclado físico, sem teclado virtual; Tailwind CDN e Google Fonts exigem rede.
8. `showScreen` espera elemento; chamar com id (padrão dos demais jogos) quebraria silenciosamente (`screen.id` indefinido).
9. Marcadores de estrela da barra (`.star-marker`) são decorativos e podem sugerir regra inexistente.
10. Estado de liberação duplicado (`mt2_unlockedTracks` e `HY.stars`).
