# Ficha do jogo — O Caminho Mais Rápido

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `O Caminho Mais Rapido/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-PinoDeMapa.png`; objetos da capa/trilhas: house → HY-Casa1.png; road → HY-Estrada.png; car → HY-Carro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/36-o-caminho-mais-rapido.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1372, jogos-pedagogia.md:773, telemetria.md:943

## Mecânica e implementação

> Atualização 15/12/2026 (tematização vila): pessoa e casa agora são PNGs (`HY-Menino/Menina1-3.png`, `HY-Casa1-3.png`, 76 px) sobre um aro da cor do personagem (a cor continua a pista nos desafios multi-personagem; abas mostram a pessoa com sublinhado colorido). Arestas desenhadas como ruas (3 camadas SVG: borda de terra, asfalto, faixa central tracejada) e nós como cruzamentos com a letra. Fundo `HY-Cenario-Vila-Fundo.png` (cover, gradiente de fallback); mapa em painel sólido de gramado com borda de cerca de madeira; capa e seleção em cartões sólidos; contêiner em 95% do viewport, sem rolagem (grade de trilhas em 3 colunas no celular). Regras, ids e verificação do caminho inalterados.

> Atualização 21/12/2026 (viadutos, validação do tabuleiro e chegada em casa):
> - **Viadutos:** onde duas estradas se cruzam fora de um nó (`findCrossings`, interseção própria de segmentos; arestas que compartilham nó são ignoradas), a estrada de cima ganha uma pontezinha em SVG (`svgViaductsHtml`): grupo girado no ângulo da aresta, centrado na interseção, com 54 px de comprimento (2,25 pistas), pista de 30 px, muretas bege com contorno marrom-escuro, postes cinza-claros e sombra sobre a estrada de baixo. A estrada de cima é a de maior índice na lista ordenada de arestas (i, depois j); só troca se essa não tiver espaço e a outra tiver. A linha colorida do caminho segue por cima do viaduto. É decorativo (`pointer-events:none`), fica abaixo dos nós e só é desenhado se couber inteiro (`fits`), longe de nós e de outros viadutos.
> - **Regras do tabuleiro (`validateBoard`, rodada em toda geração):** nós a pelo menos 56 px entre centros; ângulo mínimo de 30° entre estradas do mesmo nó; estrada a pelo menos 41 px (raio do nó + meia pista + 14) de qualquer nó que não seja dela; cruzamento a pelo menos 57 px de qualquer nó, com ângulo de cruzamento de pelo menos 30°, espaço para o viaduto inteiro e a pelo menos 80 px de outro cruzamento; sprites de pessoa e casa sem sobrepor nós, estradas (folga 6 px), viadutos, outros sprites e borda do painel. As mesmas regras valem na geração das arestas (`edgeGeometryOk` dentro de `edgeIsValid`), e `generateNodePositions` não desce abaixo de 56 px. Se o tabuleiro sorteado falhar, sorteia de novo (`generateGraph` até 60 grafos; carga do desafio até 12 tabuleiros no caminho único e 8 no multi-personagem, sprites incluídos). Fallback: o tabuleiro com menos violações, sem desenhar viadutos que não cabem. Com `?debug` na URL, violações aparecem em `console.warn`; a última lista fica em `window.__lastBoardViolations`.
> - **Causa do bug corrigido** (viaduto colado no nó D e casa sobre o nó): o gerador aceitava, no fallback, arestas quase colineares e estradas rentes a nós alheios; o cruzamento era detectado sem margem em pixels e o viaduto era encolhido em vez de descartado; e `layoutMarkersOnGrass` aceitava a posição "menos pior" sem grama livre.
> - **Chegada em casa:** após o acerto (`HY.score.correct()` imediato), cada personagem percorre o caminho traçado, nó a nó, com velocidade constante e duração total de 1,5 a 2,5 s (`playArrivalAnimation`; no multi-personagem, todos ao mesmo tempo). Na casa, ela achata, estica e sobe 10 px em 750 ms, o personagem encolhe e some atrás dela, e a casa volta ao tamanho normal. Depois disso, `scheduleAdvance(250)` chama `HY.transition.next`. Cliques em nós, Recomeçar e abas ficam travados (`answerLocked`). Voltar ou um novo desafio cancelam a animação (`cancelArrivalAnimation`).
> - **Simulação headless:** 2.160 tabuleiros (12 trilhas × 60 × 3 telas; 1/3 multi-personagem), com 0 violações, 0 sobreposições de sprite em checagem independente, viadutos = cruzamentos (1.577 / 1.446 / 528) e geração mais lenta de 683 ms (celular, trilhas multi de 4 personagens).

> Atualização 21/12/2026 (grama): personagens e casas nunca ficam sobre estrada. `layoutMarkersOnGrass` testa candidatos em volta do nó (ângulos de 6° começando por baixo, distâncias crescentes de 4 em 4 px) e fica com o primeiro cuja área do sprite (raio 32 + margem) está livre de todas as estradas (meia-largura 12), de todos os nós, dos outros sprites e dentro do painel; se o grafo for denso demais, reduz o sprite por escala (0,85 a 0,48). Uma linha pontilhada da cor do aro liga o nó ao sprite (`markerPinSvg`). No multi-personagem todos os sprites são dispostos juntos. Simulação: 0 sobreposições em 2.700 sprites (12 trilhas, 1920×870, 1366×768 e 390×844; só no celular 114 de 900 usam escala menor).

> Atualização 14/12/2026: as duas verificações travam a resposta após o acerto (antes o clique duplo no multi-personagem pontuava duas vezes); avanço cancelado ao sair.

**Pasta:** `O Caminho Mais Rapido/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Grafos e Menor Caminho
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `caminho-mais-rapido`)

#### Descrição

Um grafo gerado proceduralmente (6 a 12 nós, letras como identificadores) é exibido em SVG. Nos desafios 1-3, o jogador clica em nós vizinhos para traçar o caminho mais curto de uma pessoa até uma casa. Nos desafios 4-5, 2 a 4 personagens (abas coloridas) precisam cada um traçar seu próprio menor caminho, todos passando obrigatoriamente pelo mesmo nó — o jogador então digita a letra desse nó de cruzamento. É o jogo mais complexo geometricamente da sessão: usa geração de layout com distância mínima entre nós, ângulo mínimo entre arestas do mesmo nó e um algoritmo de "hub primeiro" para garantir múltiplos caminhos disjuntos.

#### Mecânicas

##### Ângulo Mínimo Entre Arestas do Mesmo Nó

Duas arestas quase paralelas saindo do mesmo nó confundiriam visualmente o jogador sobre para onde uma linha realmente vai. Toda nova aresta é validada contra esse ângulo mínimo antes de ser aceita.

```js
const MIN_EDGE_ANGLE_DEG = 30;

function violatesAngle(nodes, adjacency, nodeIdx, candidateIdx, minAngleDeg) {
    const node = nodes[nodeIdx];
    const candidateAngle = angleDeg(node, nodes[candidateIdx]);
    for (const neighborIdx of adjacency[nodeIdx]) {
        const existingAngle = angleDeg(node, nodes[neighborIdx]);
        let diff = Math.abs(candidateAngle - existingAngle);
        if (diff > 180) diff = 360 - diff;
        if (diff < minAngleDeg) return true;
    }
    return false;
}
```

##### Construção "Hub Primeiro" para Caminhos Disjuntos

Garantir que um nó suporte K caminhos disjuntos que passam por ele (2 arestas por personagem) é fácil quando esse nó ainda não tem nenhuma aresta — mas quase impossível se tentado depois que o grafo já está denso e o espaço angular ao redor do nó já foi ocupado. Por isso as arestas do hub são criadas primeiro, num grafo vazio, e o resto do grafo é construído em volta delas.

```js
function connectHubFirst(nodes, adjacency, hub, minDegree, minAngleDeg) {
    const others = HY.shuffle(Array.from({ length: nodes.length }, (_, i) => i).filter(i => i !== hub));
    for (const candidate of others) {
        if (adjacency[hub].size >= minDegree) break;
        if (edgeIsValid(nodes, adjacency, hub, candidate, minAngleDeg)) {
            adjacency[hub].add(candidate);
            adjacency[candidate].add(hub);
        }
    }
}
```

##### Caminhos Disjuntos e Sem Ambiguidade de Rota

Um caminho mínimo só é aceito para um personagem se for **único** (sem empate que permitiria ao jogador escolher outra rota válida) e se não compartilhar nenhuma aresta com os caminhos já escolhidos para os outros personagens.

```js
function countShortestPathsAndReconstruct(adjacency, start, target) {
    // BFS que conta quantos caminhos minimos distintos existem ate cada no
    // (nao so a distancia) e reconstroi um deles
    ...
}

function pickPairThroughHub(adjacency, n, hub, distFromHub, usedNodes, usedEdges) {
    ...
    for (const house of HY.shuffle(candidateHouses)) {
        const result = countShortestPathsAndReconstruct(adjacency, start, house);
        if (!result || result.pathCount !== 1) continue;
        const edges = pathToEdgeSet(result.path);
        if (sharesAnyEdge(edges, usedEdges)) continue;
        return { start, house, shortest: result.distance, path: result.path, edges };
    }
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game`, alternando `#single-path-challenge` (grafo + 1 pessoa/1 casa) e `#multi-path-challenge` (grafo + abas de personagens + campo de letra de cruzamento) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 3º–5º ano, após exploração de mapas e percursos.

**Benefícios e avaliação:** comparar rotas, antecipar consequências de escolhas e coordenar caminhos com um ponto comum. Trabalha resolução de problemas espaciais e argumentação sobre eficiência.

**Progressão efetiva:** rede de aproximadamente 6 a 12 pontos. Nos três primeiros desafios há uma rota; nos dois últimos, rotas de 2, 2, 3 e 4 personagens por blocos de três trilhas. A geração pode reduzir personagens quando não encontra uma configuração válida.

**Indicadores individuais:**

- **[E] Excesso de percurso:** número de arestas da rota válida escolhida menos o mínimo necessário.
- **[E] A1 da identificação do ponto comum**, separado da validade das rotas de cada personagem.
- **[E] Revisões de percurso e escolhas de pontos não adjacentes**, distinguindo entendimento da rede e controle de interface.
- **[M] Justificativa de por que uma rota é mínima**.

**Limite:** o critério é quantidade de conexões, não distância física nem tempo real de viagem. Registrar a rede e o número efetivo de personagens.

**Base local:** `O Caminho Mais Rapido/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual rede efetiva: identificadores/posições dos nós e conexões permitidas?
- Qual modalidade: rota individual ou rotas de vários personagens com ponto comum?
- Quais pontos iniciais, casas de destino e número real de personagens?
- Qual número mínimo de conexões por rota e quais restrições do ponto comum e das rotas?
- Qual nó comum correto e quais rotas de referência ou condições de validade?

**Dados da tentativa**

- Qual personagem foi selecionado e qual sequência de nós compõe sua rota?
- Houve seleção de nó não adjacente, retorno, reinício ou troca de personagem?
- Quais rotas e letra do ponto comum foram submetidas à verificação?
- Cada rota chega ao destino e atende ao mínimo? Qual excesso de conexões?
- O ponto comum está correto e as condições conjuntas foram atendidas?

**Unidade e limite:** clique em nó é ação de construção; verificar rota/conjunto é submissão. O mínimo usa quantidade de conexões, não distância visual. Registrar eventual redução do número de personagens pelo gerador.

**Base local:** `O Caminho Mais Rapido/main.js`.

---
