HY.stars.init('qual-e-o-proximo');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;

const COLOR_PALETTE = ['#48076a', '#ffa800', '#d046d9', '#01bebc', '#6ce67d', '#ff3041', '#0a40b5'];

// Banco de formas (poliminos). A rotacao agora e geometrica de verdade —
// a forma inteira gira, as cores vao coladas nela (nao ha celulas "fixas"
// nem troca de cor entre casas: e a mesma pecinha rigida virando no espaco).
const SHAPE_DEFS = [
    { tier: 'facil', rows: 1, cols: 4, cells: [[0,0],[0,1],[0,2],[0,3]] },           // I
    { tier: 'facil', rows: 2, cols: 2, cells: [[0,0],[0,1],[1,0],[1,1]] },           // O
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,0],[0,1],[0,2],[1,1]] },           // T
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,1],[0,2],[1,0],[1,1]] },           // S
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,0],[0,1],[1,1],[1,2]] },           // Z
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,0],[1,0],[1,1],[1,2]] },           // J
    { tier: 'facil', rows: 2, cols: 3, cells: [[0,2],[1,0],[1,1],[1,2]] },           // L
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,0],[0,1],[1,1],[1,2],[2,2]] },
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,1],[1,0],[1,1],[1,2],[2,1]] },
    { tier: 'medio', rows: 2, cols: 3, cells: [[0,0],[0,1],[0,2],[1,0],[1,2]] },
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,0],[1,0],[1,1],[2,1],[2,2]] },
    { tier: 'medio', rows: 3, cols: 2, cells: [[0,0],[0,1],[1,1],[2,0],[2,1]] },
    { tier: 'medio', rows: 3, cols: 3, cells: [[0,1],[1,1],[2,0],[2,1],[2,2]] },
    { tier: 'medio', rows: 4, cols: 2, cells: [[0,0],[1,0],[2,0],[3,0],[3,1]] },
    { tier: 'medio', rows: 3, cols: 2, cells: [[0,0],[0,1],[1,0],[1,1],[2,0]] },
    { tier: 'dificil', rows: 3, cols: 4, cells: [[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]] },
    { tier: 'dificil', rows: 3, cols: 3, cells: [[0,0],[0,1],[0,2],[1,0],[2,0],[2,1]] },
    { tier: 'dificil', rows: 4, cols: 3, cells: [[0,1],[0,2],[1,0],[1,1],[2,1],[2,2],[3,2]] },
    { tier: 'dificil', rows: 4, cols: 3, cells: [[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]] },
    { tier: 'dificil', rows: 3, cols: 3, cells: [[0,0],[0,1],[0,2],[1,1],[2,0],[2,1],[2,2]] },
];

function tierForTrack(idx) {
    if (idx < 4) return 'facil';
    if (idx < 8) return 'medio';
    return 'dificil';
}

let currentTrack = 0;
let challengeIdx = 0;
let currentChallenge = null;
let trackIncrements = []; // garante mistura de 90/180 nos 5 desafios da trilha

function init() {
    HY.stars.init('qual-e-o-proximo');
    updateGlobalStats();
}

function updateGlobalStats() {
    let total = 0;
    for (let i = 0; i < TRACK_COUNT; i++) total += HY.stars.getStars(i);
    document.getElementById('total-stars').textContent = `⭐ ${total}/${TRACK_COUNT * 3}`;
    const tracksBadge = document.getElementById('tracks-star-count');
    if (tracksBadge) tracksBadge.textContent = `⭐ ${total}`;
}

// timeouts pendentes (avanco/feedback): cancelados ao sair do gameplay
let pendingTimers = [];
function later(fn, ms) {
    const t = setTimeout(() => { pendingTimers = pendingTimers.filter(x => x !== t); fn(); }, ms);
    pendingTimers.push(t);
    return t;
}
function clearPendingTimers() { pendingTimers.forEach(clearTimeout); pendingTimers = []; }

function changeScreen(id) {
    if (window.HY && HY.result) HY.result.hide();
    if (id !== 'game') {
        clearPendingTimers();
        if (currentChallenge) currentChallenge.locked = true; // nada de avancar em segundo plano
    }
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
        emoji: () => '🔮',
        accentColor: '#01bebc'
    });
}

function startTrack(idx) {
    currentTrack = idx;
    challengeIdx = 0;
    // sorteia 2 ou 3 desafios de 90 (o resto 180) e embaralha a ordem, pra
    // nunca sair uma trilha inteira so com um dos dois tipos de giro.
    const ninetyCount = 2 + Math.floor(Math.random() * 2); // 2 ou 3
    trackIncrements = HY.shuffle(
        Array(CHALLENGES_PER_TRACK).fill(0).map((_, i) => i < ninetyCount ? rotate90 : rotate180)
    );
    HY.score.reset();
    changeScreen('game');
    loadChallenge();
}

function renderShapeGrid(container, instance) {
    container.style.gridTemplateColumns = `repeat(${instance.cols}, var(--cell-size))`;
    container.style.gridTemplateRows = `repeat(${instance.rows}, var(--cell-size))`;

    const map = {};
    instance.cells.forEach(cell => { map[cell.r + '_' + cell.c] = cell; });

    let html = '';
    for (let r = 0; r < instance.rows; r++) {
        for (let c = 0; c < instance.cols; c++) {
            const cell = map[r + '_' + c];
            if (!cell) { html += '<div class="shape-cell empty"></div>'; continue; }
            html += `<div class="shape-cell filled" style="background:${cell.color};"></div>`;
        }
    }
    container.innerHTML = html;
}

/* ---------------------------------------------------------
   Rotacao geometrica de verdade: a pecinha inteira gira, as
   cores vao coladas em cada quadradinho (nao trocam de lugar
   sozinhas). 90 graus troca linhas por colunas (o contorno pode
   "deitar"); 180 graus mantem o tamanho e vira de ponta-cabeca.
--------------------------------------------------------- */
function rotate90(instance) {
    const cells = instance.cells.map(cell => ({
        r: cell.c,
        c: instance.rows - 1 - cell.r,
        color: cell.color
    }));
    return { rows: instance.cols, cols: instance.rows, cells };
}

function rotate180(instance) {
    const cells = instance.cells.map(cell => ({
        r: instance.rows - 1 - cell.r,
        c: instance.cols - 1 - cell.c,
        color: cell.color
    }));
    return { rows: instance.rows, cols: instance.cols, cells };
}

function mirrorH(instance) {
    const cells = instance.cells.map(cell => ({
        r: cell.r,
        c: instance.cols - 1 - cell.c,
        color: cell.color
    }));
    return { rows: instance.rows, cols: instance.cols, cells };
}

function instantiateShape(def) {
    const palette = HY.shuffle(COLOR_PALETTE).slice(0, def.cells.length);
    const cells = def.cells.map(([r, c], i) => ({ r, c, color: palette[i] }));
    return { rows: def.rows, cols: def.cols, cells };
}

function instanceKey(inst) {
    return inst.rows + 'x' + inst.cols + ':' + inst.cells.map(c => c.r + '_' + c.c + '_' + c.color).sort().join(',');
}

function generateChallenge() {
    const tier = tierForTrack(currentTrack);
    const pool = SHAPE_DEFS.filter(s => s.tier === tier);
    const shapeDef = pool[Math.floor(Math.random() * pool.length)];
    const base = instantiateShape(shapeDef);

    const rotateStep = trackIncrements[challengeIdx] || (Math.random() < 0.5 ? rotate90 : rotate180);
    const cardCount = 4 + Math.floor(Math.random() * 5); // varia entre 4 e 8

    const states = [base];
    for (let i = 0; i < cardCount; i++) states.push(rotateStep(states[states.length - 1]));
    const correctInstance = states[cardCount];
    const wrong1Instance = rotateStep(correctInstance); // girou um passo alem do certo

    // distratora 2: espelhada (nao girada). Formas com simetria (quadrado,
    // reta) podem fazer o espelho coincidir com outra opcao ja usada — nesse
    // caso tenta outras variantes ate achar uma genuinamente diferente.
    const usedKeys = states.concat([wrong1Instance]).map(instanceKey);
    const candidates = [
        mirrorH(correctInstance),
        mirrorH(wrong1Instance),
        mirrorH(states[0]),
        rotateStep(rotateStep(wrong1Instance)),
        { rows: correctInstance.rows, cols: correctInstance.cols, cells: HY.shuffle(correctInstance.cells.map(c => c.color)).map((color, i) => ({ ...correctInstance.cells[i], color })) }
    ];
    let wrong2Instance = candidates.find(cand => !usedKeys.includes(instanceKey(cand)));
    if (!wrong2Instance) wrong2Instance = candidates[candidates.length - 1];

    const sequence = states.slice(0, cardCount);
    const options = HY.shuffle([
        { instance: correctInstance, isCorrect: true },
        { instance: wrong1Instance, isCorrect: false },
        { instance: wrong2Instance, isCorrect: false }
    ]);

    return { sequence, options };
}

/* ---------------------------------------------------------
   Carregamento / renderizacao do desafio
--------------------------------------------------------- */
function loadChallenge() {
    currentChallenge = generateChallenge();
    currentChallenge.locked = false;

    const seqRow = document.getElementById('sequence-row');
    seqRow.innerHTML = '';
    currentChallenge.sequence.forEach(inst => {
        const card = document.createElement('div');
        card.className = 'sequence-card';
        const grid = document.createElement('div');
        grid.className = 'shape-grid';
        card.appendChild(grid);
        seqRow.appendChild(card);
        renderShapeGrid(grid, inst);
    });
    const placeholder = document.createElement('div');
    placeholder.className = 'sequence-card placeholder';
    placeholder.textContent = '?';
    seqRow.appendChild(placeholder);

    const optionsRow = document.getElementById('options-row');
    optionsRow.innerHTML = '';
    currentChallenge.options.forEach(opt => {
        const card = document.createElement('div');
        card.className = 'option-card';
        const grid = document.createElement('div');
        grid.className = 'shape-grid mini';
        card.appendChild(grid);
        card.onclick = () => {
            if (card._dragged) { card._dragged = false; return; } // soltou depois de arrastar: ja tratado
            handleChoice(opt.isCorrect, card, opt.instance);
        };
        enableOptionDrag(card, opt);
        optionsRow.appendChild(card);
        renderShapeGrid(grid, opt.instance);
    });

    scheduleLayoutSequence();
    HY.score.startChallenge();
}

/* ---------------------------------------------------------
   Layout no desktop/laptop: usa toda a area livre da tela.
   Calcula o maior tamanho de peca que cabe; se a sequencia nao
   couber numa linha, ela vira uma serpentina com setas
   (-> na 1a linha, desce, <- na 2a, desce, -> na 3a...).
   No celular fica o layout original (fileira com quebra).
--------------------------------------------------------- */
const DESKTOP_MIN_W = 900;
const SEQ_GAP = 8;          // espaco entre peca e seta
const ARROW_RATIO = 0.34;   // tamanho da seta em relacao a peca
const OPTION_RATIO = 0.9;   // opcoes um pouco menores que as pecas da sequencia
const CARD_MAX = 260;

function arrowSvg() {
    return '<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 8h22V2l14 10-14 10v-6H2z" fill="rgba(255,255,255,0.92)" stroke="rgba(72,7,106,0.55)" stroke-width="2" stroke-linejoin="round"/></svg>';
}

function shapeMaxDim() {
    if (!currentChallenge) return 3;
    let m = 1;
    currentChallenge.sequence.forEach(i => { m = Math.max(m, i.rows, i.cols); });
    currentChallenge.options.forEach(o => { m = Math.max(m, o.instance.rows, o.instance.cols); });
    return m;
}

// tamanho da casinha para a forma caber num cartao quadrado de lado S (borda 3px, folga ~12%)
function cellFor(S, m) {
    const inner = S - 6 - Math.round(S * 0.24);
    return Math.max(6, Math.floor((inner - (m - 1) * 2) / m));
}

function resetSequenceLayout(seqRow, optionsRow) {
    seqRow.classList.remove('serpent');
    seqRow.style.cssText = '';
    optionsRow.style.cssText = '';
    if (seqRow.parentElement) { seqRow.parentElement.style.removeProperty('--opt-col'); seqRow.parentElement.style.removeProperty('--col-gap'); }
    seqRow.querySelectorAll('.seq-arrow').forEach(a => a.remove());
    seqRow.querySelectorAll('.sequence-card').forEach(c => { c.style.cssText = ''; });
    optionsRow.querySelectorAll('.option-card').forEach(c => { c.style.cssText = ''; });
}

function layoutSequence() {
    const seqRow = document.getElementById('sequence-row');
    const optionsRow = document.getElementById('options-row');
    if (!seqRow || !optionsRow || !currentChallenge) return;
    resetSequenceLayout(seqRow, optionsRow);
    if (window.innerWidth < DESKTOP_MIN_W || !seqRow.getClientRects().length) return;

    // Disposicao: enunciado em cima; a esquerda a area das figuras (sequencia);
    // a direita as 3 alternativas empilhadas.
    const cards = Array.from(seqRow.querySelectorAll('.sequence-card'));
    const n = cards.length;
    const layout = seqRow.parentElement;
    const TW = layout.clientWidth;
    const top = layout.getBoundingClientRect().top;
    const H = window.innerHeight - top - 20;  // area livre ate o rodape
    const PAD = 22;                            // respiro interno da area das figuras
    const COL_GAP = 24;                        // espaco entre a area e as alternativas
    const OPT_GAP = 18;                        // espaco entre as alternativas
    const optMaxByH = Math.floor((H - 2 * OPT_GAP - 2 * PAD) / 3);

    // escolhe o numero de colunas que da a maior peca (a coluna das alternativas tem ~0,9 peca)
    let best = null;
    for (let N = n; N >= 1; N--) {
        const R = Math.ceil(n / N);
        const sW = (TW - COL_GAP - 2 * PAD - (N - 1) * 2 * SEQ_GAP) / (N + ARROW_RATIO * (N - 1) + OPTION_RATIO);
        const sH = (H - 2 * PAD - (R - 1) * 2 * SEQ_GAP) / (R + ARROW_RATIO * (R - 1));
        const S = Math.floor(Math.min(sW, sH, CARD_MAX));
        if (!best || S > best.S) best = { N, R, S };
    }
    const { N, R, S } = best;
    const A = Math.round(S * ARROW_RATIO);
    const O = Math.max(56, Math.min(Math.round(S * OPTION_RATIO), optMaxByH));
    const m = shapeMaxDim();

    layout.style.setProperty('--opt-col', O + 'px');
    layout.style.setProperty('--col-gap', COL_GAP + 'px');
    seqRow.style.padding = PAD + 'px';
    seqRow.style.height = H + 'px';

    seqRow.classList.add('serpent');
    seqRow.style.gridTemplateColumns = Array.from({ length: 2 * N - 1 }, (_, i) => i % 2 ? `${A + 2 * SEQ_GAP}px` : `${S}px`).join(' ');
    seqRow.style.gridTemplateRows = Array.from({ length: 2 * R - 1 }, (_, i) => i % 2 ? `${A + 2 * SEQ_GAP}px` : `${S}px`).join(' ');
    seqRow.style.setProperty('--cell-size', cellFor(S, m) + 'px');

    const posOf = i => {
        const r = Math.floor(i / N), k = i % N;
        return { r, c: r % 2 === 0 ? k : N - 1 - k };
    };
    cards.forEach((card, i) => {
        const p = posOf(i);
        card.style.width = card.style.height = S + 'px';
        card.style.gridRow = String(2 * p.r + 1);
        card.style.gridColumn = String(2 * p.c + 1);
        if (card.classList.contains('placeholder')) card.style.fontSize = Math.round(S * 0.42) + 'px';
        if (i === n - 1) return;
        const q = posOf(i + 1);
        const arrow = document.createElement('div');
        arrow.className = 'seq-arrow';
        arrow.innerHTML = arrowSvg();
        arrow.style.setProperty('--arrow', A + 'px');
        if (q.r === p.r) {           // mesma linha: seta para o lado
            arrow.classList.add(q.c > p.c ? 'to-right' : 'to-left');
            arrow.style.gridRow = String(2 * p.r + 1);
            arrow.style.gridColumn = String(2 * Math.min(p.c, q.c) + 2);
        } else {                     // fim da linha: seta para baixo
            arrow.classList.add('to-down');
            arrow.style.gridRow = String(2 * p.r + 2);
            arrow.style.gridColumn = String(2 * p.c + 1);
        }
        seqRow.appendChild(arrow);
    });

    optionsRow.style.setProperty('--cell-size-mini', cellFor(O, m) + 'px');
    optionsRow.style.gap = OPT_GAP + 'px';
    optionsRow.querySelectorAll('.option-card').forEach(card => {
        card.style.width = card.style.height = O + 'px';
    });
}

// a faixa do topo (elapsed.js) ajusta o padding da tela no quadro seguinte: mede de novo depois
function scheduleLayoutSequence() {
    layoutSequence();
    requestAnimationFrame(() => requestAnimationFrame(layoutSequence));
}
window.addEventListener('resize', scheduleLayoutSequence);

/* ---------------------------------------------------------
   Arrastar e soltar: a alternativa pode ser arrastada ate o "?"
   (mouse e toque, via pointer events). Clicar continua valendo.
--------------------------------------------------------- */
const DRAG_THRESHOLD = 8;

function enableOptionDrag(card, opt) {
    card.addEventListener('pointerdown', ev => {
        if (currentChallenge.locked || card.classList.contains('wrong-disabled')) return;
        if (ev.button !== undefined && ev.button !== 0) return;
        const startX = ev.clientX, startY = ev.clientY;
        let ghost = null;
        const target = () => document.querySelector('#sequence-row .sequence-card.placeholder');
        const overTarget = (x, y) => {
            const t = target(); if (!t) return false;
            const r = t.getBoundingClientRect();
            const pad = 24; // area de soltura um pouco maior que o "?"
            return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
        };
        const move = e => {
            if (!ghost) {
                if (Math.hypot(e.clientX - startX, e.clientY - startY) < DRAG_THRESHOLD) return;
                const r = card.getBoundingClientRect();
                ghost = card.cloneNode(true);
                ghost.classList.add('drag-ghost');
                ghost.style.width = r.width + 'px';
                ghost.style.height = r.height + 'px';
                // o fantasma fica no body: leva junto o tamanho das casinhas da fileira de opcoes
                const mini = getComputedStyle(card).getPropertyValue('--cell-size-mini');
                if (mini) ghost.style.setProperty('--cell-size-mini', mini.trim());
                document.body.appendChild(ghost);
                card.classList.add('dragging');
            }
            ghost.style.left = e.clientX + 'px';
            ghost.style.top = e.clientY + 'px';
            const t = target();
            if (t) t.classList.toggle('drag-over', overTarget(e.clientX, e.clientY));
            e.preventDefault();
        };
        const up = e => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
            const t = target();
            if (t) t.classList.remove('drag-over');
            if (!ghost) return; // foi um clique: o onclick trata
            ghost.remove();
            card.classList.remove('dragging');
            card._dragged = true;
            setTimeout(() => { card._dragged = false; }, 0);
            if (e.type === 'pointerup' && overTarget(e.clientX, e.clientY)) {
                handleChoice(opt.isCorrect, card, opt.instance);
            }
        };
        window.addEventListener('pointermove', move, { passive: false });
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
    });
}

// ao acertar, a peca escolhida aparece no lugar do "?"
function fillPlaceholder(instance) {
    const ph = document.querySelector('#sequence-row .sequence-card.placeholder');
    if (!ph || !instance) return;
    ph.textContent = '';
    ph.classList.add('filled-answer');
    const grid = document.createElement('div');
    grid.className = 'shape-grid';
    ph.appendChild(grid);
    renderShapeGrid(grid, instance);
}

function handleChoice(isCorrect, cardEl, instance) {
    if (currentChallenge.locked) return;
    if (cardEl.classList.contains('wrong-attempted')) return; // clique repetido na mesma opcao errada

    if (isCorrect) {
        currentChallenge.locked = true;
        HY.playWin();
        HY.score.correct();
        fillPlaceholder(instance);
        cardEl.classList.add('state-correct', 'pop-in');
        later(advanceChallenge, 900);
    } else {
        HY.playLose();
        HY.score.wrong();
        cardEl.classList.add('shake-anim', 'wrong-attempted');
        later(() => cardEl.classList.add('wrong-disabled'), 400);
    }
}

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
        // Tela de resultado padrao (utils/result.js); o modal antigo fica como fallback.
        HY.result.show({
            title: currentTrack + 1 >= 12 ? "Jogo concluído!" : undefined,
            onContinue: handleModalContinue
        });
    } else {
    document.getElementById('result-stars').textContent = '⭐'.repeat(earned) + '☆'.repeat(3 - earned);
    document.getElementById('result-modal').style.display = 'flex';
    }
    updateGlobalStats();
}

function handleModalContinue() {
    document.getElementById('result-modal').style.display = 'none';
    changeScreen('tracks');
}

window.onload = init;
