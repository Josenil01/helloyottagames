# Mercado Matemágico

## Identificação

- **Pasta:** `Mercado Matematico/` (sem acento; URL pública, não renomear). Entrada: `index.html` (320 linhas). Lógica: `main.js` (494 linhas). CSS num `<style>` em `index.html:8-229`.
- **Stack:** Vanilla JS; fora do grupo de risco.
- **Categoria:** Matemática (dinheiro, orçamento e troco).
- **Chave de `HY.stars`:** `mercado-matematico` (`main.js:1` e `main.js:28`, duplicada em `init`).
- **Scripts em ordem:** `<head>`: `game-viewport.css` (`index.html:6`), `visual-assets.css` (`:232`), `defer` `visual-manifest.js` e `visual-assets.js` (`:233-234`). `<body>` (`:311-318`): `audio.js`, `score.js`, `elapsed.js`, `progress.js`, `stars.js`, `shuffle.js`, `rand.js`, `main.js`. É o único dos cinco que usa `HY.rand` (`HY.rand.pick`, `main.js:159`, `371`); `shuffle.js` é a dependência dele.
- **Arte (`visual-manifest.js`):** herói `HY-CaixaRegistradora.png`, objetos `cart`, `cash-register`, `food-apple`, `coverSymbol` 🛒, sem `guards`.
- **Calibragem por ano:** pendente.

## Fluxo de telas

- **Capa** `#screen-cover` (`index.html:241`): 🛒, "Mercado Matemágico", "Compre com sabedoria!", COMEÇAR, `#total-stars`. Voltar `.hy-back-link.btn-back` (sem `aria-label`) vai a `../index.html`.
- **Seleção de trilha** (`:253`): `renderTracksGrid` (`main.js:49`) com `HY.stars.renderGrid('track-grid', {onPlay: startTrack, emoji: () => '🛒', accentColor: '#01bebc'})`. Voltar leva à capa.
- **Gameplay** `#screen-game` (`:263`): `startTrack` (`main.js:57`) -> `HY.score.reset()`, `changeScreen('game')`, `loadChallenge()`. `.hy-back-btn` volta à seleção de trilha. Dentro da tela alternam dois painéis: `#market-challenge` e `#troco-challenge` (classe `active`).
- **Resultado:** `finishTrack` (`main.js:480`) abre o modal ("Parabéns, você dominou o mercado!"); CONTINUAR volta à seleção.
- `changeScreen` (`main.js:40`) controla `#hy-hud`; início por `window.onload = init`.

## Regras e progressão por trilha

Cada trilha tem 5 desafios: os **três primeiros "Mercado"** e os **dois últimos "Tabela de Troco"** (`isTrocoChallenge`: índice >= 3, `main.js:133-135`). Os parâmetros dependem do bloco de 3 trilhas (`blockForTrack = min(3, floor(idx/3))`, `main.js:68-70`).

| Trilhas | Ano | Itens no mercado (`MARKET_ITEMS_BY_BLOCK`) | Faixa de preço | Casas decimais | Itens por linha do troco | Calibrada |
| --- | --- | --- | --- | --- | --- | --- |
| 1-3 | 1º | 5 | R$ 1 a 20, só reais inteiros | Não (`R$ 7`) | 1 ou 2 | Não |
| 4-6 | 1º (4) / 2º (5-6) | 6 | R$ 10 a 60, só reais inteiros | Não | 1 ou 2 | Não |
| 7-9 | 2º (7-8) / 3º (9) | 7 | R$ 1 a 20 + centavos múltiplos de 5 (05..95) | Sim (`R$ 7,35`) | 1 a 3 | Não |
| 10-12 | 3º | 8 | R$ 1 a 30 + centavos livres (01..99) | Sim | 1 a 3 | Não |

- A divisão por blocos de 3 não coincide com 1-4/5-8/9-12; a trilha 4 (1º ano) já usa preços até R$ 60 e 6 itens; os números decimais começam na trilha 7 (2º ano).
- A trilha 4-6 sobe a faixa para 10-60, mas ainda são reais inteiros; a trilha 7 volta para 1-20 e introduz decimais. Sem tempo limite nem número máximo de tentativas.
- Para a tabela de troco: sempre 3 produtos no catálogo e 4 linhas (`main.js:372`, `381`), o campo oculto é sorteado por linha entre "valor recebido" e "troco" (`main.js:395`).

## Mecânica do desafio

### Desafios 1-3: Mercado (`loadMarketChallenge`, `main.js:149`)

**Geração:** `itemCount` itens com preços únicos (`generateUniquePricesCents`, `main.js:100`, `Set` com guarda de 3000 tentativas) e ícones sorteados do pool de 16 emojis por `HY.rand.pick`. Calcula o **alvo** `targetK` entre 2 e `itemCount - 1` (`main.js:169`), ordena os preços, soma os `K` mais baratos (`sumK`) e define o saldo inicial `sumK + slack`, onde `slack` é um múltiplo de R$ 1 (modo inteiro) ou de R$ 0,01 (decimal) menor que a diferença para o `K+1`-ésimo (`main.js:168-178`). Assim, o máximo de itens que cabem no saldo é exatamente `K`.

**Resposta:** arrastar cada produto (`.product-card`, Pointer Events, limiar 6 px, `main.js:263-358`) para "Podemos comprar" ou "Não podemos comprar", ou **tocar** o produto para selecioná-lo e tocar na zona (`handleZoneClick`, `main.js:230`; também a bandeja inicial `tray` é zona). O saldo (`#balance-value`) é recalculado a cada movimento (`updateBalanceDisplay`, `main.js:208`) e fica verde/vermelho (`positive`/`negative`), sendo **a única dica visual**. O botão VERIFICAR só habilita quando nenhum produto está na bandeja (`updateVerifyButtonState`, `main.js:217`).

**Verificação** (`verifyMarket`, `main.js:234`): correto se `comprarCount === marketTargetK` **e** `saldo >= 0`.
- Correto: `HY.playWin()`, `HY.score.correct()`, desabilita o botão e, após 900 ms, `finishTrack()` ou `nextChallenge()`.
- Errado: `HY.playLose()`, `HY.score.wrong()` e `shake-anim` em `.market-main` (400 ms). Sem mensagem sobre o motivo (saldo negativo ou quantidade errada).
- A instrução diz só "Arraste os produtos para "Podemos comprar" sem deixar o saldo negativo!" (`main.js:152`), mas a regra efetiva exige comprar **o máximo possível** (`K` itens). Quem compra menos itens é marcado como errado sem aviso (ver Divergências).

### Desafios 4-5: Tabela de Troco (`loadTrocoChallenge`, `main.js:363`)

**Geração:** 3 produtos do pool com preços únicos formam o `catalog`; 4 linhas, cada uma com 1 a `maxComboSize` itens sorteados do catálogo (com repetição), `itemsTotal`, e `trocoCents = steps * unit`, sendo `unit` 100 (inteiros), 5 (múltiplos de 5) ou 1 (livre) e `steps` entre 1 e `max(1, floor(itemsTotal/unit * 0.6))` (troco de até ~60% da compra, `main.js:391-393`). `recebido = total + troco`. Um dos dois campos de cada linha fica oculto (`hideField`).

**Resposta:** digitar em `<input type="text" inputmode="decimal">` (`index.html`, gerado em `renderTrocoTable`, `main.js:415`); aceita vírgula ou ponto (`parseMoneyInput`, `main.js:121`, `Math.round(val * 100)`).

**Verificação** (`verifyTroco`, `main.js:445`): confere os 4 campos; cada um recebe `state-correct` ou `state-wrong`. Correto só se todos acertarem: `playWin`, `correct()`, e após 900 ms avança. Se algum errar: `playLose` e **um** `HY.score.wrong()` (não por linha). Campos vazios contam como errados. **O botão VERIFICAR não é desabilitado depois do acerto** (diferente do mercado): um segundo clique nos 900 ms chamaria `HY.score.correct()` de novo e agendaria outro avanço.

**Repetição:** nada impede que duas linhas tenham o mesmo combo, nem que desafios consecutivos repitam produtos.

## Conteúdo e dados

- `PRODUCT_POOL` (`main.js:6-9`): 16 emojis `🏀 📚 🧸 🎨 🚲 👟 🎮 🧦 👕 🍫 🧃 🍎 🪁 🎧 🧢 ⌚`; o ícone não tem relação com o preço (aleatório).
- Preços em centavos inteiros (`priceCents`), formatados por `formatCents` (`main.js:110`): sem decimais `R$ 12`, com decimais `R$ 3,45`.
- Gerador de preços: `priceRangeForTrack` (`main.js:76-84`); `centsMode` `whole`, `mult5` (19 valores de 5 a 95), `free` (1 a 99).

## Integração com os utilitários HY

| Item | Situação |
| --- | --- |
| `HY.score.reset()` | `startTrack` (`main.js:60`). |
| `HY.score.startChallenge()` | Fim de `loadChallenge` (`main.js:143`), nos dois tipos. |
| `HY.score.correct()` | `verifyMarket` (`main.js:243`) e `verifyTroco` (`main.js:460`). |
| `HY.score.wrong()` | A cada verificação errada (`main.js:251`, `467`). |
| `HY.elapsed.stopTrail()` | `finishTrack` (`main.js:482`). |
| `HY.stars` | `trackComplete`, `getStars`, `renderGrid`. |
| `HY.transition.next(loadChallenge)` | `nextChallenge` (`main.js:477`); `challengeIdx++` ocorre **antes** da transição. |
| `.hy-back-btn`, `.hy-back-link`, `.hy-instruction` | Corretos; a capa não tem `aria-label` (`index.html:242`). |
| `HY.rand` | Usado em `pick`. |

Foge do padrão: o texto da instrução muda por desafio via JS (`#instruction` vazio no HTML, `index.html:266`) e é preenchido só depois de `loadChallenge`.

## Visual

- Fundo gradiente verde `#6ce67d` -> teal `#01bebc` (`index.html:15`); texto/bordas em verde escuro `#0d3b1e`; botão `.btn-large` roxo `var(--hy-purple)`, cinza quando desabilitado.
- Mercado: bandeja de produtos (cartões com emoji e preço), duas zonas tracejadas `.buy-zone` ("Podemos comprar"/"Não podemos comprar", `.drag-over` sólida), painel lateral "Saldo" com valor verde/vermelho.
- Troco: catálogo `#troco-catalog` (3 itens com preço) e tabela branca `#troco-table` de 3 colunas (Itens / Valor recebido / Troco), com `+` entre ícones.
- Fontes Nunito e Luckiest Guy; animações `shake-anim`, fantasma `drag-ghost`. Arte vem de emojis que `visual-assets.js` pode trocar por PNG.

## Stack observada

- Estado global (`main.js:13-25`); o desafio "mercado" usa `marketItems` com `location` (`tray`/`comprar`/`naocomprar`); a re-renderização limpa e recria todos os cartões (`renderMarketItems`).
- Pointer Events manuais, `data-zone` para alvos (genérico, mais simples que `.cone-card`/`.snake-cell`), `onclick` inline nas zonas, tabela do troco montada por `innerHTML`.
- Único dos cinco com dois tipos de desafio na mesma tela e com uso de `HY.rand`.
- CSS só inline no HTML, sem Tailwind.

## Componentes candidatos a reutilização

- **Zonas de soltar por `data-zone` com toque-para-mover** (`main.js:230`, `263-358`): `HY.drag.attach(card, {zones: '[data-zone]', onDrop(zone)})`, o formato mais genérico dentre os jogos com arraste.
- **Dinheiro:** `formatCents`, `parseMoneyInput`, `generateUniquePricesCents`, faixas por `centsMode` (`main.js:76-128`) como `HY.money` (também úteis em Piratas do Troco e Mercado Alien, Maior ou Menor).
- **Tabela com campos de resposta e estado por linha** (`renderTrocoTable`/`verifyTroco`): `HY.table.fillIn(rows, hideField)`.
- **Painel de saldo/indicador numérico com estado positivo/negativo** (`updateBalanceDisplay`).
- **Modal de resultado e grade de trilhas** (duplicados).

## Divergências com a documentação existente

- `jogos-pedagogia.md` (item 35) diz "preços inteiros em 1-6" para as trilhas iniciais; o código usa **R$ 1 a 20** (trilhas 1-3) e **R$ 10 a 60** (trilhas 4-6), ambos só em reais inteiros (`main.js:79-82`). Também diz "centavos em múltiplos de cinco em 7-9 e livres em 10-12": confirmado.
- `jogos-pedagogia.md` descreve "as combinações da tabela podem ter mais itens nos blocos finais": confirmado (até 3 itens nas trilhas 7-12, até 2 nas 1-6).
- `jogos-mecanicas.md` descreve o alvo exato de itens (`K`) corretamente, mas a instrução na tela não menciona que a meta é comprar o **máximo** possível, só "sem deixar o saldo negativo".
- A documentação não registra que o botão do troco não é bloqueado após o acerto e que `HY.score.wrong()` é por verificação, não por linha.

## Riscos e dívidas técnicas

- **Regra oculta:** quem compra menos itens que `K` e mantém o saldo positivo erra sem saber por quê (a instrução e o feedback não dizem "o máximo possível" nem apontam o motivo).
- **Duplo avanço no troco:** `verifyTroco` não trava; dois cliques rápidos em VERIFICAR após acertar duplicam `HY.score.correct()` (bônus de pontos) e chamam `nextChallenge` duas vezes (`challengeIdx++` duas vezes: pode pular um desafio; `HY.transition.next` ignora a chamada repetida, mas o índice já foi incrementado). O mesmo atraso de 900 ms (`setTimeout`) não é cancelado ao voltar para a seleção.
- No mercado, produtos continuam arrastáveis durante os 900 ms finais (o botão está desabilitado, mas o estado pode mudar).
- Progressão irregular (trilha 7 volta à faixa 1-20 após 10-60; blocos de 3 idênticos entre si; 1º ano (trilha 4) com R$ 60 e 6 itens).
- Troco: só um `HY.score.wrong()` por verificação, não indica qual linha errou além da cor; linhas repetidas possíveis; troco "proporcional" pode gerar valores pouco realistas (até 60% do total).
- Em decimais, "R$ 3,05" e "3.05" aceitos, mas "3,5" para 3,50 também (350 centavos): é uma tolerância não documentada; "R$ 3" para 3,00 aceito em modo decimal.
- `HY.stars.init` duplicado; emojis de produtos sem rótulo (acessibilidade); sem `aria-label` na capa; sem teclado para arraste.
