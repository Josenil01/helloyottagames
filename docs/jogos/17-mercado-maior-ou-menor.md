# Ficha do jogo — Mercado Maior ou Menor

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Mercado Maior ou Menor/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Mercado.png`; objetos da capa/trilhas: cart → HY-Carrinho.png; food-apple → HY-Maca.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/17-mercado-maior-ou-menor.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:339, jogos-pedagogia.md:382, telemetria.md:513

## Mecânica e implementação

**Pasta:** `Mercado Maior ou Menor/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — comparação de tamanho visual
**Estrutura ativa:** 12 trilhas × 5 desafios

#### Mecânica e comportamento atuais

Escolhe o maior ou menor entre objetos de tamanhos diferentes, agora PNGs HY (15/12/2026): fruit = `HY-Maca.png`, bread = `HY-PaoPadaria.png`, bottle = `HY-Refrigerante.png`, ladder (comprimento) = `HY-Cenoura.png` (mapa `HY_PNG`; os SVGs antigos ficam em `TYPES_SVG_LEGADO`). O gabarito usa os valores dos itens, não a comparação de preços. Mantém dados próprios em `localStorage` (`mercado_gigantes_v1`) e `HY.stars`.

**Visual:** fundo `HY-Cenario-Mercado-Fundo.png` nas três telas (capa, trilhas, gameplay); painel sólido de balcão (`.market-area`, `.panel-mercado`) sob os itens e sob capa/grade de trilhas. O tamanho de cada item é `val × --k`, com `--k` calculado por desafio (`setMarketScale`: o maior item ocupa ~44% da altura e a soma cabe em ~74% da largura), preservando as razões entre os itens.

**Fontes locais:** `main.js` (`TYPES`, `LEVELS`, `setMarketScale`).

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano.

**Benefícios e avaliação:** comparar tamanhos e comprimentos representados e compreender ordens como maior e menor. Observa escolha de extremos e compreensão do vocabulário relacional.

**Progressão efetiva:** duas alternativas em itens iniciais e três em muitos posteriores; mudam objetos, instruções e tamanhos. Diferenças visuais frequentemente aumentam, o que pode facilitar a discriminação. Não há progressão monotônica comprovada.

**Indicadores individuais:**

- **[E] A1 por comando maior/menor**, unidade: conjunto comparado.
- **[E] A1 com duas versus três alternativas**, controlando a diferença relativa entre tamanhos.
- **[M] Explicação do atributo comparado:** altura, comprimento ou tamanho visual, conforme a figura.

**Limite:** tamanho da imagem não mede massa, capacidade ou valor monetário. O tema de mercado não autoriza interpretar a tarefa como educação financeira.

**Base local:** `Mercado Maior ou Menor/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual comando foi dado: escolher o maior ou o menor?
- Quais objetos, identificadores e valores de tamanho foram apresentados, em qual ordem?
- Qual objeto é a resposta correta e quantas alternativas existem?
- Quais dimensões visuais foram renderizadas para cada objeto?

**Dados da tentativa**

- Qual objeto e valor de tamanho o jogador escolheu?
- A escolha atende ao comando? Foi escolhido o extremo contrário ou um valor intermediário?
- Qual a diferença entre o tamanho escolhido e o tamanho esperado?
- Quantas escolhas foram confirmadas antes do acerto?

**Base local:** `Mercado Maior ou Menor/main.js`. A comparação é de tamanho visual, não de preço ou massa.

---
