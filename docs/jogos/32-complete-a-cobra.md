# Ficha do jogo — Complete a Cobra

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Complete a Cobra/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Cobra.png`; objetos da capa/trilhas: snake → HY-Cobra.png; tree → HY-Tree.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/32-complete-a-cobra.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1028, jogos-pedagogia.md:686, telemetria.md:846

## Mecânica e implementação

**Pasta:** `Complete a Cobra/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Padrões Repetitivos (Sequência de Cores)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `complete-a-cobra`)

#### Descrição

Um caminho em forma de cobra é traçado num grid, com um padrão de cores cíclico (2 a 6 cores conforme a trilha) que se repete ao longo das células. Uma parte da cobra já vem pintada; o jogador arrasta cores de uma bandeja para a célula ativa seguinte, na ordem, até completar o padrão.

#### Mecânicas

##### Geração do Caminho por Passeio Aleatório com Folga

O caminho da cobra é um passeio aleatório sem se cruzar (backtracking), com uma regra extra de "clearance": nenhuma célula vizinha ortogonal do próximo passo pode já fazer parte do caminho (exceto a célula de onde se veio), evitando que o desenho passe raspando perto de si mesmo.

```js
function hasClearance(nr, nc, cr, cc) {
    for (const [dr, dc] of ORTHO) {
        const ar = nr + dr, ac = nc + dc;
        if (ar === cr && ac === cc) continue;
        if (visited.has(key(ar, ac))) return false;
    }
    return true;
}

function walk(r, c) {
    visited.add(key(r, c));
    path.push([r, c]);
    if (path.length === length) return true;

    const dirs = HY.shuffle(ORTHO.slice());
    for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (visited.has(key(nr, nc))) continue;
        if (!hasClearance(nr, nc, r, c)) continue;
        if (walk(nr, nc)) return true;
    }
    path.pop();
    visited.delete(key(r, c));
    return false;
}
```

##### Calibragem por ano (trilhas 1–4 = 1º ano)

Trilhas 1–4 = 1º ano, 5–8 = 2º ano, 9–12 = 3º ano (definição da equipe pedagógica para todos os jogos). As trilhas com entrada em `TRACK_CONFIG` usam o número de cores (`colors`) e de pedaços a pintar (`toFill`) definidos pelo pedagógico. A cobra tem `colors * 2` células já pintadas (o padrão duas vezes) seguidas de `toFill` células a pintar. As demais trilhas seguem a progressão por blocos abaixo até serem calibradas.

```js
const TRACK_CONFIG = [
    { colors: 2, toFill: 2 }, // Trilha 1 — 1º ano
    { colors: 3, toFill: 4 }, // Trilha 2 — 1º ano
    { colors: 4, toFill: 6 }, // Trilha 3 — 1º ano
    { colors: 5, toFill: 8 }, // Trilha 4 — 1º ano
];
```

##### Feedback de erro e comemoração

- **Erro** (`showWrongFeedback`): a casa ativa mostra a cor escolhida com um ✖ vermelho e treme, a bolinha de cor escolhida treme com borda vermelha, a área da cobra pisca em vermelho e o enunciado troca para "Ops! Essa cor não segue o padrão. Tente outra!" por 1,5 s. Antes, o tremor da casa (`.shake-anim`) era anulado pela animação de pulso da areia (`.beach .snake-cell.active`, mais específica) e quase não aparecia.
- **Acerto final** (`slitherSnake`): ao completar a cobra, ela passeia pela área por 3 s (`SLITHER_MS`), um passo a cada 170 ms (`SLITHER_STEP_MS`), como no clássico jogo da cobrinha — a cabeça vai para uma casa vizinha livre (60% de chance de seguir reto), o corpo segue e as cores acompanham os pedaços; sem saída, dá meia-volta. Depois disso vem o próximo desafio. É só visual: a pontuação é registrada antes, e sair da tela interrompe a animação (`slitherToken`).

##### Progressão de Padrão, Comprimento e Grid por Bloco de Trilhas (trilhas ainda não calibradas)

O grid continua vindo do bloco da trilha (trilhas 1–3: 8×7; trilhas 4–6: 9×8; trilhas 7–9: 10×9; trilhas 10–12: 11×10; invertido em telas estreitas).

```js
const PATTERN_LEN_BY_BLOCK = [3, 4, 5, 6];
const SNAKE_LEN_BY_BLOCK = [12, 16, 20, 24];
const GRID_BY_BLOCK = [
    { cols: 8, rows: 7 },
    { cols: 9, rows: 8 },
    { cols: 10, rows: 9 },
    { cols: 11, rows: 10 },
];
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (grid da cobra + bandeja de cores arrastáveis) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano.

**Benefícios e avaliação:** identificar unidade de repetição e continuar um padrão ao longo de um percurso. Observa manutenção da regra em mudanças de direção.

**Progressão efetiva:** a cobra mostra o padrão pintado duas vezes e a criança pinta os pedaços seguintes. A demanda aumenta tanto pela regra (número de cores) quanto pela extensão do trabalho (pedaços a pintar).

| Trilha | Ano | Cores no padrão | Pedaços a pintar | Cobra (células) |
| --- | --- | --- | --- | --- |
| 1 | 1º | 2 | 2 | 6 |
| 2 | 1º | 3 | 4 | 10 |
| 3 | 1º | 4 | 6 | 14 |
| 4 | 1º | 5 | 8 | 18 |
| 5–6 | 2º | 4 | 8 | 16 |
| 7–9 | 2º–3º | 5 | 10 | 20 |
| 10–12 | 3º | 6 | 12 | 24 |

As trilhas 1–4 seguem a calibragem do 1º ano definida pela equipe pedagógica. As trilhas 5–12 mantêm a progressão original por blocos (ainda pendente de calibragem para o 2º e o 3º ano); por isso a trilha 5 tem hoje menos cores que a trilha 4.

**Indicadores individuais:**

- **[E] A1 por célula, posição no ciclo e tamanho do padrão**.
- **[E] Erros na passagem do fim para o início do ciclo ÷ oportunidades dessa passagem**.
- **[M] Identificação da menor unidade que se repete e previsão de uma posição distante**, com registro da justificativa.

**Limite:** uma célula de cada vez permite seguir pistas locais. Completar não garante que a criança verbalize a regra. Usar símbolos adicionais às cores em uma aplicação acessível.

**Base local:** `Complete a Cobra/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual ciclo de cores foi sorteado e qual sua ordem?
- Qual percurso da cobra, quantidade de células, malha e cores inicialmente dadas?
- Qual cor é correta em cada posição do percurso e quais opções foram oferecidas?

**Dados da tentativa**

- Qual posição recebeu qual cor e qual era a cor esperada?
- A resposta está correta? Qual posição no ciclo e direção do percurso estavam envolvidas?
- Houve correção, cancelamento ou repetição de escolha?
- Quantas colocações corretas/incorretas e quanto tempo até completar a cobra?

**Unidade e limite:** célula é subunidade; cobra completa conclui o desafio. Distinguir erro na regra de repetição de dificuldades em seguir visualmente o percurso.

**Base local:** `Complete a Cobra/main.js`.

---
