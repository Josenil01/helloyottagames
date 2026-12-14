# Sílabas (Separando Sílabas)

## Identificação
- **Pasta:** `syllables/` (URL pública; não renomear). Entrada: `index.html` (171 linhas). Lógica: `main.js` (194 linhas). CSS em `<style>` (`index.html:10-84`) mais Tailwind.
- **Nome exibido:** capa "SEPARANDO SÍLABAS" (`index.html:96`); `<title>` "Separando Sílabas - Níveis de Dificuldade".
- **Stack:** Vanilla JS + **Tailwind via CDN** (`index.html:8`). Fora do grupo de risco. Estado em globais (`main.js:21-26`). `main.js` não tem IIFE, exceto a construção de `levels` (`main.js:10-19`).
- **Scripts em ordem** (`index.html:8`, `86-89`, `163-169`): Tailwind CDN; `visual-manifest.js` e `visual-assets.js` (defer); `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `words.js` → `main.js`. Não carrega `shuffle.js`, `rand.js` nem `animations.js`.
- **Categoria:** Português (composição silábica).
- **Chave de `HY.stars`:** `'syllables'` (`main.js:1`). Não grava `localStorage` próprio (`unlockedTracks` em `main.js:24` é variável local sem efeito: a liberação real vem de `HY.stars`).

## Fluxo de telas
`showScreen(id)` (`main.js:28-34`): troca `.active-screen`, esconde `#hy-hud` fora de `screen-game` e redesenha a grade ao entrar em `screen-levels`.
1. **Capa** `#screen-start` (`index.html:94-103`): "JOGAR!" → `showScreen('screen-levels')`. Link `← Voltar` (`.hy-back-link`) → `../index.html`.
2. **Seleção** `#screen-levels` (`index.html:106-118`), título "FASES": `renderTracksGrid()` (`main.js:36-43`) com `HY.stars.renderGrid('levels-container', { onPlay: startTrack, emoji: i => levels[i*5].emoji, accentColor: '#7c3aed' })`. Remove a classe `space-y-12` do container antes de montar a grade. `← Voltar` (`.hy-back-link`) → capa.
3. **Gameplay** `#screen-game` (`index.html:121-149`): imagem + slots à direita, banco de sílabas embaixo. `.hy-back-btn` → `showScreen('screen-levels')`.
4. **Modal** `#win-modal` (`index.html:152-161`): abre **após cada palavra** (600 ms depois de completar) com "MUITO BEM!" e "PRÓXIMO ➔" → `handleNextLevel()` (`main.js:186-193`): se ainda há desafio, `HY.transition.next(initLevel)` (o `initLevel` esconde o modal); na 5ª palavra, volta à seleção.

## Regras e progressão por trilha
Item de índice `trilha*5 + desafio` em `levels` (`main.js:48`, `167`). `levels` vem de `HYWords` filtrando palavras com `silabas`, ordenando por quantidade de sílabas (ascendente) e mapeando para `{ difficulty, word, syllables, emoji }` (`main.js:10-19`).

Estado do banco atual (`utils/words.js`): 226 palavras com sílabas: 8 monossílabas, 111 dissílabas, 79 trissílabas, 21 quadrissílabas, 7 com 5 sílabas. Com a ordenação estável do JS (ordem original do arquivo dentro do mesmo tamanho), as 60 palavras acessadas são:

| Trilha | Palavras (sílabas) |
|---|---|
| 1 | PAZ, FLOR, BOI, MÃO, PÃO (1 sílaba cada, 1 só bloco) |
| 2 | PÉ, MÃE, TRÊS (1 sílaba), GATO, PATO |
| 3 | RATO, SAPO, URSO, VACA, FOCA |
| 4 | LEÃO, ZEBRA, BOLA, CASA, MESA |
| 5 | DADO, BOLO, FACA, MEIA (MEI-A), TELA |
| 6 | RODA, BOTA, LATA, MALA, COPO |
| 7 | LIVRO, CARRO (CAR-RO), BANCO, NAVIO (NA-VIO), LAGO |
| 8 | FOGO, UVA, FRUTA, LUA (LU-A), RUA (RU-A) |
| 9 | HORTA, NOITE, VENTO, TERRA, FELIZ |
| 10 | TRISTE, GRANDE, LENTO, FORTE, QUENTE |
| 11 | FRIO (FRI-O), ALTO, CHEIO (CHEI-O), CORRER, PULAR |
| 12 | FALAR, DORMIR, AMOR, VELA, COLA |

- **Todas as 12 trilhas usam só palavras de 1 ou 2 sílabas**; as de 3, 4 e 5 sílabas nunca aparecem. O comentário de `main.js:3-9` ("Trilhas 5-8: 3 sílabas; 9-12: 4 sílabas") não vale mais. O rótulo `difficulty` calculado em `main.js:16` não é lido em lugar nenhum.
- A ordem e as palavras são **fixas** e dependem da ordem do arquivo `words.js`; acrescentar ou mover palavras em `words.js` muda todas as trilhas.
- Sem limite de tempo nem número de tentativas.
- **Calibragem por ano:** não há. Trilha 1 do 1º ano tem palavras de um bloco só (trivial), enquanto 3º ano (trilhas 9-12) continua em 2 sílabas. `CLAUDE.md` lista o jogo como pendente.

## Mecânica do desafio
- **Geração** (`initLevel`, `main.js:54-116`): limpa os contêineres; mostra o emoji e **a palavra inteira** em cinza claro (`#word-hint`, opacidade 50%); cria um slot por sílaba (`div.slot` com `data-target`) e um cartão por sílaba embaralhado com `sort(() => Math.random() - 0.5)`.
- **Resposta (dois modos):**
  - **Arrastar e soltar HTML5:** `dragstart` grava `text` e `id`; o slot trata `drop` (`main.js:99-102`, `73-78`). Não funciona em toque, porque o HTML5 DnD não dispara em telas de toque sem polyfill.
  - **Clicar:** clique no cartão o seleciona (`selectSyllable`, anel roxo); clique no slot posiciona (`main.js:80-85`, `104-111`). `window.onclick` desmarca o cartão ao clicar fora (`main.js:195`).
- **Verificação** (`handleSyllablePlacement`, `main.js:131-161`): compara o texto da sílaba com `slot.dataset.target`, **por texto**, não por id. Acerto: `HY.playWin()`, `HY.score.correct()`, slot verde com a sílaba, cartão oculto (`visibility:hidden`), grava em `syllableState`. Erro: `HY.playLose()`, `HY.score.wrong()`, slot vermelho com a sílaba errada exibida por 600 ms, depois volta ao estado anterior (`.incorrect`/`shake` em CSS local). O cartão não é consumido no erro.
- **Fim de palavra** (`checkWin`, `main.js:163-184`): quando todos os slots estão preenchidos, `challengeInTrack++`; após 600 ms, `HY.elapsed.stopTrail()` e abre o modal. Na 5ª palavra, antes, `HY.stars.trackComplete`.
- **Pontuação:** `correct()` é chamado **por sílaba** colocada (não por palavra) e `wrong()` por tentativa errada; o jogo tem então de 5 a ~10 acertos por trilha.
- **Repetição:** sem sorteio de palavras; só a ordem dos cartões muda.

## Conteúdo e dados
`window.HYWords` de `utils/words.js` (1946 linhas, 226 palavras, cada uma com `palavra`, `emoji`, `silabas`, etc.). O jogo lê só `palavra`, `silabas` e `emoji`. Exemplos: `GATO ['GA','TO']`, `CARRO ['CAR','RO']`, `MEIA ['MEI','A']`. Sem banco local; sem lista própria.

## Integração com os utilitários HY
| Item | Situação |
|---|---|
| `HY.score.reset` | em `startTrack` (`main.js:49`). |
| `HY.score.startChallenge` | no fim de `initLevel` (`main.js:115`). |
| `correct`/`wrong`/`playWin`/`playLose` | por sílaba, não por desafio. |
| `HY.progress` | automático, mas como `correct()` é chamado por sílaba, a barra de 5 etapas enche antes de a trilha acabar (palavras com 2 sílabas = 2 etapas por desafio; fica cheia no 3º desafio). |
| `HY.stars` | `init`, `renderGrid`, `trackComplete`. |
| `HY.transition.next` | entre palavras (`main.js:189`). |
| `HY.elapsed.stopTrail` | chamado a **cada** palavra (`main.js:169`, `179`), não só ao fim da trilha. |
| `.hy-back-btn` / `.hy-back-link` | `.hy-back-btn` no gameplay (`index.html:125`); `.hy-back-link` na capa e na seleção. |
| `.hy-instruction` | em `index.html:141` ("Arraste as sílabas na ordem correta:"). |
| `visual-assets` | só carrega os scripts; sem `data-hy-*`. |
| `HY.shake` / `HY.pop` | não usados (usa CSS local). |

## Visual
Capa roxa (`from-purple-400 to-purple-600`) com 📚; seleção em `bg-purple-50`; gameplay num cartão branco arredondado com emoji grande (8xl/9xl) em quadro tracejado e slots roxos; banco de cartões amarelos (`border-yellow-300`) em painel roxo claro. Fontes Luckiest Guy e Quicksand. Animações CSS locais `bounce` (acerto) e `shake` (erro), escala 1.1 no cartão em arraste. Modal com 🏆 e botão verde 3D. A paleta é de Tailwind (roxo, amarelo), sem tokens `--hy-*`.

## Stack observada
Tailwind CDN em produção; `<style>` local; DOM criado com `createElement` e `className` longos de Tailwind; `ondragstart`/`ondrop` atribuídos por propriedade; globais. Difere dos demais por usar `HYWords` como única fonte de dados, por ordenar o banco (e não sortear) e por ter slots e cartões de tamanho variável.

## Componentes candidatos a reutilização
- **Arrastar/clicar-para-colocar cartão em slot** (`initLevel`, `handleSyllablePlacement`, `selectSyllable`): `HY.dnd.makeSlot(el, { target, onDrop })` e `HY.dnd.makeCard(el, { id, value })`, com fallback de toque e clique; também em Organiza Tudo, Fábrica de Rimas e Poções.
- **Banco de cartões embaralhado:** com `HY.shuffle`.
- **Grade de trilhas** com emoji da primeira palavra (já é `HY.stars.renderGrid`).
- **Modal de resultado por desafio**, igual ao do Trem.
- **Feedback de slot** `.correct`/`.incorrect` com timeout de retorno.

## Divergências com a documentação existente
- A ficha e `jogos-pedagogia.md` já registram que os 60 itens têm 8 monossílabos e 52 dissílabos e que a promessa de 2, 3 e 4 sílabas não se cumpre; o código confirma. Diferença de detalhe: as 8 monossílabas ocupam toda a trilha 1 e três palavras da trilha 2 (`PÉ`, `MÃE`, `TRÊS`).
- A ficha diz que "a palavra completa é mostrada como pista": confirmado (`#word-hint`), o que reduz a tarefa a copiar.
- Os comentários de `main.js:3-9` ainda descrevem "Trilhas 5-8: Médio (3 sílabas); 9-12: Difícil (4 sílabas)".
- A ficha não registra que o progresso avança por sílaba, nem o risco de reposicionar sobre slot já preenchido.

## Riscos e dívidas técnicas
1. **Slot já preenchido aceita nova tentativa errada:** `handleSyllablePlacement` não checa se o slot já está correto. Soltar outro cartão num slot verde cai em `else`, troca para `.incorrect` e, como `syllableState[index]` já existe, o `setTimeout` não restaura (`main.js:154-159`): o slot fica vermelho com texto errado, mesmo com a palavra concluída.
2. **Sílaba repetida:** como a verificação é por texto, palavras com sílabas iguais aceitam qualquer cartão igual em qualquer slot (válido pedagogicamente), mas o cartão oculto pelo id pode ser outro; sem consequência visível.
3. **Arrastar não funciona em toque** (HTML5 DnD), restando o clique; instrução diz "Arraste".
4. **Pontuação e barra de etapas por sílaba**, não por desafio; a barra enche e depois fica parada.
5. **`HY.elapsed.stopTrail()` a cada palavra** mostra "Total" no meio da trilha.
6. Trilhas dependem da ordem de `words.js`; qualquer inserção as reordena. Trilha 1 e parte da 2 são triviais (1 bloco).
7. Palavras com hiato (MEI-A, LU-A, RU-A, FRI-O, CHEI-O) tratam vogal solta como sílaba, o que pode contrariar o conteúdo escolar.
8. `window.onclick = ...` sobrescreve qualquer outro manipulador global.
9. Variável `unlockedTracks` morta; `difficulty` não é usado; `Tailwind CDN` e Google Fonts exigem rede.
10. Sem tempo-limite nem dica de erro além da cor; acessibilidade de teclado ausente (cartões são `div`s sem foco).
