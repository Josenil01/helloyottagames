HY.stars.init('fabrica-das-formas');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;

const SHAPE_TYPES = ['circle', 'square', 'triangle', 'star', 'diamond'];
const SIZES = [44, 64, 88]; // pequeno, medio, grande (px)
const COLORS = [
    { id: 'cor-azul', name: 'Azul', hex: '#0a40b5' },
    { id: 'cor-vermelha', name: 'Vermelha', hex: '#ff3041' },
    { id: 'cor-amarela', name: 'Amarela', hex: '#ffa800' },
];

const ACTION_CARDS = [
    { id: 'aumentar', icon: '⬆️', label: 'Aumentar', img: '../assets/image/Assets/HY-Icone-Aumentar.png' },
    { id: 'diminuir', icon: '⬇️', label: 'Diminuir', img: '../assets/image/Assets/HY-Icone-Diminuir.png' },
    { id: 'cor-azul', swatch: '#0a40b5', label: 'Azul', img: '../assets/image/Assets/HY-Balde-Tinta-Azul.png' },
    { id: 'cor-vermelha', swatch: '#ff3041', label: 'Vermelha', img: '../assets/image/Assets/HY-Balde-Tinta-Vermelha.png' },
    { id: 'cor-amarela', swatch: '#ffa800', label: 'Amarela', img: '../assets/image/Assets/HY-Balde-Tinta-Amarela.png' },
];

function tierForTrack(idx) {
    if (idx < 4) return 'facil';
    if (idx < 8) return 'medio';
    return 'dificil';
}

function chainLengthForTier(tier) {
    if (tier === 'facil') return 4;
    if (tier === 'medio') return 5;
    return 6;
}

function twoAttrChanceForTier(tier) {
    if (tier === 'facil') return 0;
    if (tier === 'medio') return 0.4;
    return 0.6;
}

let currentTrack = 0;
let challengeIdx = 0;
let currentChallenge = null;
let slotsState = []; // [{ placed: [cardId,...], locked: bool }]
let selectedCardId = null;

function init() {
    HY.stars.init('fabrica-das-formas');
    updateGlobalStats();
}

function updateGlobalStats() {
    let total = 0;
    for (let i = 0; i < TRACK_COUNT; i++) total += HY.stars.getStars(i);
    document.getElementById('total-stars').textContent = `⭐ ${total}/${TRACK_COUNT * 3}`;
    const tracksBadge = document.getElementById('tracks-star-count');
    if (tracksBadge) tracksBadge.textContent = `⭐ ${total}`;
}

let advanceTimer = null; // id do setTimeout de avanço (cancelado ao sair do gameplay)
function changeScreen(id) {
    if (window.HY && HY.result) HY.result.hide();
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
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
        emoji: () => '🏭',
        accentColor: '#64748b'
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
   Geracao da corrente: N figuras (mesma forma, tamanho/cor
   mudando), com a lista de cards exigidos em cada espaco.
--------------------------------------------------------- */
function generateChain() {
    const tier = tierForTrack(currentTrack);
    const numShapes = chainLengthForTier(tier);
    const twoAttrChance = twoAttrChanceForTier(tier);
    const shapeType = SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)];

    const states = [{ size: Math.floor(Math.random() * 3), color: Math.floor(Math.random() * 3) }];
    const requiredCardsPerBlank = [];

    for (let i = 1; i < numShapes; i++) {
        const prev = states[states.length - 1];
        const canGrow = prev.size < 2;
        const canShrink = prev.size > 0;
        const twoAttrs = Math.random() < twoAttrChance && (canGrow || canShrink);

        let changeSize = false, changeColor = false;
        if (twoAttrs) {
            changeSize = true;
            changeColor = true;
        } else {
            const options = [];
            if (canGrow || canShrink) options.push('size');
            options.push('color');
            const pick = options[Math.floor(Math.random() * options.length)];
            if (pick === 'size') changeSize = true; else changeColor = true;
        }

        const next = { size: prev.size, color: prev.color };
        const required = [];

        if (changeSize) {
            if (canGrow && canShrink) {
                if (Math.random() < 0.5) { next.size++; required.push('aumentar'); }
                else { next.size--; required.push('diminuir'); }
            } else if (canGrow) { next.size++; required.push('aumentar'); }
            else { next.size--; required.push('diminuir'); }
        }
        if (changeColor) {
            let newColor;
            do { newColor = Math.floor(Math.random() * 3); } while (newColor === prev.color);
            next.color = newColor;
            required.push(COLORS[newColor].id);
        }

        states.push(next);
        requiredCardsPerBlank.push(required);
    }

    return { shapeType, states, requiredCardsPerBlank };
}

/* ---------------------------------------------------------
   Renderizacao
--------------------------------------------------------- */
function renderShape(state, shapeType) {
    const el = document.createElement('div');
    el.className = 'shape-visual ' + shapeType;
    const size = SIZES[state.size];
    el.style.width = 'calc(' + size + 'px * var(--k, 1))';
    el.style.height = 'calc(' + size + 'px * var(--k, 1))';
    el.style.background = COLORS[state.color].hex;
    return el;
}

function renderChain() {
    const row = document.getElementById('chain-row');
    row.innerHTML = '';

    const n = currentChallenge.states.length;
    const addArrow = (host) => {
        const a = document.createElement('span');
        a.className = 'chain-arrow';
        a.setAttribute('aria-hidden', 'true');
        a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 9h10V4l9 8-9 8v-5H3z" fill="#fff" stroke="#48076a" stroke-width="2" stroke-linejoin="round"/></svg>';
        host.appendChild(a);
    };
    currentChallenge.states.forEach((state, i) => {
        /* cada etapa agrupa o item e a seta que o segue (seta nunca fica sozinha numa linha) */
        const step = document.createElement('div');
        step.className = 'chain-step';
        step.appendChild(renderShape(state, currentChallenge.shapeType));
        if (i < n - 1) addArrow(step);
        row.appendChild(step);

        if (i < n - 1) {
            const step2 = document.createElement('div');
            step2.className = 'chain-step';
            const slot = document.createElement('div');
            slot.className = 'blank-slot dropzone';
            slot.dataset.blankIdx = i;
            slot.onclick = () => {
                if (selectedCardId) { tryPlaceCard(i, selectedCardId); clearSelection(); }
            };
            step2.appendChild(slot);
            addArrow(step2);
            row.appendChild(step2);
        }
    });

    fitChain();
    renderAllSlots();
    ensureArm();
    positionArm(false);
    /* o layout ainda pode assentar (fontes, bandeja): reposiciona o braco depois */
    requestAnimationFrame(() => positionArm(false));
    setTimeout(() => positionArm(false), 250);
}

/* Reduz tudo proporcionalmente (--k) para a cadeia caber numa linha quando possivel. */
function fitChain() {
    const row = document.getElementById('chain-row');
    if (!row || !currentChallenge) return;
    const states = currentChallenge.states;
    const n = states.length;
    const arrowW = 30 + 2 * 10; // seta + margens
    let need = (n - 1) * 56 + (2 * n - 2) * arrowW;
    states.forEach(s => { need += SIZES[s.size]; });
    const cs = getComputedStyle(row);
    const avail = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 16;
    need += (2 * n - 2) * 4; // gaps fixos entre etapas
    const availH = row.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    /* escala sobe ate 2.6x (antes max 1) para a cadeia ocupar a area; limitada pela altura */
    const kMax = Math.max(0.45, Math.min(2.6, availH / 160));
    need *= 1.08; // folga p/ nao quebrar a ultima etapa
    let k = Math.max(0.45, Math.min(kMax, avail / need));
    /* tela estreita: aceita 2 linhas (etapas nunca separam a seta) e amplia as formas */
    if (k < 0.8) k = Math.max(k, Math.min(1.1, kMax, avail / (need * 0.62)));
    row.style.setProperty('--k', k.toFixed(3));
    positionArm(false);
}
window.addEventListener('resize', () => { try { fitChain(); } catch (e) {} });

/* Braco robotico: pende do alto e a garra aponta para o proximo espaco a preencher.
   Fica atras das formas (z-index 0) e e escondido se o espaco estiver numa linha quebrada. */
const ARM_SRC = '../assets/image/Assets/HY-Fabrica-Braco-Robo.png';
function ensureArm() {
    const row = document.getElementById('chain-row');
    let arm = document.getElementById('robot-arm');
    if (!arm) {
        arm = document.createElement('img');
        arm.id = 'robot-arm';
        arm.src = ARM_SRC;
        arm.alt = '';
        arm.draggable = false;
        arm.onerror = () => { arm.style.display = 'none'; arm.dataset.broken = '1'; };
    }
    row.appendChild(arm); // renderChain limpou o row; reanexa
    return arm;
}

function positionArm(animate) {
    const row = document.getElementById('chain-row');
    const arm = document.getElementById('robot-arm');
    if (!row || !arm || arm.dataset.broken || !slotsState.length) return;
    const idx = slotsState.findIndex(s => !s.locked);
    const slot = idx >= 0 ? row.querySelector(`.blank-slot[data-blank-idx="${idx}"]`) : null;
    const first = row.querySelector('.chain-step');
    if (!slot || !first) { arm.style.display = 'none'; return; }
    const rr = row.getBoundingClientRect();
    const sr = slot.getBoundingClientRect();
    const fr = first.getBoundingClientRect();
    /* getBoundingClientRect vem escalado se um ancestral tem CSS zoom (elapsed.js): converte p/ unidades do row */
    const sc = (row.offsetWidth ? rr.width / row.offsetWidth : 1) || 1;
    const topRel = (sr.top - rr.top) / sc - 8; // ~8px de folga acima do espaco
    if (sr.top > fr.bottom + 2 || topRel < 40) { arm.style.display = 'none'; return; }
    const h = Math.min(topRel / 0.93, 340);
    arm.style.display = 'block';
    arm.style.height = h + 'px';
    arm.style.width = h + 'px';
    arm.style.top = (topRel - 0.93 * h) + 'px';
    arm.style.left = ((sr.left - rr.left + sr.width / 2) / sc - 0.6 * h) + 'px';
    if (animate) {
        arm.classList.remove('descend'); void arm.offsetWidth; arm.classList.add('descend');
    }
}

function renderAllSlots() {
    slotsState.forEach((_, i) => renderSlotChips(i));
}

function renderSlotChips(blankIdx) {
    const slot = document.querySelector(`.blank-slot[data-blank-idx="${blankIdx}"]`);
    if (!slot) return;
    const state = slotsState[blankIdx];
    slot.classList.toggle('correct', state.locked);
    slot.innerHTML = '';
    state.placed.forEach(cardId => {
        const card = ACTION_CARDS.find(c => c.id === cardId);
        const chip = document.createElement('div');
        chip.className = 'chip';
        chip.style.background = card.swatch || 'rgba(255,255,255,0.25)';
        chip.textContent = card.icon || '';
        if (!state.locked) chip.onclick = () => removeChip(blankIdx, cardId);
        slot.appendChild(chip);
    });
}

/* Conteudo visual de um card: PNG novo (se existir); onerror mantem o icone/cor antigo. */
function cardInnerHTML(card) {
    const fallback = card.swatch
        ? `<div class="swatch" style="background:${card.swatch}"></div>`
        : `<div class="icon">${card.icon}</div>`;
    if (!card.img) return `${fallback}<div class="label">${card.label}</div>`;
    return `<div class="card-art"><img class="card-img" src="${card.img}" alt="" draggable="false" onerror="this.parentNode.innerHTML=this.parentNode.dataset.fb" /></div><div class="label">${card.label}</div>`.replace('<div class="card-art">', `<div class="card-art" data-fb='${fallback.replace(/'/g, "&#39;")}'>`);
}

function renderTray() {
    const tray = document.getElementById('cards-tray');
    tray.innerHTML = '';
    ACTION_CARDS.forEach(card => {
        const el = document.createElement('div');
        el.className = 'action-card draggable';
        /* antigo: swatch/icon direto; agora via cardInnerHTML (PNG com fallback) */
        el.innerHTML = cardInnerHTML(card);
        el.dataset.cardId = card.id;
        el.addEventListener('pointerdown', (e) => startPointerDrag(e, el, card.id));
        tray.appendChild(el);
    });
}

/* ---------------------------------------------------------
   Arrastar via Pointer Events — mais confiavel entre navegadores
   e entre mouse/touch do que o Drag and Drop nativo do HTML5.
   Um toque/clique sem mover vira selecao (fallback de clique);
   um movimento real cria um "fantasma" que segue o ponteiro e,
   ao soltar, verifica o que esta embaixo dele.
--------------------------------------------------------- */
const DRAG_MOVE_THRESHOLD = 6; // px
let pointerDrag = null; // { pointerId, cardId, sourceEl, ghostEl, startX, startY, moved }

function startPointerDrag(e, sourceEl, cardId) {
    if (e.button !== undefined && e.button !== 0) return; // so botao esquerdo do mouse
    e.preventDefault();
    try { sourceEl.setPointerCapture(e.pointerId); } catch (err) { /* ignora se nao suportado */ }

    pointerDrag = {
        pointerId: e.pointerId,
        cardId,
        sourceEl,
        ghostEl: null,
        startX: e.clientX,
        startY: e.clientY,
        moved: false
    };

    sourceEl.addEventListener('pointermove', onPointerDragMove);
    sourceEl.addEventListener('pointerup', onPointerDragEnd);
    sourceEl.addEventListener('pointercancel', onPointerDragCancel);
}

function onPointerDragMove(e) {
    if (!pointerDrag || e.pointerId !== pointerDrag.pointerId) return;
    const dx = e.clientX - pointerDrag.startX;
    const dy = e.clientY - pointerDrag.startY;

    if (!pointerDrag.moved && Math.hypot(dx, dy) > DRAG_MOVE_THRESHOLD) {
        pointerDrag.moved = true;
        pointerDrag.sourceEl.classList.add('dragging');
        createGhost(pointerDrag);
    }
    if (pointerDrag.moved) moveGhost(e.clientX, e.clientY);
}

function onPointerDragEnd(e) {
    if (!pointerDrag || e.pointerId !== pointerDrag.pointerId) return;
    const drag = pointerDrag;
    cleanupPointerDrag();

    if (drag.moved) {
        const dropSlot = findSlotAtPoint(e.clientX, e.clientY);
        if (dropSlot) tryPlaceCard(parseInt(dropSlot.dataset.blankIdx, 10), drag.cardId);
    } else {
        // sem movimento: trata como selecao (clique)
        selectedCardId = selectedCardId === drag.cardId ? null : drag.cardId;
        updateTraySelection();
    }
}

function onPointerDragCancel() {
    cleanupPointerDrag();
}

function cleanupPointerDrag() {
    if (!pointerDrag) return;
    pointerDrag.sourceEl.classList.remove('dragging');
    pointerDrag.sourceEl.removeEventListener('pointermove', onPointerDragMove);
    pointerDrag.sourceEl.removeEventListener('pointerup', onPointerDragEnd);
    pointerDrag.sourceEl.removeEventListener('pointercancel', onPointerDragCancel);
    if (pointerDrag.ghostEl) pointerDrag.ghostEl.remove();
    pointerDrag = null;
    document.querySelectorAll('.blank-slot.drag-over').forEach(s => s.classList.remove('drag-over'));
}

function createGhost(drag) {
    const card = ACTION_CARDS.find(c => c.id === drag.cardId);
    const ghost = document.createElement('div');
    ghost.className = 'action-card drag-ghost';
    ghost.dataset.cardId = drag.cardId;
    ghost.innerHTML = cardInnerHTML(card);
    document.body.appendChild(ghost);
    drag.ghostEl = ghost;
    moveGhost(drag.startX, drag.startY);
}

function moveGhost(x, y) {
    if (!pointerDrag || !pointerDrag.ghostEl) return;
    pointerDrag.ghostEl.style.left = x + 'px';
    pointerDrag.ghostEl.style.top = y + 'px';

    document.querySelectorAll('.blank-slot.drag-over').forEach(s => s.classList.remove('drag-over'));
    const slot = findSlotAtPoint(x, y);
    if (slot) slot.classList.add('drag-over');
}

function findSlotAtPoint(x, y) {
    if (pointerDrag && pointerDrag.ghostEl) pointerDrag.ghostEl.style.display = 'none';
    const el = document.elementFromPoint(x, y);
    if (pointerDrag && pointerDrag.ghostEl) pointerDrag.ghostEl.style.display = '';
    return el ? el.closest('.blank-slot') : null;
}

function updateTraySelection() {
    document.querySelectorAll('.action-card').forEach(el => {
        el.classList.toggle('selected', el.dataset.cardId === selectedCardId);
    });
}

function clearSelection() {
    selectedCardId = null;
    updateTraySelection();
}

/* ---------------------------------------------------------
   Carregamento de desafio
--------------------------------------------------------- */
function loadChallenge() {
    currentChallenge = generateChain();
    slotsState = currentChallenge.requiredCardsPerBlank.map(() => ({ placed: [], locked: false }));
    selectedCardId = null;

    renderChain();
    renderTray();
    HY.score.startChallenge();
}

/* ---------------------------------------------------------
   Interacao
--------------------------------------------------------- */
function tryPlaceCard(blankIdx, cardId) {
    const slot = slotsState[blankIdx];
    if (slot.locked) return;
    if (slot.placed.includes(cardId)) return;

    const required = currentChallenge.requiredCardsPerBlank[blankIdx];
    if (!required.includes(cardId)) {
        HY.playLose();
        HY.score.wrong();
        shakeSlot(blankIdx);
        return;
    }

    slot.placed.push(cardId);
    if (slot.placed.length === required.length) {
        slot.locked = true;
    }
    renderSlotChips(blankIdx);

    if (slot.locked) { positionArm(true); checkChainComplete(); }
}

function removeChip(blankIdx, cardId) {
    const slot = slotsState[blankIdx];
    if (slot.locked) return;
    slot.placed = slot.placed.filter(id => id !== cardId);
    renderSlotChips(blankIdx);
}

function shakeSlot(blankIdx) {
    const slot = document.querySelector(`.blank-slot[data-blank-idx="${blankIdx}"]`);
    if (!slot) return;
    slot.classList.remove('shake-anim');
    void slot.offsetWidth;
    slot.classList.add('shake-anim');
    setTimeout(() => slot.classList.remove('shake-anim'), 400);
}

function checkChainComplete() {
    const allLocked = slotsState.every(s => s.locked);
    if (!allLocked) return;

    HY.playWin();
    HY.score.correct();
    advanceTimer = setTimeout(() => { advanceTimer = null; advanceChallenge(); }, 900);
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
