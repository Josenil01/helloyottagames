# Ficha do jogo — Sudoku Mágico

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Sudoku Magico/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Cubo.png`; objetos da capa/trilhas: cube → HY-Cubo.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/33-sudoku-magico.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1114, jogos-pedagogia.md:716, telemetria.md:867

## Mecânica e implementação

> Atualização 14/12/2026: o avanço (`advanceTimer`) é cancelado ao sair do gameplay.
>
> Atualização 15/12/2026 (tema japonês e layout): fundo `HY-Cenario-Japones-Fundo.png` (fallback: palácio de cristal) em capa, trilhas e gameplay; painéis sólidos washi com treliça shoji e moldura vermelho-laca; grade sobre tabuleiro de madeira com células vazias claras (`#ecd29b`, borda tracejada vermelha) e divisores de região dourados. No desktop (≥900 px) a grade fica grande à esquerda e as peças de cor numa coluna vertical à direita (painel vermelho-laca), dimensionadas por `--n` (lado da grade, definido em `renderGrid()`) via `--cell-size` e `--sw`; no mobile, grade em cima e peças em linha embaixo. Sem rolagem; regras, ids e interações (clique/arrastar) inalterados. CSS novo em `<style id="tema-japones">` (sobrescreve o antigo, mantido como histórico).
>
> Atualização 15/12/2026 (redesign da grade): todas as casas têm a mesma caixa (borda fina sólida de 2 px nos 4 lados, cantos iguais, `box-sizing: border-box`) e ocupam exatamente a sua faixa do grid; as classes `box-right`/`box-bottom` não mudam mais a borda (eram a causa da cor deslocada/vazando). `renderGrid()` monta os eixos com `axisTracks()`: faixas das casas, uma faixa `--g-sep` entre quadrantes com filete dourado (`.region-sep`, só 4×4 e 6×6), a folga `--g-bp` e a faixa das setas `--g-arrow`; o tabuleiro de madeira é o elemento `.sudoku-board` atrás das casas. Casa vazia: papel em leve recesso com pontinho central (sem tracejado); preenchida pelo jogador: verde-chá claro; peça de cor preenche a casa inteira com o mesmo acabamento da peça da bandeja (`.sym-color`). Setas de linha/coluna viraram traço fino em SVG, centralizado em cada linha/coluna. Estados: `selected`/`drop-over` (laranja; o `drop-over` acompanha a casa sob a peça arrastada), `is-wrong` (vermelho durante o tremor) e `just-filled` (encaixe com escala). CSS em `<style id="grade-redesign">`.

**Pasta:** `Sudoku Magico/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Lógica e Raciocínio (Sudoku)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `sudoku-magico`)

#### Descrição

Sudoku com símbolos visuais em vez de números tradicionais (cores, formas, emojis, números ou letras — um por desafio, na ordem `CATEGORY_ORDER`). O tamanho do grid cresce por bloco de trilhas: 3×3 (sem quadrante), 4×4 (quadrantes 2×2) e 6×6 (quadrantes 2×3). O jogador seleciona ou arrasta símbolos da bandeja para as células em branco.

#### Mecânicas

##### Geração de Solução Válida por Backtracking

```js
function fill(pos) {
    if (pos === n * n) return true;
    const r = Math.floor(pos / n), c = pos % n;
    const candidates = HY.shuffle(Array.from({ length: n }, (_, i) => i));
    for (const v of candidates) {
        if (valid(r, c, v)) {
            grid[r][c] = v;
            if (fill(pos + 1)) return true;
            grid[r][c] = null;
        }
    }
    return false;
}
```

##### Remoção Segura de Casas por Eliminação Simples Repetida

Uma casa só é removida (vira lacuna) se o quebra-cabeça inteiro (todas as brancas já confirmadas + a nova candidata) continuar resolúvel por eliminação simples — evita gerar um puzzle com mais de uma solução possível.

```js
function isSolvableByElimination(blankKeys, n, box, solution) {
    const grid = solution.map(row => row.slice());
    blankKeys.forEach(key => {
        const [r, c] = key.split('_').map(Number);
        grid[r][c] = null;
    });

    const remaining = new Set(blankKeys);
    let progress = true;
    while (progress && remaining.size > 0) {
        progress = false;
        for (const key of remaining) {
            const [r, c] = key.split('_').map(Number);
            const cands = candidatesFor(grid, n, box, r, c);
            if (cands.length === 1) {
                grid[r][c] = cands[0];
                remaining.delete(key);
                progress = true;
            } else if (cands.length === 0) {
                return false;
            }
        }
    }
    return remaining.size === 0;
}
```

##### Tetos de Casas Reveladas (Total e por Símbolo)

Para o tabuleiro não ficar nem muito cheio nem viesado para um símbolo específico, no máximo 1/3 das células ficam reveladas no total, e nenhum símbolo pode ter mais da metade das suas próprias ocorrências como given.

```js
function maxTotalGivens(n) {
    return Math.floor((n * n) / 3);
}
function maxGivensPerSymbol(n) {
    return Math.max(1, Math.floor(n / 2));
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (grid do sudoku com setas de "sentido sem repetição" + bandeja de símbolos) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano; 3×3 pode ser explorado antes com mediação.

**Benefícios e avaliação:** coordenar restrições e eliminar possibilidades. Pode apoiar argumentação lógica quando a criança explica por que um símbolo cabe numa posição. Não mede cálculo aritmético, mesmo quando usa números.

**Progressão efetiva:** 3×3 nas trilhas 1–3, 4×4 com regiões 2×2 em 4–6 e 6×6 com regiões 2×3 em 7–12. Alternam-se cores, formas, emojis, números e letras; não há novo aumento de dimensão depois da trilha 7.

**Indicadores individuais:**

- **[E] A1 por célula preenchível**, por dimensão, quantidade real de pistas e símbolo.
- **[E] Violações de linha, coluna e região por tentativa**, permitindo mais de uma marcação quando a jogada viola várias regras.
- **[M] Justificativas por eliminação versus tentativas sem justificativa**, observadas em algumas jogadas.

**Limite:** rapidez ou ausência de erros não comprovam uma estratégia dedutiva. Registrar o tabuleiro efetivo e sua validade antes de comparar desempenhos.

**Base local:** `Sudoku Magico/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual tabuleiro inicial, dimensão, regiões e conjunto de símbolos foram gerados?
- Quais células são pistas e quais são preenchíveis? Quantas pistas reais existem?
- Qual solução de referência e quais regras de linha, coluna e região se aplicam?
- Qual correspondência entre símbolos visuais e identificadores internos?

**Dados da tentativa**

- Qual símbolo foi colocado em qual linha/coluna e qual o estado anterior do tabuleiro?
- A colocação foi aceita pelo gabarito ativo? Qual símbolo era esperado?
- A jogada viola linha, coluna ou região? Registrar todas as restrições aplicáveis, separadas do resultado do gabarito.
- Houve revisão/cancelamento e quantas tentativas ocorreram por célula?
- Quando todas as células foram preenchidas corretamente?

**Unidade e limite:** uma colocação em célula preenchível é tentativa; selecionar um símbolo é exploração. A validação atual compara com `solutionIdx`; classificar violações exige cálculo adicional sobre o tabuleiro.

**Base local:** `Sudoku Magico/main.js`.

---
