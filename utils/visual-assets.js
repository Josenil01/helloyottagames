/* Hello Yotta visual layer. PNGs da nova identidade visual (assets/image/Assets/); no changes to game state/data.
 * Emoji text and SVG nodes remain in place for React, event handlers and labels.
 * Images are painted with CSS only after successful loading. */
(function () {
  'use strict';
  const library = window.HYArtwork;
  if (!library) return;
  const currentScript = document.currentScript;
  const base = new URL(library.base || '../assets/image/Assets/', currentScript.src).href;
  const folder = decodeURIComponent(location.pathname).split('/').filter(Boolean).slice(-2, -1)[0];
  const config = library.games[folder];
  const cache = new Map();
  const painted = new WeakMap();
  let scheduled = false;
  const pending = new Set();
  const normalize = value => value.replace(/\uFE0F/g, '').trim();
  const symbols = new Map(Object.entries(library.emoji).map(([symbol, key]) => [normalize(symbol), key]));

  /* Word bank (utils/words.js): utils/word-visuals.js maps every word to its PNG (file null = keep the emoji).
   * Shared emojis are resolved by the word written nearby (e.g. 🌙 LUA / NOITE).
   * Interface symbols and abstract-only emojis change only when the word is written nearby,
   * so arrows, checks, hearts and feedback faces in buttons and messages stay as they are. */
  const wordEmoji = new Map();
  const UI_SYMBOLS = new Set(['⬆', '⬇', '✅', '⏩', '⭐', '🌟', '❤', '🔛', '💬', '🎉', '⚡', '💡', '🎯', '🎮', '🔧', '⚙', '📊', '📍', '🎵', '👀', '🔭', '🧠']);
  const PREFERRED = {'👟': 'TÊNIS'};
  const strip = value => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  function buildWordArt() {
    const art = window.HYWordArt;
    if (!art || wordEmoji.size) return;
    Object.entries(art.words).forEach(([word, item]) => {
      if (!item.emoji || !item.file) return;
      const key = normalize(item.emoji);
      if (!wordEmoji.has(key)) wordEmoji.set(key, []);
      wordEmoji.get(key).push({word, token: strip(word), file: item.file, abstract: !!item.abstrato, exact: item.match === 'exato'});
    });
    wordEmoji.forEach((list, key) => {
      list.fallback = list.find(w => w.word === PREFERRED[key]) || list.find(w => !w.abstract && w.exact) || list.find(w => !w.abstract) || list[0];
      list.contextOnly = UI_SYMBOLS.has(key) || list.every(w => w.abstract);
    });
  }
  function wordFile(element, text) {
    if (!config) return null; // the catalog keeps its game cards
    const list = wordEmoji.get(normalize(text));
    if (!list) return null;
    let node = element.parentElement;
    for (let depth = 0; node && depth < 4; depth++, node = node.parentElement) {
      const context = node.textContent;
      if (context.length > 600) break;
      const tokens = new Set(strip(context).split(/[^A-Z]+/));
      const hit = list.find(w => tokens.has(w.token));
      if (hit) return hit.file;
    }
    // Without the word nearby, emojis already in the game library keep their approved art.
    if (symbols.has(normalize(text))) return null;
    return list.contextOnly ? null : list.fallback.file;
  }

  function imageUrl(file) { return new URL(file, base).href; }
  function objectFile(key) { return library.assets[key] && library.assets[key].file; }
  function probe(url) {
    return new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = url;
    });
  }
  /* Live Server (VS Code) injeta seu script de recarregamento também em .svg e mantém o
   * Content-Length original: o SVG chega truncado e a imagem falha. Só nesse caso de falha,
   * baixa o arquivo, remove o trecho injetado, fecha as tags <svg> cortadas e usa um blob.
   * Em produção (GitHub Pages) a imagem carrega direto e este caminho não é usado. */
  function repairLiveServerSvg(url) {
    return fetch(url).then(r => r.ok ? r.text() : '').then(text => {
      const marker = text.indexOf('<!-- Code injected by live-server');
      if (marker < 0) return null;
      let svg = text.slice(0, marker);
      const open = (svg.match(/<svg\b/g) || []).length;
      const closed = (svg.match(/<\/svg\s*>/g) || []).length;
      for (let i = closed; i < open; i++) svg += '</svg>';
      const blobUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      return probe(blobUrl).then(ok => ok ? blobUrl : null);
    }).catch(() => null);
  }
  // A página servida pelo Live Server também recebe o comentário injetado: aí já corrige direto.
  let liveServer = null;
  function underLiveServer() {
    if (liveServer === null) {
      const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_COMMENT);
      let node;
      liveServer = false;
      while ((node = walker.nextNode())) if (/Code injected by live-server/.test(node.nodeValue)) { liveServer = true; break; }
    }
    return liveServer;
  }
  // Resolve com a URL a usar no CSS, ou null se a imagem não puder ser exibida.
  function load(file) {
    if (!cache.has(file)) {
      const url = imageUrl(file);
      cache.set(file, !/\.svg$/i.test(file) ? probe(url).then(ok => ok ? url : null) : underLiveServer()
        ? repairLiveServerSvg(url).then(src => src || probe(url).then(ok => ok ? url : null))
        : probe(url).then(ok => ok ? url : repairLiveServerSvg(url)));
    }
    return cache.get(file);
  }

  function paint(element, file, className, original) {
    if (!file || painted.get(element) === file) return;
    painted.set(element, file);
    load(file).then(src => {
      if (!src || !element.isConnected || painted.get(element) !== file) return;
      if (original !== undefined && element.textContent.trim() !== original) return;
      element.style.setProperty('--hy-art-image', 'url("' + src + '")');
      element.classList.add(className || 'hy-art-icon');
      element.dataset.hyArtwork = file;
    });
  }

  function protectedContent(element) {
    if (element.closest('svg,canvas,script,style,textarea,input,option,[contenteditable="true"],.pirate-art-fallback')) return true;
    if (!config) return false;
    return config.guards.some(selector => element.closest(selector));
  }

  function refreshLeaf(element) {
    if (!(element instanceof HTMLElement) || element.children.length || protectedContent(element)) return;
    const text = element.textContent.trim();
    const word = wordFile(element, text);
    if (word) { paint(element, word, 'hy-art-icon', text); return; }
    const key = symbols.get(normalize(text));
    if (!key) {
      if (element.classList.contains('hy-art-icon') && !element.classList.contains('hy-art-hero')) {
        element.classList.remove('hy-art-icon');
        element.style.removeProperty('--hy-art-image');
        delete element.dataset.hyArtwork;
        painted.delete(element);
      }
      return;
    }
    paint(element, objectFile(key), 'hy-art-icon', text);
  }

  function decorateCatalog() {
    document.querySelectorAll('.game-card').forEach(card => {
      const path = decodeURIComponent(new URL(card.getAttribute('href'), location.href).pathname);
      const entry = library.games[path.split('/').filter(Boolean).slice(-2, -1)[0]];
      if (!entry) return;
      card.dataset.hyGame = entry.key;
      card.style.setProperty('--hy-game-accent', entry.accent);
      const emblem = card.querySelector('.emoji');
      if (emblem) paint(emblem, entry.hero, 'hy-art-catalog');
    });
    if (document.querySelector('.game-card')) document.body.classList.add('hy-catalog-artwork');
  }

  function coverRoot() {
    // The legacy geometry HTML is hidden; its active cover is #geo-home.
    const explicit = document.querySelector('#geo-home,.sphinx-cover,.pirate-cover,#screen-cover,#screen-start,#screen-home');
    if (explicit) return explicit;
    const h1 = document.querySelector('#root h1');
    if (!h1) return null;
    const root = document.querySelector('#root > :first-child');
    if (!root || !Array.from(root.querySelectorAll('button')).some(b => /jogar|começar|iniciar|explorar|abrir|escolher trilha|decolar/i.test(b.textContent))) return null;
    return root;
  }

  function decorateCover() {
    const root = coverRoot();
    if (!root) return;
    root.classList.add('hy-art-cover');
    // Pirate and Sphinx scenes already have dedicated composition/characters.
    if (!root.matches('.pirate-cover,.sphinx-cover')) {
      root.classList.add('hy-art-scene');
      [['--hy-scene-left', config.objects[0]], ['--hy-scene-right', config.objects[config.objects.length - 1]]].forEach(([prop, key]) => {
        const file = objectFile(key);
        if (!file || root.dataset[prop === '--hy-scene-left' ? 'hySceneLeft' : 'hySceneRight'] === file) return;
        root.dataset[prop === '--hy-scene-left' ? 'hySceneLeft' : 'hySceneRight'] = file;
        load(file).then(src => { if (src) root.style.setProperty(prop, 'url("' + src + '")'); });
      });
    }
    let emblem = root.querySelector('.hy-hero,.cover-icon,.cover-emoji');
    if (!emblem && config.coverSymbol) {
      const text = normalize(config.coverSymbol);
      emblem = Array.from(root.querySelectorAll('div,span,strong')).find(e => !e.children.length && normalize(e.textContent) === text && parseFloat(getComputedStyle(e).fontSize) >= 35 && !e.closest('.hy-deco'));
    }
    if (!emblem) {
      const heading = root.querySelector('h1');
      const previous = heading && heading.previousElementSibling;
      if (previous && previous.matches('div,svg') && !previous.querySelector('button,a,input') && !previous.matches('.hy-deco') && previous.textContent.trim().length < 8) emblem = previous;
      if (!emblem && heading) {
        const next = heading.nextElementSibling;
        if (next && next.matches('div') && !next.querySelector('button,a,input') && (next.querySelector('svg') || next.textContent.trim().length < 5)) emblem = next;
      }
    }
    if (emblem && !root.matches('.pirate-cover,.sphinx-cover')) paint(emblem, config.hero, 'hy-art-hero');
  }

  function decorateTracks() {
    document.querySelectorAll('.hy-track-card:not(.hy-locked) .hy-track-emoji').forEach((emblem, i) => {
      // Keep the purpose-built pirate illustrations and locked-state symbols.
      if (emblem.querySelector('img')) return;
      paint(emblem, objectFile(config.objects[i % config.objects.length]), 'hy-art-track');
    });
  }

  function decorateModels() {
    const targets = {
      'Duelo dos Monstros': [['#monster-left .monster-svg', 'orc'], ['#monster-right .monster-svg', 'alien']],
      'monster_typer II': [['#monster-svg', 'alien'], ['#screen-start .monster-anim svg', 'alien']],
      'Trem da Soma e Subtracao': [['#home-train > svg', 'train'], ['.engine-box > svg', 'train']],
      'Defesa do Castelo Matematico': [['.castle-svg', 'castle']],
      'Galáxia da Matemática': [['#geo-ship', 'spaceship']]
    };
    (targets[folder] || []).forEach(([selector,key]) => {
      document.querySelectorAll(selector).forEach(e => paint(e, objectFile(key), 'hy-art-model'));
    });
  }

  /* Opt-in decorativo: qualquer elemento com data-hy-object="<chave do manifesto>" recebe a
   * arte do objeto (mesmo carregamento seguro para o Live Server). Ex.: praia do Complete a Cobra. */
  function decorateObjects() {
    // data-hy-file="<arquivo em assets/image/Assets/>" aceita PNGs fora do manifesto de objetos (ex.: HY-Afrika-Zebra.png).
    document.querySelectorAll('[data-hy-object],[data-hy-file]').forEach(e => paint(e, e.dataset.hyFile || objectFile(e.dataset.hyObject), 'hy-art-model'));
  }

  function flush() {
    scheduled = false;
    const nodes = Array.from(pending); pending.clear();
    nodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) refreshLeaf(node.parentElement);
      else if (node.nodeType === Node.ELEMENT_NODE) {
        refreshLeaf(node);
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        let text;
        while ((text = walker.nextNode())) {
          const symbol = normalize(text.nodeValue);
          if (symbols.has(symbol) || wordEmoji.has(symbol)) refreshLeaf(text.parentElement);
        }
      }
    });
    if (config) { decorateCover(); decorateTracks(); decorateModels(); decorateObjects(); }
    else decorateCatalog();
  }
  function enqueue(node) {
    if (node) pending.add(node);
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
  }

  function start() {
    if (config) {
      document.body.dataset.hyTheme = config.key;
      document.body.style.setProperty('--hy-theme-accent', config.accent);
    }
    new MutationObserver(records => records.forEach(record => {
      if (record.type === 'characterData') enqueue(record.target);
      else record.addedNodes.forEach(enqueue);
    })).observe(document.body, {subtree:true,childList:true,characterData:true});
    enqueue(document.body);
    document.body.dataset.hyArtworkReady = 'true';
    // Load the word-bank map next to this file, without changing any game page.
    if (config && !window.HYWordArt) {
      const script = document.createElement('script');
      script.src = new URL('word-visuals.js', currentScript.src).href;
      script.onload = () => { buildWordArt(); enqueue(document.body); };
      document.head.appendChild(script);
    } else buildWordArt();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
