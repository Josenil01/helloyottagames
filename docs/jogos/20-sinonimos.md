# Ficha do jogo — Sinônimos

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Sinonimos/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/words.js` → `../utils/challenges.js` → `../vendor/babel@7.26.10.min.js` → `../utils/challenges/ChallengeMatch.js` → `../utils/challenges/ChallengeConnect.js` → `../utils/challenges/ChallengeIntruder.js` → `../utils/challenges/ChallengeSentence.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Bussola.png`; objetos da capa/trilhas: parrot → HY-PapagaioPirata.png; tree → HY-Tree.png; books → HY-Livro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/20-sinonimos.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:435, jogos-pedagogia.md:462, telemetria.md:577

## Mecânica e implementação

> Atualização 14/12/2026: timeouts cancelados no voltar, em `startTrack` e ao desmontar; resposta travada após o acerto; clique extra na ligação de pares durante a espera não chama a vitória de novo.

**Pasta:** `Sinonimos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — relações de significado
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

#### Mecânica e comportamento atuais

Usa `HY.challenges.buildLevels('sinonimos', HYWords, 12)` e os componentes compartilhados. Oferece escolhas, associação, intruso e frases com fallbacks. Relações são selecionadas dos metadados; a ordem das trilhas não constitui escala lexical validada. A ausência do atributo ainda define o intruso.

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`, `main.js`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano, conforme o vocabulário.

**Benefícios e avaliação:** ampliar repertório lexical e perceber aproximações de sentido. Pode apoiar revisão textual quando seguido de discussão; observa principalmente reconhecimento entre alternativas e adequação em frases curtas.

**Progressão efetiva:** o gerador embaralha palavras elegíveis, sem ordenar frequência, abstração ou registro. As mesmas modalidades reaparecem em cada trilha; chegar à última não demonstra acesso a vocabulário mais complexo.

**Indicadores individuais:**

- **[E] A1 por relação de sinonímia revisada**, unidade: escolha/par.
- **[E] A1 em frases versus pares isolados**, com o mesmo sentido lexical.
- **[M] Substituição de palavra em texto novo e justificativa da preservação do sentido**, registrando adequação ao contexto.

**Limite crítico:** sinônimos não são intercambiáveis em qualquer frase. O intruso baseado em campo ausente no banco não garante relação de sinonímia entre os demais; excluir itens ambíguos da avaliação.

**Base local:** `Sinonimos/main.js`, `utils/challenges.js`, `utils/words.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual modalidade efetiva foi gerada: escolha, associação, intruso ou completar frase?
- Quais palavras e, quando houver, frase e palavra destacada foram apresentadas?
- Qual relação de sinonímia o gabarito utiliza e quais respostas são aceitas pelo item?
- Quais alternativas, pares ou grupos foram apresentados, em qual ordem?
- Houve fallback de modalidade? Qual item e metadado deram origem ao desafio?

**Dados da tentativa**

- Qual alternativa foi escolhida ou qual par de palavras foi associado?
- A resposta corresponde ao gabarito? Registrar resposta esperada e escolhida.
- Nas associações, qual a ordem de seleção, quais pares foram tentados e quais já estavam resolvidos?
- Quantas tentativas ocorreram por escolha/par e quantas alternativas já estavam eliminadas?
- A frase ou conjunto de pares foi concluído?

**Unidade e limite:** registrar cada par separadamente da conclusão da associação. O gabarito único e o intruso baseado em metadado ausente precisam de revisão semântica antes de fundamentar avaliação.

**Base local:** `Sinonimos/main.js`, `utils/challenges.js` e `utils/words.js`.

---
