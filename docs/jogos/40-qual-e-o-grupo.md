# Ficha do jogo — Qual é o Grupo?

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Qual e o Grupo/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Alvo.png`; objetos da capa/trilhas: food-apple → HY-Maca.png; food-carrot → HY-Cenoura.png; food-broccoli → HY-Brocolis.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/40-qual-e-o-grupo.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1638, jogos-pedagogia.md:844, telemetria.md:1033

## Mecânica e implementação

> Atualização 14/12/2026: `verifyDiagram` trava a resposta após o acerto; avanço cancelado ao sair.

> **Atualização 14/12/2026 (sem interseção):** os grupos NÃO se sobrepõem. Os bambolês são círculos separados (2 lado a lado; 3 em triângulo, sem área comum) e os objetos sem grupo ficam fora de todos. `THEMES` agora tem `groups` (rótulo em MAIÚSCULAS, simples, sem "pra") com objetos exclusivos de cada grupo e `decoys` (iscas); cada desafio sorteia 2 ou 3 grupos do tema, então nenhum objeto pertence a dois grupos (conferido em 3600 sorteios). Calibragem em `TRACK_PARAMS` [grupos, objetos por grupo, iscas]: 1º ano (trilhas 1–4) 2 grupos, 2/3/3/3 por grupo e 0/0/1/2 iscas; 2º ano (5–8) 2 grupos, 3/4/4/4 por grupo e 2/2/3/3 iscas; 3º ano (9–12) 3 grupos, 2/3/3/3 por grupo e 1/1/2/3 iscas. Vagas pelo `buildSlots` automático (4 por círculo, até 8 fora). O banco antigo (`THEMES_LEGACY`), o layout sobreposto (`getCircleLayoutLegacy`) e `generateChallengeLegacy` ficam no arquivo sem uso; as cores de mistura permanecem no código mas não aparecem. A descrição abaixo sobre interseções, mistura de cores e `SLOT_LAYOUT` descreve o comportamento anterior.

**Pasta:** `Qual e o Grupo/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Classificação e Diagramas de Venn
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `qual-e-o-grupo`)

#### Descrição

Evolução de "Organiza Tudo" para múltiplas características simultâneas: um diagrama de Venn de 2 ou 3 círculos (conforme a trilha) é desenhado como bambolês sobre um tapete claro: só o contorno, em traço grosso nas cores primárias vibrantes (vermelho, amarelo, azul). O trecho do traço que passa por dentro de outro bambolê ganha a cor da mistura (vermelho + amarelo = laranja, vermelho + azul = roxo, amarelo + azul = verde; dentro dos outros dois = marrom), feito com `clipPath` em `renderVennSvg()`. Fundo: piso de sala de aula em lajotas, com carteiras e material escolar vistos de cima nas laterais (`.classroom-desks`, só em telas ≥1180 px; duas carteiras inteiras por lado, terminando na altura do botão VERIFICAR). No desktop/laptop (≥900×560), a atividade fica num quadro (`.activity-board`): enunciado e legenda no topo, diagrama à esquerda e opções em 2 colunas à direita; em telas menores o fluxo continua em coluna (diagrama, bandeja de opções, botão). Os cards só podem ser soltos em vagas fixas (tracejadas): `buildSymmetricSlots()` monta um arranjo simétrico fixo (`SLOT_LAYOUT`): região de um bambolê só — 4 vagas em arco no meio da faixa; com 2 bambolês, o cruzamento tem 4 vagas em losango e há 8 vagas fora (arco espelhado de cada lado); com 3 bambolês, 2 vagas lado a lado em cada cruzamento de dois, 3 em triângulo no centro e 6 fora (2 em cada reentrância). Se o arranjo não couber (ex.: layout dos bambolês alterado), `buildSlots()` calcula as vagas automaticamente. Ao soltar, o card encaixa na vaga livre mais próxima (`nearestFreeSlot`, que fica destacada em laranja durante o arraste); longe de qualquer vaga, volta para as opções. O sorteio dos itens respeita a capacidade de cada região. Com 3 bambolês, o layout usa raio 150 e distância 135 entre centros, para caberem 2 vagas em cada cruzamento de dois. O jogador arrasta itens de uma bandeja para a região correta do diagrama, entre 7 temas possíveis (animais, frutas/vegetais, transportes, esportes, clima, material escolar, espaço), cada um com objetos-isca que não pertencem a nenhum círculo.

#### Mecânicas

##### Layout Geométrico dos Círculos (2 ou 3)

```js
function getCircleLayout(circleCount) {
    const cx = 210, cy = 190;
    if (circleCount === 2) {
        const r = 125, d = 105;
        return [
            { cx: cx - d / 2, cy: cy, r },
            { cx: cx + d / 2, cy: cy, r }
        ];
    }
    const r = 110, d = 110;
    const h = d * Math.sqrt(3) / 2;
    return [
        { cx: cx - d / 2, cy: cy - h / 3, r },
        { cx: cx + d / 2, cy: cy - h / 3, r },
        { cx: cx, cy: cy + 2 * h / 3, r }
    ];
}
```

##### Determinação de Região por Distância Euclidiana

Cada item carrega um vetor de tags booleanas (pertence/não pertence a cada círculo do tema). A região onde o item foi solto é calculada verificando em quais círculos o ponto cai dentro do raio, e comparada com o vetor esperado.

```js
function computeRegion(pt, circles) {
    return circles.map(c => Math.hypot(pt.x - c.cx, pt.y - c.cy) <= c.r);
}

function verifyDiagram() {
    items.forEach(item => {
        let itemCorrect;
        if (item.location !== 'placed') {
            itemCorrect = false;
        } else {
            const region = computeRegion({ x: item.x, y: item.y }, currentCircles);
            const expected = item.tags.slice(0, currentCircles.length);
            itemCorrect = region.every((v, i) => v === expected[i]);
        }
        item.feedback = itemCorrect ? 'correct' : 'wrong';
    });
}
```

##### 7 Temas com Itens e Isca Pré-Anotados

Cada tema define rótulos por círculo e uma lista de itens com um vetor `tags` de booleanos correspondente; itens com todas as tags `false` funcionam como isca (não pertencem a nenhum grupo).

```js
const THEMES = [
    {
        labels: ['Voa', 'Tem 4 patas', 'Vive na água'],
        items: [
            { icon: '🦆', tags: [true, false, true] },
            { icon: '🐧', tags: [false, false, true] },
            // ...
            { icon: '🐌', tags: [false, false, false] } // isca
        ]
    },
    // + Frutas/Vegetais, Transportes, Esportes, Clima, Material Escolar, Espaço
];

const CIRCLE_COUNT_BY_BLOCK = [2, 2, 3, 3];
const ITEM_COUNT_BY_BLOCK = [6, 8, 9, 11];
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (legenda de cores + diagrama SVG + bandeja de itens arrastáveis) → modal de resultado → `screen-tracks`.

---

## Pedagogia

> **Atualização 14/12/2026 (sem interseção):** classificação em grupos disjuntos (sem união): círculos separados e itens que não combinam ficam fora. Rótulos em MAIÚSCULAS e simples ("SERVE PARA ESCREVER", "VIVEM NA ÁGUA"). Calibragem por ano: 1º ano (trilhas 1–4) 2 grupos com 4 a 6 objetos e até 2 iscas; 2º ano (5–8) 2 grupos com 8 a 11 objetos e 2–3 iscas; 3º ano (9–12) 3 grupos com 7 a 12 objetos e 1–3 iscas. Os textos abaixo sobre interseções referem-se à versão anterior; os indicadores de interseção deixam de se aplicar (restam região de cada grupo e exterior).

**Entrada sugerida:** 2º–5º ano, com explicação inicial das regiões do diagrama.

**Benefícios e avaliação:** classificar por atributos simultâneos, reconhecer interseções e identificar elementos que não pertencem aos grupos. Pode desenvolver justificativas com “e”, “não” e “pertence a”.

**Progressão efetiva:** dois círculos nos blocos 1–2 e três nos blocos 3–4; pedidos de 6, 8, 9 e 11 itens, limitados pelo tamanho do banco temático. Temas são sorteados. A dificuldade depende também de quantas interseções e itens externos foram efetivamente apresentados.

**Indicadores individuais:**

- **[E] A1 por região exclusiva, interseção dupla, tripla e exterior**, unidade: objeto classificado.
- **[E] Atributos omitidos ou acrescentados na região escolhida**, comparando pertencimentos esperados e selecionados.
- **[M] Justificativa de um item em interseção e de outro fora dos grupos**, verificando coordenação de critérios.

**Limite:** revisar as etiquetas semânticas dos objetos e distinguir erro conceitual de soltura perto da borda. O tema pode introduzir conhecimento de mundo não igualmente familiar a todos.

**Base local:** `Qual e o Grupo/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual tema, quantidade de círculos, rótulos e critérios de pertencimento foram apresentados?
- Quais objetos foram sorteados e qual vetor de pertencimento de cada um?
- Qual região correta por objeto: grupo exclusivo, interseção dupla/tripla ou exterior?
- Qual geometria dos círculos e quantidade real de itens, incluindo itens que não pertencem a nenhum grupo?

**Dados da tentativa**

- Qual objeto foi colocado em qual posição e qual vetor de pertencimento resulta dessa posição?
- Na verificação, o objeto estava colocado ou ainda na bandeja?
- O vetor escolhido corresponde ao esperado? Quais atributos foram acrescentados ou omitidos?
- Houve reposicionamento e qual proximidade da soltura às bordas dos círculos?
- Quais objetos estavam corretos em cada verificação e quando o diagrama inteiro foi concluído?

**Unidade e limite:** arrastar/selecionar é ação de construção; a verificação avalia o conjunto. Não confundir objeto ainda não colocado com objeto intencionalmente colocado no exterior. Proximidade à borda ajuda a distinguir erro de gesto de interpretação.

**Base local:** `Qual e o Grupo/main.js` (`computeRegion`, `verifyDiagram`).
