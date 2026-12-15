# Ficha do jogo — Laboratório das Poções

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Laboratorio das Pocoes/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `color-sort.css`, `color-sort.js`, `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `color-sort.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Pocao.png`; objetos da capa/trilhas: potion → HY-Pocao.png; food-pot → HY-Panela.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/13-laboratorio-das-pocoes.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:275, jogos-pedagogia.md:308, telemetria.md:428

## Mecânica e implementação

**Pasta:** `Laboratorio das Pocoes/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Lógica — separação de cores e planejamento
**Estrutura ativa:** 12 trilhas × 5 quebra-cabeças

#### Mecânica e comportamento atuais

O HTML carrega `color-sort.js`; `main.js` mantém a aritmética anterior sem ser carregado. Cada frasco comporta quatro unidades. O jogador escolhe origem e destino por clique/toque; transfere o bloco contíguo do topo para frasco vazio ou com a mesma cor no topo, respeitando o espaço. Conclui quando todos estão vazios ou completos com uma única cor. Há contagem de movimentos, desfazer e reiniciar. Cores crescem de duas a seis a cada duas trilhas; o embaralhamento usa `12 + trilha*5 + desafio*3` passos (índices zero). Cores têm símbolos para identificação adicional. Movimento inválido toca feedback, mas não chama `HY.score.wrong()`; pontuação é concedida ao resolver o quebra-cabeça. Estrelas usam `laboratorio-pocoes`; o armazenamento antigo de aritmética não é usado pelo fluxo ativo.

**Tematização (15/12/2026):** laboratório de ciências. No gameplay (`html.hy-playing`) o `.scenery` usa `HY-Cenario-Laboratorio-Fundo.png` (center/cover, gradiente claro de fallback); capa e seleção mantêm o fundo escuro anterior. Enunciado numa pílula branca com texto roxo (`.sort-pill`); atividade numa bancada sólida (`.lab-bench`: tampo branco com azulejos em CSS, borda azul-petróleo `#2f6f8f`) com os frascos como tubos de ensaio de vidro (aro `.tube-rim`, brilho, base arredondada) apoiados numa barra de madeira (`.tube-rest`, criados em `renderBoard`). Cores, símbolos e regras das poções inalterados. Gameplay sem rolagem (`body` com `overflow:hidden`, container `100dvh`; altura do tubo em `clamp` com `vh`).

**Fontes locais:** `color-sort.js`, `color-sort.css`, `index.html`.

---

## Pedagogia

**Entrada sugerida:** anos iniciais, conforme a quantidade de cores e a autonomia para planejar movimentos.

**Benefícios e avaliação:** classificação por cor, antecipação de consequências, planejamento e revisão de estratégias sob restrições. A versão ativa é um quebra-cabeça de separar cores em frascos.

**Progressão efetiva:** 12 trilhas de cinco quebra-cabeças. Duas a seis cores, aumentando a cada duas trilhas; cada frasco comporta quatro unidades e há dois frascos vazios no gerador. O número de passos de embaralhamento cresce, sem constituir medida validada da dificuldade mínima de solução. Transfere-se o bloco contíguo do topo para cor igual ou frasco vazio com espaço.

**Indicadores individuais propostos:**

- **[E] Movimentos válidos, tentativas inválidas, desfazimentos e reinícios**, unidade: tentativa de transferência, mantendo os tipos separados.
- **[M] Antecipação do próximo movimento e justificativa** da necessidade de manter espaço livre.
- **[E] Conclusão por configuração efetiva e apoio utilizado**, registrando o tabuleiro inicial para comparações.

**Limites:** movimento inválido não chama `HY.score.wrong()`; estrelas não medem diretamente eficiência ou tentativas inválidas. Desfazer e reiniciar são apoios à exploração. Cores possuem símbolos adicionais. Não interpretar a temática como ensino de química, volume ou cálculo aritmético.

**Base local:** `Laboratorio das Pocoes/index.html`, `color-sort.js`, `color-sort.css`. O antigo `main.js` aritmético não é carregado.

---

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual o tabuleiro inicial? Registrar a sequência de cores de cada frasco, com convenção explícita de fundo para topo.
- Qual a capacidade dos frascos, quantidade de cores e quantidade de frascos vazios?
- Quais parâmetros de geração foram utilizados e quais condições definem uma solução válida?
- Quais símbolos identificam as cores além da apresentação visual?

**Dados da tentativa**

- Quais frascos foram escolhidos como origem e destino? Qual cor e quantidade seriam transferidas?
- Qual o estado antes e depois da transferência e o número de movimentos acumulado?
- A transferência foi válida? Se não, qual a causa: origem vazia, destino cheio, mesma origem/destino ou cor incompatível?
- Houve cancelamento de seleção, desfazer ou reiniciar? Qual movimento/estado foi restaurado?
- O tabuleiro foi resolvido? Quantos movimentos, tentativas inválidas, desfazimentos e reinícios ocorreram?

**Unidade e limite:** a tentativa é a transferência origem→destino; selecionar um frasco sozinho não é resposta. Resolver um tabuleiro conclui um desafio. Movimento inválido atualmente não chama `HY.score.wrong()`; contar esses eventos exige instrumentação própria.

**Base local:** `Laboratorio das Pocoes/color-sort.js`; a versão aritmética em `main.js` está inativa.

---
