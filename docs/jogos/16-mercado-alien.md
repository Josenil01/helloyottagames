# Ficha do jogo — Mercado Alien

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Mercado Alien/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Alienigena.png`; objetos da capa/trilhas: alien → HY-Alienigena.png; spaceship → HY-Foguete.png; cart → HY-Carrinho.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/16-mercado-alien.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:322, jogos-pedagogia.md:364, telemetria.md:491

## Mecânica e implementação

> Atualização 14/12/2026: timeouts passam por `later()` e são cancelados em `quitGame()` e `startLevel()`; a tela de transição da nave some ao sair.

**Pasta:** `Mercado Alien/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — comparação e cálculo de expressões
**Estrutura ativa:** 12 trilhas × 5 comparações

#### Mecânica e comportamento atuais

O nome ativo continua Mercado Alien; Duelo Alien é proposta futura. Compara valores usando maior, menor ou igual. `range` cresce de 10 a 100 e `time` cai de 15 a 7 segundos. `complex` passa a verdadeiro na trilha 7, introduzindo expressões na comparação. Possui modos de apresentação e escudos de tentativas.

**Fontes locais:** `main.js` (`levels`, geração de comparações).

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano; etapas com expressões após compreensão de adição.

**Benefícios e avaliação:** comparar magnitudes e, em parte das tarefas, calcular antes de comparar. Permite distinguir leitura de numerais, uso de sinais e comparação de uma soma com outro número.

**Progressão efetiva:** parâmetro de faixa de 10 a 100 e prazo de 15 a 7 segundos. A partir da trilha 7, pode aparecer uma expressão de soma em um lado; ela é sorteada, não garantida em todo desafio. A fórmula de geração pode produzir números além do parâmetro nominal.

**Indicadores individuais:**

- **[E] A1 em número–número versus soma–número**, unidade: comparação.
- **[E] Confusões entre `>`, `<` e `=`**, separadas por tipo de apresentação.
- **[E] Erros e expirações por faixa real de valores**, registrando os valores gerados, não apenas o número da trilha.

**Limite:** escudos perdidos misturam consequências de jogo; não substituem uma classificação dos erros matemáticos.

**Base local:** `Mercado Alien/main.js` (`levels`, `generateProblem`).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Quais valores ou expressões apareceram à esquerda e à direita?
- Quais os valores numéricos avaliados de cada lado e a relação correta (`>`, `<` ou `=`)?
- Quais símbolos/opções foram oferecidos e quais apoios visuais ou modo estavam ativos?
- Qual prazo, quantidade de escudos e parâmetros de geração estavam configurados?

**Dados da tentativa**

- Qual relação o jogador escolheu? A relação está correta?
- Qual confusão ocorreu entre maior, menor e igualdade?
- A tentativa ocorreu dentro do prazo? Houve expiração sem resposta?
- Quantos escudos havia antes/depois e qual evento causou a perda?

**Unidade e limite:** uma comparação é uma resposta. Registrar expressão exibida e valores reais permite separar cálculo de comparação; perder escudo não identifica sozinho a causa do erro.

**Base local:** `Mercado Alien/main.js`.

---
