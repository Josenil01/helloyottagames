# Ficha do jogo — Defesa do Castelo Matemático

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Defesa do Castelo Matematico/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Castelo.png`; objetos da capa/trilhas: castle → HY-Castelo.png; catapult → HY-Catapulta.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/03-defesa-do-castelo-matematico.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:105, jogos-pedagogia.md:123, telemetria.md:132, proximos_passos.md

## Mecânica e implementação

**Pasta:** `Defesa do Castelo Matematico/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — adição e subtração
**Estrutura ativa:** 12 trilhas × 5 desafios × 3 contas

#### Mecânica e comportamento atuais

Escolha do resultado entre alternativas, cronômetro e animação de disparo. Cada desafio tem **3 contas** e **3 zumbis distintos** (`zombie-girl`, `zombie-redhead`, `zombie-cap`; substituíram os lobos para não sugerir maus-tratos a cães): cada conta certa faz o canhão (`defense-cannon`) acertar o próximo zumbi; o desafio é vencido quando os 3 caem. A cada zumbi derrotado, os restantes se aproximam do castelo **50% mais rápido** (acumulativo: 1×, 1,5×, 2,25×; `SPEEDUP_PER_ZOMBIE`). A primeira conta do desafio vem de `LEVELS`; as outras duas são geradas por `buildChallengeCalcs` na mesma faixa da trilha (operações e tamanho dos números dos 5 itens da trilha). O cronômetro vale para as 3 contas e pausa durante o disparo; a velocidade geral (`BASE_SPEED = 1.5`) é 50% maior que a do primeiro ajuste, então o desafio dura cerca de 60 s sem acertos (era ~90 s), antes das acelerações por zumbi. A barra de etapas conta desafios (5), não contas: `HY.progress.show` só avança ao derrubar o 3º zumbi. Os ids internos `#wolf-pack`/`.wolf` foram mantidos. Erros aumentam a escala do grupo. A soma predomina nas trilhas 1–4, subtração nas 5–8 e operações variam nas finais. Mantém dados próprios em `localStorage` (`math_castle_cannon_v3`) além de `HY.stars`.

**Layout (14/12/2026):** o castelo é o PNG `HY-Castelo.png` (`data-hy-object="castle"`; o SVG antigo ficou oculto no HTML), com lado `--cs = min(75% da altura acima do chão, 30vw)` (46vw até 700 px de largura). O canhão fica sobre a torre direita (posição/tamanho relativos a `--cs`) e a bala (`#cannon-ball`) sai da boca do canhão, calculada em `animateCannonShot`. Na capa, o canhão `HY-Canhao.png` substitui a catapulta decorativa (CSS `#screen-home.hy-art-scene::before`); o castelo e o canhão do gameplay ficam ocultos fora de `body.in-game`.

**Fontes locais:** `main.js` (`LEVELS`, `CALCS_PER_CHALLENGE`, `buildChallengeCalcs`, `checkAnswer`, `animateCannonShot`).

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano, após compreender as operações sem pressão temporal.

**Benefícios e avaliação:** exercitar fatos aditivos e subtrativos e manter a operação em foco durante a seleção de resposta. O resultado informa desempenho de cálculo sob prazo, não capacidade geral de concentração.

**Progressão efetiva:** adições nas trilhas 1–4, subtrações em 5–8 e alternância posterior, com números maiores. O avanço dos zumbis acrescenta pressão temporal e visual, distinta da dificuldade matemática.

**Indicadores individuais:**

- **[E] A1 por operação**, unidade: problema, discriminando faixa numérica.
- **[E] Proporção de tempos esgotados**, separada da proporção de respostas matematicamente erradas.
- **[M] Comparação do raciocínio em itens equivalentes sem prazo**, para verificar se a dificuldade está no cálculo ou nas condições de execução.

**Limite:** derrota ou lentidão não demonstram desconhecimento da operação. Cada desafio pede 3 contas da mesma faixa (um zumbi derrubado por conta certa); o prazo do desafio cobre as 3 contas e encurta a cada acerto, porque os zumbis restantes avançam 50% mais rápido.

**Base local:** `Defesa do Castelo Matematico/main.js` e `index.html`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual é o valor do primeiro operando?
- Qual é o valor do segundo operando?
- Qual é o resultado da operação e a resposta correta?
- Quantas alternativas foram apresentadas, quais são seus valores e em qual ordem aparecem?

**Dados da tentativa**

- Qual valor o jogador escolheu?
- A resposta está correta?
- Em caso de erro, qual é a diferença numérica entre a resposta escolhida e a resposta correta?

---

## Pendências registradas (proximos_passos.md)

- Substituir a estrutura atual de três lobos por cinco lobos simultâneos, com tamanhos crescentes.
- Derrotar um lobo por desafio correto, do menor para o maior.
- Aplicar animações individuais de entrada e derrota; atualmente o código manipula o grupo.
