# Fábrica de Acentos

## Identificação

- **Pasta:** `Fabrica de Acentos/` (sem acento; URL pública, não renomear). Entrada: `index.html`.
- **Stack:** React 18.3.1 + Babel standalone 7.26.10 com `main.js` externo. **Grupo de risco.** Tailwind via CDN. **Não usa** `utils/challenges/` (apesar de ser do mesmo grupo): toda a interface é do próprio `main.js`.
- **Arquivos e linhas:** `index.html` (38), `main.js` (393). Dados: `utils/words.js` (campo `faseAcento`) e `utils/acentos.js` (121 linhas).
- **Scripts carregados, em ordem (`index.html`):** `../styles/game-viewport.css` (`:6`) → Tailwind CDN (`:10`) → React e ReactDOM 18.3.1 de `../vendor/` (`:13-14`) → `../utils/words.js` (`:18`, **antes** de `audio.js`, ao contrário dos outros jogos) → `audio.js` → `score.js` → `elapsed.js` → `progress.js` → `stars.js` → `acentos.js` (`:19-24`) → `../vendor/babel@7.26.10.min.js` (`:25`) → `../styles/visual-assets.css` e `visual-manifest.js`/`visual-assets.js` (`defer`, `:30-32`) → `<script type="text/babel" src="main.js">` (`:37`). Não carrega `challenges.js` nem os `Challenge*.js`.
- **Categoria:** Português (acentuação gráfica).
- **Chave de `HY.stars`:** `'fabrica-acentos'` (`main.js:1`).
- **Arte (`visual-manifest.js`, `"Fabrica de Acentos"`):** hero `HY-Fabrica.png`, objetos `factory` e `books`, `coverSymbol` `🎩`.
- `<html lang="pt-PT">` (`index.html:2`) e textos em português europeu ("Palavras que aprendeste", comentários com "ecrã").

## Fluxo de telas

`gameState` (`main.js:23`): `'cover'` → `'phaseSelect'` → `'playing'` → `'phaseComplete'`. (O código chama as trilhas de "fases".)

1. **Capa** (`:171-195`): `hy-back-link` `◀ Voltar` → `../index.html`; símbolos `´ ^ ~` decorativos; botão "JOGAR" → `phaseSelect`.
2. **Mapa do jogo** (`:200-208`): `hy-back-link` `← Voltar` → `cover`; `<div id="hy-track-grid">` preenchido por `useEffect` (`:162-166`) com `HY.stars.renderGrid('hy-track-grid', {onPlay: i => startPhase(i + 1), accentColor:'#6366f1'})`.
3. **Gameplay:** `startPhase(n)` (`:44-56`): define fase, zera `currentWordIndex`, `metrics`, estados de erro/seleção, `setGameState('playing')`, `setStartTime(Date.now())`, `HY.score.reset()` e `HY.score.startChallenge()`. O botão `hy-back-btn` (`:277-284`) → `phaseSelect`. **Não há cabeçalho**: o botão está solto na raiz do gameplay.
4. **Fim de fase / boletim** (`:213-258`): "Fase N Concluída!", lista de palavras com o tempo de cada uma e "Tempo Total"; botão "Próxima Fase ➡️" (se `currentPhase < 12`) → `startPhase(currentPhase+1)` e "Voltar ao Mapa" → `phaseSelect`. Fundo `bg-yellow-100`, diferente do restante.

## Regras e progressão por trilha

Fases são derivadas de `HYWords` por `faseAcento` (`main.js:10-20`): 12 grupos com as palavras na **ordem do banco** (sem sorteio nem embaralhamento). Total: 59 palavras. Nenhuma trilha foi calibrada por ano (1–4 = 1º, 5–8 = 2º, 9–12 = 3º): o jogo tem sua progressão própria, que não segue essa divisão.

| Fase | Ano | Palavras (sinal) | Palavras | Interação |
| --- | --- | --- | --- | --- |
| 1 | 1º | ÁGUA, CAFÉ, LÁPIS, ÓCULOS, BAÚ (agudo) | 5 | Só a letra-alvo é caixa |
| 2 | 1º | ÔNIBUS, BEBÊ, ROBÔ, TÊNIS, LÂMPADA (circunflexo) | 5 | Idem |
| 3 | 1º | LEÃO, CORAÇÃO, MÃO, AVIÃO, MAÇÃ (til) | 5 | Idem |
| 4 | 1º | PÉ (´), AVÔ (^), MÃE (~), ÁRVORE (´), TRÊS (^) | 5 | Mistura; idem |
| 5 | 2º | PÁSSARO (´), PÊSSEGO (^), CAMINHÃO (~), RELÓGIO (´), ÍNDIO (´) | 5 | Mistura; idem |
| 6 | 2º | XÍCARA, MÁGICA, BÚSSOLA (´), VULCÃO (~), PÊNALTI (^) | 5 | **Todas as letras viram caixa; é preciso escolher a letra** |
| 7 | 2º | MATEMÁTICA, ECOLÓGICO, FÁBRICA (´), DINÂMICO (^), TUBARÃO (~) | 5 | Idem |
| 8 | 2º | MÉDICO, PÚBLICO, MÚSICA, FÍSICO (´) | **4** | Idem |
| 9 | 3º | ÂNCORA, TÔNICO, ÊXITO, ÂNGULO, CÔNCAVO (^) | 5 | Idem |
| 10 | 3º | CIDADÃO, ESTAÇÃO, FUNÇÃO, NAÇÃO, PORÇÃO (~) | 5 | Idem |
| 11 | 3º | ESPÍRITO, POLÍTICO, HISTÓRICO, TÉCNICO (´), CÂMERA (^) | 5 | Idem |
| 12 | 3º | CIENTÍFICO, FANTÁSTICO, ESPECÍFICO, GEOGRÁFICO (´), ECONÔMICO (^) | 5 | Idem |

Sempre 3 botões de sinal (agudo, circunflexo, til). A regra "fase ≥ 6" é uma comparação numérica fixa (`currentPhase >= 6`, `main.js:72,78,157,270,304`), aplicada às fases 6 a 12. Não há tempo limite. Um desafio = 1 palavra; cada fase tem 5 (4 na fase 8).

## Mecânica do desafio

- **Cálculo do gabarito** (`checkAnswer`, `main.js:59-128`): para a palavra atual, `targetIndex` é a posição da **primeira** letra presente em `ACCENT_MAP` (as 10 vogais acentuadas Á É Í Ó Ú Â Ê Ô Ã Õ; `Ç` e `Ü` não constam), e `expectedAccent` é o sinal dessa letra (`´`, `^` ou `~`). Todas as 59 palavras têm exatamente uma letra acentuada do mapa; se alguma não tivesse, `ACCENT_MAP[undefined]` lançaria erro.
- **Exibição** (`:263-353`): emoji da palavra (6rem), instrução, as letras em caixas e a fileira dos 3 botões de sinal. A letra-alvo aparece **sem acento** (`targetData.base`, `:338`); nas fases 1-5 só ela é uma caixa de soltar (as outras letras são cartões estáticos); nas fases 6-12 **todas** as letras são caixas de soltar clicáveis.
- **Resposta:**
  - *Arrastar* o botão de sinal (`draggable`, `handleDragStart`) até uma caixa (`onDrop` → `handleDropLetter(e, index)` → `checkAnswer(símbolo, index)`). É HTML5 drag-and-drop; **não há Pointer Events** como em `HYChallenges`, então não funciona por toque.
  - *Tocar/clicar* no botão de sinal (`onClick={() => checkAnswer(opt.symbol)}`, "fallback para toque"). Nas fases 1-5 `finalDropIndex = targetIndex` (a posição é dada); nas fases 6-12 é preciso ter clicado antes numa caixa (`handleLetterClick`, `selectedLetterIndex`, mostra 👆); sem seleção, abre `alert("Toque numa caixinha amarela primeiro para escolher a letra!")`.
- **Verificação em dois passos:**
  1. Posição: se `finalDropIndex !== targetIndex`, apenas treme a caixa (`shakeIndex`, 300 ms) e **retorna**: sem `HY.score.wrong()`, sem registrar erro, o sinal não é bloqueado.
  2. Sinal: se `accentSymbol === expectedAccent` → `HY.playWin(); HY.score.correct();`, `isSuccess=true`, registra `{word, time}` em `metrics` (segundos desde `startTime`), o sinal verde aparece na caixa e a letra vira verde com o caractere acentuado; após 1500 ms `HY.transition.next(...)` troca para a próxima palavra (zera estados, `HY.score.startChallenge()`, `setStartTime`) ou, ao fim, `HY.stars.trackComplete(currentPhase - 1)`, `setUnlockedPhases`, `HY.elapsed.stopTrail()` e `phaseComplete`. Se errar: `HY.playLose(); HY.score.wrong();`, acrescenta o sinal em `wrongAnswers` (botão vermelho e desabilitado) e treme a caixa-alvo (`shakeIndex = targetIndex`); como esse ramo só é alcançado quando a posição já estava certa, o tremor não revela nada novo.
- **Repetição:** não há; as palavras de cada fase são fixas e na mesma ordem. Com 3 sinais, no máximo 2 erros por palavra.

## Conteúdo e dados

- `utils/words.js`: 59 registros com `faseAcento` de 1 a 12 (entre 226), com `palavra`, `emoji`, e os metadados `acento` (`{tipo, posicao, letra}`), usados só pelo documento, não pelo jogo. O `main.js` lê apenas `palavra` e `emoji`.
- `utils/acentos.js`: `HYAcentos.accentMap` (10 letras → `{base, accent}`), `accentOptions` (3 sinais com `symbol`, `name` e classe de cor `bg-blue-400`/`bg-purple-400`/`bg-pink-400`) e `phases` (marcado "DEPRECATED"; cópia antiga, não lida pelo jogo). A fase 8 do legado tem uma palavra a mais (HÉROE) que não foi migrada.
- Os metadados `acento` têm inconsistências (ex.: `TRÊS` aparece com `tipo: "agudo"`, `letra: "Ê"`, `posicao: 0`, o que não confere); o jogo não os usa e calcula pela própria palavra.
- Emojis de palavras abstratas (3️⃣ para TRÊS, 🎯 para ESPECÍFICO, 🌟 para FANTÁSTICO) servem de pista fraca.

## Integração com os utilitários HY

| Item | Estado |
| --- | --- |
| `HY.stars.init` | `main.js:1`. |
| `renderGrid` | Via `useEffect`, com `onPlay: i => startPhase(i + 1)`; `trackComplete(currentPhase - 1)`. |
| `HY.score.reset` | Em `startPhase` (`:54`). |
| `HY.score.startChallenge` | Em `startPhase` (`:55`) e dentro do `HY.transition.next` (`:106`). |
| `correct` / `wrong` / `playWin` / `playLose` | Acerto e erro de sinal; **erro de posição não penaliza**. |
| `HY.elapsed.stopTrail` | Fim da fase. |
| `HY.transition.next` | Envolve a troca de palavra; reset de estado dentro de `fn`. |
| `.hy-back-btn` | Botão solto na raiz do gameplay (`:277`). Como a raiz usa `justify-center`, não há linha com `justify-between`, então não precisa de `.hy-back-spacer`. |
| `.hy-back-link` | Capa e mapa. |
| `.hy-instruction` | **Aplicado** (`:294`, junto com `uppercase`). É o único dos três jogos React desta leva que cumpre a regra. |
| `visual-assets` | Carregado; sem `data-hy-*`. O emoji da palavra pode ser trocado por PNG do mapa de palavras. |

Desvios do padrão: `words.js` carregado antes de `audio.js`; `html lang="pt-PT"`; `alert()` nativo; cabeçalho de gameplay inexistente (o contador de acertos `x{stars}` das outras React não existe aqui); estados de métrica locais (`metrics`, `startTime`) duplicam o tempo que o `HY.elapsed` já mede.

## Visual

- **Tema:** "fábrica de acentos" violeta. Capa `bg-violet-600` com cartão branco `border-violet-300`; gameplay `bg-violet-100`; boletim `bg-yellow-100` com borda `yellow-300`.
- **Paleta:** violeta/índigo (`violet-*`, `indigo-*`), amarelo para botões (`yellow-400`), botões de sinal azul, roxo e rosa (`bg-blue-400`, `bg-purple-400`, `bg-pink-400` com bordas `-600`), verde no acerto, vermelho claro nos erros. Não usa `--hy-*`.
- **Fonte:** `font-sans` do Tailwind e `Nunito` do `game-viewport.css` (o título "Mapa do Jogo" usa `.font-game`).
- **Imagens:** só emoji: `🎩` na capa, o emoji da palavra no gameplay, `🏆` no boletim; símbolos de texto `´ ^ ~` como botões e decoração; `📥`/`👆` nas caixas.
- **Animações:** `animate-bounce` (Tailwind) no sinal verde e no emoji de sucesso (`scale-125`), `shake-anim` (de `game-viewport.css`) nas caixas, transições Tailwind nos botões.

## Stack observada

- React com `useState`/`useEffect`/`useLayoutEffect`; estados: `gameState`, `unlockedPhases`, `currentPhase`, `currentWordIndex`, `wrongAnswers`, `isSuccess`, `dragOverIndex`, `selectedLetterIndex`, `shakeIndex`, `startTime`, `metrics`.
- Mecânica própria de arrastar: HTML5 DnD por letra (`onDragOver/Leave/Drop`), sem biblioteca; é o único jogo desta leva que não usa `HYChallenges` nem `usePointerDrag`.
- Estilo Tailwind inline; sem `<style>` nem arquivo CSS da pasta. A interface do gameplay é calculada no próprio `return` (variáveis `phaseWords`, `currentItem`, `wordArray` derivadas a cada render).
- Retorno antecipado por tela (`if (gameState === ...)`), e o gameplay no final. Os hooks são todos declarados antes do primeiro `return` condicional, respeitando as regras do React.

## Componentes candidatos a reutilização

- **Caixa de soltar por letra** (`:306-341`): `HY.ui.LetterSlot` com `{char, expected, selected, onDropSymbol, onSelect}`; útil a Vogais, Sílabas, Digitado e Maiúsculo vs Minúsculo.
- **Arrastar por Pointer Events** (`usePointerDrag` de `ChallengeMatch.js`): trocar o DnD HTML5 por esse hook resolveria o toque; sugerir movê-lo para `utils/pointer-drag.js`.
- **Boletim de fim de fase** (`:213-258`): `HY.ui.TrackReport({items:[{label,time}], total, onNext, onMap})`; reaproveitável como modal de resultado.
- **Mapa de trilhas** (`renderGrid` já compartilhado) e a capa/rodapé de botões.
- **Dados de acento** (`ACCENT_MAP`/`ACCENT_OPTIONS`): `HY.acentos.lookup(palavra)` retornando `{index, base, accent}` para uso por outros jogos de ortografia.

## Divergências com a documentação existente

Fontes: `docs/jogos-mecanicas.md` (seção 10), `docs/jogos-pedagogia.md` (seção 10), `docs/jogos/10-fabrica-de-acentos.md`.

1. **"Nas trilhas 1–5 a posição-alvo é apoiada visualmente; a partir da 6 é preciso escolher letra e sinal":** confirmado, com a nuance de que a posição errada nunca é penalizada nem registrada (apenas treme a caixa tocada).
2. **"Entrada sugerida 3º–5º ano":** o jogo foi escrito sem calibragem por ano; conteúdo das fases 1-5 (ÁGUA, CAFÉ, PÉ) é do 1º/2º ano, enquanto 9-12 chega a CIENTÍFICO e GEOGRÁFICO.
3. **"59 palavras (trilha 8 com quatro)":** confirmado por contagem (5 × 11 + 4). Também confirmado que `HYAcentos.phases` é legado e não é lido; a fase 8 legada tem 5 palavras (HÉROE), a ativa tem 4.
4. **Metadados `acento`:** a ficha diz que TRÊS está como agudo; o registro de fato traz `tipo: "agudo"` com `letra: "Ê"`, `posicao: 0` (os dois campos contradizem a palavra). Os metadados `faseAcento` estão corretos para o jogo.
5. **Telemetria:** a ficha pede apenas "sinal selecionado". O código também mede tempo por palavra (`metrics`), mostrado no boletim, e distingue erro de posição (sem penalidade) de erro de sinal (penalidade) – informação ausente da telemetria documentada.

## Riscos e dívidas técnicas

- **Sem toque para arrastar:** o DnD HTML5 não funciona em telas de toque; o fallback é tocar no sinal. Nas fases 6-12 exige tocar na caixa primeiro; sem tutorial além do `alert` quando se esquece.
- **Erro de posição sem penalidade e sem limite:** nas fases 6-12 a criança pode tentar caixas ao acaso indefinidamente sem perder pontos nem registrar o erro (tentativa e erro até achar a letra).
- **`selectedLetterIndex` não é limpo** após um erro de posição (só em acerto), mantendo a caixa errada marcada.
- **Valores calculados sem proteção:** `targetIndex` pode ser `-1` e `ACCENT_MAP[wordArray[-1]]` lança erro se um novo item entrar no banco sem vogal acentuada do mapa (Ç, Ü ou acentos como à ficam fora).
- **Ordem fixa:** as 5 palavras de cada fase vêm na ordem de `words.js` (sempre iguais) e a resposta fica memorizável; não há embaralhamento. Em `words.js` a ordem das palavras em `faseAcento` define a sequência.
- **Voltar durante os 1,5 s de acerto:** o `setTimeout` não é cancelado; ao disparar após `setGameState('phaseSelect')`, pode levar ao boletim ou avançar a palavra com a tela fora do gameplay.
- **`unlockedPhases` redundante** (só compara com `currentPhase`; o bloqueio real da grade vem de `HY.stars`); `alert()` nativos; textos em pt-PT (`lang="pt-PT"`, "aprendeste", "Toque numa caixinha") num produto para crianças do Brasil.
- **Tempo por palavra inclui erros e leitura:** `metrics.time` (no boletim) acumula as tentativas, pois `startTime` só é reiniciado a cada palavra.
- **Responsividade:** os botões de sinal têm 112-144 px e o gap `gap-12`; palavras longas (10 letras) em `w-14`/`w-20` por letra podem quebrar linha (`flex-wrap`) em telas estreitas, mudando a leitura da palavra.
- **Frágil por Babel em runtime:** `main.js` único e o grupo de risco; `words.js` precisa estar carregado antes do Babel para `PHASES` não ficar vazio.
