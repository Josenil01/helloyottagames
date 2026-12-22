# Ficha do jogo — Qual é o próximo

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Qual e o proximo/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Prisma.png`; objetos da capa/trilhas: cube → HY-Cubo.png; cylinder → HY-Cilindro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/29-qual-e-o-proximo.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:810, jogos-pedagogia.md:632, telemetria.md:783

## Mecânica e implementação

> Atualização 15/12/2026 (regra 95/5): `layoutSequence()` (main.js) dimensiona a partir da toalha (`#sequence-row`): cartões e setas ocupam no máximo 95% da toalha (padding de 2,5% por lado, borda branca descontada), centrados em serpentina; vale no desktop (toalha à esquerda, alternativas à direita, dentro de 95% da janela) e no celular (toalha em cima, 3 alternativas embaixo). `#screen-game` sem rolagem (`overflow:hidden`); o cálculo desconta o padding inferior da tela e é refeito por `ResizeObserver` e timers curtos. Versão anterior comentada no código.

> Atualização 14/12/2026: o embaralhamento já existia (600 sorteios: posições 195/202/203). Timeouts passam por `later()` e são cancelados ao sair; clique repetido numa opção errada não desconta de novo.

**Pasta:** `Qual e o proximo/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Padrões e Rotação Geométrica
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `qual-e-o-proximo`)

#### Descrição

Uma sequência de 4 a 8 cards mostra uma peça (poliminó colorido) girando sempre no mesmo incremento (90° ou 180°) a cada card. O jogador escolhe, entre 3 opções, qual card viria a seguir. Usa rotação geométrica real de coordenadas, não troca de cor entre casas fixas.

#### Mecânicas

##### Rotação Real de 90° e 180° por Transformação de Coordenadas

```js
function rotate90(instance) {
    const cells = instance.cells.map(cell => ({
        r: cell.c,
        c: instance.rows - 1 - cell.r,
        color: cell.color
    }));
    return { rows: instance.cols, cols: instance.rows, cells };
}

function rotate180(instance) {
    const cells = instance.cells.map(cell => ({
        r: instance.rows - 1 - cell.r,
        c: instance.cols - 1 - cell.c,
        color: cell.color
    }));
    return { rows: instance.rows, cols: instance.cols, cells };
}
```

##### Mistura Garantida de Incrementos de 90° e 180° por Trilha

Para a trilha nunca sair inteira só com um tipo de giro, sorteia-se de antemão quantos dos 5 desafios usam 90° (2 ou 3) e embaralha a ordem.

```js
const ninetyCount = 2 + Math.floor(Math.random() * 2); // 2 ou 3
trackIncrements = HY.shuffle(
    Array(CHALLENGES_PER_TRACK).fill(0).map((_, i) => i < ninetyCount ? rotate90 : rotate180)
);
```

##### Distratoras sem Colisão Visual para Formas Simétricas

A segunda opção errada é um espelhamento (não uma rotação), mas formas simétricas podem gerar um espelho idêntico a uma opção já usada. Uma lista de candidatos alternativos é testada até achar uma opção genuinamente diferente.

```js
const usedKeys = states.concat([wrong1Instance]).map(instanceKey);
const candidates = [
    mirrorH(correctInstance),
    mirrorH(wrong1Instance),
    mirrorH(states[0]),
    rotateStep(rotateStep(wrong1Instance)),
    { rows: correctInstance.rows, cols: correctInstance.cols, cells: HY.shuffle(correctInstance.cells.map(c => c.color)).map((color, i) => ({ ...correctInstance.cells[i], color })) }
];
let wrong2Instance = candidates.find(cand => !usedKeys.includes(instanceKey(cand)));
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (sequência de cards + placeholder "?" + 3 opções) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano, com exploração concreta de giros.

**Benefícios e avaliação:** antecipar transformações espaciais e reconhecer uma regra de rotação repetida. Observa diferença entre continuar uma rotação e escolher uma imagem espelhada.

**Progressão efetiva:** figuras de complexidade fácil, média e difícil em blocos de quatro trilhas. Giros de 90° e 180° aparecem em cada trilha; sequências de 4–8 figuras são sorteadas, sem crescimento garantido por trilha.

**Indicadores individuais:**

- **[E] A1 por giro de 90°/180° e complexidade da figura**, unidade: sequência.
- **[E] Escolhas do distrator espelhado versus do giro excedente**, divididas pelas oportunidades correspondentes.
- **[M] Demonstração da regra com uma peça física**, verificando se a criança consegue explicar e continuar a transformação.

**Limite:** figuras com simetria e a leitura das cores alteram a tarefa; registrar a figura efetiva, não apenas o nível nominal.

**Base local:** `Qual e o proximo/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual figura-base/matriz de cores e sequência de orientações foram apresentadas?
- Qual a regra de giro (90°/180°), sentido e quantidade de figuras visíveis?
- Qual figura/orientação continua corretamente a sequência?
- Quais alternativas e transformações dos distratores foram oferecidas, em qual ordem?

**Dados da tentativa**

- Qual alternativa foi escolhida e qual transformação ela representa?
- A resposta está correta? Foi escolhido reflexo, giro excedente ou outro distrator?
- Qual o tempo e número de escolhas até o acerto?

**Base local:** `Qual e o proximo/main.js`. Registrar a figura real, pois sua simetria pode alterar a dificuldade.

---
