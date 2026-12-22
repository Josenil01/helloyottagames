# Hello Yotta Games — CLAUDE.md

## Graphify — arquitetura do projeto

Consulte `graphify-out/` para orientar a leitura de fluxo e dependências. O relatório atual é de 22/06/2026 e pode estar desatualizado: confirme fatos nas páginas HTML e nos scripts efetivamente carregados, especialmente após mudanças de mecânica. Ver `docs/auditoria-documentacao-2026-10-08.md`.

---

## O que é este repositório

Plataforma de jogos educacionais browser-based para crianças falantes de português (`games.helloyotta.com`). 40 jogos de Português, Matemática e Lógica (12 React+Babel e 28 Vanilla JS), cada um como SPA self-contained em HTML/CSS/JS. Hospedado como site estático no GitHub Pages — sem build step, sem bundler, sem npm.

**Worktree:** use `isolation: "worktree"` no Agent tool para tarefas experimentais ou refatorações de maior risco.

**Múltiplos agentes:** pedidos por jogo são distribuídos a agentes de `.claude/agents/` conforme o tipo: `hy-ajuste` (Haiku, troca simples em jogo Vanilla), `hy-jogabilidade` (Sonnet, regras/progressão/layout e qualquer mudança no grupo de risco React+Babel) e `hy-arte` (Opus, criação de assets). Cada agente recebe a ficha do jogo em `docs/jogos/` (gerada por `node scripts/build-game-briefs.cjs`). Arquivos compartilhados e git ficam com a sessão principal. Fluxo completo em `docs/agentes.md`.

**Regras de trabalho (chefia, 14/12/2026):** nenhum agente gera imagem (nem o Opus); consultar o graphify (`graphify-out/GRAPH_REPORT.md`, `graphify explain`) antes de qualquer busca e rodar `graphify update .` após mudança substancial; paralelizar tarefas independentes; ajustar modelo e esforço por tarefa; componentizar o que se repete; criar skills quando valer a pena. Detalhes em `docs/agentes.md`.

---

## ⚠️ GRUPO DE RISCO — 12 JOGOS REACT+BABEL

Esses jogos usam **React 18 + Babel standalone com `main.js` externo** e **quebram com facilidade**. Leia esta seção antes de tocar em qualquer um deles.

| Jogo                    | Pasta                      |
| ----------------------- | -------------------------- |
| Enigmas da Esfinge      | `Canhões de ouro/`         |
| Caçadores de Coletivos  | `Caçadores de Coletivos/`  |
| Detetives da Ortografia | `Detetives da Ortografia/` |
| Digitado                | `Digitado/`                |
| Escola de Magia VSA     | `Escola de Magia VSA/`     |
| Fábrica de Acentos      | `Fabrica de Acentos/`      |
| Fábrica de Rimas        | `Fábrica de Rimas/`        |
| Galáxia dos Opostos     | `Galaxia dos Opostos/`     |
| Maiúsculo vs Minúsculo  | `Maisculo vs Minusculo/`   |
| Matemática Pirata       | `Matematica Pirata/`       |
| Organiza Tudo           | `Organiza Tudo/`           |
| Sinônimos               | `Sinonimos/`               |

Em alterações massivas em todos os jogos, divida em duas subtarefas: primeiro Vanilla JS (fora do grupo), depois React+Babel (grupo de risco).

### Por que são frágeis

O `index.html` carrega o Babel, que transpila `main.js` em tempo de execução. Três pontos de falha:

1. **Ordem de scripts é rígida:**

   ```html
   <script src="../utils/audio.js"></script>
   <script src="../utils/score.js"></script>
   <script src="../utils/elapsed.js"></script>
   <script src="../utils/progress.js"></script>
   <script src="../utils/stars.js"></script>
   <!-- qualquer util novo vem aqui, ANTES do babel -->
   <script src="../vendor/babel@7.26.10.min.js"></script>
   <script type="text/babel" src="main.js"></script>
   ```

2. **`<script type="text/babel" src="main.js">` nunca deve ser alterado.** Preserve esse ponto de entrada; mudanças na carga e na ordem de dependências exigem verificação no navegador.

3. **Confira todos os scripts ativos.** `main.js` continua sendo o ponto de entrada dos jogos React, mas há componentes compartilhados em `utils/challenges/`. Enigmas da Esfinge define `SphinxApp` em `sphinx.js` e os enigmas em `riddles.js`; `main.js` preserva o legado e monta o novo componente. Leia os arquivos afetados antes de editar.

### Regras de edição

**Utilitário novo:** adicionar `<script src="../utils/X.js">` imediatamente antes do `babel`.

**Editar `main.js`:**
- Leia o arquivo inteiro primeiro.
- Use substituição de string exata (Edit tool). Diferenças de indentação causam falha silenciosa.
- Nunca adicione `window.onload` ou `DOMContentLoaded` — React já gerencia via `ReactDOM.createRoot`.

**Integração com `HY.score`:**
- `HY.score.reset()` em `startGame()`/`startPhase()`/`startLevel()`
- `HY.score.startChallenge()` ao fim de `resetTurn()`/início de cada desafio
- `HY.playWin(); HY.score.correct();` antes de `setIsSuccess(true)`
- `HY.playLose(); HY.score.wrong();` no branch de erro
- Verificar com grep: `HY\.score\.reset`, `HY\.playWin`, `HY\.playLose`, `HY\.score\.startChallenge`

### Verificação mínima após edição

1. Abrir `index.html` no browser (via Live Server).
2. Console sem erros (`is not defined`, `cannot read properties of undefined`).
3. Tela de capa renderiza e consegue interagir no gameplay.

> Tela branca pode indicar falha de carregamento, transpilação ou execução. Verifique a ordem dos scripts, a rede e o console.

> **⚠️ PowerShell:** nunca escreva conteúdo de arquivo com string interpolada (`"..."`) em PowerShell — o `` `n `` vira literal em vez de newline. Use single-quote heredoc (`@'...'@`) ou a ferramenta Write/Edit do Claude. Esse bug já corrompeu 25 arquivos de uma vez.

---

## ⚠️ REGRA ABSOLUTA — NUNCA APAGAR CÓDIGO

**PROIBIDO remover, esvaziar ou substituir o conteúdo de qualquer arquivo.** Isso inclui `index.html`, `main.js`, CSS e qualquer arquivo com código existente.

- Nunca esvazie um arquivo — nem parcialmente
- Refatorações que movem código só podem ser feitas se o arquivo de origem for **atualizado imediatamente** para referenciar o novo arquivo
- Em caso de dúvida, **edite** — nunca apague

**Motivo:** já perdemos trabalho significativo por causa de código apagado sem commit.

---

## Git — sincronização com o GitHub (atualizado em 14/12/2026)

O git é feito **somente pelo agente `hy-git`** (`.claude/agents/hy-git.md`), chamado pela sessão coordenadora:

- **Quando:** só depois do QA do usuário no Live Server. Ao terminar uma tarefa A e antes de começar a tarefa B pedida em seguida, a coordenadora **pergunta** se pode atualizar o repositório. Nunca sincronizar sem essa confirmação.
- **Onde:** direto na `main` (GitHub Pages em produção).
- **Como:** um commit por tarefa, com `git add` arquivo a arquivo, nunca `-A`, `.` ou `--force`. Arquivos que nunca sobem: `.claude/skills/`, `.claude/worktrees/`, `.agents/`, `__pycache__`, `assets/image/Assets/_*`, `graphify-out/cache/`, segredos.
- **Rollback:** por `git revert` (commit novo; o histórico nunca é apagado). A coordenadora volta automaticamente quando uma tarefa quebrou algo, em vez de recriar à mão o que já existia, e também quando o usuário pede.

---

## Calibragem pedagógica — trilhas por ano

Definição da equipe pedagógica, válida para **todos os jogos** (12 trilhas, Ensino Fundamental — anos iniciais):

| Trilhas | Ano |
| ------- | --- |
| 1–4     | 1º ano |
| 5–8     | 2º ano |
| 9–12    | 3º ano |

Ao ajustar dificuldade, calibre cada trilha para o ano correspondente e mantenha a progressão crescente dentro de cada ano. Os parâmetros por jogo ficam no próprio jogo e são registrados em `docs/jogos-mecanicas.md` e `docs/jogos-pedagogia.md`.

Situação da calibragem: **Complete a Cobra** e **Complete a Sequência** — 1º ano calibrado (trilhas 1–4); 2º e 3º anos pendentes. Demais jogos — pendentes.

---

## Escopo de trabalho

Trabalhe **apenas dentro deste repositório**. Novas funcionalidades se limitam a gameplay individual ou multiplayer local dentro dos próprios jogos. Não toque em autenticação, progresso de alunos, analytics ou qualquer serviço externo do ecossistema helloyotta.com.

---

## Fronteiras do ecossistema — NÃO ALTERAR

### 1. URLs dos jogos

Não renomeie pastas de jogos já existentes, não mova arquivos. Cada jogo é acessível por path direto:
```
/Digitado/index.html
/Matematica Pirata/index.html
/syllables/index.html
```
> **Exceção:** `vowel` usa `vowel.html` como entry point, não `index.html`.

**Nomes de pasta sem acentos/cedilha:** ao criar um jogo novo, o nome da pasta não deve ter acentos nem cedilha (ex: `Sudoku Magico`, não `Sudoku Mágico`). Espaços continuam permitidos e comuns no projeto. O `<title>`/`<h1>` dentro do jogo pode (e deve) manter a acentuação normal em português — a restrição é só no nome da pasta/URL.

Pastas de jogos já existentes com acento **não devem ser renomeadas** só por causa dessa regra — URLs já em produção são um contrato público (ver seção 2). Renomear uma pasta existente exige confirmação explícita do usuário, porque quebra links já publicados.

### 2. Formato da API JSON

`/api/games.json` e `/api/games-by-category.json` são contratos públicos. Não adicione, remova ou renomeie campos sem validar com o ecossistema:

```json
{
  "slug": "matematica-pirata",
  "title": "Matemática Pirata",
  "description": "...",
  "icon": "🏴‍☠️",
  "href": "/Matematica%20Pirata/index.html",
  "url": "https://games.helloyotta.com/...",
  "categories": ["matematica"]
}
```

### 3. Estrutura HTML dos game-cards

O script `generate-games-api.ps1` parseia `index.html` via regex. **Não altere classes, atributos ou ordem:**

```html
<a href="..." class="game-card [outras-classes]" data-category="categoria1 categoria2">
  <div class="emoji">🏴‍☠️</div>
  <div class="title">Título do Jogo</div>
  <div class="description">Descrição do jogo.</div>
</a>
```

Atributos obrigatórios: `href`, `class` (com `game-card`), `data-category`. Divs nessa ordem: `emoji`, `title`, `description`.

---

## Como gerar a API após mudanças no index.html

```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/generate-games-api.ps1
```

Inclua os JSONs gerados na entrega junto com as mudanças no `index.html`; o usuário faz o controle de versão manualmente.

---

## Utilitários compartilhados (utils/)

Padrão IIFE em `window.HY`. Carregar na ordem (inclua apenas os necessários):

```html
<link rel="stylesheet" href="../styles/game-viewport.css" />
<script src="../utils/audio.js"></script>
<script src="../utils/score.js"></script>
<script src="../utils/elapsed.js"></script>
<script src="../utils/progress.js"></script>
<script src="../utils/stars.js"></script>
<script src="../utils/shuffle.js"></script>
<script src="../utils/timer.js"></script>
<script src="../utils/screen.js"></script>
<script src="../utils/animations.js"></script>
```

> `progress.js` e `stars.js` devem vir **após `elapsed.js`** e **antes do Babel** (React) ou do `main.js` (Vanilla).

### `utils/score.js` — `window.HY.score`

Auto-injeta badge `⭐ N`. Fica oculto até `reset()`.

| Método                      | Efeito                                                                  |
| --------------------------- | ----------------------------------------------------------------------- |
| `HY.score.reset()`          | Zera e exibe badge. Chamar no início de cada nível/jogo.                |
| `HY.score.hide()`           | Esconde o badge.                                                        |
| `HY.score.startChallenge()` | Registra timestamp de início. Chamar antes de cada questão.             |
| `HY.score.correct()`        | +100 + bônus de velocidade (`Math.max(0, Math.round(50 - segs*5))`). Retorna total. |
| `HY.score.wrong()`          | -50 (mínimo 0). Retorna total.                                          |
| `HY.score.get()`            | Retorna total sem alterar.                                              |

- **Vanilla JS:** `reset()` em `startLevel()`, `startChallenge()` ao fim de `loadQuestion()`, `correct()`/`wrong()` nos handlers.
- **React:** `reset()` em `startGame()`/`startPhase()`, `startChallenge()` ao fim de `resetTurn()`.
- **Exceções:** Piratas do Troco não usa `wrong()`; Poções não registra transferências inválidas como erro em `HY.score`; Galáxia Geométrica usa implementação própria de pontuação fixa, sem bônus de velocidade.

### `utils/elapsed.js` — `window.HY.elapsed`

Cronômetro. Deve ser carregado **após `score.js`** — wrapa `HY.score` automaticamente; nenhum código adicional por jogo é necessário.

**Visibilidade do painel ⭐/⏱ e da barra de etapas:** aparecem **somente na tela do desafio** (`html.hy-playing`, marcada enquanto um `.hy-back-btn` do gameplay está visível). Capa, seleção de trilha e telas de resultado nunca os mostram — regra CSS em `elapsed.js` (painel) e `progress.js` (barra). Por isso todo gameplay precisa do seu `.hy-back-btn`.

| Método                      | Efeito                                                       |
| --------------------------- | ------------------------------------------------------------ |
| `HY.elapsed.stopTrail()`    | Para o timer e exibe `⏱ Total: Xs`. Chamar na tela resultado. |
| `HY.elapsed.hide()`         | Esconde o badge.                                             |
| `HY.elapsed.getTotal()`     | Retorna ms da trilha atual ou última.                        |
| `HY.elapsed.formatTime(ms)` | Formata em `Xs` ou `Xm Ys`.                                  |

**Botão voltar padrão do gameplay — `.hy-back-btn`** (estilo injetado por `elapsed.js`, padrão em todos os jogos junto com o painel `#hy-hud`): cápsula branca com borda e seta vermelhas e grossas, fixa no canto superior esquerdo. Cada jogo apenas marca o seu botão de voltar da tela de jogo com `class="hy-back-btn"` (React: `className`) e `aria-label="Voltar"`; a ação (`onclick`/`onClick`) continua a do jogo, e o texto interno fica oculto. Como o botão sai do fluxo, se ele ocupava um lugar numa linha `justify-between`, coloque `<span class="hy-back-spacer" aria-hidden="true"></span>` nesse lugar (ou ajuste o alinhamento) para o restante do cabeçalho não deslizar para baixo do botão. Não usar `.hy-back-btn` em botões de capa ou de seleção de trilha (ela marca a tela de desafio); nessas telas use **`.hy-back-link`**, que tem o mesmo visual e a mesma posição fixa no canto superior esquerdo, sem marcar o gameplay — aplicado na capa e na seleção de trilha/modo de todos os jogos. Botão voltar e painel ⭐/⏱ formam um único componente da faixa do topo, definido só em `elapsed.js` (estilo, posição, tamanho e visibilidade); o jogo apenas marca o botão com a classe. Se o botão ocupava lugar numa linha `justify-between`, deixe um `.hy-back-spacer` logo depois dele. Os dois mostram sempre seta + "Voltar" (o texto interno do botão fica oculto), com 38 px de altura (34 px no celular). O botão e os dois selos do painel (⭐ pontuação e ⏱ tempo) têm 44 px de altura (40 px no celular). No desktop (largura ≥900 px e altura ≥600 px), tudo fica numa linha só: botão voltar no canto esquerdo, ⭐ à esquerda e ⏱ à direita da barra de etapas (a barra encolhe em telas médias para não encostar no botão); nas telas menores, botão e painel ficam na mesma linha, logo abaixo da barra.

**Faixa do topo do gameplay (padrão em todos os jogos, máximo 20% da altura):** barra de etapas (`progress.js`) no alto e, abaixo dela, botão voltar à esquerda e painel ⭐/⏱ ao centro (no desktop, ⭐ e ⏱ ladeiam a barra). A altura da faixa é a variável CSS `--hy-band` (106 px; 76 px no desktop ≥900×600; 94 px com largura ≤420 px; 80 px com altura ≤520 px), definida em `elapsed.js` junto com `--hy-bar-top`, `--hy-bar-h` e `--hy-row-top`. Enquanto um `.hy-back-btn` estiver visível, `elapsed.js` marca `html.hy-playing` e aplica `.hy-play-root` à raiz da tela de jogo (`#screen-game`, `#geo-game` ou o filho direto de `#root` no React), com `padding-top` suficiente para todo o conteúdo começar abaixo da faixa — nenhum código por jogo é necessário. Ancestrais do botão perdem `transform`/`filter`/`backdrop-filter` no gameplay para não prenderem o botão fixo. Não posicione elementos do jogo (absolute/fixed) dentro da faixa.

**Área segura do gameplay (em `elapsed.js`, padrão em todos os jogos, desktop e celular):** todo o conteúdo do desafio fica dentro da área central — abaixo da faixa do topo (`--hy-band`), com margens laterais de 2,5% da largura e margem inferior de 3,5% da altura (cerca de 85% da tela). `elapsed.js` aplica essas margens como padding da raiz do gameplay (`html.hy-fit-area .hy-play-root`, mantendo o padding original do jogo quando for maior) e, se o conteúdo não couber, reduz por inteiro e na mesma proporção os blocos da raiz que não contêm o botão voltar (CSS `zoom`, que refaz o layout; mínimo 40%). A medição considera o que transborda de dentro de cada bloco, a margem inferior e a altura da própria raiz (sem rolagem da página no gameplay); é refeita a cada mudança no DOM e ao redimensionar. Nenhum código por jogo é necessário. Não posicione o conteúdo do desafio com `position: fixed`/`absolute` direto na raiz (esses elementos ficam fora do encaixe).

**Caixa de 95% (regra do usuário, 15/12/2026 — vale para os 40 jogos e TODAS as telas: capa, seleção de trilha/fase, gameplay e resultado; desktop e celular, zoom 100%):** todo o conteúdo da página, com exceção do background (fundos e cenários decorativos), fica dentro de uma caixa centrada de 95% da largura e 95% da altura do viewport; os 5% restantes são bordas livres (2,5% de cada lado, na largura e na altura). Nenhum elemento de jogo (texto, imagem, botão, cartão, painel, botão voltar, ⭐/⏱, barra de etapas) pode entrar nessa margem nem ficar fora da tela. Mecanismo compartilhado em `elapsed.js` (`_boxFit`): fora do gameplay, mede o conteúdo visível da tela atual (capa, `#hy-track-grid`, `#hy-result`) e, se passar da caixa, reduz por inteiro e na mesma proporção os blocos da raiz da tela (CSS `zoom`; o fundo da raiz não encolhe). Botão voltar, painel ⭐/⏱ e barra de etapas ficam a pelo menos 2,5% das bordas (`max(…, 2.5vw/vh)`). Ao criar ou alterar uma tela, não use tamanhos fixos que estourem a caixa em 1366×768 e 390×844 e não dependa de rolagem. Auditoria: roteiro `hy-teste-headless` (capa → trilhas → 1º desafio em 1920×870, 1366×768 e 390×844).

**Transição entre desafios — `HY.transition` (em `elapsed.js`, padrão em todos os jogos):** `HY.transition.next(fn)` esmaece o desafio atual (fade-out, 260 ms), chama `fn()` uma vez para montar o próximo e o faz aparecer (fade-in, 340 ms). Esmaece o conteúdo da raiz do gameplay (`.hy-play-root`), menos o botão voltar e os blocos que o contêm; um jogo pode limitar o efeito marcando elementos com `data-hy-fade`. Chamadas repetidas durante a transição são ignoradas (clique duplo não pula desafio). Se o jogador sair do gameplay durante o fade-out (sem `html.hy-playing`), `fn` não é chamada; `HY.transition.cancel()` também a descarta. Sem tela de jogo visível, chama `fn()` direto. Fallback: todo `HY.score.startChallenge()` a partir do 2º desafio da trilha faz fade-in. Integração: envolver **a chamada que monta o próximo desafio** — Vanilla: `HY.transition.next(loadChallenge)`; React: `HY.transition.next(() => { setCurrentPhaseIndex(prev => prev + 1); resetTurn(); })`. Destravamentos de resposta (`isLocked = false`, `answerLocked.current = false`) ficam **dentro** de `fn`, senão o desafio antigo volta a aceitar cliques durante o fade-out. Organiza Tudo não troca de tela entre itens e não usa a transição.

**Instruções em maiúsculas (padrão em todos os jogos):** a instrução/enunciado do gameplay aparece sempre em letras maiúsculas. `elapsed.js` injeta `.hy-instruction{text-transform:uppercase}`; cada jogo marca o seu elemento de instrução com `class="hy-instruction"` (React: `className`). O texto no código continua em caixa normal. Não aplicar a conteúdo do desafio (palavras, letras, opções, enigmas), só ao comando ao aluno.

### `utils/progress.js` — `window.HY.progress`

Barra de **etapas** da trilha (5 desafios = 5 blocos com divisórias inclinadas, contorno roxo da marca; etapa concluída fica laranja), fixa no topo da faixa do gameplay e visível só durante o gameplay (`html.hy-playing`); some na capa, na seleção de trilha e nas telas sem `.hy-back-btn`. **Não requer código adicional por jogo** — wrapa `HY.score` automaticamente: `reset()` → todas as etapas apagadas, `correct()` → acende a próxima etapa.

| Método                          | Efeito                                          |
| ------------------------------- | ----------------------------------------------- |
| `HY.progress.show(n, total?)`   | Força progresso manual (n/total).               |
| `HY.progress.hide()`            | Esconde a barra.                                |
| `HY.progress.reset()`           | Zera sem chamar `HY.score.reset()`.             |

Carregar **após `elapsed.js`** e antes de `stars.js`.

---

### `utils/stars.js` — `window.HY.stars`

Sistema de estrelas por trilha: 12 trilhas, persistência em `sessionStorage` (limpa ao fechar a aba). Wrapa `HY.score` automaticamente para contar erros e tempo.

**Cálculo:** 3★ = 0 erros E ≤8s/desafio; 2★ = ≤1 erro OU ≤18s/desafio; 1★ = completou.

| Método                               | Efeito                                                                 |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `HY.stars.init(gameKey)`             | Inicializa com chave única do jogo (string). Chamar no início do jogo. |
| `HY.stars.trackComplete(trackIdx)`   | Salva estrelas da trilha. Retorna quantidade (1–3).                    |
| `HY.stars.getStars(trackIdx)`        | Retorna estrelas salvas (0–3).                                         |
| `HY.stars.getUnlocked()`            | Retorna quantidade de trilhas desbloqueadas.                           |
| `HY.stars.renderGrid(id, opts)`      | Renderiza grid 2→3→4 col no elemento `id`. Ver abaixo.                 |

**`renderGrid(containerId, opts)`** — aplica grid CSS diretamente no container (não gera wrapper interno):
```js
HY.stars.renderGrid('hy-track-grid', {
  onPlay: (i) => startTrack(i),      // obrigatório
  emoji: (i) => '🎮',               // opcional, fallback: '🎮'
  label: (i) => 'Trilha ' + (i+1),  // opcional
  accentColor: '#f97316'             // opcional, cor das bordas
});
```

**React — padrão `useEffect`** (evita conflito DOM/virtual DOM):
```jsx
useEffect(() => {
  if (gameState === 'trackSelect' && window.HY && window.HY.stars) {
    HY.stars.renderGrid('hy-track-grid', { onPlay: startTrack, accentColor: '#hex' });
  }
}, [gameState]);

// JSX da tela de seleção:
if (gameState === 'trackSelect') {
  return (
    <div className="min-h-screen bg-... flex flex-col items-center p-6 pt-12">
      <button onClick={() => setGameState('cover')}>◀ Início</button>
      <h2 className="font-game ...">Escolha a Trilha</h2>
      <div id="hy-track-grid" style={{width:'100%', maxWidth:'720px'}}></div>
    </div>
  );
}
```

> **Atenção:** `renderGrid()` aplica `display:grid` diretamente no container. Não envolva o `<div id="hy-track-grid">` em outro elemento com `display:grid` — causa double-grid nesting.

---

### `utils/result.js` — `window.HY.result` (tela de resultado padrão, 14/12/2026)

Tela de fim de trilha igual em todos os jogos: painel branco com borda laranja, título "Trilha concluída!", as 3 estrelas de desempenho (as mesmas do card da trilha), troféu `HY-Trofeu.png`, "Você foi incrível!" e botão verde "Continuar" (sempre numa linha só). Carregar logo após `stars.js`.

```js
HY.stars.trackComplete(trackIdx);           // antes: define as estrelas mostradas
HY.result.show({ onContinue: () => voltarParaTrilhas() });
// opcionais: stars (0–3), title ('Jogo concluído!' na última trilha), message, button
HY.result.hide();                            // chamar ao trocar de tela
```

**O "Continuar" sempre leva à tela de seleção de trilhas/fases** (decisão do usuário, 14/12/2026), nunca direto à próxima trilha. Substitui os modais de vitória próprios dos jogos (mantidos no HTML como fallback, sem uso). Em React, chame `HY.result.show` no lugar de `setGameState('victory')`/modal e faça `onContinue` chamar o `setState` que o botão antigo chamava.

**Regra de texto:** uma palavra **nunca** é dividida entre linhas. `styles/game-viewport.css` usa `overflow-wrap:normal; word-break:normal`; não use `break-all`, `overflow-wrap:anywhere` nem `hyphens:auto`. Se não couber, reduza a fonte (`clamp`) ou use `white-space:nowrap`.

**Sem tela de modo:** a tela "Como vamos jogar?" (Infantil × Escola) foi desativada nos jogos que a tinham; a capa leva direto às trilhas no modo Escola (como em Aprendendo a Digitar). O HTML da tela fica no arquivo, sem acesso.

### `utils/rand.js` — `window.HY.rand`

Seleção aleatória de desafios a partir de um pool fixo com critérios pedagógicos por trilha. Depende de `HY.shuffle` — carregar após `shuffle.js`.

| Método | Efeito |
| --- | --- |
| `HY.rand.pick(pool, n, filterFn?)` | Sorteia `n` itens do array, opcionalmente filtrados. Retorna array embaralhado. |
| `HY.rand.pickByTrack(pool, n, criterios, trackIdx)` | Aplica `criterios[trackIdx]` como filtro e sorteia `n` itens. |

**Padrão de uso no `main.js` do jogo:**

```js
// Pool global de desafios com metadados
const POOL = [
  { palavra: 'sol',  letras: 3, dificuldade: 'facil' },
  { palavra: 'casa', letras: 4, dificuldade: 'facil' },
  { palavra: 'escola', letras: 6, dificuldade: 'medio' },
  // ...
];

// Critério por trilha (0-based) — muda conforme demanda pedagógica
const CRITERIOS = [
  item => item.letras <= 4,   // Trilha 1
  item => item.letras <= 4,   // Trilha 2
  item => item.letras <= 4,   // Trilha 3
  item => item.letras <= 6,   // Trilha 4
  // ...
];

// No startTrack:
const desafios = HY.rand.pickByTrack(POOL, 5, CRITERIOS, trackIdx);
```

> Critérios são funções `item => boolean` — simples de alterar sem tocar na lógica do jogo.

---

### `utils/audio.js` — `HY.playWin()` / `HY.playLose()`

MP3 em `/assets/audio/win.mp3` e `/assets/audio/lose.mp3` — ainda não existem, funcionarão quando criados.

---

## Implementações substituídas e código legado

- `Canhões de ouro/`: nome público Enigmas da Esfinge. `main.js` monta `SphinxApp` de `sphinx.js`; `riddles.js` fornece o banco.
- `Galáxia da Matemática/`: nome público Galáxia Geométrica. A página carrega `geometry-score.js`, `geometry-core.js` e `geometry.js`; o `main.js` antigo não é carregado.
- `Laboratorio das Pocoes/`: jogo ativo de separação de cores em `color-sort.js`; `main.js` aritmético não é carregado.
- `utils/challenges/`: quatro componentes já consumidos por Detetives, VSA, Coletivos, Rimas, Opostos e Sinônimos.

Conteúdo confirmado por inspeção estática em 08/10/2026; não equivale a confirmação de deploy ou de gameplay. Não usar a existência de código legado para afirmar que sua mecânica está ativa.

## Identidade Visual

### Paleta de cores

| Token CSS        | Hex       | Uso                           |
| ---------------- | --------- | ----------------------------- |
| `--hy-purple`    | `#48076a` | Cor primária da marca         |
| `--hy-orange`    | `#ffa800` | Destaque / acento 1           |
| `--hy-pink`      | `#d046d9` | Acento 2                      |
| `--hy-teal`      | `#01bebc` | Acento 3 / feedback drag-over |
| `--hy-green`     | `#6ce67d` | Correto / sucesso             |
| `--hy-red`       | `#ff3041` | Errado / perigo               |
| `--hy-blue-dark` | `#004b9a` | Borda/sombra de azul          |
| `--hy-blue`      | `#0a40b5` | Acento 5                      |
| `--hy-white`     | `#ffffff` | Fundo e texto claro           |

Disponíveis via `var(--hy-*)` após importar `game-viewport.css`. Cada cor tem par `--hy-*-dark` para bordas e efeitos 3D.

### Fontes

| Fonte            | Uso                                  |
| ---------------- | ------------------------------------ |
| **Luckiest Guy** | Títulos, headings — use `.font-game` |
| **Nunito**       | Corpo, instruções, UI                |

### Classes de feedback e animação

Estados: `.state-correct` (verde), `.state-wrong` (vermelho), `.state-neutral` (cinza).

Animações: `.shake`/`.shake-anim`, `.pop-in`/`.pop-anim`, `.float`/`.float-anim`, `.pulse-hy`, `.line-anim`, `.zoom-in`.

Botões: `.btn-back` (voltar, absolute top-left), `.btn-3d` (efeito 3D).

Drag & Drop: `.draggable`, `.dropzone`, `.dragging` (no item), `.drag-over` (na zona).

---

## Padrões de código

**Ferramenta 3DSVG e acervo 3D (legado):** fora deste repositório desde 14/12/2026. O estúdio 3DSVG está em `HY/3DSVG/` (fora de `helloyottagames/`); os SVGs Blockie 3D antigos foram movidos para `HY/SVG-Blockie-3D/` e os renders WebP/PNG antigos (`assets/visuals/`) para `HY/visuals/`. Nada disso é usado pelos jogos; não recriar `tools/`, `assets/image/SVG/` ou `assets/visuals/` no repositório.

**Padrão visual aprovado (14/12/2026):** os jogos usam os PNGs da nova identidade visual da Hello Yotta, os mesmos das outras plataformas, em `assets/image/Assets/` (`HY-*.png`, ilustrações 2D com contorno e fundo transparente). Os SVGs Blockie 3D não são mais usados pelos jogos (movidos para `HY/SVG-Blockie-3D/`, fora do repositório). A troca está em `scripts/blockie-to-png-map.json` (objeto/palavra/jogo Blockie → PNG) e é aplicada por `node scripts/apply-png-assets.cjs`, que regrava `utils/visual-manifest.js` e `utils/word-visuals.js` (o campo `blockie`/`heroBlockie` guarda o SVG antigo). Itens sem PNG equivalente ficam com `file: null` e mantêm o emoji (hoje: uva, RÁPIDO, CÔNCAVO, TRÊS/MATEMÁTICA e o chão de areia/grama da Matemática Pirata). `data-hy-file` recebe o nome do PNG (ex.: `HY-Afrika-Zebra.png`). Referências diretas fora do manifesto: `Canhões de ouro/sphinx.js` (Esfinge e visitantes), `Maisculo vs Minusculo/main.js` (cartazes), `Contando as Patas/main.js` (animais) e `Matematica Pirata/pirate-assets.js` (peças e emblemas das trilhas). Preservar cores, formas, quantidades e propriedades usadas como pistas (ex.: em Contando as Patas só entram animais cuja arte mostra todas as patas). Para criar assets novos no mesmo estilo, use a skill `hy-asset-style`.

**Orientação dos assets:** (legado Blockie 3D) `scripts/svg-front-views.json` só se aplica aos SVGs antigos (agora em `HY/SVG-Blockie-3D/`, fora do repositório), que os jogos não usam mais.

**Esfinge:** Enigmas da Esfinge usa `assets/image/Assets/HY-Esfinge.png` (uma única expressão; humor indicado por `data-state` na `<img>`). Preservar o elemento `.sphinx-mouth-anchor` (posição em `sphinx.css`), usado para calcular o destino da animação de redemoinho. O componente `LegacySphinx` permanece como fallback.

**Fluxo de telas:** seleção → gameplay → resultado.

**Botão voltar:** `<button onclick="window.location.href='../index.html'">← Voltar</button>`

**Identificar arquitetura:** `<script type="text/babel">` no HTML = React; senão = Vanilla JS.

**Dependências React** sempre de `/vendor/`, nunca CDN externo:
```html
<script src="../vendor/react@18.3.1.production.min.js" crossorigin></script>
<script src="../vendor/react-dom@18.3.1.production.min.js" crossorigin></script>
<script src="../vendor/babel@7.26.10.min.js"></script>
```

**Deploy:** caminhos relativos sempre (`../styles/`, `../vendor/`, `../utils/`). Verificar que assets referenciados existem no repositório. Pastas de jogos existentes com acentos/espaços são válidas — não renomear sem pedir confirmação. Jogos novos: pasta sem acentos/cedilha (espaço pode); ver seção "URLs dos jogos".

---

## Como adicionar um novo jogo

1. Crie a pasta com o nome do jogo, **sem acentos nem cedilha** (espaço pode: `Sudoku Magico`, não `Sudoku Mágico`)
2. Crie `[nome]/index.html` com a estrutura padrão (seleção → gameplay → resultado)
3. Importe `../styles/game-viewport.css` e os utils necessários
4. Adicione o game-card no `index.html` raiz respeitando a estrutura do regex
5. Rode `generate-games-api.ps1`

---

## Fluxo de trabalho

**Testar localmente:** usar Live Server do VS Code (não abrir por `file://` — CORS). Botão direito no `index.html` → "Open with Live Server".

> **Preview server interno do Claude Code não funciona para jogos React+Babel** — Babel faz XHR para buscar `main.js` e falha silenciosamente. Use sempre Live Server para verificar esses jogos.

**QA:** após qualquer fix ou feature, pedir ao usuário para testar e confirmar. Nunca assumir que está funcionando sem confirmação do usuário.

---

## Referências

- [AI_AGENT_API_GUIDE.md](AI_AGENT_API_GUIDE.md) — documentação da API (PT)
- [AI_AGENT_API_GUIDE_EN.md](AI_AGENT_API_GUIDE_EN.md) — documentação da API (EN)
- Produção: `https://games.helloyotta.com`
