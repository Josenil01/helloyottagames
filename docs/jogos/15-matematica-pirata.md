# Ficha do jogo — Matemática Pirata

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Matematica Pirata/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `cannon-feedback.css`, `cannon-feedback.js`, `index.html`, `main.js`, `pirate-assets.css`, `pirate-assets.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `../vendor/babel@7.26.10.min.js` → `pirate-assets.js` → `cannon-feedback.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-NavioPirata.png`; objetos da capa/trilhas: ship → HY-Navio.png; treasure → HY-BauTesouro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/15-matematica-pirata.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:308, jogos-pedagogia.md:346, telemetria.md:471

## Mecânica e implementação

**Pasta:** `Matematica Pirata/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Matemática — adição, subtração e termo desconhecido
**Estrutura ativa:** 12 trilhas × 5 contas sorteadas

#### Mecânica e comportamento atuais

Sorteia de `HY.rand.NUMEROS` pelos critérios de cada trilha. O gabarito ativo é `level[level.unknown || 'answer']`; permite resultado ou termo oculto conforme o filtro. Acerto inclui `PirateCannonFeedback`, com navio, disparo parabólico e explosão do barril; o código está separado em `cannon-feedback.js/css`. Alternativas podem ser selecionadas/arrastadas; erros são desabilitados. As alternativas de cada desafio são embaralhadas em `startTrack` (`HY.shuffle`, com Fisher-Yates local de reserva), então a correta não fica fixa no meio; a checagem é pelo valor. Transição pendente é descartada se a criança sair da trilha (`trackRunId`). O antigo array `_LEVELS_LEGADO` não define os itens da partida.

**Fontes locais:** `main.js`, `cannon-feedback.js`, `cannon-feedback.css`, `utils/rand.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano.

**Benefícios e avaliação:** relacionar quantidades, numerais e igualdade, resolvendo resultados e termos ausentes. A representação visual pode apoiar a passagem da contagem para relações parte–todo.

**Progressão efetiva:** início com soma/subtração até 10; segundo termo oculto na trilha 4 e primeiro na 5; depois faixas maiores e nova retomada de termos ocultos na 10. O filtro consulta o banco de operações, e não as antigas listas preservadas no arquivo.

**Indicadores individuais:**

- **[E] A1 por posição do termo desconhecido**, unidade: igualdade.
- **[E] A1 por operação e faixa numérica**, separando itens com apoio de quantidades visuais.
- **[M] Estratégia de resolução do termo ausente:** tentativa, contagem, complemento ou operação inversa.

**Limite:** resolver com figuras não garante resolução simbólica independente; propor uma igualdade equivalente sem apoio para observar transferência.

**Base local:** `Matematica Pirata/main.js`, `utils/rand.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Quais são os operandos, operador e resultado da igualdade completa?
- Qual termo está oculto: primeiro operando, segundo operando ou resultado?
- Qual o valor correto do termo oculto e quais alternativas foram apresentadas?
- Quais apoios visuais de quantidade foram exibidos e qual critério sorteou a conta?

**Dados da tentativa**

- Qual valor foi escolhido por clique ou arrastar? A resposta está correta para o termo oculto?
- Se incorreta, qual a diferença assinada entre a resposta e o valor correto?
- Quais alternativas já estavam eliminadas e quantas tentativas ocorreram?
- Quando começou o feedback de navio/barril e quando a próxima interação ficou disponível?

**Base local:** `Matematica Pirata/main.js`, `cannon-feedback.js` e `utils/rand.js`. Registrar os itens sorteados, não o array legado preservado.

---
