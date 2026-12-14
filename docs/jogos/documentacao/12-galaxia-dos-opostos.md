# Galáxia dos Opostos

## Identificação

- **Pasta:** `Galaxia dos Opostos/` (URL pública, não renomear). Entrada: `index.html` (60 linhas).
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, `main.js` externo (390 linhas). **Grupo de risco React+Babel**: não alterar `<script type="text/babel" src="main.js">` (`index.html:58`) nem a ordem dos scripts.
- **Arquivos do jogo:** `index.html`, `main.js`. Não há CSS próprio: estilos em `<style>` inline (`index.html:30-49`) e Tailwind pelo CDN.
- **Scripts carregados, em ordem** (`index.html:5-27`, `55-58`): `../styles/game-viewport.css` → `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `words.js` → `challenges.js` → `../vendor/babel@7.26.10.min.js` → `../utils/challenges/ChallengeMatch.js`, `ChallengeConnect.js`, `ChallengeIntruder.js`, `ChallengeSentence.js` (todos `type="text/babel"`) → `main.js` (`type="text/babel"`, no fim do `<body>`). `../styles/visual-assets.css`, `visual-manifest.js` e `visual-assets.js` (defer) entram no `<head>` (`index.html:50-54`). `shuffle.js`, `rand.js`, `timer.js` não são carregados.
- **Categoria:** Português (antônimos).
- **Chave de `HY.stars`:** `galaxia-opostos` (`main.js:1`).

## Fluxo de telas

Estado `gameState` em `App` (`main.js:90`): `cover` → `trackSelect` → `playing` → `trackComplete` (e um `complete` que nunca é ativado).

1. **Capa** (`main.js:214-242`): título, emojis decorativos flutuantes, botão "Decolar!" faz `setGameState('trackSelect')`. Voltar: `<a href="../index.html" className="hy-back-link ...">` (`:217`).
2. **Seleção de trilha** (`:247-255`): `<div id="hy-track-grid">` preenchido por `HY.stars.renderGrid('hy-track-grid', {onPlay: startTrack, accentColor: '#9333ea'})` num `useEffect` (`:205-209`). Voltar: botão `.hy-back-link` que faz `setGameState('cover')`. Título "Escolha a Galáxia".
3. **Gameplay** (`:317-386`): `startTrack(i)` (`:112`) define `currentTrack`, `currentPhaseIndex = i*5`, zera `stars`, muda para `playing`, `HY.score.reset()` e `resetTurn()`. Cabeçalho com botão `.hy-back-btn` (`:322`, volta a `trackSelect`) e contador "xN ⭐". A tela renderiza o `HYChallenges.*` correspondente a `level.type`.
4. **Fim da trilha** `trackComplete` (`:260-281`): "Galáxia N Completa!", troféu, `⭐ xN` (acertos da trilha, sempre 5) e botão "Próxima Galáxia" que volta à seleção (`setGameState('trackSelect')`), sem avançar automaticamente.
5. `complete` (`:286-312`, "Você é um Mestre!") é código morto: nenhum `setGameState('complete')` existe.

A passagem entre desafios acontece em `handleWin` (`:132-152`): após `setTimeout` de 2,5 s, `HY.transition.next(() => { setCurrentPhaseIndex(p => p+1); resetTurn(); })`. No 5º desafio chama `HY.stars.trackComplete(currentTrack)`, atualiza `unlockedTracks`, `HY.elapsed.stopTrail()` e vai para `trackComplete`.

## Regras e progressão por trilha

`LEVELS = HY.challenges.buildLevels('oposto', HYWords, 12)` (`main.js:6-11`) gera 60 desafios uma vez, na carga da página (não a cada trilha). A trilha `t` usa os índices `t*5 .. t*5+4`. O embaralhamento ocorre na carga: recarregar a página muda tudo; voltar à trilha dentro da mesma sessão repete os mesmos desafios.

Estrutura de cada trilha (`utils/challenges.js:242-325`), igual em todas as 12:

| Desafio | Tipo | O que é |
| --- | --- | --- |
| 1 | `match` | palavra-alvo + 3 opções (1 oposto + 2 distratores) |
| 2 | `match` | idem |
| 3 | `connect` | ligar 3 palavras (ou 2) ao seu oposto |
| 4 | `match` | no lugar do "intruso" (`atributo === 'oposto'`, `:284-285`) |
| 5 | `sentence` (cerca de 66% das trilhas) ou `match` | frase com palavra destacada para trocar |

| Trilha | Ano | O que muda |
| --- | --- | --- |
| 1-12 | 1º-3º | Nada é calibrado por trilha. Cada trilha sorteia 5 palavras consecutivas do pool embaralhado (`idx += 5`); a dificuldade depende só do sorteio. |

**Calibragem por ano:** não existe. O CLAUDE.md lista este jogo como pendente. Os pools não são separados por `dificuldade` (campo existente em `words.js`: das 52 palavras com `oposto`, 34 `facil`, 16 `medio`, 2 `dificil`).

Não há tempo limite, número de opções variável nem faixa numérica.

## Mecânica do desafio

**Geração** (`challenges.js`):
- Pool: `_shuffle(_eligible(banco, 'oposto'))`. São **52 palavras** (de 226) com `oposto`; 12 trilhas x 5 palavras exigem 60, então o pool é reciclado e reembaralhado quando faltam palavras (`:257-260`), ou seja, algumas palavras reaparecem nas últimas trilhas.
- `gerarMatch`: alvo = palavra; resposta = `oposto`; 2 distratores = `oposto` de outras palavras do pool com valor diferente (`_distractors`, `:36-46`). Os distratores são antônimos de outras palavras, não palavras semânticamente próximas, então muitas vezes são aleatórios. Em simulação com 300 gerações, 236 de ~10 800 `match` (cerca de 2%) tiveram o próprio alvo entre as opções (quando o distrator é o oposto de uma palavra cujo oposto é o alvo, p.ex. alvo GRANDE, opção GRANDE).
- `gerarConnect`: escolhe até 3 palavras com valores de `oposto` distintos (`_pickDistinctConnect`, `:327-337`), de todo o pool (independente das cinco palavras da trilha), e embaralha a coluna da direita.
- `gerarSentence`: usa `withFrases` (24 palavras com `frases`), uma por trilha (`fraseIdx`), mas só vale se a `frase.resposta` for exatamente o `oposto` da palavra; apenas 16 das 52 palavras passam (ex.: FELIZ tem frase com resposta CONTENTE, que é sinônimo, e é descartada). Se falhar, cai em `gerarMatch(w5)`.
- Fallbacks: se algum dos 5 desafios for inválido, a trilha vira 3 matches (`:304-309`); o último passo preenche até 60 itens com matches aleatórios.

**Resposta:**
- `match` (`HYChallenges.Match`, `layout="split"`, `tone="dark"`, `touchDrag`): arrastar a opção para a caixa da palavra (HTML5 drag-and-drop e Pointer Events para toque) ou clicar. `checkAnswer(value)` (`main.js:155`) compara com `level.answer`.
- `connect` (`HYChallenges.Connect`, `layout="compact"`, `touchDrag`): tocar numa palavra da esquerda e depois na direita, ou segurar e arrastar uma linha. `handleConnectRight` (`:170`): se não há palavra selecionada, `alert("Escolha primeiro uma palavra da coluna da esquerda!")`. Acerto adiciona à lista `solvedPairs`; ao completar todos, `handleWin()`.
- `sentence` (`HYChallenges.Sentence`, `touchDrag`): arrastar uma das opções amarelas para a lacuna; clicar na lacuna sem item mostra `alert` (`ChallengeSentence.js:25`).
- `intruder` (`HYChallenges.Intruder`): ramo existe em `main.js:360`, mas o gerador de `oposto` nunca produz `type: 'intruder'`; código morto neste jogo.

**Feedback:** acerto = `HY.playWin()`, `HY.score.correct()`, `isSuccess` verdadeiro (cartão verde) e espera de 2,5 s antes de seguir. Erro = `HY.playLose()`, `HY.score.wrong()`, `shakeWrong` por 400 ms e a opção errada vai para `wrongAnswers` (fica marcada e não pode ser clicada de novo). No `connect`, errar apenas faz tremer e solta a seleção; o par errado não é guardado.

**Repetição:** o pool é embaralhado uma vez; palavras repetem só ao reciclar o pool (a partir da 11ª trilha) ou quando coincidem como distratores/pares do `connect`.

## Conteúdo e dados

- Banco global `window.HYWords` (`utils/words.js`, 1 946 linhas, 226 registros). Campos usados: `palavra`, `oposto` (string, nunca array), `emoji`, `frases[{pre, destaque, pos, resposta}]`. 52 registros têm `oposto`; 24 têm `frases`; 16 geram frase válida.
- Exemplos: NOITE -> DIA, GRANDE -> PEQUENO, RÁPIDO -> LENTO, GORDO -> MAGRO, DORMIR -> ACORDAR.
- Instruções fixas por tipo (`challenges.js:61-66`): "Encontre a palavra com sentido OPOSTO!", "Ligue cada palavra ao seu oposto!", "Substitua pela palavra de sentido OPOSTO!".
- `_oldLevels` (`main.js:13-87`, ~75 linhas) guarda os desafios manuais antigos (comentário "não utilizados na execução").

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | Em `startTrack` (`main.js:117`). OK. |
| `HY.score.startChallenge()` | No fim de `resetTurn` (`:128`). OK. |
| `HY.playWin(); HY.score.correct()` | Em `handleWin` antes de `setIsSuccess(true)` (`:133-135`). OK. |
| `HY.playLose(); HY.score.wrong()` | Em `checkAnswer` e `handleConnectRight` (`:161-162`, `185-186`). OK. |
| `elapsed.js` | Carregado; `HY.elapsed.stopTrail()` ao fim da trilha (`:148`). Há um `useLayoutEffect` que força `#hy-hud.style.display` para `flex` durante `playing` e `none` nas demais telas (`:91-94`), redundante com a regra CSS `html.hy-playing`. |
| `progress.js` | Carregado; barra de etapas automática (wrap de `HY.score`). |
| `stars.js` | `init`, `renderGrid`, `trackComplete`. O valor de estrelas retornado é ignorado; a tela de fim mostra `stars`, contador de acertos (sempre 5), e não as estrelas calculadas por `HY.stars`. |
| `HY.transition` | Usado em `handleWin` entre desafios. Não é usado ao entrar numa trilha. |
| `.hy-back-btn` | Sim (`:322`), `aria-label="Voltar"`. **Sem `.hy-back-spacer`**: o cabeçalho é `flex justify-end` e contém o botão (fixo) e o contador "xN ⭐" (`:321-327`). |
| `.hy-back-link` | Capa e seleção. OK. |
| `.hy-instruction` | **Falta.** O enunciado (`main.js:330`) usa `uppercase` do Tailwind em vez da classe `hy-instruction`; funciona visualmente. |
| `visual-assets` (`data-hy-file`/`data-hy-object`) | Scripts carregados, mas `main.js` não usa nenhum atributo; a arte é emoji (🌌, 🚀, 🪐, ⭐, 🏆 e o emoji de cada palavra via `HYChallenges`). Os PNGs HY-Astronauta/HY-Foguete citados na ficha não aparecem no código. |
| `HY.rand` | Não usado; o sorteio é de `challenges.js`. |
| Contador de estrelas duplicado | O cabeçalho exibe `xN ⭐` (acertos na trilha), além do painel ⭐ de pontuação do `elapsed.js`. Dois "⭐" com significados diferentes. |

## Visual

- Tema: espaço. Fundo `.galaxy-bg` gradiente `#1e1b4b` -> `#4c1d95` (`index.html:43-46`); cartões `bg-white/10 backdrop-blur`, bordas violeta/roxas. Botão principal rosa (`bg-pink-500`), troféu e estrelas amarelas.
- Paleta usa tons Tailwind (violet, purple, pink, amber), **não** os tokens `--hy-*`.
- Fontes: `Nunito` no corpo (importada por `game-viewport.css`); títulos usam `font-black` e `font-game` (Luckiest Guy) apenas em "Escolha a Galáxia".
- Imagens: nenhuma; apenas emojis (🌌 capa, ⭐🪐🚀✨ decoração).
- Animações: `starFloat` (`.star-anim`, 4 s), `pop-anim` (troféu), `shake` dos desafios (vem de `game-viewport.css`/`HYChallenges`), transições Tailwind `hover:scale-105`.

## Stack observada

- React 18 com `useState`/`useEffect`/`useLayoutEffect`; estado único em `App` (`gameState`, `currentPhaseIndex`, `stars`, `currentTrack`, `unlockedTracks`, `draggedOption`, `isSuccess`, `shakeWrong`, `wrongAnswers`, `selectedLeft`, `solvedPairs`). Sem arquivos extras de componentes: a UI do desafio vem de `utils/challenges/*.js` (globais `window.HYChallenges.*`).
- **Tailwind via CDN** (`https://cdn.tailwindcss.com`), que contraria a regra "dependências React sempre de /vendor/" apenas por analogia (a regra cita React/Babel; Tailwind CDN é padrão do grupo). Exige internet.
- Os 4 componentes compartilhados são carregados como `type="text/babel"` externos (XHR de Babel), mais um ponto de falha.
- `alert()` nativo para dicas (Connect e Sentence).
- Difere de outros jogos por consumir 100% dos desafios de um gerador (`HY.challenges.buildLevels`) e por não ter dados próprios.

## Componentes candidatos a reutilização

1. **Fluxo `cover/trackSelect/playing/trackComplete` com `HY.stars.renderGrid`** (`main.js:90-309`): repetido nos jogos React. Sugestão: `HYGame.Shell({coverTitle, onTrackStart, renderChallenge})` em `utils/`.
2. **Cabeçalho do gameplay** (`:321-327`): botão voltar + contador. Sugestão: componente `<GameHeader onBack stars />` com o spacer já embutido.
3. **`handleWin` com timeout + `HY.transition.next` + `trackComplete`** (`:132-152`): lógica de fim de desafio/trilha igual em Sinônimos, Rimas, Coletivos. Sugestão: hook `useTrackFlow({levels, onTrackComplete})` que devolve `handleWin`, `resetTurn`, `phaseInTrack`.
4. **Tela de fim de trilha** (`:260-281`): modal reutilizável `<TrackComplete stars onNext/>` usando as estrelas de `HY.stars.trackComplete`.
5. **Fundo `galaxy-bg` e estrelas flutuantes**: tema espacial reaproveitável (Galáxia Geométrica tem outro, similar), em `styles/` como `.hy-theme-space`.
6. **Pools de `words.js`:** a seleção por critérios deveria usar `HY.rand.pickByTrack` com critérios por trilha em vez de embaralhar tudo.

## Divergências com a documentação existente

- **"Normalmente dois match, uma associação, um match adicional e uma frase":** confirmado, com a ressalva de que o 5º desafio vira `match` em cerca de um terço das trilhas (apenas 16 palavras têm frase que gera um desafio válido).
- **"Palavras com `oposto` são embaralhadas ... A dificuldade lexical não é ordenada":** confirmado; além disso o pool só tem 52 palavras e é reciclado antes da 12ª trilha (60 palavras necessárias), algo não registrado.
- **Ficha: "Escolhas, associação e frases; substitui o intruso":** confirmado; o componente `Intruder` é carregado mas nunca usado por este gerador.
- **"Estrelas":** a ficha não distingue o `⭐ xN` do cabeçalho/fim (acertos) das estrelas do `HY.stars`; a tela final não mostra as estrelas calculadas.
- **Arte da ficha (HY-Astronauta.png, HY-Foguete.png):** só vêm do manifesto; o código usa emoji.
- **Sobre ano:** o texto pedagógico sugere 2º-4º ano; o CLAUDE.md define 3 anos iniciais (1º-3º). Não há calibragem.

## Riscos e dívidas técnicas

- **Pool curto:** 52 antônimos para 60 slots; a partir da trilha ~11 há palavras repetidas e o distrator pode ser o próprio alvo (cerca de 2% dos `match`), o que dá uma opção igual à palavra apresentada.
- **Gabarito frágil:** distratores são antônimos de outras palavras; se o `oposto` tiver mais de um sentido (ex.: BOM -> MAU vs RUIM) o gabarito único pode estar errado. O banco só guarda um oposto por palavra.
- **Frases:** 24 de 52 têm frase e apenas 16 são válidas; as demais têm `resposta` que é sinônimo e são descartadas silenciosamente. Texto de frases como "Depois da NOITE escura, vem o claro..." mistura a palavra destacada e a resposta.
- **`alert()`** bloqueia a interface (Connect e Sentence); dica deveria ser inline.
- **Gerador roda uma vez na carga:** se `HYWords` ou `HY.challenges` não carregarem, `LEVELS` fica `[]` e `level` é `undefined` no gameplay (tela branca). Sem tratamento de erro.
- **Código morto:** `_oldLevels` (75 linhas), `gameState === 'complete'`, `HYChallenges.Intruder`, `draggedOption` parcialmente usado. Manter por regra, mas documentado.
- **`stars` (acertos) vs estrelas da trilha:** a tela de fim sempre mostra 5, independente de erros; a estrela real fica só no grid.
- **Cabeçalho sem `.hy-back-spacer` e sem `hy-instruction`:** fora do padrão do CLAUDE.md. Faixa superior do `elapsed.js` pode colidir com o `justify-end` do cabeçalho, que usa `p-6`.
- **Dependência de CDN** do Tailwind (offline falha), carregamento XHR de 5 arquivos Babel.
- **Acessibilidade:** arrastar é o gesto principal, mas `match` também aceita clique (`ChallengeMatch.js:142`, `219`); sem rótulos ARIA nos cartões; emoji como única imagem da palavra; `alert` é lido, mas interrompe.
- **Responsividade:** dependem do layout `split`/`compact` dos componentes compartilhados; o `.galaxy-bg` usa `min-h-screen` e pode gerar rolagem junto com a faixa do topo.
