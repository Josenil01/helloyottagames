# Trabalho com múltiplos agentes

Atualizado em 14/12/2026.

A sessão principal do Claude Code funciona como coordenadora: recebe os pedidos do usuário, classifica cada um, chama o agente certo com a ficha do jogo e revisa o resultado antes de devolver.

## Fonte de verdade por jogo

`docs/jogos/NN-slug.md` traz uma ficha por jogo (40 fichas). Cada ficha junta a mecânica (`jogos-mecanicas.md`), a pedagogia (`jogos-pedagogia.md`), a telemetria (`telemetria.md`) e as pendências (`proximos_passos.md`) do jogo, além de pasta, stack, scripts carregados e arte usada.

As fichas são geradas: depois de mudar a documentação ou os arquivos de um jogo, rode `node scripts/build-game-briefs.cjs`. Não edite as fichas à mão.

## Agentes e modelos

| Agente (`.claude/agents/`) | Modelo · esforço | Quando usar |
| --- | --- | --- |
| `hy-ajuste` | Haiku · low | Trocar imagem, texto, cor, tamanho ou parâmetro já existente num jogo **Vanilla**, sem mudar regras. |
| `hy-jogabilidade` | Sonnet · medium | Regras, progressão, calibragem por ano, layout e tematização. Também **qualquer** mudança nos 12 jogos React+Babel (grupo de risco), mesmo simples. |
| `hy-arte` | Sonnet · low | Escrever pedidos e prompts de assets para a LLM externa, normalizar e conferir PNGs recebidos. **Não gera imagens.** |
| documentação (general-purpose) | Sonnet · medium | Documentar jogos a partir do código, em lotes paralelos, seguindo `docs/jogos/documentacao/_MODELO.md`. |
| refatoração ampla / componentização | Opus · high | Mudanças que atravessam vários jogos, desenho de componentes compartilhados e da stack. |

A sessão coordenadora responde pelo que é compartilhado entre jogos: `utils/`, `styles/`, `assets/` (manifestos), `index.html` da raiz, `api/`, `CLAUDE.md`, as fichas e o git (só quando o usuário pede).

A regra de modelo por tipo de tarefa vale também para a coordenadora. A execução em arquivo compartilhado é delegada a um subagente com o modelo do tipo de tarefa (Agent tool com `model`): Haiku para troca simples de imagem ou parâmetro, Sonnet para mudança de comportamento ou regra, Opus para trabalho pesado. A coordenadora mantém consigo apenas o que exige a visão do projeto todo: classificar e dividir pedidos, revisar diffs, testar, git e a conversa com o usuário. O modelo da própria sessão coordenadora é escolhido pelo usuário (`/model`).

## Regras da chefia (14/12/2026)

1. **Nenhum agente gera imagem**, nem o Opus. As imagens são criadas fora, pela LLM responsável pelos assets, a partir de `assets/pedidos-de-assets.md`.
2. **Graphify antes de buscar:** consultar `graphify-out/GRAPH_REPORT.md` e `graphify explain/path` antes de qualquer Grep/Glob.
3. **Atualizar o graphify após mudança substancial:** `graphify update .` na raiz (código, sem LLM). Mudança grande em docs: `/graphify . --update`.
4. **Documentação por jogo:** `docs/jogos/documentacao/NN-slug.md`, escrita a partir do código; as fichas `docs/jogos/NN-slug.md` são geradas.
5. **Paralelizar** tudo o que for independente (jogos diferentes, lotes de documentação).
6. **Modelo e esforço por tarefa**, conforme a tabela acima.
7. **Componentizar** o que se repete entre jogos (ver a proposta de stack).
8. **Criar skills** quando um procedimento se repetir e valer a pena reaproveitar.

### Estado de exceção à regra 1 (aberto em 14/12/2026 pelo usuário) — **EM VIGOR**

> **Correção (14/12/2026):** registrei por engano o encerramento da exceção ao fim da Balança da Descoberta. O usuário esclareceu que a exceção vale para **todas as alterações estéticas e visuais dos jogos do Hello Yotta Games** e só termina quando a tematização de **todos** os jogos estiver concluída. Peças já criadas: `HY-Cenario-Mercado-Fundo`, `HY-Cenario-Mercado-Bancada`, `HY-Cenario-Mercado-Balcao-Tile` (Balança da Descoberta).
>
> Os itens abaixo continuam valendo, com o escopo ampliado para todos os jogos.

- **O que libera:** o agente `hy-arte`, rodando no modelo Opus, pode criar imagens (ilustração vetorial SVG ou PNG gerado por código, no estilo da skill `hy-asset-style`).
- **Para quê:** criar **referências** para as imagens definitivas geradas depois pela LLM de assets.
- **Escopo:** alterações estéticas e visuais (cenários, fundos, personagens, objetos de jogo) de **todos os jogos** do Hello Yotta Games. Começou pela Balança da Descoberta (mercado).
- **Onde salvar:** `assets/image/Assets/`. Registrar cada peça criada em `assets/pedidos-de-assets.md` como referência para a versão definitiva.
- **Fim:** quando a tematização de **todos os jogos** for concluída e aprovada pelo usuário. A coordenadora então registra aqui "Estado de exceção encerrado em DD/MM/AAAA", e a regra 1 volta a valer integralmente. Qualquer outra exceção precisa ser aberta de novo pelo usuário.

## Fluxo de um pedido

1. **Classificar:** decidir o jogo, o tipo (ajuste, jogabilidade ou arte) e se toca em arquivo compartilhado.
2. **Despachar:** chamar o agente com o pedido do usuário (texto e imagem descritos), o caminho da ficha e os critérios de aceite. Pedidos de jogos diferentes podem rodar em paralelo. Dois pedidos para o mesmo jogo vão para o mesmo agente, em sequência (via SendMessage, que mantém o contexto).
3. **Revisar:** ler o diff, rodar a verificação (sintaxe, amostragem de regras sorteadas, captura no Chrome headless) e corrigir o que estiver fora do pedido.
4. **Documentar:** regenerar as fichas (`node scripts/build-game-briefs.cjs`).
5. **Devolver ao usuário:** resumo e pedido de QA no Live Server. Commit e push só quando o usuário pedir.

## Checklist de layout: caixa de 95% (regra do usuário, 15/12/2026)

Toda mudança em qualquer jogo deve respeitar a caixa de 95%: todo o conteúdo da página, exceto o background, fica num retângulo centrado de 95% da largura e 95% da altura do viewport (os outros 5% são bordas livres: 2,5% de cada lado). Vale para capa, seleção de trilha/fase, gameplay e resultado, em desktop (ex.: 1920×870, 1366×768) e celular (390×844), com zoom 100%. Nenhum elemento de jogo pode ficar fora da tela nem na margem.

- `utils/elapsed.js` (`_boxFit`) encolhe sozinho as telas que não cabem; o agente não deve depender disso para esconder layout quebrado: evite alturas/larguras fixas grandes e `position: fixed/absolute` no conteúdo.
- Cenários e fundos decorativos podem ocupar a tela toda (marcar com `aria-hidden="true"` ou classe `bg`/`scene`/`decor`); conteúdo jogável não.
- A regra vale também dentro dos painéis: elementos interativos (cartões, peças, botões) cabem no painel sólido onde estão e a página não tem barra de rolagem.
- Antes de entregar, rodar o `hy-teste-headless` nos tamanhos 1920×870, 1366×768 e 390×844 e conferir capa, trilhas e 1º desafio.

## Cuidados

- **Sem conflito de arquivos:** só um agente por jogo por vez. Arquivos compartilhados ficam com a coordenadora.
- **Arte em duas etapas:** o `hy-arte` cria o PNG; a troca no jogo é um pedido separado para `hy-ajuste` ou `hy-jogabilidade`.
- **Agentes não fazem QA final:** a confirmação de que funcionou é sempre do usuário, no Live Server.
