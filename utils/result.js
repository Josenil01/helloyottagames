/* HY.result — tela de resultado padrão de todos os jogos (14/12/2026).
   Painel branco com borda laranja: título "Trilha concluída!", 3 estrelas de desempenho
   (as mesmas do card da trilha), troféu, mensagem e botão verde "Continuar".
   Uma palavra nunca é dividida entre linhas: o botão e o título reduzem a fonte para caber.

   Uso:
     HY.result.show({
       stars: 3,                       // opcional; padrão: HY.stars.getLastEarned() (chame trackComplete antes)
       title: 'Trilha concluída!',     // opcional
       message: 'Você foi incrível!',  // opcional
       button: 'Continuar',            // opcional
       onContinue: function () { ... } // obrigatório: o que o jogo fazia no botão antigo
     });
     HY.result.hide();
   Carregar depois de stars.js (React: antes do Babel; Vanilla: antes do main.js).
*/
window.HY = window.HY || {};
(function () {
  'use strict';

  var CSS =
    '#hy-result{position:fixed;inset:0;z-index:20000;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(30,6,48,.62);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);padding:16px;' +
      'word-break:normal;overflow-wrap:normal;hyphens:manual}' +
    '#hy-result[hidden]{display:none}' +
    '#hy-result .hy-res-panel{background:#fff;border:6px solid #ffa800;border-radius:32px;' +
      'box-shadow:0 10px 0 #c98500,0 24px 50px rgba(0,0,0,.35);width:min(92vw,380px);max-height:94dvh;overflow:auto;' +
      'padding:clamp(18px,4vh,30px) clamp(18px,5vw,30px);text-align:center;font-family:Nunito,system-ui,sans-serif;' +
      'animation:hy-res-pop .35s cubic-bezier(.2,1.4,.4,1)}' +
    '@keyframes hy-res-pop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}' +
    '#hy-result .hy-res-title{font-family:"Luckiest Guy",cursive;color:#48076a;line-height:1.05;margin:0 0 .25em;' +
      'font-size:clamp(1.9rem,9vw,2.9rem);text-transform:uppercase;letter-spacing:.5px}' +
    '#hy-result .hy-res-stars{display:flex;justify-content:center;gap:.15em;font-size:clamp(2.8rem,13vw,3.6rem);' +
      'line-height:1;margin:.1em 0 .2em}' +
    '#hy-result .hy-res-star{color:#e2e8f0;-webkit-text-stroke:2px #cbd5e1;transform:scale(.6);opacity:0;' +
      'animation:hy-res-star .4s cubic-bezier(.2,1.6,.4,1) forwards}' +
    '#hy-result .hy-res-star.on{color:#fbbf24;-webkit-text-stroke:2px #d97706;text-shadow:0 3px 0 #d97706}' +
    '#hy-result .hy-res-star:nth-child(2){animation-delay:.15s;margin-top:-.18em}' +
    '#hy-result .hy-res-star:nth-child(3){animation-delay:.3s}' +
    '@keyframes hy-res-star{to{transform:scale(1);opacity:1}}' +
    '#hy-result .hy-res-trophy{display:block;width:clamp(96px,30vw,128px);height:auto;margin:.2em auto .4em}' +
    '#hy-result .hy-res-trophy-emoji{font-size:clamp(4.5rem,20vw,6rem);line-height:1.1;margin:.1em 0 .2em}' +
    '#hy-result .hy-res-msg{font-size:clamp(1.05rem,4.5vw,1.25rem);font-weight:700;color:#475569;margin:0 0 1.2em}' +
    '#hy-result .hy-res-btn{display:block;width:100%;border:0;cursor:pointer;border-radius:30px;background:#6ce67d;' +
      'color:#48076a;font-family:"Luckiest Guy",cursive;text-transform:uppercase;white-space:nowrap;' +
      'font-size:clamp(1.5rem,8vw,2.4rem);letter-spacing:1px;padding:.55em .4em .45em;' +
      'box-shadow:0 9px 0 #3db54a,0 16px 24px rgba(0,0,0,.18);transition:transform .12s,box-shadow .12s}' +
    '#hy-result .hy-res-btn:hover{transform:translateY(-2px)}' +
    '#hy-result .hy-res-btn:active{transform:translateY(7px);box-shadow:0 2px 0 #3db54a}' +
    '#hy-result .hy-res-btn:focus-visible{outline:4px solid #48076a;outline-offset:3px}';

  function injectCss() {
    if (document.getElementById('hy-result-css')) return;
    var s = document.createElement('style');
    s.id = 'hy-result-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  // Reduz a fonte até o texto caber numa linha (nunca quebra a palavra).
  function fitOneLine(el, minPx) {
    var size = parseFloat(getComputedStyle(el).fontSize) || 32;
    var guard = 40;
    while (el.scrollWidth > el.clientWidth + 1 && size > (minPx || 14) && guard--) {
      size -= 1;
      el.style.fontSize = size + 'px';
    }
  }
  // Título pode ter 2 linhas, mas nenhuma palavra pode passar da largura.
  function fitWords(el, minPx) {
    var size = parseFloat(getComputedStyle(el).fontSize) || 40;
    var guard = 40;
    while (el.scrollWidth > el.clientWidth + 1 && size > (minPx || 16) && guard--) {
      size -= 1;
      el.style.fontSize = size + 'px';
    }
  }

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  var root = null, onContinue = null;

  function build() {
    injectCss();
    root = document.createElement('div');
    root.id = 'hy-result';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'hy-res-title');
    document.body.appendChild(root);
  }

  function show(opts) {
    opts = opts || {};
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { show(opts); }); return; }
    if (!root) build();
    var stars = opts.stars;
    if (stars == null && window.HY.stars && HY.stars.getLastEarned) stars = HY.stars.getLastEarned();
    stars = Math.max(0, Math.min(3, Math.round(stars || 0)));
    onContinue = typeof opts.onContinue === 'function' ? opts.onContinue : null;

    var starsHtml = '';
    for (var i = 0; i < 3; i++) starsHtml += '<span class="hy-res-star' + (i < stars ? ' on' : '') + '">★</span>';
    var trophy = '../assets/image/Assets/HY-Trofeu.png';

    root.innerHTML =
      '<div class="hy-res-panel">' +
        '<h2 class="hy-res-title" id="hy-res-title">' + esc(opts.title || 'Trilha concluída!') + '</h2>' +
        '<div class="hy-res-stars" role="img" aria-label="' + stars + ' de 3 estrelas">' + starsHtml + '</div>' +
        '<img class="hy-res-trophy" src="' + trophy + '" alt="Troféu" ' +
          'onerror="this.outerHTML=\'<div class=&quot;hy-res-trophy-emoji&quot;>🏆</div>\'">' +
        '<p class="hy-res-msg">' + esc(opts.message || 'Você foi incrível!') + '</p>' +
        '<button type="button" class="hy-res-btn">' + esc(opts.button || 'Continuar') + '</button>' +
      '</div>';
    root.hidden = false;
    document.documentElement.classList.add('hy-result-open');

    var btn = root.querySelector('.hy-res-btn');
    btn.addEventListener('click', function () {
      var fn = onContinue;
      hide();
      if (fn) fn();
    });
    fitWords(root.querySelector('.hy-res-title'), 18);
    fitOneLine(btn, 14);
  }

  function hide() {
    if (root) { root.hidden = true; root.innerHTML = ''; }
    onContinue = null;
    document.documentElement.classList.remove('hy-result-open');
  }

  window.HY.result = { show: show, hide: hide, isOpen: function () { return !!(root && !root.hidden); } };
})();
