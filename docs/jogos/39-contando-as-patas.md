# Ficha do jogo — Contando as Patas

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Contando as Patas/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-PataPegada.png`; objetos da capa/trilhas: horse → HY-Cavalo.png; cow → HY-Vaca.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/39-contando-as-patas.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1435, jogos-pedagogia.md:796, telemetria.md:1011

## Mecânica e implementação

**Pasta:** `Contando as Patas/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Multiplicação (Contagem de Grupos)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `contando-as-patas`)

#### Descrição

Cada desafio mostra um quadro com o enunciado no topo e três cartões (figura, pergunta, resposta): (1) um animal de 2, 4 ou 6 patas — quantas patas ele tem; (2) um grupo de outro animal — quantos animais há no grupo (desafio independente: animal e quantidade sempre diferentes dos do cartão 3); (3) um grupo — quantas patas tem o grupo todo (nos blocos 1–3, o mesmo animal do cartão 1, que serve de pista). Nas trilhas mais avançadas o animal do grupo pode diferir do animal individual. Só conta como acerto quando as três respostas estão corretas ao mesmo tempo. Enter passa para a próxima resposta e, na última, verifica. Fundo de savana africana. No celular, os cartões ficam empilhados (figura à esquerda, pergunta e resposta à direita).

#### Mecânicas

##### Banco de Animais por Número de Patas

Ilustrações PNG da nova identidade (`assets/image/Assets/HY-*.png`, pintadas por `utils/visual-assets.js` via `data-hy-file`), só as que mostram todas as patas: 2 patas — galinha, pato, pinguim; 4 — cavalo, zebra, ovelha; 6 — mosquito (formiga, joaninha, abelha e libélula mostram só parte das patas e ficam de fora). Não há animal de 8 patas em uso, então os blocos 3 e 4 usam 2, 4 e 6 patas (`LEG_OPTIONS_BY_BLOCK`). O tamanho de cada animal do grupo é calculado em `fitGroup()` para o grupo inteiro caber na figura.

##### Animal do Grupo Podendo Diferir do Animal Individual (Trilhas Avançadas)

Nos 3 primeiros blocos, a mesma espécie é usada nas duas perguntas do desafio. No bloco mais avançado, cada pergunta sorteia sua própria espécie independentemente.

```js
const SAME_ANIMAL_BY_BLOCK = [true, true, true, false];

function generateChallenge() {
    ...
    let groupLegCount, groupAnimal;
    if (sameAnimal) {
        groupLegCount = singleLegCount;
        groupAnimal = singleAnimal;
    } else {
        groupLegCount = pickLegCount(legOptions);
        groupAnimal = pickAnimal(groupLegCount);
    }
    ...
}
```

##### Verificação Dupla Simultânea

```js
function verifyChallenge() {
    const singleCorrect = !isNaN(singleGuess) && singleGuess === currentChallenge.singleLegCount;
    const groupCorrect = !isNaN(groupGuess) && groupGuess === currentChallenge.groupTotal;
    // so avanca se singleCorrect && groupCorrect
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (2 painéis lado a lado: animal individual e grupo, cada um com campo de resposta) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–4º ano, com contagem agrupada antes da formalização multiplicativa.

**Benefícios e avaliação:** relacionar quantidade por animal, número de animais e total. Pode apoiar a passagem da contagem unitária para adição de parcelas iguais e multiplicação.

**Progressão efetiva:** grupos de 2–4, 2–6, 2–8 e 2–10 animais. Entram animais de 2/4 patas, depois 6 (não há modelo 3D de 8 patas no acervo). No bloco final o animal individual pode diferir daquele do grupo. Três respostas são verificadas juntas: patas de um animal, quantidade de animais no grupo e total de patas do grupo.

**Indicadores individuais:**

- **[E] A1 da quantidade por animal e do total do grupo, separadamente**, unidade: campo.
- **[E] A1 do total condicionada ao conhecimento da quantidade por animal**, para não confundir conhecimento do animal com multiplicação.
- **[M] Estratégia usada:** contar uma a uma, somar grupos ou multiplicar; pedir representação correspondente.

**Erro conceitual a revisar:** o banco inclui polvo no grupo de oito “patas”; seus apêndices são braços. Ajustar enunciado ou exemplos antes de atribuir ao jogo benefício de classificação zoológica.

**Base local:** `Contando as Patas/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual animal foi apresentado na pergunta individual e qual quantidade de patas o banco atribui a ele?
- Qual espécie aparece no grupo, quantos animais existem e quantas patas cada um tem segundo o gabarito?
- Qual total correto do grupo e quais dois campos devem ser preenchidos?
- Animal individual e espécie do grupo são iguais ou diferentes?

**Dados da tentativa**

- Quais respostas foram submetidas para quantidade individual e total do grupo?
- Cada campo está correto separadamente? Qual diferença numérica em cada um?
- Houve entrada inválida, revisão de um campo ou reapresentação?
- Quantas verificações ocorreram até os dois campos corretos?

**Unidade e limite:** os dois campos são verificados juntos, mas precisam de resultados separados. Registrar espécie e gabarito para não atribuir ao aluno erros conceituais do banco, como tratar braços do polvo como patas.

**Base local:** `Contando as Patas/main.js`.

---
