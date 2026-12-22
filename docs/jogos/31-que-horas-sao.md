# Ficha do jogo — Que horas são

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Que horas sao/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../utils/rand.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-RelogioEstacao.png`; objetos da capa/trilhas: house → HY-Casa1.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/31-que-horas-sao.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:963, jogos-pedagogia.md:668, telemetria.md:824

## Mecânica e implementação

**Pasta:** `Que horas sao/`
**Stack:** Vanilla JS
**Categoria:** Matemática — Leitura de Horas
**Fases:** 12 trilhas × 5 desafios
**Persistência:** `sessionStorage` (via `HY.stars`, chave `que-horas-sao`)

#### Descrição

Relógio analógico desenhado em SVG. Nos desafios 1-3 ("drag"), o jogo mostra um horário por extenso e o jogador arrasta os ponteiros de hora e minuto até a posição certa. Nos desafios 4-5 ("type"), o relógio já mostra as horas e o jogador digita o horário em campos numéricos. A granularidade dos minutos aceitos aumenta por trilha (só :00/:30 no fácil, até qualquer minuto no difícil).

##### Tema e layout (15/12/2026)

Tematizado como relojoaria antiga: fundo `HY-Cenario-Relojoaria-Fundo.png` (capa, trilhas e jogo). O mostrador SVG fica dentro do relógio de pêndulo `HY-Relogio-Pendulo.png`: o SVG (66% da largura da caixa, centro em 50% / 23,57%) fica atrás do PNG, cuja abertura transparente o enquadra. Desktop: pêndulo à esquerda (altura = viewport menos faixa do topo) e painel de resposta de madeira/creme à direita (instrução, dica, campos h:min, VERIFICAR). Celular (≤700 px): coluna, com recorte da cabeça do pêndulo para o mostrador ficar grande. Capa e trilhas em cartões sólidos.

Correção: no tipo "drag" o mostrador aparecia sem ponteiros e sem botão (os ponteiros só nascem ao arrastar a partir do centro, sem explicação). Agora há dica passo a passo (`updateDragHint`), o ponto central pulsa em vermelho até os dois ponteiros serem colocados e o botão VERIFICAR fica visível (desativado) desde o início. Mecânica e validação inalteradas.

#### Mecânicas

##### Ângulo do Ponteiro a Partir da Posição do Ponteiro do Mouse/Toque

Converte a posição do clique/toque em coordenadas locais do SVG e calcula o ângulo em relação ao centro do relógio, ajustando para que 0° aponte para cima (12h).

```js
function angleFromPointer(clientX, clientY) {
    const svg = document.getElementById('clock-svg');
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const localX = (clientX - rect.left) / rect.width * vb.width + vb.x;
    const localY = (clientY - rect.top) / rect.height * vb.height + vb.y;
    const dx = localX - CX, dy = localY - CY;
    let angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    if (angle < 0) angle += 360;
    return angle;
}

function snapAngle(angle, steps) {
    const unit = 360 / steps;
    return (Math.round(angle / unit) % steps) * unit;
}
```

##### Granularidade de Minutos por Dificuldade

```js
function minuteOptionsForTier(tier) {
    if (tier === 'facil') return [0, 30];
    if (tier === 'medio') return [0, 15, 30, 45];
    return null; // dificil: qualquer minuto 0-59
}
```

##### Dois Tipos de Desafio Alternando na Trilha

```js
const CHALLENGE_TYPES = ['drag', 'drag', 'drag', 'type', 'type'];
```

#### Fluxo de telas

`screen-cover` → `screen-tracks` → `screen-game` (relógio SVG + ponteiro arrastável OU campos de hora/minuto, dependendo do tipo) → modal de resultado → `screen-tracks`.

---

## Pedagogia

**Entrada sugerida:** 2º–5º ano, conforme a precisão dos minutos.

**Benefícios e avaliação:** relacionar horários numéricos ao relógio analógico e distinguir funções dos ponteiros. Observa leitura e representação de horas; não avalia automaticamente cálculo de duração.

**Progressão efetiva:** trilhas 1–4 usam horas inteiras e meias; 5–8 acrescentam quartos de hora; 9–12 usam qualquer minuto. Em cada trilha, três desafios pedem posicionamento dos ponteiros e dois pedem digitação a partir do relógio.

**Indicadores individuais:**

- **[E] A1 da hora e do minuto separadamente**, unidade: componente do horário.
- **[E] A1 na conversão número→relógio versus relógio→número**, por granularidade.
- **[E] Trocas de ponteiros e erro de minutos**, separando aproximação motora de leitura conceitual.

**Mediação:** perguntar como o ponteiro das horas se move entre duas horas. O comando atual apresenta o horário numericamente, embora a documentação antiga mencione horário por extenso.

**Base local:** `Que horas sao/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual horário correto, modalidade e granularidade: hora inteira, meia hora, quarto ou minuto livre?
- No posicionamento, qual horário numérico foi mostrado e quais posições iniciais dos ponteiros?
- Na leitura, quais posições do relógio foram apresentadas e quais campos devem ser digitados?
- Qual convenção de 12 horas e precisão/tolerância efetivamente usada pela validação?

**Dados da tentativa**

- Qual ponteiro foi manipulado e qual posição foi confirmada? Ou quais valores foram digitados para hora e minuto?
- Hora e minuto estão corretos separadamente? Qual diferença em minutos na representação confirmada?
- Houve troca aparente entre funções dos ponteiros ou revisão de campos?
- Quantas verificações ocorreram até o horário completo correto?

**Unidade e limite:** manipulação contínua é exploração; a submissão é a verificação do horário. Registrar ambos os componentes sem transformar cada deslocamento do ponteiro em erro.

**Base local:** `Que horas sao/main.js`.

---
