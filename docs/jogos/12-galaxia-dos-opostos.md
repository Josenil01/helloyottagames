# Ficha do jogo — Galáxia dos Opostos

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Galaxia dos Opostos/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/words.js` → `../utils/challenges.js` → `../vendor/babel@7.26.10.min.js` → `../utils/challenges/ChallengeMatch.js` → `../utils/challenges/ChallengeConnect.js` → `../utils/challenges/ChallengeIntruder.js` → `../utils/challenges/ChallengeSentence.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Astronauta.png`; objetos da capa/trilhas: astronaut → HY-Astronauta.png; spaceship → HY-Foguete.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/12-galaxia-dos-opostos.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:259, jogos-pedagogia.md:290, telemetria.md:384

## Mecânica e implementação

**Pasta:** `Galaxia dos Opostos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — antônimos
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

#### Mecânica e comportamento atuais

Usa `HY.challenges.buildLevels('oposto', HYWords, 12)` e componentes compartilhados. Normalmente dois match, uma associação, um match adicional no lugar do intruso e uma frase, com fallbacks. A ordem embaralhada não garante progressão lexical entre trilhas.

**Tematização (15/12/2026):** fundo `HY-Cenario-Espaco-Fundo-2.png` (cover) em capa, seleção de trilha, resultado e gameplay, via `.galaxy-bg` em `index.html` (gradiente antigo comentado). Gameplay: a área de interação fica num painel sólido `.opostos-panel` (#101735, borda ciano) criado por um `div` wrapper em `main.js`; o cabeçalho `x N ⭐` e os cartões da capa (`bg-white/10`) ficam sólidos por CSS; o título da seleção usa `.opostos-title`. O cabeçalho sólido foi removido: `.opostos-head` ficou sem fundo e `.opostos-count` está oculto (a contagem já aparece no HUD). O match mostra a dica "ARRASTE A PALAVRA AQUI!" na zona de soltar. A palavra-alvo e a resposta em `utils/challenges/ChallengeMatch.js` usam fonte responsiva (`clamp`) proporcional ao comprimento da palavra, sempre em `nowrap`, para caber na caixa (ex.: COMEÇAR, DESCER).

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`, `main.js`.

---

## Pedagogia

**Entrada sugerida:** 2º–4º ano, com mediação de leitura quando necessária.

**Benefícios e avaliação:** estabelecer relações de oposição e interpretar mudanças de sentido. Observa vocabulário receptivo e escolha em frases, não produção textual autônoma.

**Progressão efetiva:** palavras com `oposto` são embaralhadas. O gerador utiliza escolhas, associação e frases; substitui a modalidade intruso por uma escolha adicional. A dificuldade lexical não é ordenada entre trilhas.

**Indicadores individuais:**

- **[E] A1 por par de antônimos**, unidade: relação respondida.
- **[E] A1 em contexto versus palavra isolada**, com os pares equivalentes.
- **[M] Explicação de uma oposição em frase nova**, distinguindo contraste pertinente de palavra apenas diferente.

**Limite:** o oposto depende do sentido empregado. Um gabarito único precisa ser revisado quando a palavra admite mais de uma leitura.

**Base local:** `Galaxia dos Opostos/main.js`, `utils/challenges.js`, `utils/words.js`.

## Telemetria (indicadores específicos)

**Dados do desafio — escolha e preenchimento de frase (desafios 1, 2 e 5)**

- Qual palavra foi apresentada e qual relação de oposição de significado é solicitada?
- No desafio de frase, qual enunciado e qual palavra ou lacuna devem ser considerados?
- Qual é a resposta correta?
- Quantas alternativas foram apresentadas, quais são seus conteúdos e em qual ordem aparecem?

**Dados da tentativa — escolha e preenchimento de frase**

- Qual alternativa o jogador escolheu?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida em lugar da resposta esperada?

**Dados do desafio — associação (desafio 3)**

- Quais palavras ou categorias foram apresentadas em cada coluna, e em qual ordem?
- Quais são os pares corretos?

**Dados da tentativa — associação**

- Em qual ordem o jogador selecionou os elementos da primeira coluna?
- Para cada par tentado, quais elementos das duas colunas foram escolhidos?
- A associação está correta? Em caso de erro, qual elemento foi escolhido em lugar do correspondente esperado?

**Dados do desafio — escolha adicional (desafio 4)**

- Quais palavras foram apresentadas e qual relação o enunciado solicita?
- Quantas alternativas foram apresentadas, quais são seus conteúdos e em qual ordem aparecem?
- Qual é a resposta correta?

**Dados da tentativa — escolha adicional**

- Qual alternativa o jogador escolheu?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida?

**Observações:** O requisito original do desafio 4 descrevia um intruso. No gerador ativo, essa modalidade é substituída por uma escolha adicional de antônimo. Registrar a modalidade efetiva; referências a coletivos ou classes gramaticais foram corrigidas para relações entre antônimos.

**Unidade e limite:** cada par é uma subunidade; a associação completa conclui um desafio. Registrar a modalidade efetivamente apresentada quando houver substituição por falta de dados.

**Base local:** `Galaxia dos Opostos/main.js`, `utils/challenges.js` e `utils/words.js`.

---
