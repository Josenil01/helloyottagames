# Ficha do jogo — Piratas do Troco

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Piratas do Troco/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-BauTesouro.png`; objetos da capa/trilhas: treasure → HY-BauTesouro.png; coin → HY-Moeda.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/19-piratas-do-troco.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:416, jogos-pedagogia.md:444, telemetria.md:555

## Mecânica e implementação

> Atualização 14/12/2026: timeouts de vitória e de próximo desafio são cancelados ao sair; `moveToChest` ignora moeda já guardada (evita contar duas vezes).

> Atualização 21/12/2026: arte em PNG HY. Navio de fundo = `HY-NavioPirata.png`; cada moeda = `HY-MoedaUnica.png` (o recorte CSS do antigo `HY-Moeda.png`, um monte de 3, foi desativado e ficou comentado); baú `#treasure-chest` = `HY-BauTesouro.png` (rótulo "BAU" mantido). Moedas ficam sobre painel sólido bege; estados spent/locked/selected viram brilho/opacidade. SVG/CSS antigos comentados.

**Pasta:** `Piratas do Troco/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Matemática — pagamento e troco
**Estrutura ativa:** 12 trilhas × 5 desafios

#### Mecânica e comportamento atuais

Usa pares fixos de custo e total de moedas. O jogador paga e guarda o restante no baú por arrastar ou selecionar. A conclusão exige distribuir corretamente as moedas; o fluxo não chama `HY.score.wrong()`. Não interpretar estrelas sem erro como evidência de ausência de tentativas inválidas.

**Fontes locais:** `main.js` (`LEVELS`, manipulação de moedas).

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano.

**Benefícios e avaliação:** representar subtração por retirada, contar o restante e coordenar ações uma a uma. A atividade oferece suporte concreto virtual para relações parte–todo.

**Progressão efetiva:** listas aumentam, em geral, o total de moedas e o custo. A criança retira a quantidade solicitada e guarda as restantes. O resultado e o contador são exibidos durante o percurso.

**Indicadores individuais:**

- **[E] Tempo ativo por moeda movimentada**, como descrição operacional, sem convertê-lo em nota de cálculo.
- **[E] Conclusões do procedimento ÷ desafios iniciados**, registrando ajuda, interrupções e quantidade de moedas.
- **[M] Previsão do restante antes de a interface revelá-lo**, unidade: problema; esta é a evidência mais útil de subtração independente.

**Limite:** o fluxo restringe ações e não registra erro pelo sistema padrão. Zero erros não significa domínio; o restante já mostrado impede usar apenas a conclusão para avaliar cálculo mental de troco.

**Base local:** `Piratas do Troco/main.js` (`handleCoinClick`, `prepareChestPhase`).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual o total de moedas disponível, custo a pagar e restante correto?
- Qual a fase do procedimento: pagamento ou guardar o restante no baú?
- Quais moedas e contadores foram exibidos? O restante já estava visível?

**Dados da tentativa**

- Qual moeda foi selecionada e para qual destino se tentou movê-la?
- A ação foi permitida? Registrar motivo de bloqueio separadamente de erro de cálculo.
- Quantas moedas foram pagas e guardadas antes/depois da ação?
- Quando o pagamento foi completado e quando todas as moedas restantes chegaram ao baú?
- Quanto tempo e quantas ações ocorreram em cada etapa?

**Unidade e limite:** não há submissão numérica livre de troco no fluxo atual. A telemetria registra distribuição de moedas; conclusão e ausência de penalidade não demonstram cálculo mental independente.

**Base local:** `Piratas do Troco/main.js`.

---
