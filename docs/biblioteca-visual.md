# Biblioteca visual dos jogos

> **Atualização 14/12/2026 — nova identidade visual.** Os jogos deixaram de usar os SVGs Blockie 3D descritos abaixo e passaram a usar os PNGs `HY-*.png` de `assets/image/Assets/`, os mesmos das outras plataformas Hello Yotta. Correspondência em `scripts/blockie-to-png-map.json`, aplicada por `node scripts/apply-png-assets.cjs`. Itens sem PNG equivalente mantêm o emoji. O restante deste documento descreve o padrão Blockie anterior e fica como histórico.

Atualização: 30/10/2026.

Os 40 jogos e o catálogo carregam uma camada visual compartilhada. Cada card recebeu uma composição própria com objetos do tema. Por solicitação do usuário, as caixas sobrepostas com símbolos da habilidade foram removidas; as imagens exibem apenas os objetos. As capas, trilhas e ícones compatíveis usam a mesma biblioteca. A Matemática Pirata mantém suas ilustrações dedicadas, aprovadas anteriormente.

## Padrão aprovado

Exportar os modelos preservados em `tools/3DSVG/Repository/Kenney/` pelo conversor `convert_model.py` e pelo exportador vetorial `blockie-svg.js`, os mesmos usados no estúdio 3DSVG. Servir os SVGs transparentes de `assets/image/SVG/`. As composições dos cards usam coordenadas de 768 × 768; os objetos têm recorte automático e escalam sem depender de resolução de bitmap. Não ampliar previews nem embutir PNGs em SVGs. As cores das texturas são aproximadas por face, conforme o funcionamento do 3DSVG.

Mostrar a face frontal de cada objeto. Os 140 modelos Kenney usados foram comparados em quatro direções; as três expressões da nova Esfinge também têm sua frente definida. `scripts/svg-front-views.json` registra individualmente o eixo frontal e a câmera, pois os pacotes não compartilham uma orientação única. O exportador exige uma orientação revisada para cada novo modelo, evitando herdar uma câmera que mostre as costas. Objetos planos recebem elevação para mostrar sua superfície útil; sólidos simétricos mantêm profundidade visível. Manter iluminação e escala consistentes. O castelo usa base, corpo e telhado; o teclado recebeu teclas para facilitar seu reconhecimento. A Esfinge usa agora uma malha Blockie original em `tools/3DSVG/Repository/HelloYotta/`.

## Correspondência temática

| Grupo de jogos | Referências visuais |
| --- | --- |
| Enigmas da Esfinge | Esfinge Blockie original, com três expressões, e arquitetura de templo |
| Matemática Pirata, Piratas do Troco e Mapa da Ilha do Tesouro | Navios, baús, moedas, palmeiras e ilhas |
| Galáxia Geométrica, Galáxia dos Opostos e Mercado Alien | Naves, astronautas, alienígenas e cristais |
| Defesa do Castelo e Duelo dos Monstros | Castelo, catapulta e personagens de fantasia |
| Escola de Magia e Laboratório das Poções | Poções, livros e objetos de fantasia |
| Fábricas de Acentos, Rimas e Formas | Fábrica, engrenagens, esteira e braço mecânico |
| Jogos de digitação, vogais, sílabas e ortografia | Teclado, livros e objetos reconhecíveis associados às palavras |
| Coletivos, Sinônimos e Contando as Patas | Animais, árvores e referências de exploração |
| Mercados e Balança da Descoberta | Carrinho, caixa, alimentos e indicação de valores ou peso |
| Trem da Soma e Subtração | Locomotiva e vagões |
| Espelho Mágico | Espelho e símbolo de reflexão |
| Gráfico em Ação | Alimentos e gráfico de barras |
| Qual é o próximo, Complete a Cobra, Sudoku e Complete a Sequência | Peças, padrões e símbolos correspondentes à habilidade |
| Combinando Sorvete | Sorvetes |
| Que horas são | Casa e relógio desenhado na composição |
| O Caminho Mais Rápido | Casa, estrada e veículo |
| Organiza Tudo e Qual é o Grupo | Objetos variados e indicação de classificação |

O mapeamento ativo de cada jogo, modelo de origem e composição está em `assets/image/SVG/manifest.json`, publicado também em `utils/visual-manifest.js`. As receitas temáticas originais permanecem em `scripts/build-visual-library.py`; o novo exportador reaproveita essas escolhas. `assets/visuals/` guarda a biblioteca rasterizada anterior e sua procedência, sem ser o caminho ativo da camada compartilhada.

## Preservação didática e funcional

A camada visual pinta imagens sobre os elementos existentes, mantendo textos, nós, eventos e dados do jogo. A imagem só aparece depois de carregar; se falhar, o conteúdo original continua disponível. Não altera respostas, pontuação, progressão ou telemetria.

Não substituir automaticamente desenhos que expressam cores, giros, formas, categorias ou quantidade de patas. Os exercícios de Organiza Tudo, Gráfico em Ação, Contando as Patas, Qual é o Grupo e as combinações de sorvete têm áreas protegidas. Os diagramas geométricos, relógios, padrões e recipientes coloridos mantêm a representação necessária para resolver os desafios. A tabela de equivalência da Matemática Pirata continua fora dos quadros de quantidades.

## Arquivos e manutenção

- `scripts/prepare-game-svg.py`: seleciona os modelos usados e executa o conversor real do 3DSVG em lote com o Blender local. Não depende dos pacotes removidos do nível superior.
- `scripts/prepare-game-svg-blender.py` e `scripts/prepare-game-svg-details.py`: conversão em uma sessão e preservação do castelo montado e das teclas do teclado. O orc usa OBJ estático para evitar a geometria de repouso da versão animada GLB.
- `scripts/export-game-svg.cjs`: chama o exportador vetorial do 3DSVG, monta os cards e publica o manifesto ativo.
- `scripts/verify-game-svg.py`: valida XML, fontes, referências dos 40 jogos e ausência de bitmaps embutidos.
- Complete a Cobra usa o objeto `snake`, gerado a partir da cobra Blockie original em `tools/3DSVG/Repository/HelloYotta/palavras/cobra/`. O mapeamento fica em `HY_WORD_MODELS`, no `scripts/prepare-game-svg.py`, e a vista frontal (`camera [2,3,8]`, frente `+Z`) é a mesma revisada em `scripts/svg-word-front-views.json`. O objeto `caterpillar` continua na biblioteca. A receita legada em `scripts/build-visual-library.py` ainda cita `caterpillar` para esse jogo, mas não faz parte do fluxo ativo.
- Praia do Complete a Cobra: as laterais da área de areia exibem `beach-palm` (coqueiro visto de cima), `beach-coconut` (coco com os três buracos), `beach-shell` (concha) e o `crab` já existente. Os três primeiros são modelos Blockie originais (`coqueiro`, `coco`, `concha`) criados em `scripts/build-word-blockie.py` (`blender --background --factory-startup --python scripts/build-word-blockie.py -- coqueiro coco concha`) e registrados em `HY_WORD_MODELS`. O coqueiro já é modelado como vista de cima no plano frontal, por isso todos usam frente `+Z`. A decoração some em telas de até 900 px, onde não há lateral livre.
- Defesa do Castelo: `defense-cannon` é o canhão Kenney (`kenney_pirate-kit/cannon`) exportado de lado, com o cano para a direita (câmera `[-8,1.5,0.6]`). Os adversários são os zumbis `zombie-girl` (`zombie-female-d-blockie`), `zombie-redhead` (`zombie-male-a-blockie`) e `zombie-cap` (`zombie-male-c-blockie`), derivados do Kenney Mini Characters por `scripts/build-zombie-female-d.py` (sem argumento gera o original; `-- zombie-male-a-blockie` ou `-- zombie-male-c-blockie` geram as variantes), registrados em `HY_BLOCKIE_MODELS` e vistos em 3/4 virados para a esquerda (câmera `[5,2,6]`). Os lobos `wolf-grey`, `wolf-brown` e `wolf-white` continuam no acervo, mas não são usados no jogo; são lobos Blockie originais (`lobo-cinza` com bandana vermelha, `lobo-marrom` com tapa-olho, `lobo-branco` com topete e lenço azul), criados em `scripts/build-word-blockie.py` (`blender --background --factory-startup --python scripts/build-word-blockie.py -- lobo-cinza lobo-marrom lobo-branco`), registrados em `HY_WORD_MODELS` e vistos em 3/4 virados para a esquerda (câmera `[5,2.5,6]`). O jogo usa `data-hy-object`.
- Opt-in decorativo em `utils/visual-assets.js`: qualquer elemento com `data-hy-object="<chave do manifesto>"` recebe a arte do objeto (classe `hy-art-model`), com o mesmo carregamento seguro para o Live Server. Usar só em elementos decorativos (`aria-hidden`), sem texto nem eventos. Para SVGs fora do manifesto de objetos (ex.: banco de palavras), use `data-hy-file="words/zebra.svg"` (caminho relativo a `assets/image/SVG/`). Contando as Patas usa `data-hy-file` com os modelos cujas patas aparecem todas no SVG (galinha, pato, pinguim; cavalo, zebra, ovelha; formiga, mosquito) — os Cube Pets mostram só as patas da frente e não servem para contagem.
- `scripts/build-sphinx-blockie.py`: cria os três modelos originais da Esfinge em `tools/3DSVG/Repository/HelloYotta/`, com Blender, FBX, GLB, OBJ, textura e previews. `scripts/verify-sphinx-blockie.py` reimporta os 12 arquivos de modelo para validar geometria e materiais.
- `assets/image/SVG/objects/`: 124 objetos da biblioteca compartilhada e duas expressões adicionais da Esfinge.
- `assets/image/SVG/pirate/`: 17 objetos usados diretamente pela Matemática Pirata.
- `assets/image/SVG/sphinx-visitors/`: 12 personagens Kenney Mini Characters em vistas frontais. Enigmas da Esfinge troca o personagem somente ao terminar a animação de engolir, mantendo o mesmo enigma e as alternativas já descartadas. Acertos preservam o personagem. Geradores: `scripts/build-sphinx-visitors.py` e `scripts/export-sphinx-visitors.cjs`.
- `assets/image/SVG/games/`: 40 cards vetoriais.
- `assets/image/SVG/licenses/`: licenças dos pacotes utilizados.
- `scripts/build-visual-library.py`: gerador rasterizado anterior e receitas temáticas preservadas.
- `scripts/export-sphinx-art.cjs`: utilitário legado da arte SVG anterior; não integra o fluxo atual da Esfinge Blockie.
- `assets/visuals/objects/`: objetos transparentes em PNG e WebP.
- `assets/visuals/games/`: as 40 composições em PNG e WebP.
- `utils/visual-manifest.js`: manifesto carregado pelas páginas.
- `utils/visual-assets.js` e `styles/visual-assets.css`: aplicação compartilhada e apresentação responsiva.
- `scripts/verify-visual-library.py`: verifica arquivos, transparência, integração das páginas e preservação dos scripts existentes.

Para regenerar a biblioteca ativa, executar `python scripts/prepare-game-svg.py`, `node scripts/export-game-svg.cjs` e `python scripts/verify-game-svg.py`. A preparação requer Blender; os jogos publicados usam somente SVGs estáticos e não requerem Blender nem o servidor 3DSVG. O lote cobre os modelos efetivamente utilizados pelos jogos, não todos os 4.198 modelos do repositório. Para novos modelos, conferir licença e significado antes de associá-los aos exercícios. Para alterar a Esfinge, executar primeiro o Blender com `--background --python scripts/build-sphinx-blockie.py`, preservando as três expressões.

## Banco de palavras em 3D

Atualização: 08/12/2026. Objetivo: todas as 226 palavras de `utils/words.js` com um objeto 3D no padrão aprovado, para manter a consistência visual.

- `scripts/words-3d-map.json`: mapeamento palavra → modelo. Status: `svg` (já existia em `objects/`), `exportar` (modelo Kenney exato), `aproximado` (representação aproximada ou simbólica; `abstrato` marca adjetivos, verbos e sentimentos) e `criar` (sem modelo adequado; criar malha original Blockie em `Repository/HelloYotta/`). `node scripts/check-words-3d-map.cjs` confere cobertura e existência de cada modelo.
- Lote separado do lote dos 40 cards, com cache em `tools/3DSVG/.cache/word-svg/`. `svg-front-views.json` e `verify-game-svg.py` não são alterados.
- `scripts/svg-word-front-views.json`: frentes conferidas em pranchas de quatro direções (`node scripts/review-word-svg-fronts.cjs <pasta com node_modules/sharp>`).
- Saída: `assets/image/SVG/words/` (58 SVGs, licenças e `manifest.json`) e `utils/word-visuals.js` (`window.HYWordArt.words[PALAVRA].file`, relativo a `base`). As palavras com status `svg` apontam para `objects/`. `pending` lista as palavras ainda sem modelo.
- `assets/image/SVG/words/preview-words.png`: prancha de revisão (verde = exato, laranja = aproximado), gerada por `scripts/preview-word-svg.cjs`. Não é usada pelos jogos.

Para regenerar: `python scripts/prepare-word-svg.py` (requer Blender), `node scripts/export-word-svg.cjs`. O foguete de COMEÇAR é montado com três peças do space-kit, como o castelo. Os personagens Mini Characters usam OBJ estático, como os visitantes da Esfinge.

Modelos originais (08/12/2026): as 95 palavras sem modelo Kenney receberam 84 malhas Blockie criadas do zero por `scripts/build-word-blockie.py` (Blender, sem modelos ou texturas externos), em `tools/3DSVG/Repository/HelloYotta/palavras/<slug>/` com GLB, OBJ + MTL, FBX, `model.json` e `Preview.png`. No mapa, `ref: "hy/<slug>"` e `original: true`. Os animais seguem as proporções e a paleta pastel dos Cube Pets. Das 31 palavras abstratas, 10 reutilizam modelos (NOITE e ESCURO → LUA; PAZ e ESPERANÇA → POMBO; VIAJAR → AVIÃO; PERDER → rosto triste; SEGREDO → rosto em silêncio; JOGO → DADO; LOGO → RELÓGIO; GEOGRÁFICO → MAPA) e 21 usam modelos novos (expressões faciais, balões de fala e pensamento, haltere, pino, seta, certo, raio, microscópio, gráfico, pergaminho, nascer e pôr do sol, telescópio). ÍNDIO é representado por uma oca, para evitar figura estereotipada; a palavra deve ser revisada pela equipe pedagógica. Recriar: `blender --background --factory-startup --python scripts/build-word-blockie.py [-- slug ...]`, depois o fluxo acima e `node scripts/preview-word-svg.cjs <pasta com sharp>` para as miniaturas do estúdio.

Situação: as 226 palavras têm SVG 3D (123 exatas e 103 aproximadas ou simbólicas); nenhuma pendente. Trocas feitas na revisão visual: ABACATE usa a metade (o inteiro parecia uma pedra), XÍCARA usa `cup-tea` (`cup-saucer` é só o pires), VENTO usa a turbina eólica, ESTAÇÃO usa a locomotiva, FACA usa `cooking-knife` (`utensil-knife` é branca e sem cabo) e CAMINHO usa `path-stones-messy`.

Nos jogos: `utils/visual-assets.js` (já presente nos 40 jogos) carrega `utils/word-visuals.js` sozinho, sem alterar HTML nem `main.js`, e pinta por CSS o SVG da palavra sobre o emoji. Emojis compartilhados (ex.: 🌙 LUA/NOITE) são resolvidos pela palavra escrita até 4 níveis acima. Símbolos de interface (⭐, ✅, ❤, 🎮…), emojis só de palavras abstratas e emojis que já têm arte aprovada em `HYArtwork` só mudam quando a palavra aparece por perto. O catálogo (`index.html` raiz) não é afetado. Verificado em Chrome headless nos 40 jogos (08/12/2026): sem erros de console.

Live Server (VS Code): ele injeta o script de recarregamento também nos `.svg` e mantém o `Content-Length` original, então o SVG chega truncado e a imagem falha (os emojis reaparecem). `visual-assets.js` detecta o comentário `Code injected by live-server` na página, baixa o SVG, remove o trecho injetado, fecha as tags e usa um blob. Em produção esse caminho não é usado. `<img>` diretos (Enigmas da Esfinge, Matemática Pirata) não passam por essa correção.

## Licenças

Os modelos Kenney CC0 são preservados em `tools/3DSVG/Repository/Kenney/`. As licenças são copiadas para `assets/image/SVG/licenses/`. A nova Esfinge é uma malha original criada localmente para Hello Yotta em `Repository/HelloYotta/`, com expressões normal, feliz e de redemoinho. O desenho anterior foi preservado como fallback. Nenhum serviço externo de geração de imagem é necessário.

## Verificação desta entrega

O lote atual tem 183 SVGs validados (incluindo duas expressões adicionais da Esfinge), com fontes e 40 pontos de entrada conferidos. As 40 composições foram rasterizadas somente para uma prancha de revisão visual (`preview-cards.png`), sem uso dessa imagem nos jogos. No navegador, o catálogo carregou os 40 cards e Matemática Pirata carregou capa, trilhas e exercício. Na entrega Blockie da Esfinge, foram conferidas capa, expressão normal, erro com redemoinho, expressão feliz e avanço ao próximo enigma, sem erros no console. Os 12 arquivos 3D foram reimportados com materiais e texturas. O 3DSVG foi validado no novo caminho `tools/3DSVG/`, exibindo as três expressões no pacote Hello Yotta · Blockie. Não representa conclusão de todas as fases. A revisão em celular de 390 px pertence à entrega rasterizada anterior e precisa ser repetida para novos ajustes de layout.
