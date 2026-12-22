# Ficha do jogo — Espelho Mágico

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Espelho Magico/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Espelho.png`; objetos da capa/trilhas: mirror → HY-Espelho.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/27-espelho-magico.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:637, jogos-pedagogia.md:595, telemetria.md:738

## Mecânica e implementação

**Pasta:** `Espelho Magico/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Simetria e Reflexão Espacial
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `espelho-magico`)

#### Descrição

Jogo de reflexão espelhada usando um banco fixo de 27 poliminos (tetrominós, pentominós e hexa/heptominós, coloridos célula a célula). Nos desafios 1-3 ("Tipo 1"), o jogador vê uma figura original ao lado de um espelho e escolhe, entre 3 cards, qual é o reflexo correto. Nos desafios 4-5 ("Tipo 2"), o jogador clica numa célula vazia da figura espelhada e depois na cor certa da paleta, com uma porcentagem de dicas (células já preenchidas) que diminui conforme a trilha avança.

**Composição (15/12/2026, revisada):** enunciado em pílula branca; abaixo, o painel de cristal com duas colunas separadas por divisória (desktop ≥900 px). Coluna esquerda: caixa RESPOSTA (tracejada) + espelho + caixa FIGURA; coluna direita: as 3 alternativas empilhadas (Tipo 1) ou a paleta empilhada (Tipo 2). No Tipo 2 a ESPELHADA (grade a completar) ocupa o lugar da RESPOSTA e a ORIGINAL o da FIGURA.

**Lado do espelho por trilha (`sidesForTrack`):** trilha 1 = espelho à esquerda da figura (RESPOSTA|espelho|FIGURA), 2 = direita (FIGURA|espelho|RESPOSTA), 3 = em cima (RESPOSTA acima, espelho horizontal, FIGURA abaixo), 4 = embaixo (FIGURA acima, espelho, RESPOSTA abaixo), sempre nos 5 desafios. Trilhas 5–12: os 4 lados embaralhados nos 5 desafios (um repete), nunca o mesmo lado em desafios seguidos. Esquerda/direita = reflexo horizontal ('h'); em cima/embaixo = vertical ('v'); distratores do Tipo 1 = o outro eixo e o duplo. As figuras de cada desafio vêm de `pickShapesForTrack`: peças de 1 linha/coluna (I) ficam fora do Tipo 1 e, no Tipo 2, só entram nos lados em que o reflexo muda a figura (`validSidesFor`). Simulado: 300 sorteios × 12 trilhas, lado e eixo corretos, sem repetição consecutiva, 4 lados cobertos, ordem do layout correta.

**Arrastar e soltar (`enableDrag`, pointer events, mouse e toque):** Tipo 1 — arrastar a alternativa até a RESPOSTA (caixa com realce laranja; soltar fora devolve ao lugar); Tipo 2 — arrastar a bolinha até o quadrado vazio (equivale a selecionar a célula e clicar na cor). O clique continua como atalho (o clique pós-arraste é suprimido). Respeita `currentChallenge.locked` e o exemplo aberto. Enunciados: "Arraste o reflexo correto até a resposta" / "Arraste a cor certa até o quadrado vazio".

**Tamanho (desktop):** caixas `min(22vw, 32vh)` (laterais) ou `min(20vw, 24vh)` (em cima/embaixo); alternativas `min(13vw, 15vh)`; testado sem transbordar em 1830×736, 1366×768, 1920×900, 1505×861 e 390×844. `pickSide` segue comentado; o antigo `.figures-row` do Tipo 2 fica só como CSS.

**Painel e fundo (15/12/2026):** enunciado em pílula branca com texto roxo acima do painel; o `.crystal-panel` (gelo #f2fbff→#e3f4fc, borda ciano 4px + contorno lilás, ✦ nos cantos) contém toda a atividade. Fundo: `../assets/image/Assets/HY-Cenario-Palacio-Cristal-Fundo.png` (center/cover) sobre o degradê roxo como fallback, em todas as telas; textos de capa e seleção de trilhas em #1a1026 com sombra clara.

**Exemplo animado (15/12/2026):** peça própria (trominó em L), no lado do espelho da trilha. Tipo 1: figura aparece, 👆 vai à alternativa certa, segura e ARRASTA até a RESPOSTA (peça e dedo andam juntos), espelho brilha, ✔ e "O ESPELHO VIRA A FIGURA DE LADO!" (em cima/embaixo: "de cima para baixo"). Tipo 2: 👆 arrasta a cor certa até o quadrado vazio, "A COR FICA NO MESMO LUGAR, DO OUTRO LADO!". Botões ENTENDI! e VER DE NOVO. Abre sozinho só na 1ª trilha jogada da sessão (`sessionStorage` `espelho-magico-demo-visto`): exemplo do Tipo 1 e, ao ENTENDI!, o do Tipo 2, ambos antes do 1º desafio (não antes do desafio 4, para não gastar o tempo das estrelas, que `stars.js` mede desde `reset()`). Depois, só pelo botão "?" no canto do painel (reabre o exemplo do tipo atual; ignorado com o desafio travado). Ao fechar, `HY.score.reset()` (se aberto no início) e `HY.score.startChallenge()` reiniciam o relógio; o painel ⏱ ainda corre durante o exemplo, mas é zerado ao fechar. Sair da tela cancela os timers (`abortDemo`).

#### Mecânicas

##### Reflexão Geométrica Real por Coordenadas

O reflexo é calculado invertendo o índice de linha e/ou coluna de cada célula dentro dos limites da própria figura — não é uma simples troca de cor visual.

```js
function reflectInstance(instance, axis) {
    const cells = instance.cells.map(cell => {
        let nr = cell.r, nc = cell.c;
        if (axis === 'v' || axis === 'hv') nr = instance.rows - 1 - cell.r;
        if (axis === 'h' || axis === 'hv') nc = instance.cols - 1 - cell.c;
        return { r: nr, c: nc, color: cell.color };
    });
    return { rows: instance.rows, cols: instance.cols, cells };
}
```

##### Eixos Inválidos para Figuras de 1 Linha/Coluna

Uma peça com uma única linha ou coluna (como o tetrominó "I") teria um reflexo idêntico ao original em um dos eixos, o que colidiria com outra opção do Tipo 1. Esses eixos são descartados na hora de sortear o lado do espelho.

```js
function validSidesFor(def) {
    let sides = SIDES;
    if (def.rows === 1) sides = sides.filter(s => s !== 'top' && s !== 'bottom');
    if (def.cols === 1) sides = sides.filter(s => s !== 'left' && s !== 'right');
    return sides;
}
```

##### Porcentagem de Dicas Decrescente por Trilha (Tipo 2)

```js
function hintPercentForTrack(idx) {
    if (idx < 4) return 0.6;
    if (idx < 8) return 0.3;
    return 0;
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game`, alternando `#type1-area` (original + espelho + 3 cards de escolha) e `#type2-area` (original + figura espelhada parcialmente em branco + paleta de cores clicável) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano, começando com figuras e eixos simples.

**Benefícios e avaliação:** reconhecer reflexão e conservar posições relativas e cores. Permite observar correspondência entre partes de uma figura e sua imagem refletida.

**Progressão efetiva:** três níveis em blocos de quatro trilhas. Nos desafios de completar, a proporção de pistas cai de aproximadamente 60% para 30% e depois zero; também muda a complexidade das figuras. Há reconhecimento entre alternativas e construção por preenchimento. Em 15/12/2026: a posição do espelho varia por trilha (1 esquerda, 2 direita, 3 em cima, 4 embaixo; 5–12 os quatro lados intercalados), com reflexo horizontal para esquerda/direita e vertical para cima/baixo, nos dois tipos de desafio; a criança arrasta a alternativa (ou a cor) até o destino. Um exemplo animado com peça diferente (trominó em L) apresenta a premissa antes do 1º desafio da sessão e pode ser revisto pelo botão "?".

**Indicadores individuais:**

- **[E] A1 da figura refletida por eixo**, unidade: escolha.
- **[E] A1 por célula preenchida**, discriminando quantidade de pistas e posição relativa ao eixo.
- **[E] Escolha de reflexão em eixo incorreto ÷ escolhas válidas**, distinguindo os tipos de alternativa.

**Mediação:** pedir que a criança mostre qual parte corresponde à outra. Tempo de preenchimento inclui controle motor e número de células.

**Base local:** `Espelho Magico/main.js` (`tierForTrack`, `hintPercentForTrack`).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual figura/matriz de cores original, eixo de reflexão e imagem correta?
- Qual modalidade: escolher o reflexo ou completar uma imagem?
- Nas escolhas, quais alternativas, transformações e ordem foram apresentadas?
- No preenchimento, quais células já estavam dadas, quais faltavam e qual proporção real de pistas?

**Dados da tentativa**

- Qual alternativa foi escolhida ou qual cor foi aplicada a qual célula?
- A escolha corresponde à reflexão correta? No preenchimento, qual era a cor esperada?
- Houve revisão de célula ou escolha de um reflexo em eixo incorreto?
- Quantas ações e respostas incorretas ocorreram por célula e até completar a imagem?

**Unidade e limite:** distinguir escolha de figura, colocação de cor e conclusão da matriz; seleção de cor sem destino é ação exploratória.

**Base local:** `Espelho Magico/main.js`.

---
