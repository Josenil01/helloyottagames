# Qual é o Grupo?

## Identificação

- **Pasta:** `Qual e o Grupo/` — entrada `index.html` (362 linhas); lógica em `main.js` (786 linhas). Sem CSS externo: `<style>` em `index.html:8-283`.
- **Stack:** Vanilla JS (fora do grupo de risco React+Babel). Funções globais, `onclick` inline, SVG por `innerHTML`, arrasto por Pointer Events.
- **Categoria:** Lógica (classificação / diagrama de Venn com bambolês).
- **Chave de HY.stars:** `'qual-e-o-grupo'` (`main.js:1` e `main.js:162`; chamada duplicada).
- **Scripts em ordem** (`index.html:285-288`, `353-360`): `styles/game-viewport.css`, `styles/visual-assets.css`, `utils/visual-manifest.js` (defer), `utils/visual-assets.js` (defer), `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. `HY.rand.pick` é usado (`main.js:477`); `HY.shuffle` apenas indiretamente.
- **Inicialização:** `window.onload = init` (`main.js:786`).

## Fluxo de telas

`changeScreen(id)` (`main.js:174-181`) alterna `div.screen`, esconde `#hy-hud` fora da tela `game`, atualiza estrelas e redesenha a grade ao entrar em `tracks`.

1. **Capa** `#screen-cover` (`index.html:298`): emoji 🎯, COMEÇAR -> trilhas, total `⭐ n/36`; `.hy-back-link` -> `../index.html`.
2. **Seleção de trilha:** `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🎯', accentColor: '#48076a'})` (`main.js:183-189`); voltar `.hy-back-link` -> capa.
3. **Gameplay:** `startTrack` (`main.js:191-197`) -> `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`; voltar `.hy-back-btn` (`index.html:321`) -> trilhas.
4. **Resultado:** `finishTrack` (`main.js:772-779`) abre `#result-modal`; CONTINUAR -> `handleModalContinue` -> trilhas.

Entre desafios: `nextChallenge` -> `HY.transition.next(loadChallenge)` (`main.js:766-770`).

## Regras e progressão por trilha

5 desafios por trilha; bloco `blockForTrack = min(3, floor(idx/3))` (`main.js:202-204`); `CIRCLE_COUNT_BY_BLOCK = [2,2,3,3]` e `ITEM_COUNT_BY_BLOCK = [6,8,9,11]` (`main.js:151-152`). Os blocos são grupos de 3 trilhas, **não** coincidem com os anos de 4 trilhas.

| Trilha | Ano | Bloco | Bambolês | Objetos a classificar | Vagas totais no diagrama | Calibrada? |
| --- | --- | --- | --- | --- | --- | --- |
| 1-3 | 1º | 0 | 2 | 6 | 20 | Não |
| 4 | 1º | 1 | 2 | 8 | 20 | Não |
| 5-6 | 2º | 1 | 2 | 8 | 20 | Não |
| 7-8 | 2º | 2 | 3 | 9 | 27 | Não |
| 9 | 3º | 2 | 3 | 9 | 27 | Não |
| 10-12 | 3º | 3 | 3 | 11 | 27 | Não |

O número de vagas é derivado da leitura de `buildSymmetricSlots` (`main.js:366-399`): 2 bambolês = 4 (cruzamento) + 4+4 (só A / só B) + 8 (fora) = 20; 3 bambolês = 4 por bambolê isolado (12) + 2 por cruzamento de dois (6) + 3 no centro + 6 fora = 27. Nenhum parâmetro por trilha além do bloco; o tema é sorteado livremente (qualquer um dos 7). **Nenhuma trilha calibrada por ano.** Sem tempo, sem número de opções.

## Mecânica do desafio

- **Geração** (`generateChallenge`, `main.js:447-497`): escolhe um dos 7 `THEMES` aleatoriamente; pega as 2 ou 3 primeiras etiquetas (`labels.slice(0, circleCount)`); `getCircleLayout` define os bambolês (2: raio 125, centros a 105; 3: raio 150, centros a 135, triângulo, `main.js:209-227`). Sorteia itens do tema com `HY.rand.pick`, aceitando cada um só se a região correspondente (`regionKey` das tags truncadas) ainda tem vaga, até completar o número do bloco: nunca falta lugar para a resposta certa. Pode devolver menos itens que o previsto se o tema não tiver variedade suficiente por região (exemplo: tema "veículos" com 3 bambolês tem exatamente 11 elegíveis).
- **Vagas fixas:** `buildSymmetricSlots` (`main.js:366-399`, parâmetros em `SLOT_LAYOUT`, `main.js:327-330`) cria posições simétricas por região (losango de 4 no cruzamento de 2 bambolês; 2 lado a lado por cruzamento e 3 em triângulo no centro com 3 bambolês; vagas espelhadas "fora"). Valida que cada vaga respeita a folga do traço; se falhar, cai para `buildSlots` (cálculo automático por grade, `main.js:278-317`, com `SLOT_CAPS` e `SIDE_EXTRA`). O resultado é cacheado por quantidade de bambolês (`slotCache`, `main.js:456-471`). Tapete `rectAround(…, 12)` envolve bambolês e vagas.
- **Resposta:** o aluno arrasta cada ícone da bandeja `#item-tray` para uma vaga do diagrama, ou toca no ícone (seleciona) e toca no diagrama (`handleDiagramClick`, `main.js:604-616`), ou toca num card já colocado para devolvê-lo à bandeja (`onPointerDragEnd`, `main.js:721-725`). Só encaixa em vaga livre mais próxima dentro de `SLOT_SNAP = 46,2` unidades (`nearestFreeSlot`, `main.js:418-427`); soltar fora devolve à bandeja. Destaque `slot-hover` durante o arrasto (`highlightSlot`, `main.js:697-702`).
- **Verificação:** `verifyDiagram` (`main.js:618-652`): para cada item calcula a região em que a vaga está (`computeRegion` pela distância ao centro de cada bambolê) e compara com `tags.slice(0, circleCount)`; item na bandeja conta como errado. Marca cada card `state-correct` (brilho verde) ou `state-wrong` (brilho vermelho). Tudo certo -> `playWin`, `score.correct()`, 900 ms -> `finishTrack`/`nextChallenge`; senão -> `playLose`, `score.wrong()` e `shake-anim` em `#diagram-wrap`. O feedback some quando o item é movido (`item.feedback = null`).
- **Repetição:** nenhum controle de histórico: o tema e os itens são sorteados a cada desafio (podem repetir o mesmo tema consecutivamente).

## Conteúdo e dados

`THEMES` (`main.js:18-149`): 7 temas, cada um com 3 etiquetas e itens com `tags` booleanas (uma por etiqueta), ícones emoji:

| Tema | Etiquetas | Itens |
| --- | --- | --- |
| Animais | Voa / Tem 4 patas / Vive na água | 16 |
| Frutas e comidas | Doce / Vermelho / Redondo | 14 |
| Transportes | Anda na água / Tem asas / Tem rodas | 12 |
| Esportes | Usa bola / Jogado em equipe / Praticado na água | 14 |
| Clima | Frio / Molhado / Vem do céu | 13 |
| Escola | Usa pra escrever / Cabe na mochila / É elétrico | 14 |
| Espaço | Brilha / É redondo / Fica longe da Terra | 12 |

Com 2 bambolês só as duas primeiras etiquetas valem (a terceira é ignorada). Cores dos bambolês primárias `CIRCLE_COLORS = ['#ff1f1f', '#ffd000', '#0057ff']` com misturas nos cruzamentos do traço (`MIX_COLORS`, `main.js:10-12`). Exemplo: tema Animais, 2 bambolês: 🦆 (voa e vive na água) vai ao cruzamento; 🐟 só em "Vive na água"; 🐜 fora de tudo. Dívida de conteúdo: várias tags dependem de critério subjetivo (por exemplo "Redondo" para 🌙, 🪐 e ⚽, "Doce" para 🍓 e 🍊 e "Brilha" para 🔦 e 💡); recomenda-se revisão pedagógica.

## Integração com os utilitários HY

- `HY.score.reset()` em `startTrack`; `HY.score.startChallenge()` ao fim de `loadChallenge` (`main.js:504`); `correct()`/`wrong()` em `verifyDiagram`; `HY.playWin/playLose`.
- `HY.elapsed.stopTrail()` e `HY.stars.trackComplete()` em `finishTrack`; `HY.transition.next(loadChallenge)` (o 1º desafio carrega direto).
- `progress.js` automático via wrap de `HY.score`.
- `.hy-back-btn` na tela de jogo, `.hy-back-link` na capa e seleção; `.hy-instruction` em `#instruction` (`index.html:325`). A legenda dos bambolês `.legend-item` é conteúdo do desafio (não recebe `.hy-instruction`, conforme o CLAUDE.md).
- Visual-assets: sem `data-hy-file`/`data-hy-object`; os ícones são emojis (texto SVG e HTML) que `visual-assets.js` pode trocar por PNG conforme o manifesto da pasta; verificar no navegador se os `<text>` SVG dos cards são trocados.
- Área segura do `elapsed.js`: as carteiras `.classroom-desks` são `position: fixed` mas decorativas (`pointer-events: none`, fora da raiz do gameplay).
- Desvios: `#hy-hud` manipulado direto em `changeScreen`; `.game-back-btn` CSS sem uso; VERIFICAR não é desabilitado após acerto (duplo clique em 900 ms pode somar `correct()` duas vezes); timer de 900 ms não cancelado ao voltar.

## Visual

**Tema de sala de aula** (igual ao de Complete a Sequência): piso de lajotas em xadrez com rejunte (`#e8dfca` + gradientes, 72/144 px, `index.html:15-21`); carteiras com material escolar vistas de cima em SVG data-URI nas laterais (`.classroom-desks.left/.right`, `index.html:36-64`), visíveis só ≥ 1180 px; quadro da atividade `.activity-board` branco 55% com borda roxa suave. **Slots simétricos:** vagas tracejadas roxas (`.venn-slot`, `index.html:157-158`) em arranjo simétrico fixo (losango de 4 no cruzamento de 2 bambolês; triângulo central e pares simétricos com 3 bambolês), realçadas em laranja ao arrastar. Bambolês: aros de 11 unidades nas cores primárias, cor misturada nos trechos dentro de outro (clip-path), brilho branco e sombra suave (`main.js:517-563`). Tapete `#fffdf6`. Cards brancos 42x42 unidades com borda roxa. Layout responsivo: ≥ 900x560 o quadro tem diagrama à esquerda e bandeja em 2 colunas à direita (`index.html:211-271`, variável `--qg-item`); em telas menores o fluxo é em coluna (`.activity-board { display: contents }`). Fontes Luckiest Guy e Nunito; paleta roxa/laranja; sem PNG HY-*.

## Stack observada

Vanilla JS; estado global (`items`, `currentCircles`, `currentSlots`, `currentRect`, `selectedItemId`, `pointerDrag`, `slotCache`); SVG com `clipPath`, `innerHTML`, conversão cliente->SVG por `getBoundingClientRect` (`clientToSvgPoint`); `Pointer Events` com fantasma (`.drag-ghost`) em vez de HTML5 DnD. Diferenças: geometria de círculos (`rayExit`, `polar`) e layout de vagas calculado; pesado em CSS de media query para dois layouts.

## Componentes candidatos a reutilização

- **Arrastar com fantasma + seleção por toque** (`startPointerDrag`…`moveGhost`, `main.js:657-761`): repetido quase literalmente em Balança da Descoberta: `HY.drag.enable(el, {onMove, onDrop, threshold})`.
- **Vagas/encaixe (snap) em SVG** (`nearestFreeSlot`, `placeItemInSlot`, `highlightSlot`, `clientToSvgPoint`): `HY.snap.createSlots(svg, slots, {radius})`.
- **Geração de vagas simétricas** (`buildSymmetricSlots`, `rayExit`, `singleMid`, `outsidePoint`): módulo `utils/venn.js` com `HY.venn.layout(circleCount)`.
- **Tema "sala de aula"** (piso, carteiras, `.activity-board`): `styles/classroom-theme.css`, compartilhado com Complete a Sequência.
- **Bambolês com mistura de cores** (`renderVennSvg`): `HY.venn.render(svg, {circles, labels})`.
- **Bancos temáticos com tags booleanas** (`THEMES`): mover a `utils/` para reaproveitar em jogos de classificação.

## Divergências com a documentação existente

- O código confirma a descrição de vagas simétricas (padrão aprovado em comentário `main.js:319-326`); `docs/jogos-mecanicas.md` pode ainda descrever o cálculo automático por grade (`buildSlots`), hoje apenas fallback.
- `SLOT_CAPS`/`SIDE_EXTRA` (`main.js:266-268`) só valem no fallback.
- A doc dos 12 níveis mostra bloco/ano por 3 trilhas; a calibragem pedagógica é por 4 trilhas e o jogo não foi calibrado.
- A instrução do desafio é fixa ("Arraste cada objeto para a área certa do diagrama!", `index.html:325`), não varia por trilha nem explica as etiquetas.

## Riscos e dívidas técnicas

- Sem calibragem por ano: a trilha 1 já mostra 2 bambolês com 6 itens e 20 vagas; 3 bambolês (interseção tripla) entram na trilha 7, dentro do 2º ano.
- Tema sorteado a cada desafio sem anti-repetição; com 3 bambolês os cruzamentos podem ficar vazios e a interpretação exige raciocínio lógico avançado para 1º/2º ano.
- Qualidade das tags (ver Conteúdo): itens ambíguos ("É redondo" para 🌙/🪐; "Doce" para 🍋 etc.) podem gerar erro injusto.
- Classificação é só pela posição da vaga: o aluno que posiciona certo por tentativa e erro não é diferenciado de quem entendeu a regra.
- Acessibilidade: tudo é SVG/ícone; sem alternativa por teclado; feedback só por cor/brilho.
- Layout: dependência de `clientToSvgPoint`; mudança de tamanho durante o arrasto pode deslocar; `touch-action: none` somente nos cards da bandeja (nos cards já colocados, o SVG pode rolar a página no toque).
- Duplo clique em VERIFICAR durante os 900 ms; `setTimeout` não cancelado ao voltar.
- Código de fallback `buildSlots` pesado (grade de 3 em 3 x 12 direções) e raramente usado.
