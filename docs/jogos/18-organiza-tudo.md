# Ficha do jogo — Organiza Tudo

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `Organiza Tudo/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** React 18 + Babel standalone — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../vendor/react@18.3.1.production.min.js` → `../vendor/react-dom@18.3.1.production.min.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/shuffle.js` → `../vendor/babel@7.26.10.min.js` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-CaixaPapelao.png`; objetos da capa/trilhas: crate → HY-Caixote.png; food-apple → HY-Maca.png; car → HY-Carro.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/18-organiza-tudo.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:340, jogos-pedagogia.md:398, telemetria.md:533

## Mecânica e implementação

**Pasta:** `Organiza Tudo/`
**Stack:** React 18 + Babel
**Categoria de conteúdo:** Lógica e linguagem — classificação
**Estrutura ativa:** 6 conjuntos de 9 objetos; grade compartilhada de 12 trilhas

#### Mecânica e comportamento atuais

Distribui objetos em caixas por cor, forma ou categoria temática, por arrastar ou selecionar item e caixa. O banco contém seis conjuntos, não 12 trilhas de cinco palavras; não é um jogo de reorganizar letras. Cada objeto correto pontua. `stars.js` desenha sempre 12 cartões; `main.js` remove os cartões além das 6 fases (e `startLevel` ignora fase inexistente), então a 7ª não aparece. Timeouts (tremor 400 ms e vitória 800 ms) ficam em `timersRef` e são cancelados ao sair do gameplay, ao reiniciar fase e ao desmontar.

**Fontes locais:** `main.js` (`LEVELS`, `startLevel`, `handleAttempt`).

---

## Pedagogia

**Entrada sugerida:** 1º–2º ano; retomada em outros anos para explicitar critérios.

**Benefícios e avaliação:** classificar objetos por um critério e justificar pertencimento. Permite observar reconhecimento de cor, forma, função e categoria semântica.

**Progressão efetiva:** o banco ativo tem seis conjuntos temáticos, com nove itens cada: cores, formas, categorias gerais, natureza, vestuário e alimentos. A troca é de critério, não de dificuldade graduada. A grade compartilhada de 12 trilhas não corresponde a 12 conjuntos implementados.

**Indicadores individuais:**

- **[E] A1 por item e critério de classificação**, unidade: primeiro destino do objeto.
- **[E] Matriz categoria esperada × caixa escolhida**, para diferenciar confusão de critério e erro pontual.
- **[M] Reclassificação dos mesmos objetos por outro critério**, registrando se a criança explica a mudança.

**Limite:** associações como caixa–quadrado ou elementos da natureza são simplificações temáticas. Não inferir conhecimento formal de sólidos geométricos nem taxonomia científica.

**Base local:** `Organiza Tudo/main.js` (`LEVELS`, `startLevel`, grade de seleção).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual conjunto e critério de classificação estão ativos: cor, forma ou categoria temática?
- Quais objetos foram apresentados e a qual caixa cada um pertence?
- Quais caixas, rótulos e categorias foram oferecidos?
- Qual a ordem inicial dos objetos e quantos precisam ser classificados?

**Dados da tentativa**

- Qual objeto foi movido para qual caixa, por clique ou arrastar?
- A categoria escolhida está correta? Registrar categoria esperada e caixa escolhida.
- Quantas tentativas ocorreram por objeto e quais objetos já estavam classificados?
- O conjunto foi concluído? Quantos objetos foram classificados na primeira tentativa?

**Unidade e limite:** uma colocação é uma tentativa; a classificação de todos os objetos conclui o conjunto. O banco atual tem seis conjuntos de nove objetos para uma grade de 12 trilhas; ausência de conjunto é falha de conteúdo.

**Base local:** `Organiza Tudo/main.js`.

---
