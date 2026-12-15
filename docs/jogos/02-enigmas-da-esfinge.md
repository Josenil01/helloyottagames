# Ficha do jogo — Enigmas da Esfinge

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Canhões de ouro/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`, `riddles.js`, `sphinx.css`, `sphinx.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `riddles.js` → `../vendor/babel@7.26.10.min.js` → `sphinx.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Esfinge.png`; objetos da capa/trilhas: sphinx → HY-Esfinge.png; dungeon-column → HY-Coluna.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/02-enigmas-da-esfinge.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:90, jogos-pedagogia.md:103, telemetria.md:102

## Mecânica e implementação

**Pasta:** `Canhões de ouro/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Português e lógica — interpretação de pistas
**Estrutura ativa:** 12 trilhas × 5 enigmas fixos

#### Mecânica e comportamento atuais

O HTML carrega `riddles.js` e `sphinx.js` antes de `main.js`; o final de `main.js` monta `<window.SphinxApp />`. Cada enigma contém enunciado, resposta, dois distratores e explicação. As três alternativas são embaralhadas. Acerto deixa a esfinge feliz e libera avanço manual; erro desabilita a alternativa e anima a sucção do explorador por 1,7 s, permitindo nova tentativa. O código matemático antigo permanece preservado, mas seu componente `App` não é montado. **Visual (15/12/2026):** fundo `HY-Cenario-Egito-Fundo.png` na capa, trilhas e gameplay; painel de papiro sólido (#f3dfb0) com borda em faixa azul/dourada em CSS. Expressões da esfinge por estado: padrão e capa = `HY-Esfinge-Brava.png`; erro = `HY-Esfinge-Brava-Boca-Aberta.png` durante a sucção (`.sphinx-mouth-anchor` em x=36%, y≈45,7%); acerto = `HY-Esfinge.png` (sorrindo); as 3 são pré-carregadas e voltam à brava no próximo enigma. O indicador "Trilha N · Enigma X/5" passou para o kicker do painel. Fluxo: capa → mapa → enigmas → conclusão. Estrelas usam a chave `enigmas-esfinge` inicializada em `main.js`.

**Fontes locais:** `Canhões de ouro/riddles.js`, `sphinx.js`, `main.js`, `sphinx.css`.

---

## Pedagogia

**Entrada sugerida:** anos iniciais, com mediação de leitura conforme a autonomia da criança; a idade de entrada depende do enigma.

**Benefícios e avaliação:** interpretar pistas, relacionar características a objetos e fenômenos e justificar uma hipótese. Trabalha vocabulário e inferência em enunciados curtos, com três alternativas.

**Progressão efetiva:** 12 conjuntos temáticos fixos de cinco enigmas. Alternativas são embaralhadas; a mudança de tema não comprova aumento uniforme de dificuldade. Acerto apresenta explicação; erro elimina a alternativa escolhida e permite nova tentativa após a animação.

**Indicadores individuais propostos:**

- **[E] A1 por enigma e tipo de pista**, unidade: resposta confirmada antes da explicação.
- **[E] Revisão após feedback**, separada do acerto independente, registrando alternativas já eliminadas.
- **[M] Explicação das pistas utilizadas** e resposta a um enigma novo sem alternativas.

**Limites:** leitura e repertório cultural influenciam a resposta. Pontuação após eliminação não demonstra inferência independente. A antiga validação aritmética de Canhões permanece em código legado, mas não é parte do jogo montado atualmente.

**Base local:** `Canhões de ouro/index.html`, `riddles.js`, `sphinx.js` e montagem de `SphinxApp` ao final de `main.js`.

---

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual é a trilha, seu tema e a posição do enigma na sequência?
- Qual enunciado foi apresentado? Registrar o texto completo e um identificador do item vinculado à versão do banco.
- Qual é a resposta correta e quais são as alternativas incorretas?
- Quantas alternativas foram apresentadas e em qual ordem foram exibidas após o embaralhamento?
- Qual explicação está associada à resposta correta?
- Quando o enigma foi apresentado e quando a interação ficou disponível?

**Dados da tentativa**

- Qual alternativa o jogador escolheu, considerando seu conteúdo e sua posição na tela?
- A resposta está correta? Em caso de erro, qual alternativa foi escolhida em lugar da resposta esperada?
- Qual é o número da tentativa e quanto tempo decorreu desde a liberação da interação até a escolha?
- Quais alternativas já estavam desabilitadas por erros anteriores e quais ainda estavam disponíveis?
- O jogador acertou na primeira tentativa ou após a eliminação de alternativas?
- Em caso de erro, quando a animação de sucção começou, quando terminou e quando a interação foi liberada novamente?
- Em caso de acerto, quando a explicação foi exibida e quando o jogador acionou o avanço para o próximo enigma ou a conclusão da trilha?
- Houve saída para o mapa, abandono ou reapresentação do enigma? Vincular a nova apresentação ao item original.

**Unidade e limite:** cada escolha aceita pelo jogo é uma tentativa; acertar um enigma conclui um desafio. Cliques em alternativas desabilitadas ou durante o bloqueio de interação não são novas respostas. Separar acerto na primeira tentativa de acerto após eliminação de alternativas. O tempo entre a exibição da explicação e o avanço indica permanência na tela, sem comprovar leitura ou compreensão.

**Observações:** o banco atual contém 12 trilhas de cinco enigmas. Cada enigma oferece uma resposta correta, duas alternativas incorretas e uma explicação. As alternativas são embaralhadas; a escolha incorreta é desabilitada, e a animação de erro bloqueia a interação por aproximadamente 1,7 segundo. O acerto mostra a esfinge feliz e exige avanço manual. Registrar separadamente esses intervalos de feedback e o tempo de interação. A espera de 10 segundos no início e de 3 segundos entre desafios continua sendo uma regra geral proposta neste documento, não um comportamento confirmado desta implementação.

**Base local:** `Canhões de ouro/riddles.js`, `Canhões de ouro/sphinx.js` e a montagem de `SphinxApp` em `Canhões de ouro/main.js`. A pasta e a URL antigas foram preservadas; os requisitos aritméticos legados foram substituídos pelos requisitos da experiência ativa.

---
