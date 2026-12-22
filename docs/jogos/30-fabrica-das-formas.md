# Ficha do jogo — Fábrica das Formas

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Fabrica das Formas/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-RoboBraco.png`; objetos da capa/trilhas: conveyor → HY-Esteira.png; robot-arm → HY-RoboBraco.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/30-fabrica-das-formas.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:883, jogos-pedagogia.md:650, telemetria.md:802

## Mecânica e implementação

> Atualização 14/12/2026: o avanço de 900 ms (`advanceTimer`) é cancelado ao sair do gameplay.

> Layout/tema (14/12/2026): gameplay tematizado como fábrica. Fundo `HY-Cenario-Fabrica-Fundo.png` no body durante o jogo; a cadeia (formas, espaços tracejados e setas SVG roxas entre cada etapa) pousa sobre a esteira `HY-Cenario-Fabrica-Esteira-Tile.png` (repeat-x, topo da lona a 15% da altura; altura proporcional a `--k`); o painel cinza antigo foi removido. `fitChain()` escala tudo por `--k` (0,45 a 2,6, por largura e altura; em tela estreita aceita 2 linhas). Braço `HY-Fabrica-Braco-Robo.png` pende do alto, atrás das formas, com a garra no próximo espaço vazio (desce ao acertar; some se o espaço estiver em linha quebrada). Bandeja na faixa inferior (90% da largura, cards até 280 px; 3+2 no celular), com ícones PNG (fallback emoji/cor) e fundos por tipo: Aumentar/Diminuir roxo `#9b6bf2` com ícone em círculo branco e rótulo branco; cores em tom claro da própria cor. Instrução em pílula branca com texto roxo ("PARA OS"). Cadeia e bandeja ficam num único painel de chapa de metal opaco (CSS puro: gradiente escovado, rebites e borda listrada amarelo/preto de 12 px), que cobre os canos do fundo; a esteira ocupa a largura do painel e a garra para ~8 px acima do espaço (posição convertida por CSS zoom e recalculada após o layout assentar).

**Pasta:** `Fabrica das Formas/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Atributos e Transformações (Tamanho/Cor)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `fabrica-das-formas`)

#### Descrição

Uma "linha de montagem" mostra uma corrente de 4 a 6 figuras da mesma forma, cada uma diferindo da anterior em tamanho e/ou cor. O jogador arrasta cards de ação ("Aumentar", "Diminuir", cores) para os espaços entre as figuras, descrevendo a transformação correta. Esta implementação também serve de referência para o padrão de drag-and-drop via Pointer Events reutilizado em outros jogos da sessão.

#### Mecânicas

##### Geração da Corrente com Cards Obrigatórios por Espaço

Cada transição decide se muda tamanho, cor ou ambos (conforme a chance por nível de dificuldade), evitando crescer além do maior tamanho ou encolher abaixo do menor.

```js
function generateChain() {
    const tier = tierForTrack(currentTrack);
    const numShapes = chainLengthForTier(tier);
    const twoAttrChance = twoAttrChanceForTier(tier);
    const shapeType = SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)];

    const states = [{ size: Math.floor(Math.random() * 3), color: Math.floor(Math.random() * 3) }];
    const requiredCardsPerBlank = [];

    for (let i = 1; i < numShapes; i++) {
        const prev = states[states.length - 1];
        const canGrow = prev.size < 2;
        const canShrink = prev.size > 0;
        const twoAttrs = Math.random() < twoAttrChance && (canGrow || canShrink);
        // ... decide changeSize/changeColor e empurra os ids exigidos em `required`
        states.push(next);
        requiredCardsPerBlank.push(required);
    }
    return { shapeType, states, requiredCardsPerBlank };
}
```

##### Drag and Drop via Pointer Events (padrão de referência)

Clique sem mover vira seleção por clique; um movimento real cria um "fantasma" que segue o ponteiro e, ao soltar, verifica o elemento embaixo dele via `elementFromPoint`.

```js
function startPointerDrag(e, sourceEl, cardId) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { sourceEl.setPointerCapture(e.pointerId); } catch (err) { /* ignora se nao suportado */ }
    pointerDrag = { pointerId: e.pointerId, cardId, sourceEl, ghostEl: null, startX: e.clientX, startY: e.clientY, moved: false };
    sourceEl.addEventListener('pointermove', onPointerDragMove);
    sourceEl.addEventListener('pointerup', onPointerDragEnd);
    sourceEl.addEventListener('pointercancel', onPointerDragCancel);
}

function onPointerDragEnd(e) {
    if (!pointerDrag || e.pointerId !== pointerDrag.pointerId) return;
    const drag = pointerDrag;
    cleanupPointerDrag();
    if (drag.moved) {
        const dropSlot = findSlotAtPoint(e.clientX, e.clientY);
        if (dropSlot) tryPlaceCard(parseInt(dropSlot.dataset.blankIdx, 10), drag.cardId);
    } else {
        selectedCardId = selectedCardId === drag.cardId ? null : drag.cardId;
        updateTraySelection();
    }
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (corrente de figuras com espaços + bandeja de cards arrastáveis) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano, com expansão para explicações mais formais.

**Benefícios e avaliação:** identificar atributos que mudam e representar uma transformação por comandos. Favorece pensamento relacional: comparar estados e descrever o que aconteceu entre eles.

**Progressão efetiva:** cadeias de 4, 5 e 6 figuras em blocos de quatro trilhas. No fácil muda um atributo; no médio e difícil a chance de mudar cor e tamanho simultaneamente é de 40% e 60%.

**Indicadores individuais:**

- **[E] A1 por transição de cor, tamanho ou ambos**, unidade: conjunto de comandos de uma lacuna.
- **[E] Omissões de um atributo ÷ transições com duas mudanças**.
- **[M] Descrição verbal ou criação de uma transformação equivalente**, verificando uso de aumentar, diminuir e mudar cor.

**Limite:** contar cada cartão como um desafio completo distorce a comparação entre transições simples e duplas. Registrar também a solução da lacuna inteira.

**Base local:** `Fabrica das Formas/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual cadeia de figuras foi apresentada, com forma, cor e tamanho de cada estado?
- Quais transições/lacunas precisam de comandos e quais atributos mudam em cada uma?
- Quais cartões de comando foram oferecidos e quais combinações resolvem cada lacuna?
- Quantas transições envolvem apenas um atributo ou cor e tamanho simultaneamente?

**Dados da tentativa**

- Qual cartão foi colocado em qual lacuna e quais comandos já estavam nela?
- A ação é compatível com a transformação? Qual atributo foi omitido ou alterado indevidamente?
- Houve retirada, substituição ou cancelamento de cartão?
- Quando cada lacuna e a cadeia inteira foram concluídas? Quantas tentativas por transição?

**Unidade e limite:** cartão é ação parcial; uma lacuna com duas mudanças pode exigir mais de um comando. Registrar combinação inteira para comparar transições.

**Base local:** `Fabrica das Formas/main.js`.

---
