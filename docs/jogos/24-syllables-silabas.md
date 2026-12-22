# Ficha do jogo — Syllables (Sílabas)

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `syllables/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/words.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Livro.png`; objetos da capa/trilhas: books → HY-Livro.png; keyboard → HY-Teclado.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/24-syllables-silabas.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:509, jogos-pedagogia.md:540, telemetria.md:664

## Mecânica e implementação

**Pasta:** `syllables/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — composição silábica
**Estrutura ativa:** 12 trilhas × 5 itens acessados

#### Mecânica e comportamento atuais

Desde 15/12/2026 o percurso usa a tabela `SYLLABLES_BY_TRACK` em `main.js` (nº exato de sílabas por trilha): trilhas 1–4 (1º ano) 2 sílabas; 5–8 (2º ano) 3 sílabas; 9–10 (3º ano) 3 sílabas; 11–12 (3º ano) 4 sílabas. Cada `startTrack` sorteia 5 palavras distintas de `HYWords` com esse nº de sílabas (banco: 111 de 2, 79 de 3, 21 de 4; só entram palavras cujas sílabas concatenadas formam a palavra; monossílabos excluídos). Monta a palavra com blocos de sílabas por clique/arrastar. O derivador antigo (banco ordenado por sílabas, só mono e dissílabos nos 60 primeiros) ficou comentado em `main.js`.

**Fontes locais:** `main.js` (`levels`, `startTrack`), `utils/words.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano.

**Benefícios e avaliação:** ordenar blocos silábicos e relacioná-los à estrutura gráfica da palavra. Com leitura oral e retirada do modelo, pode apoiar síntese e segmentação; na interface atual a palavra completa é mostrada como pista.

**Progressão efetiva (15/12/2026):** tabela explícita por trilha: 1º ano (1–4) 2 sílabas; 2º ano (5–8) 3 sílabas; 3º ano (9–10) 3 sílabas e (11–12) 4 sílabas, com palavras sorteadas a cada trilha. Sem regressão entre anos.

**Indicadores individuais:**

- **[E] A1 por colocação de sílaba**, discriminando posição inicial, medial e final quando disponíveis.
- **[E] Palavras montadas sem reposição incorreta ÷ palavras apresentadas**, por estrutura silábica.
- **[M] Segmentação e recomposição oral sem modelo escrito**, separadas do desempenho de cópia dos blocos.

**Limite:** as sílabas seguem a segmentação do banco (`utils/words.js`); revisar com a equipe pedagógica (ex.: encontros vocálicos como BA-LEI-A, A-VI-ÃO) antes de avaliar.

**Base local:** `syllables/main.js`, `utils/words.js`; `SYLLABLES_BY_TRACK` (nº de sílabas por trilha).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual palavra e emoji foram apresentados? A palavra inteira estava visível como apoio?
- Quais blocos silábicos, identificadores e ordem embaralhada foram oferecidos?
- Qual a sequência correta, quantidade de sílabas e posições a preencher?
- Qual a estrutura silábica real do item, além da dificuldade nominal da trilha?

**Dados da tentativa**

- Qual bloco foi escolhido e para qual posição foi enviado?
- A colocação corresponde à sílaba esperada nessa posição?
- Houve retirada, reposição, cancelamento ou tentativa incorreta? Em qual posição?
- Em qual ordem as posições foram preenchidas e quantas tentativas ocorreram por bloco?
- A palavra foi montada corretamente e com quantas colocações incorretas?

**Unidade e limite:** colocação de bloco é subunidade; palavra montada conclui um desafio. O percurso atual de 60 itens não alcança a progressão prometida para três/quatro sílabas.

**Base local:** `syllables/main.js` e `utils/words.js`.

---
