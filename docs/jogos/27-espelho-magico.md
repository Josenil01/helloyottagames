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
- **Fontes desta ficha:** jogos-mecanicas.md:572, jogos-pedagogia.md:565, telemetria.md:738

## Mecânica e implementação

**Pasta:** `Espelho Magico/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Simetria e Reflexão Espacial
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `espelho-magico`)

#### Descrição

Jogo de reflexão espelhada usando um banco fixo de 27 poliminos (tetrominós, pentominós e hexa/heptominós, coloridos célula a célula). Nos desafios 1-3 ("Tipo 1"), o jogador vê uma figura original ao lado de um espelho e escolhe, entre 3 cards, qual é o reflexo correto. Nos desafios 4-5 ("Tipo 2"), o jogador clica numa célula vazia da figura espelhada e depois na cor certa da paleta, com uma porcentagem de dicas (células já preenchidas) que diminui conforme a trilha avança.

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

**Progressão efetiva:** três níveis em blocos de quatro trilhas. Nos desafios de completar, a proporção de pistas cai de aproximadamente 60% para 30% e depois zero; também muda a complexidade das figuras. Há reconhecimento entre alternativas e construção por preenchimento.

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
