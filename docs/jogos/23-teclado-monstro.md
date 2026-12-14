# Ficha do jogo — Teclado Monstro

> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.
> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.

## Identificação

- **Pasta:** `monster_typer II/` (entrada: `index.html`; URL pública, nunca renomear)
- **Stack:** Vanilla JS
- **Arquivos do jogo:** `index.html`, `main.js`
- **Scripts carregados (em ordem):** `https://cdn.tailwindcss.com` → `../utils/visual-manifest.js` → `../utils/visual-assets.js` → `../utils/audio.js` → `../utils/score.js` → `../utils/elapsed.js` → `../utils/progress.js` → `../utils/stars.js` → `../utils/result.js` → `main.js`
- **Arte (utils/visual-manifest.js):** capa `HY-MonstroTecla.png`; objetos da capa/trilhas: alien → HY-Alienigena.png; keyboard → HY-Teclado.png
- **Documentação completa (escrita a partir do código):** `docs/jogos/documentacao/23-teclado-monstro.md` — leia antes de mudar o jogo
- **Fontes desta ficha:** jogos-mecanicas.md:425, jogos-pedagogia.md:490, telemetria.md:642

## Mecânica e implementação

> Antigo **Monster Typer II**. A pasta `monster_typer II/`, o slug da API `monster-typer-ii` e a chave de estrelas `monster-typer-2` foram mantidos.

**Pasta:** `monster_typer II/`
**Stack:** Vanilla JS
**Categoria de conteúdo:** Português — transcrição de palavras
**Estrutura ativa:** 12 trilhas × 5 palavras fixas

#### Mecânica e comportamento atuais

Captura teclas e avança letra a letra com cronômetro por palavra. Pontuação positiva ocorre na conclusão da palavra, negativa na tecla incorreta registrada. Usa `HY.stars` e contador próprio `mt2_unlockedTracks` em `localStorage`. O banco contém grafias `MACA`, `BALAO` e `AGUA`; não presumir acentuação ortográfica correta.

**Fontes locais:** `main.js` (`TRACKS`, `wordComplete`).

---

## Pedagogia

> Antigo **Monster Typer II**. A pasta `monster_typer II/`, o slug da API `monster-typer-ii` e a chave de estrelas `monster-typer-2` foram mantidos.

**Entrada sugerida:** 1º–3º ano, com domínio operacional do teclado.

**Benefícios e avaliação:** transcrever palavras mantendo a ordem das letras e monitorar correspondências entre modelo e tecla. Pode favorecer familiaridade com sequências gráficas; não equivale a escrita espontânea.

**Progressão efetiva:** 12 listas fixas de cinco palavras; as primeiras incluem muitas palavras de quatro letras, mas listas posteriores voltam a palavras curtas. Não há crescimento regular. O timer reinicia a apresentação após expirar, sem ser necessariamente contabilizado como erro padrão.

**Indicadores individuais:**

- **[E] Precisão de teclas por posição e extensão da palavra**, unidade: tentativa de letra.
- **[E] Palavras completadas sem erro e sem reinício ÷ palavras iniciadas**.
- **[E] Reinícios por tempo esgotado por palavra**, para distinguir conclusão assistida por repetição de execução contínua.

**Erro de conteúdo:** há entradas como AGUA e BALAO sem os acentos convencionais. Corrigir antes de usar o jogo como modelo ortográfico ou indicador de acentuação.

**Base local:** `monster_typer II/main.js`.

## Telemetria (indicadores específicos)

**Dados do desafio**

- Qual palavra-modelo foi apresentada, sua extensão e sequência de caracteres?
- Qual prazo e posição inicial de digitação estavam ativos?
- A grafia do banco está revisada? Quais acentos seriam esperados na grafia convencional?

**Dados da tentativa**

- Qual posição estava sendo preenchida, qual caractere era esperado e qual tecla foi digitada?
- A letra foi aceita? Qual posição e trecho já haviam sido completados?
- Qual o tempo entre início/reapresentação e cada tentativa de letra?
- Houve expiração e reinício da mesma palavra? Registrar nova apresentação ligada ao item original.
- A palavra foi concluída sem erro e sem reinício ou após correções?

**Unidade e limite:** a tentativa é por letra e a conclusão por palavra. Preservar a grafia efetivamente usada para distinguir erro do jogador de erro do banco (`MACA`, `BALAO`, `AGUA`).

**Base local:** `monster_typer II/main.js`.

---
