# Ficha do jogo — Trem da Soma e Subtração

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Trem da Soma e Subtracao/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Trem.png`; objetos da capa/trilhas: train → HY-Trem.png; carriage → HY-VagaoTrem.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/21-trem-da-soma-e-subtracao.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:454, jogos-pedagogia.md:480, telemetria.md:601

## Mecânica e implementação

**Pasta:** `Trem da Soma e Subtracao/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — adição e subtração
**Estrutura ativa:** 12 trilhas × 5 contas sorteadas

#### Mecânica e comportamento atuais

**Dinâmica do trem e do monstro (21/12/2026, substitui a barra de tempo):** no gameplay, o painel sólido da estação (creme com borda marrom e toldo listrado) mostra a instrução (`.hy-instruction`), a conta (`a op b = [ ]`, sem a locomotiva, que agora anda na cena) e 3 opções. Abaixo dele, uma cena aberta, sem quadro, ocupa toda a faixa até o fim da área útil (SVG em `#track-scene`, montado por `buildTrackScene`; viewBox calculado pelo tamanho da área em `computeLayout`, sem distorção). O céu e o gramado são o próprio fundo da página: `syncGrass` alinha o topo do `.grass` fixo ao horizonte da cena. Um trem (`HY-Trem.png` + 2 vagões no 1º ano e 3 a partir da T5, `HY-Trem-Vagao-Azul/Amarelo/Verde.png`) anda da esquerda para a direita sobre `HY-Trilho-Tile.png` até a encruzilhada (`HY-Trilho-Desvio.png`), que fica no meio da largura (45% e desvio comprimido na horizontal no celular em pé). A alavanca (`HY-Alavanca-Trilho-Esq.png`) fica logo antes dela. O trem chega à encruzilhada em `CHALLENGE_SECONDS` = 30 s, o mesmo prazo da barra antiga, igual em todas as trilhas: a velocidade é a distância até o desvio dividida por 30 s. Por padrão o desvio (destaque vermelho pulsante) manda o trem pelo ramo curvo até a boca do monstro (`HY-Monstro-Boca.png`, canto inferior direito; o trem é cortado na borda da boca por `clipPath`). Errar: `HY.score.wrong()`, a opção fica apagada e a criança tenta de novo enquanto o trem anda. Acertar antes da encruzilhada: `HY.score.correct()`, o número voa para o vagão da conta, a alavanca troca para `HY-Alavanca-Trilho-Dir.png` com animação, o destaque passa a verde no reto e o trem acelera e sai pela direita; então vem a próxima conta por `HY.transition.next`. Se o trem chega à encruzilhada sem acerto, as opções travam, o trem segue pelo ramo, o monstro mastiga e mostra "NHAM!", conta como erro (`HY.score.wrong()`), a resposta certa aparece em laranja no vagão da conta e o jogo passa à próxima conta (antes, tempo esgotado reiniciava a trilha). Não há mais modal entre contas: na 5ª conta, acertando ou não, vem `HY.result`. Animações por `requestAnimationFrame` com dt limitado (aba oculta pausa o trem); sair do gameplay ou trocar de desafio cancela rAF e timeouts (`stopTrainRun`/`runToken`); a cena se refaz ao redimensionar, preservando o progresso. Decoração só de fundo (`aria-hidden`): sol, nuvens, pássaros e balão no céu (`#scenery`, também na capa e na seleção); moinho, casas e árvores pequenas no horizonte; celeiro, cerca, vaca, ovelha, árvore, flores e cogumelo no chão, longe do trilho, da alavanca e da boca. Funções antigas (`startTimer`, `.timer-container`, modal de resultado) continuam no arquivo, sem uso. Ajustes de 21/12/2026 (2ª rodada): o trilho reto vai de borda a borda da tela (retângulos com o tile, `aria-hidden`, desenhados além do viewBox com `overflow: visible`) e o trem sai pela borda da tela. O monstro fica mais abaixo e à direita, com as costas cortadas pela borda, e os chifres não ficam mais sob o trilho. Para isso, o tile e o desvio usam escala vertical `KY` = 1,6 (horizontal `K` = 1,3; 0,8 no celular em pé), e o ramo curvo termina dentro da boca. As nuvens em cápsula foram desativadas (loop com 0 repetições) e o sol pulsa devagar (`sunPulse` 3,6 s) em vez de girar. Os pássaros do céu usam só `HY-Passaro-Voando.png`, estático na pose de voo, atravessando o céu para a direita. A alternância com `-2` ficou comentada, e antes eles eram `HY-Passaro.png`, de asas fechadas. No chão há um curral (`buildFarm`): a cerca (`HY-CercaFazenda.png` repetida) sai da borda esquerda da tela até antes da alavanca, faz um canto e desce (`HY-CercaFazendaV.png`) até a borda de baixo da tela. Dentro ficam celeiro, árvore, cogumelo, vaca e ovelha; no celular em pé o curral é estreito e fica só com celeiro, vaca e ovelha. Há flores abaixo da alavanca e na grama entre a curva do ramo e a cabeça do monstro. A tela de jogo não tem mais o padding inferior do `.container`, então cerca e monstro podem sair pela borda de baixo. O canto do curral tem um mourão só: o eixo da cerca vertical passa pelo centro do último mourão da horizontal, e a tampa de cima da vertical é cortada por `clipPath`. O sol fica encostado no canto superior direito, parcialmente cortado. Os pássaros voam entre o painel da conta e o horizonte, a 44vh e 49vh, sem cruzar o sol. **Erro acelera o trem (21/12/2026):** cada erro no desafio multiplica a velocidade do trem por 1,5, de forma cumulativa (`trainHurry`, `HURRY_FACTOR`), e o tempo até o desvio cai na mesma proporção. Há um limite: depois de um erro sobram pelo menos 3,5 s até o desvio (`HURRY_MIN_SECONDS`); se já falta menos que isso, o trem não acelera. O feedback é um tranco, fumaça forte na chaminé e linhas de velocidade atrás do último vagão. A velocidade volta ao normal no desafio seguinte. Mantidos: `HY.score.wrong()` a cada erro, nova tentativa enquanto o trem anda, e o monstro engole o trem se ele chegar ao desvio sem acerto. O sol fica sempre por cima dos pássaros (`z-index`).

Desde 14/12/2026 o jogo gera o próprio banco por trilha (`FAIXAS`/`buildPool`/`pickChallenges` em `main.js`), sempre com 5 contas distintas (sem repetir conta nem resposta quando possível); `HY.rand.NUMEROS` não é mais usado (tinha só 4 itens na trilha 1). Faixas: T1 soma ≤5, T2 5–8, T3 8–10, T4 10–15 (1º ano); T5 subtração ≤10, T6 10–15, T7 15–20, T8 soma 15–21, T9 20–25, T10 subtração 20–28, T11 soma 25–40, T12 mistura >30. Alternativas embaralhadas com `HY.shuffle`; sair do gameplay cancela timer e timeouts. (Texto antigo:) Sorteia `HY.rand.NUMEROS` por `CRITERIOS`, com resultado desconhecido nas primeiras trilhas. Escolhe/preenche o vagão numérico e usa cronômetro. Mantém armazenamento próprio (`math_train_v4`) e `HY.stars`. A substituição do catálogo por palavras cruzadas permanece planejada; não há jogo de palavras cruzadas carregado nesta página.

**Fontes locais:** `main.js`, `utils/rand.js`.

---

## Pedagogia

**Entrada sugerida:** 1º–3º ano.

**Benefícios e avaliação:** exercitar cálculo de soma e diferença e relacionar a resposta à operação apresentada. Pode apoiar fluência em fatos conhecidos, desde que a pressão do timer não preceda a compreensão.

**Progressão efetiva (14/12/2026):** o jogo gera as contas por trilha (`FAIXAS` em `main.js`), sempre 5 contas distintas. 1º ano: T1 soma até 5, T2 de 5 a 8, T3 de 8 a 10, T4 de 10 a 15. 2º ano: T5 subtração até 10, T6 de 10 a 15, T7 de 15 a 20, T8 soma de 15 a 21. 3º ano: T9 soma de 20 a 25, T10 subtração de 20 a 28, T11 soma de 25 a 40, T12 mistura acima de 30. Faixas do 2º e 3º ano ainda sem validação pedagógica.

**Tempo e erro (21/12/2026):** o prazo é o trem andando até o desvio, 30 s por conta em todas as trilhas, como na barra antiga. A criança pode errar e tentar de novo enquanto o trem anda (cada erro conta em `HY.score.wrong`). Se o tempo acaba, o monstro engole o trem, a resposta certa aparece no vagão da conta, o caso conta como erro e o jogo passa à conta seguinte: a trilha não recomeça mais. Assim, as estrelas da trilha refletem erros e expirações. A telemetria futura deve separar a expiração (trem engolido) da resposta errada. Desde 21/12/2026, cada erro deixa o trem 1,5× mais rápido (cumulativo), mas sempre sobram ao menos 3,5 s até o desvio depois do erro. Isso desestimula o chute e dá senso de urgência. Ainda falta validar com a equipe pedagógica se essa pressão é adequada ao 1º ano.

**Indicadores individuais:**

- **[E] A1 por operação e faixa real**, unidade: problema.
- **[E] Acertos independentes por fato numérico em reapresentações**, distinguindo repetição do mesmo item de generalização.
- **[E] Expiração versus erro de resposta**, com tempo ativo e prazo configurado.

**Limite:** verificar quantidade suficiente de itens por trilha; `pick` pode devolver menos que cinco quando o filtro deixa um banco pequeno. Não interpretar interrupção técnica como fracasso pedagógico.

**Base local:** `Trem da Soma e Subtracao/main.js`, `utils/rand.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Quais operandos, operação e resultado completo foram sorteados?
- Qual valor deve preencher o vagão e quais alternativas estão disponíveis?
- Qual critério de dificuldade, apoio visual e prazo foram utilizados?
- Quantos itens válidos foram realmente sorteados para a trilha?

**Dados da tentativa**

- Qual vagão/valor o jogador escolheu e a resposta está correta?
- Se incorreta, qual a diferença assinada em relação à resposta correta?
- Quantas tentativas e quanto tempo restava em cada submissão?
- Houve expiração, reinício ou conta ausente? Registrar eventos separados.

**Base local:** `Trem da Soma e Subtracao/main.js` e `utils/rand.js`. O jogo ativo continua aritmético; palavras cruzadas são planejamento.

---
