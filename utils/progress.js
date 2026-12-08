// utils/progress.js — HY.progress
// Barra de ETAPAS da trilha (5 desafios = 5 blocos). Wrapa HY.score automaticamente:
//   reset()   → barra vai a 0%
//   correct() → acende a próxima etapa (1/5)
// Não requer nenhuma mudança de código nos jogos além de carregar este script.
window.HY = window.HY || {};

(function () {
  'use strict';

  var TOTAL = 5;
  var count = 0;
  var wrapper = null;
  var track = null;
  var segs = [];
  var built = 0; // quantas etapas a barra desenha agora

  /* Barra de ETAPAS (nao de tempo): um bloco por desafio, separados por divisorias
   * inclinadas, contorno roxo da marca e etapas concluidas em laranja. Fica no topo
   * da faixa padrao do gameplay (ver utils/elapsed.js: --hy-band). */
  function injectStyle() {
    if (document.getElementById('hy-progress-style')) return;
    var css = [
      '#hy-progress{position:fixed;top:var(--hy-bar-top,8px);left:0;right:0;z-index:9999;padding:0 16px;pointer-events:none}',
      // So aparece durante o gameplay (html.hy-playing, marcado por elapsed.js quando o .hy-back-btn esta visivel).
      'html:not(.hy-playing) #hy-progress{display:none!important}',
      '#hy-progress .hy-steps{display:flex;gap:6px;width:100%;max-width:720px;height:var(--hy-bar-h,24px);margin:0 auto;padding:0;',
      'background:#48076a;border:3px solid #48076a;border-radius:999px;overflow:hidden;box-sizing:content-box;',
      'box-shadow:0 4px 0 rgba(0,0,0,.18)}',
      '#hy-progress .hy-step{flex:1 1 0;background:#fff;transform:skewX(-24deg);transition:background .35s ease,box-shadow .35s ease}',
      '#hy-progress .hy-step:first-child{margin-left:-14px;padding-left:14px}',
      '#hy-progress .hy-step:last-child{margin-right:-14px;padding-right:14px}',
      '#hy-progress .hy-step.done{background:linear-gradient(180deg,#ffc240 0%,#ffa800 55%,#e08e00 100%);box-shadow:inset 0 -4px 0 rgba(0,0,0,.12)}',
      '#hy-progress .hy-step.just-done{animation:hyStepPop .45s ease}',
      '@keyframes hyStepPop{0%{filter:brightness(1.6)}100%{filter:brightness(1)}}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'hy-progress-style';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function build() {
    injectStyle();
    wrapper = document.createElement('div');
    wrapper.id = 'hy-progress';
    wrapper.style.display = 'none';
    wrapper.setAttribute('role', 'progressbar');
    wrapper.setAttribute('aria-label', 'Etapas da trilha');
    track = document.createElement('div');
    track.className = 'hy-steps';
    wrapper.appendChild(track);

    var attach = function () { document.body.appendChild(wrapper); };
    if (document.body) { attach(); }
    else { document.addEventListener('DOMContentLoaded', attach); }
  }

  function buildSteps(total) {
    track.innerHTML = '';
    segs = [];
    for (var i = 0; i < total; i++) {
      var seg = document.createElement('div');
      seg.className = 'hy-step';
      track.appendChild(seg);
      segs.push(seg);
    }
    built = total;
  }

  function _setSteps(n, total) {
    if (!wrapper) build();
    total = Math.max(1, Math.round(total || TOTAL));
    n = Math.min(total, Math.max(0, Math.round(n)));
    if (built !== total) buildSteps(total);
    segs.forEach(function (seg, i) {
      var was = seg.classList.contains('done');
      seg.classList.toggle('done', i < n);
      seg.classList.toggle('just-done', !was && i < n);
    });
    wrapper.setAttribute('aria-valuemin', '0');
    wrapper.setAttribute('aria-valuemax', String(total));
    wrapper.setAttribute('aria-valuenow', String(n));
    wrapper.style.display = 'block';
  }

  // Compatibilidade: chamadas antigas por porcentagem viram etapas de TOTAL.
  function _setPercent(pct) {
    _setSteps(Math.round((Math.min(100, Math.max(0, pct)) / 100) * TOTAL), TOTAL);
  }

  function _hide() {
    if (wrapper) wrapper.style.display = 'none';
  }

  // --- Wrapa HY.score assim que estiver disponível ---
  function wrapScore() {
    var s = window.HY && window.HY.score;
    if (!s) { setTimeout(wrapScore, 30); return; }
    if (s.__progressWrapped) return;
    s.__progressWrapped = true;

    var _reset   = s.reset.bind(s);
    var _correct = s.correct.bind(s);
    var _hide_s  = s.hide.bind(s);

    s.reset = function () {
      count = 0;
      _setSteps(0, TOTAL);
      return _reset();
    };

    s.correct = function () {
      count = Math.min(TOTAL, count + 1);
      _setSteps(count, TOTAL);
      return _correct();
    };

    s.hide = function () {
      _hide();
      return _hide_s();
    };
  }
  wrapScore();

  window.HY.progress = {
    show: function (n, total) { _setSteps(n, total || TOTAL); },
    hide: _hide,
    reset: function () { count = 0; _setSteps(0, TOTAL); },
  };
})();
