# Ficha do jogo — Mercado Alien

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Mercado Alien/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `legacy-mercado-alien.html`, `legacy-mercado-alien.js`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Nave-Alien.png`; objetos da capa/trilhas: alien → HY-Alienigena.png; spaceship → HY-Foguete.png; asteroid → sem PNG
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/16-mercado-alien.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:325, jogos-pedagogia.md:364, telemetria.md:491

## Mecânica e implementação

> **21/12/2026 — jogo substituído: agora é Alfabeto Espacial** (mesma pasta e URL `Mercado Alien/index.html`, contrato público). O jogo antigo (Aliens Comparadores, `<` `=` `>`) foi guardado sem uso em `legacy-mercado-alien.html` + `legacy-mercado-alien.js`. Chave de estrelas nova: `alfabeto-espacial`.

**Pasta:** `Mercado Alien/` (nome público: **Alfabeto Espacial**)
**Stack:** Vanilla JS (`index.html`, `main.js`; sem Tailwind)
**Categoria de conteúdo:** Português — ordem alfabética e reconhecimento de letras (maiúsculas e minúsculas)
**Estrutura ativa:** 12 trilhas × 1 montagem do alfabeto inteiro (26 letras) + recompensa breakout

#### Mecânica e comportamento atuais (Alfabeto Espacial)

- **Fase 1, montagem:** a área de jogo (painel sólido azul-noite com borda ciano sobre `HY-Cenario-Espaco-Fundo.png`) tem no alto a grade de 26 casas redondas tracejadas (A–Z, em linhas; o número de colunas é escolhido para a maior casa possível: 13×2 no desktop largo, 9×3 em 1366×768, 5×6 no celular em pé) e embaixo, no "chão", uma **pilha** de 26 asteroides (`HY-Asteroide-1..4.png`), cada um com uma letra. A pilha é gerada por queda simulada (cada asteroide para em cima dos que já estão embaixo), com semente fixa por partida; se o monte não couber sem cobrir letras, os asteroides diminuem até caber.
- O aluno **arrasta** (pointer events: mouse e toque) cada asteroide para a sua casa, **em qualquer ordem**. Também funciona **toque simples**: tocar no asteroide (fica com brilho amarelo) e depois na casa.
- **Casa certa:** o asteroide encaixa, endireita (rotação 0), cresce para o tamanho da casa, brilha e solta faíscas; `HY.playWin()`.
- **Casa errada:** a casa pisca vermelho, o asteroide passa pela casa e volta para o seu lugar na pilha; `HY.playLose()` + `HY.score.wrong()` (conta erro para as estrelas). Soltar fora de qualquer casa, ou numa casa já ocupada, só devolve o asteroide à pilha, sem erro.
- Todas as letras têm um **risco de base** sob a letra, que gira junto com o asteroide: assim b/q, d/p, n/u e M/W continuam distinguíveis quando a pilha está girada.
- **Pontuação e etapas:** a barra tem 5 etapas e `HY.score.correct()` também acende uma etapa. Por isso `correct()` é chamado só quando o total de letras encaixadas chega a **5, 10, 15, 20 e 26** (5 × 100 pontos + bônus, como nos jogos de 5 desafios), em vez de 26 × 100. `HY.score.startChallenge()` é chamado uma vez, no início da montagem (chamá-lo a cada grupo dispararia o fade-in automático de `elapsed.js` no meio da montagem), então o bônus de velocidade só aparece se o grupo for muito rápido.
- **Estrelas:** `HY.stars.trackComplete()` é chamado **ao terminar a montagem** (erros e tempo da montagem); `HY.elapsed.stopTrail()` congela o ⏱ nesse momento. O breakout não conta tempo nem erro.
- **Fase 2, recompensa breakout** (após "ALFABETO COMPLETO!", via `HY.transition.next`): canvas do tamanho da área; os 26 asteroides montados (nas mesmas casas) são os blocos; a barra é a nave do alien (`HY-Nave-Alien.png`; colisão na cabeça do alien no centro e no casco nas laterais; o ângulo de saída depende do ponto de batida, até ~60°); a bola é a bola de energia piscante (`HY-Bola-Energia.png` / `-2.png` alternando a cada 110 ms, com brilho). Ao bater, o asteroide explode em lascas (`HY-Asteroide-Fragmento.png`, 3 recortes), faíscas e um anel, e some. Controles: arrastar/mover o ponteiro na horizontal (mouse acompanha sem clicar), setas ← → do teclado; espaço, ↑ ou toque relançam. **Sem punição:** se a bola cair, volta para a nave e é relançada sozinha em 0,9 s. Termina quando todos os asteroides somem (banner "MUITO BEM!") ou no botão discreto **"Pular ▶"**; **sem limite de tempo** (o de 45 s foi removido em 21/12/2026 para o jogador quebrar todas as letras); então `HY.result.show({ stars })` com as estrelas da montagem. O loop (`requestAnimationFrame`) é cancelado ao sair, voltar ou terminar.
- **Telas:** capa (`#screen-intro`, cartão sólido com asteroides A B C e a nave) → seleção de trilha (`HY.stars.renderGrid`, ícone de asteroide com "A", "a" ou "Aa" conforme a caixa das letras da trilha; 3 colunas no celular) → gameplay → `HY.result` ("Continuar" volta às trilhas). `.hy-back-link` na capa e nas trilhas, `.hy-back-btn` no gameplay, `.hy-instruction` no enunciado ("Arraste cada asteroide para a sua letra!" / "Destrua os asteroides com a bola de energia!").
- **Tamanhos:** grade, pilha e canvas são recalculados por `ResizeObserver` na área de jogo; o conteúdo cabe na área segura de `elapsed.js` sem zoom em 1920×870, 1366×768 e 390×844.

##### Trilhas (sempre as 26 letras)

| Trilha | Ano | Casa (letra-guia) | Asteroide | Guia nas casas | Giro máx. na pilha | Bagunça da pilha |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1º | maiúscula | maiúscula | todas | ±10° | 0,15 |
| 2 | 1º | maiúscula | maiúscula | todas | ±25° | 0,30 |
| 3 | 1º | maiúscula | maiúscula | só vogais (A E I O U) | ±35° | 0,45 |
| 4 | 1º | — | maiúscula | nenhuma | ±45° | 0,55 |
| 5 | 2º | minúscula | minúscula | todas | ±30° | 0,40 |
| 6 | 2º | minúscula | minúscula | todas | ±50° | 0,55 |
| 7 | 2º | minúscula | minúscula | só vogais | ±70° | 0,65 |
| 8 | 2º | — | minúscula | nenhuma | ±90° | 0,75 |
| 9 | 3º | maiúscula | minúscula | só vogais | ±120° | 0,80 |
| 10 | 3º | minúscula | maiúscula | só vogais | ±150° | 0,85 |
| 11 | 3º | — | misturada (sorteada por asteroide) | nenhuma | ±180° | 0,90 |
| 12 | 3º | — | misturada | nenhuma | ±180° | 1,00 |

"Bagunça" (`mess` em `TRACKS`, `main.js`): quanto maior, mais concentrado e alto é o monte, mais os asteroides se sobrepõem (distância mínima entre centros de 0,95 a 0,80 do diâmetro) e menos tentativas a queda simulada faz para achar um lugar baixo. Nas trilhas 9 e 10 a guia das vogais aparece na caixa oposta à do asteroide (correspondência maiúscula ↔ minúscula); nas 11 e 12 as casas ficam vazias e a ordem precisa vir da memória.

**Fontes locais:** `Mercado Alien/main.js` (`TRACKS`, `STEP_AT`, `layout`, `computeHeap`, `tryPlace`, `update`), `Mercado Alien/index.html`.

##### Legado (Mercado Alien / Aliens Comparadores, até 20/12/2026 — `legacy-mercado-alien.*`)

> Atualização 14/12/2026: timeouts passam por `later()` e são cancelados em `quitGame()` e `startLevel()`; a tela de transição da nave some ao sair.

Legado: Matemática — comparação e cálculo de expressões, 12 trilhas × 5 comparações.

O nome ativo continuava Mercado Alien; Duelo Alien é proposta futura. Compara valores usando maior, menor ou igual. `range` cresce de 10 a 100 e `time` cai de 15 a 7 segundos. `complex` passa a verdadeiro na trilha 7, introduzindo expressões na comparação. Possui modos de apresentação e escudos de tentativas.

**Fontes locais (legado):** `legacy-mercado-alien.js` (`levels`, geração de comparações).

---

## Pedagogia

> **21/12/2026 — agora é Alfabeto Espacial** (mesma pasta/URL). Ordem alfabética com asteroides + breakout de recompensa. O texto do jogo antigo segue abaixo como legado.

**Entrada sugerida:** 1º–3º ano (alfabetização e consolidação). Habilidades relacionadas da BNCC: EF01LP04/EF01LP05 (conhecer o alfabeto, distinguir letras), EF01LP10 (nomear as letras na ordem), EF02LP06 (reconhecer as letras em diferentes formatos, maiúscula e minúscula).

**Benefícios e avaliação:** reconhecer as 26 letras (inclusive K, W e Y) em posições giradas, saber o lugar de cada letra na sequência e relacionar maiúscula e minúscula. A montagem em qualquer ordem permite observar se o aluno parte das letras que já conhece e onde hesita.

**Progressão (sempre o alfabeto inteiro):**
- **1º ano (trilhas 1–4):** maiúsculas. Começa com todas as casas mostrando a letra apagada (é correspondência visual + ordem) e pouco giro; na trilha 3 só as vogais ficam como âncoras; na 4 as casas ficam vazias (ordem de memória), com giro de até ±45°.
- **2º ano (trilhas 5–8):** o mesmo caminho com minúsculas, giro de ±30° a ±90° e pilha mais bagunçada. O risco de base sob cada letra mantém b/d/p/q e n/u distinguíveis.
- **3º ano (trilhas 9–12):** troca de caixa — trilha 9 com casas-âncora maiúsculas e asteroides minúsculos, trilha 10 o inverso; trilhas 11–12 com asteroides de caixa sorteada, casas vazias, giro total e pilha mais alta e sobreposta.

Tabela completa dos parâmetros em `docs/jogos-mecanicas.md` (seção 16).

**Indicadores individuais:**

- **[E] Trocas por letra** (asteroide X solto na casa Y): letras vizinhas na sequência versus letras parecidas na forma (b/d, p/q, M/W, n/u).
- **[E] Ordem de montagem escolhida:** começa por A–Z, pelas vogais ou pelas letras do próprio nome.
- **[E] Desempenho com e sem guia**, e com caixa trocada (trilhas 9–12).
- **[E] Tempo até a primeira jogada e entre encaixes**, por letra.

**Limite:** com guia em todas as casas (trilhas 1, 2, 5, 6) a tarefa é sobretudo correspondência visual; a ordem alfabética só é avaliada de fato nas trilhas sem guia. O breakout é recompensa e não mede aprendizagem. As estrelas usam o limiar de tempo padrão da plataforma, pensado para 5 desafios (3★ = sem erro e até 40 s na montagem inteira), o que é exigente para 26 encaixes.

**Base local:** `Mercado Alien/main.js` (`TRACKS`, `tryPlace`).

##### Legado (Mercado Alien, até 20/12/2026)

**Entrada sugerida:** 1º–3º ano; etapas com expressões após compreensão de adição.

**Benefícios e avaliação:** comparar magnitudes e, em parte das tarefas, calcular antes de comparar. Permite distinguir leitura de numerais, uso de sinais e comparação de uma soma com outro número.

**Progressão efetiva:** parâmetro de faixa de 10 a 100 e prazo de 15 a 7 segundos. A partir da trilha 7, pode aparecer uma expressão de soma em um lado; ela é sorteada, não garantida em todo desafio. A fórmula de geração pode produzir números além do parâmetro nominal.

**Indicadores individuais:**

- **[E] A1 em número–número versus soma–número**, unidade: comparação.
- **[E] Confusões entre `>`, `<` e `=`**, separadas por tipo de apresentação.
- **[E] Erros e expirações por faixa real de valores**, registrando os valores gerados, não apenas o número da trilha.

**Limite:** escudos perdidos misturam consequências de jogo; não substituem uma classificação dos erros matemáticos.

**Base local (legado):** `Mercado Alien/legacy-mercado-alien.js` (`levels`, `generateProblem`).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Quais valores ou expressões apareceram à esquerda e à direita?
- Quais os valores numéricos avaliados de cada lado e a relação correta (`>`, `<` ou `=`)?
- Quais símbolos/opções foram oferecidos e quais apoios visuais ou modo estavam ativos?
- Qual prazo, quantidade de escudos e parâmetros de geração estavam configurados?

**Dados da tentativa**

- Qual relação o jogador escolheu? A relação está correta?
- Qual confusão ocorreu entre maior, menor e igualdade?
- A tentativa ocorreu dentro do prazo? Houve expiração sem resposta?
- Quantos escudos havia antes/depois e qual evento causou a perda?

**Unidade e limite:** uma comparação é uma resposta. Registrar expressão exibida e valores reais permite separar cálculo de comparação; perder escudo não identifica sozinho a causa do erro.

**Base local:** `Mercado Alien/main.js`.

---
