# Hello Yotta Games — Documentação Técnica dos Jogos

> Revisão documental: 08/10/2026. Fontes: catálogo local, páginas HTML e scripts efetivamente carregados por cada jogo. Inspeção estática; esta revisão não executou gameplay no navegador.
> Objetivo: servir de referência para desenvolvedores que vão dar manutenção e para o time de produto entender o que foi implementado.

> **Atualização geral 14/12/2026 — tela de resultado padrão.**
>
> - **Tela de fim de trilha:** os 40 jogos usam `HY.result` (`utils/result.js`): "Trilha concluída!" ("Jogo concluído!" na última), as 3 estrelas da trilha, troféu e botão "Continuar" numa linha só. Os modais antigos ficam no código como fallback. Avisos entre desafios e telas de derrota não mudaram.
> - **Destino do "Continuar":** sempre a tela de seleção de trilhas/fases, nos 40 jogos (decisão do usuário, 14/12/2026). Fábrica de Acentos, Maiúsculo vs Minúsculo, Teclado Monstro, Mercado Alien e Galáxia Geométrica antes iniciavam a próxima trilha; a linha antiga ficou comentada no código.
> - **Tela "Como vamos jogar?" desativada:** em Aprendendo a Digitar, Vogais, Digite o Resultado e Mercado Alien a capa vai direto às trilhas no modo Escola. No Digite o Resultado e no Mercado Alien isso desligou a ajuda visual de contar objetos, que só existia no modo Infantil.
> - **Palavras inteiras:** nenhuma palavra é dividida entre linhas (`styles/game-viewport.css`).


---

## Índice

1. [Caçadores de Coletivos](#1-caçadores-de-coletivos)
2. [Enigmas da Esfinge](#2-enigmas-da-esfinge)
3. [Defesa do Castelo Matemático](#3-defesa-do-castelo-matemático)
4. [Detetives da Ortografia](#4-detetives-da-ortografia)
5. [Digitado](#5-digitado)
6. [Digite o Resultado](#6-digite-o-resultado)
7. [Duelo dos Monstros](#7-duelo-dos-monstros)
8. [Escola de Magia VSA](#8-escola-de-magia-vsa)
9. [Fábrica de Rimas](#9-fábrica-de-rimas)
10. [Fábrica de Acentos](#10-fábrica-de-acentos)
11. [Galáxia Geométrica](#11-galáxia-geométrica)
12. [Galáxia dos Opostos](#12-galáxia-dos-opostos)
13. [Laboratório das Poções](#13-laboratório-das-poções)
14. [Maiúsculo vs Minúsculo](#14-maiúsculo-vs-minúsculo)
15. [Matemática Pirata](#15-matemática-pirata)
16. [Mercado Alien](#16-mercado-alien) — agora **Alfabeto Espacial**
17. [Mercado Maior ou Menor](#17-mercado-maior-ou-menor)
18. [Organiza Tudo](#18-organiza-tudo)
19. [Piratas do Troco](#19-piratas-do-troco)
20. [Sinônimos](#20-sinônimos)
21. [Trem da Soma e Subtração](#21-trem-da-soma-e-subtração)
22. [Aprendendo a Digitar](#22-aprendendo-a-digitar)
23. [Teclado Monstro](#23-teclado-monstro)
24. [Syllables (Sílabas)](#24-syllables-sílabas)
25. [Vowel (Vogais)](#25-vowel-vogais)
26. [Mapa da Ilha do Tesouro](#26-mapa-da-ilha-do-tesouro)
27. [Espelho Mágico](#27-espelho-mágico)
28. [Gráfico em Ação](#28-gráfico-em-ação)
29. [Qual é o próximo](#29-qual-é-o-próximo)
30. [Fábrica das Formas](#30-fábrica-das-formas)
31. [Que horas são](#31-que-horas-são)
32. [Complete a Cobra](#32-complete-a-cobra)
33. [Sudoku Mágico](#33-sudoku-mágico)
34. [Combinando Sorvete](#34-combinando-sorvete)
35. [Mercado Matemágico](#35-mercado-matemágico)
36. [O Caminho Mais Rápido](#36-o-caminho-mais-rápido)
37. [Balança da Descoberta](#37-balança-da-descoberta)
38. [Complete a Sequência](#38-complete-a-sequência)
39. [Contando as Patas](#39-contando-as-patas)
40. [Qual é o Grupo?](#40-qual-é-o-grupo)

---

## Convenções deste documento

- **Catálogo:** 40 jogos: 12 React 18 + Babel standalone e 28 Vanilla JS. React, ReactDOM e Babel são arquivos locais em `vendor/`; Tailwind e fontes podem depender de serviços externos.
- **Execução:** a página HTML define a implementação ativa. Arquivos preservados como legado não descrevem necessariamente a experiência atual. Em particular, Galáxia Geométrica carrega `geometry.js` e Poções carrega `color-sort.js`; seus `main.js` antigos não são carregados. Enigmas mantém `main.js` como ponto de montagem de `SphinxApp`, definida em `sphinx.js`.
- **Persistência:** `HY.stars` usa `sessionStorage`, chave `hy_stars_<gameKey>`, para melhores estrelas e desbloqueio da sessão. Alguns jogos também mantêm dados próprios em `localStorage`; as duas camadas não devem ser confundidas.
- **Pontuação padrão:** +100 por conclusão registrada, com bônus inteiro de velocidade entre 0 e 50; erro registrado subtrai 50, com piso zero. Galáxia Geométrica tem pontuação fixa própria (+100/−50), sem bônus. A unidade pontuada varia: palavra, objeto, par ou desafio.
- **Estrelas:** 3 com zero erros e média de até 8 s; 2 com até um erro **ou** média de até 18 s; 1 pela conclusão. A média usa tempo de relógio da trilha dividido por cinco, sem desconto geral de pausas, leitura ou animações.
- **Áudio:** `HY.playWin/playLose` tenta reproduzir MP3 em `assets/audio/`, ausentes nesta revisão. Sons sintetizados locais de alguns jogos constituem uma camada separada.
- **Trilhas:** a grade compartilhada oferece 12 trilhas. O padrão de cinco desafios tem exceções de conteúdo e de unidade de ação documentadas abaixo; a grade não comprova a existência de 60 itens válidos.
- **Jogos 26–40:** compartilham trilhas, estrelas e cinco desafios, com progressão definida por cada gerador. Vários usam blocos de três trilhas e Pointer Events; isso não é uma regra universal para todos os geradores.
- **Rastreabilidade:** [auditoria de 08/10/2026](auditoria-documentacao-2026-10-08.md) lista as páginas e scripts locais dos 40 jogos e as divergências de catálogo.

---

## 1. Caçadores de Coletivos

**Pasta:** `Caçadores de Coletivos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — coletivos
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

### Mecânica e comportamento atuais

Usa `HY.challenges.buildLevels('coletivo', HYWords, 12)` e os quatro componentes React compartilhados. Cada trilha normalmente contém dois match, uma associação, um intruso e uma frase; há fallbacks para match quando faltam dados. A sequência solicitada de dois match, duas associações e uma frase ainda não foi implementada.

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`.

---

## 2. Enigmas da Esfinge

**Pasta:** `Canhões de ouro/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português e lógica — interpretação de pistas
**Estrutura ativa:** 12 trilhas × 5 enigmas fixos

### Mecânica e comportamento atuais

O HTML carrega `riddles.js` e `sphinx.js` antes de `main.js`; o final de `main.js` monta `<window.SphinxApp />`. Cada enigma contém enunciado, resposta, dois distratores e explicação. As três alternativas são embaralhadas. Acerto deixa a esfinge feliz e libera avanço manual; erro desabilita a alternativa e anima a sucção do explorador por 1,7 s, permitindo nova tentativa. O código matemático antigo permanece preservado, mas seu componente `App` não é montado. **Visual (15/12/2026):** fundo `HY-Cenario-Egito-Fundo.png` na capa, trilhas e gameplay; painel de papiro sólido (#f3dfb0) com borda em faixa azul/dourada em CSS. Expressões da esfinge por estado: padrão e capa = `HY-Esfinge-Brava.png`; erro = `HY-Esfinge-Brava-Boca-Aberta.png` durante a sucção (`.sphinx-mouth-anchor` em x=36%, y≈45,7%); acerto = `HY-Esfinge.png` (sorrindo); as 3 são pré-carregadas e voltam à brava no próximo enigma. O indicador "Trilha N · Enigma X/5" passou para o kicker do painel. Fluxo: capa → mapa → enigmas → conclusão. Estrelas usam a chave `enigmas-esfinge` inicializada em `main.js`.

**Fontes locais:** `Canhões de ouro/riddles.js`, `sphinx.js`, `main.js`, `sphinx.css`.

---

## 3. Defesa do Castelo Matemático

**Pasta:** `Defesa do Castelo Matematico/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — adição e subtração
**Estrutura ativa:** 12 trilhas × 5 desafios × 3 contas

### Mecânica e comportamento atuais

Escolha do resultado entre alternativas, cronômetro e animação de disparo. Cada desafio tem **3 contas** e **3 zumbis distintos** (`zombie-girl`, `zombie-redhead`, `zombie-cap`; substituíram os lobos para não sugerir maus-tratos a cães): cada conta certa faz o canhão (`defense-cannon`) acertar o próximo zumbi; o desafio é vencido quando os 3 caem. A cada zumbi derrotado, os restantes se aproximam do castelo **50% mais rápido** (acumulativo: 1×, 1,5×, 2,25×; `SPEEDUP_PER_ZOMBIE`). A primeira conta do desafio vem de `LEVELS`; as outras duas são geradas por `buildChallengeCalcs` na mesma faixa da trilha (operações e tamanho dos números dos 5 itens da trilha). O cronômetro vale para as 3 contas e pausa durante o disparo; a velocidade geral (`BASE_SPEED = 1.5`) é 50% maior que a do primeiro ajuste, então o desafio dura cerca de 60 s sem acertos (era ~90 s), antes das acelerações por zumbi. A barra de etapas conta desafios (5), não contas: `HY.progress.show` só avança ao derrubar o 3º zumbi. Os ids internos `#wolf-pack`/`.wolf` foram mantidos. Erros aumentam a escala do grupo. A soma predomina nas trilhas 1–4, subtração nas 5–8 e operações variam nas finais. Mantém dados próprios em `localStorage` (`math_castle_cannon_v3`) além de `HY.stars`.

**Layout (14/12/2026):** o castelo é o PNG `HY-Castelo.png` (`data-hy-object="castle"`; o SVG antigo ficou oculto no HTML), com lado `--cs = min(75% da altura acima do chão, 30vw)` (46vw até 700 px de largura). O canhão fica sobre a torre direita (posição/tamanho relativos a `--cs`) e a bala (`#cannon-ball`) sai da boca do canhão, calculada em `animateCannonShot`. Na capa, o canhão `HY-Canhao.png` substitui a catapulta decorativa (CSS `#screen-home.hy-art-scene::before`); o castelo e o canhão do gameplay ficam ocultos fora de `body.in-game`.

**Fontes locais:** `main.js` (`LEVELS`, `CALCS_PER_CHALLENGE`, `buildChallengeCalcs`, `checkAnswer`, `animateCannonShot`).

---

## 4. Detetives da Ortografia

> Atualização 14/12/2026: o `main.js` embaralha as opções (Match e Sentence) e as palavras do Intruso a cada desafio (`useMemo` com `shuffleSeed`), pois no banco a resposta vinha sempre primeiro; a checagem segue pelo valor. Connect não muda.

**Pasta:** `Detetives da Ortografia/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — ortografia
**Estrutura ativa:** 12 trilhas × 5 desafios

### Mecânica e comportamento atuais

Consome `window.HYOrtografia`, com escolhas, associação, intruso e completar frase. A renderização já usa `HYChallenges.Match/Connect/Intruder/Sentence`; os componentes são carregados via Babel antes de `main.js`. Não tratar os antigos trechos JSX duplicados como arquitetura atual.

**Fontes locais:** `utils/ortografia.js`, `utils/challenges/`, `main.js`.

---

## 5. Digitado

**Pasta:** `Digitado/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — transcrição e digitação
**Estrutura ativa:** 12 trilhas × 5 palavras sorteadas

### Mecânica e comportamento atuais

Sorteia cinco entradas de `HY.rand.PALAVRAS` por dificuldade: fácil nas trilhas 1–4, médio nas 5–8 e difícil nas 9–12. Captura `keydown` global durante a partida, sem campo de texto. Mostra emoji e palavra com letras progressivamente preenchidas. Modo infantil usa maiúsculas; fundamental usa inicial maiúscula e demais minúsculas. Valida letra a letra sem remover acentos. Pontua ao completar a palavra; cada tecla incorreta registrada penaliza. Não há boletim por palavra nem pausa por perda de foco nesta implementação.

**Layout (21/12/2026):** a área de interação é um painel sólido (teal escuro) de ~82% da largura (94% em telas estreitas) e altura até a margem inferior, abaixo da faixa do topo; cartão da figura, casas das letras (tamanho calculado pelo número de letras, sempre numa linha) e instrução usam `vmin`/`dvh`.

**Fontes locais:** `main.js`, `utils/rand.js`, `utils/words.js`.

---

## 6. Digite o Resultado

**Pasta:** `Digite o resultado/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — cálculo e registro numérico
**Estrutura ativa:** 12 trilhas × 5 operações

### Mecânica e comportamento atuais

Gera adições e subtrações e recebe o resultado pelo teclado. `maxVal` vai de 5 a 100 e o prazo por questão de 15 a 8 segundos. Modo infantil acrescenta representações visuais de quantidades. Cada trilha usa `count: 5`; não são quantidades variáveis de operações.

**Fontes locais:** `main.js` (`gameLevels`, geração e handlers de teclado).

---

## 7. Duelo dos Monstros

> Atualização 14/12/2026: o avanço de 800 ms (`advanceTimer`) é cancelado ao sair do gameplay, e o próximo desafio não monta se a criança sair durante o fade-out.

**Pasta:** `Duelo dos Monstros/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — comparação de números
**Estrutura ativa:** 12 trilhas × 5 comparações fixas

### Mecânica e comportamento atuais

Compara pares numéricos por `>`, `<` ou `=`, com feedback de monstros. Não é um jogo de escolher o resultado de uma conta, apesar da descrição atual no catálogo. As faixas se sobrepõem e chegam a 100. Mantém `localStorage` próprio (`monstros_comparacao_v1`) e estrelas de sessão.

**Fontes locais:** `main.js` (`LEVELS`, validação de comparação).

---

## 8. Escola de Magia VSA

> Atualização 14/12/2026: o `main.js` embaralha por desafio `options`, `words`, `leftWords` e `rightWords` antes de passar ao componente; a conferência é por valor. Os timeouts de vitória e de shake ficam em `timersRef` e são cancelados ao voltar, ao iniciar trilha e ao desmontar.

**Pasta:** `Escola de Magia VSA/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — substantivos, verbos e adjetivos
**Estrutura ativa:** 12 trilhas × 5 desafios

### Mecânica e comportamento atuais

Consome `window.HYGramatica` de `utils/gramatica.js`. A renderização já foi migrada para os quatro componentes `HYChallenges`, carregados antes de `main.js`. Usa escolhas, associação, intruso e frases; a classificação gramatical presente em `HYWords` não substituiu este banco ativo.

**Fontes locais:** `utils/gramatica.js`, `utils/challenges/`, `main.js`.

---

## 9. Fábrica de Rimas

**Pasta:** `Fábrica de Rimas/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — relações de rima
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

### Mecânica e comportamento atuais

> Atualização 15/12/2026: o jogo deixou de usar `buildLevels` (mantido no `main.js` como `LEVELS_LEGACY`, fallback). O `main.js` tem gerador próprio (`construirNiveisRima`) com regra de rima por terminação a partir da vogal tônica (`RIMA.chave`). Cada trilha: 2 desafios "rima com a figura" (3 opções), 1 "ligar pares" (3 famílias de rima distintas, sem ambiguidade), 2 "rima com a figura" (4 opções). Enunciado fixo "QUAL PALAVRA RIMA COM A FIGURA?" (sem o nome); a caixa do nome mostra "?" e, só após o acerto, o nome é revelado (caixa e enunciado "GATO RIMA COM RATO", terminação destacada). Exatamente 1 opção rima com o nome; as demais não rimam (1º ano: final de 2 letras diferente do alvo e da resposta; demais anos: 3 letras). Figuras inequívocas (20): GATO, PATO, VACA, MACACO, BOLA, FACA, LATA, ESCOLA, VELA, COLA, GALINHA, LUVA, CHUVA, ESTRELA, MÃO, PÃO, BURACO, PENTE, MOLA, JANELA. Descartadas por ambiguidade: RATO, SAPATO, PANELA, LUA, CORAÇÃO, AVIÃO, PATA, CANELA. O modo "qual NÃO rima" (intruso) foi desativado: a figura era a da palavra sem rima e não tinha relação com o desafio. Limite de letras por trilha (alvo): 4,4,4,4,5,5,6,6,6,6,7,7 (respostas e distratores +1). Palavras pouco conhecidas ficam fora (DATO, NATO, FATO, PUA etc.). Validado em 300 gerações x 60 desafios sem falhas.
> Correção 15/12/2026 (usuário): nome da figura visível desde o início nos desafios 1, 2 e 3 (enunciado "QUAL PALAVRA RIMA COM [NOME]?"); oculto ("?", enunciado "...COM A FIGURA?") só nos desafios 4 e 5, revelado após o acerto com a terminação destacada. `ChallengeMatch.js` ganhou a prop opcional `dropHint` (padrão "Arraste a letra aqui!" inalterado); a Fábrica de Rimas passa "Arraste a palavra aqui!". O texto das opções ganhou cor explícita (#0f172a) para garantir contraste sobre o botão laranja.
> Pendências em arquivos compartilhados: `utils/words.js` lista como rimas MACACO~PALHAÇO, FOGO~DIÁLOGO, GALINHA/VIZINHA/COZINHA~RAINHA (não rimam); `buildLevels` gera distratores de match que podem rimar com o alvo.

Usa `HY.challenges.buildLevels('rimas', HYWords, 12)` e componentes compartilhados. O gerador oferece escolhas, associação, intruso e completar frase, com fallbacks. Não exige produção livre de versos. Intrusos ainda são selecionados pela ausência do atributo no banco, sem comprovar diferença sonora em relação ao grupo.

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`, `main.js`.

---

## 10. Fábrica de Acentos

> Atualização 14/12/2026: todos os timeouts passam por `later()` e são cancelados no botão voltar, em `startPhase` e ao desmontar; um token invalida a transição pendente. Resposta travada (`answerLocked`) após o acerto.

**Pasta:** `Fabrica de Acentos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — acentuação
**Estrutura ativa:** 12 trilhas; 59 palavras (trilha 8 com quatro)

### Mecânica e comportamento atuais

As fases já são derivadas de `HYWords` agrupado por `faseAcento`, não de um array hardcoded no jogo. `HYAcentos.accentMap/accentOptions` fornece as tabelas de sinais. Nas trilhas 1–5 a posição-alvo é apoiada visualmente; a partir da 6 é preciso escolher letra e sinal por clique ou arrastar. O gabarito é calculado a partir dos caracteres da palavra. Erro de posição só anima a letra e não chama `HY.score.wrong()`. `HYAcentos.phases` continua preservado como legado.

**Fontes locais:** `main.js`, `utils/words.js`, `utils/acentos.js`.

---

## 11. Galáxia Geométrica

**Pasta:** `Galáxia da Matemática/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática e lógica — reconhecimento de figuras
**Estrutura ativa:** 12 trilhas × 5 desafios (3 escolhas + 2 voos)

### Mecânica e comportamento atuais

A página carrega `geometry-score.js`, `geometry-core.js` e `geometry.js`, sem o `main.js` aritmético antigo. Os três primeiros desafios pedem selecionar uma figura entre três opções e confirmar; cada voo exige coletar dez figuras-alvo. O repertório cresce de três até doze figuras. A partir da trilha 6, o alvo muda após 3 e 6 coletas; a partir da 9, opções do reconhecimento podem aparecer rotacionadas. Nave guiada por mouse, toque ou setas. Há pausa manual e por perda de foco/visibilidade; isso pausa a simulação, sem descontar genericamente o tempo usado pelas estrelas. Pontuação fixa: +100 por resposta/coleta correta e −50 por incorreta, piso zero; erros não removem coletas. Barra de progresso própria e `HY.stars` com chave `galaxia-geometrica`.

**Escala do voo (15/12/2026):** nave e formas são proporcionais a `min(largura, altura)` da arena (`metrics()` em `geometry.js`): nave = 28% (proporção 4:3), forma = 19%, expostas como `--geo-ship-w/--geo-ship-h/--geo-shape` na `#geo-arena`. Antes eram 56x42 e 46 px fixos (cerca de 2,5x a nave e 2,1x as formas em desktop; 1,8x e 1,5x no celular). Hitbox = 72% x 70% da soma das meias-medidas nave+forma (proporção igual à antiga 37x31); limites da nave, surgimento e saída das formas usam as meias-medidas; velocidades continuam em função da largura (mesmo tempo de travessia) e o `ResizeObserver` recalcula tudo. Toque: deslocamento do dedo = meia altura da nave + 20 px.
**Velocidade das formas por trilha (15/12/2026):** as formas cruzam a arena da direita para a esquerda a `largura x 0,10 x TRACK_SPEED[trilha]` px/s (tabela `TRACK_SPEED` em `geometry.js`, sem progressão interna dentro da trilha). Antes: `largura x (0,10 + trilha x 0,0035)` (1,0x a 1,39x). Tabela (trilhas 1 a 12): 1,00 / 1,09 / 1,18 / 1,27 (1º ano), 1,36 / 1,45 / 1,55 / 1,64 (2º), 1,73 / 1,82 / 1,91 / 2,00 (3º). Travessia teórica da arena: 10,0 s na trilha 1, 7,9 s na 4, 6,1 s na 8 e 5,0 s na 12. O intervalo de surgimento (`1,15 - trilha x 0,035`, mín. 0,65 s) permanece.
**Mais tempo no voo (21/12/2026):** o voo não tem cronômetro (termina ao coletar 10 formas corretas); o que limitava o jogador era a janela de reação (formas cruzando a arena) e o ritmo de surgimento. **Ajuste de ritmo (22/12/2026):** fatores separados em `geometry.js`: `FLIGHT_SPEED_FACTOR = 1.2` (velocidade das formas dividida por 1,2, 2,5x a velocidade de 21/12) e `FLIGHT_SPAWN_FACTOR = 1.2` (intervalo de surgimento multiplicado por 1,2, sem buracos na tela). `TRACK_SPEED` (progressão) preservada; os valores antigos (`FLIGHT_TIME_FACTOR = 3`) ficaram comentados. Travessia teórica: 12,0 s (trilha 1) a 6,0 s (trilha 12). Medição com robô no headless (1366x768): trilha 1 voos de 18,3 e 17,0 s antes; trilha 12, 21,8 e 21,7 s antes (depois de 21/12, mesmo robô: trilha 1 = 68,1 e 64,6 s; trilha 12 = 48,9 e 66,9 s; 3 testes em paralelo, com ruído). Efeito colateral: as estrelas do `HY.stars` dependem do tempo de relógio, então 3 estrelas ficam mais difíceis nos voos.
**Visual espaço:** fundo `assets/image/Assets/HY-Cenario-Espaco-Fundo.png` na página e na arena (véu escuro 40%, borda ciano), ativado só se o PNG carregar (classe `geo-bg-ok` em `<html>`; senão vale o fundo escuro pontilhado antigo, comentado como fallback). Painéis sólidos "vidro da cabine" (#101735, borda ciano) no HUD/instrução do voo (`.geo-cabin`), no reconhecimento, no resultado e na mensagem de feedback; pontuação e fase viram cápsulas sólidas.

**Fontes locais:** `geometry.js`, `geometry-core.js`, `geometry-score.js`, `geometry.css`.

---

## 12. Galáxia dos Opostos

**Pasta:** `Galaxia dos Opostos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — antônimos
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

### Mecânica e comportamento atuais

Usa `HY.challenges.buildLevels('oposto', HYWords, 12)` e componentes compartilhados. Normalmente dois match, uma associação, um match adicional no lugar do intruso e uma frase, com fallbacks. A ordem embaralhada não garante progressão lexical entre trilhas.

**Tematização (15/12/2026):** fundo `HY-Cenario-Espaco-Fundo-2.png` (cover) em capa, seleção de trilha, resultado e gameplay, via `.galaxy-bg` em `index.html` (gradiente antigo comentado). Gameplay: a área de interação fica num painel sólido `.opostos-panel` (#101735, borda ciano) criado por um `div` wrapper em `main.js`; o cabeçalho `x N ⭐` e os cartões da capa (`bg-white/10`) ficam sólidos por CSS; o título da seleção usa `.opostos-title`. O cabeçalho sólido foi removido: `.opostos-head` ficou sem fundo e `.opostos-count` está oculto (a contagem já aparece no HUD). O match mostra a dica "ARRASTE A PALAVRA AQUI!" na zona de soltar. A palavra-alvo e a resposta em `utils/challenges/ChallengeMatch.js` usam fonte responsiva (`clamp`) proporcional ao comprimento da palavra, sempre em `nowrap`, para caber na caixa (ex.: COMEÇAR, DESCER).

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`, `main.js`.

---

## 13. Laboratório das Poções

**Pasta:** `Laboratorio das Pocoes/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Lógica — separação de cores e planejamento
**Estrutura ativa:** 12 trilhas × 5 quebra-cabeças

### Mecânica e comportamento atuais

O HTML carrega `color-sort.js`; `main.js` mantém a aritmética anterior sem ser carregado. Cada frasco comporta quatro unidades. O jogador escolhe origem e destino por clique/toque; transfere o bloco contíguo do topo para frasco vazio ou com a mesma cor no topo, respeitando o espaço. Conclui quando todos estão vazios ou completos com uma única cor. Há contagem de movimentos, desfazer e reiniciar. Cores crescem de duas a seis a cada duas trilhas; o embaralhamento usa `12 + trilha*5 + desafio*3` passos (índices zero). Cores têm símbolos para identificação adicional. Movimento inválido toca feedback, mas não chama `HY.score.wrong()`; pontuação é concedida ao resolver o quebra-cabeça. Estrelas usam `laboratorio-pocoes`; o armazenamento antigo de aritmética não é usado pelo fluxo ativo.

**Tematização (15/12/2026):** laboratório de ciências. No gameplay (`html.hy-playing`) o `.scenery` usa `HY-Cenario-Laboratorio-Fundo.png` (center/cover, gradiente claro de fallback); capa e seleção mantêm o fundo escuro anterior. Enunciado numa pílula branca com texto roxo (`.sort-pill`); atividade numa bancada sólida (`.lab-bench`: tampo branco com azulejos em CSS, borda azul-petróleo `#2f6f8f`) com os frascos como tubos de ensaio de vidro (aro `.tube-rim`, brilho, base arredondada) apoiados numa barra de madeira (`.tube-rest`, criados em `renderBoard`). Cores, símbolos e regras das poções inalterados. Gameplay sem rolagem (`body` com `overflow:hidden`, container `100dvh`; altura do tubo em `clamp` com `vh`).

**Fontes locais:** `color-sort.js`, `color-sort.css`, `index.html`.

---

## 14. Maiúsculo vs Minúsculo

**Pasta:** `Maisculo vs Minusculo/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — correspondência entre formas de letras
**Estrutura ativa:** 12 trilhas × 5 letras

### Mecânica e comportamento atuais

Deriva os pares e distratores de `HYLetters`. Permite maiúscula → minúscula ou o inverso, por clique/arrastar. A sequência `TRACKS` é fixa: A–Y nas cinco primeiras trilhas, Z no início da sexta e revisões nas seguintes. O sorteio solicitado a partir do segundo desafio da trilha 6 ainda está pendente.

**Fontes locais:** `main.js` (`TRACKS`), `utils/letters.js`.

---

## 15. Matemática Pirata

**Pasta:** `Matematica Pirata/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Matemática — adição, subtração e termo desconhecido
**Estrutura ativa:** 12 trilhas × 5 contas sorteadas

### Mecânica e comportamento atuais

Sorteia de `HY.rand.NUMEROS` pelos critérios de cada trilha. O gabarito ativo é `level[level.unknown || 'answer']`; permite resultado ou termo oculto conforme o filtro. Acerto inclui `PirateCannonFeedback` (código em `cannon-feedback.js/css`): o navio do jogador (`HY-NavioPirata`, ~25% maior, quadro quadrado de até 250 px/30vh) tem o canhão (`HY-Canhao`, 32% do navio) no alto do convés, à direita, sobre a borda do castelo de proa, apontando para a direita, e uma criança (`HY-Menina1`) de meio corpo atrás da borda, perto do canhão (camadas: navio, criança, cópia do casco recortada com `clip-path`, canhão). A bala sai da boca do canhão em trajetória parabólica de 900 ms e acerta o navio inimigo, que substituiu o barril: `HY-NavioPirata` espelhado (`scaleX(-1)`) com três orcs (`HY-Orc`, os mesmos da Defesa do Castelo) da cintura para cima atrás da borda. No impacto aparece uma explosão no casco, o navio balança, os orcs saltam e caem para dentro do casco e a criança comemora. Os barris continuam como unidade de contagem nas caixas e na tabela "Quanto vale?". Erro: sem tiro, só tremor da caixa e alternativa desabilitada (inalterado). Referências novas registradas em `pirate-assets.js` (`enemy-ship`, `orc`, `kid`). Alternativas podem ser selecionadas/arrastadas; erros são desabilitados. As alternativas de cada desafio são embaralhadas em `startTrack` (`HY.shuffle`, com Fisher-Yates local de reserva), então a correta não fica fixa no meio; a checagem é pelo valor. Transição pendente é descartada se a criança sair da trilha (`trackRunId`). O antigo array `_LEVELS_LEGADO` não define os itens da partida.

**Fontes locais:** `main.js`, `cannon-feedback.js`, `cannon-feedback.css`, `utils/rand.js`.

---

## 16. Mercado Alien

> **21/12/2026 — jogo substituído: agora é Alfabeto Espacial** (mesma pasta e URL `Mercado Alien/index.html`, contrato público). O jogo antigo (Aliens Comparadores, `<` `=` `>`) foi guardado sem uso em `legacy-mercado-alien.html` + `legacy-mercado-alien.js`. Chave de estrelas nova: `alfabeto-espacial`.

**Pasta:** `Mercado Alien/` (nome público: **Alfabeto Espacial**)
**Stack:** Vanilla JS (`index.html`, `main.js`; sem Tailwind)
**Categoria de conteúdo:** Português — ordem alfabética e reconhecimento de letras (maiúsculas e minúsculas)
**Estrutura ativa:** 12 trilhas × 1 montagem do alfabeto inteiro (26 letras) + recompensa breakout

### Mecânica e comportamento atuais (Alfabeto Espacial)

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

#### Trilhas (sempre as 26 letras)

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

#### Legado (Mercado Alien / Aliens Comparadores, até 20/12/2026 — `legacy-mercado-alien.*`)

> Atualização 14/12/2026: timeouts passam por `later()` e são cancelados em `quitGame()` e `startLevel()`; a tela de transição da nave some ao sair.

Legado: Matemática — comparação e cálculo de expressões, 12 trilhas × 5 comparações.

O nome ativo continuava Mercado Alien; Duelo Alien é proposta futura. Compara valores usando maior, menor ou igual. `range` cresce de 10 a 100 e `time` cai de 15 a 7 segundos. `complex` passa a verdadeiro na trilha 7, introduzindo expressões na comparação. Possui modos de apresentação e escudos de tentativas.

**Fontes locais (legado):** `legacy-mercado-alien.js` (`levels`, geração de comparações).

---

## 17. Mercado Maior ou Menor

**Pasta:** `Mercado Maior ou Menor/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — comparação de tamanho visual
**Estrutura ativa:** 12 trilhas × 5 desafios

### Mecânica e comportamento atuais

Escolhe o maior ou menor entre objetos de tamanhos diferentes, agora PNGs HY (15/12/2026): fruit = `HY-Maca.png`, bread = `HY-PaoPadaria.png`, bottle = `HY-Refrigerante.png`, ladder (comprimento) = `HY-Cenoura.png` (mapa `HY_PNG`; os SVGs antigos ficam em `TYPES_SVG_LEGADO`). O gabarito usa os valores dos itens, não a comparação de preços. Mantém dados próprios em `localStorage` (`mercado_gigantes_v1`) e `HY.stars`.

**Visual:** fundo `HY-Cenario-Mercado-Fundo.png` nas três telas (capa, trilhas, gameplay); painel sólido de balcão (`.market-area`, `.panel-mercado`) sob os itens e sob capa/grade de trilhas. O tamanho de cada item é `val × --k`, com `--k` calculado por desafio (`setMarketScale`: o maior item ocupa ~44% da altura e a soma cabe em ~74% da largura), preservando as razões entre os itens.

**Fontes locais:** `main.js` (`TYPES`, `LEVELS`, `setMarketScale`).

---

## 18. Organiza Tudo

**Pasta:** `Organiza Tudo/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Lógica e linguagem — classificação
**Estrutura ativa:** 12 trilhas (`LEVELS`), de 2 a 4 caixas e de 6 a 16 objetos; as 6 fases antigas ficam em `LEVELS_LEGADO` e são reaproveitadas por `reaproveita()`

### Mecânica e comportamento atuais

Distribui objetos em caixas por cor, forma ou categoria temática, por arrastar ou selecionar item e caixa. Cada objeto correto pontua; ao esvaziar a bagunça, `HY.stars.trackComplete` + `HY.result` (a trilha 12 mostra "Jogo concluído!"; "Continuar" volta à seleção). `unlockedLevels` vem de `HY.stars.getUnlocked()`. O corte da grade (cartões além de `LEVELS.length`) está comentado, pois `LEVELS` tem 12 fases. Timeouts (tremor 400 ms e vitória 800 ms) ficam em `timersRef` e são cancelados ao sair, ao reiniciar e ao desmontar.

**Trilhas:** 1 Duas Cores (2 caixas, 6 itens); 2 Cores Divertidas (3, 9); 3 Mundo das Formas (3, 9); 4 Mistura Maluca animais/frutas/veículos (3, 9) — 1º ano. 5 Guarda-Roupa (3, 9); 6 Hora do Lanche (3, 9); 7 Natureza Mágica água/fogo/terra (3, 9); 8 Onde Eles Vivem? água/terra/ar (3, 12) — 2º ano. 9 Quatro Cores (4, 12); 10 Cada Coisa no Seu Lugar escola/cozinha/banheiro/quarto (4, 12); 11 Hora da Reciclagem papel/plástico/vidro/metal (4, 12); 12 Mestre da Organização animais/frutas/veículos/instrumentos (4, 16) — 3º ano.

**Visual e layout (quarto de criança):** fundo `assets/image/Assets/HY-Cenario-Quarto-Fundo.png` (classe `.ot-bg`, com gradiente de fallback) na capa, seleção e gameplay; cartões, título e painel sólidos. No desktop (≥900 px) o gameplay é um painel de madeira em 2 colunas separadas por divisória: "Bagunça para arrumar" à esquerda (~35%) e as caixas altas lado a lado à direita, com enunciado no topo; a raiz tem altura de 100vh (sem rolagem) e objetos dimensionados por `vh`. No celular empilha bagunça e caixas. CSS em `<style>` do `index.html` (`.ot-*`); o layout antigo permanece como retorno inalcançável em `main.js`.

**Objetos em PNG (15/12/2026):** cada item tem `img` (arquivo `HY-*.png` em `assets/image/Assets/`, base `ASSET_DIR`) e `emoji` como fallback; as caixas têm `iconImg` opcional (5º parâmetro de `Z()`). Renderizado com `<img class="ot-img">` (82% do cartão, `object-fit: contain`, `draggable=false`, sem capturar o ponteiro, então arrastar e toque-toque continuam no cartão). Pistas: trilhas por cor usam só ativos de cor clara (maçã, carro, morango, cereja, baleia, bola e balde azuis, banana, pintinho, abacaxi, sapo, brócolis, cacto); por forma, dado/presente/caixote (quadrado), bola de praia/donut/alvo (círculo), pizza/barraca/cone (triângulo). Alguns objetos foram trocados por outros da mesma categoria que têm arte. Sem arte (continuam em emoji): 🎩, 👑, 👗, 🦺 (Guarda-Roupa), 🧴 e 🥤 (plástico), 🎺 (instrumentos) e os ícones de caixa ⭕ ⏹️ 🔺 🧢 👕 👟 🔥 🛏️ (ver `assets/pedidos-de-assets.md`, seção Organiza Tudo).

**Fontes locais:** `main.js` (`LEVELS`, `startLevel`, `handleAttempt`).

---

## 19. Piratas do Troco

> Atualização 14/12/2026: timeouts de vitória e de próximo desafio são cancelados ao sair; `moveToChest` ignora moeda já guardada (evita contar duas vezes).

> Atualização 21/12/2026: arte em PNG HY. Navio de fundo = `HY-NavioPirata.png`; cada moeda = `HY-MoedaUnica.png` (o recorte CSS do antigo `HY-Moeda.png`, um monte de 3, foi desativado e ficou comentado); baú `#treasure-chest` = `HY-BauTesouro.png` (rótulo "BAU" mantido). Moedas ficam sobre painel sólido bege; estados spent/locked/selected viram brilho/opacidade. SVG/CSS antigos comentados.

**Pasta:** `Piratas do Troco/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — pagamento e troco
**Estrutura ativa:** 12 trilhas × 5 desafios

### Mecânica e comportamento atuais

Usa pares fixos de custo e total de moedas. O jogador paga e guarda o restante no baú por arrastar ou selecionar. A conclusão exige distribuir corretamente as moedas; o fluxo não chama `HY.score.wrong()`. Não interpretar estrelas sem erro como evidência de ausência de tentativas inválidas.

**Fontes locais:** `main.js` (`LEVELS`, manipulação de moedas).

---

## 20. Sinônimos

> Atualização 14/12/2026: timeouts cancelados no voltar, em `startTrack` e ao desmontar; resposta travada após o acerto; clique extra na ligação de pares durante a espera não chama a vitória de novo.

**Pasta:** `Sinonimos/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português — relações de significado
**Estrutura ativa:** 12 trilhas × 5 desafios gerados

### Mecânica e comportamento atuais

Usa `HY.challenges.buildLevels('sinonimos', HYWords, 12)` e os componentes compartilhados. Oferece escolhas, associação, intruso e frases com fallbacks. Relações são selecionadas dos metadados; a ordem das trilhas não constitui escala lexical validada. A ausência do atributo ainda define o intruso.

**Fontes locais:** `utils/words.js`, `utils/challenges.js`, `utils/challenges/`, `main.js`.

---

## 21. Trem da Soma e Subtração

**Pasta:** `Trem da Soma e Subtracao/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — adição e subtração
**Estrutura ativa:** 12 trilhas × 5 contas sorteadas

### Mecânica e comportamento atuais

**Dinâmica do trem e do monstro (21/12/2026, substitui a barra de tempo):** no gameplay, o painel sólido da estação (creme com borda marrom e toldo listrado) mostra a instrução (`.hy-instruction`), a conta (`a op b = [ ]`, sem a locomotiva, que agora anda na cena) e 3 opções. Abaixo dele, uma cena aberta, sem quadro, ocupa toda a faixa até o fim da área útil (SVG em `#track-scene`, montado por `buildTrackScene`; viewBox calculado pelo tamanho da área em `computeLayout`, sem distorção). O céu e o gramado são o próprio fundo da página: `syncGrass` alinha o topo do `.grass` fixo ao horizonte da cena. Um trem (`HY-Trem.png` + 2 vagões no 1º ano e 3 a partir da T5, `HY-Trem-Vagao-Azul/Amarelo/Verde.png`) anda da esquerda para a direita sobre `HY-Trilho-Tile.png` até a encruzilhada (`HY-Trilho-Desvio.png`), que fica no meio da largura (45% e desvio comprimido na horizontal no celular em pé). A alavanca (`HY-Alavanca-Trilho-Esq.png`) fica logo antes dela. O trem chega à encruzilhada em `CHALLENGE_SECONDS` = 30 s, o mesmo prazo da barra antiga, igual em todas as trilhas: a velocidade é a distância até o desvio dividida por 30 s. Por padrão o desvio (destaque vermelho pulsante) manda o trem pelo ramo curvo até a boca do monstro (`HY-Monstro-Boca.png`, canto inferior direito; o trem é cortado na borda da boca por `clipPath`). Errar: `HY.score.wrong()`, a opção fica apagada e a criança tenta de novo enquanto o trem anda. Acertar antes da encruzilhada: `HY.score.correct()`, o número voa para o vagão da conta, a alavanca troca para `HY-Alavanca-Trilho-Dir.png` com animação, o destaque passa a verde no reto e o trem acelera e sai pela direita; então vem a próxima conta por `HY.transition.next`. Se o trem chega à encruzilhada sem acerto, as opções travam, o trem segue pelo ramo, o monstro mastiga e mostra "NHAM!", conta como erro (`HY.score.wrong()`), a resposta certa aparece em laranja no vagão da conta e o jogo passa à próxima conta (antes, tempo esgotado reiniciava a trilha). Não há mais modal entre contas: na 5ª conta, acertando ou não, vem `HY.result`. Animações por `requestAnimationFrame` com dt limitado (aba oculta pausa o trem); sair do gameplay ou trocar de desafio cancela rAF e timeouts (`stopTrainRun`/`runToken`); a cena se refaz ao redimensionar, preservando o progresso. Decoração só de fundo (`aria-hidden`): sol, nuvens, pássaros e balão no céu (`#scenery`, também na capa e na seleção); moinho, casas e árvores pequenas no horizonte; celeiro, cerca, vaca, ovelha, árvore, flores e cogumelo no chão, longe do trilho, da alavanca e da boca. Funções antigas (`startTimer`, `.timer-container`, modal de resultado) continuam no arquivo, sem uso. Ajustes de 21/12/2026 (2ª rodada): o trilho reto vai de borda a borda da tela (retângulos com o tile, `aria-hidden`, desenhados além do viewBox com `overflow: visible`) e o trem sai pela borda da tela. O monstro fica mais abaixo e à direita, com as costas cortadas pela borda, e os chifres não ficam mais sob o trilho. Para isso, o tile e o desvio usam escala vertical `KY` = 1,6 (horizontal `K` = 1,3; 0,8 no celular em pé), e o ramo curvo termina dentro da boca. As nuvens em cápsula foram desativadas (loop com 0 repetições) e o sol pulsa devagar (`sunPulse` 3,6 s) em vez de girar. Os pássaros do céu usam só `HY-Passaro-Voando.png`, estático na pose de voo, atravessando o céu para a direita. A alternância com `-2` ficou comentada, e antes eles eram `HY-Passaro.png`, de asas fechadas. No chão há um curral (`buildFarm`): a cerca (`HY-CercaFazenda.png` repetida) sai da borda esquerda da tela até antes da alavanca, faz um canto e desce (`HY-CercaFazendaV.png`) até a borda de baixo da tela. Dentro ficam celeiro, árvore, cogumelo, vaca e ovelha; no celular em pé o curral é estreito e fica só com celeiro, vaca e ovelha. Há flores abaixo da alavanca e na grama entre a curva do ramo e a cabeça do monstro. A tela de jogo não tem mais o padding inferior do `.container`, então cerca e monstro podem sair pela borda de baixo. O canto do curral tem um mourão só: o eixo da cerca vertical passa pelo centro do último mourão da horizontal, e a tampa de cima da vertical é cortada por `clipPath`. O sol fica encostado no canto superior direito, parcialmente cortado. Os pássaros voam entre o painel da conta e o horizonte, a 44vh e 49vh, sem cruzar o sol. **Erro acelera o trem (21/12/2026):** cada erro no desafio multiplica a velocidade do trem por 1,5, de forma cumulativa (`trainHurry`, `HURRY_FACTOR`), e o tempo até o desvio cai na mesma proporção. Há um limite: depois de um erro sobram pelo menos 3,5 s até o desvio (`HURRY_MIN_SECONDS`); se já falta menos que isso, o trem não acelera. O feedback é um tranco, fumaça forte na chaminé e linhas de velocidade atrás do último vagão. A velocidade volta ao normal no desafio seguinte. Mantidos: `HY.score.wrong()` a cada erro, nova tentativa enquanto o trem anda, e o monstro engole o trem se ele chegar ao desvio sem acerto. O sol fica sempre por cima dos pássaros (`z-index`).

Desde 14/12/2026 o jogo gera o próprio banco por trilha (`FAIXAS`/`buildPool`/`pickChallenges` em `main.js`), sempre com 5 contas distintas (sem repetir conta nem resposta quando possível); `HY.rand.NUMEROS` não é mais usado (tinha só 4 itens na trilha 1). Faixas: T1 soma ≤5, T2 5–8, T3 8–10, T4 10–15 (1º ano); T5 subtração ≤10, T6 10–15, T7 15–20, T8 soma 15–21, T9 20–25, T10 subtração 20–28, T11 soma 25–40, T12 mistura >30. Alternativas embaralhadas com `HY.shuffle`; sair do gameplay cancela timer e timeouts. (Texto antigo:) Sorteia `HY.rand.NUMEROS` por `CRITERIOS`, com resultado desconhecido nas primeiras trilhas. Escolhe/preenche o vagão numérico e usa cronômetro. Mantém armazenamento próprio (`math_train_v4`) e `HY.stars`. A substituição do catálogo por palavras cruzadas permanece planejada; não há jogo de palavras cruzadas carregado nesta página.

**Fontes locais:** `main.js`, `utils/rand.js`.

---

## 22. Aprendendo a Digitar

> Atualização 14/12/2026: carrega `utils/animations.js` (antes `HY.shake` falhava e travava o jogo ao esgotar o tempo); os timeouts de reinício e de próxima fase são cancelados em `quitGame`.

> Antigo **Monster Typer I** (o jogo não tem monstros). A pasta `monster_typer I/`, o slug da API `monster-typer-i` e a chave de estrelas `monster-typer-1` foram mantidos.

**Pasta:** `monster_typer I/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — letra inicial e teclado
**Estrutura ativa:** 12 trilhas × 5 desafios, cada desafio com uma letra inicial diferente

### Mecânica e comportamento atuais

Fluxo: capa (COMEÇAR!) → seleção de trilhas → gameplay. A tela "QUEM VAI JOGAR?" (`#screen-mode`, Infantil/Fundamental I) está desativada: nenhum botão leva a ela; o modo é fixo em `fundamental` ("A a" e palavra com inicial maiúscula), por serem as 12 trilhas do Ensino Fundamental. O código do modo infantil foi mantido. Voltar: trilhas → capa; gameplay → trilhas.

Cada trilha tem 5 letras diferentes (`TRACK_LETTERS`), uma por desafio; nenhuma letra se repete dentro da trilha. Trilhas 1-4 (1º ano): vogais A E I O U; B C D F G; L M N P R; S T V X Z. Trilhas 5-8 (2º ano): A-E; F-J; L M N O P; Q R S T U. Trilhas 9-12 (3º ano): H J Q X Z; C G R S V; B D P F T; E L M N U. Ao iniciar a trilha, `buildTrackPhases` sorteia a palavra/emoji de cada letra em `LETTER_WORDS` (2 a 5 opções por letra) e embaralha a ordem. O jogador digita a letra-alvo do desafio atual (`currentPhases[i].letter`); não existem três níveis de 40 fases no fluxo atual. Possui cronômetro de 10 s por desafio. A grade usa `HY.stars`; também há contador próprio `mt1_unlockedTracks` em `localStorage`.

**Fontes locais:** `main.js` (`TRACKS`, handler de teclado).

---

## 23. Teclado Monstro

> Antigo **Monster Typer II**. A pasta `monster_typer II/`, o slug da API `monster-typer-ii` e a chave de estrelas `monster-typer-2` foram mantidos.

**Pasta:** `monster_typer II/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — transcrição de palavras
**Estrutura ativa:** 12 trilhas × 5 palavras fixas

### Mecânica e comportamento atuais

Captura teclas e avança letra a letra com cronômetro por palavra. Pontuação positiva ocorre na conclusão da palavra, negativa na tecla incorreta registrada. Usa `HY.stars` e contador próprio `mt2_unlockedTracks` em `localStorage`. O banco contém grafias `MACA`, `BALAO` e `AGUA`; não presumir acentuação ortográfica correta.

**Fontes locais:** `main.js` (`TRACKS`, `wordComplete`).

---

## 24. Syllables (Sílabas)

**Pasta:** `syllables/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — composição silábica
**Estrutura ativa:** 12 trilhas × 5 itens acessados

### Mecânica e comportamento atuais

Desde 15/12/2026 o percurso usa a tabela `SYLLABLES_BY_TRACK` em `main.js` (nº exato de sílabas por trilha): trilhas 1–4 (1º ano) 2 sílabas; 5–8 (2º ano) 3 sílabas; 9–10 (3º ano) 3 sílabas; 11–12 (3º ano) 4 sílabas. Cada `startTrack` sorteia 5 palavras distintas de `HYWords` com esse nº de sílabas (banco: 111 de 2, 79 de 3, 21 de 4; só entram palavras cujas sílabas concatenadas formam a palavra; monossílabos excluídos). Monta a palavra com blocos de sílabas por clique/arrastar. O derivador antigo (banco ordenado por sílabas, só mono e dissílabos nos 60 primeiros) ficou comentado em `main.js`.

**Fontes locais:** `main.js` (`levels`, `startTrack`), `utils/words.js`.

---

## 25. Vowel (Vogais)

**Pasta:** `vowel/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — completar vogal
**Estrutura ativa:** Grade de 12 trilhas; banco com 39 itens

### Mecânica e comportamento atuais

Entrada excepcional: `vowel.html`. Desde 14/12/2026 o percurso é a tabela `TRACK_WORDS` em `main.js` (12 trilhas x 5 desafios = 60 itens; cada entrada é [palavra de `HYWords`, índice da vogal que falta], com emoji vindo do banco). Recebe vogal por botão ou teclado e acessa `trilha*5 + desafio`. Calibragem: trilhas 1–4 (1º ano) palavras de 3–5 letras, lacuna no fim (T1) e depois no meio; 5–8 (2º ano) 5–7 letras; 9–12 (3º ano) 6–11 letras com lacuna no meio. Carrega `utils/animations.js` (`HY.shake`, com guarda). Timeouts pendentes são cancelados ao sair do gameplay (`showScreen`) e `initPhase` ignora transição atrasada fora da tela de jogo. O derivador antigo (39 itens `vogalFaltante`) ficou como `LEVELS_LEGACY`, sem uso.

**Fontes locais:** `vowel.html`, `main.js`, `utils/words.js`.

---

## 26. Mapa da Ilha do Tesouro

**Pasta:** `Mapa da Ilha do Tesouro/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Coordenadas e Orientação Espacial
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `mapa-ilha-tesouro`)

### Descrição

Mapa de tesouro num grid 6x6 com letras (linhas) e números (colunas). Nos desafios 1-3, o jogo mostra o emoji-alvo e o jogador deve clicar na célula certa do mapa e depois completar a coordenada (letra OU número, sorteado qual falta) digitando no teclado. Nos desafios 4-5 ("Rota do Pirata"), muda para um grid 8x8: um pirata aparece em uma célula aleatória, uma rota até um destino é sorteada e descrita como uma sequência de "cards de passo" (quantidade de casas + seta de direção); o jogador escolhe, entre 3 emojis, qual está esperando no destino da rota.

### Mecânicas

#### Geração da Rota como Segmentos Ortogonais Sem Revisitar Células

A rota é construída segmento a segmento: em cada passo sorteia uma direção (nunca igual à anterior, para sempre haver uma curva) e um comprimento de 1 a 3 casas, testando se o trecho fica dentro do grid e não passa por cima de nenhuma célula já usada.

```js
function generateRoutePath(segmentCount) {
    const start = {
        row: Math.floor(Math.random() * ROUTE_GRID_SIZE),
        col: Math.floor(Math.random() * ROUTE_GRID_SIZE)
    };
    const path = [start];
    const segments = [];
    let lastDir = null;

    for (let s = 0; s < segmentCount; s++) {
        const dirNames = HY.shuffle(Object.keys(ROUTE_DIRS).filter(d => d !== lastDir));
        let placed = false;

        for (const dir of dirNames) {
            const lengths = HY.shuffle([1, 2, 3]);
            for (const len of lengths) {
                const cells = [];
                let { row, col } = path[path.length - 1];
                let valid = true;
                for (let step = 0; step < len; step++) {
                    row += ROUTE_DIRS[dir].dr;
                    col += ROUTE_DIRS[dir].dc;
                    const outOfBounds = row < 0 || row >= ROUTE_GRID_SIZE || col < 0 || col >= ROUTE_GRID_SIZE;
                    const revisited = path.some(p => p.row === row && p.col === col) || cells.some(p => p.row === row && p.col === col);
                    if (outOfBounds || revisited) { valid = false; break; }
                    cells.push({ row, col });
                }
                if (valid) {
                    path.push(...cells);
                    segments.push({ dir, length: len });
                    lastDir = dir;
                    placed = true;
                    break;
                }
            }
            if (placed) break;
        }
        if (!placed) return null;
    }
    return { path, segments };
}
```

#### Reaproveitamento dos Ícones do Mapa da Trilha

Em vez de sortear um novo pool de emojis para a rota, o desafio reaproveita os mesmos ícones já usados no mapa 6x6 daquela trilha, mantendo consistência visual entre desafios da mesma sessão.

```js
const iconPool = mapIcons.map(m => m.icon);
const decorativeExtra = 1 + Math.floor(currentTrack / 4);
const chosenIconCount = Math.min(iconPool.length, 3 + decorativeExtra);
const chosenIcons = HY.rand.pick(iconPool, chosenIconCount);
```

#### Coordenada com Parte Sorteada para Ficar em Branco

A cada desafio de mapa, sorteia-se se a lacuna a completar é a letra da linha ou o número da coluna, capturando a tecla digitada diretamente via `keydown`.

```js
function onKeyDown(e) {
    if (!awaitingCoordInput) return;
    let typed, correct;
    if (missingPart === 'letter') {
        if (!/^[a-fA-F]$/.test(e.key)) return;
        typed = e.key.toUpperCase();
        correct = LETTERS[currentTarget.row];
    } else {
        if (!/^[1-6]$/.test(e.key)) return;
        typed = e.key;
        correct = String(currentTarget.col + 1);
    }
    checkCoordAnswer(typed === correct, typed);
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` (grid de 12 trilhas) → `screen-game`, que alterna internamente entre `.game-layout` (mapa 6x6 + coordenada, desafios 1-3) e `#route-challenge` (grid 8x8 + barra de passos + 3 respostas, desafios 4-5) → modal de resultado com estrelas → volta para `screen-tracks`.

### Layout e tema (21/12/2026)

- **Área de interação ampliada:** a grade (6x6 nos desafios 1-3 e 8x8 na Rota do Pirata) ocupa quase toda a altura útil abaixo da faixa do topo. O lado da grade é a variável CSS `--grid`, definida em `#screen-game` como o menor valor entre a altura livre (`100dvh − --hy-band − 3,5% − folga`), a largura livre (95% − coluna lateral) e 820 px. Células, ícones (PNG com 9% de respiro e emojis sem arte em `--grid × 0,105`), rótulos A–F/1–6, X de célula encontrada e cartão do alvo derivam de `--grid` ou da largura da coluna lateral (`--side`), por isso crescem juntos. As colunas usam `minmax(0,1fr)` para um emoji grande não deformar a grade. Medidas de referência: em 1920×916, grade de 720 px e painel de 455→1465 × 108→882; em 1366×768, grade de 587 px; em 390×844, grade de 339 px.
- **Desktop (largura > 760 px):** grade à esquerda e coluna lateral à direita com o cartão "Encontre no mapa:" (ícone grande), o painel da coordenada e um pino de mapa decorativo. Na rota, a coluna lateral tem o enunciado, os cards de passo e as 3 respostas.
- **Celular (≤ 760 px):** o cartão do alvo e o painel da coordenada ficam lado a lado acima da grade; na rota, o enunciado fica acima da grade e os passos e as respostas, abaixo.
- **Tema praia/ilha do tesouro:** o fundo degradê foi desativado (comentado). O cenário fixo `.island-scene`, que aparece atrás da capa, da seleção de trilhas e do gameplay, tem céu, mar com ondas, espuma da arrebentação e areia texturizada (CSS/SVG inline). Os enfeites ficam nas laterais: navio pirata, ilha do tesouro, palmeiras, barril, âncora, caranguejo, concha, coco, tartaruga, baú, moedas e garrafa de moedas (PNGs de `assets/image/Assets/` via `data-hy-file`). No celular, só os dos cantos aparecem.
- **Painel sólido:** a grade fica sobre `.treasure-map`, um pergaminho com moldura de madeira, contorno tracejado e sombra. As células são de areia com borda marrom, e o cartão do alvo é branco com borda laranja. A capa usa `.cover-card` e a seleção de trilhas usa `.tracks-board`, ambos em pergaminho sólido. No celular, a seleção mostra 3 colunas para caber sem rolagem.
- O X da célula encontrada passou de `::after` para `::before`, porque o `::after` é usado pela arte PNG da camada visual e escondia o X nas células com imagem.

---

## 27. Espelho Mágico

**Pasta:** `Espelho Magico/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Simetria e Reflexão Espacial
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `espelho-magico`)

### Descrição

Jogo de reflexão espelhada usando um banco fixo de 27 poliminos (tetrominós, pentominós e hexa/heptominós, coloridos célula a célula). Nos desafios 1-3 ("Tipo 1"), o jogador vê uma figura original ao lado de um espelho e escolhe, entre 3 cards, qual é o reflexo correto. Nos desafios 4-5 ("Tipo 2"), o jogador clica numa célula vazia da figura espelhada e depois na cor certa da paleta, com uma porcentagem de dicas (células já preenchidas) que diminui conforme a trilha avança.

**Composição (15/12/2026, revisada):** enunciado em pílula branca; abaixo, o painel de cristal com duas colunas separadas por divisória (desktop ≥900 px). Coluna esquerda: caixa RESPOSTA (tracejada) + espelho + caixa FIGURA; coluna direita: as 3 alternativas empilhadas (Tipo 1) ou a paleta empilhada (Tipo 2). No Tipo 2 a ESPELHADA (grade a completar) ocupa o lugar da RESPOSTA e a ORIGINAL o da FIGURA.

**Lado do espelho por trilha (`sidesForTrack`):** trilha 1 = espelho à esquerda da figura (RESPOSTA|espelho|FIGURA), 2 = direita (FIGURA|espelho|RESPOSTA), 3 = em cima (RESPOSTA acima, espelho horizontal, FIGURA abaixo), 4 = embaixo (FIGURA acima, espelho, RESPOSTA abaixo), sempre nos 5 desafios. Trilhas 5–12: os 4 lados embaralhados nos 5 desafios (um repete), nunca o mesmo lado em desafios seguidos. Esquerda/direita = reflexo horizontal ('h'); em cima/embaixo = vertical ('v'); distratores do Tipo 1 = o outro eixo e o duplo. As figuras de cada desafio vêm de `pickShapesForTrack`: peças de 1 linha/coluna (I) ficam fora do Tipo 1 e, no Tipo 2, só entram nos lados em que o reflexo muda a figura (`validSidesFor`). Simulado: 300 sorteios × 12 trilhas, lado e eixo corretos, sem repetição consecutiva, 4 lados cobertos, ordem do layout correta.

**Arrastar e soltar (`enableDrag`, pointer events, mouse e toque):** Tipo 1 — arrastar a alternativa até a RESPOSTA (caixa com realce laranja; soltar fora devolve ao lugar); Tipo 2 — arrastar a bolinha até o quadrado vazio (equivale a selecionar a célula e clicar na cor). O clique continua como atalho (o clique pós-arraste é suprimido). Respeita `currentChallenge.locked` e o exemplo aberto. Enunciados: "Arraste o reflexo correto até a resposta" / "Arraste a cor certa até o quadrado vazio".

**Tamanho (desktop):** caixas `min(22vw, 32vh)` (laterais) ou `min(20vw, 24vh)` (em cima/embaixo); alternativas `min(13vw, 15vh)`; testado sem transbordar em 1830×736, 1366×768, 1920×900, 1505×861 e 390×844. `pickSide` segue comentado; o antigo `.figures-row` do Tipo 2 fica só como CSS.

**Painel e fundo (15/12/2026):** enunciado em pílula branca com texto roxo acima do painel; o `.crystal-panel` (gelo #f2fbff→#e3f4fc, borda ciano 4px + contorno lilás, ✦ nos cantos) contém toda a atividade. Fundo: `../assets/image/Assets/HY-Cenario-Palacio-Cristal-Fundo.png` (center/cover) sobre o degradê roxo como fallback, em todas as telas; textos de capa e seleção de trilhas em #1a1026 com sombra clara.

**Exemplo animado (15/12/2026):** peça própria (trominó em L), no lado do espelho da trilha. Tipo 1: figura aparece, 👆 vai à alternativa certa, segura e ARRASTA até a RESPOSTA (peça e dedo andam juntos), espelho brilha, ✔ e "O ESPELHO VIRA A FIGURA DE LADO!" (em cima/embaixo: "de cima para baixo"). Tipo 2: 👆 arrasta a cor certa até o quadrado vazio, "A COR FICA NO MESMO LUGAR, DO OUTRO LADO!". Botões ENTENDI! e VER DE NOVO. Abre sozinho só na 1ª trilha jogada da sessão (`sessionStorage` `espelho-magico-demo-visto`): exemplo do Tipo 1 e, ao ENTENDI!, o do Tipo 2, ambos antes do 1º desafio (não antes do desafio 4, para não gastar o tempo das estrelas, que `stars.js` mede desde `reset()`). Depois, só pelo botão "?" no canto do painel (reabre o exemplo do tipo atual; ignorado com o desafio travado). Ao fechar, `HY.score.reset()` (se aberto no início) e `HY.score.startChallenge()` reiniciam o relógio; o painel ⏱ ainda corre durante o exemplo, mas é zerado ao fechar. Sair da tela cancela os timers (`abortDemo`).

### Mecânicas

#### Reflexão Geométrica Real por Coordenadas

O reflexo é calculado invertendo o índice de linha e/ou coluna de cada célula dentro dos limites da própria figura — não é uma simples troca de cor visual.

```js
function reflectInstance(instance, axis) {
    const cells = instance.cells.map(cell => {
        let nr = cell.r, nc = cell.c;
        if (axis === 'v' || axis === 'hv') nr = instance.rows - 1 - cell.r;
        if (axis === 'h' || axis === 'hv') nc = instance.cols - 1 - cell.c;
        return { r: nr, c: nc, color: cell.color };
    });
    return { rows: instance.rows, cols: instance.cols, cells };
}
```

#### Eixos Inválidos para Figuras de 1 Linha/Coluna

Uma peça com uma única linha ou coluna (como o tetrominó "I") teria um reflexo idêntico ao original em um dos eixos, o que colidiria com outra opção do Tipo 1. Esses eixos são descartados na hora de sortear o lado do espelho.

```js
function validSidesFor(def) {
    let sides = SIDES;
    if (def.rows === 1) sides = sides.filter(s => s !== 'top' && s !== 'bottom');
    if (def.cols === 1) sides = sides.filter(s => s !== 'left' && s !== 'right');
    return sides;
}
```

#### Porcentagem de Dicas Decrescente por Trilha (Tipo 2)

```js
function hintPercentForTrack(idx) {
    if (idx < 4) return 0.6;
    if (idx < 8) return 0.3;
    return 0;
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game`, alternando `#type1-area` (original + espelho + 3 cards de escolha) e `#type2-area` (original + figura espelhada parcialmente em branco + paleta de cores clicável) → modal de resultado → `screen-tracks`.

---

## 28. Gráfico em Ação


**Ajuste de prancheta e pizza (15/12/2026):** desktop (>=900x500): coluna esquerda = "Elementos" + botão VERIFICAR logo abaixo (o `#verify-btn` agora fica em `.col-scene`; no mobile `.col-scene` vira `display:contents` e o VERIFICAR vai ao fim da pilha por `order`). Os cards "Por tipo"/"Por cor" esticam até a base da prancheta, com células, símbolos (`--track-icon` = 1,15 x célula), círculos de cor, pizza e legenda maiores (variáveis `--track-cell`, `--pie-size`, `--swatch`, limitadas por altura e por largura da prancheta, máx. 1700px). Figuras dos gráficos aparecem sozinhas, símbolo escuro, sem fundo colorido (legenda da pizza por tipo usa `.legend-swatch.plain`); legendas por cor mantêm o círculo. Pizza: o jogador escolhe a figura/cor na legenda (`selectedCat`, `handleSwatchClick`) e arrasta (pointer events, mouse e toque) sobre a pizza; as fatias da categoria enchem em sequência a partir do fim das categorias anteriores (`pieSegments`), a quantidade vem do ângulo do ponteiro (`pieCountFromPointer`), soltar fixa; clique simples na última fatia da categoria remove uma. `values[key]` continua sendo a fonte da verificação (`handleVerify` inalterado). Atribuição fatia a fatia (`handleWedgeClick`/`handleSwatchClickLegado`) foi desativada.

**Layout e visual (15/12/2026):** desktop/laptop (>=900x500) em prancheta única (painel sólido creme #fffdf7, borda #5b6b8c 4px, clipe CSS, folha quadriculada sutil) sob o enunciado em pílula branca/roxa: coluna esquerda 40% com a área dos elementos (ícones até 96 px) e coluna direita 60% com os gráficos "Por tipo" e "Por cor" lado a lado e VERIFICAR abaixo, divididas por linha tracejada; sem rolagem. Celular (<900px): tudo empilhado, com rolagem na tela de jogo. Fundo: `../assets/image/Assets/HY-Cenario-Escritorio-Fundo.png` com o degradê azul->ciano como fallback. Células, pizza e linha usam cores de contraste sobre painel claro (#5b6b8c / #2b3a67). Tamanhos via variáveis CSS `--track-cell`, `--track-icon`, `--pie-size`, `--swatch`, `--scene-item`.
**Pasta:** `Grafico em Acao/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Leitura e Construção de Gráficos
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `grafico-em-acao`)

### Descrição

Uma "cena" de itens espalhados (ex: roupas de cores variadas) é exibida, e o jogador deve montar dois gráficos com a contagem correta — um por tipo de item, outro por cor. O tipo de gráfico muda por bloco de trilhas: barra vertical (1-3), barra horizontal (4-6), pizza (7-9) e gráfico de linha (10-12).

### Mecânicas

#### Tabela de Contingência Consistente entre os Dois Gráficos

Os totais "por tipo" e "por cor" precisam ser compatíveis com o mesmo conjunto de itens da cena. Uma partição aleatória gera os totais de cada eixo, e uma tabela de contingência distribui os itens de forma que ambas as somas fechem exatamente.

```js
function randomPartition(total, parts, min, max) {
    const arr = new Array(parts).fill(min);
    let remaining = total - min * parts;
    let guard = 0;
    while (remaining > 0 && guard < 10000) {
        const idx = Math.floor(Math.random() * parts);
        if (arr[idx] < max) { arr[idx]++; remaining--; }
        guard++;
    }
    return arr;
}

function buildContingencyTable(rowSums, colSums) {
    const rows = rowSums.length, cols = colSums.length;
    const table = Array.from({ length: rows }, () => new Array(cols).fill(0));
    const cs = colSums.slice();
    const rowOrder = HY.shuffle(rowSums.map((_, i) => i));
    rowOrder.forEach(r => {
        let remaining = rowSums[r];
        const colOrder = HY.shuffle(cs.map((_, i) => i));
        colOrder.forEach(c => {
            if (remaining <= 0) return;
            const take = Math.min(remaining, cs[c]);
            if (take > 0) { table[r][c] += take; cs[c] -= take; remaining -= take; }
        });
    });
    return table;
}
```

#### Gráfico de Pizza com Matemática Polar

Cada fatia é desenhada como um `path` SVG usando conversão de coordenadas polares para cartesianas.

```js
function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function wedgePath(cx, cy, r, startAngle, endAngle) {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}
```

#### Overlay de Linha Calculado a Partir das Posições Renderizadas

No gráfico de linha, os pontos não são calculados matematicamente — a posição de cada "bolinha" é lida do DOM já renderizado (`getBoundingClientRect`) e usada para desenhar as linhas de conexão num `<svg>` sobreposto.

```js
function drawLineOverlay(container, key) {
    const row = container.querySelector('.track-row');
    const cols = [...row.querySelectorAll('.track-col')];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    row.appendChild(svg);

    const points = [];
    cols.forEach((col, i) => {
        const val = values[key][i];
        if (val <= 0) return;
        const dot = col.querySelector('.cell.dot-active');
        if (!dot) return;
        const dotRect = dot.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        points.push({ x: dotRect.left - rowRect.left + dotRect.width / 2, y: dotRect.top - rowRect.top + dotRect.height / 2, color: panels[key][i].color });
    });
    // ... desenha <line> entre pontos consecutivos e um <circle> em cada ponto
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (cena de itens + 2 painéis dependentes do `chartType` da trilha) → modal de resultado → `screen-tracks`.

---

## 29. Qual é o próximo

> Atualização 15/12/2026 (regra 95/5): `layoutSequence()` (main.js) dimensiona a partir da toalha (`#sequence-row`): cartões e setas ocupam no máximo 95% da toalha (padding de 2,5% por lado, borda branca descontada), centrados em serpentina; vale no desktop (toalha à esquerda, alternativas à direita, dentro de 95% da janela) e no celular (toalha em cima, 3 alternativas embaixo). `#screen-game` sem rolagem (`overflow:hidden`); o cálculo desconta o padding inferior da tela e é refeito por `ResizeObserver` e timers curtos. Versão anterior comentada no código.

> Atualização 14/12/2026: o embaralhamento já existia (600 sorteios: posições 195/202/203). Timeouts passam por `later()` e são cancelados ao sair; clique repetido numa opção errada não desconta de novo.

**Pasta:** `Qual e o proximo/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Padrões e Rotação Geométrica
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `qual-e-o-proximo`)

### Descrição

Uma sequência de 4 a 8 cards mostra uma peça (poliminó colorido) girando sempre no mesmo incremento (90° ou 180°) a cada card. O jogador escolhe, entre 3 opções, qual card viria a seguir. Usa rotação geométrica real de coordenadas, não troca de cor entre casas fixas.

### Mecânicas

#### Rotação Real de 90° e 180° por Transformação de Coordenadas

```js
function rotate90(instance) {
    const cells = instance.cells.map(cell => ({
        r: cell.c,
        c: instance.rows - 1 - cell.r,
        color: cell.color
    }));
    return { rows: instance.cols, cols: instance.rows, cells };
}

function rotate180(instance) {
    const cells = instance.cells.map(cell => ({
        r: instance.rows - 1 - cell.r,
        c: instance.cols - 1 - cell.c,
        color: cell.color
    }));
    return { rows: instance.rows, cols: instance.cols, cells };
}
```

#### Mistura Garantida de Incrementos de 90° e 180° por Trilha

Para a trilha nunca sair inteira só com um tipo de giro, sorteia-se de antemão quantos dos 5 desafios usam 90° (2 ou 3) e embaralha a ordem.

```js
const ninetyCount = 2 + Math.floor(Math.random() * 2); // 2 ou 3
trackIncrements = HY.shuffle(
    Array(CHALLENGES_PER_TRACK).fill(0).map((_, i) => i < ninetyCount ? rotate90 : rotate180)
);
```

#### Distratoras sem Colisão Visual para Formas Simétricas

A segunda opção errada é um espelhamento (não uma rotação), mas formas simétricas podem gerar um espelho idêntico a uma opção já usada. Uma lista de candidatos alternativos é testada até achar uma opção genuinamente diferente.

```js
const usedKeys = states.concat([wrong1Instance]).map(instanceKey);
const candidates = [
    mirrorH(correctInstance),
    mirrorH(wrong1Instance),
    mirrorH(states[0]),
    rotateStep(rotateStep(wrong1Instance)),
    { rows: correctInstance.rows, cols: correctInstance.cols, cells: HY.shuffle(correctInstance.cells.map(c => c.color)).map((color, i) => ({ ...correctInstance.cells[i], color })) }
];
let wrong2Instance = candidates.find(cand => !usedKeys.includes(instanceKey(cand)));
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (sequência de cards + placeholder "?" + 3 opções) → modal de resultado → `screen-tracks`.

---

## 30. Fábrica das Formas

> Atualização 14/12/2026: o avanço de 900 ms (`advanceTimer`) é cancelado ao sair do gameplay.

> Layout/tema (14/12/2026): gameplay tematizado como fábrica. Fundo `HY-Cenario-Fabrica-Fundo.png` no body durante o jogo; a cadeia (formas, espaços tracejados e setas SVG roxas entre cada etapa) pousa sobre a esteira `HY-Cenario-Fabrica-Esteira-Tile.png` (repeat-x, topo da lona a 15% da altura; altura proporcional a `--k`); o painel cinza antigo foi removido. `fitChain()` escala tudo por `--k` (0,45 a 2,6, por largura e altura; em tela estreita aceita 2 linhas). Braço `HY-Fabrica-Braco-Robo.png` pende do alto, atrás das formas, com a garra no próximo espaço vazio (desce ao acertar; some se o espaço estiver em linha quebrada). Bandeja na faixa inferior (90% da largura, cards até 280 px; 3+2 no celular), com ícones PNG (fallback emoji/cor) e fundos por tipo: Aumentar/Diminuir roxo `#9b6bf2` com ícone em círculo branco e rótulo branco; cores em tom claro da própria cor. Instrução em pílula branca com texto roxo ("PARA OS"). Cadeia e bandeja ficam num único painel de chapa de metal opaco (CSS puro: gradiente escovado, rebites e borda listrada amarelo/preto de 12 px), que cobre os canos do fundo; a esteira ocupa a largura do painel e a garra para ~8 px acima do espaço (posição convertida por CSS zoom e recalculada após o layout assentar).

**Pasta:** `Fabrica das Formas/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Atributos e Transformações (Tamanho/Cor)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `fabrica-das-formas`)

### Descrição

Uma "linha de montagem" mostra uma corrente de 4 a 6 figuras da mesma forma, cada uma diferindo da anterior em tamanho e/ou cor. O jogador arrasta cards de ação ("Aumentar", "Diminuir", cores) para os espaços entre as figuras, descrevendo a transformação correta. Esta implementação também serve de referência para o padrão de drag-and-drop via Pointer Events reutilizado em outros jogos da sessão.

### Mecânicas

#### Geração da Corrente com Cards Obrigatórios por Espaço

Cada transição decide se muda tamanho, cor ou ambos (conforme a chance por nível de dificuldade), evitando crescer além do maior tamanho ou encolher abaixo do menor.

```js
function generateChain() {
    const tier = tierForTrack(currentTrack);
    const numShapes = chainLengthForTier(tier);
    const twoAttrChance = twoAttrChanceForTier(tier);
    const shapeType = SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)];

    const states = [{ size: Math.floor(Math.random() * 3), color: Math.floor(Math.random() * 3) }];
    const requiredCardsPerBlank = [];

    for (let i = 1; i < numShapes; i++) {
        const prev = states[states.length - 1];
        const canGrow = prev.size < 2;
        const canShrink = prev.size > 0;
        const twoAttrs = Math.random() < twoAttrChance && (canGrow || canShrink);
        // ... decide changeSize/changeColor e empurra os ids exigidos em `required`
        states.push(next);
        requiredCardsPerBlank.push(required);
    }
    return { shapeType, states, requiredCardsPerBlank };
}
```

#### Drag and Drop via Pointer Events (padrão de referência)

Clique sem mover vira seleção por clique; um movimento real cria um "fantasma" que segue o ponteiro e, ao soltar, verifica o elemento embaixo dele via `elementFromPoint`.

```js
function startPointerDrag(e, sourceEl, cardId) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { sourceEl.setPointerCapture(e.pointerId); } catch (err) { /* ignora se nao suportado */ }
    pointerDrag = { pointerId: e.pointerId, cardId, sourceEl, ghostEl: null, startX: e.clientX, startY: e.clientY, moved: false };
    sourceEl.addEventListener('pointermove', onPointerDragMove);
    sourceEl.addEventListener('pointerup', onPointerDragEnd);
    sourceEl.addEventListener('pointercancel', onPointerDragCancel);
}

function onPointerDragEnd(e) {
    if (!pointerDrag || e.pointerId !== pointerDrag.pointerId) return;
    const drag = pointerDrag;
    cleanupPointerDrag();
    if (drag.moved) {
        const dropSlot = findSlotAtPoint(e.clientX, e.clientY);
        if (dropSlot) tryPlaceCard(parseInt(dropSlot.dataset.blankIdx, 10), drag.cardId);
    } else {
        selectedCardId = selectedCardId === drag.cardId ? null : drag.cardId;
        updateTraySelection();
    }
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (corrente de figuras com espaços + bandeja de cards arrastáveis) → modal de resultado → `screen-tracks`.

---

## 31. Que horas são

**Pasta:** `Que horas sao/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Leitura de Horas
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `que-horas-sao`)

### Descrição

Relógio analógico desenhado em SVG. Nos desafios 1-3 ("drag"), o jogo mostra um horário por extenso e o jogador arrasta os ponteiros de hora e minuto até a posição certa. Nos desafios 4-5 ("type"), o relógio já mostra as horas e o jogador digita o horário em campos numéricos. A granularidade dos minutos aceitos aumenta por trilha (só :00/:30 no fácil, até qualquer minuto no difícil).

#### Tema e layout (15/12/2026)

Tematizado como relojoaria antiga: fundo `HY-Cenario-Relojoaria-Fundo.png` (capa, trilhas e jogo). O mostrador SVG fica dentro do relógio de pêndulo `HY-Relogio-Pendulo.png`: o SVG (66% da largura da caixa, centro em 50% / 23,57%) fica atrás do PNG, cuja abertura transparente o enquadra. Desktop: pêndulo à esquerda (altura = viewport menos faixa do topo) e painel de resposta de madeira/creme à direita (instrução, dica, campos h:min, VERIFICAR). Celular (≤700 px): coluna, com recorte da cabeça do pêndulo para o mostrador ficar grande. Capa e trilhas em cartões sólidos.

Correção: no tipo "drag" o mostrador aparecia sem ponteiros e sem botão (os ponteiros só nascem ao arrastar a partir do centro, sem explicação). Agora há dica passo a passo (`updateDragHint`), o ponto central pulsa em vermelho até os dois ponteiros serem colocados e o botão VERIFICAR fica visível (desativado) desde o início. Mecânica e validação inalteradas.

### Mecânicas

#### Ângulo do Ponteiro a Partir da Posição do Ponteiro do Mouse/Toque

Converte a posição do clique/toque em coordenadas locais do SVG e calcula o ângulo em relação ao centro do relógio, ajustando para que 0° aponte para cima (12h).

```js
function angleFromPointer(clientX, clientY) {
    const svg = document.getElementById('clock-svg');
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const localX = (clientX - rect.left) / rect.width * vb.width + vb.x;
    const localY = (clientY - rect.top) / rect.height * vb.height + vb.y;
    const dx = localX - CX, dy = localY - CY;
    let angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    if (angle < 0) angle += 360;
    return angle;
}

function snapAngle(angle, steps) {
    const unit = 360 / steps;
    return (Math.round(angle / unit) % steps) * unit;
}
```

#### Granularidade de Minutos por Dificuldade

```js
function minuteOptionsForTier(tier) {
    if (tier === 'facil') return [0, 30];
    if (tier === 'medio') return [0, 15, 30, 45];
    return null; // dificil: qualquer minuto 0-59
}
```

#### Dois Tipos de Desafio Alternando na Trilha

```js
const CHALLENGE_TYPES = ['drag', 'drag', 'drag', 'type', 'type'];
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (relógio SVG + ponteiro arrastável OU campos de hora/minuto, dependendo do tipo) → modal de resultado → `screen-tracks`.

---

## 32. Complete a Cobra

**Pasta:** `Complete a Cobra/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Padrões Repetitivos (Sequência de Cores)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `complete-a-cobra`)

### Descrição

Um caminho em forma de cobra é traçado num grid, com um padrão de cores cíclico (2 a 6 cores conforme a trilha) que se repete ao longo das células. Uma parte da cobra já vem pintada; o jogador arrasta cores de uma bandeja para a célula ativa seguinte, na ordem, até completar o padrão.

### Mecânicas

#### Geração do Caminho por Passeio Aleatório com Folga

O caminho da cobra é um passeio aleatório sem se cruzar (backtracking), com uma regra extra de "clearance": nenhuma célula vizinha ortogonal do próximo passo pode já fazer parte do caminho (exceto a célula de onde se veio), evitando que o desenho passe raspando perto de si mesmo.

```js
function hasClearance(nr, nc, cr, cc) {
    for (const [dr, dc] of ORTHO) {
        const ar = nr + dr, ac = nc + dc;
        if (ar === cr && ac === cc) continue;
        if (visited.has(key(ar, ac))) return false;
    }
    return true;
}

function walk(r, c) {
    visited.add(key(r, c));
    path.push([r, c]);
    if (path.length === length) return true;

    const dirs = HY.shuffle(ORTHO.slice());
    for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (visited.has(key(nr, nc))) continue;
        if (!hasClearance(nr, nc, r, c)) continue;
        if (walk(nr, nc)) return true;
    }
    path.pop();
    visited.delete(key(r, c));
    return false;
}
```

#### Calibragem por ano (trilhas 1–4 = 1º ano)

Trilhas 1–4 = 1º ano, 5–8 = 2º ano, 9–12 = 3º ano (definição da equipe pedagógica para todos os jogos). As trilhas com entrada em `TRACK_CONFIG` usam o número de cores (`colors`) e de pedaços a pintar (`toFill`) definidos pelo pedagógico. A cobra tem `colors * 2` células já pintadas (o padrão duas vezes) seguidas de `toFill` células a pintar. As demais trilhas seguem a progressão por blocos abaixo até serem calibradas.

```js
const TRACK_CONFIG = [
    { colors: 2, toFill: 2 }, // Trilha 1 — 1º ano
    { colors: 3, toFill: 4 }, // Trilha 2 — 1º ano
    { colors: 4, toFill: 6 }, // Trilha 3 — 1º ano
    { colors: 5, toFill: 8 }, // Trilha 4 — 1º ano
];
```

#### Feedback de erro e comemoração

- **Erro** (`showWrongFeedback`): a casa ativa mostra a cor escolhida com um ✖ vermelho e treme, a bolinha de cor escolhida treme com borda vermelha, a área da cobra pisca em vermelho e o enunciado troca para "Ops! Essa cor não segue o padrão. Tente outra!" por 1,5 s. Antes, o tremor da casa (`.shake-anim`) era anulado pela animação de pulso da areia (`.beach .snake-cell.active`, mais específica) e quase não aparecia.
- **Acerto final** (`slitherSnake`): ao completar a cobra, ela passeia pela área por 3 s (`SLITHER_MS`), um passo a cada 170 ms (`SLITHER_STEP_MS`), como no clássico jogo da cobrinha — a cabeça vai para uma casa vizinha livre (60% de chance de seguir reto), o corpo segue e as cores acompanham os pedaços; sem saída, dá meia-volta. Depois disso vem o próximo desafio. É só visual: a pontuação é registrada antes, e sair da tela interrompe a animação (`slitherToken`).

#### Progressão de Padrão, Comprimento e Grid por Bloco de Trilhas (trilhas ainda não calibradas)

O grid continua vindo do bloco da trilha (trilhas 1–3: 8×7; trilhas 4–6: 9×8; trilhas 7–9: 10×9; trilhas 10–12: 11×10; invertido em telas estreitas).

```js
const PATTERN_LEN_BY_BLOCK = [3, 4, 5, 6];
const SNAKE_LEN_BY_BLOCK = [12, 16, 20, 24];
const GRID_BY_BLOCK = [
    { cols: 8, rows: 7 },
    { cols: 9, rows: 8 },
    { cols: 10, rows: 9 },
    { cols: 11, rows: 10 },
];
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (grid da cobra + bandeja de cores arrastáveis) → modal de resultado → `screen-tracks`.

---

## 33. Sudoku Mágico

> Atualização 14/12/2026: o avanço (`advanceTimer`) é cancelado ao sair do gameplay.
>
> Atualização 15/12/2026 (tema japonês e layout): fundo `HY-Cenario-Japones-Fundo.png` (fallback: palácio de cristal) em capa, trilhas e gameplay; painéis sólidos washi com treliça shoji e moldura vermelho-laca; grade sobre tabuleiro de madeira com células vazias claras (`#ecd29b`, borda tracejada vermelha) e divisores de região dourados. No desktop (≥900 px) a grade fica grande à esquerda e as peças de cor numa coluna vertical à direita (painel vermelho-laca), dimensionadas por `--n` (lado da grade, definido em `renderGrid()`) via `--cell-size` e `--sw`; no mobile, grade em cima e peças em linha embaixo. Sem rolagem; regras, ids e interações (clique/arrastar) inalterados. CSS novo em `<style id="tema-japones">` (sobrescreve o antigo, mantido como histórico).
>
> Atualização 15/12/2026 (redesign da grade): todas as casas têm a mesma caixa (borda fina sólida de 2 px nos 4 lados, cantos iguais, `box-sizing: border-box`) e ocupam exatamente a sua faixa do grid; as classes `box-right`/`box-bottom` não mudam mais a borda (eram a causa da cor deslocada/vazando). `renderGrid()` monta os eixos com `axisTracks()`: faixas das casas, uma faixa `--g-sep` entre quadrantes com filete dourado (`.region-sep`, só 4×4 e 6×6), a folga `--g-bp` e a faixa das setas `--g-arrow`; o tabuleiro de madeira é o elemento `.sudoku-board` atrás das casas. Casa vazia: papel em leve recesso com pontinho central (sem tracejado); preenchida pelo jogador: verde-chá claro; peça de cor preenche a casa inteira com o mesmo acabamento da peça da bandeja (`.sym-color`). Setas de linha/coluna viraram traço fino em SVG, centralizado em cada linha/coluna. Estados: `selected`/`drop-over` (laranja; o `drop-over` acompanha a casa sob a peça arrastada), `is-wrong` (vermelho durante o tremor) e `just-filled` (encaixe com escala). CSS em `<style id="grade-redesign">`.

**Pasta:** `Sudoku Magico/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Lógica e Raciocínio (Sudoku)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `sudoku-magico`)

### Descrição

Sudoku com símbolos visuais em vez de números tradicionais (cores, formas, emojis, números ou letras — um por desafio, na ordem `CATEGORY_ORDER`). O tamanho do grid cresce por bloco de trilhas: 3×3 (sem quadrante), 4×4 (quadrantes 2×2) e 6×6 (quadrantes 2×3). O jogador seleciona ou arrasta símbolos da bandeja para as células em branco.

### Mecânicas

#### Geração de Solução Válida por Backtracking

```js
function fill(pos) {
    if (pos === n * n) return true;
    const r = Math.floor(pos / n), c = pos % n;
    const candidates = HY.shuffle(Array.from({ length: n }, (_, i) => i));
    for (const v of candidates) {
        if (valid(r, c, v)) {
            grid[r][c] = v;
            if (fill(pos + 1)) return true;
            grid[r][c] = null;
        }
    }
    return false;
}
```

#### Remoção Segura de Casas por Eliminação Simples Repetida

Uma casa só é removida (vira lacuna) se o quebra-cabeça inteiro (todas as brancas já confirmadas + a nova candidata) continuar resolúvel por eliminação simples — evita gerar um puzzle com mais de uma solução possível.

```js
function isSolvableByElimination(blankKeys, n, box, solution) {
    const grid = solution.map(row => row.slice());
    blankKeys.forEach(key => {
        const [r, c] = key.split('_').map(Number);
        grid[r][c] = null;
    });

    const remaining = new Set(blankKeys);
    let progress = true;
    while (progress && remaining.size > 0) {
        progress = false;
        for (const key of remaining) {
            const [r, c] = key.split('_').map(Number);
            const cands = candidatesFor(grid, n, box, r, c);
            if (cands.length === 1) {
                grid[r][c] = cands[0];
                remaining.delete(key);
                progress = true;
            } else if (cands.length === 0) {
                return false;
            }
        }
    }
    return remaining.size === 0;
}
```

#### Tetos de Casas Reveladas (Total e por Símbolo)

Para o tabuleiro não ficar nem muito cheio nem viesado para um símbolo específico, no máximo 1/3 das células ficam reveladas no total, e nenhum símbolo pode ter mais da metade das suas próprias ocorrências como given.

```js
function maxTotalGivens(n) {
    return Math.floor((n * n) / 3);
}
function maxGivensPerSymbol(n) {
    return Math.max(1, Math.floor(n / 2));
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (grid do sudoku com setas de "sentido sem repetição" + bandeja de símbolos) → modal de resultado → `screen-tracks`.

---

## 34. Combinando Sorvete

**Pasta:** `Combinando Sorvete/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Combinatória (Combinações com Repetição)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `combinando-sorvete`)

### Descrição

O jogador monta casquinhas de sorvete com todas as combinações possíveis de 2 bolas a partir de um conjunto de sabores (2 a 5, conforme a trilha), incluindo repetir o mesmo sabor duas vezes na mesma casquinha. O número de casquinhas exibidas é exatamente o total de combinações possíveis — o jogador deve preenchê-las todas sem repetir nenhuma combinação já usada.

### Layout do desafio (14/12/2026)

Metade de cima da área segura: cones (`#cones-row`); metade de baixo: caixa de sabores (`#flavor-box`). `fitLayout()` em `main.js` calcula o maior `--scoop-size` (cones) e `--flavor-size` (sabores) que cabem, quebrando em linhas equilibradas (até 15 cones na trilha 12); recalcula no `resize`. O desenho está isolado em `renderScoop()`, `renderConeShape()` e `renderCone()` (classes `.ic-scoop`, `.ic-cone`), para trocar por PNG sem mexer na lógica. Sem rolagem em 1920x900, 1366x768 e 390x844.

Tematização (14/12/2026): fundo `HY-Cenario-Sorveteria-Fundo.svg`; balcão `HY-Cenario-Sorveteria-Balcao-Tile.svg` em `body.in-game .container::after`; cone = `HY-Sorvete-Cone.png`; bola = camada de cor mascarada por `HY-Sorvete-Bola-Mascara.svg` + `HY-Sorvete-Bola.png` em multiply (bolas encaixadas a 0,70 da altura; vaga vazia = silhueta branca translúcida); instrução em pílula branca com texto roxo.

### Clientes com pedido no balão (21/12/2026)

- **Fundo:** cópia local `Combinando Sorvete/sorveteria-fundo.svg`. O SVG compartilhado não foi alterado. As prateleiras sobem 60 e 120 unidades, e o espaço entre elas cai de 220 para 160. O quadro roxo de sabores sai da direita e fica à esquerda, sob as prateleiras, em escala 0,52. O lado direito fica livre.
- **Cliente:** um PNG por vez, sorteado sem repetir o anterior: `HY-Menina1.png`, `HY-Menina2.png`, `HY-Menina3.png` e `HY-Menino.png`. O `#customer-stage` fica fora do `.container`, em `position: fixed` com `z-index: -1`, atrás do balcão, de modo que o torso "sai" de trás da vitrine. Acima e à esquerda da cabeça fica um balão SVG cuja ponta aponta para a boca. Dentro do balão está o cone pedido, desenhado com `renderScoop` e `renderConeShape`.
- **Posição:** `layoutCustomer()` usa a mesma conta do `background-size: cover`. A cabeça fica no canto de baixo à direita da área do antigo quadro, e a cintura no tampo do balcão.
  - **Desktop (`body.cust-desktop`):** o miolo (instrução, painel e sabores) é limitado por `--cust-center-max` para ficar entre o lado esquerdo e o balão.
  - **Celular em pé ou tela estreita (`body.cust-compact`):** o cliente e o balão ocupam a faixa `#customer-spacer`, acima do painel de cones. Prateleiras e quadro saem do enquadre pelo próprio `cover`.
- **Pedidos:** `buildOrders()` gera todas as combinações com repetição dos sabores sorteados, n(n+1)/2, embaralhadas. `orders[i]` é o pedido do cone i.
- **Cone ativo:** só o próximo cone, o primeiro não travado, recebe bolas. Ele fica com borda laranja e os vazios seguintes ficam esmaecidos. Soltar ou clicar em outro cone vazio leva a bola para o cone ativo.
- **Erro:** uma bola fora do pedido não entra (`fitsOrder`, sem importar a ordem das bolas). O feedback continua o de antes (`HY.playLose`, `HY.score.wrong`, `shakeCone`), e o cliente balança a cabeça (`customerShake`). A checagem de duplicata antiga foi mantida.
- **Acerto do cone:** `customerServed()` mostra faíscas e um pulinho, e o cliente sai deslizando para a direita. Cerca de 1 s depois entra outro cliente com o próximo pedido. Durante a troca, `customerBusy` bloqueia as bolas. `customerToken` descarta animações pendentes ao sair da tela ou trocar de desafio.
- **Sem mudança:** `HY.score` (um `correct()` por desafio, quando todos os cones travam), as etapas e `HY.transition.next(loadChallenge)`. Na tela de resultado o cliente fica oculto.

### Mecânicas

#### Cálculo de Combinações com Repetição

```js
function combinationsCount(n) {
    // combinacoes com repeticao (par de sabores, ordem nao importa,
    // incluindo o mesmo sabor duas vezes): n(n+1)/2
    return (n * (n + 1)) / 2;
}
```

#### Validação de Par Único (Incluindo Sabor Repetido)

Ao fechar a segunda bola de uma casquinha, a chave do par (sabores ordenados e concatenados) é comparada com todas as casquinhas já travadas, para impedir combinações duplicadas — inclusive quando as duas bolas são do mesmo sabor.

```js
function pairKeyOf(cone) {
    return cone.scoops.slice().sort().join('|');
}

function tryAddScoop(coneIdx, flavorId) {
    const cone = cones[coneIdx];
    if (!cone || cone.locked) return;
    if (cone.scoops.length >= 2) return;

    if (cone.scoops.length === 1) {
        const first = cone.scoops[0];
        const pairKey = [first, flavorId].sort().join('|');
        const duplicate = cones.some((c, i) => i !== coneIdx && c.locked && pairKeyOf(c) === pairKey);
        if (duplicate) {
            HY.playLose();
            HY.score.wrong();
            shakeCone(coneIdx);
            return;
        }
        cone.scoops.push(flavorId);
        cone.locked = true;
        renderCones();
        checkChallengeComplete();
    } else {
        cone.scoops.push(flavorId);
        renderCones();
    }
}
```

#### Progressão do Número de Sabores por Bloco

```js
const FLAVOR_COUNT_BY_BLOCK = [2, 3, 4, 5];
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (fileira de casquinhas + caixa de sabores clicável/arrastável) → modal de resultado → `screen-tracks`.

---

## 35. Mercado Matemágico

> Atualização 14/12/2026: `verifyMarket` e `verifyTroco` travam a resposta após o acerto (antes o clique duplo no troco pulava desafio); avanço cancelado ao sair.

> Atualização 15/12/2026 (tema e layout): jogo tematizado como loja de conveniência (fundo `HY-Cenario-Conveniencia-Fundo.png` com gradiente verde/teal de fallback, em `body`; também na capa e nas trilhas, sempre com painéis sólidos). Caixa de 95% (telas fora do gameplay ficam em 95vw × 95dvh; o gameplay usa o padding de `elapsed.js`), sem rolagem. Layout do desafio "Mercado" no desktop (≥900px): enunciado em faixa no topo (toldo listrado); coluna esquerda de 40% = cartão "Prateleira de produtos" (`#product-tray`); divisória tracejada; coluna direita = grade de 4 colunas (linha 1: `.balance-panel` Saldo + zona `#zone-comprar`; linha 2: zona `#zone-naocomprar` + botão `#verify-market-btn`). As zonas são carrinhos de supermercado: trapézio via `clip-path` em `::before/::after` (borda + fundo sólido aramado), com alça e rodinhas; o conteúdo não é distorcido. Tabela de Troco no desktop: catálogo 40% à esquerda e tabela + VERIFICAR à direita. Mobile (<900px): empilhado (prateleira, saldo + verificar lado a lado, carrinhos). Ids e lógica preservados; o shake de erro agora é em `.game-layout`. CSS novo em `<style id="tema-conveniencia">` (o CSS antigo fica intacto acima, sobrescrito); markup antigo comentado no `index.html`.

**Pasta:** `Mercado Matematico/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Dinheiro, Orçamento e Troco
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `mercado-matematico`)

### Descrição

Nos desafios 1-3 ("Mercado"), o jogador recebe um saldo inicial e arrasta produtos entre "Podemos comprar" e "Não podemos comprar" sem deixar o saldo negativo, acertando exatamente a quantidade-alvo de itens comprados. Nos desafios 4-5 ("Tabela de Troco"), uma tabela mostra combinações de itens com valor recebido ou troco faltando, e o jogador calcula o campo oculto. A granularidade de preço (reais inteiros, múltiplos de 5 centavos, ou centavos livres) aumenta por bloco de trilhas.

### Mecânicas

#### Saldo Inicial Calculado a Partir de uma Meta de K Itens

O saldo inicial é a soma dos K itens mais baratos (mais uma folga aleatória menor que a diferença para o próximo item), garantindo que comprar exatamente K itens seja sempre possível e comprar K+1 sempre estoure o saldo.

```js
const sorted = pricesCents.slice().sort((a, b) => a - b);
const targetK = 2 + Math.floor(Math.random() * (itemCount - 2));
const sumK = sorted.slice(0, targetK).reduce((s, v) => s + v, 0);
const sumKPlus1 = sorted.slice(0, targetK + 1).reduce((s, v) => s + v, 0);
const gap = sumKPlus1 - sumK;
const slackUnit = marketDecimalMode ? 1 : 100;
const maxSlackSteps = Math.max(0, Math.floor((gap - slackUnit) / slackUnit));
const slack = maxSlackSteps > 0 ? slackUnit * Math.floor(Math.random() * (maxSlackSteps + 1)) : 0;

marketInitialBalance = sumK + slack;
```

#### Troco Proporcional ao Total da Compra

O troco de cada linha da tabela é sorteado como uma fração (~até 60%) do total da compra, sempre em passos da mesma unidade monetária da trilha, para nunca gerar trocos maiores que a própria compra nem trocos irreais.

```js
const trocoUnit = range.centsMode === 'whole' ? 100 : (range.centsMode === 'mult5' ? 5 : 1);
const maxSteps = Math.max(1, Math.floor((itemsTotal / trocoUnit) * 0.6));
const trocoSteps = 1 + Math.floor(Math.random() * maxSteps);
const trocoCents = trocoSteps * trocoUnit;
const recebidoCents = itemsTotal + trocoCents;
```

#### Formatação Monetária Consciente de Modo Decimal

```js
function formatCents(cents, decimalMode) {
    const negative = cents < 0;
    const abs = Math.abs(cents);
    if (!decimalMode) {
        return `${negative ? '-' : ''}R$ ${Math.round(abs / 100)}`;
    }
    const reais = Math.floor(abs / 100);
    const centsPart = abs % 100;
    return `${negative ? '-' : ''}R$ ${reais},${String(centsPart).padStart(2, '0')}`;
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game`, alternando `#market-challenge` (produtos arrastáveis + zonas comprar/não comprar + saldo) e `#troco-challenge` (catálogo + tabela com campos de entrada) → modal de resultado → `screen-tracks`.

---

## 36. O Caminho Mais Rápido

> Atualização 15/12/2026 (tematização vila): pessoa e casa agora são PNGs (`HY-Menino/Menina1-3.png`, `HY-Casa1-3.png`, 76 px) sobre um aro da cor do personagem (a cor continua a pista nos desafios multi-personagem; abas mostram a pessoa com sublinhado colorido). Arestas desenhadas como ruas (3 camadas SVG: borda de terra, asfalto, faixa central tracejada) e nós como cruzamentos com a letra. Fundo `HY-Cenario-Vila-Fundo.png` (cover, gradiente de fallback); mapa em painel sólido de gramado com borda de cerca de madeira; capa e seleção em cartões sólidos; contêiner em 95% do viewport, sem rolagem (grade de trilhas em 3 colunas no celular). Regras, ids e verificação do caminho inalterados.

> Atualização 21/12/2026 (viadutos, validação do tabuleiro e chegada em casa):
> - **Viadutos:** onde duas estradas se cruzam fora de um nó (`findCrossings`, interseção própria de segmentos; arestas que compartilham nó são ignoradas), a estrada de cima ganha uma pontezinha em SVG (`svgViaductsHtml`): grupo girado no ângulo da aresta, centrado na interseção, com 54 px de comprimento (2,25 pistas), pista de 30 px, muretas bege com contorno marrom-escuro, postes cinza-claros e sombra sobre a estrada de baixo. A estrada de cima é a de maior índice na lista ordenada de arestas (i, depois j); só troca se essa não tiver espaço e a outra tiver. A linha colorida do caminho segue por cima do viaduto. É decorativo (`pointer-events:none`), fica abaixo dos nós e só é desenhado se couber inteiro (`fits`), longe de nós e de outros viadutos.
> - **Regras do tabuleiro (`validateBoard`, rodada em toda geração):** nós a pelo menos 56 px entre centros; ângulo mínimo de 30° entre estradas do mesmo nó; estrada a pelo menos 41 px (raio do nó + meia pista + 14) de qualquer nó que não seja dela; cruzamento a pelo menos 57 px de qualquer nó, com ângulo de cruzamento de pelo menos 30°, espaço para o viaduto inteiro e a pelo menos 80 px de outro cruzamento; sprites de pessoa e casa sem sobrepor nós, estradas (folga 6 px), viadutos, outros sprites e borda do painel. As mesmas regras valem na geração das arestas (`edgeGeometryOk` dentro de `edgeIsValid`), e `generateNodePositions` não desce abaixo de 56 px. Se o tabuleiro sorteado falhar, sorteia de novo (`generateGraph` até 60 grafos; carga do desafio até 12 tabuleiros no caminho único e 8 no multi-personagem, sprites incluídos). Fallback: o tabuleiro com menos violações, sem desenhar viadutos que não cabem. Com `?debug` na URL, violações aparecem em `console.warn`; a última lista fica em `window.__lastBoardViolations`.
> - **Causa do bug corrigido** (viaduto colado no nó D e casa sobre o nó): o gerador aceitava, no fallback, arestas quase colineares e estradas rentes a nós alheios; o cruzamento era detectado sem margem em pixels e o viaduto era encolhido em vez de descartado; e `layoutMarkersOnGrass` aceitava a posição "menos pior" sem grama livre.
> - **Chegada em casa:** após o acerto (`HY.score.correct()` imediato), cada personagem percorre o caminho traçado, nó a nó, com velocidade constante e duração total de 1,5 a 2,5 s (`playArrivalAnimation`; no multi-personagem, todos ao mesmo tempo). Na casa, ela achata, estica e sobe 10 px em 750 ms, o personagem encolhe e some atrás dela, e a casa volta ao tamanho normal. Depois disso, `scheduleAdvance(250)` chama `HY.transition.next`. Cliques em nós, Recomeçar e abas ficam travados (`answerLocked`). Voltar ou um novo desafio cancelam a animação (`cancelArrivalAnimation`).
> - **Simulação headless:** 2.160 tabuleiros (12 trilhas × 60 × 3 telas; 1/3 multi-personagem), com 0 violações, 0 sobreposições de sprite em checagem independente, viadutos = cruzamentos (1.577 / 1.446 / 528) e geração mais lenta de 683 ms (celular, trilhas multi de 4 personagens).

> Atualização 21/12/2026 (grama): personagens e casas nunca ficam sobre estrada. `layoutMarkersOnGrass` testa candidatos em volta do nó (ângulos de 6° começando por baixo, distâncias crescentes de 4 em 4 px) e fica com o primeiro cuja área do sprite (raio 32 + margem) está livre de todas as estradas (meia-largura 12), de todos os nós, dos outros sprites e dentro do painel; se o grafo for denso demais, reduz o sprite por escala (0,85 a 0,48). Uma linha pontilhada da cor do aro liga o nó ao sprite (`markerPinSvg`). No multi-personagem todos os sprites são dispostos juntos. Simulação: 0 sobreposições em 2.700 sprites (12 trilhas, 1920×870, 1366×768 e 390×844; só no celular 114 de 900 usam escala menor).

> Atualização 14/12/2026: as duas verificações travam a resposta após o acerto (antes o clique duplo no multi-personagem pontuava duas vezes); avanço cancelado ao sair.

**Pasta:** `O Caminho Mais Rapido/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Grafos e Menor Caminho
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `caminho-mais-rapido`)

### Descrição

Um grafo gerado proceduralmente (6 a 12 nós, letras como identificadores) é exibido em SVG. Nos desafios 1-3, o jogador clica em nós vizinhos para traçar o caminho mais curto de uma pessoa até uma casa. Nos desafios 4-5, 2 a 4 personagens (abas coloridas) precisam cada um traçar seu próprio menor caminho, todos passando obrigatoriamente pelo mesmo nó — o jogador então digita a letra desse nó de cruzamento. É o jogo mais complexo geometricamente da sessão: usa geração de layout com distância mínima entre nós, ângulo mínimo entre arestas do mesmo nó e um algoritmo de "hub primeiro" para garantir múltiplos caminhos disjuntos.

### Mecânicas

#### Ângulo Mínimo Entre Arestas do Mesmo Nó

Duas arestas quase paralelas saindo do mesmo nó confundiriam visualmente o jogador sobre para onde uma linha realmente vai. Toda nova aresta é validada contra esse ângulo mínimo antes de ser aceita.

```js
const MIN_EDGE_ANGLE_DEG = 30;

function violatesAngle(nodes, adjacency, nodeIdx, candidateIdx, minAngleDeg) {
    const node = nodes[nodeIdx];
    const candidateAngle = angleDeg(node, nodes[candidateIdx]);
    for (const neighborIdx of adjacency[nodeIdx]) {
        const existingAngle = angleDeg(node, nodes[neighborIdx]);
        let diff = Math.abs(candidateAngle - existingAngle);
        if (diff > 180) diff = 360 - diff;
        if (diff < minAngleDeg) return true;
    }
    return false;
}
```

#### Construção "Hub Primeiro" para Caminhos Disjuntos

Garantir que um nó suporte K caminhos disjuntos que passam por ele (2 arestas por personagem) é fácil quando esse nó ainda não tem nenhuma aresta — mas quase impossível se tentado depois que o grafo já está denso e o espaço angular ao redor do nó já foi ocupado. Por isso as arestas do hub são criadas primeiro, num grafo vazio, e o resto do grafo é construído em volta delas.

```js
function connectHubFirst(nodes, adjacency, hub, minDegree, minAngleDeg) {
    const others = HY.shuffle(Array.from({ length: nodes.length }, (_, i) => i).filter(i => i !== hub));
    for (const candidate of others) {
        if (adjacency[hub].size >= minDegree) break;
        if (edgeIsValid(nodes, adjacency, hub, candidate, minAngleDeg)) {
            adjacency[hub].add(candidate);
            adjacency[candidate].add(hub);
        }
    }
}
```

#### Caminhos Disjuntos e Sem Ambiguidade de Rota

Um caminho mínimo só é aceito para um personagem se for **único** (sem empate que permitiria ao jogador escolher outra rota válida) e se não compartilhar nenhuma aresta com os caminhos já escolhidos para os outros personagens.

```js
function countShortestPathsAndReconstruct(adjacency, start, target) {
    // BFS que conta quantos caminhos minimos distintos existem ate cada no
    // (nao so a distancia) e reconstroi um deles
    ...
}

function pickPairThroughHub(adjacency, n, hub, distFromHub, usedNodes, usedEdges) {
    ...
    for (const house of HY.shuffle(candidateHouses)) {
        const result = countShortestPathsAndReconstruct(adjacency, start, house);
        if (!result || result.pathCount !== 1) continue;
        const edges = pathToEdgeSet(result.path);
        if (sharesAnyEdge(edges, usedEdges)) continue;
        return { start, house, shortest: result.distance, path: result.path, edges };
    }
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game`, alternando `#single-path-challenge` (grafo + 1 pessoa/1 casa) e `#multi-path-challenge` (grafo + abas de personagens + campo de letra de cruzamento) → modal de resultado → `screen-tracks`.

---

## 37. Balança da Descoberta

> Atualização 14/12/2026: `verifyWeightGuess` e `verifyBalance` travam a resposta após o acerto; avanço cancelado ao sair.
>
> Visual 14/12/2026: o degradê laranja→rosa foi trocado pelo cenário de mercado (`HY-Cenario-Mercado-Fundo.svg`, no `body`, valendo para capa, trilhas e jogo); a balança fica sobre a bancada (`HY-Cenario-Mercado-Bancada.svg`, via `.scale-wrap::after`). Textos em roxo; instrução em pílula branca; painéis com fundo branco translúcido.

> Visual 14/12/2026 (2): a bancada virou balcão de ponta a ponta: `.container.in-game::after` (classe alternada em `changeScreen`) repete o tile sem costura `HY-Cenario-Mercado-Balcao-Tile.svg` em `repeat-x` (a bancada de módulo único ficou comentada), largura 100vw, altura `--counter-h` (`clamp(110px,18vh,160px)`), fora da raiz do gameplay; `.controls-bar` ocupa a frente do balcão e a balança apoia no tampo (`.scale-wrap` com `margin-bottom: calc(var(--counter-h) * -0.11)`). Objetos em PNG (`FIXED_OBJECTS` agora são arquivos): maçã `HY-Maca.png`, banana `HY-Banana.png`, melancia `HY-Melancia.png` (substituiu o balão, sem PNG de balão de festa), bola `HY-BolaPraia.png`, livro `HY-Livro.png`. `renderPanItems` desenha `<image>` SVG; a tabela usa `<img>`. Pesos e lógica inalterados.
>
**Pasta:** `Balanca da Descoberta/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Adição e Comparação de Pesos
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `balanca-descoberta`)

### Descrição

Uma balança de dois pratos é desenhada em SVG e se inclina animadamente conforme os pesos mudam. O jogo inteiro usa 5 objetos fixos (`FIXED_OBJECTS`) reaproveitados em todos os desafios — só o peso sorteado de cada um muda. Uma tabela mostra os 5 objetos com seus pesos, exceto um em branco; o jogador soma dois objetos de referência exibidos na balança e digita o peso que falta.

### Mecânicas

#### Sorteio do Alvo com Par de Referência Somando Exato

Um objeto é escolhido como "alvo" (peso desconhecido); dois outros objetos recebem partes de um mesmo total que soma exatamente o peso do alvo; os dois restantes recebem pesos decorativos (ruído, não usados no cálculo).

```js
function generateFixedObjectWeights() {
    const indices = FIXED_OBJECTS.map((_, i) => i);
    const blankIdx = Math.floor(Math.random() * FIXED_OBJECTS.length);
    const others = indices.filter(i => i !== blankIdx);
    const shuffledOthers = HY.shuffle(others);
    const pairIndices = shuffledOthers.slice(0, 2);
    const decorIndices = shuffledOthers.slice(2);

    const blankWeight = 2 + Math.floor(Math.random() * (MAX_OBJECT_WEIGHT - 1));
    const pairParts = generateSummingParts(blankWeight, 2);

    const weights = new Array(FIXED_OBJECTS.length).fill(0);
    weights[blankIdx] = blankWeight;
    weights[pairIndices[0]] = pairParts[0];
    weights[pairIndices[1]] = pairParts[1];
    decorIndices.forEach(i => { weights[i] = 1 + Math.floor(Math.random() * MAX_OBJECT_WEIGHT); });

    return { weights, blankIdx, pairIndices };
}
```

#### Balança Animada via Rotação CSS em Torno do Pino Central

A viga e os dois pratos são um único grupo SVG que gira ao redor do pino, com a transição CSS suavizando a animação a cada novo palpite digitado.

```js
function computeTiltAngle(leftWeight, rightWeight) {
    const diff = rightWeight - leftWeight;
    return Math.max(-MAX_TILT_ANGLE, Math.min(MAX_TILT_ANGLE, diff * TILT_SENSITIVITY));
}

function setScaleAngle(prefix, angleDeg) {
    const beam = document.getElementById(`${prefix}-beam`);
    if (beam) beam.style.transform = `rotate(${angleDeg}deg)`;
}
```

> Nota de manutenção: os desafios 4-5 usavam originalmente uma mecânica de drag-and-drop separada (`loadBalanceChallenge`, `isSubsetSumUnique`) que foi substituída pela mesma mecânica dos desafios 1-3 a pedido do usuário. Esse código permanece no arquivo, sem uso, por causa da regra do projeto de nunca apagar código existente.

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (balança SVG animada + tabela de 5 objetos + campo de palpite) → modal de resultado → `screen-tracks`.

---

## 38. Complete a Sequência

> Atualização 14/12/2026: `verifySequence` trava a resposta após o acerto; avanço cancelado ao sair.

**Pasta:** `Complete a Sequencia/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Progressão Aritmética
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `complete-a-sequencia`)

### Descrição

Visual: tema de sala de aula (piso em lajotas, carteiras com material escolar nas laterais em telas largas e quadro claro da atividade), o mesmo do Qual é o Grupo.

**1º ano — trilhas 1–4 (calibrado em 14/12/2026, `FIRST_YEAR_TRACKS`):** sequências curtas de 1 em 1, números de 1 a 20, cartões grandes (`.seq-short`) e enunciado próprio por trilha. Trilha 1: 3 números, 1 lacuna sempre no fim, crescente. Trilha 2: 3 números, 1 lacuna em qualquer posição, crescente. Trilha 3: 4 números, 1 ou 2 lacunas em qualquer posição (nunca vizinhas), crescente. Trilha 4: igual à 3, mas cada desafio sobe ou desce (50%). O mesmo desafio nunca se repete em seguida.

**Trilhas 5–12 (ainda sem calibragem por ano):** uma sequência de 10 termos é exibida com 2 a 4 lacunas (conforme a trilha) para o jogador preencher. Usa progressão aritmética simples ou com passos em ciclo (alternando entre 2 ou 3 valores de incremento diferentes), podendo ser ascendente ou descendente nas trilhas mais avançadas.

### Mecânicas

#### Geração de Passos em Ciclo

O "passo" da progressão pode ser um único valor fixo (PA simples) ou um ciclo de 2-3 valores que se repete ao longo da sequência, dependendo do bloco de dificuldade.

```js
const STEP_COUNT_BY_BLOCK = [1, 1, 2, 3];

function generateSequence() {
    const block = blockForTrack(currentTrack);
    const maxCycleLen = STEP_COUNT_BY_BLOCK[block];
    const cycleLen = 1 + Math.floor(Math.random() * maxCycleLen);
    const isDescending = canDescend && Math.random() < 0.5;

    const stepMagnitudes = [];
    for (let i = 0; i < cycleLen; i++) {
        stepMagnitudes.push(magRange.min + Math.floor(Math.random() * (magRange.max - magRange.min + 1)));
    }
    const steps = stepMagnitudes.map(m => isDescending ? -m : m);

    const terms = [startValue];
    for (let i = 0; i < SEQUENCE_LENGTH - 1; i++) {
        terms.push(terms[terms.length - 1] + steps[i % cycleLen]);
    }
    return terms;
}
```

#### Valor Inicial Calculado para Nunca Ficar Negativo

Em sequências descendentes, o valor inicial é calculado a partir da maior "queda" acumulada possível ao longo da sequência, garantindo que nenhum termo intermediário fique abaixo de zero.

```js
let cumulative = 0, minCumulative = 0;
for (let i = 0; i < SEQUENCE_LENGTH - 1; i++) {
    cumulative += steps[i % cycleLen];
    if (cumulative < minCumulative) minCumulative = cumulative;
}
startValue = Math.abs(minCumulative) + 1 + Math.floor(Math.random() * 10);
```

#### Lacunas Nunca Adjacentes

Para sempre sobrar um número visível ao lado de qualquer lacuna como ponto de apoio para o cálculo, o sorteio de posições de lacuna é repetido até não haver duas posições vizinhas.

```js
function hasAdjacentPositions(sortedPositions) {
    for (let i = 1; i < sortedPositions.length; i++) {
        if (sortedPositions[i] - sortedPositions[i - 1] === 1) return true;
    }
    return false;
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (linha de 10 células, com `<input>` nas posições de lacuna) → modal de resultado → `screen-tracks`.

---

## 39. Contando as Patas

> Atualização 14/12/2026: `verifyChallenge` trava a resposta após o acerto; avanço cancelado ao sair.

**Pasta:** `Contando as Patas/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Multiplicação (Contagem de Grupos)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `contando-as-patas`)

### Descrição

> Atualização 14/12/2026 (regra nova): cada desafio tem **no máximo 2 cartões, sempre do mesmo animal**, e a pergunta é **sempre sobre patas**. Cartão de 1 animal: "Quantas patas tem esse animal?"; cartão de grupo: "Quantas patas tem o grupo todo?". A pergunta "Quantos animais tem no grupo?" foi removida (cartão comentado em `index.html`; gerador antigo mantido como `generateChallengeAntigo`).

Cada desafio mostra um quadro com o enunciado no topo e 1 ou 2 cartões (figura, pergunta, resposta), centralizados e grandes (até 560 px cada). Modos (`mode`): `single` (só o animal), `group` (só o grupo do mesmo animal), `both` (animal + grupo do mesmo animal, formato típico). Só conta como acerto quando todas as respostas visíveis estão corretas; cartão oculto não entra. Enter passa para a próxima resposta visível e, na última, verifica. Fundo de savana africana. No celular, os cartões ficam empilhados (figura à esquerda, pergunta e resposta à direita).

### Calibragem por trilha (`TRACK_RULES` em `main.js`)

| Trilhas | Ano | Patas | Grupo | Modos sorteados |
| --- | --- | --- | --- | --- |
| 1 | 1º | 2, 4 | 2–3 | single, group |
| 2 | 1º | 2, 4 | 2–3 | single, group, both |
| 3 | 1º | 2, 4 | 2–4 | group, both (2/3 both) |
| 4 | 1º | 2, 4 | 2–5 | both |
| 5 | 2º | 2, 4 | 2–6 | both |
| 6 | 2º | 2, 4 | 3–6 | both |
| 7 | 2º | 2, 4, 6 | 2–6 | both |
| 8 | 2º | 2, 4, 6 | 3–8 | both |
| 9 | 3º | 2, 4, 6 | 3–8 | both |
| 10 | 3º | 2, 4, 6 | 4–9 | both |
| 11 | 3º | 2, 4, 6 | 4–10 | both |
| 12 | 3º | 2, 4, 6 | 5–10 | both |

### Mecânicas

#### Banco de Animais por Número de Patas

Ilustrações PNG da nova identidade (`assets/image/Assets/HY-*.png`, pintadas por `utils/visual-assets.js` via `data-hy-file`), só as que mostram todas as patas: 2 patas — galinha, pato, pinguim; 4 — cavalo, zebra, ovelha; 6 — mosquito (formiga, joaninha, abelha e libélula mostram só parte das patas e ficam de fora). O tamanho de cada animal do grupo é calculado em `fitGroup()` para o grupo inteiro caber na figura.

#### Verificação

```js
function verifyChallenge() {
    const singleCorrect = !c.showSingle || singleGuess === c.legCount;
    const groupCorrect  = !c.showGroup  || groupGuess === c.groupTotal; // legCount * groupSize
    // so avanca se singleCorrect && groupCorrect
}
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (1 ou 2 cartões centralizados: animal individual e/ou grupo do mesmo animal, cada um com campo de resposta) → modal de resultado → `screen-tracks`.

---

## 40. Qual é o Grupo?

> Atualização 14/12/2026: `verifyDiagram` trava a resposta após o acerto; avanço cancelado ao sair.

> **Atualização 14/12/2026 (sem interseção):** os grupos NÃO se sobrepõem. Os bambolês são círculos separados (2 lado a lado; 3 em triângulo, sem área comum) e os objetos sem grupo ficam fora de todos. `THEMES` agora tem `groups` (rótulo em MAIÚSCULAS, simples, sem "pra") com objetos exclusivos de cada grupo e `decoys` (iscas); cada desafio sorteia 2 ou 3 grupos do tema, então nenhum objeto pertence a dois grupos (conferido em 3600 sorteios). Calibragem em `TRACK_PARAMS` [grupos, objetos por grupo, iscas]: 1º ano (trilhas 1–4) 2 grupos, 2/3/3/3 por grupo e 0/0/1/2 iscas; 2º ano (5–8) 2 grupos, 3/4/4/4 por grupo e 2/2/3/3 iscas; 3º ano (9–12) 3 grupos, 2/3/3/3 por grupo e 1/1/2/3 iscas. Vagas pelo `buildSlots` automático (4 por círculo, até 8 fora). O banco antigo (`THEMES_LEGACY`), o layout sobreposto (`getCircleLayoutLegacy`) e `generateChallengeLegacy` ficam no arquivo sem uso; as cores de mistura permanecem no código mas não aparecem. A descrição abaixo sobre interseções, mistura de cores e `SLOT_LAYOUT` descreve o comportamento anterior.

**Pasta:** `Qual e o Grupo/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Classificação e Diagramas de Venn
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `qual-e-o-grupo`)

### Descrição

Evolução de "Organiza Tudo" para múltiplas características simultâneas: um diagrama de Venn de 2 ou 3 círculos (conforme a trilha) é desenhado como bambolês sobre um tapete claro: só o contorno, em traço grosso nas cores primárias vibrantes (vermelho, amarelo, azul). O trecho do traço que passa por dentro de outro bambolê ganha a cor da mistura (vermelho + amarelo = laranja, vermelho + azul = roxo, amarelo + azul = verde; dentro dos outros dois = marrom), feito com `clipPath` em `renderVennSvg()`. Fundo: piso de sala de aula em lajotas, com carteiras e material escolar vistos de cima nas laterais (`.classroom-desks`, só em telas ≥1180 px; duas carteiras inteiras por lado, terminando na altura do botão VERIFICAR). No desktop/laptop (≥900×560), a atividade fica num quadro (`.activity-board`): enunciado e legenda no topo, diagrama à esquerda e opções em 2 colunas à direita; em telas menores o fluxo continua em coluna (diagrama, bandeja de opções, botão). Os cards só podem ser soltos em vagas fixas (tracejadas): `buildSymmetricSlots()` monta um arranjo simétrico fixo (`SLOT_LAYOUT`): região de um bambolê só — 4 vagas em arco no meio da faixa; com 2 bambolês, o cruzamento tem 4 vagas em losango e há 8 vagas fora (arco espelhado de cada lado); com 3 bambolês, 2 vagas lado a lado em cada cruzamento de dois, 3 em triângulo no centro e 6 fora (2 em cada reentrância). Se o arranjo não couber (ex.: layout dos bambolês alterado), `buildSlots()` calcula as vagas automaticamente. Ao soltar, o card encaixa na vaga livre mais próxima (`nearestFreeSlot`, que fica destacada em laranja durante o arraste); longe de qualquer vaga, volta para as opções. O sorteio dos itens respeita a capacidade de cada região. Com 3 bambolês, o layout usa raio 150 e distância 135 entre centros, para caberem 2 vagas em cada cruzamento de dois. O jogador arrasta itens de uma bandeja para a região correta do diagrama, entre 7 temas possíveis (animais, frutas/vegetais, transportes, esportes, clima, material escolar, espaço), cada um com objetos-isca que não pertencem a nenhum círculo.

### Mecânicas

#### Layout Geométrico dos Círculos (2 ou 3)

```js
function getCircleLayout(circleCount) {
    const cx = 210, cy = 190;
    if (circleCount === 2) {
        const r = 125, d = 105;
        return [
            { cx: cx - d / 2, cy: cy, r },
            { cx: cx + d / 2, cy: cy, r }
        ];
    }
    const r = 110, d = 110;
    const h = d * Math.sqrt(3) / 2;
    return [
        { cx: cx - d / 2, cy: cy - h / 3, r },
        { cx: cx + d / 2, cy: cy - h / 3, r },
        { cx: cx, cy: cy + 2 * h / 3, r }
    ];
}
```

#### Determinação de Região por Distância Euclidiana

Cada item carrega um vetor de tags booleanas (pertence/não pertence a cada círculo do tema). A região onde o item foi solto é calculada verificando em quais círculos o ponto cai dentro do raio, e comparada com o vetor esperado.

```js
function computeRegion(pt, circles) {
    return circles.map(c => Math.hypot(pt.x - c.cx, pt.y - c.cy) <= c.r);
}

function verifyDiagram() {
    items.forEach(item => {
        let itemCorrect;
        if (item.location !== 'placed') {
            itemCorrect = false;
        } else {
            const region = computeRegion({ x: item.x, y: item.y }, currentCircles);
            const expected = item.tags.slice(0, currentCircles.length);
            itemCorrect = region.every((v, i) => v === expected[i]);
        }
        item.feedback = itemCorrect ? 'correct' : 'wrong';
    });
}
```

#### 7 Temas com Itens e Isca Pré-Anotados

Cada tema define rótulos por círculo e uma lista de itens com um vetor `tags` de booleanos correspondente; itens com todas as tags `false` funcionam como isca (não pertencem a nenhum grupo).

```js
const THEMES = [
    {
        labels: ['Voa', 'Tem 4 patas', 'Vive na água'],
        items: [
            { icon: '🦆', tags: [true, false, true] },
            { icon: '🐧', tags: [false, false, true] },
            // ...
            { icon: '🐌', tags: [false, false, false] } // isca
        ]
    },
    // + Frutas/Vegetais, Transportes, Esportes, Clima, Material Escolar, Espaço
];

const CIRCLE_COUNT_BY_BLOCK = [2, 2, 3, 3];
const ITEM_COUNT_BY_BLOCK = [6, 8, 9, 11];
```

### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (legenda de cores + diagrama SVG + bandeja de itens arrastáveis) → modal de resultado → `screen-tracks`.

---

## Apêndice — Utilitários Compartilhados

### `utils/shuffle.js`

Exposto como `HY.shuffle(array)`. Usado em Aprendendo a Digitar, Maiúsculo vs Minúsculo, Syllables e em todos os 15 jogos das seções 26-40.

### `utils/stars.js`, `utils/progress.js`, `utils/elapsed.js`

Trio usado por todos os jogos das seções 26-40 (padrão de 12 trilhas × 5 desafios): `HY.stars.init/renderGrid/trackComplete` para seleção de trilha e persistência de estrelas em `sessionStorage`; `HY.progress` e `HY.elapsed` envolvem `HY.score` automaticamente, sem código extra por jogo. Ver seção "Utilitários compartilhados (utils/)" do `CLAUDE.md` do projeto para a documentação completa da API.

### `utils/rand.js`

Exposto como `HY.rand.pick(pool, n, filterFn?)` e `HY.rand.pickByTrack(pool, n, criterios, trackIdx)`. Sorteia itens de um pool fixo, com filtro pedagógico opcional por trilha. Usado em Mapa da Ilha do Tesouro, Mercado Matemágico, Balança da Descoberta e Qual é o Grupo?.

### `utils/animations.js`

Exposto como `HY.shake(element)`. Aplica a classe `.shake-anim` e a remove após timeout.

### `utils/screen.js` e `utils/timer.js`

Utilitários de controle de tela e timer compartilhados entre jogos Vanilla JS.

### `styles/game-viewport.css`

CSS global. Define:
- Tokens de cor (`--hy-purple`, `--hy-orange`, `--hy-green`, `--hy-red`, etc.)
- Fontes (Luckiest Guy, Nunito)
- Classes de animação (`.shake-anim`, `.pop-anim`, `.float-anim`, `.line-anim`, `.gear-anim`, `.correct-anim`)
- Classes de estado (`.state-correct`, `.state-wrong`, `.state-neutral`)
- Componentes utilitários (`.btn-back`, `.btn-3d`, `.draggable`, `.dropzone`)

---

## Apêndice — Família de Jogos com 4 Mecânicas

Os seguintes jogos compartilham os quatro componentes de apresentação React em `utils/challenges/`. A origem dos dados e os fallbacks diferem entre jogos:

| Jogo | Conteúdo | Tema Visual |
|---|---|---|
| Caçadores de Coletivos | Substantivos Coletivos | Safári/Aventura |
| Detetives da Ortografia | Ortografia (X/CH, S/SS, G/J) | Detetive Noir |
| Escola de Magia VSA | Classes Gramaticais | Escola de Magia |
| Fábrica de Rimas | Rimas | Industrial/Fábrica |
| Galáxia dos Opostos | Antônimos | Espacial |
| Sinônimos | Sinônimos | Selva |

**Arquitetura comum:**
- Capa → seleção de trilha → partida → conclusão; nomes dos estados variam por jogo.
- `checkAnswer(value)` valida match/intruder/sentence
- `handleConnectRight(rightWord)` valida connect
- `handleWin()` avança fase ou encerra
- `resetTurn()` limpa todos os estados de interação
- Drag & Drop com `handleDragStart`, `handleDragOver`, `handleDrop`
- SVG de linhas animadas no connect com posições em `['16.66%', '50%', '83.33%']`

Os componentes compartilhados já são consumidos pelos seis jogos desta família. Ortografia e VSA usam bancos específicos; Coletivos, Rimas, Opostos e Sinônimos usam o gerador sobre `HYWords`. Opostos troca intruso por match. Não presumir que todos os quatro tipos sejam exibidos em toda trilha.
