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

/* ---------------------------------------------------------
   Clientes (21/12/2026): cada cliente pede, no balao, a combinacao do
   proximo cone. Os pedidos de um desafio sao todas as combinacoes com
   repeticao dos sabores sorteados (n(n+1)/2), em ordem embaralhada.
--------------------------------------------------------- */
const CUSTOMER_IMAGES = [
    '../assets/image/Assets/HY-Menina1.png',
    '../assets/image/Assets/HY-Menina2.png',
    '../assets/image/Assets/HY-Menina3.png',
    '../assets/image/Assets/HY-Menino.png',
];
let orders = [];            // [[flavorId, flavorId], ...] - orders[i] = pedido do cone i
let customerImg = -1;       // indice em CUSTOMER_IMAGES do cliente atual
let customerBusy = false;   // cliente saindo/entrando: bolas bloqueadas
let customerToken = 0;      // invalida timeouts de clientes de um desafio anterior

function buildOrders(flavors) {
    const list = [];
    for (let i = 0; i < flavors.length; i++) {
        for (let j = i; j < flavors.length; j++) list.push([flavors[i].id, flavors[j].id]);
    }
    return HY.shuffle(list);
}

function activeConeIdx() {
    return cones.findIndex(c => !c.locked);
}

// a bola flavorId cabe no pedido, considerando as bolas que o cone ja tem (ordem das bolas nao importa)
function fitsOrder(scoops, flavorId, order) {
    const rest = order.slice();
    for (const f of scoops) {
        const k = rest.indexOf(f);
        if (k < 0) return false;
        rest.splice(k, 1);
    }
    return rest.indexOf(flavorId) >= 0;
}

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
    if (id !== 'game') customerToken++; // descarta animacoes pendentes do cliente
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
    orders = buildOrders(currentFlavors);
    customerToken++;
    customerBusy = false;

    renderCones();
    renderFlavorBox();
    fitLayout();
    showCustomer(true);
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
    // proximo cone (pedido do cliente atual) em destaque; os vazios seguintes esmaecidos
    if (!cone.locked) card.classList.add(idx === activeConeIdx() ? 'active-cone' : 'waiting-cone');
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
    layoutCustomer(true); // define o modo (desktop/compacto) e a largura do miolo antes de medir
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
    // posiciona o cliente depois do layout (e de novo apos o encaixe/zoom do elapsed.js)
    layoutCustomer(false);
    requestAnimationFrame(() => requestAnimationFrame(() => layoutCustomer(false)));
    setTimeout(() => layoutCustomer(false), 350);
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
   Cliente: desenho, posicao e animacoes
--------------------------------------------------------- */
function counterTopPx(H) {
    // mesmo calculo do balcao (.container::after): altura clamp(120px, 24vh, 260px), tampo a 40/420 da altura
    const ch = Math.min(260, Math.max(120, H * 0.24));
    return { top: H - ch + ch * 40 / 420, h: ch };
}

function bandPx() {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hy-band'));
    return isNaN(v) ? 106 : v;
}

// contorno do balao (retangulo arredondado + ponta) em um unico path; tail: 'bottom' ou 'right'
function bubblePath(x, y, w, h, tip, tail) {
    const r = Math.min(22, w * 0.18, h * 0.18);
    const R = x + w, B = y + h;
    let d = `M${x + r},${y} H${R - r} Q${R},${y} ${R},${y + r}`;
    if (tail === 'right') {
        const c1 = y + h * 0.42, c2 = y + h * 0.68;
        d += ` V${c1} L${tip.x},${tip.y} L${R},${c2}`;
        d += ` V${B - r} Q${R},${B} ${R - r},${B} H${x + r}`;
    } else {
        const b2 = R - w * 0.16, b1 = R - w * 0.42;
        d += ` V${B - r} Q${R},${B} ${R - r},${B} H${b2} L${tip.x},${tip.y} L${b1},${B} H${x + r}`;
    }
    d += ` Q${x},${B} ${x},${B - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
    return d;
}

let customerGeom = null; // ultima geometria calculada (cabeca, balao) para as faiscas

// before=true: so decide o modo e a largura do miolo (antes do fitLayout);
// before=false: posiciona figura, balao e pedido.
function layoutCustomer(before) {
    const stage = document.getElementById('customer-stage');
    if (!stage) return;
    const W = window.innerWidth, H = window.innerHeight;
    const s = Math.max(W / 1920, H / 1080);              // fundo em background-size: cover
    const ox = (W - 1920 * s) / 2, oy = (H - 1080 * s) / 2;
    const ctr = counterTopPx(H);
    const band = bandPx();

    // ---- geometria do desktop (coordenadas do sorveteria-fundo.svg) ----
    const k = 1.6 * s;                                    // px de tela por px do PNG (300x300)
    const headX = ox + 1690 * s;                          // canto de baixo/direito da area do antigo quadro
    const headY = ctr.top - (190 - 75) * k;               // cintura do PNG (y=190) no tampo do balcao
    let bh = 250 * s, bw = 190 * s;
    const bRight = headX - 40 * k, bBottom = headY - 20 * k;
    if (bBottom - bh < band + 10) bh = Math.max(110, bBottom - band - 10);
    const bLeft = bRight - bw;
    const leftEdge = ox + 495 * s;                        // fim das prateleiras/quadro a esquerda
    const half = Math.min(W / 2 - leftEdge, bLeft - W / 2) - 24;
    const desktop = W >= 800 && W / H >= 1.25 && headX + 70 * k <= W * 0.975 && half >= 200;

    document.body.classList.toggle('cust-desktop', desktop);
    document.body.classList.toggle('cust-compact', !desktop);
    if (desktop) document.documentElement.style.setProperty('--cust-center-max', Math.round(2 * half + 40) + 'px');
    if (before) return;

    const fig = document.getElementById('customer-figure');
    const img = fig.querySelector('img');
    const svg = document.getElementById('customer-bubble');
    const order = document.getElementById('customer-order');
    let g;
    if (desktop) {
        g = { k, headX, headY, bx: bLeft, by: bBottom - bh, bw, bh, tail: 'bottom' };
        g.figTop = headY - 75 * k;
        g.figH = ctr.top + ctr.h * 0.3 - g.figTop;        // termina escondida atras do balcao
        g.imgTop = 0;
    } else {
        const sp = document.getElementById('customer-spacer').getBoundingClientRect();
        if (!sp.height) return;
        const kc = (sp.height + 20) / 180;                // da testa (y=10) a cintura do PNG cabe na faixa
        const cbh = sp.height * 0.96;
        const sc = (cbh - 16) / 2.42;
        const cbw = sc + 44;
        const groupW = cbw + 26 + 120 * kc;
        const x0 = sp.left + Math.max(0, (sp.width - groupW) / 2);
        g = { k: kc, headX: x0 + cbw + 26 + 60 * kc, headY: sp.top + 65 * kc, bx: x0, by: sp.top + (sp.height - cbh) / 2, bw: cbw, bh: cbh, tail: 'right' };
        g.figTop = sp.top;
        g.figH = sp.height + 24;                          // desce um pouco por tras do painel de cones
        g.imgTop = -10 * kc;
    }
    // ponta do balao apontando para a boca (PNG: boca em ~y=112), parando na borda do rosto
    const mouth = { x: g.headX, y: g.headY + 37 * g.k };
    const tip = { x: g.headX - 60 * g.k, y: mouth.y - 8 * g.k };
    if (g.tail === 'bottom') tip.y = Math.max(tip.y, g.by + g.bh + 18);

    fig.style.left = (g.headX - 150 * g.k) + 'px';
    fig.style.top = g.figTop + 'px';
    fig.style.width = (300 * g.k) + 'px';
    fig.style.height = Math.max(0, g.figH) + 'px';
    img.style.width = img.style.height = (300 * g.k) + 'px';
    img.style.top = g.imgTop + 'px';
    img.style.transformOrigin = '50% 40%';

    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.querySelector('path').setAttribute('d', bubblePath(g.bx, g.by, g.bw, g.bh, tip, g.tail));

    // cone do pedido dentro do balao: altura = 2 bolas encaixadas (1,21s) + cone (1,2s)
    const sc = Math.max(16, Math.min((g.bh - 24) / 2.42, g.bw - 30));
    order.style.left = g.bx + 'px';
    order.style.top = g.by + 'px';
    order.style.width = g.bw + 'px';
    order.style.height = g.bh + 'px';
    order.style.setProperty('--scoop-size', Math.floor(sc) + 'px');
    customerGeom = g;
}

function renderOrder(pair) {
    const order = document.getElementById('customer-order');
    order.innerHTML = '';
    if (!pair) return;
    const wrap = document.createElement('div');
    wrap.className = 'order-cone';
    const stack = document.createElement('div');
    stack.className = 'scoops-stack';
    // mesma montagem do cone do painel: 1a bola embaixo, 2a em cima
    pair.forEach(id => stack.appendChild(renderScoop(flavorById(id).hex, 'filled')));
    wrap.appendChild(stack);
    wrap.appendChild(renderConeShape());
    order.appendChild(wrap);
    order.setAttribute('aria-label', 'Pedido do cliente: ' + pair.map(id => flavorById(id).label).join(' e '));
}

// mostra o cliente do proximo cone (entra deslizando)
function showCustomer(newOne) {
    const stage = document.getElementById('customer-stage');
    const actor = document.getElementById('customer-actor');
    if (!stage || !actor) return;
    const idx = activeConeIdx();
    if (idx < 0) { stage.classList.add('off'); return; }
    stage.classList.remove('off');
    if (newOne || customerImg < 0) {
        let n;
        do { n = Math.floor(Math.random() * CUSTOMER_IMAGES.length); } while (n === customerImg && CUSTOMER_IMAGES.length > 1);
        customerImg = n;
        actor.querySelector('#customer-figure img').src = CUSTOMER_IMAGES[customerImg];
    }
    renderOrder(orders[idx]);
    layoutCustomer(false);
    actor.classList.remove('cust-leave', 'cust-enter');
    void actor.offsetWidth;
    actor.classList.add('cust-enter');
}

function sparkleCustomer() {
    const g = customerGeom;
    const actor = document.getElementById('customer-actor');
    if (!g || !actor) return;
    const pts = [[-70, -55], [65, -60], [-85, 10], [80, 5], [0, -95], [-40, 45], [45, 45]];
    pts.forEach(([dx, dy], i) => {
        const sp = document.createElement('span');
        sp.className = 'cust-spark';
        sp.textContent = i % 2 ? '✦' : '★';
        sp.style.left = (g.headX + dx * g.k) + 'px';
        sp.style.top = (g.headY + dy * g.k) + 'px';
        sp.style.fontSize = Math.max(14, 26 * g.k) + 'px';
        sp.style.animationDelay = (i * 0.05) + 's';
        actor.appendChild(sp);
        setTimeout(() => sp.remove(), 1200);
    });
}

// cone certo: brilho, cliente feliz, sai deslizando e entra o proximo
function customerServed() {
    const token = ++customerToken;
    const fig = document.getElementById('customer-figure');
    const actor = document.getElementById('customer-actor');
    if (!fig || !actor) return;
    const more = activeConeIdx() >= 0;
    if (more) customerBusy = true;
    sparkleCustomer();
    fig.classList.remove('cust-no', 'cust-happy');
    void fig.offsetWidth;
    fig.classList.add('cust-happy');
    setTimeout(() => {
        if (token !== customerToken) return;
        fig.classList.remove('cust-happy');
        actor.classList.remove('cust-enter');
        void actor.offsetWidth;
        actor.classList.add('cust-leave');
    }, 550);
    if (!more) return; // ultimo cone: o desafio termina (checkChallengeComplete)
    setTimeout(() => {
        if (token !== customerToken) return;
        showCustomer(true);
        customerBusy = false;
    }, 1050);
}

function customerShake() {
    const fig = document.getElementById('customer-figure');
    if (!fig) return;
    fig.classList.remove('cust-no', 'cust-happy');
    void fig.offsetWidth;
    fig.classList.add('cust-no');
    setTimeout(() => fig.classList.remove('cust-no'), 520);
}

/* ---------------------------------------------------------
   Interacao
--------------------------------------------------------- */
function tryAddScoop(coneIdx, flavorId) {
    if (customerBusy) return; // cliente saindo/entrando
    // (21/12/2026) so o proximo cone recebe bolas: soltar em outro cone vazio leva a bola para ele
    const active = activeConeIdx();
    if (active < 0) return;
    if (coneIdx !== active) {
        if (cones[coneIdx] && !cones[coneIdx].locked) coneIdx = active; else return;
    }
    const cone = cones[coneIdx];
    if (!cone || cone.locked) return;
    if (cone.scoops.length >= 2) return;

    // a bola precisa fazer parte do pedido do cliente (mesmo feedback de erro de antes + cliente balanca a cabeca)
    const order = orders[coneIdx];
    if (order && !fitsOrder(cone.scoops, flavorId, order)) {
        HY.playLose();
        HY.score.wrong();
        shakeCone(coneIdx);
        customerShake();
        return;
    }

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
        customerServed();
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
    const stage = document.getElementById('customer-stage');
    if (stage) stage.classList.add('off'); // sem cliente atras da tela de resultado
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
