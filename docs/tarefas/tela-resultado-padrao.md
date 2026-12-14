# Tarefa: tela de resultado padrão e fim da tela de modo (14/12/2026)

Instruções comuns para os agentes que aplicam a mudança, jogo a jogo.

## O que fazer em cada jogo

1. **Tela de resultado (fim da trilha):** trocar o modal/tela de vitória do jogo pela tela padrão `HY.result` (`utils/result.js`; ver a seção dele no `CLAUDE.md`).
   - Carregar `<script src="../utils/result.js"></script>` logo depois de `../utils/stars.js` (React: antes do Babel; Vanilla: antes de `main.js`).
   - No ponto em que o jogo mostrava o modal de fim de trilha: manter `HY.stars.trackComplete(...)` e `HY.elapsed.stopTrail()` como estão e, no lugar de exibir o modal antigo, chamar
     `HY.result.show({ title: <'Jogo concluído!' se for a última trilha, senão omitir>, onContinue: <exatamente o que o botão do modal antigo fazia> })`.
   - Manter o modal antigo no HTML/JS como fallback (`if (HY.result) {...} else { modal antigo }`). **Nunca apague código.**
   - Na função de troca de tela, chamar `if (window.HY && HY.result) HY.result.hide();`.
   - Telas de **game over / derrota** (tempo, vidas) não mudam; só a de trilha concluída.
   - Exemplo pronto: `vowel/main.js` (`nextPhase` e `showScreen`).
2. **Palavras nunca divididas:** procure no jogo regras `break-all`, `overflow-wrap: anywhere`, `word-break: break-word` ou `hyphens: auto` (CSS, Tailwind `break-all`/`break-words`) e troque por quebra normal. Títulos/botões que não cabem: reduza com `clamp` ou `white-space: nowrap`.
3. **Tela "Como vamos jogar?" (Infantil × Escola):** se o jogo tiver essa tela acessível, a capa passa a levar direto à seleção de trilhas, com o modo Escola (`'fundamental'` ou equivalente), como em Aprendendo a Digitar (`monster_typer I`) e Vogais. A tela fica no HTML, sem acesso. Botões "voltar" que levavam à tela de modo passam a levar à capa. Relate o que o modo Infantil mudava (ex.: ajuda visual) para o coordenador avaliar.

## Regras

- Consulte `graphify-out/GRAPH_REPORT.md` antes de buscar; leia a ficha `docs/jogos/NN-*.md` e a doc `docs/jogos/documentacao/NN-*.md`.
- Só mexa nas pastas dos seus jogos. Não edite `utils/`, `styles/`, `index.html` raiz nem `docs/` compartilhados (o coordenador atualiza). Sem git. Sem gerar imagens.
- React+Babel: siga a seção de risco do `CLAUDE.md` (nunca altere `<script type="text/babel" src="main.js">`; o script novo entra antes do Babel; leia `main.js` inteiro antes de editar).

## Teste (obrigatório, skill hy-teste-headless)

Por jogo, com porta própria: fumaça sem erros + roteiro que leve a uma trilha até o fim (pode forçar o último desafio pelo estado do jogo) e confira:
- `HY.result.isOpen()` verdadeiro e o número de `#hy-result .hy-res-star.on` igual ao de `HY.stars.getLastEarned()`;
- "Continuar" em uma linha (`Range` sobre o texto do botão com 1 retângulo) em 1366×768 e em 390×844 (`t.viewport`);
- clicar em Continuar leva à mesma tela que o botão antigo levava;
- se havia tela de modo, a capa leva direto às trilhas.
Tire uma captura (`t.shot`) da tela de resultado de um jogo do lote no celular e confira com Read.

Relate por jogo: arquivos, o que mudou, se havia tela de modo e a saída do teste.
