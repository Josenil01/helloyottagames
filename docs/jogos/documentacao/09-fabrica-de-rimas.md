# Fábrica de Rimas

## Identificação

- **Pasta:** `Fábrica de Rimas/` (com acento e espaço; URL pública, não renomear). Entrada: `index.html`.
- **Stack:** React 18.3.1 + Babel standalone 7.26.10 com `main.js` externo. **Grupo de risco.** Tailwind via CDN.
- **Arquivos e linhas:** `index.html` (60), `main.js` (374). Dados e geração: `utils/words.js` (1946 linhas, `window.HYWords`, 226 palavras), `utils/challenges.js` (351, `window.HY.challenges`). Componentes: `utils/challenges/ChallengeMatch.js` (232), `ChallengeConnect.js` (173), `ChallengeIntruder.js` (39), `ChallengeSentence.js` (69).
- **Scripts carregados, em ordem (`index.html`):** `../styles/game-viewport.css` (`:6`) → Tailwind CDN (`:10`) → React 18.3.1 e ReactDOM 18.3.1 de `../vendor/` (`:13-14`) → `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `words.js` → `challenges.js` (`:18-24`) → `../vendor/babel@7.26.10.min.js` (`:25`) → `<script type="text/babel" src="../utils/challenges/Challenge{Match,Connect,Intruder,Sentence}.js">` (`:26-29`) → `../styles/visual-assets.css` e `visual-manifest.js`/`visual-assets.js` (`defer`, `:52-54`) → `<script type="text/babel" src="main.js">` (`:59`).
- **Categoria:** Português (rimas).
- **Chave de `HY.stars`:** `'fabrica-rimas'` (`main.js:1`).
- **Arte (`visual-manifest.js`, `"Fábrica de Rimas"`):** hero `HY-Esteira.png`, objetos `conveyor`, `gear`, `books`, `coverSymbol` `🏭`.

## Fluxo de telas

`gameState` (`main.js:101`): `'cover'` → `'trackSelect'` → `'playing'` → `'trackComplete'`.

1. **Capa** (`:219-247`): link `hy-back-link` `◀ Voltar` → `../index.html`; botão "Escolher Trilha" → `trackSelect`. Engrenagens `⚙️ 🔩 🔧` animadas (`gear-anim`, `gear-anim-reverse`, definidas no `<style>` do HTML, `:38-42`).
2. **Seleção** (`:252-273`): botão `hy-back-link` `← Voltar` → `cover`. **Não usa `HY.stars.renderGrid`**: monta a grade à mão com `Array.from({length:12})` em `grid-cols-3 md:grid-cols-4`; bloqueio por `i + 1 > unlockedTracks` (estado inicial `HY.stars.getUnlocked()` e `max(prev, currentTrack+2)` em `handleWin`), cartão laranja com número, `⚙️` e estrelas `★/☆` de `HY.stars.getStars(i)` (`:267`). É a divergência de padrão mais visível do jogo.
3. **Gameplay:** `startTrack(i)` (`:123-130`): `setCurrentTrack`, `setCurrentPhaseIndex(i*5)`, `setStars(0)`, `setGameState('playing')`, `HY.score.reset()`, `resetTurn()`. `hy-back-btn` (`:303`) → `trackSelect`.
4. **Resultado** (`:279-293`): "Trilha N Concluída!", "Você fabricou {stars} rimas!"; botões "Trilhas" → `trackSelect` e "Próxima!" (se `currentTrack + 1 < 12`) → `startTrack(currentTrack + 1)`. É o único dos jogos desta leva em que o resultado oferece avançar direto.

Cabeçalho do gameplay (`:302-311`): `hy-back-btn`, `div` vazio e contador "x{stars} ⚙️".

## Regras e progressão por trilha

`LEVELS` é montado **uma vez no carregamento da página** (`main.js:6-11`): `HY.challenges.buildLevels('rimas', window.HYWords, 12)`, que devolve 60 desafios em blocos de 5 (`LEVELS[trilha*5 + fase]`). Se `HY.challenges` falhar, `LEVELS = []` e o jogo quebra no primeiro `level.type` (nenhuma proteção). Como o sorteio ocorre na carga, **repetir a trilha na mesma sessão mostra exatamente os mesmos desafios**; só recarregar a página sorteia outros.

Estrutura fixa por trilha (`challenges.js:242-325`), confirmada por simulação de 200 execuções: fase 1 `match`, fase 2 `match`, fase 3 `connect`, fase 4 `intruder`, fase 5 **`match`** (o `sentence` nunca é gerado: nenhuma das 47 palavras com `rimas` tem `frases`; `withFrases` fica vazio e cai em `gerarMatch(w5)`).

| Trilha | Ano | O que muda |
| --- | --- | --- |
| 1-12 | 1º (1-4), 2º (5-8), 3º (9-12) | **Nada.** Todas as trilhas usam a mesma receita e o mesmo banco; as palavras são sorteadas (`_shuffle`) e a trilha N recebe 5 palavras consecutivas do pool embaralhado (`idx += 5`). Não há gradação por trilha nem por ano, número de opções (3), pares (3) ou intruso (1 em 4) constantes. |

Detalhes do pool: 47 palavras do banco têm `rimas` não vazio. Com `idx += 5` por trilha e reembaralhamento quando `idx + 3 > 47`, o pool é reciclado a partir da trilha 10 (idx = 45). Nenhuma trilha foi calibrada por ano.

## Mecânica do desafio

**Geração (`challenges.js`):**
- `gerarMatch(palavra, 'rimas', banco)` (`:83-97`): `target` = palavra; `answer` = **o primeiro elemento** do array `rimas` (`_attrValue`); 2 distratores = `_distractors` (`:36-46`), isto é, o primeiro valor `rimas` de 2 palavras aleatórias do pool cujo primeiro valor seja diferente da resposta; `options` embaralhadas; `emoji` da palavra; instrução "Qual palavra RIMA com a destacada?".
- `gerarConnect` (`:99-134`): 3 palavras do pool com **primeiro valor de rima distinto** (`_pickDistinctConnect`); para cada uma escolhe a primeira rima ainda não usada (`usedRight`); `rightWords` embaralhadas; `emoji` da primeira palavra. Instrução "Ligue os pares que rimam!". Se só 2 palavras satisfizerem, o componente ainda assume 3 linhas (veja riscos).
- `gerarIntruder` (`:137-156`): 3 palavras do pool + 1 palavra sorteada entre as 179 do banco **sem `rimas`**; o intruso é a que não tem o atributo; `emoji` = o do intruso (`:153`), o que revela visualmente a resposta (a figura é a do intruso). Instrução "Qual NÃO rima com as outras?".
- `sentence` nunca é usado para rimas.

**Resposta e verificação (`main.js:166-214`)**, idênticas às de Escola de Magia VSA:
- `match`/`intruder`: clique ou arrastar (Match com `touchDrag`); `checkAnswer(value)` compara com `level.answer`; erro marca a opção em `wrongAnswers` (desabilitada), `HY.playLose(); HY.score.wrong();`, tremor 400 ms. Acerto → `handleWin()`.
- `connect`: selecionar a esquerda e clicar na direita, ou arrastar a linha; erro limpa a seleção. Clique à direita sem seleção → `alert("Escolha primeiro uma palavra da coluna da esquerda!")` (`:182-185`).
- `handleWin()` (`:143-163`): `HY.playWin(); HY.score.correct();`, `isSuccess`, `stars+1`; após 2500 ms `HY.transition.next(...)` para a próxima ou `trackComplete`.

**Repetição:** dentro de uma trilha as 5 palavras-alvo são distintas, mas a mesma palavra pode reaparecer entre fases (`w1` e `w2` são alvos dos dois primeiros `match` e entram de novo no `intruder`; o `connect` sorteia 3 palavras de todo o pool, sem relação com `w1..w3`, e pode repetir qualquer uma delas). Ver riscos sobre respostas ambíguas.

## Conteúdo e dados

- `window.HYWords` (`utils/words.js`): 226 registros; campos `palavra`, `tamanho`, `minuscula`, `emoji`, `coletivo`, `sinonimos`, `oposto`, `rimas`, `silabas`, `dificuldade`, `vogalFaltante`, `acento`, `frases`, `classe`, `categorias`. Exemplo: `GATO` com `rimas: ['PATO','RATO','MATO','FATO','BARATO','NATO','DATO','SAPATO']`.
- **47 palavras com `rimas`:** GATO(8) PATO(8) RATO(8) VACA(1) MACACO(3) BOLA(5) FACA(1) TELA(5) LATA(3) SAPATO(5) JANELA(5) PANELA(4) FOGO(4) UVA(2) LUA(2) RUA(2) ESCOLA(4) VELA(5) COLA(5) DEDO(3) MEDO(3) GALINHA(5) CANÇÃO(5) CORAÇÃO(4) LUVA(2) CHUVA(2) DENTE(3) ESTRELA(5) CEDO(3) SEGREDO(3) JOGO(2) LOGO(2) PUA(2) VIZINHA(5) COZINHA(5) MÃO(4) PÃO(4) AVIÃO(4) MATA(2) PATA(2) BURACO(2) BARRACO(2) PENTE(3) FRENTE(3) GENTE(3) MOLA(5) CANELA(5) (entre parênteses, quantidade de rimas).
- **179 palavras sem `rimas`** (pool de intrusos), entre elas várias palavras de outros bancos (animais, verbos, adjetivos).
- `main.js:12-97` mantém `_oldLevels`, 60 itens digitados das 12 trilhas originais (rimas em -ATO, -OLA, -ÃO, ...), **não usado** na execução (comentário "Dados originais preservados"). Contém um erro óbvio na trilha 12 (`target:'UVAUMA'`, `main.js:92`) e o item 46 com resposta igual ao alvo (`'JANEIRO'`).
- Instruções vêm de `INSTRUCTIONS.rimas` (`challenges.js:55-60`).

## Integração com os utilitários HY

| Item | Estado |
| --- | --- |
| `HY.stars.init` | `main.js:1`. |
| `renderGrid` | **Não usado**; grade própria (acima). `getStars` e `getUnlocked` sim; `trackComplete` em `handleWin`. |
| `HY.score.reset` / `startChallenge` | `startTrack` e `resetTurn`. |
| `correct` / `wrong` / `playWin` / `playLose` | Presentes. |
| `HY.elapsed.stopTrail` | Última fase. |
| `HY.transition.next` | Envolve a mudança de fase; reset de estado dentro de `fn`. |
| `.hy-back-btn` | Cabeçalho do gameplay. |
| `.hy-back-link` | Capa e seleção. |
| `.hy-instruction` | **Ausente:** `<span className="... uppercase ...">{level.instruction}</span>` (`:314`) não tem a classe do CLAUDE.md. |
| `visual-assets` | Carregado; sem `data-hy-*`. |

Desvios do padrão: seleção de trilhas manual sem `renderGrid` (`Tailwind` e `★/☆`), `useLayoutEffect` sobre `#hy-hud`, e a tela de resultado própria sem `HY.stars.renderGrid`.

## Visual

- **Tema:** fábrica industrial. `.factory-bg` = `linear-gradient(180deg, #334155, #0f172a)` (`index.html:45-48`), `body #1e293b`, cartões `slate-800/80`, destaques laranja (`orange-400/500`) e âmbar.
- **Fonte:** `font-family: Nunito` (via `game-viewport.css`), títulos `font-black`.
- **Imagens:** emoji `🏭`, `⚙️`, `🔩`, `🔧` e o emoji da palavra em cada desafio (figura azul no `Match`); o `visual-assets.js` pode trocá-los por PNG (inclusive pelo mapa `HYWordArt`).
- **Animações:** `gear-anim` (rotação de 8 s), `gear-anim-reverse` (10 s), `pop-anim`, `shake-anim`, `line-anim`.

## Stack observada

- Mesmo esqueleto que Escola de Magia VSA: componente `App`, estados `gameState`, `currentPhaseIndex`, `stars`, `currentTrack`, `unlockedTracks`, `draggedOption`, `isSuccess`, `shakeWrong`, `wrongAnswers`, `selectedLeft`, `solvedPairs`.
- Diferenças: dados **gerados em tempo de carga** a partir de `HYWords`/`HY.challenges` (em vez de um banco fixo como `HYGramatica`); seleção de trilhas manual.
- Tailwind classes + pequeno `<style>`; sem CSS externo da pasta; `alert()` nativo em dois pontos.

## Componentes candidatos a reutilização

- **Gerador `HY.challenges.buildLevels`** (`challenges.js`): já compartilhado com Sinônimos, Opostos e Coletivos. Sugestão: expor `options` (`{matchCount, connectPairs, allowSentence, seed}`) e aceitar um critério por trilha para suportar a calibragem por ano.
- **Seleção de trilhas manual** (`main.js:252-273`): substituir por `HY.stars.renderGrid` (já usado em VSA e Acentos).
- **Hook do motor de desafios** (`checkAnswer`, `handleConnectRight`, `handleWin`, `resetTurn`): duplicado entre VSA, Rimas, Coletivos, Sinônimos, Opostos e Detetives; sugerir `HYChallenges.useEngine`.
- **Telas de capa e resultado** (`TrackComplete` com "Próxima!").
- **`_oldLevels`:** pode migrar como "banco curado" (`HYRimas`) para fornecer rimas validadas pedagogicamente.

## Divergências com a documentação existente

Fontes: `docs/jogos-mecanicas.md` (seção 9), `docs/jogos-pedagogia.md` (seção 9), `docs/jogos/09-fabrica-de-rimas.md`.

1. **"Escolhas, associação, intruso e completar frase":** o código nunca gera `sentence` para rimas (banco sem `frases` para essas palavras); a quinta fase é um terceiro `match`.
2. **"O banco de rimas é embaralhado pelo gerador compartilhado ... sem gradação garantida":** confirmado; o sorteio ocorre na carga, não a cada partida, e é por palavra do pool de 47, sem faixa nem nível.
3. **"Intrusos ... sem comprovar diferença sonora":** confirmado e agravado; o intruso é qualquer das 179 palavras sem `rimas`, e 7 delas rimam de fato com palavras do pool (ELEFANTE e QUENTE com -ENTE; BÚSSOLA com -OLA; ESTAÇÃO, FUNÇÃO, NAÇÃO e PORÇÃO com -ÃO).
4. **Distratores que também rimam:** a documentação cita só "CEDO com MEDO e DEDO". Pelo algoritmo (distratores = primeira rima de outras palavras do pool), há pelo menos 21 das 47 palavras para as quais um distrator pode ser uma rima válida (exemplos obtidos por simulação: alvo `RATO`, resposta `GATO`, distrator válido `PATO`; alvo `ESCOLA`, resposta `BOLA`, distrator válido `COLA`; alvo `CHUVA`, resposta `UVA`, distrator válido `LUVA`). Em 83 de 2.162 combinações alvo/distrator o distrator também rima com o alvo. Ainda: em 47 combinações o distrator é a **própria palavra-alvo** (por exemplo, o alvo `GATO` pode receber a opção `GATO`, porque a primeira rima de `RATO` é `GATO`).
5. **Seleção de trilhas:** a documentação trata o jogo como parte do padrão `renderGrid`; aqui é grade própria.
6. **`_oldLevels`:** a ficha não menciona o bloco legado de 60 itens (com `'UVAUMA'` e `JANEIRO=JANEIRO`).

## Riscos e dívidas técnicas

- **Respostas ambíguas:** a pergunta de rima pode ter mais de uma opção correta (ver divergência 4) e o intruso pode rimar com o grupo (divergência 3). Isso penaliza injustamente (`HY.score.wrong`) e contamina as estrelas.
- **Pista visual do intruso:** o `emoji` do desafio de intruso é o da palavra intrusa, dando a dica da resposta.
- **Falta de variação:** `sentence` nunca aparece; não há progressão; 47 palavras não sustentam 12 trilhas sem reciclagem a partir da trilha 10.
- **Sem ordem/variação por sessão:** `LEVELS` fixo na carga, a mesma partida se repete ao reentrar.
- **Fases com `connect` de 2 pares:** `_pickDistinctConnect` aceita 2 candidatos; `ChallengeConnect` desenha com 3 posições fixas e o `handleConnectRight` conclui com `leftWords.length === 2`; layout desalinhado. Ocorre se faltar diversidade de primeira rima.
- **Fallback silencioso:** se uma trilha tiver desafio inválido, repete `fallback3` três vezes (`challenges.js:308`), gerando 3 desafios iguais seguidos.
- **`LEVELS` vazio:** se `words.js`/`challenges.js` falhar, `LEVELS=[]` e `level.type` lança `TypeError` (tela branca).
- **Voltar durante o `setTimeout` de 2,5 s:** o callback de `handleWin` ainda dispara e pode levar a `trackComplete` ou avançar a fase fora do gameplay.
- **`.hy-instruction`** ausente, `alert()` e `unlockedTracks` sem relação com o bloqueio real do `HY.stars` (a grade manual usa `unlockedTracks`, que só cresce com `max(prev, track+2)`, em paralelo com o valor persistido em `HY.stars`; ao recarregar, volta a `getUnlocked()`).
- **Frágil por Babel em runtime:** mesmos cuidados dos 12 jogos de risco; o `main.js` usa `HYChallenges.*` e deve ser carregado depois dos `Challenge*.js`.
- **Código morto:** `_oldLevels` (85 linhas), `draggedOption` (só escrito).
