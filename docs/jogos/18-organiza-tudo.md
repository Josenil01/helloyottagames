# Ficha do jogo — Organiza Tudo

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Organiza Tudo/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../vendor/babel@7.26.10.min.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-CaixaPapelao.png`; objetos da capa/trilhas: crate → HY-Caixote.png; food-apple → HY-Maca.png; car → HY-Carro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/18-organiza-tudo.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:397, jogos-pedagogia.md:426, telemetria.md:533

## Mecânica e implementação

**Pasta:** `Organiza Tudo/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Lógica e linguagem — classificação
**Estrutura ativa:** 12 trilhas (`LEVELS`), de 2 a 4 caixas e de 6 a 16 objetos; as 6 fases antigas ficam em `LEVELS_LEGADO` e são reaproveitadas por `reaproveita()`

#### Mecânica e comportamento atuais

Distribui objetos em caixas por cor, forma ou categoria temática, por arrastar ou selecionar item e caixa. Cada objeto correto pontua; ao esvaziar a bagunça, `HY.stars.trackComplete` + `HY.result` (a trilha 12 mostra "Jogo concluído!"; "Continuar" volta à seleção). `unlockedLevels` vem de `HY.stars.getUnlocked()`. O corte da grade (cartões além de `LEVELS.length`) está comentado, pois `LEVELS` tem 12 fases. Timeouts (tremor 400 ms e vitória 800 ms) ficam em `timersRef` e são cancelados ao sair, ao reiniciar e ao desmontar.

**Trilhas:** 1 Duas Cores (2 caixas, 6 itens); 2 Cores Divertidas (3, 9); 3 Mundo das Formas (3, 9); 4 Mistura Maluca animais/frutas/veículos (3, 9) — 1º ano. 5 Guarda-Roupa (3, 9); 6 Hora do Lanche (3, 9); 7 Natureza Mágica água/fogo/terra (3, 9); 8 Onde Eles Vivem? água/terra/ar (3, 12) — 2º ano. 9 Quatro Cores (4, 12); 10 Cada Coisa no Seu Lugar escola/cozinha/banheiro/quarto (4, 12); 11 Hora da Reciclagem papel/plástico/vidro/metal (4, 12); 12 Mestre da Organização animais/frutas/veículos/instrumentos (4, 16) — 3º ano.

**Visual e layout (quarto de criança):** fundo `assets/image/Assets/HY-Cenario-Quarto-Fundo.png` (classe `.ot-bg`, com gradiente de fallback) na capa, seleção e gameplay; cartões, título e painel sólidos. No desktop (≥900 px) o gameplay é um painel de madeira em 2 colunas separadas por divisória: "Bagunça para arrumar" à esquerda (~35%) e as caixas altas lado a lado à direita, com enunciado no topo; a raiz tem altura de 100vh (sem rolagem) e objetos dimensionados por `vh`. No celular empilha bagunça e caixas. CSS em `<style>` do `index.html` (`.ot-*`); o layout antigo permanece como retorno inalcançável em `main.js`.

**Objetos em PNG (15/12/2026):** cada item tem `img` (arquivo `HY-*.png` em `assets/image/Assets/`, base `ASSET_DIR`) e `emoji` como fallback; as caixas têm `iconImg` opcional (5º parâmetro de `Z()`). Renderizado com `<img class="ot-img">` (82% do cartão, `object-fit: contain`, `draggable=false`, sem capturar o ponteiro, então arrastar e toque-toque continuam no cartão). Pistas: trilhas por cor usam só ativos de cor clara (maçã, carro, morango, cereja, baleia, bola e balde azuis, banana, pintinho, abacaxi, sapo, brócolis, cacto); por forma, dado/presente/caixote (quadrado), bola de praia/donut/alvo (círculo), pizza/barraca/cone (triângulo). Alguns objetos foram trocados por outros da mesma categoria que têm arte. Sem arte (continuam em emoji): 🎩, 👑, 👗, 🦺 (Guarda-Roupa), 🧴 e 🥤 (plástico), 🎺 (instrumentos) e os ícones de caixa ⭕ ⏹️ 🔺 🧢 👕 👟 🔥 🛏️ (ver `assets/pedidos-de-assets.md`, seção Organiza Tudo).

**Fontes locais:** `main.js` (`LEVELS`, `startLevel`, `handleAttempt`).

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano; retomada em outros anos para explicitar critérios.

**Benefícios e avaliação:** classificar objetos por um critério e justificar pertencimento. Permite observar reconhecimento de cor, forma, função e categoria semântica.

**Progressão efetiva:** 12 trilhas. 1º ano (1–4): 2 cores com 6 objetos, 3 cores, 3 formas e animais/frutas/veículos, com 9 objetos e 3 caixas. 2º ano (5–8): classificação por função/uso e categoria (roupas por parte do corpo, doces/salgados/bebidas, água/fogo/terra) e habitat (água/terra/ar, 12 objetos). 3º ano (9–12): 4 caixas e 12 objetos (4 cores, lugares da casa, reciclagem por material), fechando com 4 categorias e 16 objetos. A dificuldade cresce em nº de caixas, nº de objetos e abstração do critério.

**Indicadores individuais:**

- **[E] A1 por item e critério de classificação**, unidade: primeiro destino do objeto.
- **[E] Matriz categoria esperada × caixa escolhida**, para diferenciar confusão de critério e erro pontual.
- **[M] Reclassificação dos mesmos objetos por outro critério**, registrando se a criança explica a mudança.

**Limite:** associações como caixa–quadrado ou elementos da natureza são simplificações temáticas. Não inferir conhecimento formal de sólidos geométricos nem taxonomia científica.

**Base local:** `Organiza Tudo/main.js` (`LEVELS`, `startLevel`, grade de seleção).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual conjunto e critério de classificação estão ativos: cor, forma ou categoria temática?
- Quais objetos foram apresentados e a qual caixa cada um pertence?
- Quais caixas, rótulos e categorias foram oferecidos?
- Qual a ordem inicial dos objetos e quantos precisam ser classificados?

**Dados da tentativa**

- Qual objeto foi movido para qual caixa, por clique ou arrastar?
- A categoria escolhida está correta? Registrar categoria esperada e caixa escolhida.
- Quantas tentativas ocorreram por objeto e quais objetos já estavam classificados?
- O conjunto foi concluído? Quantos objetos foram classificados na primeira tentativa?

**Unidade e limite:** uma colocação é uma tentativa; a classificação de todos os objetos conclui o conjunto. O banco atual tem seis conjuntos de nove objetos para uma grade de 12 trilhas; ausência de conjunto é falha de conteúdo.

**Base local:** `Organiza Tudo/main.js`.

---
