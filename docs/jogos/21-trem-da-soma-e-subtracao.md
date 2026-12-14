# Ficha do jogo — Trem da Soma e Subtração

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Trem da Soma e Subtracao/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Trem.png`; objetos da capa/trilhas: train → HY-Trem.png; carriage → HY-VagaoTrem.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/21-trem-da-soma-e-subtracao.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:389, jogos-pedagogia.md:452, telemetria.md:601

## Mecânica e implementação

**Pasta:** `Trem da Soma e Subtracao/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — adição e subtração
**Estrutura ativa:** 12 trilhas × 5 contas sorteadas

#### Mecânica e comportamento atuais

Desde 14/12/2026 o jogo gera o próprio banco por trilha (`FAIXAS`/`buildPool`/`pickChallenges` em `main.js`), sempre com 5 contas distintas (sem repetir conta nem resposta quando possível); `HY.rand.NUMEROS` não é mais usado (tinha só 4 itens na trilha 1). Faixas: T1 soma ≤5, T2 5–8, T3 8–10, T4 10–15 (1º ano); T5 subtração ≤10, T6 10–15, T7 15–20, T8 soma 15–21, T9 20–25, T10 subtração 20–28, T11 soma 25–40, T12 mistura >30. Alternativas embaralhadas com `HY.shuffle`; sair do gameplay cancela timer e timeouts. (Texto antigo:) Sorteia `HY.rand.NUMEROS` por `CRITERIOS`, com resultado desconhecido nas primeiras trilhas. Escolhe/preenche o vagão numérico e usa cronômetro. Mantém armazenamento próprio (`math_train_v4`) e `HY.stars`. A substituição do catálogo por palavras cruzadas permanece planejada; não há jogo de palavras cruzadas carregado nesta página.

**Fontes locais:** `main.js`, `utils/rand.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano.

**Benefícios e avaliação:** exercitar cálculo de soma e diferença e relacionar a resposta à operação apresentada. Pode apoiar fluência em fatos conhecidos, desde que a pressão do timer não preceda a compreensão.

**Progressão efetiva (14/12/2026):** o jogo gera as contas por trilha (`FAIXAS` em `main.js`), sempre 5 contas distintas. 1º ano: T1 soma até 5, T2 de 5 a 8, T3 de 8 a 10, T4 de 10 a 15. 2º ano: T5 subtração até 10, T6 de 10 a 15, T7 de 15 a 20, T8 soma de 15 a 21. 3º ano: T9 soma de 20 a 25, T10 subtração de 20 a 28, T11 soma de 25 a 40, T12 mistura acima de 30. Faixas do 2º e 3º ano ainda sem validação pedagógica.

**Indicadores individuais:**

- **[E] A1 por operação e faixa real**, unidade: problema.
- **[E] Acertos independentes por fato numérico em reapresentações**, distinguindo repetição do mesmo item de generalização.
- **[E] Expiração versus erro de resposta**, com tempo ativo e prazo configurado.

**Limite:** verificar quantidade suficiente de itens por trilha; `pick` pode devolver menos que cinco quando o filtro deixa um banco pequeno. Não interpretar interrupção técnica como fracasso pedagógico.

**Base local:** `Trem da Soma e Subtracao/main.js`, `utils/rand.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Quais operandos, operação e resultado completo foram sorteados?
- Qual valor deve preencher o vagão e quais alternativas estão disponíveis?
- Qual critério de dificuldade, apoio visual e prazo foram utilizados?
- Quantos itens válidos foram realmente sorteados para a trilha?

**Dados da tentativa**

- Qual vagão/valor o jogador escolheu e a resposta está correta?
- Se incorreta, qual a diferença assinada em relação à resposta correta?
- Quantas tentativas e quanto tempo restava em cada submissão?
- Houve expiração, reinício ou conta ausente? Registrar eventos separados.

**Base local:** `Trem da Soma e Subtracao/main.js` e `utils/rand.js`. O jogo ativo continua aritmético; palavras cruzadas são planejamento.

---
