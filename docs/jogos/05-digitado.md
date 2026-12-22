# Ficha do jogo — Digitado

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Digitado/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/words.js` → `../utils/shuffle.js` → `../utils/rand.js` → `../vendor/babel@7.26.10.min.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Teclado.png`; objetos da capa/trilhas: keyboard → HY-Teclado.png; laptop → HY-Notebook.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/05-digitado.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:139, jogos-pedagogia.md:159, telemetria.md:193, proximos_passos.md

## Mecânica e implementação

**Pasta:** `Digitado/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — transcrição e digitação
**Estrutura ativa:** 12 trilhas × 5 palavras sorteadas

#### Mecânica e comportamento atuais

Sorteia cinco entradas de `HY.rand.PALAVRAS` por dificuldade: fácil nas trilhas 1–4, médio nas 5–8 e difícil nas 9–12. Captura `keydown` global durante a partida, sem campo de texto. Mostra emoji e palavra com letras progressivamente preenchidas. Modo infantil usa maiúsculas; fundamental usa inicial maiúscula e demais minúsculas. Valida letra a letra sem remover acentos. Pontua ao completar a palavra; cada tecla incorreta registrada penaliza. Não há boletim por palavra nem pausa por perda de foco nesta implementação.

**Layout (21/12/2026):** a área de interação é um painel sólido (teal escuro) de ~82% da largura (94% em telas estreitas) e altura até a margem inferior, abaixo da faixa do topo; cartão da figura, casas das letras (tamanho calculado pelo número de letras, sempre numa linha) e instrução usam `vmin`/`dvh`.

**Fontes locais:** `main.js`, `utils/rand.js`, `utils/words.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano, com familiarização prévia com o teclado.

**Benefícios e avaliação:** acompanhar a ordem das letras, comparar modelo e resposta e exercitar transcrição digital. A palavra fica visível: observa cópia orientada e reconhecimento gráfico, não escrita de memória nem compreensão leitora.

**Progressão efetiva:** cinco palavras por trilha, sorteadas do banco: fácil em 1–4, médio em 5–8 e difícil em 9–12. A seleção usa a etiqueta de dificuldade, sem controle explícito de extensão ou estrutura silábica. Há modos de apresentação de caixa, preservando acentos na comparação.

**Indicadores individuais:**

- **[E] Precisão por tecla alfabética:** teclas corretas ÷ teclas alfabéticas aceitas; unidade: posição da palavra.
- **[E] Confusões de letras e acentos**, registrando caractere esperado e digitado.
- **[E] Palavras transcritas sem erro ÷ palavras tentadas**, por extensão e estrutura silábica anotadas.
- **[M] Leitura e explicação do significado após a cópia**, para não presumir leitura pela digitação.

**Limite:** pausas fora da janela e dificuldade de inserir acentos no dispositivo afetam tempo e erros.

**Base local:** `Digitado/main.js`, `utils/rand.js`, `utils/words.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual palavra foi apresentada?
- Quais caracteres compõem a palavra e quantos são?
- A palavra contém acento? Qual caractere deve ser digitado com acento?

**Dados da tentativa**

- Qual letra o jogador digitou e qual era a letra esperada?
- A letra digitada está correta? Em caso de erro, qual letra foi digitada?
- Quando o caractere esperado é acentuado, o jogador digitou o acento corretamente?

---

## Pendências registradas (proximos_passos.md)

- **Contagem por letra incompleta:** implementar contadores separados de letras corretas e incorretas. Atualmente há avanço por letra correta e penalização por erro, mas a pontuação positiva ocorre ao completar a palavra.
- **Pausa por perda de foco pendente:** definir e implementar o comportamento equivalente na interface atual, que captura teclas globalmente e não possui mais campo de texto. Não há tratamento de foco para pausar e retomar o cronômetro.
- **Quantidade de palavras divergente:** o requisito anterior solicita cinco palavras por desafio; a implementação apresenta cinco palavras por trilha, com uma palavra por desafio. Confirmar qual estrutura deve prevalecer antes de alterar a mecânica.
- **Filtro por tamanho pendente:** o banco global já é consumido, mas os critérios atuais filtram apenas por dificuldade. O planejamento previa dificuldade e tamanho.
- **Validação visual pendente:** verificar se letras minúsculas com descendentes (g, p, q, y) aparecem integralmente nos cartões atuais. O campo de texto citado no bug original deixou de existir; o corte não foi confirmado na interface atual.
