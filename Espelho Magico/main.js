HY.stars.init('espelho-magico');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;
const CHALLENGE_TYPES = ['mirror-select', 'mirror-select', 'mirror-select', 'color-fill', 'color-fill'];
const SIDES = ['top', 'bottom', 'left', 'right'];

const COLOR_PALETTE = ['#48076a', '#ffa800', '#d046d9', '#01bebc', '#6ce67d', '#ff3041', '#0a40b5'];

// Banco fixo de figuras (poliminos). Cada uma tem no maximo 7 celulas
// (mesmo tamanho da paleta), para que toda celula receba uma cor unica.
// Camada 'facil' = as 7 pecas classicas do Tetris (I, O, T, S, Z, J, L).
const SHAPE_DEFS = [
    // -- facil: tetrominos do Tetris (4 celulas) --
    { tier: 'facil', rows: 1, cols: 4, cells: [[0,0],[0,1],[0,2],[0,3]] },           // I
    { tier: 'facil', rows: 2, cols: 2, cells: [[0,0],[0,1],[1,0],[1,1]] },           // O
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,0],[0,1],[0,2],[1,1]] },           // T
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,1],[0,2],[1,0],[1,1]] },           // S
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,0],[0,1],[1,1],[1,2]] },           // Z
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,0],[1,0],[1,1],[1,2]] },           // J
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,2],[1,0],[1,1],[1,2]] },           // L
    // -- medio: pentominos (5 celulas) --
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,0],[0,1],[1,1],[1,2],[2,2]] },
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,1],[1,0],[1,1],[1,2],[2,1]] },
    { tier: 'medio', rows: 2, cols: 3, cells: [[0,0],[0,1],[0,2],[1,0],[1,2]] },
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,0],[1,0],[1,1],[2,1],[2,2]] },
    { tier: 'medio', rows: 3, cols: 2, cells: [[0,0],[0,1],[1,1],[2,0],[2,1]] },
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,1],[1,1],[2,0],[2,1],[2,2]] },
    { tier: 'medio', rows: 4, cols: 2, cells: [[0,0],[1,0],[2,0],[3,0],[3,1]] },
    { tier: 'medio', rows: 3, cols: 2, cells: [[0,0],[0,1],[1,0],[1,1],[2,0]] },
    { tier: 'medio', rows: 4, cols: 2, cells: [[0,1],[1,0],[1,1],[2,0],[3,0]] },
    { tier: 'medio', rows: 4, cols: 2, cells: [[0,1],[1,0],[1,1],[2,1],[3,1]] },
    // -- dificil: hexominos/heptominos (6-7 celulas) --
    { tier: 'dificil', rows: 3, cols: 4, cells: [[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]] },
    { tier: 'dificil', rows: 3, cols: 3, cells: [[0,0],[0,1],[0,2],[1,0],[2,0],[2,1]] },
    { tier: 'dificil', rows: 4, cols: 3, cells: [[0,1],[0,2],[1,0],[1,1],[2,1],[2,2],[3,2]] },
    { tier: 'dificil', rows: 4, cols: 3, cells: [[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]] },
    { tier: 'dificil', rows: 3, cols: 3, cells: [[0,0],[0,1],[0,2],[1,1],[2,0],[2,1],[2,2]] },
    { tier: 'dificil', rows: 3, cols: 3, cells: [[0,0],[0,1],[1,1],[1,2],[2,0],[2,1],[2,2]] },
    { tier: 'dificil', rows: 2, cols: 4, cells: [[0,0],[0,1],[0,2],[0,3],[1,0],[1,3]] },
    { tier: 'dificil', rows: 3, cols: 3, cells: [[0,0],[0,1],[1,1],[1,2],[2,1],[2,2]] },
    { tier: 'dificil', rows: 4, cols: 3, cells: [[0,0],[1,0],[1,1],[2,1],[3,1],[3,2]] },
    { tier: 'dificil', rows: 3, cols: 3, cells: [[0,1],[1,0],[1,1],[1,2],[2,0],[2,2]] },
];

function tierForTrack(idx) {
    if (idx < 4) return 'facil';
    if (idx < 8) return 'medio';
    return 'dificil';
}

function hintPercentForTrack(idx) {
    if (idx < 4) return 0.6;
    if (idx < 8) return 0.3;
    return 0;
}

let currentTrack = 0;
let challengeIdx = 0;
let challengeShapeDefs = [];
let challengeSides = [];
let currentChallenge = null;

function init() {
    HY.stars.init('espelho-magico');
    updateGlobalStats();
}

function updateGlobalStats() {
    let total = 0;
    for (let i = 0; i < TRACK_COUNT; i++) total += HY.stars.getStars(i);
    document.getElementById('total-stars').textContent = `⭐ ${total}/${TRACK_COUNT * 3}`;
    const tracksBadge = document.getElementById('tracks-star-count');
    if (tracksBadge) tracksBadge.textContent = `⭐ ${total}`;
}

function changeScreen(id) {
    if (window.HY && HY.result) HY.result.hide();
    if (typeof abortDemo === 'function') abortDemo(); // sair da tela de jogo cancela o exemplo
    const hud = document.getElementById('hy-hud');
    if (hud) hud.style.display = id === 'game' ? 'flex' : 'none';
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + id).classList.add('active');
    updateGlobalStats();
    if (id === 'tracks') renderTracksGrid();
}

function renderTracksGrid() {
    HY.stars.renderGrid('track-grid', {
        onPlay: startTrack,
        emoji: () => '🪞',
        accentColor: '#d046d9'
    });
}

function startTrack(idx) {
    currentTrack = idx;
    challengeIdx = 0;
    const tier = tierForTrack(idx);
    const fullPool = SHAPE_DEFS.filter(s => s.tier === tier);

/* antes (figuras sorteadas sem considerar o lado do espelho):
    // Tipo 1 precisa de 3 opcoes distintas (eixo correto + 2 eixos errados).
    // Figuras com 1 linha/coluna (ex: peca I do Tetris) tem um eixo "de
    // mentira" onde refletir nao muda nada, o que colidiria duas opcoes.
    // Elas continuam disponiveis no Tipo 2, que so precisa de 1 resposta certa.
    const type1Pool = fullPool.filter(s => s.rows > 1 && s.cols > 1);
    const type1Shapes = HY.rand.pick(type1Pool.length ? type1Pool : fullPool, 3);
    const type2Shapes = HY.rand.pick(fullPool, 2);
    challengeShapeDefs = type1Shapes.concat(type2Shapes);

*/
    // Lado do espelho por desafio (trilhas 1-4 fixas; 5-12 intercaladas) e figuras validas para cada lado.
    // Tipo 1 precisa de 3 opcoes distintas: figuras com 1 linha/coluna (peca I) ficam de fora dele; no Tipo 2
    // so entram nos lados em que o reflexo muda a figura (validSidesFor).
    challengeSides = sidesForTrack(idx);
    challengeShapeDefs = pickShapesForTrack(fullPool, challengeSides);

    HY.score.reset();
    changeScreen('game');
    loadChallenge(true);
}

/* ---------------------------------------------------------
   Geometria: instancia uma figura com cores unicas por celula
   e produz reflexos horizontais/verticais/duplos.
--------------------------------------------------------- */
// Evita eixos "de mentira": se a figura tem so 1 linha/coluna, refletir
// naquele eixo nao muda nada (viraria uma copia identica ao original).
function validSidesFor(def) {
    let sides = SIDES;
    if (def.rows === 1) sides = sides.filter(s => s !== 'top' && s !== 'bottom');
    if (def.cols === 1) sides = sides.filter(s => s !== 'left' && s !== 'right');
    return sides;
}

function pickSide(def) {
    const sides = validSidesFor(def);
    return sides[Math.floor(Math.random() * sides.length)];
}

function instantiateShape(def) {
    const palette = HY.shuffle(COLOR_PALETTE).slice(0, def.cells.length);
    const cells = def.cells.map(([r, c], i) => ({ r, c, color: palette[i] }));
    return { rows: def.rows, cols: def.cols, cells };
}

function reflectInstance(instance, axis) {
    const cells = instance.cells.map(cell => {
        let nr = cell.r, nc = cell.c;
        if (axis === 'v' || axis === 'hv') nr = instance.rows - 1 - cell.r;
        if (axis === 'h' || axis === 'hv') nc = instance.cols - 1 - cell.c;
        return { r: nr, c: nc, color: cell.color };
    });
    return { rows: instance.rows, cols: instance.cols, cells };
}

function cloneInstance(instance) {
    return { rows: instance.rows, cols: instance.cols, cells: instance.cells.map(c => ({ ...c })) };
}

/* ---------------------------------------------------------
   Renderizacao de uma figura numa grid CSS.
--------------------------------------------------------- */
function renderShapeGrid(container, instance, opts) {
    opts = opts || {};
    container.style.gridTemplateColumns = `repeat(${instance.cols}, var(--cell-size))`;
    container.style.gridTemplateRows = `repeat(${instance.rows}, var(--cell-size))`;

    const map = {};
    instance.cells.forEach(cell => { map[cell.r + '_' + cell.c] = cell; });

    let html = '';
    for (let r = 0; r < instance.rows; r++) {
        for (let c = 0; c < instance.cols; c++) {
            const cell = map[r + '_' + c];
            if (!cell) { html += '<div class="shape-cell empty"></div>'; continue; }
            if (cell.color) {
                html += `<div class="shape-cell filled" style="background:${cell.color};" data-r="${r}" data-c="${c}"></div>`;
            } else {
                html += `<div class="shape-cell blank" data-r="${r}" data-c="${c}"></div>`;
            }
        }
    }
    container.innerHTML = html;

    if (opts.onCellClick) {
        container.querySelectorAll('.shape-cell.blank').forEach(el => {
            el.onclick = () => opts.onCellClick(+el.dataset.r, +el.dataset.c, el);
        });
    }
}


/* Lado do espelho por trilha: 1 = esquerda, 2 = direita, 3 = em cima, 4 = embaixo (5 desafios cada);
   5-12 = os 4 lados embaralhados (um deles repete), nunca o mesmo lado em desafios seguidos. */
function sidesForTrack(idx) {
    if (idx < 4) return new Array(CHALLENGES_PER_TRACK).fill(['left', 'right', 'top', 'bottom'][idx]);
    for (;;) {
        const extra = SIDES[Math.floor(Math.random() * SIDES.length)];
        const seq = HY.shuffle(SIDES.concat([extra]));
        let ok = true;
        for (let i = 1; i < seq.length; i++) if (seq[i] === seq[i - 1]) ok = false;
        if (ok) return seq;
    }
}

function pickShapesForTrack(fullPool, sides) {
    const used = [];
    return sides.map((side, i) => {
        const isT1 = CHALLENGE_TYPES[i] === 'mirror-select';
        let pool = fullPool.filter(d => validSidesFor(d).includes(side) && (!isT1 || (d.rows > 1 && d.cols > 1)));
        if (!pool.length) pool = fullPool;
        const fresh = pool.filter(d => !used.includes(d));
        const d = HY.rand.pick(fresh.length ? fresh : pool, 1)[0];
        used.push(d);
        return d;
    });
}

function axisForSide(side) { return (side === 'top' || side === 'bottom') ? 'v' : 'h'; }

// Monta [RESPOSTA | espelho | FIGURA] conforme o lado do espelho em relacao a figura.
// left: RESPOSTA|espelho|FIGURA; right: FIGURA|espelho|RESPOSTA; top: RESPOSTA/espelho/FIGURA (coluna); bottom: FIGURA/espelho/RESPOSTA.
function buildMirrorLayout(area, side, answerEl, figureEl) {
    const vert = (side === 'top' || side === 'bottom');
    area.className = 'figure-area t1 ' + (vert ? 'vert' : 'horz') + ' sd-' + side;
    area.innerHTML = '';
    const bar = document.createElement('div');
    bar.className = 'mirror-bar ' + (vert ? 'horizontal' : 'vertical');
    bar.textContent = '🪞';
    const order = (side === 'left' || side === 'top') ? [answerEl, bar, figureEl] : [figureEl, bar, answerEl];
    order.forEach(el => area.appendChild(el));
    const host = area.closest('#type1-area, #type2-area, #demo-area');
    if (host) host.classList.toggle('vert', vert);
    return bar;
}

/* Arrastar e soltar por pointer events (mouse e toque); o clique continua valendo como atalho.
   opts: canStart(), makeGhost(), hitTest(x,y) -> alvo|null, setHover(alvo,bool), onDrop(alvo). */
function enableDrag(el, opts) {
    let st = null;
    el.addEventListener('pointerdown', e => {
        if (e.button !== undefined && e.button !== 0) return;
        if (!opts.canStart()) return;
        st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, drag: false, ghost: null, hover: null };
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    el.addEventListener('pointermove', e => {
        if (!st || e.pointerId !== st.id) return;
        if (!st.drag) {
            if (Math.hypot(e.clientX - st.x0, e.clientY - st.y0) < 8) return;
            st.drag = true;
            st.ghost = opts.makeGhost();
            st.ghost.classList.add('drag-ghost');
            document.body.appendChild(st.ghost);
            el.classList.add('drag-src');
        }
        st.ghost.style.left = e.clientX + 'px';
        st.ghost.style.top = e.clientY + 'px';
        const tg = opts.hitTest(e.clientX, e.clientY);
        if (tg !== st.hover) {
            if (st.hover) opts.setHover(st.hover, false);
            if (tg) opts.setHover(tg, true);
            st.hover = tg;
        }
    });
    const end = (e, cancel) => {
        if (!st || e.pointerId !== st.id) return;
        const s = st; st = null;
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
        if (!s.drag) return;
        s.ghost.remove();
        el.classList.remove('drag-src');
        if (s.hover) opts.setHover(s.hover, false);
        el._noClick = true;                       // evita o clique "fantasma" depois do arraste
        setTimeout(() => { el._noClick = false; }, 300);
        if (!cancel && s.hover && opts.canStart()) opts.onDrop(s.hover);
    };
    el.addEventListener('pointerup', e => end(e, false));
    el.addEventListener('pointercancel', e => end(e, true));
    el.addEventListener('click', e => { if (el._noClick) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
function pointInRect(x, y, r, pad) {
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
}
function canDragNow() { return !demoOpened && currentChallenge && !currentChallenge.locked; }

/* ---------------------------------------------------------
   Carregamento de desafio
--------------------------------------------------------- */
function loadChallenge(trackStart) {
    const type = CHALLENGE_TYPES[challengeIdx];
    const def = challengeShapeDefs[challengeIdx];
    document.getElementById('type1-area').style.display = 'none';
    document.getElementById('type2-area').style.display = 'none';

    if (type === 'mirror-select') {
        setupType1(def);
    } else {
        setupType2(def);
    }
    // Primeira vez na sessao: exemplo animado antes do 1o desafio (nao conta tempo nem pontos).
    if (trackStart === true && !demoSeen()) {
        markDemoSeen();
        openDemo(['t1', 't2'], true);
        return;
    }
    HY.score.startChallenge();
}

/* ---------------------------------------------------------
   Tipo 1 — escolher o reflexo correto entre 3 cards
--------------------------------------------------------- */
/* antes (espelho sempre a esquerda no Tipo 1, sem arrastar):
function setupType1(def) {
    document.getElementById('instruction').textContent = 'Qual é o reflexo correto?';
    document.getElementById('type1-area').style.display = 'flex';

    const original = instantiateShape(def);
    // Nova composicao (todas as telas): espelho VERTICAL entre RESPOSTA (esq.) e FIGURA (dir.),
    // logo o reflexo correto e sempre o horizontal (esquerda<->direita) = eixo 'h'.
    // Antes: const side = pickSide(def); const axis = (top/bottom) ? 'v' : 'h';
    const axis = 'h';
    const otherAxis = 'v';

    const correct = reflectInstance(original, axis);
    const wrong1 = reflectInstance(original, otherAxis);
    const wrong2 = reflectInstance(original, 'hv');

    const options = HY.shuffle([
        { instance: correct, isCorrect: true },
        { instance: wrong1, isCorrect: false },
        { instance: wrong2, isCorrect: false }
    ]);

    currentChallenge = { type: 'mirror-select', locked: false };

    const figureArea = document.getElementById('figure-area');
    // Antes: figureArea.className = 'figure-area side-' + side; (barra de espelho em qualquer lado)
    figureArea.className = 'figure-area t1';
    figureArea.innerHTML = '';

    // [RESPOSTA] | espelho | [FIGURA]
    const answerEl = document.createElement('div');
    answerEl.className = 't1-box answer-box';
    answerEl.id = 'answer-box';
    const barEl = document.createElement('div');
    barEl.className = 'mirror-bar vertical';
    barEl.textContent = '🪞';
    const figureBox = document.createElement('div');
    figureBox.className = 't1-box figure-box';
    const shapeEl = document.createElement('div');
    shapeEl.className = 'shape-grid';
    figureBox.appendChild(shapeEl);

    figureArea.appendChild(answerEl);
    figureArea.appendChild(barEl);
    figureArea.appendChild(figureBox);
    renderShapeGrid(shapeEl, original);

    const optionsRow = document.getElementById('options-row');
    optionsRow.innerHTML = '';
    options.forEach(opt => {
        const card = document.createElement('div');
        card.className = 'option-card';
        const grid = document.createElement('div');
        grid.className = 'shape-grid mini';
        card.appendChild(grid);
        card.onclick = () => handleType1Choice(opt.isCorrect, card, opt.instance);
        optionsRow.appendChild(card);
        renderShapeGrid(grid, opt.instance);
    });
}

*/
function setupType1(def) {
    document.getElementById('instruction').textContent = INSTR_T1;
    document.getElementById('type1-area').style.display = 'flex';

    const original = instantiateShape(def);
    // O lado do espelho vem da trilha (challengeSides). Esquerda/direita = reflexo horizontal ('h');
    // em cima/embaixo = vertical ('v'). Distratores: o outro eixo e o duplo.
    const side = challengeSides[challengeIdx] || 'left';
    const axis = axisForSide(side);
    const otherAxis = axis === 'h' ? 'v' : 'h';

    const correct = reflectInstance(original, axis);
    const wrong1 = reflectInstance(original, otherAxis);
    const wrong2 = reflectInstance(original, 'hv');

    const options = HY.shuffle([
        { instance: correct, isCorrect: true },
        { instance: wrong1, isCorrect: false },
        { instance: wrong2, isCorrect: false }
    ]);

    currentChallenge = { type: 'mirror-select', locked: false, side, axis, original, correct };

    const answerEl = document.createElement('div');
    answerEl.className = 't1-box answer-box';
    answerEl.id = 'answer-box';
    const figureBox = document.createElement('div');
    figureBox.className = 't1-box figure-box';
    const shapeEl = document.createElement('div');
    shapeEl.className = 'shape-grid';
    figureBox.appendChild(shapeEl);
    buildMirrorLayout(document.getElementById('figure-area'), side, answerEl, figureBox);
    renderShapeGrid(shapeEl, original);

    const optionsRow = document.getElementById('options-row');
    optionsRow.innerHTML = '';
    options.forEach(opt => {
        const card = document.createElement('div');
        card.className = 'option-card';
        const grid = document.createElement('div');
        grid.className = 'shape-grid mini';
        card.appendChild(grid);
        card.onclick = () => handleType1Choice(opt.isCorrect, card, opt.instance);
        enableDrag(card, {
            canStart: canDragNow,
            makeGhost: () => {
                const r = card.getBoundingClientRect();
                const g = card.cloneNode(true);
                g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
                return g;
            },
            hitTest: (x, y) => pointInRect(x, y, answerEl.getBoundingClientRect(), 14) ? answerEl : null,
            setHover: (t, on) => t.classList.toggle('drop-over', on),
            onDrop: () => handleType1Choice(opt.isCorrect, card, opt.instance)
        });
        optionsRow.appendChild(card);
        renderShapeGrid(grid, opt.instance);
    });
}

function handleType1Choice(isCorrect, cardEl, instance) {
    if (currentChallenge.locked) return;

    // mostra a alternativa escolhida dentro da caixa RESPOSTA
    const answerEl = document.getElementById('answer-box');
    if (answerEl && instance) {
        answerEl.innerHTML = '';
        const g = document.createElement('div');
        g.className = 'shape-grid';
        answerEl.appendChild(g);
        renderShapeGrid(g, instance);
        answerEl.classList.remove('state-correct', 'state-wrong');
        answerEl.classList.add(isCorrect ? 'state-correct' : 'state-wrong');
    }

    if (isCorrect) {
        currentChallenge.locked = true;
        HY.playWin();
        HY.score.correct();
        cardEl.classList.add('state-correct', 'pop-in');
        setTimeout(advanceChallenge, 900);
    } else {
        HY.playLose();
        HY.score.wrong();
        cardEl.classList.add('shake-anim');
        setTimeout(() => cardEl.classList.add('wrong-disabled'), 400);
    }
}

/* ---------------------------------------------------------
   Tipo 2 — colorir a figura espelhada
--------------------------------------------------------- */
/* antes (Tipo 2 com lado do espelho fixo em 'h'):
function setupType2(def) {
    document.getElementById('instruction').textContent = 'Clique num quadrado vazio e depois na cor certa';
    document.getElementById('type2-area').style.display = 'flex';

    const original = instantiateShape(def);
    // Nova composicao: ESPELHADA (esq.) | espelho vertical | ORIGINAL (dir.) => reflexo sempre esquerda<->direita ('h').
    // Antes: const side = pickSide(def); const axis = (side === 'top' || side === 'bottom') ? 'v' : 'h';
    const axis = 'h';
    const mirroredFull = reflectInstance(original, axis);

    const hintPercent = hintPercentForTrack(currentTrack);
    const n = mirroredFull.cells.length;
    const blankCount = Math.max(1, Math.round(n * (1 - hintPercent)));
    const blankIdxs = new Set(HY.shuffle(mirroredFull.cells.map((_, i) => i)).slice(0, blankCount));

    const mirroredDisplay = cloneInstance(mirroredFull);
    mirroredDisplay.cells.forEach((cell, i) => { if (blankIdxs.has(i)) cell.color = null; });

    currentChallenge = {
        type: 'color-fill',
        mirroredFull: mirroredFull,
        remaining: blankCount,
        locked: false,
        selected: null
    };

    renderShapeGrid(document.getElementById('original-grid'), original);
    renderShapeGrid(document.getElementById('mirrored-grid'), mirroredDisplay, {
        onCellClick: handleType2CellClick
    });

    const paletteColors = HY.shuffle(original.cells.map(c => c.color));
    const paletteRow = document.getElementById('palette-row');
    paletteRow.innerHTML = '';
    paletteColors.forEach(color => {
        const swatch = document.createElement('div');
        swatch.className = 'palette-swatch';
        swatch.style.background = color;
        swatch.onclick = () => handlePaletteClick(color, swatch);
        paletteRow.appendChild(swatch);
    });
}

*/
function setupType2(def) {
    document.getElementById('instruction').textContent = INSTR_T2;
    document.getElementById('type2-area').style.display = 'flex';

    const original = instantiateShape(def);
    // Lado do espelho da trilha: esquerda/direita = 'h'; em cima/embaixo = 'v'. A ESPELHADA ocupa o lugar da RESPOSTA.
    const side = challengeSides[challengeIdx] || 'left';
    const axis = axisForSide(side);
    const mirroredFull = reflectInstance(original, axis);

    const hintPercent = hintPercentForTrack(currentTrack);
    const n = mirroredFull.cells.length;
    const blankCount = Math.max(1, Math.round(n * (1 - hintPercent)));
    const blankIdxs = new Set(HY.shuffle(mirroredFull.cells.map((_, i) => i)).slice(0, blankCount));

    const mirroredDisplay = cloneInstance(mirroredFull);
    mirroredDisplay.cells.forEach((cell, i) => { if (blankIdxs.has(i)) cell.color = null; });

    currentChallenge = {
        type: 'color-fill',
        mirroredFull: mirroredFull,
        remaining: blankCount,
        locked: false,
        selected: null,
        side, axis, original
    };

    const mirBox = document.createElement('div');
    mirBox.className = 't1-box figure-box';
    const mirGrid = document.createElement('div');
    mirGrid.className = 'shape-grid'; mirGrid.id = 'mirrored-grid';
    mirBox.appendChild(mirGrid);
    const oriBox = document.createElement('div');
    oriBox.className = 't1-box figure-box';
    const oriGrid = document.createElement('div');
    oriGrid.className = 'shape-grid'; oriGrid.id = 'original-grid';
    oriBox.appendChild(oriGrid);
    buildMirrorLayout(document.getElementById('figure-area-2'), side, mirBox, oriBox);

    renderShapeGrid(oriGrid, original);
    renderShapeGrid(mirGrid, mirroredDisplay, {
        onCellClick: handleType2CellClick
    });

    const paletteColors = HY.shuffle(original.cells.map(c => c.color));
    const paletteRow = document.getElementById('palette-row');
    paletteRow.innerHTML = '';
    paletteColors.forEach(color => {
        const swatch = document.createElement('div');
        swatch.className = 'palette-swatch';
        swatch.style.background = color;
        swatch.onclick = () => handlePaletteClick(color, swatch);
        enableDrag(swatch, {
            canStart: canDragNow,
            makeGhost: () => {
                const r = swatch.getBoundingClientRect();
                const g = swatch.cloneNode(true);
                g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
                return g;
            },
            hitTest: (x, y) => {
                const cells = [...document.querySelectorAll('#mirrored-grid .shape-cell.blank')];
                return cells.find(c => pointInRect(x, y, c.getBoundingClientRect(), 8)) || null;
            },
            setHover: (t, on) => t.classList.toggle('drop-over', on),
            onDrop: cell => {
                handleType2CellClick(+cell.dataset.r, +cell.dataset.c, cell);
                handlePaletteClick(color, swatch);
            }
        });
        paletteRow.appendChild(swatch);
    });
}

function handleType2CellClick(r, c, el) {
    document.querySelectorAll('#mirrored-grid .shape-cell.selected').forEach(s => s.classList.remove('selected'));
    el.classList.add('selected');
    currentChallenge.selected = { r, c, el };
}

function handlePaletteClick(color, swatchEl) {
    if (currentChallenge.locked) return;
    const sel = currentChallenge.selected;
    if (!sel) return;

    const target = currentChallenge.mirroredFull.cells.find(cell => cell.r === sel.r && cell.c === sel.c);

    if (target.color === color) {
        HY.playWin();
        sel.el.classList.remove('blank', 'selected');
        sel.el.classList.add('filled');
        sel.el.style.background = color;
        currentChallenge.selected = null;
        currentChallenge.remaining--;

        if (currentChallenge.remaining <= 0) {
            currentChallenge.locked = true; // bloqueia o botao ? durante a transicao
            HY.score.correct();
            setTimeout(advanceChallenge, 900);
        }
    } else {
        HY.playLose();
        HY.score.wrong();
        swatchEl.classList.remove('shake-anim');
        void swatchEl.offsetWidth;
        swatchEl.classList.add('shake-anim');
        setTimeout(() => swatchEl.classList.remove('shake-anim'), 400);
    }
}

/* ---------------------------------------------------------
   Avanco de desafio / trilha
--------------------------------------------------------- */
function advanceChallenge() {
    if (challengeIdx >= CHALLENGES_PER_TRACK - 1) {
        finishTrack();
    } else {
        challengeIdx++;
        // fade-out/fade-in entre desafios (utils/elapsed.js)
        HY.transition.next(loadChallenge);
    }
}

function finishTrack() {
    const earned = HY.stars.trackComplete(currentTrack);
    HY.elapsed.stopTrail();
    if (window.HY && HY.result) {
        // Tela de resultado padrão (utils/result.js); o modal antigo fica como fallback.
        HY.result.show({
            title: currentTrack + 1 >= TRACK_COUNT ? 'Jogo concluído!' : undefined,
            onContinue: () => changeScreen('tracks')
        });
        updateGlobalStats();
        return;
    }
    document.getElementById('result-stars').textContent = '⭐'.repeat(earned) + '☆'.repeat(3 - earned);
    document.getElementById('result-modal').style.display = 'flex';
    updateGlobalStats();
}

function handleModalContinue() {
    document.getElementById('result-modal').style.display = 'none';
    changeScreen('tracks');
}


/* ---------------------------------------------------------
   Exemplo animado (premissa do jogo), com uma peca diferente das do desafio
   (trominó em L). Aparece sozinho na 1a entrada da sessao e depois so pelo botao "?".
   Nao conta tempo/pontos: o cronometro e a pontuacao so comecam ao fechar o exemplo.
--------------------------------------------------------- */
const DEMO_KEY = 'espelho-magico-demo-visto';
function demoSeen() { try { return sessionStorage.getItem(DEMO_KEY) === '1'; } catch (e) { return false; } }
function markDemoSeen() { try { sessionStorage.setItem(DEMO_KEY, '1'); } catch (e) {} }

let demoTimers = [];
let demoQueue = [];
let demoPage = null;      // 't1' | 't2'
let demoOpened = false;
let demoAtStart = false;  // aberto no inicio da trilha (reinicia o relogio da trilha ao fechar)
const INSTR_T1 = 'Arraste o reflexo correto até a resposta'; // antes: 'Qual é o reflexo correto?'
const INSTR_T2 = 'Arraste a cor certa até o quadrado vazio'; // antes: 'Clique num quadrado vazio e depois na cor certa' (o clique continua valendo)

function demoLater(fn, ms) { demoTimers.push(setTimeout(fn, ms)); }
function demoClear() { demoTimers.forEach(clearTimeout); demoTimers = []; }

function demoPiece() {
    // trominó em L, cores fixas (peca que nao existe no banco do jogo)
    return { rows: 2, cols: 2, cells: [
        { r: 0, c: 0, color: '#48076a' }, { r: 1, c: 0, color: '#ffa800' }, { r: 1, c: 1, color: '#01bebc' }
    ] };
}

function demoSetCaption(txt) { document.getElementById('demo-caption').textContent = txt; }

function demoCenter(el, stage) {
    const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height, l: a.left - b.left, t: a.top - b.top };
}
function demoHandTo(hand, stage, el, instant) {
    const c = demoCenter(el, stage);
    const size = hand.offsetHeight || 40;
    if (instant) hand.style.transition = 'none';
    hand.style.left = (c.x - size * 0.35) + 'px';
    hand.style.top = (c.y - size * 0.1) + 'px';
    if (instant) { void hand.offsetWidth; hand.style.transition = ''; }
}
// coloca o ✔ no canto superior direito de um elemento (sem cobrir a peca)
function demoPlaceCheck(check, stage, el) {
    const c = demoCenter(el, stage);
    check.style.left = (c.l + c.w - 6) + 'px';
    check.style.top = (c.t + 6) + 'px';
}
function demoTap(hand) {
    hand.classList.add('tap');
    demoLater(() => hand.classList.remove('tap'), 220);
}

/* antes (exemplo com toque, espelho sempre a esquerda):
function buildDemoT1(stage) {
    const orig = demoPiece();
    const opts = [
        { inst: reflectInstance(orig, 'hv'), ok: false },
        { inst: reflectInstance(orig, 'h'), ok: true },
        { inst: reflectInstance(orig, 'v'), ok: false }
    ];
    stage.innerHTML = `
        <div class="t1-split">
            <div class="t1-left"><div class="figure-area t1">
                <div class="t1-box answer-box" id="demo-answer"></div>
                <div class="mirror-bar vertical" id="demo-mirror">🪞</div>
                <div class="t1-box figure-box" id="demo-figure"><div class="shape-grid" id="demo-fig-grid"></div></div>
            </div></div>
            <div class="t1-divider" aria-hidden="true"></div>
            <div class="t1-right"><div class="options-row t1-options" id="demo-options"></div></div>
        </div>
        <div class="demo-hand" id="demo-hand">👆</div>
        <div class="demo-check" id="demo-check">✔</div>`;
    renderShapeGrid(document.getElementById('demo-fig-grid'), orig);
    const row = document.getElementById('demo-options');
    opts.forEach((o, i) => {
        const card = document.createElement('div');
        card.className = 'option-card';
        card.id = 'demo-card-' + i;
        const g = document.createElement('div');
        g.className = 'shape-grid mini';
        card.appendChild(g);
        row.appendChild(card);
        renderShapeGrid(g, o.inst);
    });
    return { orig, correctInst: opts[1].inst };
}

function playDemoT1() {
    const stage = document.getElementById('demo-stage');
    const { correctInst } = buildDemoT1(stage);
    const hand = document.getElementById('demo-hand');
    const card = document.getElementById('demo-card-1');
    const answer = document.getElementById('demo-answer');
    const mirror = document.getElementById('demo-mirror');
    const check = document.getElementById('demo-check');
    const figure = document.getElementById('demo-figure');
    demoSetCaption('Esta é a figura.');
    figure.classList.add('pop-in');
    // a mao entra por baixo da ultima alternativa
    demoHandTo(hand, stage, document.getElementById('demo-card-2'), true);
    demoLater(() => { hand.style.opacity = '1'; demoSetCaption('Qual alternativa é o reflexo?'); }, 900);
    demoLater(() => demoHandTo(hand, stage, card), 1300);
    demoLater(() => { demoTap(hand); card.style.borderColor = 'var(--hy-green)'; }, 2300);
    demoLater(() => {
        // a alternativa "voa" para a caixa RESPOSTA
        const fly = card.cloneNode(true);
        fly.removeAttribute('id');
        fly.classList.add('demo-fly');
        const c = demoCenter(card, stage);
        fly.style.left = c.l + 'px'; fly.style.top = c.t + 'px'; fly.style.width = c.w + 'px'; fly.style.height = c.h + 'px';
        stage.appendChild(fly);
        const a = demoCenter(answer, stage);
        const sc = a.w / c.w;
        void fly.offsetWidth;
        fly.style.transform = `translate(${a.x - c.x}px, ${a.y - c.y}px) scale(${sc})`;
        card.style.opacity = '0.35';
        demoSetCaption('Ela vai para a resposta.');
        demoLater(() => {
            fly.remove();
            const g = document.createElement('div');
            g.className = 'shape-grid';
            answer.appendChild(g);
            renderShapeGrid(g, correctInst);
            answer.classList.add('state-correct');
            hand.style.opacity = '0';
            mirror.classList.add('glow');
            demoPlaceCheck(check, stage, answer);
            check.classList.add('show');
            demoSetCaption('O espelho vira a figura de lado!');
        }, 850);
    }, 2700);
}

function buildDemoT2(stage) {
    const orig = demoPiece();
    const full = reflectInstance(orig, 'h');
    const shown = cloneInstance(full);
    const blank = shown.cells.find(c => c.r === 1 && c.c === 0); // celula laranja do reflexo
    const target = blank.color;
    blank.color = null;
    stage.innerHTML = `
        <div class="t1-split">
            <div class="t1-left"><div class="figure-area t1">
                <div class="t1-box figure-box"><div class="shape-grid" id="demo-mir-grid"></div></div>
                <div class="mirror-bar vertical" id="demo-mirror">🪞</div>
                <div class="t1-box figure-box"><div class="shape-grid" id="demo-fig-grid"></div></div>
            </div></div>
            <div class="t1-divider" aria-hidden="true"></div>
            <div class="t1-right"><div class="palette-row t2-palette" id="demo-palette"></div></div>
        </div>
        <div class="demo-hand" id="demo-hand">👆</div>
        <div class="demo-check" id="demo-check">✔</div>`;
    renderShapeGrid(document.getElementById('demo-fig-grid'), orig);
    renderShapeGrid(document.getElementById('demo-mir-grid'), shown);
    const pal = document.getElementById('demo-palette');
    ['#01bebc', '#ffa800', '#48076a'].forEach(col => {
        const sw = document.createElement('div');
        sw.className = 'palette-swatch';
        sw.style.background = col;
        sw.dataset.color = col;
        pal.appendChild(sw);
    });
    return { target };
}

function playDemoT2() {
    const stage = document.getElementById('demo-stage');
    const { target } = buildDemoT2(stage);
    const hand = document.getElementById('demo-hand');
    const cell = stage.querySelector('#demo-mir-grid .shape-cell.blank');
    const swatch = stage.querySelector(`.palette-swatch[data-color="${target}"]`);
    const mirror = document.getElementById('demo-mirror');
    const check = document.getElementById('demo-check');
    demoSetCaption('A figura do espelho tem um quadrado vazio.');
    demoHandTo(hand, stage, cell, true);
    hand.style.top = (parseFloat(hand.style.top) + 70) + 'px';
    demoLater(() => { hand.style.opacity = '1'; demoHandTo(hand, stage, cell); }, 900);
    demoLater(() => { demoTap(hand); cell.classList.add('selected'); demoSetCaption('Toque no quadrado vazio...'); }, 2000);
    demoLater(() => { demoHandTo(hand, stage, swatch); demoSetCaption('...e na cor que está do outro lado.'); }, 2500);
    demoLater(() => {
        demoTap(hand);
        cell.classList.remove('blank', 'selected');
        cell.classList.add('filled');
        cell.style.background = target;
    }, 3600);
    demoLater(() => {
        hand.style.opacity = '0';
        mirror.classList.add('glow');
        demoPlaceCheck(check, stage, cell.closest('.t1-box'));
        check.classList.add('show');
        demoSetCaption('A cor fica no mesmo lugar, do outro lado!');
    }, 4000);
}

*/
function demoSide() { return (currentChallenge && currentChallenge.side) || challengeSides[0] || 'left'; }

function buildDemoT1(stage, side) {
    const orig = demoPiece();
    const axis = axisForSide(side), other = axis === 'h' ? 'v' : 'h';
    const opts = [
        { inst: reflectInstance(orig, 'hv'), ok: false },
        { inst: reflectInstance(orig, axis), ok: true },
        { inst: reflectInstance(orig, other), ok: false }
    ];
    stage.innerHTML = `
        <div class="t1-split">
            <div class="t1-left"><div class="figure-area t1" id="demo-fa"></div></div>
            <div class="t1-divider" aria-hidden="true"></div>
            <div class="t1-right"><div class="options-row t1-options" id="demo-options"></div></div>
        </div>
        <div class="demo-hand" id="demo-hand">👆</div>
        <div class="demo-check" id="demo-check">✔</div>`;
    const ans = document.createElement('div');
    ans.className = 't1-box answer-box'; ans.id = 'demo-answer';
    const fig = document.createElement('div');
    fig.className = 't1-box figure-box'; fig.id = 'demo-figure';
    const g = document.createElement('div');
    g.className = 'shape-grid'; fig.appendChild(g);
    const bar = buildMirrorLayout(document.getElementById('demo-fa'), side, ans, fig);
    bar.id = 'demo-mirror';
    renderShapeGrid(g, orig);
    const row = document.getElementById('demo-options');
    opts.forEach((o, i) => {
        const card = document.createElement('div');
        card.className = 'option-card';
        card.id = 'demo-card-' + i;
        const gg = document.createElement('div');
        gg.className = 'shape-grid mini';
        card.appendChild(gg);
        row.appendChild(card);
        renderShapeGrid(gg, o.inst);
    });
    return { orig, correctInst: opts[1].inst };
}

// "voa" um clone de el ate o centro de dest, junto com a mao (arraste); devolve o clone
function demoDragClone(stage, hand, el, dest) {
    const fly = el.cloneNode(true);
    fly.removeAttribute('id');
    fly.classList.add('demo-fly');
    const c = demoCenter(el, stage);
    fly.style.left = c.l + 'px'; fly.style.top = c.t + 'px'; fly.style.width = c.w + 'px'; fly.style.height = c.h + 'px';
    stage.appendChild(fly);
    const a = demoCenter(dest, stage);
    const sc = Math.min(a.w / c.w, 1.6);
    void fly.offsetWidth;
    fly.style.transform = `translate(${a.x - c.x}px, ${a.y - c.y}px) scale(${sc})`;
    demoHandTo(hand, stage, dest);
    return fly;
}

function playDemoT1() {
    const stage = document.getElementById('demo-stage');
    const { correctInst } = buildDemoT1(stage, demoSide());
    const hand = document.getElementById('demo-hand');
    const card = document.getElementById('demo-card-1');
    const answer = document.getElementById('demo-answer');
    const mirror = document.getElementById('demo-mirror');
    const check = document.getElementById('demo-check');
    const figure = document.getElementById('demo-figure');
    demoSetCaption('Esta é a figura.');
    figure.classList.add('pop-in');
    demoHandTo(hand, stage, document.getElementById('demo-card-2'), true);
    demoLater(() => { hand.style.opacity = '1'; demoSetCaption('Qual alternativa é o reflexo?'); }, 900);
    demoLater(() => demoHandTo(hand, stage, card), 1300);
    demoLater(() => { hand.classList.add('tap'); card.style.borderColor = 'var(--hy-green)'; }, 2300);
    demoLater(() => {
        // arrasta a alternativa ate a caixa RESPOSTA (mao e peca andam juntas)
        demoSetCaption('Arraste até a resposta.');
        answer.classList.add('drop-over');
        const fly = demoDragClone(stage, hand, card, answer);
        card.style.opacity = '0.35';
        demoLater(() => {
            fly.remove();
            hand.classList.remove('tap');
            answer.classList.remove('drop-over');
            const g = document.createElement('div');
            g.className = 'shape-grid';
            answer.appendChild(g);
            renderShapeGrid(g, correctInst);
            answer.classList.add('state-correct');
            hand.style.opacity = '0';
            mirror.classList.add('glow');
            demoPlaceCheck(check, stage, answer);
            check.classList.add('show');
            demoSetCaption(demoSide() === 'top' || demoSide() === 'bottom' ? 'O espelho vira a figura de cima para baixo!' : 'O espelho vira a figura de lado!');
        }, 1000);
    }, 2700);
}

function buildDemoT2(stage, side) {
    const orig = demoPiece();
    const full = reflectInstance(orig, axisForSide(side));
    const shown = cloneInstance(full);
    const blank = shown.cells.find(c => c.color === '#ffa800'); // celula laranja do reflexo
    const target = blank.color;
    blank.color = null;
    stage.innerHTML = `
        <div class="t1-split">
            <div class="t1-left"><div class="figure-area t1" id="demo-fa"></div></div>
            <div class="t1-divider" aria-hidden="true"></div>
            <div class="t1-right"><div class="palette-row t2-palette" id="demo-palette"></div></div>
        </div>
        <div class="demo-hand" id="demo-hand">👆</div>
        <div class="demo-check" id="demo-check">✔</div>`;
    const mirBox = document.createElement('div'); mirBox.className = 't1-box figure-box';
    const mg = document.createElement('div'); mg.className = 'shape-grid'; mirBox.appendChild(mg);
    const oriBox = document.createElement('div'); oriBox.className = 't1-box figure-box';
    const og = document.createElement('div'); og.className = 'shape-grid'; oriBox.appendChild(og);
    const bar = buildMirrorLayout(document.getElementById('demo-fa'), side, mirBox, oriBox);
    bar.id = 'demo-mirror';
    renderShapeGrid(og, orig);
    renderShapeGrid(mg, shown);
    const pal = document.getElementById('demo-palette');
    ['#01bebc', '#ffa800', '#48076a'].forEach(col => {
        const sw = document.createElement('div');
        sw.className = 'palette-swatch';
        sw.style.background = col;
        sw.dataset.color = col;
        pal.appendChild(sw);
    });
    return { target, mirBox };
}

function playDemoT2() {
    const stage = document.getElementById('demo-stage');
    const { target, mirBox } = buildDemoT2(stage, demoSide());
    const hand = document.getElementById('demo-hand');
    const cell = stage.querySelector('.shape-cell.blank');
    const swatch = stage.querySelector(`.palette-swatch[data-color="${target}"]`);
    const mirror = document.getElementById('demo-mirror');
    const check = document.getElementById('demo-check');
    demoSetCaption('A figura do espelho tem um quadrado vazio.');
    demoHandTo(hand, stage, document.querySelectorAll('.palette-swatch')[2], true);
    demoLater(() => { hand.style.opacity = '1'; demoSetCaption('Qual cor vai nele?'); demoHandTo(hand, stage, swatch); }, 900);
    demoLater(() => { hand.classList.add('tap'); }, 2000);
    demoLater(() => {
        demoSetCaption('Arraste a cor até o quadrado vazio.');
        cell.classList.add('drop-over');
        const fly = demoDragClone(stage, hand, swatch, cell);
        demoLater(() => {
            fly.remove();
            hand.classList.remove('tap');
            cell.classList.remove('drop-over', 'blank', 'selected');
            cell.classList.add('filled');
            cell.style.background = target;
            hand.style.opacity = '0';
            mirror.classList.add('glow');
            demoPlaceCheck(check, stage, mirBox);
            check.classList.add('show');
            demoSetCaption('A cor fica no mesmo lugar, do outro lado!');
        }, 1000);
    }, 2400);
}

function demoShowPage() {
    demoClear();
    document.getElementById('demo-stage').innerHTML = '';
    document.getElementById('demo-ok').textContent = 'ENTENDI!';
    // dois quadros de pagina: o 1o so aparece no 1o acesso da sessao
    if (demoPage === 't1') playDemoT1(); else playDemoT2();
}

function openDemo(pages, atStart) {
    demoQueue = pages.slice();
    demoPage = demoQueue.shift();
    demoAtStart = !!atStart;
    demoOpened = true;
    document.getElementById('type1-area').style.display = 'none';
    document.getElementById('type2-area').style.display = 'none';
    document.getElementById('help-btn').style.display = 'none';
    document.getElementById('demo-area').style.display = 'flex';
    document.getElementById('instruction').textContent = 'Veja como funciona!';
    demoShowPage();
}

function replayDemo() { if (demoOpened) demoShowPage(); }

function closeDemo() {
    if (!demoOpened) return;
    if (demoQueue.length) { demoPage = demoQueue.shift(); demoShowPage(); return; }
    abortDemo();
    const t = currentChallenge && currentChallenge.type;
    document.getElementById(t === 'color-fill' ? 'type2-area' : 'type1-area').style.display = 'flex';
    document.getElementById('instruction').textContent = t === 'color-fill' ? INSTR_T2 : INSTR_T1;
    // so agora o tempo/pontuacao comecam (o exemplo nao conta)
    if (demoAtStart && challengeIdx === 0) HY.score.reset();
    demoAtStart = false;
    HY.score.startChallenge();
}

// fecha o exemplo sem retomar o desafio (usado ao sair da tela)
function abortDemo() {
    demoClear();
    demoOpened = false;
    demoQueue = [];
    const d = document.getElementById('demo-area');
    if (d) d.style.display = 'none';
    const h = document.getElementById('help-btn');
    if (h) h.style.display = '';
}

// botao "?": reabre o exemplo do tipo do desafio atual
function openHelpDemo() {
    if (demoOpened || !currentChallenge || currentChallenge.locked) return;
    openDemo([currentChallenge.type === 'color-fill' ? 't2' : 't1'], false);
}

window.onload = init;
