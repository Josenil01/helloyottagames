# Ficha do jogo — Duelo dos Monstros

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Duelo dos Monstros/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Orc.png`; objetos da capa/trilhas: orc → HY-Orc.png; alien → HY-Alienigena.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/07-duelo-dos-monstros.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:171, jogos-pedagogia.md:196, telemetria.md:224

## Mecânica e implementação

> Atualização 14/12/2026: o avanço de 800 ms (`advanceTimer`) é cancelado ao sair do gameplay, e o próximo desafio não monta se a criança sair durante o fade-out.

**Pasta:** `Duelo dos Monstros/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — comparação de números
**Estrutura ativa:** 12 trilhas × 5 comparações fixas

#### Mecânica e comportamento atuais

Compara pares numéricos por `>`, `<` ou `=`, com feedback de monstros. Não é um jogo de escolher o resultado de uma conta, apesar da descrição atual no catálogo. As faixas se sobrepõem e chegam a 100. Mantém `localStorage` próprio (`monstros_comparacao_v1`) e estrelas de sessão.

**Fontes locais:** `main.js` (`LEVELS`, validação de comparação).

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano.

**Benefícios e avaliação:** comparar números naturais e relacionar “maior”, “menor” e “igual” a seus símbolos. Ajuda a identificar trocas de orientação dos sinais e dificuldade de comparar dezenas.

**Progressão efetiva:** pares pequenos inicialmente, depois números de duas ordens e valores até 100. Os pares são fixos e os patamares se sobrepõem; a trilha não representa uma escala contínua validada.

**Indicadores individuais:**

- **[E] A1 por relação `>`, `<` e `=`**, unidade: comparação.
- **[E] Inversões entre maior e menor ÷ comparações desiguais respondidas**.
- **[E] A1 por distância entre os números e por igualdade/diferença de dezenas**, anotando os operandos.

**Mediação e limite:** solicitar “leia essa comparação em voz alta”; isso ajuda a distinguir conceito de magnitude e convenção do símbolo. Repetir pares fixos pode medir memória da resposta.

**Base local:** `Duelo dos Monstros/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual é o valor do primeiro operando?
- Qual é o valor do segundo operando?
- Qual é o resultado da operação e a resposta correta?
- Quantas alternativas foram apresentadas, quais são seus valores e em qual ordem aparecem?

**Dados da tentativa**

- Qual valor o jogador escolheu?
- A resposta está correta?
- Em caso de erro, qual é a diferença numérica entre a resposta escolhida e a resposta correta?

**Observações:** O texto original descreve uma operação e a diferença numérica da resposta; esses requisitos foram preservados como pendência de revisão. O jogo ativo compara dois números por `>`, `<` ou `=`. A coleta deverá registrar a relação escolhida e a esperada, sem calcular diferença numérica entre símbolos.

---
