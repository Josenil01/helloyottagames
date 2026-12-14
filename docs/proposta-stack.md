# Proposta de padronização da stack e de componentização

Data: 14/12/2026. Base: a documentação dos 40 jogos escrita a partir do código (`docs/jogos/documentacao/`), o grafo do graphify e o `CLAUDE.md`. Esta é uma proposta para decisão, não uma mudança feita.

> **Decisão (14/12/2026):** aprovada a **opção A** (Vanilla JS + kit `HY.*`, sem Babel em tempo de execução, sem Tailwind por CDN, sem build). Etapa 1 (correção dos bugs apontados pela documentação) em andamento; a migração dos jogos React segue o plano da seção de etapas, um jogo por vez, com QA do usuário em cada um.

## 1. Situação atual

| Aspecto | Hoje |
| --- | --- |
| Arquitetura | 12 jogos em React 18 + **Babel no navegador** (o JSX é compilado a cada carregamento) e 28 em Vanilla JS. Cada jogo é uma página isolada. |
| CSS | 18 jogos carregam o **Tailwind por CDN externo**, contrariando a regra de usar só `/vendor/`. Os demais usam `<style>` próprio. 3 jogos não carregam `styles/game-viewport.css` (paleta e fontes da marca). |
| Utilitários | `utils/` padroniza pontuação, tempo, etapas, estrelas, transição, área segura e arte. A adoção é parcial: `.hy-instruction` falta em boa parte dos jogos; `rand.js` é carregado e não usado em vários; `animations.js` não é carregado em jogos que chamam `HY.shake`. |
| Fluxo de telas | Quase todos repetem o mesmo esqueleto (capa → trilhas → jogo → resultado), cada um com o seu código. |
| Progresso | Além do `HY.stars` (sessão), alguns jogos mantêm um `localStorage` paralelo próprio (Defesa do Castelo, Mercado Maior ou Menor, Duelo dos Monstros). |
| Calibragem por ano | Só Complete a Cobra e Complete a Sequência (1º ano). Na maioria, a dificuldade muda em blocos de 3 trilhas, que não coincidem com os anos (4 trilhas cada). |
| Entrada | Vários jogos dependem de teclado físico ou de arrastar nativo (HTML5 drag), que não funcionam em tablet e celular. |

Problemas de qualidade que se repetem (detalhes e linhas em cada documentação):
- **Resposta adivinhável:**
  - Matemática Pirata: a resposta é sempre o botão do meio.
  - Detetives da Ortografia: a resposta é a 1ª opção em 32 de 36 itens.
  - Qual é o Próximo: a sequência se repete a cada 2 ou 4 passos.
  - Escola de Magia: as opções nunca são embaralhadas.
- **Duplo clique:** o VERIFICAR continua ativo depois do acerto, e um duplo clique soma o acerto duas vezes ou pula um desafio.
- **Temporizadores:** os `setTimeout` não são cancelados quando a criança sai pelo botão voltar.
- **Trilhas que travam:**
  - Vogais: a trilha 8 trava e as trilhas 9–12 não têm conteúdo.
  - Trem da Soma: a trilha 1 tem 4 contas para 5 desafios.
  - Organiza Tudo: libera uma 7ª fase que não existe.
  - Aprendendo a Digitar e Vogais: chamam `HY.shake` sem carregar o `animations.js`.

## 2. Stack recomendada (opção A)

**Vanilla JS + kit de componentes HY, sem Babel no navegador, sem Tailwind por CDN e sem build.**

- **Linguagem:** JavaScript moderno sem transpilação (ES2020), em arquivos `.js` comuns carregados por `<script>`. Isso mantém o deploy estático no GitHub Pages e a regra de não ter build.
- **Estrutura de cada jogo:** `index.html` com o esqueleto padrão de telas, um `game.js` com só a lógica do jogo (gerar desafio, verificar resposta) e um `game.css` opcional para o tema.
- **Kit compartilhado `HY.*`** (seção 3): telas, fluxo de trilha, modal, entradas (arrastar por toque, teclados na tela), sorteio sem repetição e calibragem por ano. O jogo declara a configuração e o kit cuida do resto.
- **CSS:** tokens da marca em `styles/game-viewport.css` e componentes em `styles/hy-kit.css`. O Tailwind por CDN sai; as classes usadas por cada jogo viram CSS próprio ou do kit.
- **Progresso:** só `HY.stars`, sem `localStorage` paralelo.
- **Jogos React:** migrar um por um para Vanilla + kit, começando pelos 5 jogos de palavras (Coletivos, Detetives, Escola de Magia, Rimas, Sinônimos e Opostos já compartilham um motor quase idêntico, que vira um componente só). Até migrar, continuam como estão, seguindo as regras do grupo de risco.

Por que esta opção: elimina a maior fonte de fragilidade (Babel compilando no navegador, tela branca), usa o que 28 jogos já usam, não exige build nem dependência nova e permite componentizar de forma incremental, jogo a jogo, sem uma reescrita de uma vez.

### Alternativas consideradas

| Opção | Vantagem | Custo |
| --- | --- | --- |
| **B — Preact + htm (vendorizados, sem build)** | Componentes no estilo React sem Babel; migração dos 12 jogos React mais direta. | Nova dependência para os 28 jogos Vanilla; duas formas de escrever jogo continuariam existindo durante muito tempo. |
| **C — React para todos, com build (Vite)** | Ecossistema completo, tipagem, testes. | Exige build e mudança do deploy, contrariando a regra atual do projeto; reescrita dos 28 jogos Vanilla. |

## 3. Componentes a criar (por ordem de ganho)

| Componente | O que resolve | Jogos que ganham |
| --- | --- | --- |
| `HY.shell` (capa, seleção de trilhas, resultado, modal) | O esqueleto repetido em quase todos os jogos; botões de voltar, `.hy-back-btn`/`.hy-back-link`, estrelas e transição corretos por padrão. | todos |
| `HY.challengeFlow` | Ciclo do desafio: trava o VERIFICAR após o acerto, cancela temporizadores ao sair, chama `score`, `transition` e `stars` na ordem certa. | todos |
| `HY.pick` (substitui o uso parcial de `rand.js`) | Sorteio sem repetição na trilha e entre desafios, embaralhamento de opções e pool insuficiente detectado com aviso, em vez de travar. | Pirata, Detetives, VSA, Vogais, Trem, Duelo, Patas… |
| `HY.tracks` (calibragem por ano) | Tabela de 12 trilhas por jogo agrupada em 1º/2º/3º ano, no modelo de `FIRST_YEAR_TRACKS` do Complete a Sequência. | todos |
| `HY.drag` (Pointer Events + toque, com fantasma e vagas) | Arrastar que funciona em toque. Já existe em `utils/challenges/` (`usePointerDrag`) e em Qual é o Grupo. | Organiza Tudo, Piratas do Troco, Sílabas, Acentos, Maiúsculo, Qual é o Próximo, Sorvete, Sudoku… |
| `HY.keypad` (teclado numérico e de letras na tela) | Jogos que só funcionam com teclado físico. | Digite o Resultado, Mapa da Ilha, Digitado, Aprendendo a Digitar, Vogais |
| `HY.timerBar` | Barra de tempo por desafio, hoje reescrita em vários jogos. | Mercado Alien, Trem, Digite o Resultado, Aprendendo a Digitar, Teclado Monstro |
| `HY.wordChallenges` | O motor dos jogos de palavras (match, connect, intruso, frase) em Vanilla. | Coletivos, Detetives, VSA, Rimas, Sinônimos, Opostos |
| `HY.shapes` | Poliminós, paleta e reflexão/rotação duplicados. | Espelho Mágico, Qual é o Próximo |
| `HY.theme` (temas de fundo) | Temas reaproveitáveis como o de sala de aula. | Qual é o Grupo, Complete a Sequência e futuros |
| `HY.sfx` | Som procedural duplicado (`playSfx`). | Mercado Maior ou Menor, Piratas do Troco, Defesa do Castelo |

## 4. Plano sugerido

1. **Correções urgentes (sem mudar a stack):** os bugs que travam o jogo e as respostas adivinháveis da seção 1. São tarefas por jogo para `hy-ajuste` (Haiku) e `hy-jogabilidade` (Sonnet), em paralelo.
2. **Kit base:** criar `HY.challengeFlow`, `HY.pick` e `HY.tracks` (Opus para o desenho e Sonnet para a implementação), e aplicar em 2 jogos-piloto Vanilla, como Complete a Sequência e Contando as Patas.
3. **CSS:** trocar o Tailwind por CDN nos 18 jogos, um lote por vez.
4. **`HY.shell`, `HY.drag` e `HY.keypad`**, adotados jogo a jogo.
5. **Migração dos jogos React**, começando pelo motor de palavras (`HY.wordChallenges`).
6. **Calibragem por ano** de cada jogo, sobre `HY.tracks`, conforme a equipe pedagógica definir.

## 5. Skills sugeridas

| Skill | Quando valer a pena |
| --- | --- |
| `hy-teste-headless` | Já: o roteiro de teste no Chrome headless (abrir o jogo, entrar no desafio, amostrar regras, capturar telas) foi reescrito várias vezes nesta sessão. |
| `hy-calibragem` | Ao calibrar o próximo jogo: modelo de tabela por ano, simulação de amostras e atualização da documentação. |
| `hy-novo-jogo` | Quando o kit base existir: cria a pasta, o esqueleto com o kit, o card do catálogo e regenera a API. |
| `hy-componente` | Quando o kit tiver 3+ componentes: como criar, documentar e adotar um componente `HY.*`. |
