# Ficha do jogo — Mercado Matemágico

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Mercado Matematico/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-CaixaRegistradora.png`; objetos da capa/trilhas: cart → HY-Carrinho.png; cash-register → HY-CaixaRegistradora.png; food-apple → HY-Maca.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/35-mercado-matemagico.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1223, jogos-pedagogia.md:724, telemetria.md:912

## Mecânica e implementação

> Atualização 14/12/2026: `verifyMarket` e `verifyTroco` travam a resposta após o acerto (antes o clique duplo no troco pulava desafio); avanço cancelado ao sair.

> Atualização 15/12/2026 (tema e layout): jogo tematizado como loja de conveniência (fundo `HY-Cenario-Conveniencia-Fundo.png` com gradiente verde/teal de fallback, em `body`; também na capa e nas trilhas, sempre com painéis sólidos). Caixa de 95% (telas fora do gameplay ficam em 95vw × 95dvh; o gameplay usa o padding de `elapsed.js`), sem rolagem. Layout do desafio "Mercado" no desktop (≥900px): enunciado em faixa no topo (toldo listrado); coluna esquerda de 40% = cartão "Prateleira de produtos" (`#product-tray`); divisória tracejada; coluna direita = grade de 4 colunas (linha 1: `.balance-panel` Saldo + zona `#zone-comprar`; linha 2: zona `#zone-naocomprar` + botão `#verify-market-btn`). As zonas são carrinhos de supermercado: trapézio via `clip-path` em `::before/::after` (borda + fundo sólido aramado), com alça e rodinhas; o conteúdo não é distorcido. Tabela de Troco no desktop: catálogo 40% à esquerda e tabela + VERIFICAR à direita. Mobile (<900px): empilhado (prateleira, saldo + verificar lado a lado, carrinhos). Ids e lógica preservados; o shake de erro agora é em `.game-layout`. CSS novo em `<style id="tema-conveniencia">` (o CSS antigo fica intacto acima, sobrescrito); markup antigo comentado no `index.html`.

**Pasta:** `Mercado Matematico/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Dinheiro, Orçamento e Troco
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `mercado-matematico`)

#### Descrição

Nos desafios 1-3 ("Mercado"), o jogador recebe um saldo inicial e arrasta produtos entre "Podemos comprar" e "Não podemos comprar" sem deixar o saldo negativo, acertando exatamente a quantidade-alvo de itens comprados. Nos desafios 4-5 ("Tabela de Troco"), uma tabela mostra combinações de itens com valor recebido ou troco faltando, e o jogador calcula o campo oculto. A granularidade de preço (reais inteiros, múltiplos de 5 centavos, ou centavos livres) aumenta por bloco de trilhas.

#### Mecânicas

##### Saldo Inicial Calculado a Partir de uma Meta de K Itens

O saldo inicial é a soma dos K itens mais baratos (mais uma folga aleatória menor que a diferença para o próximo item), garantindo que comprar exatamente K itens seja sempre possível e comprar K+1 sempre estoure o saldo.

```js
const sorted = pricesCents.slice().sort((a, b) => a - b);
const targetK = 2 + Math.floor(Math.random() * (itemCount - 2));
const sumK = sorted.slice(0, targetK).reduce((s, v) => s + v, 0);
const sumKPlus1 = sorted.slice(0, targetK + 1).reduce((s, v) => s + v, 0);
const gap = sumKPlus1 - sumK;
const slackUnit = marketDecimalMode ? 1 : 100;
const maxSlackSteps = Math.max(0, Math.floor((gap - slackUnit) / slackUnit));
const slack = maxSlackSteps > 0 ? slackUnit * Math.floor(Math.random() * (maxSlackSteps + 1)) : 0;

marketInitialBalance = sumK + slack;
```

##### Troco Proporcional ao Total da Compra

O troco de cada linha da tabela é sorteado como uma fração (~até 60%) do total da compra, sempre em passos da mesma unidade monetária da trilha, para nunca gerar trocos maiores que a própria compra nem trocos irreais.

```js
const trocoUnit = range.centsMode === 'whole' ? 100 : (range.centsMode === 'mult5' ? 5 : 1);
const maxSteps = Math.max(1, Math.floor((itemsTotal / trocoUnit) * 0.6));
const trocoSteps = 1 + Math.floor(Math.random() * maxSteps);
const trocoCents = trocoSteps * trocoUnit;
const recebidoCents = itemsTotal + trocoCents;
```

##### Formatação Monetária Consciente de Modo Decimal

```js
function formatCents(cents, decimalMode) {
    const negative = cents < 0;
    const abs = Math.abs(cents);
    if (!decimalMode) {
        return `${negative ? '-' : ''}R$ ${Math.round(abs / 100)}`;
    }
    const reais = Math.floor(abs / 100);
    const centsPart = abs % 100;
    return `${negative ? '-' : ''}R$ ${reais},${String(centsPart).padStart(2, '0')}`;
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game`, alternando `#market-challenge` (produtos arrastáveis + zonas comprar/não comprar + saldo) e `#troco-challenge` (catálogo + tabela com campos de entrada) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano; centavos e operações decimais nas etapas posteriores.

**Benefícios e avaliação:** planejar compras dentro de um orçamento, compor preços e relacionar total, pagamento e troco. Oferece evidências de cálculo monetário e seleção sob restrições.

**Progressão efetiva:** 5–8 produtos por blocos de três trilhas. Preços inteiros em 1–6; centavos em múltiplos de cinco em 7–9 e centavos livres em 10–12. Cada trilha combina três desafios de compra e dois de tabela de troco; as combinações da tabela podem ter mais itens nos blocos finais.

**Indicadores individuais:**

- **[E] Planos de compra válidos na primeira verificação ÷ planos submetidos**, considerando simultaneamente saldo e quantidade-alvo.
- **[E] A1 por campo da tabela**, separando total recebido e troco, inteiros e decimais.
- **[E] Revisões do conjunto de compras até cumprir o orçamento**, como descrição de busca, não medida automática de planejamento.
- **[M] Justificativa das escolhas e conferência da relação pagamento = compra + troco**.

**Limite:** comprar a quantidade máxima é a meta do jogo, não um critério geral de consumo responsável; discutir necessidades e escolhas fora dele.

**Base local:** `Mercado Matematico/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio — compras (desafios 1–3)**

- Quais produtos, identificadores e preços foram apresentados? Registrar valores inteiros em centavos.
- Qual saldo inicial, quantidade-alvo de produtos e configurações de preço inteiro/decimal?
- Quais condições simultâneas tornam o plano de compra válido?

**Dados da tentativa — compras**

- Quais produtos foram adicionados/retirados e qual saldo após cada alteração?
- Qual cesta, custo total e saldo foram submetidos à verificação?
- A quantidade-alvo foi atendida e o saldo ficou não negativo? Qual condição falhou?

**Dados do desafio — tabela de troco (desafios 4–5)**

- Qual catálogo, combinação de produtos, preço total, pagamento e troco corretos por linha?
- Qual campo ficou oculto em cada linha: recebido ou troco?

**Dados da tentativa — tabela de troco**

- Qual texto foi digitado, qual valor em centavos foi interpretado e qual campo/linha foi verificado?
- O valor está correto? É entrada inválida ou erro monetário? Qual diferença em centavos?
- Quais linhas estão corretas e quantas verificações ocorreram até completar a tabela?

**Unidade e limite:** movimentar produto é exploração; a verificação submete um plano. Na tabela, registrar resultado por campo e conclusão conjunta, sem duplicar contagem de desafios.

**Base local:** `Mercado Matematico/main.js`.

---
