# Duelo dos Monstros

## Identificação

- **Pasta:** `Duelo dos Monstros/` (URL pública, não renomear). Entrada: `index.html`.
- **Stack:** Vanilla JS (não é do grupo de risco). Sem Tailwind e sem React; CSS num bloco `<style>` próprio (`index.html:8-248`) e `main.js` global.
- **Arquivos e linhas:** `index.html` (329 linhas), `main.js` (191 linhas).
- **Scripts carregados, em ordem:** Google Fonts "Baloo 2" (link, `index.html:7`) → `../styles/visual-assets.css` (`:251`) → `../utils/visual-manifest.js` e `../utils/visual-assets.js` (`defer`, `:252-253`) → fim do body: `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `main.js` (`:322-327`). **Não importa `../styles/game-viewport.css`** (diferente de Digite o Resultado e dos jogos React).
- **Categoria:** Matemática (comparação de números: maior, menor, igual).
- **Chave de `HY.stars`:** `'duelo-monstros'` (`main.js:1`).
- **Arte (`visual-manifest.js`, entrada `"Duelo dos Monstros"`):** hero `HY-Orc.png`, objetos `orc` e `alien`, sem `coverSymbol`, `guards` vazio. Os monstros do gameplay são SVG inline, que o `visual-assets.js` não substitui (ignora `svg`).
- **Título:** `<title>` "Duelo dos Monstros - Maior ou Menor"; capa mostra "👾 Duelo dos" e "Monstrinhos" (`index.html:263-264`).

## Fluxo de telas

Telas `<div class="screen">` com `.active` (`index.html:180-181`); a troca é `changeScreen(id)` (`main.js:88-94`), que ativa `#screen-<id>`, esconde `#hy-hud` por `display` (resíduo) e, se for `levels`, chama `renderLevelGrid()`.

1. `screen-home` (capa): `← Voltar` (`hy-back-link btn-back`) → `../index.html`; botão "DESAFIAR!" → `changeScreen('levels')`; parágrafo `#total-stars` "⭐ n/12".
2. `screen-levels`: cabeçalho com `← Voltar` (`hy-back-link stat-badge`) → `changeScreen('home')`, um `<span class="hy-back-spacer">` e o selo `#lvl-star-count` "⭐ n" (`index.html:272-275`). Grade `#level-grid` por `HY.stars.renderGrid('level-grid', {onPlay: startLevel, emoji: () => '👾', label: i => 'Duelo N', accentColor:'#a855f7'})` (`main.js:96-103`). Título "Escolha uma Caverna".
3. `screen-game`: `startLevel(i)` (`:111-131`) posiciona o contador, reseta a pontuação e chama `changeScreen('game')`. O botão `hy-back-btn` → `changeScreen('levels')` (`index.html:283`).
4. Resultado: `#result-modal` (`display:flex` por `style`), mostrado 800 ms após o 5º acerto (`main.js:153-156`). Botão PRÓXIMO (`handleModalAction`) esconde o modal e volta a `levels` (não avança para a próxima trilha, apesar do texto). O texto do modal é fixo ("Incrível! / Acertaste a comparação!") em português europeu.

## Regras e progressão por trilha

Tabela `LEVELS` com 60 itens fixos `{n1, n2, ans}` (`main.js:9-34`); a trilha `t` (0-based) usa os índices `t*5 .. t*5+4` (`:114,174`). **A ordem dos 5 itens é sempre a mesma** e a resposta `ans` é lida da tabela, não calculada. Nenhuma trilha foi calibrada por ano (1–4 = 1º ano, 5–8 = 2º, 9–12 = 3º); os dados abaixo são os atuais.

| Trilha | Ano | Pares (n1 ? n2) | Faixa | Relações |
| --- | --- | --- | --- | --- |
| 1 | 1º | 5>3, 2<8, 4=4, 7>1, 3<6 | 1-8 | >, <, = |
| 2 | 1º | 6=6, 10>4, 2<9, 8>5, 5=5 | 2-10 | >, <, = |
| 3 | 1º | 1<9, 7=7, 12>6, 4<11, 9=9 | 1-12 | >, <, = |
| 4 | 1º | 15>12, 8<14, 11=11, 16>9, 7<13 | 7-16 | >, <, = |
| 5 | 2º | 11<18, 20>10, 14=14, 17>8, 9<19 | 8-20 | >, <, = |
| 6 | 2º | 20=20, 13>9, 16<21, 18=18, 22>11 | 9-22 | >, <, = |
| 7 | 2º | 25<30, 28>15, 22=22, 19<27, 30>18 | 15-30 | >, <, = |
| 8 | 2º | 50=50, 35<48, 42>37, 29=29, 44>31 | 29-50 | >, <, = |
| 9 | 3º | 13>9, 17<25, 40=40, 33>21, 15<38 | 9-40 | >, <, = |
| 10 | 3º | 25<30, 45>32, 60=60, 38<52, 55>43 | 25-60 | >, <, = |
| 11 | 3º | 70>55, 48<78, 65=65, 82>63, 51<88 | 48-88 | >, <, = |
| 12 | 3º | 50=50, 99>88, 75<100, 95=95, 80>67 | 50-100 | >, <, = |

Observações sobre a progressão: a trilha 9 volta à faixa 9-40 (recua em relação à 8, que chega a 50); três pares se repetem entre trilhas (13>9 nas trilhas 6 e 9; 25<30 nas trilhas 7 e 10; 50=50 nas trilhas 8 e 12). Cada trilha tem de 1 a 2 igualdades (as demais são `>` e `<`, em geral 2 de cada); nenhuma trilha tem tempo limite nem número de opções variável (sempre 3 botões).

## Mecânica do desafio

- **Apresentação:** `startLevel`/`nextChallenge` (`main.js:111-131,172-185`) preenchem `#monster-left` e `#monster-right` com um monstro SVG aleatório (3 modelos × 5 cores, `:3-7,123-125`) e o número em `.monster-number`. O centro mostra `#slot` com "?".
- **Resposta (clique):** três botões `onclick="checkChoice('<'|'='|'>')"` com rótulos "Menor que", "Igual a", "Maior que" (`index.html:295-306`). Sem arrastar nem teclado.
- **Verificação:** `checkChoice(symbol)` (`:133-170`) ignora se `isLocked`; compara com `LEVELS[currentLevelIdx].ans`.
  - **Acerto:** `isLocked = true`, som próprio (`playSfx(880)`) e `HY.playWin(); HY.score.correct();`, escreve o símbolo no slot (`.filled`, animação `pop`). Se foi o 5º (`challengeInTrack === 4`): `HY.stars.trackComplete`, `stars[trilha]=1`, `unlocked = max(...)`, `saveProgress()`, `updateStats()` e, após 800 ms, `HY.elapsed.stopTrail()` + modal. Senão, após 800 ms, `HY.transition.next(nextChallenge)`.
  - **Erro:** `playSfx(150,'sawtooth')`, `HY.playLose(); HY.score.wrong();` e a borda do slot fica vermelha por 400 ms. O botão errado **não é desabilitado**; a criança pode tentar quantas vezes quiser e cada tentativa desconta 50 pontos (até 0).
- **Sem tempo limite.** O número de erros alimenta as estrelas via `stars.js`.
- **Repetição:** os 5 itens por trilha são fixos e na mesma ordem; só o visual (monstro e cor) muda. Repetir a trilha repete exatamente as mesmas perguntas, o que favorece memorização da resposta.

## Conteúdo e dados

- `LEVELS`: 60 itens (12 × 5) literais: `>` 23, `<` 20, `=` 17.
- `MONSTERS`: 3 funções que devolvem SVG com `fill` da cor (círculo, quadrado, triângulo com olhos).
- Cores: `['#a855f7','#f97316','#22c55e','#db2777','#3b82f6']` (duplicadas em `startLevel` e `nextChallenge`).
- Persistência extra: chave `localStorage` `monstros_comparacao_v1` com `{unlocked, stars}` (`main.js:75-86`).

## Integração com os utilitários HY

| Item | Estado |
| --- | --- |
| `HY.stars.init` | `main.js:1` (`'duelo-monstros'`). |
| `renderGrid` | Usado com emoji 👾 e rótulo "Duelo N". |
| `HY.score.reset` / `startChallenge` | `startLevel` (`:116-117`) e `nextChallenge` (`:176`). |
| `correct` / `wrong` / `playWin` / `playLose` | Em `checkChoice`. |
| `HY.elapsed.stopTrail` | No 5º acerto (`:154`). |
| `HY.transition.next` | `:159`; o destravamento `isLocked = false` fica dentro de `nextChallenge` (correto). |
| `.hy-back-btn` | Botão da tela de jogo (`index.html:283`). |
| `.hy-back-link` | Capa e seleção de trilha. Na seleção, é aplicado a um `<button>` com a classe `stat-badge`. |
| `.hy-back-spacer` | Existe na seleção de trilha (`:273`). |
| `.hy-instruction` | Em "Qual é o símbolo certo?" (`:287`). |
| `visual-assets` | Presente; sem atributos `data-hy-*`. |

Desvios: (a) não carrega `game-viewport.css`; (b) cria um `AudioContext` próprio no carregamento (`main.js:43`) além de `HY.playWin/playLose`, com osciladores locais; (c) `unlocked` do `localStorage` não controla a grade (que usa `HY.stars` em `sessionStorage`), então há duas persistências diferentes; (d) as estrelas locais (`stars[]`, `⭐ n/12`) são sempre `1` por trilha concluída, enquanto as estrelas de `HY.stars` vão de 1 a 3 por desempenho.

## Visual

- **Tema:** caverna escura, `--bg-cave: #1e1b4b` com gradiente radial `#312e81`, 15 estalactites triangulares geradas por JS em posição aleatória (`createScenery`, `main.js:64-73`).
- **Paleta:** roxo `#a855f7`, verde `#22c55e`, laranja `#f97316`, ouro `#fbbf24`, perigo `#ef4444`; variáveis próprias (`--monster-*`), não `--hy-*`.
- **Fonte:** Baloo 2 (600/800) do Google Fonts; o CLAUDE.md pede Luckiest Guy/Nunito.
- **Imagens:** monstros SVG inline (`.monster-svg`), emoji 👾 na capa e na grade, símbolos de texto `> < =`.
- **Animações:** `pop` no slot preenchido, `transition` nos cartões, `:active` nos botões; a transição entre desafios vem do `HY.transition`.

## Stack observada

- Estado em variáveis globais (`unlocked`, `stars`, `currentLevelIdx`, `isLocked`, `currentTrack`, `challengeInTrack`; `main.js:36-41`). `window.onload = init` (`:192`).
- DOM por `innerHTML` (monstros) e `textContent`; handlers inline no HTML.
- Layout de página inteira com `height:100vh` e `overflow:hidden` no `body`, `max-width:900px`.
- Diferenças: persistência dupla (`localStorage` próprio), SFX por Web Audio dentro do jogo, tabela de itens fixos em vez de geração aleatória, sem Tailwind.

## Componentes candidatos a reutilização

- **Cartão de comparação com slot** (`.monster-card` + `.symbol-slot` + `.options-row`): `HY.compare.mount(el, {left, right, symbols, onChoose})`; serve a Mercado Alien e Mercado Maior ou Menor.
- **Gerador de monstro SVG** (`MONSTERS` + paleta): `HY.monsters.render(kind, color)`; hoje só este jogo o possui, mas o cenário e as peças podem ser compartilhados com Defesa do Castelo/Mercado Alien.
- **Cenário de estalactites** (`createScenery`): `HY.scenery.cave(container, {count})`.
- **Beep de acerto/erro por oscilador** (`playSfx`): já existe em `HY.playWin/playLose`; sugerir remover e usar só o utilitário (ou registrar `HY.sfx.tone`).
- **Grade de trilhas** com `renderGrid` já é componente; o que falta é um trecho comum para o cabeçalho de seleção (voltar + espaçador + selo de estrelas).

## Divergências com a documentação existente

Fontes: `docs/jogos-mecanicas.md` (seção 7), `docs/jogos-pedagogia.md` (seção 7), `docs/jogos/07-duelo-dos-monstros.md`.

1. A documentação afirma que o jogo mantém `localStorage` próprio **e** estrelas de sessão (confirmado), mas não deixa claro que o `localStorage` só alimenta o contador "⭐ n/12" e **não bloqueia nem libera trilhas**; o bloqueio vem apenas de `HY.stars` (sessão).
2. A telemetria cita "alternativas" (valores e ordem) e "diferença numérica entre a resposta escolhida e a correta". No código há sempre os mesmos 3 símbolos em ordem fixa (`<`, `=`, `>`) e nenhum cálculo de diferença; isso já consta como pendência na ficha, mas vale registrar que não há dado de alternativas variável.
3. A pedagogia diz que "faixas se sobrepõem": confirmado, e há três pares repetidos literalmente entre trilhas (13>9, 25<30, 50=50), não citados.
4. A ficha fala em "12 trilhas × 5 comparações fixas" (confirmado). O catálogo descreve o jogo como cálculo de resultado; o código é só comparação, como a própria ficha já aponta.
5. "Entrada sugerida 1º–3º ano": a calibragem formal por ano (1–4/5–8/9–12) não foi aplicada; trilha 4 (1º ano) já chega a 16 e trilha 8 (2º ano) a 50.

## Riscos e dívidas técnicas

- **Respostas memorizáveis:** itens fixos e ordenados. Repetir a trilha faz a criança lembrar a sequência de símbolos em vez de comparar.
- **Tentativas ilimitadas:** erro não desabilita o botão; "tentativa e erro" sobre três opções é possível, limitada só pela pontuação.
- **Timers órfãos:** o clique em Voltar durante os 800 ms depois do acerto não cancela o `setTimeout`; ao disparar, pode abrir o modal de resultado sobre a tela de trilhas ou chamar `nextChallenge` com a tela oculta (`HY.transition.next` sem tela de jogo chama `fn` direto), deixando `isLocked=false` e contador avançado até `startLevel` reiniciar.
- **Último item não destrava:** após o 5º acerto `isLocked` permanece `true` até `startLevel`; correto, mas depende de o modal ser sempre o único caminho.
- **`AudioContext` no carregamento:** navegadores móveis o criam suspenso; o `playSfx` pode ficar mudo até o primeiro gesto (tratado com `try/catch` silencioso).
- **Persistência confusa:** dois mecanismos (local e sessão) e `unlocked` não usado de fato; risco de divergência de estrelas.
- **Sem `game-viewport.css`:** pode ficar fora da padronização de viewport.
- **Texto europeu** ("Acertaste") em um jogo para crianças brasileiras; o CLAUDE.md pede português do Brasil na plataforma.
- **Responsividade:** `.battle-display` com três blocos de 180/100/180 px e `gap:30px` não tem quebra para telas estreitas; o encaixe fica a cargo do zoom automático de `elapsed.js` no desktop (em celular a regra de área segura não se aplica). `body{overflow:hidden}` impede rolagem se o conteúdo passar da altura.
