window.HY = window.HY || {};
(function () {
  var _trailStart = 0;
  var _challengeStart = 0;
  var _tickInterval = null;
  var _running = false;
  var _total = 0;

  // Botao voltar padrao do gameplay (classe .hy-back-btn), parceiro do painel #hy-hud:
  // capsula branca com borda e seta vermelhas e grossas, fixa no canto superior esquerdo.
  // Cada jogo so marca o seu botao de voltar do gameplay com essa classe (a acao continua a do jogo).
  (function () {
    if (document.getElementById('hy-back-style')) return;
    var arrow = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 24'><path d='M29 12H5M13 3.5L4.5 12l8.5 8.5' fill='none' stroke='black' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/></svg>";
    var mask = 'url("data:image/svg+xml,' + encodeURIComponent(arrow) + '") center / contain no-repeat';
    var css = [
      // Faixa padrao do topo do gameplay (no maximo 20% da altura): barra de etapas (progress.js)
      // em cima e, logo abaixo, botao voltar + painel de pontos/tempo. O resto do jogo fica abaixo de --hy-band.
      ':root{--hy-bar-top:10px;--hy-bar-h:24px;--hy-row-top:50px;--hy-band:106px}',
      '@media (max-width:420px){:root{--hy-bar-top:8px;--hy-bar-h:20px;--hy-row-top:44px;--hy-band:94px}}',
      '@media (max-height:520px){:root{--hy-bar-top:6px;--hy-bar-h:16px;--hy-row-top:32px;--hy-band:80px}}',
      '.hy-play-root{padding-top:var(--hy-root-pad,0px)!important;box-sizing:border-box!important}',
      // Area segura do gameplay no desktop/laptop (html.hy-fit-area, ver _fitArea): margens laterais
      // e inferior; o conteudo do desafio fica dentro dela (~85% da tela, abaixo da faixa do topo).
      'html.hy-fit-area .hy-play-root{padding-left:var(--hy-root-pl)!important;padding-right:var(--hy-root-pr)!important;padding-bottom:var(--hy-root-pb)!important}',
      // Instrucoes do gameplay sempre em letras maiusculas (padrao em todos os jogos): marcar o elemento com .hy-instruction.
      '.hy-instruction{text-transform:uppercase!important}',
      // Painel de pontos/tempo: igual a barra de etapas, so aparece na tela do desafio (html.hy-playing,
      // marcada enquanto o botao .hy-back-btn do gameplay esta visivel). Capa, trilhas e resultado: nunca.
      'html:not(.hy-playing) #hy-hud,html:not(.hy-playing) #hy-score-badge,html:not(.hy-playing) #hy-elapsed-badge{display:none!important}',
      // Transicao entre desafios (HY.transition): o conteudo da tela de jogo some e reaparece suave.
      // Alvo: elementos [data-hy-fade] da raiz, se o jogo marcar; senao todo o conteudo da raiz,
      // exceto o botao voltar (fixo) e os blocos que o contem.
      // Em cada ancestral do botao (dentro da raiz), esmaecem os filhos que nao contem o botao.
      '.hy-fade-out [data-hy-fade],.hy-fade-out:not(:has([data-hy-fade])) > :not(.hy-back-btn):not(:has(.hy-back-btn)),',
      '.hy-fade-out:not(:has([data-hy-fade])) :has(.hy-back-btn) > :not(.hy-back-btn):not(:has(.hy-back-btn)){animation:hyFadeOut var(--hy-fade-out-ms,260ms) ease-in forwards!important}',
      '.hy-fade-in [data-hy-fade],.hy-fade-in:not(:has([data-hy-fade])) > :not(.hy-back-btn):not(:has(.hy-back-btn)),',
      '.hy-fade-in:not(:has([data-hy-fade])) :has(.hy-back-btn) > :not(.hy-back-btn):not(:has(.hy-back-btn)){animation:hyFadeIn var(--hy-fade-in-ms,340ms) ease-out both!important}',
      '@keyframes hyFadeOut{from{opacity:1}to{opacity:0}}',
      '@keyframes hyFadeIn{from{opacity:0}to{opacity:1}}', // so opacidade: transform quebraria elementos centralizados por translate
      '@media (prefers-reduced-motion:reduce){.hy-fade-out *,.hy-fade-in *{animation-duration:1ms!important}}',
      // transform/filter/backdrop-filter num ancestral prenderiam o botao fixo a esse ancestral (que agora
      // desce com o padding da faixa): no gameplay, os ancestrais do botao nao criam esse contexto.
      'html.hy-playing *:has(> .hy-back-btn),html.hy-playing *:has(.hy-back-btn){transform:none!important;filter:none!important;',
      'backdrop-filter:none!important;-webkit-backdrop-filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important}',
      '.hy-back-btn,.hy-back-link{position:fixed!important;top:calc(var(--hy-row-top,50px) + 3px)!important;left:16px!important;right:auto!important;bottom:auto!important;z-index:10000!important;',
      'display:inline-flex!important;align-items:center;justify-content:center;gap:5px;width:auto!important;height:38px!important;',
      'min-width:0!important;min-height:0!important;max-width:none!important;margin:0!important;padding:0 13px 0 10px!important;box-sizing:border-box!important;',
      'border-radius:999px!important;background:#fff!important;border:3px solid #ff3041!important;',
      'box-shadow:0 4px 0 rgba(0,0,0,.18)!important;font-size:0!important;line-height:0!important;color:transparent!important;',
      'text-decoration:none!important;cursor:pointer;opacity:1!important;transition:transform .12s,box-shadow .12s}',
      // Seta + texto "Voltar" (o texto original do botao fica oculto: todos os jogos mostram o mesmo rotulo).
      '.hy-back-btn::before,.hy-back-link::before{content:"";display:block;flex:0 0 auto;width:22px;height:16px;background:#ff3041;-webkit-mask:' + mask + ';mask:' + mask + '}',
      '.hy-back-btn::after,.hy-back-link::after{content:"Voltar";font:900 16px/1 Nunito,"Baloo 2",system-ui,sans-serif;color:#ff3041;letter-spacing:.01em;white-space:nowrap}',
      '.hy-back-btn > *{display:none!important}',
      // .hy-back-link: mesmo visual do botao voltar do gameplay para a capa e a selecao de trilha.
      // Fica fixo no mesmo lugar do botao do gameplay (canto superior esquerdo), mas nao marca o
      // gameplay (so .hy-back-btn faz isso). Ancestral com transform/filter prenderia o botao fixo.
      '.hy-back-link{display:inline-flex!important;align-items:center;justify-content:center;gap:5px;height:38px!important;width:auto!important;min-width:0!important;',
      'padding:0 13px 0 10px!important;box-sizing:border-box!important;border-radius:999px!important;background:#fff!important;border:3px solid #ff3041!important;',
      'box-shadow:0 4px 0 rgba(0,0,0,.18)!important;font-size:0!important;line-height:0!important;color:transparent!important;text-decoration:none!important;cursor:pointer;transition:transform .12s,box-shadow .12s}',
      '.hy-back-link > *{display:none!important}',
      '.hy-back-link:hover{transform:scale(1.06)}',
      '.hy-back-link:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.18)!important}',
      '.hy-back-link:focus-visible{outline:3px solid #004b9a;outline-offset:3px}',
      '.hy-back-btn:hover{transform:scale(1.06)}',
      '.hy-back-btn:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.18)!important}',
      '.hy-back-btn:focus-visible{outline:3px solid #004b9a;outline-offset:3px}',
      // .hy-back-spacer: ocupa no cabecalho do jogo o lugar que o botao (agora fixo) ocupava no fluxo.
      '.hy-back-spacer{display:block;flex:0 0 124px;width:124px;height:1px;pointer-events:none}',
      // Fora do desktop o painel fica a direita, para nao encostar no botao voltar (com texto) da esquerda.
      '#hy-hud{left:auto!important;right:12px!important;transform:none!important}',
      // Painel de pontuacao e tempo (#hy-hud) no mesmo tamanho e linha do botao voltar: 44px de altura,
      // icone e texto do tamanho da seta. O display continua controlado por score.js/elapsed.js.
      '#hy-score-badge,#hy-elapsed-badge{box-sizing:border-box!important;height:44px!important;line-height:38px!important;padding:0 18px!important;min-width:120px!important;text-align:center!important;font-size:26px!important;border-width:3px!important;box-shadow:0 4px 0 rgba(0,0,0,.18)!important}',
      '@media (max-width:420px){.hy-back-btn,.hy-back-link{left:10px!important;height:34px!important;padding:0 11px 0 8px!important;gap:4px}'
        + '.hy-back-btn::before,.hy-back-link::before{width:19px;height:14px}.hy-back-btn::after,.hy-back-link::after{font-size:14px}.hy-back-spacer{flex-basis:96px;width:96px}'
        + '#hy-score-badge,#hy-elapsed-badge{height:40px!important;line-height:34px!important;padding:0 12px!important;min-width:92px!important;font-size:21px!important}}',
      '@media (max-height:520px){.hy-back-btn,.hy-back-link{height:34px!important}#hy-score-badge,#hy-elapsed-badge{height:40px!important;line-height:34px!important;font-size:21px!important}}',
      // Desktop: pontuacao a esquerda e tempo a direita da barra de etapas, na mesma linha dela;
      // o botao voltar fica na linha de baixo, no canto esquerdo.
      // Botao voltar na mesma linha (centralizado na altura da barra); a barra encolhe em telas medias
      // para o selo de pontos nao encostar no botao.
      '@media (min-width:1000px) and (min-height:600px){',
      ':root{--hy-bar-top:22px;--hy-row-top:12px;--hy-band:76px;--hy-steps-w:min(720px,calc(100vw - 680px))}',
      '#hy-progress .hy-steps{max-width:var(--hy-steps-w)!important}',
      '#hy-hud{top:calc(var(--hy-bar-top) + var(--hy-bar-h) / 2 - 22px)!important;left:16px!important;right:16px!important;transform:none!important;',
      'display:grid!important;grid-template-columns:1fr var(--hy-steps-w) 1fr!important;column-gap:22px!important;gap:0 22px!important}',
      '#hy-score-badge{grid-column:1!important;justify-self:end!important}',
      '#hy-elapsed-badge{grid-column:3!important;justify-self:start!important}}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'hy-back-style';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  })();

  var _badge = document.createElement('div');
  _badge.id = 'hy-elapsed-badge';
  _badge.style.cssText = [
    'background:rgba(255,255,255,1  )', 'color:#01bebc', 'font-size:1rem',
    'font-weight:800', 'padding:5px 14px', 'border-radius:999px',
    'border:2px solid #01bebc', 'display:none', 'pointer-events:none',
    'letter-spacing:0.03em', 'white-space:nowrap'
  ].join(';');

  document.addEventListener('DOMContentLoaded', function () {
    var hud = document.createElement('div');
    hud.id = 'hy-hud';
    hud.style.cssText = [
      'position:fixed', 'top:var(--hy-row-top,50px)', 'left:50%', 'transform:translateX(-50%)',
      'z-index:9999', 'display:flex', 'gap:12px', 'align-items:center',
      'pointer-events:none'
    ].join(';');

    var scoreBadge = document.getElementById('hy-score-badge');
    if (scoreBadge) {
      scoreBadge.style.position = 'static';
      scoreBadge.style.top = '';
      scoreBadge.style.right = '';
      hud.appendChild(scoreBadge);
    }

    hud.appendChild(_badge);
    document.body.appendChild(hud);
  });

  // Faixa do topo: enquanto o botao .hy-back-btn do gameplay estiver visivel, a raiz da tela
  // de jogo (#screen-game, #geo-game ou o filho direto de #root no React) recebe padding-top
  // suficiente para todo o conteudo comecar abaixo de --hy-band. Nenhum codigo por jogo e necessario.
  var _playRoot = null;
  var _queued = false;

  function _bandPx() {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hy-band'));
    return isNaN(v) ? 106 : v;
  }

  function _findRoot(btn) {
    var el = btn.parentElement, top = null;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.id === 'screen-game' || el.id === 'geo-game') return el;
      if (el.parentElement && el.parentElement.id === 'root') return el;
      top = el;
      el = el.parentElement;
    }
    return top;
  }

  function _release() {
    if (!_playRoot) return;
    _clearFit();
    _playRoot.classList.remove('hy-play-root');
    _playRoot.style.removeProperty('--hy-root-pad');
    _playRoot = null;
    _playBtn = null;
    document.documentElement.classList.remove('hy-playing');
  }

  // ---------------------------------------------------------------------------------------------
  // Area segura do gameplay (padrao em todos os jogos, desktop/laptop >= 900x500): o conteudo do
  // desafio fica abaixo da faixa do topo, com margens nas laterais (2,5% da largura) e embaixo
  // (3,5% da altura) - cerca de 85% da tela. Se o conteudo nao couber, ele e reduzido por inteiro,
  // na mesma proporcao (CSS zoom, que refaz o layout), ate caber; nunca abaixo de 60%.
  // O zoom vai nos filhos da raiz do gameplay que nao contem o botao voltar (o botao e o painel
  // continuam no tamanho padrao). Nenhum codigo por jogo e necessario.
  var FIT_SIDE = 0.025, FIT_BOTTOM = 0.035, FIT_MIN = 0.6;
  var _playBtn = null;
  var _fitZoom = 1;
  var _fitted = [];
  var _fitQueued = false;
  var _fitRuns = 0;

  function _fitEnabled() {
    return window.innerWidth >= 900 && window.innerHeight >= 500;
  }

  function _fitTargets(root, btn) {
    var out = [];
    (function walk(el) {
      for (var i = 0; i < el.children.length; i++) {
        var c = el.children[i];
        if (c === btn || c.classList.contains('hy-back-spacer')) continue;
        var pos = getComputedStyle(c).position;
        if (pos === 'fixed' || pos === 'absolute') continue;
        if (btn && c.contains(btn)) walk(c); else out.push(c);
      }
    })(root);
    return out;
  }

  function _setZoom(el, z) {
    var val = z >= 0.999 ? '' : String(Math.round(z * 1000) / 1000);
    if (el.style.zoom !== val) el.style.zoom = val;
  }

  function _clearFit() {
    _fitted.forEach(function (el) { _setZoom(el, 1); });
    _fitted = [];
    _fitZoom = 1;
    document.documentElement.classList.remove('hy-fit-area');
  }

  function _fitArea() {
    _fitQueued = false;
    var root = _playRoot;
    if (!root || !_fitEnabled()) { _clearFit(); return; }
    var w = window.innerWidth, h = window.innerHeight;
    var side = Math.round(w * FIT_SIDE), bottom = Math.round(h * FIT_BOTTOM);
    ['pl', 'pr', 'pb'].forEach(function (k, i) {
      var key = 'data-hy-' + k + '0';
      if (!root.hasAttribute(key)) {
        var cs = getComputedStyle(root);
        root.setAttribute(key, String(parseFloat([cs.paddingLeft, cs.paddingRight, cs.paddingBottom][i]) || 0));
      }
      var val = Math.max(parseFloat(root.getAttribute(key)) || 0, i < 2 ? side : bottom) + 'px';
      if (root.style.getPropertyValue('--hy-root-' + k) !== val) root.style.setProperty('--hy-root-' + k, val);
    });
    document.documentElement.classList.add('hy-fit-area');

    var targets = _fitTargets(root, _playBtn);
    // Mede o conteudo (inclui o que transborda de dentro de cada bloco) com o zoom atual.
    var top = _bandPx(), maxB = 0, minL = Infinity, maxR = 0, any = false;
    targets.forEach(function (t) {
      var r = t.getBoundingClientRect();
      if (!r.width && !r.height) return;
      any = true;
      var sh = t.clientHeight ? Math.max(1, t.scrollHeight / t.clientHeight) : 1;
      var sw = t.clientWidth ? Math.max(1, t.scrollWidth / t.clientWidth) : 1;
      var mb = (parseFloat(getComputedStyle(t).marginBottom) || 0) * _fitZoom;
      maxB = Math.max(maxB, r.top + r.height * sh + mb);
      minL = Math.min(minL, r.left);
      maxR = Math.max(maxR, r.left + r.width * sw);
    });
    if (!any) return;
    var availB = h - bottom;
    var ratioV = (maxB - top) / Math.max(1, availB - top);
    // A propria raiz nao pode passar da tela (evita rolagem da pagina no gameplay).
    var rootB = root.getBoundingClientRect().bottom;
    if (rootB > h + 1) ratioV = Math.max(ratioV, (rootB - top) / Math.max(1, h - top));
    var ratioH = (maxR - Math.min(minL, side)) / Math.max(1, w - 2 * side);
    var ratio = Math.max(ratioV, ratioH);
    var next = Math.min(1, Math.max(FIT_MIN, _fitZoom / ratio));
    var changed = Math.abs(next - _fitZoom) > 0.003;
    if (changed) _fitZoom = next;
    // Aplica o zoom atual a todos os blocos (inclusive os recriados pelo jogo).
    _fitted = targets;
    targets.forEach(function (t) { _setZoom(t, _fitZoom); });
    if (changed && _fitRuns < 6) { _fitRuns++; _queueFit(); } else { _fitRuns = 0; }
  }

  function _queueFit() {
    if (_fitQueued) return;
    _fitQueued = true;
    (window.requestAnimationFrame || setTimeout)(function () {
      (window.requestAnimationFrame || setTimeout)(_fitArea);
    });
  }

  function _layoutBand() {
    _queued = false;
    var btn = null;
    var list = document.querySelectorAll('.hy-back-btn');
    for (var i = 0; i < list.length; i++) {
      if (list[i].getClientRects().length) { btn = list[i]; break; }
    }
    var root = btn ? _findRoot(btn) : null;
    if (root !== _playRoot) _release();
    if (!root) return;
    _playBtn = btn;
    if (!root.hasAttribute('data-hy-pad0')) {
      root.setAttribute('data-hy-pad0', String(parseFloat(getComputedStyle(root).paddingTop) || 0));
    }
    var top = root.getBoundingClientRect().top + (window.scrollY || 0);
    var pad = Math.max(parseFloat(root.getAttribute('data-hy-pad0')) || 0, Math.ceil(_bandPx() - top));
    var val = pad + 'px';
    if (root.style.getPropertyValue('--hy-root-pad') !== val) root.style.setProperty('--hy-root-pad', val);
    if (!root.classList.contains('hy-play-root')) root.classList.add('hy-play-root');
    document.documentElement.classList.add('hy-playing');
    _playRoot = root;
    _queueFit();
  }

  function _queueBand() {
    if (_queued) return;
    _queued = true;
    (window.requestAnimationFrame || setTimeout)(_layoutBand);
  }

  document.addEventListener('DOMContentLoaded', function () {
    new MutationObserver(_queueBand).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden']
    });
    window.addEventListener('resize', function () {
      if (_playRoot) _playRoot.removeAttribute('data-hy-pad0');
      _fitZoom = 1;
      _release();
      _queueBand();
    });
    _queueBand();
  });

  function _fmt(ms) {
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60);
    s = s % 60;
    return m > 0 ? m + 'm ' + (s < 10 ? '0' : '') + s + 's' : s + 's';
  }

  function _tick() {
    if (!_running) return;
    _badge.innerText = '⏱ ' + _fmt(Date.now() - _challengeStart);
  }

  // Wrap HY.score so no per-game calls to startTrail/startChallenge are needed
  var _origReset = HY.score.reset;
  HY.score.reset = function () {
    _origReset.call(HY.score);
    _trailStart = Date.now();
    _challengeStart = _trailStart;
    _running = true;
    _badge.style.display = 'block';
    clearInterval(_tickInterval);
    _tickInterval = setInterval(_tick, 100);
  };

  var _origStartChallenge = HY.score.startChallenge;
  HY.score.startChallenge = function () {
    _origStartChallenge.call(HY.score);
    _challengeStart = Date.now();
  };

  // Transicao entre desafios, padrao em todos os jogos.
  // HY.transition.next(fn): esmaece o desafio atual (fade-out), chama fn() uma vez para montar o proximo
  // e o faz aparecer (fade-in). Sem tela de jogo visivel, chama fn() direto.
  // Fallback automatico: todo HY.score.startChallenge() a partir do 2o desafio da trilha faz fade-in,
  // mesmo em jogos que nao chamam HY.transition.next.
  var FADE_OUT_MS = 260, FADE_IN_MS = 340;
  var _inTransition = false;
  var _challengeCount = 0;
  var _fadeInTimer = null;
  var _transitionToken = 0;

  function _fadeRoot() {
    var root = document.querySelector('.hy-play-root');
    return root && root.getClientRects().length ? root : null;
  }

  function _fadeIn(root) {
    root = root || _fadeRoot();
    if (!root) return;
    root.classList.remove('hy-fade-out', 'hy-fade-in');
    void root.offsetWidth; // reinicia a animacao
    root.classList.add('hy-fade-in');
    clearTimeout(_fadeInTimer);
    _fadeInTimer = setTimeout(function () { root.classList.remove('hy-fade-in'); }, FADE_IN_MS + 60);
  }

  window.HY.transition = {
    next: function (fn) {
      // Chamada repetida durante a transicao (ex.: clique duplo em "Proximo") e ignorada,
      // para nao pular desafios.
      if (_inTransition) return;
      var root = _fadeRoot();
      if (!root) { fn(); return; }
      _inTransition = true;
      root.classList.remove('hy-fade-in');
      root.classList.add('hy-fade-out');
      // conta o tempo do fade-out a partir do proximo quadro (paginas pesadas iniciam a animacao com atraso)
      var raf = window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
      var token = ++_transitionToken;
      raf(function () { setTimeout(function () {
        // Se o jogador saiu do gameplay durante o fade-out (botao voltar) ou cancel() foi chamado,
        // nao monta o proximo desafio.
        if (token !== _transitionToken || !_fadeRoot() || !document.documentElement.classList.contains('hy-playing')) {
          root.classList.remove('hy-fade-out');
          _inTransition = false;
          return;
        }
        try { fn(); }
        finally {
          // espera o jogo (inclusive React) desenhar o novo desafio antes de mostrar
          requestAnimationFrame(function () {
            var current = _fadeRoot() || root;
            root.classList.remove('hy-fade-out');
            if (current !== root) current.classList.remove('hy-fade-out');
            _inTransition = false;
            _fadeIn(current);
          });
        }
      }, FADE_OUT_MS); });
    },
    // Cancela uma transicao em andamento (fn nao sera chamada).
    cancel: function () { _transitionToken++; },
    fadeIn: function () { _fadeIn(); },
    isRunning: function () { return _inTransition; }
  };

  var _origResetForFade = HY.score.reset;
  HY.score.reset = function () { _challengeCount = 0; return _origResetForFade.apply(HY.score, arguments); };
  var _origStartForFade = HY.score.startChallenge;
  HY.score.startChallenge = function () {
    var r = _origStartForFade.apply(HY.score, arguments);
    _challengeCount++;
    if (_challengeCount > 1 && !_inTransition) _fadeIn();
    return r;
  };

  window.HY.elapsed = {
    stopTrail: function () {
      _running = false;
      clearInterval(_tickInterval);
      _total = Date.now() - _trailStart;
      _badge.innerText = '⏱ Total: ' + _fmt(_total);
    },
    hide: function () { _badge.style.display = 'none'; },
    getTotal: function () { return _running ? Date.now() - _trailStart : _total; },
    formatTime: _fmt
  };
})();
