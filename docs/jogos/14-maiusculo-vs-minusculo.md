# Ficha do jogo — Maiúsculo vs Minúsculo

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Maisculo vs Minusculo/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/letters.js` → `../vendor/babel@7.26.10.min.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/shuffle.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Caderno.png`; objetos da capa/trilhas: books → HY-Livro.png; keyboard → HY-Teclado.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/14-maiusculo-vs-minusculo.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:293, jogos-pedagogia.md:328, telemetria.md:451, proximos_passos.md

## Mecânica e implementação

**Pasta:** `Maisculo vs Minusculo/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — correspondência entre formas de letras
**Estrutura ativa:** 12 trilhas × 5 letras

#### Mecânica e comportamento atuais

Deriva os pares e distratores de `HYLetters`. Permite maiúscula → minúscula ou o inverso, por clique/arrastar. A sequência `TRACKS` é fixa: A–Y nas cinco primeiras trilhas, Z no início da sexta e revisões nas seguintes. O sorteio solicitado a partir do segundo desafio da trilha 6 ainda está pendente.

**Fontes locais:** `main.js` (`TRACKS`), `utils/letters.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano.

**Benefícios e avaliação:** reconhecer a identidade da letra em duas formas gráficas. Ajuda a localizar correspondências ainda instáveis; não avalia nomeação oral, relação fonema–grafema ou escrita cursiva.

**Progressão efetiva:** A–Y nas primeiras cinco trilhas; Z inicia a sexta, seguido de listas fixas de revisão. Os modos permitem as duas direções de conversão. Não há pool aleatório progressivo nas trilhas finais.

**Indicadores individuais:**

- **[E] A1 por letra e direção de conversão**, unidade: correspondência.
- **[E] Matriz letra-alvo × alternativa escolhida**, para localizar confusões gráficas recorrentes.
- **[M] Reconhecimento da mesma letra em outra fonte ou suporte**, verificando transferência além do desenho treinado.

**Limite:** a ordem alfabética é uma organização de conteúdo, não uma comprovação de dificuldade crescente.

**Base local:** `Maisculo vs Minusculo/main.js`, `utils/letters.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual letra-alvo foi apresentada e em qual forma: maiúscula ou minúscula?
- Qual é a direção da correspondência solicitada e sua resposta correta?
- Quais alternativas e distratores foram apresentados, em qual ordem?
- Qual o modo de entrada e a representação gráfica efetivamente utilizada?

**Dados da tentativa**

- Qual letra foi escolhida ou solta na área de resposta?
- A correspondência está correta? Qual par alvo→resposta registra a confusão?
- Quais opções já tinham sido desabilitadas por erro nesta tentativa?
- Quantas respostas foram submetidas e quanto tempo decorreu até cada uma?

**Base local:** `Maisculo vs Minusculo/main.js` e `utils/letters.js`. A sequência de letras das trilhas é fixa no código atual.

---

## Pendências registradas (proximos_passos.md)

- Implementar o sorteio das letras a partir do segundo desafio da trilha 6 e nas trilhas 7–12. Atualmente essas sequências são fixas.
- Manter um pool embaralhado das 26 letras, retirar cada letra utilizada e renovar o pool somente quando se esgotar.
- Preservar o Z como primeiro desafio da trilha 6 e evitar repetição dentro da sequência sorteada conforme o requisito original.
