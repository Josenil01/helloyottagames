# Ficha do jogo — Aprendendo a Digitar

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `monster_typer I/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `../utils/animations.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-Crianca-Teclado.png`; objetos da capa/trilhas: books → HY-Livro.png; laptop → HY-Notebook.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/22-aprendendo-a-digitar.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:471, jogos-pedagogia.md:500, telemetria.md:621

## Mecânica e implementação

> Atualização 14/12/2026: carrega `utils/animations.js` (antes `HY.shake` falhava e travava o jogo ao esgotar o tempo); os timeouts de reinício e de próxima fase são cancelados em `quitGame`.

> Antigo **Monster Typer I** (o jogo não tem monstros). A pasta `monster_typer I/`, o slug da API `monster-typer-i` e a chave de estrelas `monster-typer-1` foram mantidos.

**Pasta:** `monster_typer I/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — letra inicial e teclado
**Estrutura ativa:** 12 trilhas × 5 desafios, cada desafio com uma letra inicial diferente

#### Mecânica e comportamento atuais

Fluxo: capa (COMEÇAR!) → seleção de trilhas → gameplay. A tela "QUEM VAI JOGAR?" (`#screen-mode`, Infantil/Fundamental I) está desativada: nenhum botão leva a ela; o modo é fixo em `fundamental` ("A a" e palavra com inicial maiúscula), por serem as 12 trilhas do Ensino Fundamental. O código do modo infantil foi mantido. Voltar: trilhas → capa; gameplay → trilhas.

Cada trilha tem 5 letras diferentes (`TRACK_LETTERS`), uma por desafio; nenhuma letra se repete dentro da trilha. Trilhas 1-4 (1º ano): vogais A E I O U; B C D F G; L M N P R; S T V X Z. Trilhas 5-8 (2º ano): A-E; F-J; L M N O P; Q R S T U. Trilhas 9-12 (3º ano): H J Q X Z; C G R S V; B D P F T; E L M N U. Ao iniciar a trilha, `buildTrackPhases` sorteia a palavra/emoji de cada letra em `LETTER_WORDS` (2 a 5 opções por letra) e embaralha a ordem. O jogador digita a letra-alvo do desafio atual (`currentPhases[i].letter`); não existem três níveis de 40 fases no fluxo atual. Possui cronômetro de 10 s por desafio. A grade usa `HY.stars`; também há contador próprio `mt1_unlockedTracks` em `localStorage`.

**Fontes locais:** `main.js` (`TRACKS`, handler de teclado).

---

## Pedagogia

> Antigo **Monster Typer I** (o jogo não tem monstros). A pasta `monster_typer I/`, o slug da API `monster-typer-i` e a chave de estrelas `monster-typer-1` foram mantidos.

**Entrada sugerida:** 1º ano e recomposição de reconhecimento de letras.

**Benefícios e avaliação:** associar uma letra visível à tecla correspondente e explorar palavras iniciadas por ela. A resposta exigida é uma letra, não a digitação da palavra inteira.

**Progressão efetiva (14/12/2026):** a capa leva direto à seleção de trilhas (sem "Quem vai jogar?"). Cada trilha tem 5 letras distintas (`TRACK_LETTERS`), com uma palavra por letra. O prazo de 10 segundos é fixo. Ordem de letras e palavras não constitui aumento de complexidade fonológica.

**Indicadores individuais:**

- **[E] A1 por letra-alvo**, unidade: apresentação da letra.
- **[E] Teclas trocadas e latência até a tecla correta**, interpretadas como correspondência visual e acesso ao teclado.
- **[M] Identificação oral do som inicial em palavras apropriadas**, sem atribuir som próprio ao H nem supor que cada letra tenha um único som.

**Limite:** a letra já está exposta e se repete na trilha. Acertar não comprova análise do som inicial nem reconhecimento das demais letras do alfabeto.

**Base local:** `monster_typer I/main.js` (`TRACKS`, evento de teclado).

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual letra-alvo, palavra-modelo e emoji foram apresentados?
- Qual modo de caixa estava ativo e qual tecla corresponde à resposta esperada?
- Qual prazo de resposta foi configurado?

**Dados da tentativa**

- Qual tecla válida o jogador digitou e qual foi seu valor após a normalização usada pelo jogo?
- A tecla corresponde à letra-alvo? Se não, qual letra foi confundida?
- Quanto tempo decorreu até cada tecla e até a primeira tecla correta?
- Houve expiração ou reapresentação da palavra? Quantas?

**Unidade e limite:** o desafio exige uma letra inicial, não a palavra completa. Teclas de controle ignoradas pela validação não devem ser contadas como erro pedagógico.

**Base local:** `monster_typer I/main.js`.

---
