# Ficha do jogo — Escola de Magia VSA

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Escola de Magia VSA/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/gramatica.js` → `../vendor/babel@7.26.10.min.js` → `../utils/challenges/ChallengeMatch.js` → `../utils/challenges/ChallengeConnect.js` → `../utils/challenges/ChallengeIntruder.js` → `../utils/challenges/ChallengeSentence.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Mago.png`; objetos da capa/trilhas: potion → HY-Pocao.png; books → HY-Livro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/08-escola-de-magia-vsa.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:188, jogos-pedagogia.md:214, telemetria.md:243

## Mecânica e implementação

> Atualização 14/12/2026: o `main.js` embaralha por desafio `options`, `words`, `leftWords` e `rightWords` antes de passar ao componente; a conferência é por valor. Os timeouts de vitória e de shake ficam em `timersRef` e são cancelados ao voltar, ao iniciar trilha e ao desmontar.

**Pasta:** `Escola de Magia VSA/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — substantivos, verbos e adjetivos
**Estrutura ativa:** 12 trilhas × 5 desafios

#### Mecânica e comportamento atuais

Consome `window.HYGramatica` de `utils/gramatica.js`. A renderização já foi migrada para os quatro componentes `HYChallenges`, carregados antes de `main.js`. Usa escolhas, associação, intruso e frases; a classificação gramatical presente em `HYWords` não substituiu este banco ativo.

**Fontes locais:** `utils/gramatica.js`, `utils/challenges/`, `main.js`.

---

## Pedagogia

**Entrada sugerida:** 3º–5º ano; usar exemplos orais antes da nomenclatura quando necessário.

**Benefícios e avaliação:** distinguir palavras que nomeiam, expressam ações ou qualificam, relacionando-as à construção de frases. Observa classificação e adequação em frases curtas; não avalia toda a compreensão gramatical.

**Progressão efetiva:** 60 itens com escolhas, associação, intruso e frases. Variam o vocabulário e as formas verbais, mas as três classes permanecem; não existe ordenação automática por complexidade sintática.

**Indicadores individuais:**

- **[E] A1 e matriz de confusão entre substantivo, verbo e adjetivo**, unidade: palavra classificada.
- **[E] Diferença entre classificação isolada e preenchimento de frase**, por classe.
- **[M] Justificativa contextual:** explicar o papel da palavra em uma frase nova.

**Limite:** “verbo = ação” é uma aproximação inicial e não cobre todos os verbos. A classe depende do uso; evitar tratar toda palavra isolada como unívoca.

**Base local:** `Escola de Magia VSA/main.js`, `utils/gramatica.js`.

## Telemetria (indicadores específicos)

**Dados do desafio — escolha e preenchimento de frase (desafios 1, 2 e 5)**

- Qual palavra foi apresentada e qual relação de classificação gramatical é solicitada?
- No desafio de frase, qual enunciado e qual palavra ou lacuna devem ser considerados?
- Qual é a resposta correta?
- Quantas alternativas foram apresentadas, quais são seus conteúdos e em qual ordem aparecem?
- A qual classe pertence cada palavra: substantivo, verbo ou adjetivo?

**Dados da tentativa — escolha e preenchimento de frase**

- Qual alternativa o jogador escolheu?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida em lugar da resposta esperada?

**Dados do desafio — associação (desafio 3)**

- Quais palavras ou categorias foram apresentadas em cada coluna, e em qual ordem?
- Quais são os pares corretos?
- A qual classe pertence cada palavra: substantivo, verbo ou adjetivo?

**Dados da tentativa — associação**

- Em qual ordem o jogador selecionou os elementos da primeira coluna?
- Para cada par tentado, quais elementos das duas colunas foram escolhidos?
- A associação está correta? Em caso de erro, qual elemento foi escolhido em lugar do correspondente esperado?

**Dados do desafio — identificação do intruso (desafio 4)**

- Quais palavras foram apresentadas e qual relação o enunciado solicita?
- Quantas alternativas foram apresentadas, quais são seus conteúdos e em qual ordem aparecem?
- Qual é a resposta correta?
- A qual classe pertence cada palavra: substantivo, verbo ou adjetivo?

**Dados da tentativa — identificação do intruso**

- Qual alternativa o jogador escolheu?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida?

**Observações:** Verificar se a classe gramatical de cada palavra está contemplada nos dados usados pelo sistema. Referências a coletivos foram corrigidas para classes gramaticais.

**Unidade e limite:** cada par é uma subunidade; a associação completa conclui um desafio. Registrar a modalidade efetivamente apresentada quando houver substituição por falta de dados.

**Base local:** `Escola de Magia VSA/main.js` e `utils/gramatica.js`.

---
