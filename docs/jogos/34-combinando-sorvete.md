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
- **Fontes desta ficha:** jogos-mecanicas.md:1203, jogos-pedagogia.md:734, telemetria.md:890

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
