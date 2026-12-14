# Ficha do jogo — Complete a Sequência

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Complete a Sequencia/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Dado.png`; objetos da capa/trilhas: cube → HY-Cubo.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/38-complete-a-sequencia.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1403, jogos-pedagogia.md:778, telemetria.md:989

## Mecânica e implementação

> Atualização 14/12/2026: `verifySequence` trava a resposta após o acerto; avanço cancelado ao sair.

**Pasta:** `Complete a Sequencia/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Progressão Aritmética
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `complete-a-sequencia`)

#### Descrição

Visual: tema de sala de aula (piso em lajotas, carteiras com material escolar nas laterais em telas largas e quadro claro da atividade), o mesmo do Qual é o Grupo.

**1º ano — trilhas 1–4 (calibrado em 14/12/2026, `FIRST_YEAR_TRACKS`):** sequências curtas de 1 em 1, números de 1 a 20, cartões grandes (`.seq-short`) e enunciado próprio por trilha. Trilha 1: 3 números, 1 lacuna sempre no fim, crescente. Trilha 2: 3 números, 1 lacuna em qualquer posição, crescente. Trilha 3: 4 números, 1 ou 2 lacunas em qualquer posição (nunca vizinhas), crescente. Trilha 4: igual à 3, mas cada desafio sobe ou desce (50%). O mesmo desafio nunca se repete em seguida.

**Trilhas 5–12 (ainda sem calibragem por ano):** uma sequência de 10 termos é exibida com 2 a 4 lacunas (conforme a trilha) para o jogador preencher. Usa progressão aritmética simples ou com passos em ciclo (alternando entre 2 ou 3 valores de incremento diferentes), podendo ser ascendente ou descendente nas trilhas mais avançadas.

#### Mecânicas

##### Geração de Passos em Ciclo

O "passo" da progressão pode ser um único valor fixo (PA simples) ou um ciclo de 2-3 valores que se repete ao longo da sequência, dependendo do bloco de dificuldade.

```js
const STEP_COUNT_BY_BLOCK = [1, 1, 2, 3];

function generateSequence() {
    const block = blockForTrack(currentTrack);
    const maxCycleLen = STEP_COUNT_BY_BLOCK[block];
    const cycleLen = 1 + Math.floor(Math.random() * maxCycleLen);
    const isDescending = canDescend && Math.random() < 0.5;

    const stepMagnitudes = [];
    for (let i = 0; i < cycleLen; i++) {
        stepMagnitudes.push(magRange.min + Math.floor(Math.random() * (magRange.max - magRange.min + 1)));
    }
    const steps = stepMagnitudes.map(m => isDescending ? -m : m);

    const terms = [startValue];
    for (let i = 0; i < SEQUENCE_LENGTH - 1; i++) {
        terms.push(terms[terms.length - 1] + steps[i % cycleLen]);
    }
    return terms;
}
```

##### Valor Inicial Calculado para Nunca Ficar Negativo

Em sequências descendentes, o valor inicial é calculado a partir da maior "queda" acumulada possível ao longo da sequência, garantindo que nenhum termo intermediário fique abaixo de zero.

```js
let cumulative = 0, minCumulative = 0;
for (let i = 0; i < SEQUENCE_LENGTH - 1; i++) {
    cumulative += steps[i % cycleLen];
    if (cumulative < minCumulative) minCumulative = cumulative;
}
startValue = Math.abs(minCumulative) + 1 + Math.floor(Math.random() * 10);
```

##### Lacunas Nunca Adjacentes

Para sempre sobrar um número visível ao lado de qualquer lacuna como ponto de apoio para o cálculo, o sorteio de posições de lacuna é repetido até não haver duas posições vizinhas.

```js
function hasAdjacentPositions(sortedPositions) {
    for (let i = 1; i < sortedPositions.length; i++) {
        if (sortedPositions[i] - sortedPositions[i - 1] === 1) return true;
    }
    return false;
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (linha de 10 células, com `<input>` nas posições de lacuna) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 1º–5º ano, conforme a regra e a magnitude dos passos.

**Benefícios e avaliação:** descobrir regularidades numéricas, antecipar termos e coordenar adição/subtração com posição. Favorece pensamento algébrico inicial sem exigir notação formal.

**Progressão efetiva:** 1º ano (trilhas 1–4, calibrado em 14/12/2026): contagem de 1 em 1 até 20, com 3 números e 1 lacuna no fim (T1) ou em qualquer posição (T2), depois 4 números com 1–2 lacunas crescentes (T3) e crescentes ou decrescentes (T4). Trilhas 5–12: sequências de dez termos. Nos quatro blocos de três trilhas há até 1, 1, 2 e 3 passos distintos no ciclo; magnitudes de 1–2, 1–5, 1–6 e 1–9. As lacunas passam de duas a quatro e os blocos finais permitem descida. Lacunas não são adjacentes.

**Indicadores individuais:**

- **[E] A1 por lacuna e tipo de regra**, distinguindo passo fixo e ciclo.
- **[E] Erro de sinal ou de posição no ciclo**, quando a resposta coincide com um desses procedimentos possíveis.
- **[M] Explicitação da regra e cálculo de um termo fora da sequência exibida**.

**Limite:** acertar a lacuna com apoio dos vizinhos não demonstra generalização para posições distantes. Descrever erros como compatíveis com uma hipótese, não como prova do procedimento usado.

**Base local:** `Complete a Sequencia/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual sequência completa de termos foi gerada e quais posições ficaram em branco?
- Qual valor inicial, ciclo de passos, sinais e regra definem os termos?
- Qual o valor correto de cada lacuna e quais termos permaneceram visíveis?
- Qual quantidade real de lacunas e magnitude dos passos?

**Dados da tentativa**

- Quais valores foram digitados e submetidos em cada posição?
- Cada lacuna está correta? Qual a diferença assinada entre valor informado e esperado?
- A entrada é inválida, vazia ou numérica incorreta?
- Quais lacunas foram revisadas entre verificações e quando o conjunto ficou correto?

**Unidade e limite:** registrar campos individualmente e a submissão conjunta. Classificar resposta como compatível com erro de sinal/ciclo é hipótese derivada, não prova da estratégia mental do aluno.

**Base local:** `Complete a Sequencia/main.js`.

---
