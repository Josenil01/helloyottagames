# Ficha do jogo — Balança da Descoberta

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Balanca da Descoberta/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Cesta.png`; objetos da capa/trilhas: food-apple → HY-Maca.png; crate → HY-Caixote.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/37-balanca-da-descoberta.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1375, jogos-pedagogia.md:762, telemetria.md:967

## Mecânica e implementação

> Atualização 14/12/2026: `verifyWeightGuess` e `verifyBalance` travam a resposta após o acerto; avanço cancelado ao sair.
>
> Visual 14/12/2026: o degradê laranja→rosa foi trocado pelo cenário de mercado (`HY-Cenario-Mercado-Fundo.svg`, no `body`, valendo para capa, trilhas e jogo); a balança fica sobre a bancada (`HY-Cenario-Mercado-Bancada.svg`, via `.scale-wrap::after`). Textos em roxo; instrução em pílula branca; painéis com fundo branco translúcido.

> Visual 14/12/2026 (2): a bancada virou balcão de ponta a ponta: `.container.in-game::after` (classe alternada em `changeScreen`) repete o tile sem costura `HY-Cenario-Mercado-Balcao-Tile.svg` em `repeat-x` (a bancada de módulo único ficou comentada), largura 100vw, altura `--counter-h` (`clamp(110px,18vh,160px)`), fora da raiz do gameplay; `.controls-bar` ocupa a frente do balcão e a balança apoia no tampo (`.scale-wrap` com `margin-bottom: calc(var(--counter-h) * -0.11)`). Objetos em PNG (`FIXED_OBJECTS` agora são arquivos): maçã `HY-Maca.png`, banana `HY-Banana.png`, melancia `HY-Melancia.png` (substituiu o balão, sem PNG de balão de festa), bola `HY-BolaPraia.png`, livro `HY-Livro.png`. `renderPanItems` desenha `<image>` SVG; a tabela usa `<img>`. Pesos e lógica inalterados.
>
**Pasta:** `Balanca da Descoberta/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Adição e Comparação de Pesos
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `balanca-descoberta`)

#### Descrição

Uma balança de dois pratos é desenhada em SVG e se inclina animadamente conforme os pesos mudam. O jogo inteiro usa 5 objetos fixos (`FIXED_OBJECTS`) reaproveitados em todos os desafios — só o peso sorteado de cada um muda. Uma tabela mostra os 5 objetos com seus pesos, exceto um em branco; o jogador soma dois objetos de referência exibidos na balança e digita o peso que falta.

#### Mecânicas

##### Sorteio do Alvo com Par de Referência Somando Exato

Um objeto é escolhido como "alvo" (peso desconhecido); dois outros objetos recebem partes de um mesmo total que soma exatamente o peso do alvo; os dois restantes recebem pesos decorativos (ruído, não usados no cálculo).

```js
function generateFixedObjectWeights() {
    const indices = FIXED_OBJECTS.map((_, i) => i);
    const blankIdx = Math.floor(Math.random() * FIXED_OBJECTS.length);
    const others = indices.filter(i => i !== blankIdx);
    const shuffledOthers = HY.shuffle(others);
    const pairIndices = shuffledOthers.slice(0, 2);
    const decorIndices = shuffledOthers.slice(2);

    const blankWeight = 2 + Math.floor(Math.random() * (MAX_OBJECT_WEIGHT - 1));
    const pairParts = generateSummingParts(blankWeight, 2);

    const weights = new Array(FIXED_OBJECTS.length).fill(0);
    weights[blankIdx] = blankWeight;
    weights[pairIndices[0]] = pairParts[0];
    weights[pairIndices[1]] = pairParts[1];
    decorIndices.forEach(i => { weights[i] = 1 + Math.floor(Math.random() * MAX_OBJECT_WEIGHT); });

    return { weights, blankIdx, pairIndices };
}
```

##### Balança Animada via Rotação CSS em Torno do Pino Central

A viga e os dois pratos são um único grupo SVG que gira ao redor do pino, com a transição CSS suavizando a animação a cada novo palpite digitado.

```js
function computeTiltAngle(leftWeight, rightWeight) {
    const diff = rightWeight - leftWeight;
    return Math.max(-MAX_TILT_ANGLE, Math.min(MAX_TILT_ANGLE, diff * TILT_SENSITIVITY));
}

function setScaleAngle(prefix, angleDeg) {
    const beam = document.getElementById(`${prefix}-beam`);
    if (beam) beam.style.transform = `rotate(${angleDeg}deg)`;
}
```

> Nota de manutenção: os desafios 4-5 usavam originalmente uma mecânica de drag-and-drop separada (`loadBalanceChallenge`, `isSubsetSumUnique`) que foi substituída pela mesma mecânica dos desafios 1-3 a pedido do usuário. Esse código permanece no arquivo, sem uso, por causa da regra do projeto de nunca apagar código existente.

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (balança SVG animada + tabela de 5 objetos + campo de palpite) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano.

**Benefícios e avaliação:** interpretar equivalência e descobrir um valor a partir da soma de dois valores conhecidos. Ajuda a trabalhar igualdade como relação, além de resultado de uma conta.

**Progressão efetiva:** o fluxo ativo usa “Descubra o Peso” nos cinco desafios. O valor desconhecido varia de 2 a 20, com dois valores que somam esse total e outros valores distratores. As faixas crescentes declaradas em outra parte do arquivo pertencem à mecânica inativa; não há aumento efetivo dessa faixa entre trilhas.

**Indicadores individuais:**

- **[E] A1 do peso desconhecido**, unidade: problema de equivalência.
- **[E] Respostas compatíveis com soma de valores distratores**, anotadas como padrão observado, sem presumir a estratégia mental.
- **[M] Explicação da igualdade entre os pratos e representação por uma sentença numérica**.

**Limite:** o tema de peso não comprova compreensão de unidades de massa ou medição real. A inclinação após um palpite fornece feedback; separar primeira resposta e acerto após ajustes.

**Base local:** `Balanca da Descoberta/main.js` (`loadChallenge`, `loadWeightChallenge`, `MAX_OBJECT_WEIGHT`).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Quais objetos, identificadores e valores foram apresentados nos pratos?
- Qual peso está oculto, quais dois valores conhecidos determinam seu total e qual a resposta correta?
- Quais valores distratores e apoios visuais foram mostrados?
- Qual a faixa real de valores do item gerado?

**Dados da tentativa**

- Qual peso foi digitado e confirmado? A entrada numérica é válida?
- A resposta corresponde ao peso oculto? Qual diferença assinada em relação ao correto?
- Qual feedback/inclinação foi exibido e quantos palpites ocorreram até o acerto?
- Houve alteração do palpite após feedback ou abandono?

**Unidade e limite:** documentar a modalidade ativa “Descubra o Peso”. Não coletar como se o jogador precisasse distribuir pesos na mecânica legada inativa.

**Base local:** `Balanca da Descoberta/main.js` (`loadWeightChallenge`, `verifyWeightGuess`).

---
