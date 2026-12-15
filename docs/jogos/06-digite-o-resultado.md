# Ficha do jogo — Digite o Resultado

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Digite o resultado/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Calculadora.png`; objetos da capa/trilhas: keyboard → HY-Teclado.png; food-apple → HY-Maca.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/06-digite-o-resultado.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:154, jogos-pedagogia.md:178, telemetria.md:209

## Mecânica e implementação

**Pasta:** `Digite o resultado/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — cálculo e registro numérico
**Estrutura ativa:** 12 trilhas × 5 operações

#### Mecânica e comportamento atuais

Gera adições e subtrações e recebe o resultado pelo teclado. `maxVal` vai de 5 a 100 e o prazo por questão de 15 a 8 segundos. Modo infantil acrescenta representações visuais de quantidades. Cada trilha usa `count: 5`; não são quantidades variáveis de operações.

**Fontes locais:** `main.js` (`gameLevels`, geração e handlers de teclado).

---

## Pedagogia

**Entrada sugerida:** 1º–4º ano, conforme a faixa dos operandos.

**Benefícios e avaliação:** produzir numericamente o resultado de adições e subtrações sem escolher entre alternativas. Favorece acompanhamento de cálculo e registro numérico; erros de digitação precisam ser separados dos de cálculo.

**Progressão efetiva:** parâmetro `maxVal` de 5 até 100, operações inicialmente separadas e depois misturadas. O prazo passa de 15 para 8 segundos. O teto de um operando não deve ser confundido com teto do resultado de uma soma.

**Indicadores individuais:**

- **[E] A1 por operação e presença de passagem pela dezena**, unidade: resultado submetido.
- **[E] Erro numérico assinado:** resposta menos resultado correto, agrupado por padrões recorrentes, sem atribuir causa automaticamente.
- **[E] Taxa de expiração e de correção da entrada antes do envio**, separadas dos erros confirmados.

**Mediação:** pedir a resolução oral de um item errado para distinguir compreensão, cálculo e registro.

**Base local:** `Digite o resultado/main.js` (`gameLevels`, geração e entrada de resposta).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual é o valor do primeiro operando?
- Qual é o valor do segundo operando?
- Qual é o resultado da operação e a resposta correta?

**Dados da tentativa**

- Qual valor o jogador digitou e submeteu?
- O valor está correto? Em caso de erro, qual valor foi digitado?

---
