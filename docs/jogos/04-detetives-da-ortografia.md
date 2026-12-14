# Ficha do jogo — Detetives da Ortografia

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Detetives da Ortografia/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/ortografia.js` → `../vendor/babel@7.26.10.min.js` → `../utils/challenges/ChallengeMatch.js` → `../utils/challenges/ChallengeConnect.js` → `../utils/challenges/ChallengeIntruder.js` → `../utils/challenges/ChallengeSentence.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-LupaExploracao.png`; objetos da capa/trilhas: books → HY-Livro.png; lamp → HY-Luminaria.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/04-detetives-da-ortografia.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:120, jogos-pedagogia.md:141, telemetria.md:149

## Mecânica e implementação

> Atualização 14/12/2026: o `main.js` embaralha as opções (Match e Sentence) e as palavras do Intruso a cada desafio (`useMemo` com `shuffleSeed`), pois no banco a resposta vinha sempre primeiro; a checagem segue pelo valor. Connect não muda.

**Pasta:** `Detetives da Ortografia/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — ortografia
**Estrutura ativa:** 12 trilhas × 5 desafios

#### Mecânica e comportamento atuais

Consome `window.HYOrtografia`, com escolhas, associação, intruso e completar frase. A renderização já usa `HYChallenges.Match/Connect/Intruder/Sentence`; os componentes são carregados via Babel antes de `main.js`. Não tratar os antigos trechos JSX duplicados como arquitetura atual.

**Fontes locais:** `utils/ortografia.js`, `utils/challenges/`, `main.js`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano, conforme a regularidade ortográfica trabalhada.

**Benefícios e avaliação:** comparar grafias, reconhecer formas convencionais e discutir regularidades contextuais. Observa discriminação ortográfica em alternativas, pares e frases; não substitui escrita sob ditado ou produção autônoma.

**Progressão efetiva:** 60 itens organizados por conjuntos como X/CH, S/SS, G/J, Ç, QU/K/C e terminações, com revisão final. A mudança é sobretudo de conteúdo; as quatro modalidades reaparecem ao longo das trilhas. Não há evidência de calibração empírica da dificuldade.

**Indicadores individuais:**

- **[E] A1 por contraste ortográfico**, unidade: escolha ou par.
- **[E] Matriz de confusões**, registrando grafia escolhida e esperada em cada oportunidade.
- **[M] Explicação da escolha e escrita de palavra nova com a mesma regularidade**, diferenciando memorização do item e generalização.

**Limite:** revisar cada gabarito e a adequação das alternativas antes de interpretar o erro do aluno.

**Base local:** `Detetives da Ortografia/main.js`, `utils/ortografia.js`.

## Telemetria (indicadores específicos)

**Dados do desafio — escolha e preenchimento de frase (desafios 1, 2 e 5)**

- Qual palavra foi apresentada e qual relação de ortografia é solicitada?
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

**Dados do desafio — identificação do intruso (desafio 4)**

- Quais palavras foram apresentadas e qual relação o enunciado solicita?
- Quantas alternativas foram apresentadas, quais são seus conteúdos e em qual ordem aparecem?
- Qual é a resposta correta?

**Dados da tentativa — identificação do intruso**

- Qual alternativa o jogador escolheu?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida?

**Observações:** A expressão “selecionar coletivo” do texto original foi corrigida para corresponder ao tema de ortografia.

**Unidade e limite:** cada par é uma subunidade; a associação completa conclui um desafio. Registrar a modalidade efetivamente apresentada quando houver substituição por falta de dados.

**Base local:** `Detetives da Ortografia/main.js` e `utils/ortografia.js`.

---
