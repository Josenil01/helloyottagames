HY.stars.init('complete-a-cobra');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;

const COLOR_PALETTE = ['#48076a', '#ffa800', '#d046d9', '#01bebc', '#6ce67d', '#ff3041', '#0a40b5'];

// Progressao em blocos de 3 trilhas: comeca com padrao de 3 cores e sobe
// ate 6 (trilhas 1-3 = 3 cores, 4-6 = 4 cores, 7-9 = 5 cores, 10-12 = 6).
const PATTERN_LEN_BY_BLOCK = [3, 4, 5, 6];
const SNAKE_LEN_BY_BLOCK = [12, 16, 20, 24];
const GRID_BY_BLOCK = [
    { cols: 8, rows: 7 },
    { cols: 9, rows: 8 },
    { cols: 10, rows: 9 },
    { cols: 11, rows: 10 },
];

// Calibragem pedagogica por ano (trilha -> ano do Ensino Fundamental, anos
// iniciais): trilhas 1-4 = 1º ano, 5-8 = 2º ano, 9-12 = 3º ano.
// colors = cores do padrao (e da bandeja); toFill = pedacos que o aluno pinta.
// A cobra mostra o padrao pintado duas vezes (colors * 2) antes dos pedacos
// a completar. Trilhas sem entrada aqui seguem a progressao por blocos acima.
const TRACK_CONFIG = [
    { colors: 2, toFill: 2 }, // Trilha 1 — 1º ano
    { colors: 3, toFill: 4 }, // Trilha 2 — 1º ano
    { colors: 4, toFill: 6 }, // Trilha 3 — 1º ano
    { colors: 5, toFill: 8 }, // Trilha 4 — 1º ano
];

function blockForTrack(idx) {
    return Math.min(PATTERN_LEN_BY_BLOCK.length - 1, Math.floor(idx / 3));
}

function patternLenForTrack(idx) {
    if (TRACK_CONFIG[idx]) return TRACK_CONFIG[idx].colors;
    return PATTERN_LEN_BY_BLOCK[blockForTrack(idx)];
}

function snakeLenForTrack(idx) {
    const cfg = TRACK_CONFIG[idx];
    if (cfg) return cfg.colors * 2 + cfg.toFill;
    return SNAKE_LEN_BY_BLOCK[blockForTrack(idx)];
}

// dimensoes de grid generosas (bem maiores que o comprimento da cobra)
// pra o caminho aleatorio encontrar uma rota sem se cruzar rapido.
function gridSizeForTrack(idx, isPortrait) {
    const base = GRID_BY_BLOCK[blockForTrack(idx)];
    return isPortrait ? { rows: base.cols, cols: base.rows } : { rows: base.rows, cols: base.cols };
}

let currentTrack = 0;
let challengeIdx = 0;
let currentChallenge = null; // { patternColors }
let cellsState = []; // [{r,c,color,filled}]
let activeIndex = 0;
let challengeComplete = false;
let gridRows = 0, gridCols = 0;

function init() {
    HY.stars.init('complete-a-cobra');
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
    slitherToken++; // interrompe a comemoracao da cobra se o jogador sair da tela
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
        emoji: () => '🐍',
        accentColor: '#01bebc'
    });
}

function startTrack(idx) {
    currentTrack = idx;
    challengeIdx = 0;
    HY.score.reset();
    changeScreen('game');
    loadChallenge();
}

/* ---------------------------------------------------------
   Geracao do caminho da cobra: passeio aleatorio sem se
   cruzar (backtracking), dentro de um grid generoso.

   Alem de nunca revisitar uma celula, cada novo passo tambem
   precisa ter "folga": nenhum vizinho ortogonal dele pode ja
   fazer parte do caminho, exceto a propria celula de onde
   viemos. Isso evita que o desenho passe raspando perto de si
   mesmo (o que confundia visualmente qual era o proximo passo).
--------------------------------------------------------- */
function generateSnakePath(rows, cols, length) {
    const ORTHO = [[0, 1], [0, -1], [1, 0], [-1, 0]];

    for (let attempt = 0; attempt < 400; attempt++) {
        const visited = new Set();
        const path = [];
        const key = (r, c) => r + '_' + c;

        function hasClearance(nr, nc, cr, cc) {
            for (const [dr, dc] of ORTHO) {
                const ar = nr + dr, ac = nc + dc;
                if (ar === cr && ac === cc) continue; // a celula de onde viemos sempre e vizinha valida
                if (visited.has(key(ar, ac))) return false;
            }
            return true;
        }

        function walk(r, c) {
            visited.add(key(r, c));
            path.push([r, c]);
            if (path.length === length) return true;

            const dirs = HY.shuffle(ORTHO.slice());
            for (const [dr, dc] of dirs) {
                const nr = r + dr, nc = c + dc;
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                if (visited.has(key(nr, nc))) continue;
                if (!hasClearance(nr, nc, r, c)) continue;
                if (walk(nr, nc)) return true;
            }
            path.pop();
            visited.delete(key(r, c));
            return false;
        }

        const startR = Math.floor(Math.random() * rows);
        const startC = Math.floor(Math.random() * cols);
        if (walk(startR, startC)) return path;
    }
    return null;
}

/* ---------------------------------------------------------
   Geracao do desafio
--------------------------------------------------------- */
function loadChallenge() {
    const patternLen = patternLenForTrack(currentTrack);
    const snakeLen = snakeLenForTrack(currentTrack);
    const isPortrait = window.innerWidth < 700;
    const grid = gridSizeForTrack(currentTrack, isPortrait);
    gridRows = grid.rows;
    gridCols = grid.cols;

    const path = generateSnakePath(gridRows, gridCols, snakeLen);
    const patternColors = HY.shuffle(COLOR_PALETTE).slice(0, patternLen);
    const precoloredCount = Math.min(snakeLen, patternLen * 2);

    cellsState = path.map(([r, c], i) => ({
        r, c,
        color: patternColors[i % patternLen],
        filled: i < precoloredCount
    }));
    activeIndex = precoloredCount;
    challengeComplete = false;

    currentChallenge = { patternColors };

    renderSnake();
    renderTray();
    scheduleFitSnakeCells();
    HY.score.startChallenge();
}

/* ---------------------------------------------------------
   Tamanho das casas no desktop: a cobra ocupa o espaco livre
   da areia (altura abaixo da instrucao; largura descontando a
   bandeja de cores dos dois lados, para o quadrado ficar no
   centro). No celular vale o --cell-size do CSS.
--------------------------------------------------------- */
const CELL_MIN = 28, CELL_MAX = 88, CELL_GAP = 3;
function fitSnakeCells() {
    const area = document.getElementById('snake-area');
    const beach = document.querySelector('#screen-game .beach');
    if (!area || !beach || !gridRows || !gridCols) return;
    if (window.innerWidth < 700) { area.style.removeProperty('--cell-size'); return; }
    if (!beach.clientWidth) return; // tela de jogo oculta

    // mede com casas pequenas, para a areia nao estar esticada pelo tamanho anterior
    area.style.setProperty('--cell-size', CELL_MIN + 'px');
    const bs = getComputedStyle(beach);
    const instr = beach.querySelector('.instruction');
    const instrH = instr ? instr.offsetHeight + parseFloat(getComputedStyle(instr).marginBottom || 0) : 0;
    const areaPad = 2 * 10 + 8; // padding do #snake-area + folga
    const availH = beach.clientHeight - parseFloat(bs.paddingTop) - parseFloat(bs.paddingBottom) - instrH - areaPad;
    const tray = document.getElementById('color-tray');
    const layout = beach.querySelector('.game-layout');
    const colGap = layout ? parseFloat(getComputedStyle(layout).columnGap) || 22 : 22;
    const side = (tray ? tray.offsetWidth : 78) + colGap;
    const availW = beach.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight) - 2 * side - areaPad;

    const byH = (availH - CELL_GAP * (gridRows - 1)) / gridRows;
    const byW = (availW - CELL_GAP * (gridCols - 1)) / gridCols;
    const cell = Math.max(CELL_MIN, Math.min(CELL_MAX, Math.floor(Math.min(byH, byW))));
    area.style.setProperty('--cell-size', cell + 'px');
}
// a faixa do topo (elapsed.js) ajusta o padding da tela no quadro seguinte: mede de novo depois
function scheduleFitSnakeCells() {
    fitSnakeCells();
    requestAnimationFrame(() => requestAnimationFrame(fitSnakeCells));
}
window.addEventListener('resize', scheduleFitSnakeCells);

/* ---------------------------------------------------------
   Renderizacao
--------------------------------------------------------- */
function renderSnake() {
    const area = document.getElementById('snake-area');
    area.style.gridTemplateColumns = `repeat(${gridCols}, var(--cell-size))`;
    area.style.gridTemplateRows = `repeat(${gridRows}, var(--cell-size))`;
    area.innerHTML = '';

    cellsState.forEach((cell, i) => {
        const div = document.createElement('div');
        div.style.gridRow = (cell.r + 1);
        div.style.gridColumn = (cell.c + 1);
        div.dataset.idx = i;

        let cls = 'snake-cell';
        if (i === 0) cls += ' head';
        if (cell.filled) {
            cls += ' filled';
            div.style.background = cell.color;
            if (i === 0) addFace(div);
        } else if (i === activeIndex) {
            cls += ' active';
        } else {
            cls += ' pending';
        }
        div.className = cls;
        area.appendChild(div);
    });
}

/* ---------------------------------------------------------
   Rosto da cobra (somente visual), na cabeca (indice 0):
   olhos e lingua ficam no lado oposto ao corpo; as pupilas
   olham na direcao da lingua. A lingua mexe e os olhos piscam
   (animacoes no CSS).
--------------------------------------------------------- */

function addFace(div) {
    const head = cellsState[0], neck = cellsState[1];
    let front = 'down';
    if (neck) {
        if (neck.r < head.r) front = 'down';
        else if (neck.r > head.r) front = 'up';
        else if (neck.c < head.c) front = 'right';
        else front = 'left';
    }
    const tongue = document.createElement('span');
    tongue.className = 'snake-tongue to-' + front; // posicao/rotacao no CSS
    tongue.appendChild(document.createElement('i'));
    div.appendChild(tongue);

    const eyes = document.createElement('span');
    eyes.className = 'snake-eyes face-' + front; // desenho "olhando para cima", girado no CSS
    eyes.appendChild(document.createElement('i'));
    div.appendChild(eyes);
}

function renderTray() {
    const tray = document.getElementById('color-tray');
    tray.innerHTML = '';
    HY.shuffle(currentChallenge.patternColors.slice()).forEach(color => {
        const el = document.createElement('div');
        el.className = 'color-swatch';
        el.style.background = color;
        el.addEventListener('pointerdown', (e) => startSwatchDrag(e, el, color));
        tray.appendChild(el);
    });
}

/* ---------------------------------------------------------
   Arrastar via Pointer Events (mesmo padrao da Fabrica das
   Formas — clique sem mover = usa direto; mover = arrasta e
   solta em cima da celula ativa).
--------------------------------------------------------- */
const DRAG_MOVE_THRESHOLD = 6;
let swatchDrag = null;

function startSwatchDrag(e, sourceEl, color) {
    if (e.button !== undefined && e.button !== 0) return;
    if (challengeComplete) return;
    e.preventDefault();
    try { sourceEl.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }

    swatchDrag = { pointerId: e.pointerId, color, sourceEl, ghostEl: null, startX: e.clientX, startY: e.clientY, moved: false };
    sourceEl.addEventListener('pointermove', onSwatchMove);
    sourceEl.addEventListener('pointerup', onSwatchEnd);
    sourceEl.addEventListener('pointercancel', onSwatchCancel);
}

function onSwatchMove(e) {
    if (!swatchDrag || e.pointerId !== swatchDrag.pointerId) return;
    const dx = e.clientX - swatchDrag.startX, dy = e.clientY - swatchDrag.startY;
    if (!swatchDrag.moved && Math.hypot(dx, dy) > DRAG_MOVE_THRESHOLD) {
        swatchDrag.moved = true;
        swatchDrag.sourceEl.classList.add('dragging');
        createSwatchGhost(swatchDrag);
    }
    if (swatchDrag.moved) moveSwatchGhost(e.clientX, e.clientY);
}

function onSwatchEnd(e) {
    if (!swatchDrag || e.pointerId !== swatchDrag.pointerId) return;
    const drag = swatchDrag;
    cleanupSwatchDrag();

    if (drag.moved) {
        const cell = findActiveCellAtPoint(e.clientX, e.clientY);
        if (cell) tryFillActive(drag.color, drag.sourceEl);
    } else {
        tryFillActive(drag.color, drag.sourceEl);
    }
}

function onSwatchCancel() {
    cleanupSwatchDrag();
}

function cleanupSwatchDrag() {
    if (!swatchDrag) return;
    swatchDrag.sourceEl.classList.remove('dragging');
    swatchDrag.sourceEl.removeEventListener('pointermove', onSwatchMove);
    swatchDrag.sourceEl.removeEventListener('pointerup', onSwatchEnd);
    swatchDrag.sourceEl.removeEventListener('pointercancel', onSwatchCancel);
    if (swatchDrag.ghostEl) swatchDrag.ghostEl.remove();
    swatchDrag = null;
}

function createSwatchGhost(drag) {
    const ghost = document.createElement('div');
    ghost.className = 'color-swatch drag-ghost';
    ghost.style.background = drag.color;
    document.body.appendChild(ghost);
    drag.ghostEl = ghost;
    moveSwatchGhost(drag.startX, drag.startY);
}

function moveSwatchGhost(x, y) {
    if (!swatchDrag || !swatchDrag.ghostEl) return;
    swatchDrag.ghostEl.style.left = x + 'px';
    swatchDrag.ghostEl.style.top = y + 'px';
}

function findActiveCellAtPoint(x, y) {
    if (swatchDrag && swatchDrag.ghostEl) swatchDrag.ghostEl.style.display = 'none';
    const el = document.elementFromPoint(x, y);
    if (swatchDrag && swatchDrag.ghostEl) swatchDrag.ghostEl.style.display = '';
    return el ? el.closest('.snake-cell.active') : null;
}

/* ---------------------------------------------------------
   Verificacao (por celula, na ordem)
--------------------------------------------------------- */
function tryFillActive(color, swatchEl) {
    if (challengeComplete) return;
    const cell = cellsState[activeIndex];

    if (color === cell.color) {
        cell.filled = true;
        activeIndex++;
        renderSnake();

        if (activeIndex >= cellsState.length) {
            challengeComplete = true;
            HY.playWin();
            HY.score.correct();
            // A cobra completa passeia pela area por 3 s antes do proximo desafio.
            const token = slitherToken;
            setTimeout(() => { if (token === slitherToken) slitherSnake(advanceChallenge); }, 350);
        }
    } else {
        HY.playLose();
        HY.score.wrong();
        showWrongFeedback(color, swatchEl);
        shakeActiveCell();
    }
}

/* ---------------------------------------------------------
   Feedback visual de erro: a casa ativa mostra a cor errada
   com um X vermelho e treme, a cor escolhida treme em vermelho,
   a area pisca em vermelho e o enunciado avisa por 1,5 s.
--------------------------------------------------------- */
const INSTRUCTION_TEXT = 'Continue pintando a cobra com o mesmo padrão!';
const WRONG_TEXT = 'Ops! Essa cor não segue o padrão. Tente outra!';
let wrongTimer = null;

function showWrongFeedback(color, swatchEl) {
    const cellEl = document.querySelector('.snake-cell.active');
    const area = document.getElementById('snake-area');
    const instruction = document.querySelector('#screen-game .instruction');
    [cellEl, swatchEl, area].forEach(el => {
        if (!el) return;
        el.classList.remove('wrong-try', 'wrong-pick', 'wrong-flash');
        void el.offsetWidth; // reinicia a animacao em erros seguidos
    });
    if (cellEl) {
        cellEl.style.setProperty('--wrong-color', color);
        cellEl.classList.add('wrong-try');
    }
    if (swatchEl) swatchEl.classList.add('wrong-pick');
    if (area) area.classList.add('wrong-flash');
    if (instruction) {
        instruction.textContent = WRONG_TEXT;
        instruction.classList.add('wrong-msg');
    }
    clearTimeout(wrongTimer);
    wrongTimer = setTimeout(() => {
        if (cellEl) cellEl.classList.remove('wrong-try');
        if (swatchEl) swatchEl.classList.remove('wrong-pick');
        if (area) area.classList.remove('wrong-flash');
        if (instruction) {
            instruction.textContent = INSTRUCTION_TEXT;
            instruction.classList.remove('wrong-msg');
        }
    }, 1500);
}

/* ---------------------------------------------------------
   Comemoracao: a cobra pronta anda pela area por 3 s, como no
   classico jogo da cobrinha. A cabeca escolhe uma casa livre
   vizinha (de preferencia seguindo reto) e o corpo segue; as
   cores acompanham os pedacos. Se ficar sem saida, a cobra da
   meia-volta (o rabo vira cabeca). Somente visual.
--------------------------------------------------------- */
const SLITHER_MS = 3000;
const SLITHER_STEP_MS = 170;
let slitherToken = 0;

function slitherSnake(done) {
    const token = slitherToken;
    const area = document.getElementById('snake-area');
    const ORTHO = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    const start = performance.now();
    area.classList.add('slithering');

    function nextHead() {
        const head = cellsState[0], neck = cellsState[1];
        const occupied = new Set(cellsState.slice(0, -1).map(c => c.r + '_' + c.c));
        const free = ORTHO.map(([dr, dc]) => [head.r + dr, head.c + dc]).filter(([r, c]) =>
            r >= 0 && r < gridRows && c >= 0 && c < gridCols && !occupied.has(r + '_' + c));
        if (!free.length) return null;
        if (neck) {
            const fr = head.r + (head.r - neck.r), fc = head.c + (head.c - neck.c);
            const straight = free.find(([r, c]) => r === fr && c === fc);
            if (straight && Math.random() < 0.6) return straight;
        }
        return free[Math.floor(Math.random() * free.length)];
    }

    function step() {
        if (token !== slitherToken) { area.classList.remove('slithering'); return; }
        if (performance.now() - start >= SLITHER_MS) {
            area.classList.remove('slithering');
            done();
            return;
        }
        let target = nextHead();
        if (!target) {
            cellsState.reverse(); // meia-volta: o rabo vira cabeca
            target = nextHead();
        }
        if (target) {
            for (let i = cellsState.length - 1; i > 0; i--) {
                cellsState[i].r = cellsState[i - 1].r;
                cellsState[i].c = cellsState[i - 1].c;
            }
            cellsState[0].r = target[0];
            cellsState[0].c = target[1];
            renderSnake();
        }
        setTimeout(step, SLITHER_STEP_MS);
    }
    step();
}

function shakeActiveCell() {
    const el = document.querySelector('.snake-cell.active');
    if (!el) return;
    el.classList.remove('shake-anim');
    void el.offsetWidth;
    el.classList.add('shake-anim');
    setTimeout(() => el.classList.remove('shake-anim'), 400);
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
