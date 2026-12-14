HY.stars.init('combinando-sorvete');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;

const FLAVOR_POOL = [
    { id: 'morango', label: 'Morango', hex: '#ff3041' },
    { id: 'chocolate', label: 'Chocolate', hex: '#6b4226' },
    { id: 'baunilha', label: 'Baunilha', hex: '#f0d9a8' },
    { id: 'limao', label: 'Limão', hex: '#ffde59' },
    { id: 'uva', label: 'Uva', hex: '#8e44ad' },
    { id: 'menta', label: 'Menta', hex: '#6ce67d' },
    { id: 'laranja', label: 'Laranja', hex: '#ffa800' },
    { id: 'mirtilo', label: 'Mirtilo', hex: '#4a69bd' },
];

const FLAVOR_COUNT_BY_BLOCK = [2, 3, 4, 5];

function blockForTrack(idx) {
    return Math.min(3, Math.floor(idx / 3));
}

function flavorCountForTrack(idx) {
    return FLAVOR_COUNT_BY_BLOCK[blockForTrack(idx)];
}

function combinationsCount(n) {
    // combinacoes com repeticao (par de sabores, ordem nao importa,
    // incluindo o mesmo sabor duas vezes): n(n+1)/2
    return (n * (n + 1)) / 2;
}

function flavorById(id) {
    return FLAVOR_POOL.find(f => f.id === id);
}

let currentTrack = 0;
let challengeIdx = 0;
let currentFlavors = [];
let cones = []; // [{ scoops: [flavorId,...], locked: bool }]
let selectedFlavorId = null;

function init() {
    HY.stars.init('combinando-sorvete');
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
    const hud = document.getElementById('hy-hud');
    if (hud) hud.style.display = id === 'game' ? 'flex' : 'none';
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + id).classList.add('active');
    document.body.classList.toggle('in-game', id === 'game');
    updateGlobalStats();
    if (id === 'tracks') renderTracksGrid();
}

function renderTracksGrid() {
    HY.stars.renderGrid('track-grid', {
        onPlay: startTrack,
        emoji: () => '🍦',
        accentColor: '#ff3041'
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
   Carregamento de desafio
--------------------------------------------------------- */
function loadChallenge() {
    const flavorCount = flavorCountForTrack(currentTrack);
    currentFlavors = HY.shuffle(FLAVOR_POOL.slice()).slice(0, flavorCount);
    const coneCount = combinationsCount(flavorCount);
    cones = [];
    for (let i = 0; i < coneCount; i++) cones.push({ scoops: [], locked: false });
    selectedFlavorId = null;

    renderCones();
    renderFlavorBox();
    fitLayout();
    HY.score.startChallenge();
}

/* ---------------------------------------------------------
   Renderizacao
--------------------------------------------------------- */
function pairKeyOf(cone) {
    return cone.scoops.slice().sort().join('|');
}

/* ---------------------------------------------------------
   Desenho isolado: para trocar por PNG, altere SO estas funcoes
   (renderScoop e renderConeShape); a logica do jogo nao as conhece.
--------------------------------------------------------- */
// Bola de sorvete: camada de cor mascarada (silhueta da bola) + PNG de sombreado por cima (multiply).
// Sem hex = vaga vazia (silhueta branca translucida). Tamanho vem do CSS (.ic-scoop).
function renderScoop(hex, extraClass) {
    const el = document.createElement('div');
    el.className = 'ic-scoop ' + (extraClass || '');
    const color = document.createElement('div');
    color.className = 'ic-scoop-color';
    if (hex) color.style.background = hex;
    const img = document.createElement('img');
    img.className = 'ic-scoop-img';
    img.src = '../assets/image/Assets/HY-Sorvete-Bola.png';
    img.alt = '';
    img.draggable = false;
    el.appendChild(color);
    el.appendChild(img);
    return el;
}

// Casquinha (so o cone, sem as bolas): PNG HY-Sorvete-Cone.png.
// (antes: <div class="cone-shape"> com clip-path)
function renderConeShape() {
    const el = document.createElement('img');
    el.className = 'ic-cone cone-shape';
    el.src = '../assets/image/Assets/HY-Sorvete-Cone.png';
    el.alt = '';
    el.draggable = false;
    return el;
}

// Casquinha completa com suas bolas: .cone-card > .scoops-stack + .ic-cone
function renderCone(cone, idx) {
    const card = document.createElement('div');
    card.className = 'cone-card dropzone' + (cone.locked ? ' locked' : '');
    card.dataset.coneIdx = idx;

    const stack = document.createElement('div');
    stack.className = 'scoops-stack';

    for (let s = 0; s < 2; s++) {
        let slot;
        if (s < cone.scoops.length) {
            const flavor = flavorById(cone.scoops[s]);
            slot = renderScoop(flavor.hex, 'scoop-slot filled');
            if (!cone.locked) {
                slot.onclick = (e) => { e.stopPropagation(); removeScoop(idx, s); };
            }
        } else {
            slot = renderScoop(null, 'scoop-slot empty');
        }
        stack.appendChild(slot);
    }

    card.appendChild(stack);
    card.appendChild(renderConeShape());
    card.onclick = () => {
        if (selectedFlavorId) { tryAddScoop(idx, selectedFlavorId); }
    };
    return card;
}

function renderCones() {
    const row = document.getElementById('cones-row');
    row.innerHTML = '';
    cones.forEach((cone, idx) => row.appendChild(renderCone(cone, idx)));
}

function renderFlavorBox() {
    const box = document.getElementById('flavor-box');
    box.innerHTML = '';
    currentFlavors.forEach(flavor => {
        const el = document.createElement('div');
        el.className = 'flavor-card draggable';
        el.dataset.flavorId = flavor.id;
        el.appendChild(renderScoop(flavor.hex, 'flavor-scoop'));
        const label = document.createElement('div');
        label.className = 'flavor-label';
        label.textContent = flavor.label;
        el.appendChild(label);
        el.addEventListener('pointerdown', (e) => startPointerDrag(e, el, flavor.id));
        box.appendChild(el);
    });
}

/* ---------------------------------------------------------
   Dimensionamento: usa a metade de cima para os cones e a de baixo
   para a caixa de sabores, escolhendo o maior tamanho que cabe.
--------------------------------------------------------- */
function fitLayout() {
    const row = document.getElementById('cones-row');
    const box = document.getElementById('flavor-box');
    if (!row || !box) return;
    row.style.width = ''; // libera a largura para medir a area real
    if (!row.clientWidth || !row.clientHeight) return;

    // painel (#cones-row): desconta padding e borda para medir so a area dos cones
    const rcs = getComputedStyle(row);
    const padX = (parseFloat(rcs.paddingLeft) || 0) + (parseFloat(rcs.paddingRight) || 0);
    const padY = (parseFloat(rcs.paddingTop) || 0) + (parseFloat(rcs.paddingBottom) || 0);
    const borX = (parseFloat(rcs.borderLeftWidth) || 0) + (parseFloat(rcs.borderRightWidth) || 0);
    const borY = (parseFloat(rcs.borderTopWidth) || 0) + (parseFloat(rcs.borderBottomWidth) || 0);

    // cones: busca o maior --scoop-size em que n cones cabem em linhas
    const n = cones.length || 1;
    const W = row.clientWidth - padX, H = row.clientHeight - padY, g = 12;
    let best = 20;
    for (let s = 220; s >= 20; s--) {
        const w = s + 18;                 // largura do cartao (bola + padding/borda)
        const h = s * 2.42 + 18;          // 2 bolas encaixadas (1,21s) + cone (1,2s) + padding/borda
        const cols = Math.max(1, Math.floor((W + g) / (w + g)));
        const rows = Math.ceil(n / cols);
        if (rows * (h + g) - g <= H) { best = s; break; }
    }
    row.style.setProperty('--scoop-size', best + 'px');
    // equilibra as linhas (evita 1 cone sozinho na ultima): largura = cones por linha
    const bw0 = best + 18;
    const cols0 = Math.max(1, Math.floor((W + g) / (bw0 + g)));
    const rows0 = Math.ceil(n / cols0);
    const perRow = Math.ceil(n / rows0);
    row.style.width = Math.min(W, perRow * (bw0 + g) + 2) + padX + borX + 'px';
    row.style.alignSelf = 'center';

    // sabores: bola + rotulo numa linha (quebra se faltar largura)
    const m = currentFlavors.length || 1;
    const bw = box.clientWidth - 20, bh = box.clientHeight - 20;
    let fs = 30;
    for (let s = 200; s >= 30; s--) {
        const w = Math.ceil(s * 1.3) + 12;    // rotulo pode ser mais largo que a bola (nome + padding + borda)
        const h = s * 0.8667 + s * 0.26 + 20; // bola + rotulo (+ borda 2px do rotulo, folga)
        const cols = Math.max(1, Math.floor((bw + g) / (w + g)));
        const rows = Math.ceil(m / cols);
        if (rows * (h + g) - g <= bh) { fs = s; break; }
    }
    box.style.setProperty('--flavor-size', fs + 'px');
}
window.addEventListener('resize', fitLayout);

/* ---------------------------------------------------------
   Arrastar via Pointer Events — mais confiavel entre navegadores
   e entre mouse/touch do que o Drag and Drop nativo do HTML5.
   Um toque/clique sem mover vira selecao (fallback de clique);
   um movimento real cria um "fantasma" que segue o ponteiro e,
   ao soltar, verifica o que esta embaixo dele.
--------------------------------------------------------- */
const DRAG_MOVE_THRESHOLD = 6; // px
let pointerDrag = null; // { pointerId, flavorId, sourceEl, ghostEl, startX, startY, moved }

function startPointerDrag(e, sourceEl, flavorId) {
    if (e.button !== undefined && e.button !== 0) return; // so botao esquerdo do mouse
    e.preventDefault();
    try { sourceEl.setPointerCapture(e.pointerId); } catch (err) { /* ignora se nao suportado */ }

    pointerDrag = {
        pointerId: e.pointerId,
        flavorId,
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
        const dropCone = findConeAtPoint(e.clientX, e.clientY);
        if (dropCone) tryAddScoop(parseInt(dropCone.dataset.coneIdx, 10), drag.flavorId);
    } else {
        // sem movimento: trata como selecao (clique)
        selectedFlavorId = selectedFlavorId === drag.flavorId ? null : drag.flavorId;
        updateBoxSelection();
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
    document.querySelectorAll('.cone-card.drag-over').forEach(c => c.classList.remove('drag-over'));
}

function createGhost(drag) {
    const flavor = flavorById(drag.flavorId);
    let ghost = renderScoop(flavor.hex, 'flavor-scoop drag-ghost');
    const fsz = getComputedStyle(document.getElementById('flavor-box')).getPropertyValue('--flavor-size');
    if (fsz) { ghost.style.setProperty('--flavor-size', fsz.trim()); }
    document.body.appendChild(ghost);
    drag.ghostEl = ghost;
    moveGhost(drag.startX, drag.startY);
}

function moveGhost(x, y) {
    if (!pointerDrag || !pointerDrag.ghostEl) return;
    pointerDrag.ghostEl.style.left = x + 'px';
    pointerDrag.ghostEl.style.top = y + 'px';

    document.querySelectorAll('.cone-card.drag-over').forEach(c => c.classList.remove('drag-over'));
    const cone = findConeAtPoint(x, y);
    if (cone) cone.classList.add('drag-over');
}

function findConeAtPoint(x, y) {
    if (pointerDrag && pointerDrag.ghostEl) pointerDrag.ghostEl.style.display = 'none';
    const el = document.elementFromPoint(x, y);
    if (pointerDrag && pointerDrag.ghostEl) pointerDrag.ghostEl.style.display = '';
    return el ? el.closest('.cone-card') : null;
}

function updateBoxSelection() {
    document.querySelectorAll('.flavor-card').forEach(el => {
        el.classList.toggle('selected', el.dataset.flavorId === selectedFlavorId);
    });
}

/* ---------------------------------------------------------
   Interacao
--------------------------------------------------------- */
function tryAddScoop(coneIdx, flavorId) {
    const cone = cones[coneIdx];
    if (!cone || cone.locked) return;
    if (cone.scoops.length >= 2) return;

    if (cone.scoops.length === 1) {
        const first = cone.scoops[0];
        const pairKey = [first, flavorId].sort().join('|');
        const duplicate = cones.some((c, i) => i !== coneIdx && c.locked && pairKeyOf(c) === pairKey);
        if (duplicate) {
            HY.playLose();
            HY.score.wrong();
            shakeCone(coneIdx);
            return;
        }

        cone.scoops.push(flavorId);
        cone.locked = true;
        renderCones();
        checkChallengeComplete();
    } else {
        cone.scoops.push(flavorId);
        renderCones();
    }
}

function removeScoop(coneIdx, scoopIdx) {
    const cone = cones[coneIdx];
    if (!cone || cone.locked) return;
    cone.scoops.splice(scoopIdx, 1);
    renderCones();
}

function shakeCone(coneIdx) {
    const card = document.querySelector(`.cone-card[data-cone-idx="${coneIdx}"]`);
    if (!card) return;
    card.classList.remove('shake-anim');
    void card.offsetWidth;
    card.classList.add('shake-anim');
    setTimeout(() => card.classList.remove('shake-anim'), 400);
}

function checkChallengeComplete() {
    const allLocked = cones.every(c => c.locked);
    if (!allLocked) return;

    HY.playWin();
    HY.score.correct();
    setTimeout(advanceChallenge, 900);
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
        // Tela de resultado padrão (utils/result.js); o modal antigo fica como fallback.
        HY.result.show({
            title: currentTrack + 1 >= 12 ? 'Jogo concluído!' : undefined,
            onContinue: function () { changeScreen('tracks'); }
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
