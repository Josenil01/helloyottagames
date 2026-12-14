# Ficha do jogo — Contando as Patas

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Contando as Patas/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-PataPegada.png`; objetos da capa/trilhas: horse → HY-Cavalo.png; cow → HY-Vaca.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/39-contando-as-patas.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:1482, jogos-pedagogia.md:796, telemetria.md:1011

## Mecânica e implementação

> Atualização 14/12/2026: `verifyChallenge` trava a resposta após o acerto; avanço cancelado ao sair.

**Pasta:** `Contando as Patas/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Multiplicação (Contagem de Grupos)
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `contando-as-patas`)

#### Descrição

> Atualização 14/12/2026 (regra nova): cada desafio tem **no máximo 2 cartões, sempre do mesmo animal**, e a pergunta é **sempre sobre patas**. Cartão de 1 animal: "Quantas patas tem esse animal?"; cartão de grupo: "Quantas patas tem o grupo todo?". A pergunta "Quantos animais tem no grupo?" foi removida (cartão comentado em `index.html`; gerador antigo mantido como `generateChallengeAntigo`).

Cada desafio mostra um quadro com o enunciado no topo e 1 ou 2 cartões (figura, pergunta, resposta), centralizados e grandes (até 560 px cada). Modos (`mode`): `single` (só o animal), `group` (só o grupo do mesmo animal), `both` (animal + grupo do mesmo animal, formato típico). Só conta como acerto quando todas as respostas visíveis estão corretas; cartão oculto não entra. Enter passa para a próxima resposta visível e, na última, verifica. Fundo de savana africana. No celular, os cartões ficam empilhados (figura à esquerda, pergunta e resposta à direita).

#### Calibragem por trilha (`TRACK_RULES` em `main.js`)

| Trilhas | Ano | Patas | Grupo | Modos sorteados |
| --- | --- | --- | --- | --- |
| 1 | 1º | 2, 4 | 2–3 | single, group |
| 2 | 1º | 2, 4 | 2–3 | single, group, both |
| 3 | 1º | 2, 4 | 2–4 | group, both (2/3 both) |
| 4 | 1º | 2, 4 | 2–5 | both |
| 5 | 2º | 2, 4 | 2–6 | both |
| 6 | 2º | 2, 4 | 3–6 | both |
| 7 | 2º | 2, 4, 6 | 2–6 | both |
| 8 | 2º | 2, 4, 6 | 3–8 | both |
| 9 | 3º | 2, 4, 6 | 3–8 | both |
| 10 | 3º | 2, 4, 6 | 4–9 | both |
| 11 | 3º | 2, 4, 6 | 4–10 | both |
| 12 | 3º | 2, 4, 6 | 5–10 | both |

#### Mecânicas

##### Banco de Animais por Número de Patas

Ilustrações PNG da nova identidade (`assets/image/Assets/HY-*.png`, pintadas por `utils/visual-assets.js` via `data-hy-file`), só as que mostram todas as patas: 2 patas — galinha, pato, pinguim; 4 — cavalo, zebra, ovelha; 6 — mosquito (formiga, joaninha, abelha e libélula mostram só parte das patas e ficam de fora). O tamanho de cada animal do grupo é calculado em `fitGroup()` para o grupo inteiro caber na figura.

##### Verificação

```js
function verifyChallenge() {
    const singleCorrect = !c.showSingle || singleGuess === c.legCount;
    const groupCorrect  = !c.showGroup  || groupGuess === c.groupTotal; // legCount * groupSize
    // so avanca se singleCorrect && groupCorrect
}
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (1 ou 2 cartões centralizados: animal individual e/ou grupo do mesmo animal, cada um com campo de resposta) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–4º ano, com contagem agrupada antes da formalização multiplicativa.

**Benefícios e avaliação:** relacionar quantidade por animal, número de animais e total. Pode apoiar a passagem da contagem unitária para adição de parcelas iguais e multiplicação.

**Progressão efetiva (regra de 14/12/2026):** no máximo 2 cartões por desafio, sempre do mesmo animal, e a pergunta é sempre sobre patas (animal: patas dele; grupo: patas do grupo todo). 1º ano (trilhas 1–4): 2 e 4 patas, grupos de 2–3 a 2–5; trilhas 1–3 ainda têm desafios de 1 cartão (só o animal ou só o grupo), a 4 já é sempre o par. 2º ano (5–8): par animal + grupo de 2–6 a 3–8; o mosquito (6 patas) entra na trilha 7. 3º ano (9–12): 2, 4 e 6 patas, grupos de 3–8 até 5–10. Tabela completa em `docs/jogos-mecanicas.md` (seção 39).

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
