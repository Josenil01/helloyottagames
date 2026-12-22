// ALFABETO ESPACIAL (21/12/2026) — substitui o Mercado Alien nesta pasta (URL publica mantida).
// A logica antiga (Aliens Comparadores: < = >) foi guardada sem alteracao em legacy-mercado-alien.js
// (carregada so por legacy-mercado-alien.html, sem link no catalogo).
//
// Fase 1 — MONTAGEM: 26 asteroides com letras numa pilha no chao; o aluno arrasta (ou toca no
// asteroide e depois na casa) cada um para a sua casa A-Z, em qualquer ordem.
//   Casa certa: encaixa, endireita e brilha. Casa errada: HY.score.wrong() e o asteroide volta a pilha.
// Fase 2 — RECOMPENSA: breakout em canvas. Os asteroides montados viram os blocos, a nave do alien e a
//   barra e a bola de energia os destroi. Sem punicao: se a bola cair, volta para a nave.
//
// Pontuacao e etapas (HY.score/HY.progress tem 5 etapas por trilha): HY.score.correct() e chamado so
// quando o total de letras encaixadas chega a 5, 10, 15, 20 e 26 — cada grupo de letras e uma etapa
// (5 x 100 pontos + bonus, como nos outros jogos), em vez de 26 x 100. Cada erro chama HY.score.wrong().
// As estrelas sao calculadas ao fim da montagem (HY.stars.trackComplete) — o breakout nao conta tempo.

HY.stars.init('alfabeto-espacial');

const ASSET = '../assets/image/Assets/';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const ROCK_FILES = ['HY-Asteroide-1.png', 'HY-Asteroide-2.png', 'HY-Asteroide-3.png', 'HY-Asteroide-4.png'];
const STEP_AT = [5, 10, 15, 20, 26]; // letras encaixadas em que uma etapa da barra acende
const BREAKOUT_MS = 45000; // sem uso: limite de tempo do breakout removido

// Calibragem por ano (CLAUDE.md): trilhas 1-4 = 1o ano, 5-8 = 2o ano, 9-12 = 3o ano. Sempre as 26 letras.
//   cell:  caixa da letra-guia na casa (U = maiuscula, L = minuscula)
//   rock:  caixa da letra no asteroide (U, L ou mix = sorteada por asteroide)
//   guide: all = todas as casas com a letra apagada; vowels = so A E I O U; none = casas vazias
//   rot:   giro maximo (graus, para cada lado) dos asteroides na pilha
//   mess:  bagunca da pilha (0 = espalhada em camada baixa; 1 = monte alto e sobreposto)
const TRACKS = [
    { cell: 'U', rock: 'U',   guide: 'all',    rot: 10,  mess: 0.15 }, // 1
    { cell: 'U', rock: 'U',   guide: 'all',    rot: 25,  mess: 0.30 }, // 2
    { cell: 'U', rock: 'U',   guide: 'vowels', rot: 35,  mess: 0.45 }, // 3
    { cell: 'U', rock: 'U',   guide: 'none',   rot: 45,  mess: 0.55 }, // 4
    { cell: 'L', rock: 'L',   guide: 'all',    rot: 30,  mess: 0.40 }, // 5
    { cell: 'L', rock: 'L',   guide: 'all',    rot: 50,  mess: 0.55 }, // 6
    { cell: 'L', rock: 'L',   guide: 'vowels', rot: 70,  mess: 0.65 }, // 7
    { cell: 'L', rock: 'L',   guide: 'none',   rot: 90,  mess: 0.75 }, // 8
    { cell: 'U', rock: 'L',   guide: 'vowels', rot: 120, mess: 0.80 }, // 9  casa maiuscula, asteroide minusculo
    { cell: 'L', rock: 'U',   guide: 'vowels', rot: 150, mess: 0.85 }, // 10 casa minuscula, asteroide maiusculo
    { cell: 'U', rock: 'mix', guide: 'none',   rot: 180, mess: 0.90 }, // 11
    { cell: 'U', rock: 'mix', guide: 'none',   rot: 180, mess: 1.00 }  // 12
];

// ---------- imagens (canvas e fallback) ----------
const IMG = {};
function loadImg(name) { const i = new Image(); i.src = ASSET + name; IMG[name] = i; return i; }
ROCK_FILES.concat(['HY-Nave-Alien.png', 'HY-Bola-Energia.png', 'HY-Bola-Energia-2.png', 'HY-Asteroide-Fragmento.png']).forEach(loadImg);
IMG['HY-Asteroide-1.png'].addEventListener('error', () => document.body.classList.add('ae-noimg'));
function imgOk(name) { const i = IMG[name]; return !!(i && i.complete && i.naturalWidth > 0); }
// Recortes das 3 lascas dentro de HY-Asteroide-Fragmento.png (x, y, w, h em px de 256x256)
const SHARDS = [[145, 45, 75, 70], [35, 65, 100, 110], [140, 145, 85, 75]];

// ---------- estado ----------
let trackIdx = 0;
let cfg = TRACKS[0];
let phase = 'idle';          // idle | build | done | breakout | end
let cells = [];              // { ch, i, el, filled, x, y }
let rocks = [];              // { ch, shown, i, el, rot, file, x, y, hx, hy, placed, z }
let placedCount = 0;
let earnedStars = 1;
let selected = null;
let drag = null;
let L = { W: 0, H: 0, s: 60, a: 54, pile: null };
let pileSeed = 1;

const $ = id => document.getElementById(id);
const stage = $('ae-stage');

// ---------- timeouts do gameplay (cancelados ao sair) ----------
let pendingTimeouts = [];
function later(fn, ms) {
    const id = setTimeout(() => { pendingTimeouts = pendingTimeouts.filter(x => x !== id); fn(); }, ms);
    pendingTimeouts.push(id);
    return id;
}
function clearPendingTimeouts() { pendingTimeouts.forEach(clearTimeout); pendingTimeouts = []; }

// PRNG com semente: a pilha e refeita igual ao redimensionar a janela
function rng(seed) {
    let a = seed >>> 0;
    return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const caseOf = (ch, c) => (c === 'L' ? ch.toLowerCase() : ch);

// ---------- telas ----------
function showScreen(id) {
    if (id !== 'screen-game') { stopBreakout(); clearPendingTimeouts(); phase = 'idle'; }
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
    const target = $(id);
    if (target) target.classList.add('active-screen');
    if (window.HY && HY.result) HY.result.hide();
    if (id === 'screen-levels') renderLevelsGrid();
}

function renderLevelsGrid() {
    HY.stars.renderGrid('levels-grid', {
        onPlay: startLevel,
        // asteroide com a caixa das letras da trilha (A = maiusculas, a = minusculas, Aa = misturadas);
        // o <img> faz utils/visual-assets.js manter este desenho (nao troca pelos objetos do antigo mercado)
        emoji: i => '<span class="ae-track-rock"><img src="' + ASSET + ROCK_FILES[i % 4] + '" alt=""><b>' +
            (i < 4 ? 'A' : i < 8 ? 'a' : 'Aa') + '</b></span>',
        accentColor: '#22d3ee'
    });
}

function setInstruction(text) { $('ae-instruction').textContent = text; }
function showBanner(text) { const b = $('ae-banner'); b.textContent = text; b.hidden = false; }
function hideBanner() { $('ae-banner').hidden = true; }

// ---------- fase 1: montagem ----------
function startLevel(idx) {
    trackIdx = idx;
    cfg = TRACKS[idx];
    clearPendingTimeouts();
    if (HY.transition) HY.transition.cancel();
    stopBreakout();
    phase = 'build';
    placedCount = 0;
    selected = null;
    drag = null;
    earnedStars = 1;
    pileSeed = Math.floor(Math.random() * 1e9);
    HY.score.reset();
    showScreen('screen-game');
    setInstruction('Arraste cada asteroide para a sua letra!');
    $('ae-skip').hidden = true;
    $('ae-canvas').hidden = true;
    $('ae-grid').hidden = false;
    $('ae-rocks').hidden = false;
    hideBanner();
    buildBoard();
    layout(true);
    requestAnimationFrame(() => layout(true));
    HY.score.startChallenge();
}

function buildBoard() {
    const grid = $('ae-grid'), layer = $('ae-rocks');
    grid.innerHTML = '';
    layer.innerHTML = '';
    $('ae-fx').innerHTML = '';
    cells = LETTERS.map((ch, i) => {
        const el = document.createElement('div');
        el.className = 'ae-cell';
        const showGuide = cfg.guide === 'all' || (cfg.guide === 'vowels' && VOWELS.has(ch));
        if (showGuide) {
            const g = document.createElement('span');
            g.className = 'ae-guide';
            g.textContent = caseOf(ch, cfg.cell);
            el.appendChild(g);
        }
        grid.appendChild(el);
        return { ch, i, el, filled: false, x: 0, y: 0 };
    });
    const order = shuffle(LETTERS.map((_, i) => i));
    rocks = order.map((i, z) => {
        const ch = LETTERS[i];
        const rc = cfg.rock === 'mix' ? (Math.random() < 0.5 ? 'U' : 'L') : cfg.rock;
        const el = document.createElement('div');
        el.className = 'ae-rock';
        const file = ROCK_FILES[Math.floor(Math.random() * ROCK_FILES.length)];
        el.style.backgroundImage = "url('" + ASSET + file + "')";
        el.style.zIndex = String(10 + z);
        const letter = document.createElement('span');
        letter.className = 'ae-letter';
        letter.textContent = caseOf(ch, rc);
        const mark = document.createElement('span');
        mark.className = 'ae-mark';
        el.appendChild(letter);
        el.appendChild(mark);
        el.setAttribute('aria-label', 'Asteroide ' + caseOf(ch, rc));
        layer.appendChild(el);
        const rot = (Math.random() * 2 - 1) * cfg.rot;
        return { ch, shown: caseOf(ch, rc), i, el, rot, file, x: 0, y: 0, hx: 0, hy: 0, placed: false, z: 10 + z };
    });
}

// Grade de 26 casas no alto da area (maior tamanho possivel) e pilha no chao, abaixo dela.
function layout(regenPile) {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const pad = Math.max(6, Math.min(W, H) * 0.025);
    const budget = H * 0.56 - pad;
    let best = null;
    for (let c = 5; c <= 13; c++) {
        const rows = Math.ceil(26 / c);
        const s = Math.min((W - 2 * pad) / c, budget / rows);
        if (!best || s > best.s + 0.5) best = { c, rows, s };
    }
    const s = Math.floor(best.s), c = best.c, rows = best.rows;
    const gy0 = pad;
    cells.forEach(cell => {
        const r = Math.floor(cell.i / c), col = cell.i % c;
        const rowCount = r < rows - 1 ? c : 26 - (rows - 1) * c;
        cell.x = W / 2 + (col - (rowCount - 1) / 2) * s;
        cell.y = gy0 + r * s + s / 2;
        const cs = s * 0.9;
        const st = cell.el.style;
        st.left = (cell.x - cs / 2) + 'px';
        st.top = (cell.y - cs / 2) + 'px';
        st.width = cs + 'px';
        st.height = cs + 'px';
        st.fontSize = (cs * 0.46) + 'px';
    });
    const pileTop = gy0 + rows * s + s * 0.3;
    const pile = { left: pad, right: W - pad, top: pileTop, bottom: H - pad * 0.6 };
    const pileW = pile.right - pile.left, pileH = Math.max(10, pile.bottom - pile.top);
    let a = Math.floor(Math.min(s * 0.92, Math.sqrt(pileW * pileH * 0.9 / 26)));
    const changed = regenPile || Math.abs(L.W - W) > 1 || Math.abs(L.H - H) > 1 || L.a0 !== a;
    const a0 = a, prevUsed = L.aUsed;
    L = { W, H, s, a, a0, pile, pad };
    // Se o monte nao couber no chao sem cobrir letras, diminui os asteroides e refaz (mesma semente)
    if (changed) {
        for (let k = 0; k < 8 && computeHeap() > 0; k++) { a = Math.floor(a * 0.93); L.a = a; }
    } else a = L.a = (prevUsed || a);
    L.aUsed = a;
    $('ae-ground').style.height = Math.max(14, pad * 2.2) + 'px';
    rocks.forEach(r => {
        r.el.style.width = a + 'px';
        r.el.style.height = a + 'px';
        r.el.style.fontSize = (a * 0.42) + 'px';
        if (r.placed) { const cell = cells[r.i]; r.x = cell.x; r.y = cell.y; }
    });
    rocks.forEach(r => { if (!r.placed && r !== (drag && drag.moved && drag.r)) { r.x = r.hx; r.y = r.hy; } applyRock(r); });
}

// Pilha no chao: cada asteroide "cai" num x sorteado e para em cima dos que ja estao embaixo.
function computeHeap() {
    const { a, pile } = L;
    const rnd = rng(pileSeed);
    const mess = cfg.mess;
    const dist = a * (0.95 - 0.15 * mess);           // distancia minima entre centros (sobreposicao)
    const spread = (pile.right - pile.left - a) * (1 - 0.25 * mess); // monte mais concentrado quanto maior a bagunca
    const cx = (pile.left + pile.right) / 2;
    const ground = pile.bottom - a / 2;
    const done = [];
    let overflow = 0;
    const restY = x => {
        let y = ground;
        done.forEach(p => {
            const dx = Math.abs(p.hx - x);
            if (dx < dist) y = Math.min(y, p.hy - Math.sqrt(dist * dist - dx * dx));
        });
        return y;
    };
    rocks.forEach(r => {
        if (r.placed) return;
        const K = Math.max(2, Math.round(10 - 7 * mess)); // poucas tentativas = monte irregular
        let bx = cx, by = -Infinity;
        for (let k = 0; k < K || (by < pile.top + a / 2 && k < 40); k++) {
            // tentativas extras (monte cheio) usam a largura toda do chao
            const x = clamp(cx + (rnd() - 0.5) * (k < K ? spread : pile.right - pile.left - a), pile.left + a / 2, pile.right - a / 2);
            const y = restY(x);
            if (y > by) { by = y; bx = x; }
        }
        r.hx = bx;
        if (by < pile.top + a / 2 - 0.5) overflow++;
        r.hy = Math.max(by, pile.top + a / 2);
        done.push(r);
    });
    return overflow; // asteroides que nao couberam no monte (layout() diminui o tamanho e refaz)
}

function applyRock(r) {
    const { a, s } = L;
    let rot = r.rot, k = 1;
    if (r.placed) { rot = 0; k = (s * 0.9) / a; }
    else if (drag && drag.moved && drag.r === r) k = 1.08;
    r.el.style.transform = 'translate(' + (r.x - a / 2) + 'px,' + (r.y - a / 2) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + k.toFixed(3) + ')';
}

function localPoint(e) {
    const rect = stage.getBoundingClientRect();
    // considera um eventual zoom aplicado pelo encaixe da plataforma (rect visual x tamanho de layout)
    const kx = stage.offsetWidth / (rect.width || 1), ky = stage.offsetHeight / (rect.height || 1);
    const bx = stage.clientLeft, by = stage.clientTop;
    return { x: (e.clientX - rect.left) * kx - bx, y: (e.clientY - rect.top) * ky - by };
}

function nearestCell(x, y) {
    let best = null, bd = Infinity;
    cells.forEach(c => { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = c; } });
    return bd <= L.s * 0.62 ? best : null;
}

function rockFromEvent(e) {
    const el = e.target.closest && e.target.closest('.ae-rock');
    return el ? rocks.find(r => r.el === el && !r.placed) : null;
}

function select(r) {
    if (selected) selected.el.classList.remove('ae-sel');
    selected = r;
    if (r) r.el.classList.add('ae-sel');
}

function clearHover() { cells.forEach(c => c.el.classList.remove('ae-hover')); }

function onDown(e) {
    if (phase === 'breakout') { bkDown(e); return; }
    if (phase !== 'build' || drag) return;
    const p = localPoint(e);
    const r = rockFromEvent(e);
    if (r) {
        e.preventDefault();
        drag = { r, id: e.pointerId, sx: p.x, sy: p.y, ox: p.x - r.x, oy: p.y - r.y, moved: false };
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
        return;
    }
    const cell = nearestCell(p.x, p.y);
    if (cell && selected) { tryPlace(selected, cell); return; }
    select(null);
}

function onMove(e) {
    if (phase === 'breakout') { bkMove(e); return; }
    if (!drag || e.pointerId !== drag.id) return;
    const p = localPoint(e);
    if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > 7) {
        drag.moved = true;
        select(null);
        drag.r.el.classList.remove('ae-anim');
        drag.r.el.classList.add('ae-drag');
        drag.r.el.style.zIndex = '999';
    }
    if (!drag.moved) return;
    const r = drag.r, a = L.a;
    r.x = clamp(p.x - drag.ox, a / 2, L.W - a / 2);
    r.y = clamp(p.y - drag.oy, a / 2, L.H - a / 2);
    applyRock(r);
    const cell = nearestCell(r.x, r.y);
    cells.forEach(c => c.el.classList.toggle('ae-hover', c === cell && !c.filled));
}

function onUp(e) {
    if (phase === 'breakout') { bkUp(e); return; }
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    try { stage.releasePointerCapture(e.pointerId); } catch (err) {}
    clearHover();
    d.r.el.classList.remove('ae-drag');
    if (phase !== 'build') return;
    if (d.moved) {
        const cell = e.type === 'pointercancel' ? null : nearestCell(d.r.x, d.r.y);
        if (cell) tryPlace(d.r, cell);
        else returnHome(d.r);
    } else {
        select(selected === d.r ? null : d.r); // toque simples: escolhe o asteroide e depois a casa
    }
}

function returnHome(r) {
    r.el.style.zIndex = String(r.z);
    r.el.classList.add('ae-anim');
    r.x = r.hx; r.y = r.hy;
    applyRock(r);
}

function tryPlace(r, cell) {
    select(null);
    if (cell.filled) { returnHome(r); return; }
    if (cell.ch === r.ch) {
        r.placed = true;
        cell.filled = true;
        cell.el.classList.add('ae-filled');
        r.x = cell.x; r.y = cell.y;
        r.el.classList.add('ae-anim', 'ae-placed');
        r.el.style.zIndex = '5';
        applyRock(r);
        later(() => { r.el.classList.remove('ae-glow'); void r.el.offsetWidth; r.el.classList.add('ae-glow'); sparkle(cell.x, cell.y); }, 300);
        HY.playWin();
        placedCount++;
        if (STEP_AT.includes(placedCount)) HY.score.correct(); // acende uma etapa da barra (5 etapas)
        if (placedCount === 26) completeBuild();
    } else {
        HY.playLose();
        HY.score.wrong();
        cell.el.classList.remove('ae-wrong');
        void cell.el.offsetWidth;
        cell.el.classList.add('ae-wrong');
        later(() => cell.el.classList.remove('ae-wrong'), 600);
        // mostra o asteroide na casa errada por um instante e devolve para a pilha
        r.el.classList.add('ae-anim');
        r.x = cell.x; r.y = cell.y;
        applyRock(r);
        later(() => { if (!r.placed && phase === 'build') returnHome(r); }, 260);
    }
}

function sparkle(x, y) {
    const fx = $('ae-fx');
    const colors = ['#fde68a', '#6ce67d', '#22d3ee', '#d046d9', '#ffffff'];
    const R = L.s * 0.7;
    for (let k = 0; k < 12; k++) {
        const sp = document.createElement('span');
        sp.className = 'ae-spark';
        const ang = (k / 12) * Math.PI * 2 + Math.random() * 0.4;
        const d = R * (0.6 + Math.random() * 0.5);
        sp.style.left = x + 'px';
        sp.style.top = y + 'px';
        sp.style.background = colors[k % colors.length];
        sp.style.setProperty('--dx', (Math.cos(ang) * d).toFixed(1) + 'px');
        sp.style.setProperty('--dy', (Math.sin(ang) * d).toFixed(1) + 'px');
        fx.appendChild(sp);
        setTimeout(() => sp.remove(), 750);
    }
}

function completeBuild() {
    phase = 'done';
    earnedStars = HY.stars.trackComplete(trackIdx); // estrelas so da montagem (erros + tempo ate aqui)
    HY.elapsed.stopTrail();
    later(() => showBanner('ALFABETO COMPLETO!'), 450);
    later(() => { HY.transition.next(startBreakout); }, 2000);
}

// ---------- fase 2: breakout de recompensa ----------
const ctx = $('ae-canvas').getContext('2d');
let bk = null;
let rafId = 0;
const keys = { left: false, right: false };

function startBreakout() {
    if (phase !== 'done') return;
    phase = 'breakout';
    hideBanner();
    $('ae-grid').hidden = true;
    $('ae-rocks').hidden = true;
    $('ae-fx').innerHTML = '';
    $('ae-canvas').hidden = false;
    $('ae-skip').hidden = false;
    setInstruction('Destrua os asteroides com a bola de energia!');
    const blocks = rocks.map(r => ({ i: r.i, ch: r.shown, file: r.file, alive: true }));
    bk = {
        blocks, parts: [], shipX: L.W / 2, targetX: null, pointer: false,
        ball: { x: L.W / 2, y: L.H / 2, vx: 0, vy: 0, stuck: true, launchAt: performance.now() + 1100 },
        start: performance.now(), last: performance.now(), endAt: 0
    };
    resizeCanvas();
    rafId = requestAnimationFrame(loop);
}

function resizeCanvas() {
    const cv = $('ae-canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(L.W * dpr);
    cv.height = Math.round(L.H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function stopBreakout() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    keys.left = keys.right = false;
}

function geo() {
    const W = L.W, H = L.H;
    const sw = clamp(W * 0.17, 110, 250), sh = sw / 2;
    const imgTop = H - L.pad * 0.5 - sh * 0.82;      // a arte e transparente abaixo de ~82% da altura
    const br = Math.max(9, L.s * 0.15);             // raio da bola
    const blockR = L.s * 0.9 * 0.42;                // raio de colisao dos asteroides
    const speed = clamp(H * 0.85, 300, 820);         // px/s
    return { W, H, sw, sh, imgTop, br, blockR, speed };
}
// superficie da nave: cabeca do alien no centro, casco nas laterais
function shipSurface(g, dx) { return Math.abs(dx) < g.sw * 0.2 ? g.imgTop + g.sh * 0.14 : g.imgTop + g.sh * 0.44; }

function launch(now) {
    const b = bk.ball, g = geo();
    if (!b.stuck) return;
    const ang = (Math.random() * 2 - 1) * 0.45;
    b.vx = Math.sin(ang) * g.speed;
    b.vy = -Math.cos(ang) * g.speed;
    b.stuck = false;
}

function loop(now) {
    if (phase !== 'breakout' || !bk) { rafId = 0; return; }
    const dt = Math.min(0.033, Math.max(0, (now - bk.last) / 1000));
    bk.last = now;
    update(dt, now);
    draw(now);
    if (phase !== 'breakout') return;
    rafId = requestAnimationFrame(loop);
}

function explode(x, y, r) {
    for (let k = 0; k < 3; k++) {
        const ang = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 220;
        bk.parts.push({ kind: 'shard', k, x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 80, rot: 0, vr: (Math.random() * 2 - 1) * 8, size: r * (0.7 + Math.random() * 0.4), life: 0.9, max: 0.9 });
    }
    for (let k = 0; k < 14; k++) {
        const ang = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 260;
        bk.parts.push({ kind: 'spark', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, size: 2 + Math.random() * 3, color: ['#fde68a', '#22d3ee', '#ffffff', '#fb923c'][k % 4], life: 0.55, max: 0.55 });
    }
    bk.parts.push({ kind: 'ring', x, y, size: r, life: 0.35, max: 0.35 });
}

function update(dt, now) {
    const g = geo();
    // nave: teclado (setas) ou ponteiro (mouse/toque)
    if (keys.left || keys.right) {
        bk.targetX = null;
        bk.shipX += (keys.right ? 1 : -1) * g.W * 1.2 * dt;
    } else if (bk.targetX !== null) {
        bk.shipX += (bk.targetX - bk.shipX) * (1 - Math.exp(-dt * 22));
    }
    bk.shipX = clamp(bk.shipX, g.sw / 2, g.W - g.sw / 2);

    const b = bk.ball;
    if (b.stuck) {
        b.x = bk.shipX;
        b.y = shipSurface(g, 0) - g.br;
        if (now >= b.launchAt) launch(now);
    } else {
        const steps = Math.max(1, Math.ceil(g.speed * dt / (g.br * 0.5)));
        const h = dt / steps;
        for (let st = 0; st < steps && !b.stuck; st++) {
            b.x += b.vx * h;
            b.y += b.vy * h;
            if (b.x < g.br) { b.x = g.br; b.vx = Math.abs(b.vx); }
            if (b.x > g.W - g.br) { b.x = g.W - g.br; b.vx = -Math.abs(b.vx); }
            if (b.y < g.br) { b.y = g.br; b.vy = Math.abs(b.vy); }
            // asteroides
            for (const blk of bk.blocks) {
                if (!blk.alive) continue;
                const c = cells[blk.i];
                const dx = b.x - c.x, dy = b.y - c.y, dist = Math.hypot(dx, dy);
                if (dist < g.blockR + g.br) {
                    const nx = dx / (dist || 1), ny = dy / (dist || 1);
                    const dot = b.vx * nx + b.vy * ny;
                    if (dot < 0) { b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; }
                    b.x = c.x + nx * (g.blockR + g.br + 0.5);
                    b.y = c.y + ny * (g.blockR + g.br + 0.5);
                    blk.alive = false;
                    explode(c.x, c.y, g.blockR);
                    HY.playWin();
                    break;
                }
            }
            // nave
            const sdx = b.x - bk.shipX;
            const surf = shipSurface(g, sdx);
            if (b.vy > 0 && Math.abs(sdx) < g.sw * 0.48 + g.br && b.y + g.br >= surf && b.y + g.br <= surf + g.sh * 0.3) {
                const off = clamp(sdx / (g.sw / 2), -1, 1);
                const ang = off * 1.05; // ate ~60 graus
                b.vx = Math.sin(ang) * g.speed;
                b.vy = -Math.cos(ang) * g.speed;
                b.y = surf - g.br;
            }
            // caiu: sem punicao, volta para a nave
            if (b.y - g.br > g.H) {
                b.stuck = true;
                b.launchAt = now + 900;
            }
        }
        // evita bola quase horizontal (rebate sem fim de parede a parede)
        const sp = Math.hypot(b.vx, b.vy) || g.speed;
        b.vx = b.vx / sp * g.speed; b.vy = b.vy / sp * g.speed;
        if (Math.abs(b.vy) < g.speed * 0.3) {
            b.vy = (b.vy < 0 ? -1 : 1) * g.speed * 0.3;
            b.vx = (b.vx < 0 ? -1 : 1) * Math.sqrt(g.speed * g.speed - b.vy * b.vy);
        }
    }
    // particulas
    bk.parts.forEach(p => {
        p.life -= dt;
        if (p.kind === 'ring') return;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind === 'shard') { p.vy += 600 * dt; p.rot += p.vr * dt; }
        else { p.vx *= 0.96; p.vy *= 0.96; }
    });
    bk.parts = bk.parts.filter(p => p.life > 0);
    // fim: todos destruidos ou tempo da recompensa esgotado
    if (!bk.endAt && bk.blocks.every(x => !x.alive)) { bk.endAt = now + 1100; showBanner('MUITO BEM!'); }
    // Limite de 45 s removido (pedido do usuario): a fase so termina ao destruir tudo ou ao tocar em Pular.
    // if ((bk.endAt && now >= bk.endAt) || now - bk.start >= BREAKOUT_MS) finishBreakout();
    if (bk.endAt && now >= bk.endAt) finishBreakout();
}

function drawRockBlock(x, y, size, file, ch) {
    if (imgOk(file)) ctx.drawImage(IMG[file], x - size / 2, y - size / 2, size, size);
    else {
        ctx.fillStyle = '#a78bcb'; ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, size * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const fs = size * 0.42;
    ctx.font = '900 ' + fs + 'px Nunito, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = fs * 0.28; ctx.strokeStyle = '#3b2416';
    ctx.strokeText(ch, x, y - fs * 0.04);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(ch, x, y - fs * 0.04);
}

function draw(now) {
    const g = geo();
    ctx.clearRect(0, 0, g.W, g.H);
    // asteroides restantes
    const size = L.s * 0.9;
    bk.blocks.forEach(blk => { if (blk.alive) { const c = cells[blk.i]; drawRockBlock(c.x, c.y, size, blk.file, blk.ch); } });
    // particulas
    bk.parts.forEach(p => {
        const t = p.life / p.max;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, t * 1.4));
        if (p.kind === 'shard') {
            ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            if (imgOk('HY-Asteroide-Fragmento.png')) {
                const [sx, sy, sw2, sh2] = SHARDS[p.k];
                const k = p.size / Math.max(sw2, sh2);
                ctx.drawImage(IMG['HY-Asteroide-Fragmento.png'], sx, sy, sw2, sh2, -sw2 * k / 2, -sh2 * k / 2, sw2 * k, sh2 * k);
            } else {
                ctx.fillStyle = '#b79bd6'; ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(-p.size / 2, -p.size / 3); ctx.lineTo(p.size / 2, -p.size / 4); ctx.lineTo(p.size / 5, p.size / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
        } else if (p.kind === 'spark') {
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4 * t + 1;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - t * 0.8), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    });
    // nave do alien
    if (imgOk('HY-Nave-Alien.png')) ctx.drawImage(IMG['HY-Nave-Alien.png'], bk.shipX - g.sw / 2, g.imgTop, g.sw, g.sh);
    else {
        ctx.fillStyle = '#c84fd8'; ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(bk.shipX, g.imgTop + g.sh * 0.6, g.sw * 0.48, g.sh * 0.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7ed957';
        ctx.beginPath(); ctx.arc(bk.shipX, g.imgTop + g.sh * 0.32, g.sh * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // bola de energia piscante
    const b = bk.ball;
    const blink = Math.floor(now / 110) % 2;
    const pulse = 0.5 + 0.5 * Math.sin(now / 90);
    ctx.save();
    ctx.shadowColor = blink ? '#fde68a' : '#22d3ee';
    ctx.shadowBlur = 12 + pulse * 14;
    const file = blink ? 'HY-Bola-Energia-2.png' : 'HY-Bola-Energia.png';
    const ds = g.br * 3.3;
    if (imgOk(file)) ctx.drawImage(IMG[file], b.x - ds / 2, b.y - ds / 2, ds, ds);
    else {
        const grd = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, g.br * 1.4);
        grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.5, blink ? '#fde68a' : '#22d3ee'); grd.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(b.x, b.y, g.br * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

function bkDown(e) {
    if (!bk) return;
    const p = localPoint(e);
    bk.pointer = true;
    bk.targetX = p.x;
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    if (bk.ball.stuck) launch(performance.now());
}
function bkMove(e) {
    if (!bk) return;
    if (e.pointerType === 'mouse' || bk.pointer) bk.targetX = localPoint(e).x;
}
function bkUp(e) {
    if (!bk) return;
    bk.pointer = false;
    try { stage.releasePointerCapture(e.pointerId); } catch (err) {}
}

function finishBreakout() {
    if (phase !== 'breakout') return;
    phase = 'end';
    stopBreakout();
    $('ae-skip').hidden = true;
    hideBanner();
    const isFinal = trackIdx === TRACKS.length - 1;
    HY.result.show({
        stars: earnedStars,
        title: isFinal ? 'Jogo concluído!' : undefined,
        onContinue: () => showScreen('screen-levels')
    });
}

function quitGame() {
    clearPendingTimeouts();
    if (HY.transition) HY.transition.cancel();
    stopBreakout();
    drag = null;
    select(null);
    phase = 'idle';
    showScreen('screen-levels');
}

// ---------- eventos ----------
stage.addEventListener('pointerdown', onDown);
stage.addEventListener('pointermove', onMove);
stage.addEventListener('pointerup', onUp);
stage.addEventListener('pointercancel', onUp);
stage.addEventListener('contextmenu', e => e.preventDefault());

window.addEventListener('keydown', e => {
    if (phase !== 'breakout') return;
    if (e.key === 'ArrowLeft') { keys.left = true; e.preventDefault(); }
    else if (e.key === 'ArrowRight') { keys.right = true; e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'ArrowUp') { if (bk) launch(performance.now()); e.preventDefault(); }
});
window.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'ArrowRight') keys.right = false;
});

// Redimensionar: refaz grade, pilha e canvas
function relayout() {
    if (phase === 'idle' || !cells.length) return;
    layout(false);
    if (phase === 'breakout') resizeCanvas();
}
if (window.ResizeObserver) new ResizeObserver(relayout).observe(stage);
else window.addEventListener('resize', relayout);
