# Ficha do jogo — Mapa da Ilha do Tesouro

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Mapa da Ilha do Tesouro/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-MapaTesouro.png`; objetos da capa/trilhas: island → HY-MapaTesouro.png; treasure → HY-BauTesouro.png; palm → HY-Palmeira.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/26-mapa-da-ilha-do-tesouro.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:539, jogos-pedagogia.md:576, telemetria.md:707

## Mecânica e implementação

**Pasta:** `Mapa da Ilha do Tesouro/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Coordenadas e Orientação Espacial
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `mapa-ilha-tesouro`)

#### Descrição

Mapa de tesouro num grid 6x6 com letras (linhas) e números (colunas). Nos desafios 1-3, o jogo mostra o emoji-alvo e o jogador deve clicar na célula certa do mapa e depois completar a coordenada (letra OU número, sorteado qual falta) digitando no teclado. Nos desafios 4-5 ("Rota do Pirata"), muda para um grid 8x8: um pirata aparece em uma célula aleatória, uma rota até um destino é sorteada e descrita como uma sequência de "cards de passo" (quantidade de casas + seta de direção); o jogador escolhe, entre 3 emojis, qual está esperando no destino da rota.

#### Mecânicas

##### Geração da Rota como Segmentos Ortogonais Sem Revisitar Células

A rota é construída segmento a segmento: em cada passo sorteia uma direção (nunca igual à anterior, para sempre haver uma curva) e um comprimento de 1 a 3 casas, testando se o trecho fica dentro do grid e não passa por cima de nenhuma célula já usada.

```js
function generateRoutePath(segmentCount) {
    const start = {
        row: Math.floor(Math.random() * ROUTE_GRID_SIZE),
        col: Math.floor(Math.random() * ROUTE_GRID_SIZE)
    };
    const path = [start];
    const segments = [];
    let lastDir = null;

    for (let s = 0; s < segmentCount; s++) {
        const dirNames = HY.shuffle(Object.keys(ROUTE_DIRS).filter(d => d !== lastDir));
        let placed = false;

        for (const dir of dirNames) {
            const lengths = HY.shuffle([1, 2, 3]);
            for (const len of lengths) {
                const cells = [];
                let { row, col } = path[path.length - 1];
                let valid = true;
                for (let step = 0; step < len; step++) {
                    row += ROUTE_DIRS[dir].dr;
                    col += ROUTE_DIRS[dir].dc;
                    const outOfBounds = row < 0 || row >= ROUTE_GRID_SIZE || col < 0 || col >= ROUTE_GRID_SIZE;
                    const revisited = path.some(p => p.row === row && p.col === col) || cells.some(p => p.row === row && p.col === col);
                    if (outOfBounds || revisited) { valid = false; break; }
                    cells.push({ row, col });
                }
                if (valid) {
                    path.push(...cells);
                    segments.push({ dir, length: len });
                    lastDir = dir;
                    placed = true;
                    break;
                }
            }
            if (placed) break;
        }
        if (!placed) return null;
    }
    return { path, segments };
}
```

##### Reaproveitamento dos Ícones do Mapa da Trilha

Em vez de sortear um novo pool de emojis para a rota, o desafio reaproveita os mesmos ícones já usados no mapa 6x6 daquela trilha, mantendo consistência visual entre desafios da mesma sessão.

```js
const iconPool = mapIcons.map(m => m.icon);
const decorativeExtra = 1 + Math.floor(currentTrack / 4);
const chosenIconCount = Math.min(iconPool.length, 3 + decorativeExtra);
const chosenIcons = HY.rand.pick(iconPool, chosenIconCount);
```

##### Coordenada com Parte Sorteada para Ficar em Branco

A cada desafio de mapa, sorteia-se se a lacuna a completar é a letra da linha ou o número da coluna, capturando a tecla digitada diretamente via `keydown`.

```js
function onKeyDown(e) {
    if (!awaitingCoordInput) return;
    let typed, correct;
    if (missingPart === 'letter') {
        if (!/^[a-fA-F]$/.test(e.key)) return;
        typed = e.key.toUpperCase();
        correct = LETTERS[currentTarget.row];
    } else {
        if (!/^[1-6]$/.test(e.key)) return;
        typed = e.key;
        correct = String(currentTarget.col + 1);
    }
    checkCoordAnswer(typed === correct, typed);
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` (grid de 12 trilhas) → `screen-game`, que alterna internamente entre `.game-layout` (mapa 6x6 + coordenada, desafios 1-3) e `#route-challenge` (grid 8x8 + barra de passos + 3 respostas, desafios 4-5) → modal de resultado com estrelas → volta para `screen-tracks`.

#### Layout e tema (21/12/2026)

- **Área de interação ampliada:** a grade (6x6 nos desafios 1-3 e 8x8 na Rota do Pirata) ocupa quase toda a altura útil abaixo da faixa do topo. O lado da grade é a variável CSS `--grid`, definida em `#screen-game` como o menor valor entre a altura livre (`100dvh − --hy-band − 3,5% − folga`), a largura livre (95% − coluna lateral) e 820 px. Células, ícones (PNG com 9% de respiro e emojis sem arte em `--grid × 0,105`), rótulos A–F/1–6, X de célula encontrada e cartão do alvo derivam de `--grid` ou da largura da coluna lateral (`--side`), por isso crescem juntos. As colunas usam `minmax(0,1fr)` para um emoji grande não deformar a grade. Medidas de referência: em 1920×916, grade de 720 px e painel de 455→1465 × 108→882; em 1366×768, grade de 587 px; em 390×844, grade de 339 px.
- **Desktop (largura > 760 px):** grade à esquerda e coluna lateral à direita com o cartão "Encontre no mapa:" (ícone grande), o painel da coordenada e um pino de mapa decorativo. Na rota, a coluna lateral tem o enunciado, os cards de passo e as 3 respostas.
- **Celular (≤ 760 px):** o cartão do alvo e o painel da coordenada ficam lado a lado acima da grade; na rota, o enunciado fica acima da grade e os passos e as respostas, abaixo.
- **Tema praia/ilha do tesouro:** o fundo degradê foi desativado (comentado). O cenário fixo `.island-scene`, que aparece atrás da capa, da seleção de trilhas e do gameplay, tem céu, mar com ondas, espuma da arrebentação e areia texturizada (CSS/SVG inline). Os enfeites ficam nas laterais: navio pirata, ilha do tesouro, palmeiras, barril, âncora, caranguejo, concha, coco, tartaruga, baú, moedas e garrafa de moedas (PNGs de `assets/image/Assets/` via `data-hy-file`). No celular, só os dos cantos aparecem.
- **Painel sólido:** a grade fica sobre `.treasure-map`, um pergaminho com moldura de madeira, contorno tracejado e sombra. As células são de areia com borda marrom, e o cartão do alvo é branco com borda laranja. A capa usa `.cover-card` e a seleção de trilhas usa `.tracks-board`, ambos em pergaminho sólido. No celular, a seleção mostra 3 colunas para caber sem rolagem.
- O X da célula encontrada passou de `::after` para `::before`, porque o `::after` é usado pela arte PNG da camada visual e escondia o X nas células com imagem.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano, com familiarização com linhas, colunas e direções.

**Benefícios e avaliação:** localizar posições numa malha, articular dois referenciais e executar instruções de deslocamento. Observa leitura de coordenadas e acompanhamento de percursos.

**Progressão efetiva:** localização em grade 6×6 com distratores decorativos de 2 a 15. Nos dois últimos desafios de cada trilha há rota em grade 8×8; o número de segmentos passa de 2 para 5 em blocos de três trilhas.

**Indicadores individuais:**

- **[E] A1 do componente letra e do componente número**, unidade: coordenada solicitada.
- **[E] Erros de linha versus coluna**, registrando posição escolhida e alvo.
- **[E] A1 do destino da rota por número de segmentos e direções**, sem confundir com localização direta.
- **[M] Descrição oral do percurso**, verificando uso de referências espaciais.

**Limite:** mais figuras aumentam busca visual, não necessariamente o conceito de coordenada.

**Base local:** `Mapa da Ilha do Tesouro/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio — coordenadas**

- Qual a dimensão da malha, seus rótulos de linhas/colunas e os ícones nas células?
- Qual ícone/célula é o alvo e qual a coordenada correta?
- Qual componente da coordenada ficou em branco: letra da linha ou número da coluna?
- Quais pistas e elementos decorativos foram apresentados?

**Dados da tentativa — coordenadas**

- Qual célula o jogador selecionou e qual componente digitou?
- A localização e o preenchimento estão corretos? Registrar linha e coluna separadamente.
- Qual a diferença entre posição escolhida e alvo? Houve troca dos referenciais?

**Dados do desafio — rota**

- Qual malha, ponto inicial, sequência de direções e comprimentos dos segmentos foram apresentados?
- Qual percurso e destino corretos e quais ícones de resposta foram oferecidos?

**Dados da tentativa — rota**

- Qual ícone de destino foi escolhido e a resposta está correta?
- Quantas escolhas ocorreram e quais alternativas estavam eliminadas?

**Unidade e limite:** localizar uma coordenada e inferir destino de rota são modalidades distintas; registrar a modalidade de cada desafio.

**Base local:** `Mapa da Ilha do Tesouro/main.js`.

---
