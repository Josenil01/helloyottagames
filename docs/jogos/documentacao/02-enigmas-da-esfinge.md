# Enigmas da Esfinge

## Identificação

- **Pasta:** `Canhões de ouro/` (nome antigo do jogo de canhões; URL pública, não renomear). Entrada: `index.html` (75 linhas).
- **Arquivos:** `index.html` (75), `sphinx.js` (134, componente ativo `SphinxApp`), `riddles.js` (87, banco `SPHINX_TRACKS`), `sphinx.css` (58), `main.js` (414, **legado matemático** de canhões + montagem final).
- **Stack:** React 18.3.1 + Babel standalone 7.26.10, **grupo de risco**. Entrada `<script type="text/babel" src="main.js">` (`index.html:73`). Tailwind via CDN (`index.html:8`), **sem uso pelo jogo ativo** (só o legado `main.js` o usa).
- **Categoria:** Português e lógica (enigmas de interpretação de pistas).
- **Chave HY.stars:** `'enigmas-esfinge'` (`main.js:4`).
- **Scripts em ordem** (`index.html`): Tailwind CDN → `styles/game-viewport.css` → fontes Google (Luckiest Guy, Nunito, Fredoka) → `vendor/react`, `vendor/react-dom` → `utils/audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js` → `riddles.js` → `sphinx.css?v=png-assets-1` → `vendor/babel` → `sphinx.js?v=png-assets-1` (**text/babel**, define `window.SphinxApp`) → (defer) `visual-manifest.js`, `visual-assets.js` → `main.js` (babel, fim do `<body>`).
- **O que realmente roda:** `main.js:413-414` faz `ReactDOM.createRoot(...).render(<window.SphinxApp />)`. O `function App()` de `main.js:105` (jogo dos canhões) e as constantes `TRACK_TASKS`, `CRITERIOS`, `_LEVELS_LEGADO` (`main.js:7-103`) **não são montados**. Mas `main.js:4` (`HY.stars.init('enigmas-esfinge')`) **executa**: é a única parte do legado que está viva.

## Fluxo de telas

Estado `screen` (`sphinx.js:2`): `cover` → `map` → `playing` → `complete`.

- **Capa** (`sphinx.js:105-111`): link "Todos os jogos" (`hy-back-link`) vai a `../index.html`; botão "EXPLORAR OS ENIGMAS →" faz `leave('map')`.
- **Mapa de trilhas** (`:112`): botão "← Início" (`hy-back-link`) = `leave('cover')`. `useEffect` (`:42-49`) chama `HY.stars.renderGrid('sphinx-map', { onPlay: startTrack, emoji: () => '𓂀', label: 'Trilha N', accentColor: '#b7791f' })` e dá `tabindex`/`role=button`/Enter/Espaço aos cartões desbloqueados.
- **Gameplay** (`:114-133`): `startTrack(i)` faz `HY.score.reset()`, `prepare(i, 0)` e `setScreen('playing')`. Voltar `.hy-back-btn` ("← Trilhas") = `leave('map')`. Cabeçalho mostra "Trilha N · Enigma k/5".
- **Fim de enigma:** acerto exibe explicação e botão "PRÓXIMO ENIGMA →" (avanço **manual**) que chama `next()` (`:70-74`): `HY.transition.next(() => prepare(track, step+1))`. No 5º, o botão é "CONCLUIR TRILHA" e `leave('complete')`.
- **Resultado** (`:113`): "Sabedoria conquistada!", estrelas `'⭐'.repeat(HY.stars.getStars(track))`, botão "Ver trilhas" (`leave('map')`) e "PRÓXIMA TRILHA →" (`startTrack(track+1)`, oculto na trilha 12).
- `leave(dest)` (`:30-32`) cancela o timer, zera `busy` e `mood`, muda a tela. Um `useLayoutEffect` (`:25-29`) mostra o `#hy-hud` só em `playing` e, ao sair de `playing`, chama `HY.elapsed.stopTrail()` e `HY.progress.hide()`.

## Regras e progressão por trilha

12 trilhas x 5 enigmas **fixos** (60 enigmas em `riddles.js`). Cada enigma é um array `[enunciado, resposta, distrator1, distrator2, explicação]`; 3 alternativas, sempre. Não há sorteio de enigmas: a ordem dentro da trilha é a do arquivo. Sem tempo limite.

| Trilha | Nome (`riddles.js`) | Conteúdo |
| --- | --- | --- |
| 1 | Primeiros passos (l.3) | "O que é, o que é?" de objetos e fenômenos simples |
| 2 | Objetos misteriosos (l.10) | objetos de casa |
| 3 | Vozes da natureza (l.17) | natureza e animais |
| 4 | Pistas da escola (l.24) | material escolar |
| 5 | Segredos do deserto (l.31) | deserto e Egito |
| 6 | Sentidos escondidos (l.38) | sentidos e percepção |
| 7 | Pistas em movimento (l.45) | transportes e ações |
| 8 | Palavras com segredos (l.52) | pistas sobre palavras |
| 9 | O invisível (l.59) | fenômenos invisíveis |
| 10 | Pensar de outro jeito (l.66) | enigmas de duas pistas (ex.: animal que rima com sapato) |
| 11 | Câmara das deduções (l.73) | deduções por eliminação (nenhum "O que é, o que é?"; 0 de 5) |
| 12 | Sabedoria da esfinge (l.80) | abstratos, ordem e sequência |

Os temas variam; o comprimento do enunciado vai de 40 a 123 caracteres, sem escala crescente garantida. **Nenhuma trilha foi calibrada por ano** (1-4 = 1º, 5-8 = 2º, 9-12 = 3º): os nomes das trilhas são temáticos e não correspondem a faixas pedagógicas. Trilhas 1-10 têm 5/5 enigmas "O que é, o que é?"; a trilha 12 tem 3/5.

## Mecânica do desafio

- **Preparação** (`prepare`, `sphinx.js:33-38`): cancela timer, zera `wrong`, `message`, `mood='idle'`; `options = HY.shuffle(riddle.slice(1,4))` (resposta + 2 distratores embaralhados); `HY.score.startChallenge()`.
- **Resposta:** clique em um dos três botões (grid de 3 colunas; 1 coluna em telas <=600 px, `sphinx.css`), com rótulo A/B/C (`String.fromCharCode(65+i)`). Não há arrastar nem teclado numérico. Os botões são nativos (acessíveis por Tab/Enter).
- **Verificação** (`answer`, `:50-69`): `value === riddle[1]` (comparação de string). Travas: `busy.current`, `wrong.includes(value)`, `mood === 'happy'`.
- **Acerto:** `HY.playWin(); HY.score.correct(); setMood('happy')`; mensagem `Isso mesmo! <explicação>`; esfinge usa o PNG feliz; botão correto fica verde; `✦ ✨ ✦` animado. No 5º enigma já chama `HY.stars.trackComplete(track)` e `HY.elapsed.stopTrail()` (antes do botão "Concluir").
- **Erro:** `HY.playLose(); HY.score.wrong()`, opção marcada em `wrong` (fica desabilitada), calcula `--suck-x/--suck-y` entre `.sphinx-person` e a âncora da boca (`.sphinx-mouth-anchor`), `mood='sucking'` (redemoinho, 1,5 s no CSS), mensagem de erro; após 1700 ms (`setTimeout`) troca o "aventureiro" (`characterIndex+1`, 12 PNGs de visitantes em rotação), volta a `idle` e libera nova tentativa. Com `prefers-reduced-motion` a animação é desligada.
- **Anti-repetição:** uma alternativa errada não pode ser reescolhida; clique é ignorado durante a animação e depois do acerto.

## Conteúdo e dados

- `riddles.js`: `window.SPHINX_TRACKS`, 12 objetos `{ name, riddles: [...] }` com 5 enigmas cada (verificado: sem alternativas repetidas dentro de um enigma). Exemplo: `['O que é, o que é? Tem dentes, mas não come; ajuda a arrumar o cabelo.', 'Pente', 'Garfo', 'Escova de dentes', 'Os dentes do pente passam entre os fios de cabelo.']` (`riddles.js:4`).
- Tudo é texto fixo; não usa `utils/words.js`. A explicação (`riddle[4]`) aparece no acerto.
- Os 12 visitantes ficam em `sphinx.js:10-12` (`VISITOR_ART` -> `assets/image/Assets/HY-*.png`: Menina1, Menino, Menina2, Allan, Menina3, Cavalheiro, Cris, Padeiro, Ruby, Medico, Professora, VovoM). Esfinge: `assets/image/Assets/HY-Esfinge.png` com `data-state` idle/happy/sucking (`sphinx.js:80`).

## Integração com os utilitários HY

- **score:** `reset` em `startTrack` (`:40`); `startChallenge` em `prepare` (`:37`); `playWin/correct` (`:54`); `playLose/wrong` (`:58`). Conforme o padrão.
- **elapsed:** `stopTrail` no 5º acerto (`:56`) e ao sair de `playing` (`:28`). HUD `#hy-hud` controlado manualmente (`:26-27`).
- **progress:** `HY.progress.hide()` explícito (`:28`) além do automático.
- **stars:** `init` em `main.js:4`; `renderGrid` (`:44`); `trackComplete` (`:56`); `getStars` na tela final (`:113`). Estrelas calculadas por erros e tempo do wrapper de `HY.score`.
- **transition:** usado em `next()` (`:72`); a tela é remontada com `prepare` dentro de `fn` (correto). `busy.current` só é liberado em `prepare`/`leave`.
- **`.hy-back-btn`** presente (`:115`); **`.hy-back-link`** na capa e no mapa. Sem `.hy-back-spacer`: o CSS usa `justify-content: flex-end` para manter o texto "Trilha N · Enigma k/5" à direita (`sphinx.css`, regra "Botao voltar padrao").
- **`.hy-instruction`:** aplicada à mensagem de status (`sphinx.js:130`: `sphinx-message hy-instruction`), mas o **enunciado do enigma (`<h2 id="sphinx-riddle">`) não leva a classe** (e não deve: é conteúdo do desafio).
- **visual-assets:** carregados (`index.html:66-68`), mas as imagens são inseridas diretamente pelo componente (`<img src="...HY-Esfinge.png">`), não por emoji.

## Visual

- **Tema:** Egito antigo. Fundo `#f4dfad` (areia), papiro `#fff8e7`, destaque turquesa `#17697b`/`#146779`, marrom `#533b29`. Cena do gameplay: céu em gradiente, sol, duas pirâmides em CSS (`clip-path`), aventureiro à esquerda e esfinge à direita (53% da largura).
- **Fontes:** `Fredoka` (títulos `h1`), Nunito (corpo; `body` em `index.html:28` declara Fredoka mas `.sphinx-body` sobrescreve para Nunito).
- **Imagens:** PNGs HY-* (Esfinge, 12 visitantes); fallback SVG `LegacySphinx` (`:84-103`) acionado por `onError` da imagem (`:80`). Cartões de trilha usam o hieróglifo `𓂀`.
- **Animações:** `sphinx-suction` (aventureiro sugado pela boca), `sphinx-wind` (3 linhas), `sphinx-joy` (celebração), `recoil`/`barrel-explode`/`cannon-ball` herdadas do legado em `index.html:34-57` (não usadas).

## Stack observada

- Componente único `SphinxApp` com `useState`/`useRef`/`useEffect`, funções internas de componente (`Sphinx`, `LegacySphinx`, `leave`, `prepare`, `startTrack`, `answer`, `next`).
- CSS próprio em `sphinx.css` (classes `sphinx-*`), diferente dos demais jogos React que usam Tailwind + `hy-*`. Estilo inline apenas para as variáveis `--suck-x/y` via `scene.current.style.setProperty`.
- Usa `HY.shuffle`; `rand.js` é carregado mas só o legado o referencia.
- Diferença: avanço manual após acerto (os outros jogos avançam sozinhos depois de 2,5 s), e o `renderGrid` recebe `emoji`/`label` customizados.

## Componentes candidatos a reutilização

- **Cartela de pergunta + 3 alternativas A/B/C com explicação ao acertar** (`.sphinx-papyrus`, `sphinx.js:126-132`): serve para qualquer jogo de múltipla escolha. Sugestão: `<HYQuiz question options answer explanation onResult>`.
- **Fluxo de rodada com tentativa múltipla + trava `busy`** (`answer`/`prepare`/`next`): mesma estrutura de outros jogos; hook `useTrackRun`.
- **Animação de "sucção" com âncora (`.sphinx-mouth-anchor`) e rotação de visitantes**: componente `<Guardian mood>` e `<VisitorRotation names>`; reaproveitável como tema (esfinge/personagem reagindo).
- **Cartões de trilha com acessibilidade por teclado** (`sphinx.js:45-48`): melhoria que deveria entrar no `HY.stars.renderGrid` para todos os jogos.
- **Tela final com estrelas + "próxima trilha"** (`sphinx.js:113`): `<TrackDone track nextAction>`.

## Divergências com a documentação existente

- **Ficha fala "liberar avanço manual" e "erro desabilita a alternativa"**: confirmado. A ficha cita animação de 1,7 s: confirmado (`setTimeout 1700`), embora o CSS use 1,5 s para a sucção.
- "O código matemático antigo permanece preservado, mas seu componente `App` não é montado": confirmado (`main.js:413-414`), com ressalva: `main.js:4` (`HY.stars.init`) é o único trecho do legado em uso.
- `jogos-pedagogia.md` diz "12 conjuntos temáticos fixos de cinco enigmas": confirmado (12x5).
- Estrelas "usam a chave `enigmas-esfinge` inicializada em `main.js`": confirmado; deveria ficar em `sphinx.js`, que é o código ativo.

## Riscos e dívidas técnicas

- **`Sphinx` definido dentro de `SphinxApp`** (`sphinx.js:75`): vira um novo tipo de componente a cada render, então o `<img>` é remontado a cada mudança de estado e o `useState(failed)` é reiniciado; como o `failed` é reiniciado a cada remontagem, o fallback `LegacySphinx` (`onError`) pode ser perdido e a imagem recarregada. Reduz desempenho e pode piscar a imagem.
- **`main.js` com 414 linhas de legado morto**, tailwind CDN e keyframes de canhão em `index.html:34-57` sem uso; confunde quem edita (regra do CLAUDE.md proíbe apagar, mas vale marcá-lo).
- **Calibragem:** nenhuma; trilhas são temas, a dificuldade é irregular (trilha 11 sem enigmas "O que é"; trilha 12 abstrata). Os distratores de alguns enigmas não são equivalentes (risco de resposta óbvia).
- **Sem repetição/sorteio:** sempre os mesmos 5 enigmas por trilha; ordem fixa, apenas as alternativas são embaralhadas.
- **`PRÓXIMA TRILHA →`** chama `startTrack(track+1)` sem checar desbloqueio (na prática `trackComplete` já libera).
- **`<html lang="pt-PT">`** (`index.html:2`) deveria ser `pt-BR`.
- **Acessibilidade:** `role="status" aria-live` na mensagem e foco por teclado já tratados; a cena usa `role="img"` com rótulo; a mensagem de erro some depois de 1,7 s.
- **Sem `.hy-back-spacer`:** o cabeçalho de gameplay depende de CSS local.
- Alternativas com texto longo ("Escova de dentes", "Livro de histórias") podem quebrar a linha em 3 colunas.
- Dependência externa: Tailwind CDN e Google Fonts.
