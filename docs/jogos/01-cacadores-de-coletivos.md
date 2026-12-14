# Ficha do jogo — Caçadores de Coletivos

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Caçadores de Coletivos/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/words.js` → `../utils/challenges.js` → `../vendor/babel@7.26.10.min.js` → `../utils/challenges/ChallengeMatch.js` → `../utils/challenges/ChallengeConnect.js` → `../utils/challenges/ChallengeIntruder.js` → `../utils/challenges/ChallengeSentence.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-LupaExploracao.png`; objetos da capa/trilhas: lion → HY-Afrika-Leao.png; giraffe → HY-Afrika-Girafa.png; tree → HY-Tree.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/01-cacadores-de-coletivos.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:75, jogos-pedagogia.md:85, telemetria.md:55, proximos_passos.md

## Mecânica e implementação

**Pasta:** `Caçadores de Coletivos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — coletivos
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

#### Mecânica e comportamento atuais

Usa `HY.challenges.buildLevels('coletivo', HYWords, 12)` e os quatro componentes React compartilhados. Cada trilha normalmente contém dois match, uma associação, um intruso e uma frase; há fallbacks para match quando faltam dados. A sequência solicitada de dois match, duas associações e uma frase ainda não foi implementada.

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`.

---

## Pedagogia

**Entrada sugerida:** 3º–5º ano; requer leitura de palavras e frases curtas.

**Benefícios e avaliação:** ampliar vocabulário e relacionar indivíduos a nomes de conjuntos. Permite observar reconhecimento de coletivos, associação de pares e escolha contextual; não comprova emprego espontâneo em produção textual.

**Progressão efetiva:** `buildLevels('coletivo')` embaralha o banco sem ordenação por dificuldade. Cada trilha combina duas escolhas, associação, intruso e frase, com substituições quando faltam dados. Há variedade de tarefas, mas não uma escala lexical crescente.

**Indicadores individuais:**

- **[E] A1 por relação indivíduo–coletivo**, usando cada escolha ou par como unidade; registrar quais coletivos geram mais confusão.
- **[E] A1 em palavra isolada versus frase**, com conteúdos equivalentes; indica necessidade de apoio contextual.
- **[M] Uso de um coletivo em frase nova**, com registro da adequação semântica e da ajuda recebida.

**Limite importante:** o gerador identifica intruso pela ausência do atributo no banco, não por uma relação linguística validada entre as quatro palavras. Não usar essa modalidade como evidência de domínio antes de revisar os itens.

**Base local:** `Caçadores de Coletivos/main.js`, `utils/challenges.js`, `utils/words.js`.

## Telemetria (indicadores específicos)

**Dados do desafio — escolha e preenchimento de frase (desafios 1, 2 e 5)**

- Qual palavra foi apresentada e qual relação de coletivo é solicitada?
- No desafio de frase, qual enunciado e qual palavra ou lacuna devem ser considerados?
- Qual é a resposta correta?
- Quantas alternativas foram apresentadas, quais são seus conteúdos e em qual ordem aparecem?
- Quais palavras representam indivíduos e quais representam coletivos?

**Dados da tentativa — escolha e preenchimento de frase**

- Qual alternativa o jogador escolheu?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida em lugar da resposta esperada?

**Dados do desafio — associação (desafio 3)**

- Quais palavras ou categorias foram apresentadas em cada coluna, e em qual ordem?
- Quais são os pares corretos?
- Quais palavras representam indivíduos e quais representam coletivos?

**Dados da tentativa — associação**

- Em qual ordem o jogador selecionou os elementos da primeira coluna?
- Para cada par tentado, quais elementos das duas colunas foram escolhidos?
- A associação está correta? Em caso de erro, qual elemento foi escolhido em lugar do correspondente esperado?

**Dados do desafio — identificação do intruso (desafio 4)**

- Quais palavras foram apresentadas e qual relação o enunciado solicita?
- Quantas alternativas foram apresentadas, quais são seus conteúdos e em qual ordem aparecem?
- Qual é a resposta correta?
- Quais palavras representam indivíduos e quais representam coletivos?

**Dados da tentativa — identificação do intruso**

- Qual alternativa o jogador escolheu?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida?

**Observações:** A anotação original sobre o desafio 4 aponta a necessidade de revisar a presença de coletivos entre as alternativas. Preservar essa pendência de conteúdo; o roadmap prevê substituir esse desafio por uma segunda associação.

**Unidade e limite:** cada par é uma subunidade; a associação completa conclui um desafio. Registrar a modalidade efetivamente apresentada quando houver substituição por falta de dados.

**Base local:** `Caçadores de Coletivos/main.js`, `utils/challenges.js` e `utils/words.js`.

---

## Pendências registradas (proximos_passos.md)

- Corrigir a sequência de mecânicas por trilha para: múltipla escolha, múltipla escolha, associação, associação e completar frase.
- Atualmente o quarto desafio gerado é do tipo intruso. Ajustar a geração para este jogo sem alterar indevidamente os demais consumidores do gerador compartilhado.
