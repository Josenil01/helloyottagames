# Ficha do jogo — Gráfico em Ação

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Grafico em Acao/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Grafico.png`; objetos da capa/trilhas: food-apple → HY-Maca.png; food-banana → HY-Banana.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/28-grafico-em-acao.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:719, jogos-pedagogia.md:613, telemetria.md:760

## Mecânica e implementação

**Ajuste de prancheta e pizza (15/12/2026):** desktop (>=900x500): coluna esquerda = "Elementos" + botão VERIFICAR logo abaixo (o `#verify-btn` agora fica em `.col-scene`; no mobile `.col-scene` vira `display:contents` e o VERIFICAR vai ao fim da pilha por `order`). Os cards "Por tipo"/"Por cor" esticam até a base da prancheta, com células, símbolos (`--track-icon` = 1,15 x célula), círculos de cor, pizza e legenda maiores (variáveis `--track-cell`, `--pie-size`, `--swatch`, limitadas por altura e por largura da prancheta, máx. 1700px). Figuras dos gráficos aparecem sozinhas, símbolo escuro, sem fundo colorido (legenda da pizza por tipo usa `.legend-swatch.plain`); legendas por cor mantêm o círculo. Pizza: o jogador escolhe a figura/cor na legenda (`selectedCat`, `handleSwatchClick`) e arrasta (pointer events, mouse e toque) sobre a pizza; as fatias da categoria enchem em sequência a partir do fim das categorias anteriores (`pieSegments`), a quantidade vem do ângulo do ponteiro (`pieCountFromPointer`), soltar fixa; clique simples na última fatia da categoria remove uma. `values[key]` continua sendo a fonte da verificação (`handleVerify` inalterado). Atribuição fatia a fatia (`handleWedgeClick`/`handleSwatchClickLegado`) foi desativada.

**Layout e visual (15/12/2026):** desktop/laptop (>=900x500) em prancheta única (painel sólido creme #fffdf7, borda #5b6b8c 4px, clipe CSS, folha quadriculada sutil) sob o enunciado em pílula branca/roxa: coluna esquerda 40% com a área dos elementos (ícones até 96 px) e coluna direita 60% com os gráficos "Por tipo" e "Por cor" lado a lado e VERIFICAR abaixo, divididas por linha tracejada; sem rolagem. Celular (<900px): tudo empilhado, com rolagem na tela de jogo. Fundo: `../assets/image/Assets/HY-Cenario-Escritorio-Fundo.png` com o degradê azul->ciano como fallback. Células, pizza e linha usam cores de contraste sobre painel claro (#5b6b8c / #2b3a67). Tamanhos via variáveis CSS `--track-cell`, `--track-icon`, `--pie-size`, `--swatch`, `--scene-item`.
**Pasta:** `Grafico em Acao/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Leitura e Construção de Gráficos
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `grafico-em-acao`)

#### Descrição

Uma "cena" de itens espalhados (ex: roupas de cores variadas) é exibida, e o jogador deve montar dois gráficos com a contagem correta — um por tipo de item, outro por cor. O tipo de gráfico muda por bloco de trilhas: barra vertical (1-3), barra horizontal (4-6), pizza (7-9) e gráfico de linha (10-12).

#### Mecânicas

##### Tabela de Contingência Consistente entre os Dois Gráficos

Os totais "por tipo" e "por cor" precisam ser compatíveis com o mesmo conjunto de itens da cena. Uma partição aleatória gera os totais de cada eixo, e uma tabela de contingência distribui os itens de forma que ambas as somas fechem exatamente.

```js
function randomPartition(total, parts, min, max) {
    const arr = new Array(parts).fill(min);
    let remaining = total - min * parts;
    let guard = 0;
    while (remaining > 0 && guard < 10000) {
        const idx = Math.floor(Math.random() * parts);
        if (arr[idx] < max) { arr[idx]++; remaining--; }
        guard++;
    }
    return arr;
}

function buildContingencyTable(rowSums, colSums) {
    const rows = rowSums.length, cols = colSums.length;
    const table = Array.from({ length: rows }, () => new Array(cols).fill(0));
    const cs = colSums.slice();
    const rowOrder = HY.shuffle(rowSums.map((_, i) => i));
    rowOrder.forEach(r => {
        let remaining = rowSums[r];
        const colOrder = HY.shuffle(cs.map((_, i) => i));
        colOrder.forEach(c => {
            if (remaining <= 0) return;
            const take = Math.min(remaining, cs[c]);
            if (take > 0) { table[r][c] += take; cs[c] -= take; remaining -= take; }
        });
    });
    return table;
}
```

##### Gráfico de Pizza com Matemática Polar

Cada fatia é desenhada como um `path` SVG usando conversão de coordenadas polares para cartesianas.

```js
function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function wedgePath(cx, cy, r, startAngle, endAngle) {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}
```

##### Overlay de Linha Calculado a Partir das Posições Renderizadas

No gráfico de linha, os pontos não são calculados matematicamente — a posição de cada "bolinha" é lida do DOM já renderizado (`getBoundingClientRect`) e usada para desenhar as linhas de conexão num `<svg>` sobreposto.

```js
function drawLineOverlay(container, key) {
    const row = container.querySelector('.track-row');
    const cols = [...row.querySelectorAll('.track-col')];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    row.appendChild(svg);

    const points = [];
    cols.forEach((col, i) => {
        const val = values[key][i];
        if (val <= 0) return;
        const dot = col.querySelector('.cell.dot-active');
        if (!dot) return;
        const dotRect = dot.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        points.push({ x: dotRect.left - rowRect.left + dotRect.width / 2, y: dotRect.top - rowRect.top + dotRect.height / 2, color: panels[key][i].color });
    });
    // ... desenha <line> entre pontos consecutivos e um <circle> em cada ponto
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (cena de itens + 2 painéis dependentes do `chartType` da trilha) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano; setores e linhas exigem discussão específica da representação.

**Benefícios e avaliação:** contar itens, classificar por dois critérios e representar frequências. Ajuda a observar a passagem de uma coleção para registros gráficos, conservando o total.

**Progressão efetiva:** barras verticais em 1–3, horizontais em 4–6, setores em 7–9 e linhas em 10–12. Dentro de cada bloco a coleção cresce de 6–8 para 10–14 itens. Trocar de representação não é, por si, uma escala linear de dificuldade.

**Indicadores individuais:**

- **[E] A1 por frequência de categoria**, unidade: valor/categoria; separar contagem por tipo e por cor.
- **[E] Erro absoluto por categoria e diferença entre soma informada e total da cena**.
- **[E] A1 por representação gráfica**, controlando número de itens e categorias.
- **[M] Leitura de maior/menor frequência e justificativa do gráfico escolhido**.

**Limite pedagógico:** ligar categorias nominais por uma linha pode sugerir continuidade inexistente. Não interpretar o desempenho nesse modo como leitura de tendências temporais; discutir quando barras, setores ou linhas são adequados.

**Base local:** `Grafico em Acao/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual cena foi gerada: objetos, tipos, cores e total de itens?
- Quais categorias e frequências corretas por tipo e por cor?
- Quais painéis, representação gráfica, orientação, escala e valores permitidos foram apresentados?
- Qual configuração inicial de cada categoria/campo e qual relação há entre os painéis?

**Dados da tentativa**

- Qual categoria de qual painel foi alterada, de qual valor para qual valor?
- Qual conjunto de frequências estava preenchido no momento da verificação?
- Quais frequências estavam corretas e quais diferenças assinadas/absolutas em relação ao gabarito?
- A soma informada corresponde ao total da cena? Os dois painéis foram completados?
- Quantas alterações e verificações ocorreram até a solução?

**Unidade e limite:** ajustes exploratórios não equivalem a submissões. Registrar resultados por categoria e a verificação global. O modo de linhas usa categorias; não presumir tarefa de tendência temporal.

**Base local:** `Grafico em Acao/main.js`.

---
