# Ficha do jogo — Combinando Sorvete

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Combinando Sorvete/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Sorvete.png`; objetos da capa/trilhas: food-ice-cream → HY-Sorvete.png; food-ice-cream-cne → HY-Sorvete.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/34-combinando-sorvete.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1214, jogos-pedagogia.md:734, telemetria.md:890

## Mecânica e implementação

**Pasta:** `Combinando Sorvete/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Combinatória (Combinações com Repetição)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `combinando-sorvete`)

#### Descrição

O jogador monta casquinhas de sorvete com todas as combinações possíveis de 2 bolas a partir de um conjunto de sabores (2 a 5, conforme a trilha), incluindo repetir o mesmo sabor duas vezes na mesma casquinha. O número de casquinhas exibidas é exatamente o total de combinações possíveis — o jogador deve preenchê-las todas sem repetir nenhuma combinação já usada.

#### Layout do desafio (14/12/2026)

Metade de cima da área segura: cones (`#cones-row`); metade de baixo: caixa de sabores (`#flavor-box`). `fitLayout()` em `main.js` calcula o maior `--scoop-size` (cones) e `--flavor-size` (sabores) que cabem, quebrando em linhas equilibradas (até 15 cones na trilha 12); recalcula no `resize`. O desenho está isolado em `renderScoop()`, `renderConeShape()` e `renderCone()` (classes `.ic-scoop`, `.ic-cone`), para trocar por PNG sem mexer na lógica. Sem rolagem em 1920x900, 1366x768 e 390x844.

Tematização (14/12/2026): fundo `HY-Cenario-Sorveteria-Fundo.svg`; balcão `HY-Cenario-Sorveteria-Balcao-Tile.svg` em `body.in-game .container::after`; cone = `HY-Sorvete-Cone.png`; bola = camada de cor mascarada por `HY-Sorvete-Bola-Mascara.svg` + `HY-Sorvete-Bola.png` em multiply (bolas encaixadas a 0,70 da altura; vaga vazia = silhueta branca translúcida); instrução em pílula branca com texto roxo.

#### Clientes com pedido no balão (21/12/2026)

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

#### Mecânicas

##### Cálculo de Combinações com Repetição

```js
function combinationsCount(n) {
    // combinacoes com repeticao (par de sabores, ordem nao importa,
    // incluindo o mesmo sabor duas vezes): n(n+1)/2
    return (n * (n + 1)) / 2;
}
```

##### Validação de Par Único (Incluindo Sabor Repetido)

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

##### Progressão do Número de Sabores por Bloco

```js
const FLAVOR_COUNT_BY_BLOCK = [2, 3, 4, 5];
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (fileira de casquinhas + caixa de sabores clicável/arrastável) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano, por enumeração concreta, sem exigir fórmula.

**Benefícios e avaliação:** organizar possibilidades, evitar duplicações e reconhecer que trocar a ordem de duas bolas não cria novo par. Trabalha contagem combinatória inicial e sistematização.

**Progressão efetiva:** 2, 3, 4 e 5 sabores em blocos de três trilhas, produzindo respectivamente 3, 6, 10 e 15 pares possíveis. Repetir o mesmo sabor é permitido; a ordem das bolas não distingue combinações.

**Indicadores individuais:**

- **[E] Cobertura:** pares distintos válidos encontrados ÷ total de pares possíveis.
- **[E] Duplicações por inversão de ordem ÷ pares submetidos**, separadas de repetição idêntica.
- **[M] Estratégia de enumeração**, por exemplo, fixar um sabor e variar o segundo, com explicação de como sabe que terminou.

**Limite:** a quantidade de casquinhas já revela quantas combinações faltam. Concluir o preenchimento não demonstra previsão independente do total.

**Mudança de 21/12/2026 (clientes com pedido):** cada cliente mostra no balão a combinação do próximo cone, e o jogo gera a lista completa sem repetição. A criança passa a reproduzir pares ditados, sem precisar organizar sozinha a enumeração nem evitar duplicatas. A progressão de sabores não mudou, mas os indicadores de duplicação e de estratégia de enumeração deixam de ser observáveis. O que continua sendo trabalhado é a leitura do par e a noção de que a ordem das bolas não importa, já que o pedido aceita qualquer ordem.

**Base local:** `Combinando Sorvete/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Quais sabores foram oferecidos, sua quantidade e as duas posições de bola em cada cone?
- Qual conjunto completo de pares válidos e seu total?
- Qual configuração inicial de cones e quais pistas de quantidade estão visíveis?
- Qual regra de equivalência de pares: repetição permitida e ordem das bolas irrelevante?

**Dados da tentativa**

- Quais sabores foram colocados em qual cone e qual par completo resultou?
- O par é válido e novo? Repete um par idêntico ou inverte a ordem de um par já usado?
- Houve retirada/substituição de bola? Qual o conjunto de pares válidos encontrado após a ação?
- Quantos pares distintos foram encontrados e quantas duplicações ocorreram até a conclusão?

**Unidade e limite:** colocação de bola é ação parcial; avaliar combinação quando houver duas bolas. Registrar o par sem ordem e a ordem escolhida permite identificar duplicação por inversão.

**Base local:** `Combinando Sorvete/main.js`.

---
