# Ficha do jogo — Vowel (Vogais)

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `vowel/` (entrada: `vowel.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `main.js`, `vowel.html`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/animations.js` → `../utils/words.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Blocos-Vogais.png`; objetos da capa/trilhas: books → HY-Livro.png; keyboard → HY-Teclado.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/25-vowel-vogais.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:524, jogos-pedagogia.md:558, telemetria.md:687

## Mecânica e implementação

**Pasta:** `vowel/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — completar vogal
**Estrutura ativa:** Grade de 12 trilhas; banco com 39 itens

#### Mecânica e comportamento atuais

Entrada excepcional: `vowel.html`. Desde 14/12/2026 o percurso é a tabela `TRACK_WORDS` em `main.js` (12 trilhas x 5 desafios = 60 itens; cada entrada é [palavra de `HYWords`, índice da vogal que falta], com emoji vindo do banco). Recebe vogal por botão ou teclado e acessa `trilha*5 + desafio`. Calibragem: trilhas 1–4 (1º ano) palavras de 3–5 letras, lacuna no fim (T1) e depois no meio; 5–8 (2º ano) 5–7 letras; 9–12 (3º ano) 6–11 letras com lacuna no meio. Carrega `utils/animations.js` (`HY.shake`, com guarda). Timeouts pendentes são cancelados ao sair do gameplay (`showScreen`) e `initPhase` ignora transição atrasada fora da tela de jogo. O derivador antigo (39 itens `vogalFaltante`) ficou como `LEVELS_LEGACY`, sem uso.

**Fontes locais:** `vowel.html`, `main.js`, `utils/words.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano.

**Benefícios e avaliação:** completar uma palavra com uma vogal e relacionar pistas gráficas e semânticas. O emoji auxilia a identificação da palavra, mas não oferece evidência direta da análise de seu som.

**Progressão efetiva:** 60 itens em `TRACK_WORDS` (`vowel/main.js`), crescente por ano: trilhas 1–4 (1º ano) palavras curtas de 3–5 letras, lacuna no fim e depois no meio; 5–8 (2º ano) 5–7 letras; 9–12 (3º ano) 6–11 letras, lacuna no meio. Há modos de caixa. Calibragem inicial por critério de extensão e posição da lacuna, sem validação com estudantes.

**Indicadores individuais:**

- **[E] A1 por vogal esperada**, unidade: lacuna válida.
- **[E] Matriz vogal esperada × vogal escolhida**, discriminando posição da lacuna na palavra.
- **[M] Pronúncia da palavra e explicação da escolha**, verificando se o acerto veio de leitura, memória visual ou pista do desenho.

**Limite:** excluir posições sem conteúdo; jamais registrar essa falha como erro ou ausência de aprendizagem do aluno. Completar uma lacuna não equivale a escrever a palavra inteira.

**Base local:** `vowel/main.js`, `utils/words.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual palavra foi representada por prefixo, lacuna, sufixo e emoji?
- Qual vogal completa a lacuna e qual sua posição na palavra?
- Quais botões/teclas de resposta estavam disponíveis e qual modo de caixa estava ativo?
- O item existe e é válido para o índice solicitado pela trilha?

**Dados da tentativa**

- Qual vogal foi escolhida por botão ou teclado?
- A resposta está correta? Registrar vogal esperada e escolhida.
- Quantas respostas válidas foram submetidas antes do acerto e quais tempos?
- Houve abandono ou falha por item ausente? Distinguir da resposta errada.

**Base local:** `vowel/vowel.html`, `vowel/main.js` e `utils/words.js`. O banco atual tem 39 itens; posição sem conteúdo não gera tentativa pedagógica.

---
