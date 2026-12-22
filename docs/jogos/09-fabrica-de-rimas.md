# Ficha do jogo — Fábrica de Rimas

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Fábrica de Rimas/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/words.js` → `../utils/challenges.js` → `../vendor/babel@7.26.10.min.js` → `../utils/challenges/ChallengeMatch.js` → `../utils/challenges/ChallengeConnect.js` → `../utils/challenges/ChallengeIntruder.js` → `../utils/challenges/ChallengeSentence.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Esteira.png`; objetos da capa/trilhas: conveyor → HY-Esteira.png; gear → HY-EngrenagemMaker.png; books → HY-Livro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/09-fabrica-de-rimas.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:205, jogos-pedagogia.md:232, telemetria.md:290

## Mecânica e implementação

**Pasta:** `Fábrica de Rimas/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — relações de rima
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

#### Mecânica e comportamento atuais

> Atualização 15/12/2026: o jogo deixou de usar `buildLevels` (mantido no `main.js` como `LEVELS_LEGACY`, fallback). O `main.js` tem gerador próprio (`construirNiveisRima`) com regra de rima por terminação a partir da vogal tônica (`RIMA.chave`). Cada trilha: 2 desafios "rima com a figura" (3 opções), 1 "ligar pares" (3 famílias de rima distintas, sem ambiguidade), 2 "rima com a figura" (4 opções). Enunciado fixo "QUAL PALAVRA RIMA COM A FIGURA?" (sem o nome); a caixa do nome mostra "?" e, só após o acerto, o nome é revelado (caixa e enunciado "GATO RIMA COM RATO", terminação destacada). Exatamente 1 opção rima com o nome; as demais não rimam (1º ano: final de 2 letras diferente do alvo e da resposta; demais anos: 3 letras). Figuras inequívocas (20): GATO, PATO, VACA, MACACO, BOLA, FACA, LATA, ESCOLA, VELA, COLA, GALINHA, LUVA, CHUVA, ESTRELA, MÃO, PÃO, BURACO, PENTE, MOLA, JANELA. Descartadas por ambiguidade: RATO, SAPATO, PANELA, LUA, CORAÇÃO, AVIÃO, PATA, CANELA. O modo "qual NÃO rima" (intruso) foi desativado: a figura era a da palavra sem rima e não tinha relação com o desafio. Limite de letras por trilha (alvo): 4,4,4,4,5,5,6,6,6,6,7,7 (respostas e distratores +1). Palavras pouco conhecidas ficam fora (DATO, NATO, FATO, PUA etc.). Validado em 300 gerações x 60 desafios sem falhas.
> Correção 15/12/2026 (usuário): nome da figura visível desde o início nos desafios 1, 2 e 3 (enunciado "QUAL PALAVRA RIMA COM [NOME]?"); oculto ("?", enunciado "...COM A FIGURA?") só nos desafios 4 e 5, revelado após o acerto com a terminação destacada. `ChallengeMatch.js` ganhou a prop opcional `dropHint` (padrão "Arraste a letra aqui!" inalterado); a Fábrica de Rimas passa "Arraste a palavra aqui!". O texto das opções ganhou cor explícita (#0f172a) para garantir contraste sobre o botão laranja.
> Pendências em arquivos compartilhados: `utils/words.js` lista como rimas MACACO~PALHAÇO, FOGO~DIÁLOGO, GALINHA/VIZINHA/COZINHA~RAINHA (não rimam); `buildLevels` gera distratores de match que podem rimar com o alvo.

Usa `HY.challenges.buildLevels('rimas', HYWords, 12)` e componentes compartilhados. O gerador oferece escolhas, associação, intruso e completar frase, com fallbacks. Não exige produção livre de versos. Intrusos ainda são selecionados pela ausência do atributo no banco, sem comprovar diferença sonora em relação ao grupo.

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`, `main.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano; mediação oral para crianças em alfabetização.

**Benefícios e avaliação:** explorar semelhanças sonoras finais e ampliar repertório de palavras. Com leitura em voz alta pode apoiar consciência de rimas; sem áudio de palavras, o jogo também exige leitura e pode ser resolvido por semelhança gráfica.

**Progressão efetiva:** o banco de rimas é embaralhado pelo gerador compartilhado. As modalidades se repetem, sem gradação garantida de transparência sonora, frequência lexical ou extensão.

> Atualização 15/12/2026: progressão por trilha com limite de extensão das palavras (alvo 4 letras nas trilhas 1–4, 5 a 6 nas 5–8, 6 a 7 nas 9–12) e distratores com final gráfico diferente (2 letras no 1º ano, 3 nos demais). O intruso "qual não rima" foi removido; o desafio central é "qual palavra rima com a figura", com o nome da figura revelado só após o acerto. Rima validada por regra de terminação a partir da vogal tônica; o limite crítico sobre intrusos deixa de se aplicar.

**Indicadores individuais:**

- **[E] A1 por par de rimas validado**, unidade: escolha/par, separando famílias sonoras.
- **[M] Reconhecimento oral dos mesmos pares sem texto**, comparado ao desempenho com palavras visíveis.
- **[M] Produção de outra palavra que rime**, registrando adequação sonora e ajuda.

**Limite crítico:** a ausência de `rimas` no banco não define um intruso em relação às demais palavras. Revisar os desafios gerados, os distratores e os pares antes de usar os resultados como evidência fonológica.

**Base local:** `Fábrica de Rimas/main.js`, `utils/challenges.js`, `utils/words.js`.

## Telemetria (indicadores específicos)

**Dados do desafio — escolha e preenchimento de frase (desafios 1, 2 e 5)**

- Qual palavra foi apresentada e qual relação de rima é solicitada?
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

**Observações:** Revisar itens com mais de uma alternativa linguisticamente válida: a anotação original cita CEDO com opções MEDO e DEDO. A anotação sobre o desafio 4 também aponta palavras sem relação direta com a proposta; verificar a coerência sonora do grupo e do intruso antes de avaliar respostas.

**Unidade e limite:** cada par é uma subunidade; a associação completa conclui um desafio. Registrar a modalidade efetivamente apresentada quando houver substituição por falta de dados.

**Base local:** `Fábrica de Rimas/main.js`, `utils/challenges.js` e `utils/words.js`.

---
