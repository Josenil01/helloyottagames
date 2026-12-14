# Ficha do jogo — Fábrica de Acentos

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Fabrica de Acentos/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/words.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/acentos.js` → `../vendor/babel@7.26.10.min.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Fabrica.png`; objetos da capa/trilhas: factory → HY-Fabrica.png; books → HY-Livro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/10-fabrica-de-acentos.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:216, jogos-pedagogia.md:250, telemetria.md:334

## Mecânica e implementação

> Atualização 14/12/2026: todos os timeouts passam por `later()` e são cancelados no botão voltar, em `startPhase` e ao desmontar; um token invalida a transição pendente. Resposta travada (`answerLocked`) após o acerto.

**Pasta:** `Fabrica de Acentos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — acentuação
**Estrutura ativa:** 12 trilhas; 59 palavras (trilha 8 com quatro)

#### Mecânica e comportamento atuais

As fases já são derivadas de `HYWords` agrupado por `faseAcento`, não de um array hardcoded no jogo. `HYAcentos.accentMap/accentOptions` fornece as tabelas de sinais. Nas trilhas 1–5 a posição-alvo é apoiada visualmente; a partir da 6 é preciso escolher letra e sinal por clique ou arrastar. O gabarito é calculado a partir dos caracteres da palavra. Erro de posição só anima a letra e não chama `HY.score.wrong()`. `HYAcentos.phases` continua preservado como legado.

**Fontes locais:** `main.js`, `utils/words.js`, `utils/acentos.js`.

---

## Pedagogia

**Entrada sugerida:** 3º–5º ano, conforme o repertório de palavras e regras já trabalhadas.

**Benefícios e avaliação:** reconhecer sinais gráficos e localizar a letra que os recebe. Pode apoiar discussão de tonicidade e nasalização com mediação; escolher um sinal não demonstra, sozinho, conhecimento da regra que o justifica.

**Progressão efetiva:** início por agudo, circunflexo e til; depois mistura. A partir da fase 6, a criança também precisa selecionar a posição. As fases posteriores incluem palavras mais extensas. A trilha 8 ainda tem quatro palavras; os grupos de `faseAcento` em `HYWords` totalizam 59 entradas.

**Indicadores individuais:**

- **[E] A1 do sinal escolhido**, por agudo/circunflexo/til, unidade: palavra.
- **[E] A1 da posição escolhida**, separado do acerto do sinal, nas fases que exigem localização.
- **[M] Leitura, identificação da sílaba tônica e explicação da marca**, sem confundir til com regra geral de acento tônico.

**Limite:** os metadados têm posições inconsistentes e TRÊS está classificado como agudo no banco; o jogo calcula a marca a partir dos caracteres. Corrigir os metadados antes de usá-los para agrupar indicadores. Erros de posição não passam necessariamente pela penalização padrão.

**Base local:** `Fabrica de Acentos/main.js` (fases derivadas de `HYWords`), `utils/acentos.js` (lookup), `utils/words.js`. A migração da origem das fases já está implementada; a qualidade dos metadados continua pendente.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual palavra foi apresentada e quais caracteres a compõem?
- Qual caractere recebe o sinal e em qual posição da palavra?
- Qual é o sinal correto?

**Dados da tentativa**

- Qual sinal o jogador selecionou?
- O sinal está correto? Em caso de erro, qual sinal foi escolhido em lugar do esperado?

---
