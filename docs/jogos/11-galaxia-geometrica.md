# Ficha do jogo — Galáxia Geométrica

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Galáxia da Matemática/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `geometry-core.js`, `geometry-score.js`, `geometry.css`, `geometry.js`, `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `geometry-score.js` → `../utils/elapsed.js` → `../utils/stars.js` → `../utils/result.js` → `geometry-core.js` → `geometry.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Foguete.png`; objetos da capa/trilhas: spaceship → HY-Foguete.png; crystal → HY-Cristal.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/11-galaxia-geometrica.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:241, jogos-pedagogia.md:270, telemetria.md:349

## Mecânica e implementação

**Pasta:** `Galáxia da Matemática/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática e lógica — reconhecimento de figuras
**Estrutura ativa:** 12 trilhas × 5 desafios (3 escolhas + 2 voos)

#### Mecânica e comportamento atuais

A página carrega `geometry-score.js`, `geometry-core.js` e `geometry.js`, sem o `main.js` aritmético antigo. Os três primeiros desafios pedem selecionar uma figura entre três opções e confirmar; cada voo exige coletar dez figuras-alvo. O repertório cresce de três até doze figuras. A partir da trilha 6, o alvo muda após 3 e 6 coletas; a partir da 9, opções do reconhecimento podem aparecer rotacionadas. Nave guiada por mouse, toque ou setas. Há pausa manual e por perda de foco/visibilidade; isso pausa a simulação, sem descontar genericamente o tempo usado pelas estrelas. Pontuação fixa: +100 por resposta/coleta correta e −50 por incorreta, piso zero; erros não removem coletas. Barra de progresso própria e `HY.stars` com chave `galaxia-geometrica`.

**Escala do voo (15/12/2026):** nave e formas são proporcionais a `min(largura, altura)` da arena (`metrics()` em `geometry.js`): nave = 28% (proporção 4:3), forma = 19%, expostas como `--geo-ship-w/--geo-ship-h/--geo-shape` na `#geo-arena`. Antes eram 56x42 e 46 px fixos (cerca de 2,5x a nave e 2,1x as formas em desktop; 1,8x e 1,5x no celular). Hitbox = 72% x 70% da soma das meias-medidas nave+forma (proporção igual à antiga 37x31); limites da nave, surgimento e saída das formas usam as meias-medidas; velocidades continuam em função da largura (mesmo tempo de travessia) e o `ResizeObserver` recalcula tudo. Toque: deslocamento do dedo = meia altura da nave + 20 px.
**Velocidade das formas por trilha (15/12/2026):** as formas cruzam a arena da direita para a esquerda a `largura x 0,10 x TRACK_SPEED[trilha]` px/s (tabela `TRACK_SPEED` em `geometry.js`, sem progressão interna dentro da trilha). Antes: `largura x (0,10 + trilha x 0,0035)` (1,0x a 1,39x). Tabela (trilhas 1 a 12): 1,00 / 1,09 / 1,18 / 1,27 (1º ano), 1,36 / 1,45 / 1,55 / 1,64 (2º), 1,73 / 1,82 / 1,91 / 2,00 (3º). Travessia teórica da arena: 10,0 s na trilha 1, 7,9 s na 4, 6,1 s na 8 e 5,0 s na 12. O intervalo de surgimento (`1,15 - trilha x 0,035`, mín. 0,65 s) permanece.
**Mais tempo no voo (21/12/2026):** o voo não tem cronômetro (termina ao coletar 10 formas corretas); o que limitava o jogador era a janela de reação (formas cruzando a arena) e o ritmo de surgimento. **Ajuste de ritmo (22/12/2026):** fatores separados em `geometry.js`: `FLIGHT_SPEED_FACTOR = 1.2` (velocidade das formas dividida por 1,2, 2,5x a velocidade de 21/12) e `FLIGHT_SPAWN_FACTOR = 1.2` (intervalo de surgimento multiplicado por 1,2, sem buracos na tela). `TRACK_SPEED` (progressão) preservada; os valores antigos (`FLIGHT_TIME_FACTOR = 3`) ficaram comentados. Travessia teórica: 12,0 s (trilha 1) a 6,0 s (trilha 12). Medição com robô no headless (1366x768): trilha 1 voos de 18,3 e 17,0 s antes; trilha 12, 21,8 e 21,7 s antes (depois de 21/12, mesmo robô: trilha 1 = 68,1 e 64,6 s; trilha 12 = 48,9 e 66,9 s; 3 testes em paralelo, com ruído). Efeito colateral: as estrelas do `HY.stars` dependem do tempo de relógio, então 3 estrelas ficam mais difíceis nos voos.
**Visual espaço:** fundo `assets/image/Assets/HY-Cenario-Espaco-Fundo.png` na página e na arena (véu escuro 40%, borda ciano), ativado só se o PNG carregar (classe `geo-bg-ok` em `<html>`; senão vale o fundo escuro pontilhado antigo, comentado como fallback). Painéis sólidos "vidro da cabine" (#101735, borda ciano) no HUD/instrução do voo (`.geo-cabin`), no reconhecimento, no resultado e na mensagem de feedback; pontuação e fase viram cápsulas sólidas.

**Fontes locais:** `geometry.js`, `geometry-core.js`, `geometry-score.js`, `geometry.css`.

---

## Pedagogia

**Entrada sugerida:** anos iniciais, com seleção das trilhas conforme o repertório de figuras e acesso aos controles.

**Benefícios e avaliação:** reconhecer figuras planas e manter um critério de seleção durante a pilotagem. Separar reconhecimento conceitual de coordenação motora e atenção na coleta.

**Progressão efetiva:** 12 trilhas, cada uma com três escolhas entre figuras e dois voos de dez coletas. O repertório cresce de três até doze figuras. A partir da trilha 6 o alvo muda após 3 e 6 coletas; nas trilhas 9–12 algumas opções são rotacionadas. O voo acelera conforme a trilha, por tabela explícita de multiplicador da velocidade das formas: 1,00 / 1,09 / 1,18 / 1,27 (1º ano), 1,36 / 1,45 / 1,55 / 1,64 (2º), 1,73 / 1,82 / 1,91 / 2,00 (3º), sobre a velocidade-base de 10% da largura da arena por segundo. Desde 22/12/2026 a velocidade efetiva é dividida por 1,2 (`FLIGHT_SPEED_FACTOR`), 2,5x mais rápida que a versão de 21/12, e o ritmo de surgimento é multiplicado por 1,2 (`FLIGHT_SPAWN_FACTOR`), para que haja formas na tela o tempo todo; a travessia passa a durar 12 s (trilha 1) a 6 s (trilha 12). A progressão relativa entre trilhas é mantida.

**Indicadores individuais propostos:**

- **[E] A1 no reconhecimento por figura**, unidade: alternativa confirmada; registrar orientação e distratores.
- **[E] Coletas corretas e incorretas por alvo**, separando as transições de alvo das escolhas estáticas.
- **[M] Nomeação e descrição das propriedades da figura**, fora da pilotagem.

**Limites:** +100/−50 são pontos fixos, sem bônus de velocidade. A simulação pausa por foco/visibilidade, mas o cálculo compartilhado de estrelas continua usando tempo de relógio dividido por cinco; 20 coletas não equivalem a duas escolhas simples. As etiquetas acessíveis incluem os nomes das figuras, portanto o apoio recebido também depende do modo de acesso. O conjunto inclui estrela e oval; discutir suas características sem reduzir toda figura a um polígono regular.

**Base local:** `Galáxia da Matemática/index.html`, `geometry-core.js`, `geometry.js`, `geometry-score.js`. `main.js` aritmético está preservado e não é carregado.

---

## Telemetria (indicadores específicos)

**Dados do desafio — reconhecimento (desafios 1–3)**

- Qual figura deve ser reconhecida? Registrar identificador e nome.
- Quais figuras foram oferecidas, em que ordem, com quais cores e orientações?
- Qual alternativa é correta e quantas alternativas foram apresentadas?
- Qual é o repertório de figuras liberado na trilha?

**Dados da tentativa — reconhecimento**

- Qual figura o jogador selecionou e qual confirmou? A seleção anterior à confirmação é exploratória.
- A resposta confirmada está correta? Se não, qual figura foi confundida com o alvo?
- Qual foi o tempo até cada confirmação e quantas confirmações ocorreram até o acerto?

**Dados do desafio — pilotagem (desafios 4–5)**

- Quais figuras-alvo foram sorteadas, em qual ordem e em quais contagens o alvo muda?
- Qual a meta de coletas, velocidade e frequência de surgimento dos objetos?
- Quais objetos efetivamente surgiram, seus identificadores e o alvo vigente em cada surgimento?

**Dados da tentativa — pilotagem**

- Qual figura foi tocada pela nave, em qual alvo vigente e contagem de coletas?
- A coleta foi correta? Qual a contagem e a pontuação antes/depois do contato?
- Quais figuras passaram sem contato? Registrar como não coletadas, separadas de colisões incorretas.
- Houve pausa manual, perda de foco, troca automática de alvo, retomada ou abandono? Quais durações?
- Quantas coletas corretas e incorretas ocorreram antes da conclusão do voo?

**Unidade e limite:** cada confirmação ou coleta é uma subunidade. Um voo concluído é um desafio, não dez desafios. A pontuação é fixa (+100/−50); a pausa da simulação não garante desconto no tempo compartilhado de estrelas.

**Base local:** `Galáxia da Matemática/geometry-core.js`, `geometry.js` e `geometry-score.js`; o `main.js` aritmético antigo não é carregado.

---
