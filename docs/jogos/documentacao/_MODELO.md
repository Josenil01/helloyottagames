# Modelo da documentação por jogo (para os agentes de documentação)

Objetivo: uma documentação **completa e fiel ao código** de cada jogo, que serve de fonte de verdade para os agentes que vão modificar o jogo e de base para padronizar a stack e componentizar o projeto.

## Como trabalhar
1. **Busca:** antes de qualquer Grep/Glob, consulte o graphify. Leia `graphify-out/GRAPH_REPORT.md` e use `graphify explain "<arquivo ou função>"` na raiz do repositório.
2. Leia a ficha atual `docs/jogos/NN-*.md` (documentação existente) e depois **todos** os arquivos carregados pelo jogo: HTML de entrada, JS e CSS da pasta, e os `utils/` que ele usa (só o necessário para entender a integração).
3. Descreva o que o **código faz hoje**. Quando a documentação existente divergir do código, vale o código; registre a divergência na seção própria.
4. Cite as referências como `arquivo:linha`.
5. **Não edite nenhum arquivo** além de `docs/jogos/documentacao/NN-slug.md` (mesmo nome da ficha). Nunca rode git. Não abra servidor nem navegador: a análise é só por leitura.

## Estrutura obrigatória do arquivo

```
# <Nome público do jogo>

## Identificação
Pasta, arquivo de entrada, stack (React+Babel ou Vanilla; grupo de risco?), arquivos e linhas, scripts carregados em ordem, categoria (Português/Matemática/Lógica), chave de HY.stars.

## Fluxo de telas
Capa → seleção de trilha → gameplay → resultado. Diga como cada transição acontece (funções/estados) e para onde leva cada botão de voltar.

## Regras e progressão por trilha
Tabela das 12 trilhas: o que muda em cada uma (conteúdo, quantidades, faixas numéricas, número de opções, tempo). Diga quais trilhas já foram calibradas por ano (1–4 = 1º ano, 5–8 = 2º, 9–12 = 3º) e quais não.

## Mecânica do desafio
Como um desafio é gerado (sorteio, pool, critérios), como a criança responde (clique, arrastar, digitar, teclado), como é verificado, o feedback de acerto e de erro, e o que impede repetição.

## Conteúdo e dados
De onde vêm palavras, números e itens (arrays locais, utils/words.js etc.), com tamanhos e exemplos.

## Integração com os utilitários HY
score (reset/startChallenge/correct/wrong), elapsed, progress, stars, transition, .hy-back-btn, .hy-back-link, .hy-instruction, visual-assets (data-hy-file/data-hy-object). Aponte o que falta ou foge do padrão do CLAUDE.md.

## Visual
Tema e fundo, paleta, fontes, imagens usadas (PNG HY-*, emojis, SVG inline), animações.

## Stack observada
Bibliotecas e versões, padrão de estado (variáveis globais, useState etc.), uso de CSS inline, Tailwind, `<style>` ou arquivo .css, e manipulação do DOM. Liste o que difere dos outros jogos.

## Componentes candidatos a reutilização
Trechos que outros jogos também têm ou poderiam usar (ex.: grade de trilhas, modal de resultado, teclado numérico, cartões arrastáveis, tema de fundo). Para cada um: onde está, o que faz e uma sugestão de interface.

## Divergências com a documentação existente
O que `jogos-mecanicas.md`/`jogos-pedagogia.md` dizem e o código não confirma (ou o contrário).

## Riscos e dívidas técnicas
Bugs aparentes, código morto ou legado carregado/não carregado, acessibilidade, responsividade, pontos frágeis.
```

## Ao terminar
Responda ao coordenador em até 10 linhas por jogo: o arquivo criado, as 3 principais divergências e os 3 principais candidatos a componente.
