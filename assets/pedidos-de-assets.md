# Pedidos de assets visuais — Hello Yotta Games

Atualizado em 14/12/2026.

Esta lista é para a LLM responsável por criar os assets da Hello Yotta. Ela traz as ilustrações que os jogos de `games.helloyotta.com` precisam e que ainda não existem na biblioteca, ou que existem com um desenho que não serve à cena. Exemplo: na Matemática Pirata o navio é um cruzeiro moderno, e o jogo pede um galeão pirata dos séculos XV–XVII.

Cada pedido diz onde a imagem aparece, o que está errado hoje e o que desenhar. Quando um asset ficar pronto, salve o PNG em `assets/image/Assets/` com o nome indicado e marque o item como entregue (`- [x]`). A troca nos jogos é feita depois, no repositório dos jogos.

## Regras de entrega (valem para todos os pedidos)

- **Estilo:** o mesmo dos `HY-*.png` já existentes em `assets/image/Assets/`, que é o cartoon "kawaii sticker" da Hello Yotta. Use formas gordinhas e arredondadas e contorno marrom-chocolate `#5A2A10` (nunca preto), grosso por fora e fino por dentro. As cores são chapadas, quentes e levemente pastel, com sombra cel em 2 tons e brilho branco no alto à esquerda. A luz vem de cima-esquerda. Não use sombra no chão, gradiente forte nem textura realista.
- **Rostos:** olhos grandes e brilhantes, bochechas rosadas e sorriso pequeno, em personagens, animais e objetos "vivos". Não ponha rosto em objeto quando ele atrapalhar a pista do exercício (ex.: número, balança, forma geométrica).
- **Arquivo:** PNG RGBA com fundo transparente. O objeto fica centralizado, com cerca de 5% de margem e sem chão, moldura ou texto solto. Tamanhos: objetos e animais 300×300; personagens de corpo inteiro 150×250; peças grandes ou detalhadas 512×512.
- **Nome:** `HY-` + nome em PascalCase em português, sem acento (ex.: `HY-NavioPirata.png`). Variações levam sufixo com hífen (ex.: `HY-Esfinge-Feliz.png`).
- **Leitura em tamanho pequeno:** muitas peças aparecem com 40–80 px na tela. A silhueta precisa ser reconhecível nesse tamanho, com poucos detalhes finos.
- **Pistas pedagógicas:** quando o pedido diz "precisa mostrar X" (quantidade de patas, número, forma), isso é obrigatório. A criança responde olhando para o desenho.

### Base de estilo para o prompt do gerador de imagem

Inclua no início de cada prompt e anexe 2–3 PNGs de referência da mesma categoria, indicados em cada pedido.

```
Cute kawaii children's game sticker illustration, chibi proportions, rounded chubby shapes.
Thick uniform dark chocolate-brown outline (#5A2A10, never black), thinner brown inner lines.
Flat saturated warm pastel colors with simple two-tone cel shading and a soft white highlight on the upper left; light from the top left.
No cast shadow, no gradient background, no realistic texture, no 3D render, no text unless specified.
Single isolated subject, centered, small empty margin, transparent background (or plain pure white if transparency is not available). Square image.
Match exactly the style of the attached reference images.
```

---

## Prioridade 1 — desenho errado para a cena (substituir)

### - [ ] `HY-BoteRemo.png` — bote a remo de madeira (300×300)
- **Onde:** Matemática Pirata (emblema da trilha 7).
- **Hoje:** usa `HY-Barco.png`, um barquinho de brinquedo moderno, azul e branco, com boias.
- **Desenhar:** bote pequeno de madeira, com dois remos cruzados, visto em três-quartos, no tom das peças piratas.
- **Referências:** `HY-Barril.png`, `HY-Caixote.png`, `HY-BauTesouro.png`.

### - [ ] `HY-TorreCastelo.png` — torre de pedra de castelo (300×300)
- **Onde:** Defesa do Castelo Matemático (torre do castelo) e Matemática Pirata (torre de vigia, emblema da trilha 10).
- **Hoje:** usa `HY-Torre.png`, uma casinha-torre de reboco branco com telhado azul, que parece um farol de vila.
- **Desenhar:** torre medieval de pedra cinza-bege com ameias no topo, janela em arco, porta de madeira e bandeirola vermelha. Deve combinar com `HY-Castelo.png`.
- **Referências:** `HY-Castelo.png`, `HY-Coluna.png`.

### - [ ] `HY-Balanca.png` — balança de dois pratos (300×300)
- **Onde:** capa da Balança da Descoberta.
- **Hoje:** usa `HY-Cesta.png`, porque não há balança na biblioteca.
- **Desenhar:** balança de dois pratos em equilíbrio, com coluna central e travessão dourados e pratos rasos vazios. Sem rosto, porque o objeto é pista do jogo de comparação.
- **Referências:** `HY-Trofeu.png` (dourado), `HY-Prato.png`, `HY-Ampulheta.png`.

### - [ ] `HY-BolaDeCristal.png` — bola de cristal (300×300)
- **Onde:** capa do Qual é o Próximo (jogo de padrões e sequências; o emoji original é 🔮).
- **Hoje:** usa `HY-Prisma.png`, um prisma geométrico roxo que confunde com as peças de forma do jogo.
- **Desenhar:** bola de cristal lilás-azulada, translúcida, com brilhos e estrelinhas dentro, sobre base de madeira dourada.
- **Referências:** `HY-Cristal.png`, `HY-Pocao.png`, `HY-VarinhaMagica.png`.

### - [ ] `HY-Boi.png` — boi (300×300)
- **Onde:** banco de palavras (palavra BOI), usado em jogos de Português.
- **Hoje:** usa `HY-Bisao.png`, um bisão peludo que não representa o boi da fazenda.
- **Desenhar:** boi de fazenda brasileiro, corpo inteiro em três-quartos, pelagem branca ou bege com chifres curtos e corcova leve (tipo nelore), sorridente.
- **Referências:** `HY-Vaca.png`, `HY-Cavalo.png`, `HY-Ovelha.png`.

### - [ ] `HY-Dente.png` — dente (300×300)
- **Onde:** banco de palavras (palavra DENTE).
- **Hoje:** usa `HY-EscovaDentes.png`; a criança vê uma escova e não um dente.
- **Desenhar:** um dente molar branco e brilhante com rostinho feliz.
- **Referências:** `HY-Coco.png` (forma), `HY-happy.png`, `HY-EscovaDentes.png`.

### - [ ] `HY-Horta.png` — canteiro de horta (300×300)
- **Onde:** banco de palavras (palavra HORTA).
- **Hoje:** usa `HY-Canteiro.png`, que em tamanho pequeno vira um retângulo marrom sem leitura.
- **Desenhar:** canteiro de terra com bordas de madeira, de três-quartos, com folhas de cenoura, pés de alface e uma plaquinha sem texto.
- **Referências:** `HY-Cenoura.png`, `HY-Milho.png`, `HY-Canteiro.png`.

### - [ ] `HY-DiscoVoador.png` — disco voador (300×300)
- **Onde:** Mercado Alien (nave da capa e da transição; o emoji original é 🛸).
- **Hoje:** usa `HY-Foguete.png`. A `HY-espaco_nave.png` existente fica ilegível em tamanho pequeno.
- **Desenhar:** disco voador clássico com cúpula de vidro, luzes coloridas na borda e um pequeno feixe de luz opcional, nas cores do `HY-Alienigena.png`.
- **Referências:** `HY-Alienigena.png`, `HY-Satelite.png`, `HY-Foguete.png`.

---

## Prioridade 2 — assets que faltam (hoje o jogo mostra emoji ou nada)

### - [ ] `HY-Uva.png` — cacho de uvas (300×300)
- **Onde:** banco de palavras (palavra UVA) e cartaz da letra U em Maiúsculo vs Minúsculo, que hoje usa "Urso" por falta da uva.
- **Desenhar:** cacho de uvas roxas com folha verde e cabinho, sem rosto.
- **Referências:** `HY-Cereja.png`, `HY-Morango.png`, `HY-Pera.png`.

### - [ ] `HY-Ilha.png`, `HY-IlhaAreia.png`, `HY-IlhaGrama.png` — ilhas (512×512)
- **Onde:** Matemática Pirata (as duas ilhas do cenário) e Mapa da Ilha do Tesouro.
- **Hoje:** as palmeiras flutuam sem chão, e a ilha usa `HY-MapaTesouro.png`.
- **Desenhar:** `HY-IlhaAreia` é uma faixa de areia arredondada vista de três-quartos, sem nada em cima, para servir de chão. `HY-IlhaGrama` é igual, com grama no topo e borda de areia. `HY-Ilha` é a ilhota completa, com areia, uma palmeira e uma pedrinha. Sem água ao redor.
- **Referências:** `HY-Palmeira.png`, `HY-PedraRio.png`, `HY-Coco.png`.
- Já existe uma versão em SVG feita em código em `assets/image/others/` (`HY-Ilha.svg`, `HY-IlhaAreia.svg`, `HY-IlhaGrama.svg`). Pode servir de rascunho de forma, mas o pedido é o PNG no estilo da biblioteca.

### - [ ] `HY-Numero-0.png` … `HY-Numero-9.png` — algarismos (300×300)
- **Onde:** banco de palavras (TRÊS), jogos de Matemática.
- **Hoje:** só existe `HY-Numero.png`, que desenha um 8. Por isso a palavra TRÊS mostra emoji.
- **Desenhar:** os 10 algarismos no mesmo estilo do `HY-Numero.png` existente (número gordinho de chocolate com brilho e estrelinhas), um arquivo por número. Sem rosto, porque o número é a resposta.
- **Referências:** `HY-Numero.png`.

### - [ ] `HY-Matematica.png` — símbolo de matemática (300×300)
- **Onde:** banco de palavras (MATEMÁTICA).
- **Desenhar:** quatro bloquinhos arredondados com os sinais + − × ÷, agrupados em 2×2, em cores primárias suaves.
- **Referências:** `HY-Calculadora.png`, `HY-Dado.png`.

### - [ ] `HY-Rapido.png` — ideia de "rápido" (300×300)
- **Onde:** banco de palavras (RÁPIDO); a Galáxia dos Opostos também trabalha RÁPIDO × LENTO.
- **Desenhar:** coelho correndo em perfil com linhas de velocidade amarelas e nuvenzinha de poeira. Se for fácil, faça também o oposto `HY-Lento.png`: uma tartaruga andando com caracol de "zzz" ou trilha pontilhada.
- **Referências:** `HY-Coelho.png`, `HY-Tartaruga.png`, `HY-PeBatendo.png` (linhas de movimento).

### - [ ] `HY-Concavo.png` — forma côncava (300×300)
- **Onde:** banco de palavras (CÔNCAVO), palavras com acento circunflexo.
- **Desenhar:** meio-cilindro oco (calha) ou tigela cortada ao meio, mostrando claramente a curva para dentro. Use uma cor sólida, sem rosto, com o lado de dentro mais escuro para destacar a concavidade.
- **Referências:** `HY-Cilindro.png`, `HY-Tigela.png`, `HY-Cubo.png`.

---

## Prioridade 3 — variações e expressões

### - [ ] `HY-Esfinge-Feliz.png` e `HY-Esfinge-Sugando.png` — expressões da esfinge (512×512)
- **Onde:** Enigmas da Esfinge. A esfinge reage às respostas: fica feliz no acerto e, no erro, abre a boca e puxa o aventureiro com um redemoinho.
- **Hoje:** usa só `HY-Esfinge.png` (expressão neutra-sorridente) nos três estados.
- **Desenhar:** a mesma esfinge, com a mesma pose, tamanho e enquadramento do `HY-Esfinge.png`, para as imagens se sobreporem sem pular. Só o rosto muda. `-Feliz` tem olhos fechados em arco e sorriso aberto. `-Sugando` tem boca aberta em "O" grande e bochechas infladas, como quem aspira. A boca fica no mesmo lugar da original (cerca de 43% da largura e 42% da altura da imagem), porque a animação do redemoinho mira nesse ponto.
- **Referências:** `HY-Esfinge.png` (obrigatória), `HY-Emote-Medo.png`.

### - [ ] `HY-Formiga-Perfil.png` e `HY-Joaninha-Perfil.png` — insetos com 6 patas visíveis (300×300)
- **Onde:** Contando as Patas, onde a criança conta as patas na figura.
- **Hoje:** `HY-Formiga.png`, `HY-Inseto-Joaninha.png`, `HY-Abelha.png` e `HY-Inseto-Libelula.png` mostram só 4 ou 5 patas. Por isso, para 6 patas o jogo usa apenas o mosquito.
- **Desenhar:** formiga e joaninha de perfil, um pouco de cima, com **exatamente 6 patas, todas separadas e visíveis** (3 de cada lado, sem uma esconder a outra).
- **Referências:** `HY-Mosquito.png` (patas bem separadas), `HY-Formiga.png`, `HY-Inseto-Joaninha.png`.
- O `HY-Aranha.png` existente mostra as 8 patas e já pode ser usado para o nível de 8 patas, sem pedido novo.

### - [ ] `HY-Zumbi2.png` e `HY-Zumbi3.png` — variações de zumbi (300×300)
- **Onde:** Defesa do Castelo Matemático, onde três zumbis avançam em fila.
- **Hoje:** os três são o mesmo `HY-Zumbi.png`.
- **Desenhar:** mesmo estilo e tamanho do `HY-Zumbi.png`, ainda simpáticos. `HY-Zumbi2` é uma menina zumbi de cabelo ruivo em marias-chiquinhas e vestido rasgado. `HY-Zumbi3` é um menino zumbi de boné virado e camiseta listrada.
- **Referências:** `HY-Zumbi.png`, `HY-Menina1.png`, `HY-Menino.png`.

---

## Prioridade 4 — refinamentos do banco de palavras (opcional)

Hoje estas palavras usam uma imagem aproximada. Elas funcionam, mas ganham clareza com arte própria (300×300 cada):

- [ ] `HY-Lago.png`: lago pequeno com margem de grama e uma vitória-régia. Hoje usa `HY-VitoriaRegia.png`.
- [ ] `HY-Lata.png`: lata de conserva inteira, sem amassar. Hoje usa a lata amassada do lixo.
- [ ] `HY-Pua.png`: pua (verruma de mão, com cabo em T). Hoje usa `HY-Furadeira.png`.
- [ ] `HY-Jovem.png`: adolescente de corpo inteiro (150×250), diferente das crianças `HY-Menino`/`HY-Menina*`.
- [ ] `HY-Vento.png`: nuvem soprando com linhas de vento e folhinhas voando. Hoje usa `HY-Moinho.png`.

---

## Cenário de Balança da Descoberta — referências criadas em estado de exceção (14/12/2026)

Referências vetoriais desenhadas pelo agente `hy-arte` durante o estado de exceção à regra 1 (`docs/agentes.md`). Servem de guia de composição; a versão definitiva deve ser gerada pela LLM de assets e substituir o PNG de mesmo nome.

### - [ ] `HY-Cenario-Mercado-Fundo.png` — fundo de mercado em tela cheia (1920×1080)
- **Onde aparece:** fundo da tela de jogo de Balança da Descoberta (`background-size: cover`, também em celular retrato, que mostra só a faixa central de ~600 px).
- **Referência criada:** `assets/image/Assets/HY-Cenario-Mercado-Fundo.svg` (+ `.png` renderizado).
- **O que desenhar:** parede creme de mercado com toldo listrado rosa/creme no topo, três prateleiras de madeira cheias de frutas, caixas, potes, garrafas, latas e caixas de leite; piso de lajotas embaixo. Cores suaves e dessaturadas, centro um pouco mais claro e vazio, onde ficam a balança e os cartões. Sem texto. Fundo opaco.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, front view of a cozy grocery store wall: pastel pink and cream striped awning along the top, three long wooden shelves full of cute products (red apples, oranges, banana bunches, cardboard boxes, jam jars, glass bottles, cans, milk cartons), light tiled floor at the bottom. Thick soft dark-brown outlines, flat pastel colors with gentle shading, kawaii, low saturation and high brightness so foreground UI stands out, the center area lighter and less busy, no text, no characters, no logos.` + base de estilo.
- **Referências de estilo:** `HY-Mercado.png`, `HY-BancadaH.png`.

### - [ ] `HY-Cenario-Mercado-Bancada.png` — balcão de mercado sob a balança (1600×420)
- **Onde aparece:** logo abaixo da balança, como se a sustentasse.
- **Referência criada:** `assets/image/Assets/HY-Cenario-Mercado-Bancada.svg` (+ `.png`, fundo transparente).
- **O que desenhar:** balcão largo em vista frontal: tampo de mármore claro (borda arredondada, um pouco mais largo que a frente) e frente de madeira com 4 painéis e rodapé escuro. A face de cima do tampo fica entre 9,5% e 26% da altura (apoio da balança em ~10%). Fundo transparente.
- **Prompt:** `Flat 2D cartoon sticker-style asset, wide front view of a grocery store counter: light marble countertop slightly wider than the body, warm wooden front with four rounded panels and a darker baseboard, thick dark-brown outline, flat colors with soft shading, kawaii, transparent background, no text, no objects on top.` + base de estilo.
- **Referências de estilo:** `HY-BancadaH.png`, `HY-Mercado.png`.

### - [ ] `HY-Cenario-Mercado-Balcao-Tile.png` — módulo de balcão repetível na horizontal (800×420)
- **Onde aparece:** sob a balança, repetido com `repeat-x` para formar um balcão contínuo de largura total (substitui a bancada única, que deixava frestas entre as cópias).
- **Referência criada:** `assets/image/Assets/HY-Cenario-Mercado-Balcao-Tile.svg` (+ `.png`, fundo transparente acima do tampo). Teste com 4 repetições no Chrome headless: sem fresta nem degrau.
- **O que desenhar:** tampo de mármore de borda a borda (sem cantos arredondados nas laterais, veios que continuam na emenda), frente de madeira com 2 gavetas por módulo, meio pilar em cada borda (juntos formam um pilar inteiro na emenda), rodapé escuro contínuo. Mesma paleta e altura da bancada. **Face de cima do tampo em y=40 de 420 = 9,524% da altura**; tampo até 26,2%; rodapé de 84,8% a 94,3%; sombra até 98%.
- **Prompt:** `Flat 2D cartoon sticker-style seamless horizontal tile of a grocery store counter, front view: light marble countertop running edge to edge with no rounded side corners, veins that continue across the seam, warm wooden front with two rounded drawer panels and a half wooden pillar at each side edge, continuous darker baseboard, thick dark-brown outline, flat colors with soft shading, transparent background, no text.` + base de estilo.
- **Referências de estilo:** `HY-Cenario-Mercado-Bancada.svg`, `HY-BancadaH.png`.

## Combinando Sorvete (sorveteria): referências criadas em estado de exceção (14/12/2026)

Referências vetoriais do `hy-arte`. A versão definitiva, gerada pela LLM de assets, substitui o PNG de mesmo nome e mantém as mesmas proporções.

### - [ ] `HY-Sorvete-Cone.png`: casquinha vazia (300×360)
- **Referência criada:** `assets/image/Assets/HY-Sorvete-Cone.svg` (+ `.png` transparente). Waffle laranja com grade, aro superior plano de y=14 a 52 (3,9% a 14,4% da altura), largura do aro 6% a 94%.
- **Prompt:** `Flat 2D cartoon sticker-style asset, empty waffle ice cream cone with a flat rounded rim on top, golden waffle grid, thick dark-brown outline, soft shading, transparent background, no ice cream, no text.` + base de estilo.
- **Referência de estilo:** `HY-Sorvete.png`.

### - [ ] `HY-Sorvete-Bola.png`: bola de sorvete neutra para colorir (300×260)
- **Referência criada:** `HY-Sorvete-Bola.svg` (+ `.png`) e a máscara `HY-Sorvete-Bola-Mascara.svg` (silhueta sólida, mesmo viewBox 300×260).
- **O que desenhar:** a bola de `HY-Sorvete.png` com a borda derretida embaixo, quase branca (#fafafa), sombra em cinza (#cfcfcf), brilhos brancos e contorno marrom-escuro. Precisa ficar em tons neutros: o jogo colore por sabor.
- **Como colorir:** num contêiner com `isolation:isolate`, uma camada `background:<cor do sabor>` com `mask: url(HY-Sorvete-Bola-Mascara.svg) center/100% 100% no-repeat`, e por cima o PNG da bola com `mix-blend-mode:multiply`. A máscara não funciona por `file://` (CORS): use Live Server ou um data URI.
- **Encaixe:** bola com a mesma largura do cone; altura da bola = 86,67% da largura. Bola 1: `top = topo do cone − 70% da altura da bola` (os 30% de baixo, com os pingos, cobrem o aro). Bola 2: `top = top da bola 1 − 70% da altura da bola` (sobrepõe 30% da de baixo; vem depois no DOM).
- **Prompt:** `Flat 2D cartoon sticker-style asset, single ice cream scoop with dripping melted bottom edge, neutral near-white color with light grey shading and white glossy highlights, thick dark-brown outline, transparent background, no cone, no text.` + base de estilo.

### - [ ] `HY-Cenario-Sorveteria-Fundo.png`: fundo de sorveteria (1920×1080)
- **Referência criada:** `HY-Cenario-Sorveteria-Fundo.svg` (+ `.png` opaco). Parede listrada rosa pastel, toldo rosa/creme, prateleira com potes e copinhos à esquerda, quadro de sabores sem texto à direita, rodapé rosa e piso xadrez menta. Centro limpo e mais claro. Com `cover` em retrato aparecem o toldo e a parede.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, front view of a cute ice cream parlor wall: pastel pink striped wallpaper, pink and cream scalloped awning on top, shelves with jars and cups on the left, a flavor board with little cone icons on the right, mint checkered floor, thick soft dark-brown outlines, pastel low-saturation colors, clean lighter center, no text, no characters.` + base de estilo.

### - [ ] `HY-Cenario-Sorveteria-Balcao-Tile.png`: vitrine repetível em X (800×420)
- **Referência criada:** `HY-Cenario-Sorveteria-Balcao-Tile.svg` (+ `.png`, transparente acima do tampo). Tampo creme, vitrine de vidro com 6 potes coloridos por módulo, frente rosa com babado, rodapé pink. Testado com 4 repetições: sem emenda visível.
- **Medidas:** face de cima do tampo em y=40 de 420 (**9,524%**); tampo até 20%; vidro de 20% a 57%; rodapé de 84,8% a 94,3%.
- **Prompt:** `Flat 2D cartoon sticker-style seamless horizontal tile of an ice cream shop display counter, front view: cream countertop edge to edge, glass display with colorful ice cream tubs, pastel pink front with scalloped trim, hot pink baseboard, thick dark-brown outline, transparent background, no text.` + base de estilo.

### - [ ] `HY-Cenario-Palacio-Cristal-Fundo.png`: fundo de palácio de cristal para Espelho Mágico (1920×1080)
- **Referência criada:** `HY-Cenario-Palacio-Cristal-Fundo.svg` (+ `.png` opaco). Interior original de palácio de cristal: teto lilás com pingentes de cristal, colunas facetadas azul-gelo e lilás, arcos claros na parede do fundo, feixes de luz vindos do alto, aglomerados de cristais azul-gelo/ciano/lilás/branco nas laterais e nos cantos da frente, piso de cristal espelhado (reflexos dos cristais) e brilhos (sparkles). Centro limpo e claro para o painel. Contornos em #48076a.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, interior of an original crystal palace hall: translucent ice-blue, cyan, lilac and white crystal clusters growing from the floor and sides, faceted crystal columns, soft light rays from above, glossy mirrored crystal floor with reflections, small white sparkles, thick dark-purple (#48076a) outlines, soft pastel colors (#cfeefc, #7fd8f0, #c9b6f5), clean bright empty center, details only near the edges, no text, no characters, not based on any film or franchise.` + base de estilo.
- **Referência de estilo:** `HY-Cenario-Fabrica-Fundo.png`, `HY-Cenario-Sorveteria-Fundo.png`.

## Para conferir antes de entregar

1. Coloque o PNG novo ao lado de 3 assets existentes da mesma categoria. Ninguém deve perceber qual é o novo.
2. Reduza para 48 px e confira se ainda dá para saber o que é.
3. Em pedidos com pista (patas, número, forma), confira a pista em tamanho pequeno.
4. Confira que o fundo é transparente e que não há sombra no chão.

## Ícones Aumentar/Diminuir e baldes de tinta (14/12/2026, estado de exceção)

- [x] `HY-Icone-Aumentar.png` — ícone enviado pelo usuário (bonecos crescendo da esquerda para a direita), normalizado 512x512 transparente. Origem pequena (~60 px), ficou ampliada e suave; pedir versão vetorial/maior se a nitidez incomodar.
- [x] `HY-Icone-Diminuir.png` — ícone enviado pelo usuário (grande para pequeno), mesma normalização e mesma ressalva.
- [x] `HY-Balde-Tinta-Azul.png` (#3b6fd8), `HY-Balde-Tinta-Vermelha.png` (#ff3041), `HY-Balde-Tinta-Amarela.png` (#ffd400) — referência desenhada em SVG (fonte `HY-Balde-Tinta-*.svg` na mesma pasta): balde metálico chibi com rosto kawaii, tinta escorrendo da borda (~40–50% do corpo), poça no chão e pincel apoiado com a ponta da mesma cor; contorno marrom #5A2A10. 512x512 transparente. Prompt para versão definitiva: "cute chibi metal paint bucket with kawaii face, glossy {color} paint dripping from the rim covering half the bucket, a wooden paintbrush leaning in with {color}-wet bristles, thick dark brown outline, flat cel shading, sticker style, transparent background". Refs: `HY-Pincel.png`, `HY-PaletaDeTintas.png`.

## Fábrica das Formas: cenário de fábrica (14/12/2026, estado de exceção)

### - [x] `HY-Cenario-Fabrica-Fundo.png`: interior de fábrica (1920×1080)
- **Referência criada:** `HY-Cenario-Fabrica-Fundo.svg` (+ `.png` opaco). Parede lilás-acinzentada em painéis, viga treliçada no teto com faixa amarela, 4 janelas altas arredondadas nas laterais, engrenagens pastel (lilás, amarela, menta), duas luminárias laranja, cano azul à esquerda e cano rosa com manômetro à direita, piso cinza-lilás com faixa de segurança. Centro liso e mais claro (brilho radial).
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, front view of a cute factory interior wall: soft lilac-gray paneled wall, truss ceiling beam with yellow stripe, tall rounded windows on the sides, pastel gears, orange hanging lamps, blue and pink pipes with a pressure gauge, gray floor with yellow hazard stripe, thick soft dark-brown outlines, pastel low-saturation colors, clean lighter center, no text, no characters.` + base de estilo.

### - [x] `HY-Cenario-Fabrica-Esteira-Tile.png`: esteira repetível em X (800×200)
- **Referência criada:** `HY-Cenario-Fabrica-Esteira-Tile.svg` (+ `.png`, transparente acima da lona e entre as pernas). Lona escura com faixas, 16 roletes por módulo, viga amarela com listras de segurança, pernas cinza a cada 400 px e travessa. Testado com 3 repetições: sem emenda.
- **Medidas:** topo da lona em y=30 de 200 (**15%**); lona até 28%; roletes 28% a 48%; viga amarela 48% a 63%; pernas até o fim.
- **Prompt:** `Flat 2D cartoon sticker-style seamless horizontal tile of a factory conveyor belt, front view: dark belt with light segments, row of round rollers, yellow beam with hazard stripes, gray metal legs, thick dark-brown outline, transparent background, no text.` + base de estilo.

### - [x] `HY-Fabrica-Braco-Robo.png`: braço robótico (512×512, transparente)
- **Referência criada:** `HY-Fabrica-Braco-Robo.svg` (+ `.png`). Pende de uma placa cinza no alto (encosta na borda superior), dois segmentos laranja #ffa800 com rostinho kawaii, articulações cinza, garra aberta apontando para baixo (ponta da garra em ~93% da altura, x≈60%).
- **Prompt:** `Flat 2D cartoon sticker-style cute robotic arm hanging from a ceiling mount, orange segments with gray joints and an open gray claw pointing down, small kawaii face, thick dark-brown outline, transparent background, no text.` + base de estilo.

## Galáxia Geométrica: cenário espacial (15/12/2026, estado de exceção)

### - [x] `HY-Cenario-Espaco-Fundo.png`: espaço sideral fofo (1920×1080, opaco)
- **Referência criada:** `HY-Cenario-Espaco-Fundo.svg` (+ `.png` opaco). Degradê #0b1030→#2a1458, nebulosas suaves rosa/azul nos cantos, estrelas de vários tamanhos e brilhos ✦ amarelo-claro com contorno. Planeta rosa-salmão (#ff9f8f) com anel amarelo-claro (#ffe680) e rostinho (canto sup. esquerdo; trocado do lilás para não confundir com o círculo lilás do jogo), lua com crateras (sup. direito), cometa amarelo com cauda (topo), planeta azul-céu pequeno (direita), planeta laranja grande com rostinho saindo pelo canto inf. direito, planeta rosa com rostinho (inf. esquerdo), satélite com painéis azuis (inferior). Centro escurecido (vinheta radial) e limpo, sem verde-menta, lilás ou ciano no meio.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, cute outer space: deep navy-to-purple gradient sky, soft nebula clouds, many small stars and four-point sparkles, kawaii pastel planets with tiny faces (salmon ringed planet with pale yellow ring, orange planet, pink planet, small sky-blue planet), cratered moon, comet with tail, small satellite, all elements around the edges and corners, dark clean empty center, thick dark outlines, no text.` + base de estilo.

## Galáxia Geométrica: formas geométricas como PNG (pedido do usuário, 21/12/2026) — PENDENTE

Hoje o jogo desenha as formas em SVG inline (`Galáxia da Matemática/geometry-core.js`, `SHAPES` + `PALETTE`, borda branca). Devem virar PNGs Hello Yotta. A forma é pista pedagógica: as proporções precisam ser geometricamente corretas e reconhecíveis (48 px incluído). NENHUMA forma tem rosto (rosto atrapalha a leitura da geometria). Todas: 512×512, fundo transparente, sticker kawaii, contorno marrom-escuro grosso (#4a2a1a), leve brilho interno, forma centralizada ocupando ~85% do quadro, sem texto.

**12 formas** (ordem de dificuldade do jogo), cada uma nas **5 cores da paleta** do jogo (o jogo sorteia a cor): Ciano #67e8f9, Rosa #f9a8d4, Amarelo #fde68a, Menta #a7f3d0, Lilás #c4b5fd. Nome: `HY-Forma-<Forma>-<Cor>.png` (Cor = Ciano, Rosa, Amarelo, Menta, Lilas). Total 60 arquivos; prioridade: primeiro todas em Ciano.

| Arquivo base | Forma | Proporção obrigatória |
| --- | --- | --- |
| `HY-Forma-Circulo-*` | Círculo | perfeitamente redondo, 1:1 |
| `HY-Forma-Quadrado-*` | Quadrado | 4 lados e ângulos iguais, 1:1, cantos levemente arredondados |
| `HY-Forma-Triangulo-*` | Triângulo | isósceles, ponta para cima, base larga (~82×76) |
| `HY-Forma-Retangulo-*` | Retângulo | deitado, ~88×46 (quase 2:1), claramente diferente do quadrado |
| `HY-Forma-Oval-*` | Oval | elipse deitada, ~88×54, sem pontas |
| `HY-Forma-Losango-*` | Losango | vertical, 4 lados iguais, ~58 de largura × 90 de altura, pontas em cima/baixo/lados |
| `HY-Forma-Estrela-*` | Estrela | 5 pontas, ponta para cima, simétrica |
| `HY-Forma-Trapezio-*` | Trapézio | base maior embaixo (88) e menor em cima (44), altura ~60, lados iguais |
| `HY-Forma-Pentagono-*` | Pentágono | regular, 5 lados iguais, ponta para cima |
| `HY-Forma-Hexagono-*` | Hexágono | regular, 6 lados iguais, ponta para cima |
| `HY-Forma-Heptagono-*` | Heptágono | regular, 7 lados iguais, ponta para cima |
| `HY-Forma-Octogono-*` | Octógono | regular, 8 lados iguais (como placa de pare, sem texto) |

Observação: não há formas 3D no jogo.

- **Prompt (um por forma/cor, trocar SHAPE e COLOR):** `Flat 2D cartoon sticker-style game asset: a single perfectly geometric SHAPE (exact proportions: PROPORTION), filled with flat pastel COLOR (hex), thick dark-brown outline (#4a2a1a), subtle soft inner highlight, no face, no eyes, no text, centered, fills about 85% of a square 512x512 canvas, transparent background, clean sharp edges, consistent line thickness.` + base de estilo (skill hy-asset-style).
- Conferir: todos os lados/ângulos iguais nas regulares; retângulo e oval nunca confundidos com quadrado/círculo; legível a 48 px.

## Enigmas da Esfinge — tematização Egito (15/12/2026, estado de exceção)

### - [x] `HY-Cenario-Egito-Fundo.png`: Egito antigo ao entardecer (1920×1080, opaco)
- **Referência criada:** `HY-Cenario-Egito-Fundo.svg` (+ `.png`). Céu pêssego→creme, sol grande à direita, nuvens, duas pirâmides de cada lado, casas de adobe à esquerda, obelisco e templo com colunas à direita, dunas, rio Nilo azul cruzando a parte de baixo com barquinho à vela e palmeiras nas bordas. Centro liso e mais claro (brilho radial) para o painel.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, ancient Egypt at warm late afternoon: big soft sun, peach sky, desert dunes, pyramids on both sides, small adobe houses, a temple with columns and an obelisk, the blue Nile river crossing the foreground with palm trees and a small sailing boat, thick soft dark-brown outlines, pastel low-saturation colors, clean lighter center, no text, no characters.` + base de estilo.

### - [x] `HY-Esfinge-Brava.png` e `HY-Esfinge-Brava-Boca-Aberta.png` (300×300, transparentes)
- **Como foi feito:** derivadas de `HY-Esfinge.png` (mesma pose, enquadramento, paleta e traço): rosto original repintado na cor da pele e olhos/sobrancelhas/boca redesenhados em SVG por cima (olhos semicerrados com pálpebra inclinada e sobrancelhas grossas em V; bochechas mantidas). Brava: boca fechada em arco para baixo. Boca aberta: oval escura com contorno marrom e língua rosa.
- **Centro da boca aberta:** (108, 137) px em 300×300, ou seja **x 36%, y 45,7%** (raio ≈ 15×14 px, cerca de 5% da largura).
- **Prompt (para versão definitiva):** `Same cute golden kawaii sphinx lying down, blue/yellow striped nemes, identical pose and framing, but angry: furrowed thick brows, half-lidded eyes, [closed frowning mouth | wide open dark round mouth as if sucking something in], rosy cheeks, thick dark-brown outline, transparent background.` Referência: `HY-Esfinge.png`.

## Gráfico em Ação: cenário de escritório (15/12/2026, estado de exceção)

### - [x] `HY-Cenario-Escritorio-Fundo.png`: interior de escritório (1920×1080, opaco)
- **Referência criada:** `HY-Cenario-Escritorio-Fundo.svg` (+ `.png` opaco, renderizado no Edge headless). Parede creme com rodameio, janela grande com céu, sol, nuvem e prédios pastel (esquerda), planta em vaso e estante com pastas coloridas (esquerda baixa), luminária pendente amarela no topo central, relógio de parede, mural de cortiça com 5 post-its e quadro branco com gráfico de barras de 4 cores (direita), mesa com computador (gráfico na tela), caneca, gaveteiro e luminária rosa (direita baixa), piso de madeira clara. Centro liso com brilho radial (área do painel). Contorno #4a2c1a.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, front view of a cute cheerful office interior: cream wall, big window with pastel city skyline and sky on the left, small bookshelf with colorful binders and a potted plant, yellow pendant lamp, wall clock, cork board with sticky notes, whiteboard with a hand-drawn bar chart, desk with a computer and pink desk lamp on the right corner, light wooden floor, thick soft dark-brown outlines, pastel low-saturation colors, clean empty lighter center, no text, no characters.` + base de estilo.
- **Refs:** `HY-Cenario-Fabrica-Fundo.png`, `HY-Cenario-Palacio-Cristal-Fundo.png`.

## Laboratório das Poções: cenário de laboratório (15/12/2026, estado de exceção)

### - [x] `HY-Cenario-Laboratorio-Fundo.png`: laboratório de ciências escolar (1920×1080)
- **Referência criada:** `HY-Cenario-Laboratorio-Fundo.svg` (+ `.png` opaco). Parede azul-menta com listras suaves, sanca no teto, duas luminárias amarelas, janela com sol e nuvem e plantinha no parapeito (canto sup. esquerdo), pôster de molécula kawaii, microscópio lilás e suporte com 4 tubos de ensaio pastel na bancada à esquerda; quadro verde com "1 + 1 = 2", "2 + 3 = 5", "H₂O" e átomo (canto sup. direito), duas prateleiras com erlenmeyers, béqueres e balões pastel com bolhinhas, béquer e erlenmeyer na bancada, caderno com lápis; bancada azul-acinzentada e azulejos brancos embaixo. Centro liso e mais claro (brilho radial). Tons pastel para não competir com os frascos vivos do jogo. Contorno #4a2c1a.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, front view of a cute school science lab: soft mint/light-blue striped wall, window with sun and potted plant on the sill, kawaii molecule poster, lilac microscope and pastel test-tube rack on the bench, green chalkboard with simple sums and an atom, wooden shelves with pastel erlenmeyers, beakers and round flasks with tiny bubbles, white tiled lab bench at the bottom, thick soft dark-brown outlines, pastel low-saturation colors, clean empty lighter center, no characters.` + base de estilo.

## HY-Cenario-Espaco-Fundo-2 (Galáxia dos Opostos) — 15/12/2026

- [x] `assets/image/Assets/HY-Cenario-Espaco-Fundo-2.png` (1920x1080) + SVG fonte `HY-Cenario-Espaco-Fundo-2.svg`.
- Variante de `HY-Cenario-Espaco-Fundo.png` (Galáxia Geométrica) para a Galáxia dos Opostos, criada sob o estado de exceção (SVG à mão + render Edge headless). Mesma paleta e contorno `#2a0d3e`; elementos trocados: planeta verde kawaii grande no canto superior esquerdo, planeta lilás com anel turquesa no canto inferior direito, foguete, astronauta pequeno, cometa azul, lua embaixo à esquerda, planetinhas rosa e laranja, nebulosas turquesa/rosa. Faixa central limpa para o painel sólido.

## Mercado Matemágico (loja de conveniência): referência criada em estado de exceção (15/12/2026)

### - [ ] `HY-Cenario-Conveniencia-Fundo.png` — fundo de loja de conveniência em tela cheia (1920×1080)
- **Onde aparece:** fundo da tela de jogo do Mercado Matemágico (`background-size: cover`), com painel sólido por cima no centro.
- **Referência criada:** `assets/image/Assets/HY-Cenario-Conveniencia-Fundo.svg` (+ `.png` opaco, renderizado no Edge headless). Faixa listrada rosa/turquesa no topo, placa laranja "ABERTO 24h" pendurada no centro, dois cartazes (bola rosa e copo de raspadinha), duas geladeiras de bebidas com porta de vidro (esquerda), máquina de raspadinha de 2 sabores sobre armário de madeira, balcão turquesa com caixa registradora lilás ("R$ 0,00"), prateleira de salgadinhos e caixinhas (direita), piso quadriculado creme/azul-claro. Centro limpo com brilho radial. Contorno #4a2c1a.
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, front view inside a cute convenience store: pink and teal striped trim along the top, hanging orange "OPEN 24h" sign in the center, two glass-door drink fridges full of colorful bottles and cans on the left, a two-flavor slushie machine on a wooden cabinet, a teal checkout counter with a pastel cash register, a tall shelf of snack bags and boxes on the right, cream and light-blue checkered floor. Thick soft dark-brown outlines, flat pastel colors with gentle shading, kawaii, low saturation and high brightness, center area clean and lighter for UI, no characters, no logos.` + base de estilo.
- **Referências de estilo:** `HY-Cenario-Mercado-Fundo.png`, `HY-Cenario-Sorveteria-Fundo.png`.

## O Caminho Mais Rápido — vila (15/12/2026, estado de exceção)

- [x] `HY-Cenario-Vila-Fundo.png` (1920x1080) + `.svg` — vila frontal: céu, sol, nuvens, colinas, 6 casinhas coloridas, árvores, cerca branca; centro de grama claro e limpo para o painel do grafo. Render Edge headless.
  - **Prompt:** `Flat 2D cartoon sticker-style background, small village front view: blue sky, sun, clouds, green hills, row of six colorful little houses with triangular roofs, round trees, white picket fence, large clean light-green lawn in the center, thick dark-brown outline, soft flat colors, no text.` + base de estilo.
- [x] `HY-Estrada-Tile.png` (256x64) + `.svg` — tile horizontal repetível de rua: asfalto cinza, calçada bege nas bordas, faixa tracejada creme (traços de 96 px, vãos de 32 px, inclusive na emenda). Para as arestas do grafo. `HY-Estrada.png` existente é em perspectiva (trapézio) e não serve como tile.
  - **Prompt:** `Flat 2D cartoon sticker-style seamless horizontal road tile, top view: grey asphalt, thin beige sidewalk on top and bottom edges, cream dashed center line, thick dark-brown outline on edges, no text.` + base de estilo.
- Assets existentes para o jogo: personagem `HY-Menino.png`, `HY-Menina1/2/3.png`, `HY-MeninoBicicleta.png`; casa de destino `HY-Casa1/2/3.png`; `HY-Tree.png`; `HY-CercaFazenda.png`/`HY-CercaFazendaV.png`.

### - [ ] `HY-Cenario-Quarto-Fundo.png`: fundo de quarto de criança para Organiza Tudo (1920×1080)
- **Referência criada:** `HY-Cenario-Quarto-Fundo.svg` (+ `.png` opaco, render Edge headless). Papel de parede lilás claro com bolinhas e estrelas pastel, meia-parede menta, piso de madeira clara; janela com cortinas rosa à esquerda, cama com edredom azul-claro de bolinhas, criado-mudo com luminária, dois desenhos na parede e bandeirolas no alto, estante com livros e brinquedos (ursinho, bola, pirâmide) à direita, baú de brinquedos lilás e tapete redondo lilás/rosa/menta embaixo. Centro claro e limpo para o painel. Só tons pastel: nada de vermelho, azul ou amarelo puros (cores das caixas do jogo).
- **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, front view of a cute kid's bedroom: pale lilac wallpaper with pastel dots and stars, mint wainscot, light wood floor, window with pink curtains on the left, bed with light-blue polka-dot duvet, nightstand with lamp, kid drawings and bunting on the wall, bookshelf with books and toys on the right, lilac toy chest, round pastel rug, thick soft dark-brown outlines, pastel low-saturation colors (no pure red, blue or yellow), clean lighter center, no text, no characters.` + base de estilo.

## Que Horas São — relojoaria antiga (15/12/2026, estado de exceção)

- [x] `HY-Cenario-Relojoaria-Fundo.png` (1920x1080) + SVG — interior de relojoaria antiga: relógio cuco, relógios de parede (redondo, quadrado, sol dourado), prateleiras com despertador, relógio de mesa e engrenagens, balcão de madeira com vitrines de relógios de bolso, lupa, pinça e chave de fenda; centro limpo para o painel sólido.
- [x] `HY-Relogio-Pendulo.png` (600x1400, fundo transparente) + SVG — relógio de pêndulo de chão em mogno com arco e detalhes dourados, porta de vidro com pêndulo e dois pesos, base com pés. Sem mostrador: abertura circular transparente no topo para sobrepor o mostrador interativo. Centro (300, 330) px = 50% da largura, 23,57% da altura; raio transparente 180 px = 30% da largura (12,86% da altura); aro dourado de 184 a 208 px.
- **Prompt (referência):** `Flat 2D cartoon sticker-style grandfather clock, tall dark mahogany case with arched top and gold trim, empty circular opening at the top (no clock face), glass door showing golden pendulum and two weights, base with gold feet, thick dark-brown outline, transparent background, no text.` + base de estilo.

## Sudoku Mágico — jardim japonês (15/12/2026, estado de exceção)

- [x] `HY-Cenario-Japones-Fundo.png` (1920x1080) + `.svg` — jardim japonês frontal: céu rosado com sol vermelho-claro, varal de lanternas de papel (salmão/amarelo) no topo, Monte Fuji lilás com neve, pagode de 4 andares à direita, torii vermelho à esquerda, quatro cerejeiras (sakura) e pétalas caindo, lago com carpas e vitórias-régias sob ponte arqueada vermelha, lanterna de pedra, casa tradicional com portas shoji e telhado azul-acinzentado. Centro de gramado claro com brilho radial, sem pétalas, para o painel da grade de cores. Render Edge headless; contorno #4a2c1a.
  - **Prompt:** `Flat 2D cartoon sticker-style game background, 16:9, Japanese garden front view: soft pink sky, pale red sun, string of paper lanterns on top, Mount Fuji with snow cap, pagoda on the right, red torii gate on the left, cherry blossom trees with falling petals, koi pond with lily pads under an arched red bridge, stone lantern, traditional house with shoji doors, large clean light-green lawn in the center, thick dark-brown outline, soft low-saturation pastel colors, kawaii, no text, no characters.` + base de estilo.
  - **Referências de estilo:** `HY-Cenario-Vila-Fundo.png`, `HY-Cenario-Egito-Fundo.png`.

## Organiza Tudo — objetos que ainda usam emoji (15/12/2026)

Os demais objetos já usam `HY-*.png`. Faltam (mesmo estilo, fundo transparente, ~512x512, contorno marrom-escuro):

- [x] `HY-Cartola.png` (criado 15/12/2026 no lugar de `HY-Chapeu-Cartola.png`) (🎩, trilha 5, caixa Cabeça) e `HY-Coroa.png` (👑, trilha 5).
- [x] `HY-Vestido.png` (👗) e `HY-Colete.png` (🦺), trilha 5, caixa Corpo (só `HY-Camiseta.png` existe; falta também um casaco).
- [x] `HY-Garrafa-Plastico.png` (🧴) e `HY-Copo-Plastico.png` (🥤), trilha 11, caixa Plástico (só a sacola existe).
- [x] `HY-Trompete.png` (🎺), trilha 12, caixa Instrumentos.
- [x] Ícones de caixa (criados 15/12/2026 como `HY-Icone-Circulo/Quadrado/Triangulo/Cabeca/Corpo/Pes/Chama.png`; cama usa o `HY-Cama.png` existente): `HY-Icone-Circulo.png`, `HY-Icone-Quadrado.png`, `HY-Icone-Triangulo.png` (trilha 3), `HY-Bone.png` (Cabeça), `HY-Icone-Corpo-Camiseta.png` (se preferir outra arte além de `HY-Camiseta.png`), `HY-Icone-Pes.png` (trilha 5), `HY-Fogo.png` (chama simples, trilha 7) e `HY-Quarto-Icone.png` (cama, trilha 10; hoje 🛏️).
- Opcional: `HY-Gelo.png` e `HY-Balao-Vermelho.png`, se quiser recuperar os objetos originais.

---

## Concluídos

- [x] **Hub — ícones de Aprendendo a Digitar e Complete com Vogais (fim dos 3 teclados repetidos)** (21/12/2026, hy-arte/Opus, estado de exceção; composição em PIL, fundo transparente, contorno #3b2416). Digitado mantém `HY-Teclado.png`.
  - `HY-Crianca-Teclado.png` (512x512), refeito em 21/12/2026: a `HY-Menina1.png` (ruiva com tiara de flores) atrás do `HY-Teclado.png`, que cobre a parte de baixo do corpo; sem braços desenhados. A versão 1 (menino com braços) está em `_substituidas/HY-Crianca-Teclado-v1.png`.
  - `HY-Blocos-Vogais.png` (512x512): 5 bloquinhos 3D A (vermelho), E (laranja), I (verde), O (turquesa), U (rosa), letra branca com contorno marrom, legíveis a 48 px. `Bloquinhos_QuibitJR/` só tem blocos de programação, sem letras.
  - Aplicado em `scripts/blockie-to-png-map.json` (`games.vowel` e `games["monster_typer I"]`) + `node scripts/apply-png-assets.cjs`.

- [x] **Trem da Soma e Subtração — passarinho voando de asas abertas** (21/12/2026, hy-arte/Opus, estado de exceção; SVG à mão renderizado no Edge headless, fundo transparente, contorno #3b2414). Nenhum pássaro em voo de asas abertas existia na biblioteca (HY-Passaro, Arara, Tucano e Coruja estão pousados).
  - `HY-Passaro-Voando.png` (512x384), refeito em 21/12/2026 no molde do `HY-Passaro.png`: pisco marrom com rosto laranja, barriga creme, bico cinza, olho grande e bochecha rosa, contorno marrom-escuro, sombra e brilho. Está de lado, virado para a DIREITA, com o corpo na horizontal e as duas asas abertas para cima, em leque de penas. Caixa útil (alfa): 43,10 → 460,279. A versão azul antiga está em `assets/image/Assets/_substituidas/HY-Passaro-Voando-svg-antigo.png`. Atenção: o `-2` abaixo ainda é o pássaro azul antigo e não combina com este. Não alternar os dois.
  - `HY-Passaro-Voando-2.png` (512x384): mesmo pássaro, mesma posição de corpo, asas abaixadas (quadro 2 do bater de asas; alternar os dois). Caixa útil 47,128 → 483,375.

- [x] **Alfabeto Espacial (substitui Mercado Alien) — asteroides, nave e bola de energia** (21/12/2026, hy-arte/Opus, estado de exceção; SVG à mão renderizado no Edge headless, fundo transparente, contorno #4a2a1a).
  - `HY-Asteroide-1.png` … `-4.png` (256x256): lilás, marrom, azul-acinzentado e rosado, crateras só na borda. **Área segura da letra:** disco claro central de raio 72 px (centro 128,128), ou seja ~56% do lado; letra sobreposta por CSS com até ~45% da altura do asteroide, branca com contorno escuro (testada A/B/C/M, legível também a 48 px como objeto).
  - `HY-Nave-Alien.png` (512x256): disco voador magenta com cúpula e o mesmo alienzinho verde de `HY-Alienigena.png` pilotando. Casco (área de colisão da barra) de y≈112 a 204 px; cúpula/alien acima; faixa inferior y>210 é transparente.
  - `HY-Bola-Energia.png` e `HY-Bola-Energia-2.png` (128x128): esfera ciano com raio amarelo e faíscas; a `-2` tem núcleo amarelado e faíscas giradas 30°, para alternar e piscar. Núcleo de colisão: raio ~36 px no centro.
  - `HY-Asteroide-Fragmento.png` (256x256): três lascas (lilás, azul, marrom) para a explosão.
  - Reaproveitáveis já existentes: `HY-Alienigena.png`, `HY-Meteoro.png`, `HY-espaco_nave.png`, `HY-Astronauta.png`.

### - [x] Trem da Soma e Subtração — kit da encruzilhada com monstro (21/12/2026)
- **Onde:** Trem da Soma e Subtração (nova dinâmica: trem anda até o desvio; a alavanca muda o trilho; sem acerto o trem cai na boca do monstro).
- **Arquivos (hy-arte, estado de exceção, SVG à mão + PNG via Edge headless, transparente):** `HY-Trem-Vagao-Azul.png`, `HY-Trem-Vagao-Amarelo.png`, `HY-Trem-Vagao-Verde.png` (300×220, vagão aberto, roda igual à de `HY-Trem.png`, voltado para a direita); `HY-Trilho-Tile.png` (256×48, vista lateral, repetível na horizontal; topo do trilho em y≈6–22, dormentes y≈20–42); `HY-Alavanca-Trilho-Esq.png` / `-Dir.png` (200×220, base em y≈136–214, manopla vermelha); `HY-Monstro-Boca.png` (600×560, boca centro em 50%×64%, região escura 28–72% × 54–75%); `HY-Trilho-Desvio.png` (512×220, trilho reto no topo y≈20–36 contínuo com o tile; ramo sai em x≈96 e termina à direita em y≈190).
- Já existiam e continuam: `HY-Trem.png` (locomotiva usada pelo jogo), `HY-VagaoTrem.png` (vagão de passageiros), `HY-Trilhos.png` (vista de cima, não repetível).

### - [x] `HY-MoedaUnica.png` — uma moeda de ouro de frente (512×512)
- **Onde:** Piratas do Troco (moeda individual).
- **O que é:** moeda única no visual da moeda da frente de `HY-Moeda.png` (ouro, coroa em relevo, borda grossa marrom, brilho, sem número). Criada pela hy-arte no estado de exceção (21/12/2026), PNG por código + `HY-MoedaUnica.svg`.

### - [x] `HY-NavioPirata.png` — galeão pirata (512×512)
- **Onde:** Matemática Pirata (navio do cenário, feedback do canhão, capa e emblema da trilha 11).
- **Hoje:** usa `HY-Navio.png`, que é um navio de cruzeiro moderno com chaminés.
- **Desenhar:** galeão pirata de madeira dos séculos XV–XVII, de lado (três-quartos), casco marrom com faixa e janelinhas de canhão, 2–3 mastros com velas creme remendadas e bandeira pirata preta com caveira simpática no mastro mais alto. O mar não aparece, só o navio. Pode ter rosto discreto na proa, ou nenhum.
- **Referências:** `HY-Navio.png` (proporção), `HY-BandeiraPirata.png`, `HY-BauTesouro.png`.
- **Prompt:** `Subject: a cute wooden pirate galleon (15th–17th century), three-quarter side view, brown hull with a stripe and small cannon windows, two or three masts with patched cream sails, black pirate flag with a friendly skull on the top mast. No sea, no water. Main colors: warm brown wood, cream sails, black flag, gold details.`
- **Feito:** 21/12/2026, desenhado em SVG pela hy-arte (estado de exceção) e normalizado em `assets/image/Assets/HY-NavioPirata.png`.

### - [x] Piratas do Troco — moedas e baú
- Já existiam na biblioteca: `HY-Moeda.png` (o jogo usa moedas sem valor, todas iguais) e `HY-BauTesouro.png` (o baú só tem um estado). Nada novo foi criado.
