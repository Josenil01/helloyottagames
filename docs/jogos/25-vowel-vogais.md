# Ficha do jogo — Vowel (Vogais)

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `vowel/` (entrada: `vowel.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `main.js`, `vowel.html`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/words.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Teclado.png`; objetos da capa/trilhas: books → HY-Livro.png; keyboard → HY-Teclado.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/25-vowel-vogais.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:434, jogos-pedagogia.md:528, telemetria.md:687

## Mecânica e implementação

**Pasta:** `vowel/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — completar vogal
**Estrutura ativa:** Grade de 12 trilhas; banco com 39 itens

#### Mecânica e comportamento atuais

Entrada excepcional: `vowel.html`. Deriva itens com `vogalFaltante` de `HYWords`; recebe vogal por botão ou teclado e acessa `trilha*5 + desafio`. O banco cobre sete trilhas completas e quatro itens da oitava, em vez dos 60 necessários. A falta do quinto item da trilha 8 pode interromper o fluxo; a grade não representa conteúdo completo.

**Fontes locais:** `vowel.html`, `main.js`, `utils/words.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano.

**Benefícios e avaliação:** completar uma palavra com uma vogal e relacionar pistas gráficas e semânticas. O emoji auxilia a identificação da palavra, mas não oferece evidência direta da análise de seu som.

**Progressão efetiva:** filtra entradas com `vogalFaltante` na ordem do banco, sem gradação por posição ou complexidade. Há modos de caixa. O banco atual tem 39 itens para uma navegação que pode solicitar 60 posições; a partir do quinto desafio da trilha 8 falta conteúdo.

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
