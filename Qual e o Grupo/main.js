HY.stars.init('qual-e-o-grupo');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;

// Bambolês nas cores primárias (vermelho, amarelo, azul). Onde o traço de um bambolê
// passa por dentro de outro, ele ganha a cor da mistura das duas:
// vermelho + amarelo = laranja, vermelho + azul = roxo, amarelo + azul = verde;
// dentro dos outros dois ao mesmo tempo, a mistura das três (marrom).
const CIRCLE_COLORS = ['#ff1f1f', '#ffd000', '#0057ff'];
const MIX_COLORS = { '0-1': '#ff8a00', '0-2': '#8e2de2', '1-2': '#16b84a', '0-1-2': '#6b3a1a' };
const HOOP_WIDTH = 11;

function mixColor(indices) {
    return MIX_COLORS[indices.slice().sort().join('-')];
}

// Banco ATUAL (sem interseção): cada tema tem grupos que NUNCA se sobrepõem (cada objeto pertence a
// um único grupo) e objetos-isca (`decoys`) que não pertencem a nenhum. Rótulos em MAIÚSCULAS,
// curtos e simples (1º-3º ano). O desafio sorteia 2 ou 3 grupos do tema, então qualquer par é disjunto.
const THEMES = [
    {
        nome: 'Animais',
        groups: [
            { label: 'VOAM', items: ['🦅', '🦋', '🐝', '🦉', '🦜'] },
            { label: 'VIVEM NA ÁGUA', items: ['🐟', '🦈', '🐙', '🐳', '🐬'] },
            { label: 'TÊM 4 PATAS', items: ['🐶', '🐱', '🐴', '🐭', '🐄'] }
        ],
        decoys: ['🐍', '🐌', '🕷️', '🐜']
    },
    {
        nome: 'Comidas',
        groups: [
            { label: 'SÃO FRUTAS', items: ['🍎', '🍌', '🍇', '🍓', '🍊'] },
            { label: 'SÃO LEGUMES', items: ['🥕', '🥦', '🌽', '🍆', '🥔'] },
            { label: 'SÃO DOCES', items: ['🍫', '🍭', '🍰', '🍩', '🍪'] }
        ],
        decoys: ['🍞', '🧀', '🥛', '🍳']
    },
    {
        nome: 'Transportes',
        groups: [
            { label: 'ANDAM NA ÁGUA', items: ['⛵', '🚤', '🛥️', '🚢'] },
            { label: 'VOAM NO CÉU', items: ['✈️', '🚁', '🛩️', '🚀'] },
            { label: 'ANDAM NA TERRA', items: ['🚗', '🚲', '🛵', '🚂', '🚌'] }
        ],
        decoys: ['🌳', '🏠', '⚽', '🎒']
    },
    {
        nome: 'Esportes',
        groups: [
            { label: 'USAM BOLA', items: ['⚽', '🏀', '🏐', '🎾', '🏈'] },
            { label: 'SÃO NA ÁGUA', items: ['🏊', '🏄', '🚣', '🤿'] },
            { label: 'SÃO NA NEVE', items: ['⛷️', '🏂', '🛷', '🎿'] }
        ],
        decoys: ['🥊', '🏃', '🧗', '🤸']
    },
    {
        nome: 'Clima',
        groups: [
            { label: 'É FRIO', items: ['❄️', '☃️', '🧊', '🥶'] },
            { label: 'É QUENTE', items: ['🔥', '☀️', '🏜️', '🌋'] },
            { label: 'É MOLHADO', items: ['💧', '🌧️', '🌊', '☔'] }
        ],
        decoys: ['🌈', '🌵', '🌙', '🍃']
    },
    {
        nome: 'Escola',
        groups: [
            { label: 'SERVE PARA ESCREVER', items: ['✏️', '🖊️', '🖋️', '🖍️'] },
            { label: 'SERVE PARA LER', items: ['📚', '📖', '📰', '🔖'] },
            { label: 'USA ELETRICIDADE', items: ['💻', '🖥️', '💡', '📺', '🔌'] }
        ],
        decoys: ['🎒', '🧸', '⚽', '🍎']
    },
    {
        nome: 'Espaço',
        groups: [
            { label: 'BRILHAM', items: ['⭐', '🌟', '✨', '💫'] },
            { label: 'SÃO REDONDOS', items: ['🌍', '🪐', '🌕', '🌑'] },
            { label: 'VOAM NO ESPAÇO', items: ['🚀', '🛸', '🛰️', '☄️'] }
        ],
        decoys: ['🪨', '🌳', '🐛', '🚗']
    }
];

// Calibragem por trilha (0-based): [grupos (círculos), objetos por grupo, objetos-isca (fora de todos)].
// 1º ano (trilhas 1-4): 2 grupos, poucos objetos, quase sem isca.
// 2º ano (trilhas 5-8): 2 grupos, mais objetos e mais iscas.
// 3º ano (trilhas 9-12): 3 grupos.
const TRACK_PARAMS = [
    [2, 2, 0], [2, 3, 0], [2, 3, 1], [2, 3, 2],
    [2, 3, 2], [2, 4, 2], [2, 4, 3], [2, 4, 3],
    [3, 2, 1], [3, 3, 1], [3, 3, 2], [3, 3, 3]
];

/* ---- BANCO ANTIGO (com interseção), desativado a pedido de 14/12/2026: "a classificação não
   deve ter união". Mantido só como referência; o jogo não usa mais. ---- */
const THEMES_LEGACY = [
    {
        labels: ['Voa', 'Tem 4 patas', 'Vive na água'],
        items: [
            { icon: '🦆', tags: [true, false, true] },
            { icon: '🐧', tags: [false, false, true] },
            { icon: '🐟', tags: [false, false, true] },
            { icon: '🦈', tags: [false, false, true] },
            { icon: '🦅', tags: [true, false, false] },
            { icon: '🐝', tags: [true, false, false] },
            { icon: '🦋', tags: [true, false, false] },
            { icon: '🐶', tags: [false, true, false] },
            { icon: '🐱', tags: [false, true, false] },
            { icon: '🐴', tags: [false, true, false] },
            { icon: '🐭', tags: [false, true, false] },
            { icon: '🐊', tags: [false, true, true] },
            { icon: '🐢', tags: [false, true, true] },
            { icon: '🐜', tags: [false, false, false] },
            { icon: '🕷️', tags: [false, false, false] },
            { icon: '🐌', tags: [false, false, false] }
        ]
    },
    {
        labels: ['Doce', 'Vermelho', 'Redondo'],
        items: [
            { icon: '🍎', tags: [true, true, true] },
            { icon: '🍒', tags: [true, true, true] },
            { icon: '🍓', tags: [true, true, false] },
            { icon: '🍅', tags: [false, true, true] },
            { icon: '🌶️', tags: [false, true, false] },
            { icon: '🍊', tags: [true, false, true] },
            { icon: '🍇', tags: [true, false, true] },
            { icon: '🍋', tags: [false, false, true] },
            { icon: '🍌', tags: [true, false, false] },
            { icon: '⚽', tags: [false, false, true] },
            { icon: '🥑', tags: [false, false, false] },
            { icon: '🥦', tags: [false, false, false] },
            { icon: '🍆', tags: [false, false, false] },
            { icon: '🥕', tags: [false, false, false] }
        ]
    },
    {
        labels: ['Anda na água', 'Tem asas', 'Tem rodas'],
        items: [
            { icon: '🚗', tags: [false, false, true] },
            { icon: '🚲', tags: [false, false, true] },
            { icon: '🛵', tags: [false, false, true] },
            { icon: '🚂', tags: [false, false, true] },
            { icon: '🛹', tags: [false, false, true] },
            { icon: '✈️', tags: [false, true, true] },
            { icon: '🚁', tags: [false, true, false] },
            { icon: '⛵', tags: [true, false, false] },
            { icon: '🚤', tags: [true, false, false] },
            { icon: '🛥️', tags: [true, false, false] },
            { icon: '🎈', tags: [false, false, false] },
            { icon: '🚀', tags: [false, false, false] }
        ]
    },
    {
        labels: ['Usa bola', 'Jogado em equipe', 'Praticado na água'],
        items: [
            { icon: '⚽', tags: [true, true, false] },
            { icon: '🏀', tags: [true, true, false] },
            { icon: '🏐', tags: [true, true, false] },
            { icon: '🏈', tags: [true, true, false] },
            { icon: '🎾', tags: [true, false, false] },
            { icon: '🏓', tags: [true, false, false] },
            { icon: '🏊', tags: [false, false, true] },
            { icon: '🤽', tags: [true, true, true] },
            { icon: '🏄', tags: [false, false, true] },
            { icon: '🚣', tags: [false, true, true] },
            { icon: '🥊', tags: [false, false, false] },
            { icon: '🏃', tags: [false, false, false] },
            { icon: '🧗', tags: [false, false, false] },
            { icon: '🤸', tags: [false, false, false] }
        ]
    },
    {
        labels: ['Frio', 'Molhado', 'Vem do céu'],
        items: [
            { icon: '❄️', tags: [true, true, true] },
            { icon: '☃️', tags: [true, false, false] },
            { icon: '🌧️', tags: [false, true, true] },
            { icon: '⛈️', tags: [false, true, true] },
            { icon: '☀️', tags: [false, false, true] },
            { icon: '🌈', tags: [false, false, true] },
            { icon: '🧊', tags: [true, true, false] },
            { icon: '🥶', tags: [true, false, false] },
            { icon: '💧', tags: [false, true, false] },
            { icon: '🌊', tags: [false, true, false] },
            { icon: '🔥', tags: [false, false, false] },
            { icon: '🌵', tags: [false, false, false] },
            { icon: '🏜️', tags: [false, false, false] }
        ]
    },
    {
        labels: ['Usa pra escrever', 'Cabe na mochila', 'É elétrico'],
        items: [
            { icon: '✏️', tags: [true, true, false] },
            { icon: '🖊️', tags: [true, true, false] },
            { icon: '🖍️', tags: [true, true, false] },
            { icon: '📏', tags: [false, true, false] },
            { icon: '✂️', tags: [false, true, false] },
            { icon: '📓', tags: [false, true, false] },
            { icon: '📚', tags: [false, true, false] },
            { icon: '💻', tags: [true, true, true] },
            { icon: '📱', tags: [true, true, true] },
            { icon: '🖥️', tags: [true, false, true] },
            { icon: '🔌', tags: [false, false, true] },
            { icon: '💡', tags: [false, false, true] },
            { icon: '🎒', tags: [false, false, false] },
            { icon: '🧸', tags: [false, false, false] }
        ]
    },
    {
        labels: ['Brilha', 'É redondo', 'Fica longe da Terra'],
        items: [
            { icon: '⭐', tags: [true, false, true] },
            { icon: '🌟', tags: [true, false, true] },
            { icon: '🌙', tags: [true, true, true] },
            { icon: '🪐', tags: [false, true, true] },
            { icon: '🌍', tags: [false, true, false] },
            { icon: '👽', tags: [false, false, true] },
            { icon: '🛸', tags: [false, false, true] },
            { icon: '💫', tags: [true, false, true] },
            { icon: '🔦', tags: [true, false, false] },
            { icon: '💡', tags: [true, false, false] },
            { icon: '🪨', tags: [false, false, false] },
            { icon: '🚀', tags: [false, false, false] }
        ]
    }
];

const CIRCLE_COUNT_BY_BLOCK = [2, 2, 3, 3];
const ITEM_COUNT_BY_BLOCK = [6, 8, 9, 11];

let currentTrack = 0;
let challengeIdx = 0;
let currentCircles = [];
let currentLabels = [];
let items = [];
let selectedItemId = null;

function init() {
    HY.stars.init('qual-e-o-grupo');
    updateGlobalStats();
}

function updateGlobalStats() {
    let total = 0;
    for (let i = 0; i < TRACK_COUNT; i++) total += HY.stars.getStars(i);
    document.getElementById('total-stars').textContent = `⭐ ${total}/${TRACK_COUNT * 3}`;
    const tracksBadge = document.getElementById('tracks-star-count');
    if (tracksBadge) tracksBadge.textContent = `⭐ ${total}`;
}

// Trava de resposta e timer de avanço (cancelado ao sair do gameplay)
let answerLocked = false;
let advanceTimer = null;
function scheduleAdvance() {
    answerLocked = true;
    advanceTimer = setTimeout(() => {
        advanceTimer = null;
        if (challengeIdx >= CHALLENGES_PER_TRACK - 1) finishTrack();
        else nextChallenge();
    }, 900);
}

function changeScreen(id) {
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
    answerLocked = false;
    const hud = document.getElementById('hy-hud');
    if (hud) hud.style.display = id === 'game' ? 'flex' : 'none';
    if (window.HY && HY.result) HY.result.hide();
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + id).classList.add('active');
    updateGlobalStats();
    if (id === 'tracks') renderTracksGrid();
}

function renderTracksGrid() {
    HY.stars.renderGrid('track-grid', {
        onPlay: startTrack,
        emoji: () => '🎯',
        accentColor: '#48076a'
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
   Progressao por bloco de trilhas
--------------------------------------------------------- */
function blockForTrack(idx) {
    return Math.min(3, Math.floor(idx / 3));
}

/* ---------------------------------------------------------
   Geometria do diagrama
--------------------------------------------------------- */
function getCircleLayout(circleCount) {
    const cx = 210, cy = 190;
    // Círculos SEPARADOS (sem área comum), 14/12/2026. O código antigo abaixo (com sobreposição)
    // fica inalcançável; ver getCircleLayoutLegacy abaixo se precisar.
    if (circleCount === 2) {
        const r = 100, d = 240; // folga de 40 entre as bordas
        return [{ cx: cx - d / 2, cy: cy - 25, r }, { cx: cx + d / 2, cy: cy - 25, r }];
    }
    {
        const r = 88;
        return [
            { cx: cx - 115, cy: cy - 65, r },
            { cx: cx + 115, cy: cy - 65, r },
            { cx: cx, cy: cy + 95, r }
        ];
    }
    return getCircleLayoutLegacy(circleCount);
}

function getCircleLayoutLegacy(circleCount) {
    const cx = 210, cy = 190;
    if (circleCount === 2) {
        const r = 125, d = 105;
        return [
            { cx: cx - d / 2, cy: cy, r },
            { cx: cx + d / 2, cy: cy, r }
        ];
    }
    // Raio maior que a distância entre centros: os cruzamentos de dois bambolês ficam
    // largos o bastante para 2 vagas cada (ver buildSlots).
    const r = 150, d = 135;
    const h = d * Math.sqrt(3) / 2;
    return [
        { cx: cx - d / 2, cy: cy - h / 3, r },
        { cx: cx + d / 2, cy: cy - h / 3, r },
        { cx: cx, cy: cy + 2 * h / 3, r }
    ];
}

function computeUniverseRect(circles, margin) {
    const minX = Math.min(...circles.map(c => c.cx - c.r)) - margin;
    const maxX = Math.max(...circles.map(c => c.cx + c.r)) + margin;
    const minY = Math.min(...circles.map(c => c.cy - c.r)) - margin;
    const maxY = Math.max(...circles.map(c => c.cy + c.r)) + margin;
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function isInsideRect(pt, rect) {
    return pt.x >= rect.x && pt.x <= rect.x + rect.width && pt.y >= rect.y && pt.y <= rect.y + rect.height;
}

function computeRegion(pt, circles) {
    return circles.map(c => Math.hypot(pt.x - c.cx, pt.y - c.cy) <= c.r);
}

function clientToSvgPoint(svg, clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const scaleX = vb.width / rect.width;
    const scaleY = vb.height / rect.height;
    return {
        x: vb.x + (clientX - rect.left) * scaleX,
        y: vb.y + (clientY - rect.top) * scaleY
    };
}

/* ---------------------------------------------------------
   Vagas fixas para os cards
   Cada região do diagrama (só A, A e B, ..., fora de todos) recebe posições fixas,
   longe dos traços dos bambolês. O card só pode ser solto numa vaga livre.
--------------------------------------------------------- */
const SLOT_R = 21;                       // meia largura da vaga (unidades do SVG)
const SLOT_GAP = 8;                      // espaço mínimo entre vagas
const SLOT_CLEAR = HOOP_WIDTH / 2 + 5;   // folga entre a vaga e o traço do bambolê
const SLOT_SNAP = SLOT_R * 2.2;          // distância máxima para encaixar ao soltar
// Faixa lateral extra para as vagas de "fora dos grupos" (com 3 bambolês, os cantos já bastam).
const SIDE_EXTRA = { 2: 35, 3: 0 };
// Máximo de vagas por região, conforme em quantos bambolês ela está (0 = fora de todos).
const SLOT_CAPS = { 2: [8, 4, 4], 3: [8, 4, 2, 2] };

let currentRect = null;
let currentSlots = [];
const slotCache = {};

function regionKey(flags) {
    return flags.map(f => (f ? '1' : '0')).join('');
}

function buildSlots(circles, rect) {
    // Pontos candidatos (grade de 3 em 3) com folga dos traços, agrupados por região.
    const inset = SLOT_R + 6;
    const byRegion = {};
    for (let y = rect.y + inset; y <= rect.y + rect.height - inset; y += 3) {
        for (let x = rect.x + inset; x <= rect.x + rect.width - inset; x += 3) {
            const depth = Math.min(...circles.map(c => Math.abs(Math.hypot(x - c.cx, y - c.cy) - c.r)));
            if (depth < SLOT_R + SLOT_CLEAR) continue;
            const key = regionKey(computeRegion({ x, y }, circles));
            (byRegion[key] = byRegion[key] || []).push({ x, y, depth });
        }
    }
    // Em cada região, testa várias ordens de preenchimento (do miolo para fora e ao longo de
    // 12 direções) e fica com a que encaixa mais vagas; no empate, a mais afastada dos traços.
    const minDist = SLOT_R * 2 + SLOT_GAP;
    const caps = SLOT_CAPS[circles.length];
    const slots = [];
    Object.keys(byRegion).sort().forEach(key => {
        const cands = byRegion[key];
        const cap = caps[key.split('1').length - 1];
        const orders = [cands.slice().sort((a, b) => b.depth - a.depth)];
        for (let deg = 0; deg < 180; deg += 15) {
            const ux = Math.cos(deg * Math.PI / 180), uy = Math.sin(deg * Math.PI / 180);
            orders.push(cands.slice().sort((p, q) => (p.x * ux + p.y * uy) - (q.x * ux + q.y * uy) || q.depth - p.depth));
        }
        let best = null;
        orders.forEach(order => {
            const pick = [];
            for (const c of order) {
                if (pick.length >= cap) break;
                if (pick.some(o => Math.hypot(o.x - c.x, o.y - c.y) < minDist)) continue;
                pick.push(c);
            }
            const score = pick.length * 1e6 + pick.reduce((t, o) => t + o.depth, 0);
            if (!best || score > best.score) best = { pick, score };
        });
        best.pick.forEach(c => slots.push({ x: Math.round(c.x), y: Math.round(c.y), key }));
    });
    return slots;
}

/* Arranjo simétrico fixo das vagas (padrão aprovado):
   - região de um bambolê só: vagas no meio da faixa, em arco, em ângulos simétricos
     a partir do centro do bambolê;
   - cruzamento de 2 bambolês (2 círculos): losango de 4 vagas;
   - com 3 bambolês: 2 vagas lado a lado em cada cruzamento de dois e 3 em triângulo no centro;
   - fora: vagas espelhadas a uma distância fixa da borda dos bambolês.
   Parâmetros (ângulos em graus, distâncias em unidades do SVG) conferidos para manter
   folga dos traços e espaço entre vagas. */
const SLOT_LAYOUT = {
    2: { lx: 38, ly: 56, b1: 20.5, b2: 67, o1: 17, o2: 63, oe: 37.5 }, // b1 = 20.5: ajuste de posição das duas vagas do meio de cada arco
    3: { b1: 17, b2: 48.5, pt: 111, pw: 25.5, T: 39, oa: 22.5, oe: 37.5 }
};

function polar(o, deg, t) {
    const a = deg * Math.PI / 180;
    return { x: o.x + t * Math.cos(a), y: o.y + t * Math.sin(a) };
}

// Distância, a partir de o na direção deg, até a saída do círculo c (null se não cruza).
function rayExit(o, deg, c) {
    const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
    const fx = o.x - c.cx, fy = o.y - c.cy;
    const b = fx * ux + fy * uy, disc = b * b - (fx * fx + fy * fy - c.r * c.r);
    if (disc < 0) return null;
    const t = -b + Math.sqrt(disc);
    return t > 0 ? t : null;
}

// Ponto no meio da faixa "só do bambolê k", no raio deg a partir do centro dele.
function singleMid(circles, k, deg) {
    const c = circles[k], o = { x: c.cx, y: c.cy };
    let tin = 0;
    circles.forEach((other, j) => {
        if (j === k) return;
        const t = rayExit(o, deg, other);
        if (t !== null) tin = Math.max(tin, t);
    });
    return polar(o, deg, (tin + c.r) / 2);
}

// Ponto fora de todos os bambolês, a uma distância fixa da borda, no raio deg a partir de o.
function outsidePoint(circles, o, deg, extra) {
    let t = 0;
    circles.forEach(c => { const e = rayExit(o, deg, c); if (e !== null) t = Math.max(t, e); });
    return polar(o, deg, t + extra);
}

function buildSymmetricSlots(circles) {
    const p = SLOT_LAYOUT[circles.length];
    const pts = [];
    if (circles.length === 2) {
        const mid = { x: (circles[0].cx + circles[1].cx) / 2, y: circles[0].cy };
        pts.push({ x: mid.x - p.lx, y: mid.y }, { x: mid.x + p.lx, y: mid.y },
                 { x: mid.x, y: mid.y - p.ly }, { x: mid.x, y: mid.y + p.ly });
        [[0, 180], [1, 0]].forEach(([k, base]) => {
            const o = { x: circles[k].cx, y: circles[k].cy };
            [1, -1].forEach(sg => {
                pts.push(singleMid(circles, k, base + sg * p.b1), singleMid(circles, k, base + sg * p.b2),
                         outsidePoint(circles, o, base + sg * p.o1, p.oe), outsidePoint(circles, o, base + sg * p.o2, p.oe));
            });
        });
    } else {
        const g = {
            x: circles.reduce((t, c) => t + c.cx, 0) / 3,
            y: circles.reduce((t, c) => t + c.cy, 0) / 3
        };
        circles.forEach((c, k) => {
            const axis = Math.atan2(c.cy - g.y, c.cx - g.x) * 180 / Math.PI; // do centro para o bambolê k
            const opp = axis + 180;                                          // cruzamento dos outros dois
            [1, -1].forEach(sg => {
                pts.push(singleMid(circles, k, axis + sg * p.b1), singleMid(circles, k, axis + sg * p.b2));
                pts.push(polar(polar(g, opp, p.pt), opp + 90 * sg, p.pw));
                pts.push(outsidePoint(circles, g, opp + sg * p.oa, p.oe));
            });
            pts.push(polar(g, opp, p.T));
        });
    }
    return pts.map(pt => ({
        x: Math.round(pt.x), y: Math.round(pt.y), key: regionKey(computeRegion(pt, circles))
    }));
}

// Tapete da atividade: envolve bambolês e vagas, com margem.
function rectAround(circles, slots, margin) {
    const xs = circles.map(c => c.cx - c.r).concat(slots.map(s => s.x - SLOT_R));
    const xe = circles.map(c => c.cx + c.r).concat(slots.map(s => s.x + SLOT_R));
    const ys = circles.map(c => c.cy - c.r).concat(slots.map(s => s.y - SLOT_R));
    const ye = circles.map(c => c.cy + c.r).concat(slots.map(s => s.y + SLOT_R));
    const x = Math.min(...xs) - margin, y = Math.min(...ys) - margin;
    return { x, y, width: Math.max(...xe) + margin - x, height: Math.max(...ye) + margin - y };
}

function slotCapacity(slots) {
    const cap = {};
    slots.forEach(s => { cap[s.key] = (cap[s.key] || 0) + 1; });
    return cap;
}

// Vaga livre mais próxima do ponto (ou null se nenhuma estiver perto o bastante).
function nearestFreeSlot(pt, movingItemId) {
    let best = null, bestDist = Infinity;
    currentSlots.forEach((s, idx) => {
        const taken = items.some(it => it.location === 'placed' && it.slot === idx && it.id !== movingItemId);
        if (taken) return;
        const d = Math.hypot(pt.x - s.x, pt.y - s.y);
        if (d < bestDist) { bestDist = d; best = idx; }
    });
    return bestDist <= SLOT_SNAP ? best : null;
}

function placeItemInSlot(item, slotIdx) {
    const slot = currentSlots[slotIdx];
    item.location = 'placed';
    item.slot = slotIdx;
    item.x = slot.x;
    item.y = slot.y;
}

function returnItemToTray(item) {
    item.location = 'tray';
    item.slot = null;
    item.x = null;
    item.y = null;
}

/* ---------------------------------------------------------
   Geracao do desafio
--------------------------------------------------------- */
function generateChallengeLegacy() {
    const block = blockForTrack(currentTrack);
    const circleCount = CIRCLE_COUNT_BY_BLOCK[block];
    const itemCount = ITEM_COUNT_BY_BLOCK[block];
    const theme = THEMES[Math.floor(Math.random() * THEMES.length)];

    currentCircles = getCircleLayout(circleCount);
    // Vagas no arranjo simétrico fixo; se algum dia ele não servir (ex.: layout dos bambolês
    // alterado), volta ao cálculo automático em buildSlots().
    if (!slotCache[circleCount]) {
        const symmetric = buildSymmetricSlots(currentCircles);
        const ok = symmetric.every(sl => Math.min(...currentCircles.map(c =>
            Math.abs(Math.hypot(sl.x - c.cx, sl.y - c.cy) - c.r))) >= SLOT_R + HOOP_WIDTH / 2 + 2);
        if (ok) {
            slotCache[circleCount] = { slots: symmetric, rect: rectAround(currentCircles, symmetric, 12) };
        } else {
            const box = computeUniverseRect(currentCircles, 15);
            const side = SIDE_EXTRA[circleCount];
            const rect = { x: box.x - side, y: box.y, width: box.width + 2 * side, height: box.height };
            slotCache[circleCount] = { slots: buildSlots(currentCircles, rect), rect };
        }
    }
    currentRect = slotCache[circleCount].rect;
    // O layout de cada quantidade de bambolês é sempre o mesmo: calcula as vagas uma vez só.
    currentSlots = slotCache[circleCount].slots;

    // Sorteio respeitando as vagas de cada região: nunca falta lugar para a resposta certa.
    const capacity = slotCapacity(currentSlots);
    const used = {};
    const chosenItems = [];
    HY.rand.pick(theme.items, theme.items.length).forEach(it => {
        if (chosenItems.length >= itemCount) return;
        const key = regionKey(it.tags.slice(0, circleCount));
        if ((used[key] || 0) >= (capacity[key] || 0)) return;
        used[key] = (used[key] || 0) + 1;
        chosenItems.push(it);
    });

    currentLabels = theme.labels.slice(0, circleCount);
    items = chosenItems.map((it, i) => ({
        id: 'item' + i,
        icon: it.icon,
        tags: it.tags,
        location: 'tray',
        slot: null,
        x: null,
        y: null,
        feedback: null
    }));
    selectedItemId = null;
}

/* Sem interseção (14/12/2026): vagas pelo cálculo automático (buildSlots), com faixa extra
   embaixo/lados para os objetos que ficam FORA dos grupos. */
const DISJOINT_CAPS = { 2: [8, 4, 4], 3: [8, 4, 4, 4] }; // [fora, grupo 1, ...] por nº de círculos (indexado pelo nº de 1s na região)
const DISJOINT_EXTRA = { 2: { side: 25, bottom: 75 }, 3: { side: 40, bottom: 5 } };

function generateChallenge() {
    const [circleCount, perGroup, decoyCount] = TRACK_PARAMS[currentTrack];
    const theme = THEMES[Math.floor(Math.random() * THEMES.length)];

    currentCircles = getCircleLayout(circleCount);
    if (!slotCache['d' + circleCount]) {
        const box = computeUniverseRect(currentCircles, 12);
        const ex = DISJOINT_EXTRA[circleCount];
        const rect = { x: box.x - ex.side, y: box.y, width: box.width + 2 * ex.side, height: box.height + ex.bottom };
        const caps = SLOT_CAPS[circleCount];
        SLOT_CAPS[circleCount] = DISJOINT_CAPS[circleCount];
        slotCache['d' + circleCount] = { slots: buildSlots(currentCircles, rect), rect };
        SLOT_CAPS[circleCount] = caps;
    }
    currentRect = slotCache['d' + circleCount].rect;
    currentSlots = slotCache['d' + circleCount].slots;

    // Sorteia os grupos do tema (todos disjuntos entre si) e os objetos de cada um.
    const groups = HY.rand.pick(theme.groups, circleCount);
    const chosen = [];
    groups.forEach((g, gi) => {
        HY.rand.pick(g.items, perGroup).forEach(icon => {
            chosen.push({ icon, tags: groups.map((_, k) => k === gi) });
        });
    });
    // Iscas: objetos do tema que não pertencem a nenhum dos grupos escolhidos
    // (iscas próprias + objetos dos grupos que não entraram no desafio).
    const decoyPool = theme.decoys.slice();
    theme.groups.forEach(g => { if (!groups.includes(g)) decoyPool.push(...g.items); });
    HY.rand.pick(theme.decoys, Math.min(decoyCount, theme.decoys.length)).forEach(icon => {
        chosen.push({ icon, tags: groups.map(() => false) });
    });
    // Se o sorteio de iscas próprias não bastar, completa com objetos dos grupos não usados.
    const falta = decoyCount - Math.min(decoyCount, theme.decoys.length);
    if (falta > 0) {
        const extras = decoyPool.filter(i => !theme.decoys.includes(i));
        HY.rand.pick(extras, falta).forEach(icon => chosen.push({ icon, tags: groups.map(() => false) }));
    }

    currentLabels = groups.map(g => g.label);
    items = HY.rand.pick(chosen, chosen.length).map((it, i) => ({
        id: 'item' + i,
        icon: it.icon,
        tags: it.tags,
        location: 'tray',
        slot: null,
        x: null,
        y: null,
        feedback: null
    }));
    selectedItemId = null;
}

function loadChallenge() {
    answerLocked = false; // destrava dentro do fn de HY.transition.next
    generateChallenge();
    renderLegend();
    renderVennSvg();
    renderAll();
    HY.score.startChallenge();
}

/* ---------------------------------------------------------
   Renderizacao
--------------------------------------------------------- */
function renderLegend() {
    const legend = document.getElementById('legend');
    legend.innerHTML = currentLabels.map(l => String(l).toUpperCase()).map((label, i) =>
        `<div class="legend-item"><span class="legend-swatch" style="color:${CIRCLE_COLORS[i]}"></span>${label}</div>`
    ).join('');
}

function renderVennSvg() {
    const svg = document.getElementById('venn-svg');
    const rect = currentRect;
    svg.setAttribute('viewBox', `${rect.x - 4} ${rect.y - 4} ${rect.width + 8} ${rect.height + 8}`);

    // Tapete claro da área de atividade, sobre o piso da sala.
    let html = `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" rx="18" fill="#fffdf6" stroke="rgba(72,7,106,0.28)" stroke-width="3"></rect>`;

    const n = currentCircles.length;
    const hoop = (c, color, w) => `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="none" stroke="${color}" stroke-width="${w}"></circle>`;

    html += '<defs>' + currentCircles.map((c, j) =>
        `<clipPath id="qg-clip-${j}"><circle cx="${c.cx}" cy="${c.cy}" r="${c.r}"></circle></clipPath>`
    ).join('') + '</defs>';

    html += '<g class="hoops">';
    // 1) Cada bambolê inteiro na sua cor primária.
    currentCircles.forEach((c, i) => { html += hoop(c, CIRCLE_COLORS[i], HOOP_WIDTH); });
    // 2) Trecho de cada bambolê dentro de outro: cor da mistura dos dois.
    currentCircles.forEach((c, i) => {
        currentCircles.forEach((_, j) => {
            if (j === i) return;
            html += `<g clip-path="url(#qg-clip-${j})">${hoop(c, mixColor([i, j]), HOOP_WIDTH)}</g>`;
        });
    });
    // 3) Com três bambolês, o trecho dentro dos outros dois: mistura das três cores.
    if (n === 3) {
        currentCircles.forEach((c, i) => {
            const [j, k] = [0, 1, 2].filter(x => x !== i);
            html += `<g clip-path="url(#qg-clip-${j})"><g clip-path="url(#qg-clip-${k})">${hoop(c, mixColor([0, 1, 2]), HOOP_WIDTH)}</g></g>`;
        });
    }
    // 4) Brilho fino do plástico do bambolê.
    currentCircles.forEach(c => {
        html += `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r - HOOP_WIDTH * 0.18}" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"></circle>`;
    });
    html += '</g>';

    // Vagas fixas (tracejadas) onde os cards podem ser soltos.
    html += '<g id="slots-layer">' + currentSlots.map((s, idx) =>
        `<rect class="venn-slot" data-slot="${idx}" x="${s.x - SLOT_R}" y="${s.y - SLOT_R}" width="${SLOT_R * 2}" height="${SLOT_R * 2}" rx="10"></rect>`
    ).join('') + '</g>';

    html += `<g id="placed-items-layer"></g>`;
    svg.innerHTML = html;
    svg.onclick = handleDiagramClick;
}

function renderAll() {
    renderTray();
    renderPlacedItems();
}

function renderTray() {
    const tray = document.getElementById('item-tray');
    tray.innerHTML = '';
    items.filter(i => i.location === 'tray').forEach(item => {
        const el = document.createElement('div');
        el.className = 'tray-item draggable' + (item.id === selectedItemId ? ' selected' : '');
        el.dataset.itemId = item.id;
        el.textContent = item.icon;
        el.addEventListener('pointerdown', (e) => startPointerDrag(e, el, item.id));
        tray.appendChild(el);
    });
}

function renderPlacedItems() {
    const g = document.getElementById('placed-items-layer');
    if (!g) return;
    g.innerHTML = items.filter(i => i.location === 'placed').map(item => {
        const cls = ['venn-item'];
        if (item.id === selectedItemId) cls.push('selected');
        if (item.feedback === 'correct') cls.push('state-correct');
        if (item.feedback === 'wrong') cls.push('state-wrong');
        return `<g class="${cls.join(' ')}" data-item-id="${item.id}">` +
            `<rect class="venn-card" x="${item.x - SLOT_R}" y="${item.y - SLOT_R}" width="${SLOT_R * 2}" height="${SLOT_R * 2}" rx="10"></rect>` +
            `<text x="${item.x}" y="${item.y + 1}" text-anchor="middle" dominant-baseline="central">${item.icon}</text></g>`;
    }).join('');
    g.querySelectorAll('.venn-item').forEach(el => {
        const id = el.dataset.itemId;
        el.addEventListener('pointerdown', (e) => startPointerDrag(e, el, id));
    });
}

/* ---------------------------------------------------------
   Interacao: clicar (selecionar + clicar no diagrama) ou arrastar
--------------------------------------------------------- */
function handleDiagramClick(e) {
    if (!selectedItemId) return;
    const svg = document.getElementById('venn-svg');
    const pt = clientToSvgPoint(svg, e.clientX, e.clientY);
    const item = items.find(i => i.id === selectedItemId);
    if (!item) return;
    const slotIdx = nearestFreeSlot(pt, item.id);
    if (slotIdx === null) return; // fora das vagas: nada acontece
    placeItemInSlot(item, slotIdx);
    item.feedback = null;
    selectedItemId = null;
    renderAll();
}

function verifyDiagram() {
    if (answerLocked) return;
    let allCorrect = true;

    items.forEach(item => {
        let itemCorrect;
        if (item.location !== 'placed') {
            itemCorrect = false;
        } else {
            const region = computeRegion({ x: item.x, y: item.y }, currentCircles);
            const expected = item.tags.slice(0, currentCircles.length);
            itemCorrect = region.every((v, i) => v === expected[i]);
        }
        item.feedback = itemCorrect ? 'correct' : 'wrong';
        if (!itemCorrect) allCorrect = false;
    });

    renderAll();

    if (allCorrect) {
        HY.playWin();
        HY.score.correct();
        scheduleAdvance();
    } else {
        HY.playLose();
        HY.score.wrong();
        const wrap = document.getElementById('diagram-wrap');
        wrap.classList.remove('shake-anim');
        void wrap.offsetWidth;
        wrap.classList.add('shake-anim');
        setTimeout(() => wrap.classList.remove('shake-anim'), 400);
    }
}

/* ---------------------------------------------------------
   Arrastar via Pointer Events
--------------------------------------------------------- */
const DRAG_MOVE_THRESHOLD = 6;
let pointerDrag = null;

function startPointerDrag(e, sourceEl, itemId) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { sourceEl.setPointerCapture(e.pointerId); } catch (err) { /* ignora se nao suportado */ }

    pointerDrag = {
        pointerId: e.pointerId,
        itemId,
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
    if (pointerDrag.moved) {
        moveGhost(e.clientX, e.clientY);
        highlightSlot(nearestFreeSlot(clientToSvgPoint(document.getElementById('venn-svg'), e.clientX, e.clientY), pointerDrag.itemId));
    }
}

// Destaca a vaga onde o card vai encaixar se for solto agora.
function highlightSlot(slotIdx) {
    document.querySelectorAll('.venn-slot.slot-hover').forEach(el => el.classList.remove('slot-hover'));
    if (slotIdx === null || slotIdx === undefined) return;
    const el = document.querySelector(`.venn-slot[data-slot="${slotIdx}"]`);
    if (el) el.classList.add('slot-hover');
}

function onPointerDragEnd(e) {
    if (!pointerDrag || e.pointerId !== pointerDrag.pointerId) return;
    const drag = pointerDrag;
    cleanupPointerDrag();

    const item = items.find(i => i.id === drag.itemId);
    if (!item) return;

    if (drag.moved) {
        const svg = document.getElementById('venn-svg');
        const pt = clientToSvgPoint(svg, e.clientX, e.clientY);
        const slotIdx = nearestFreeSlot(pt, item.id);
        if (slotIdx !== null) placeItemInSlot(item, slotIdx);
        else returnItemToTray(item); // só encaixa nas vagas
        item.feedback = null;
        selectedItemId = null;
        renderAll();
    } else if (item.location === 'placed') {
        returnItemToTray(item);
        item.feedback = null;
        selectedItemId = null;
        renderAll();
    } else {
        selectedItemId = selectedItemId === drag.itemId ? null : drag.itemId;
        renderAll();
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
    highlightSlot(null);
    pointerDrag = null;
}

function createGhost(drag) {
    const item = items.find(i => i.id === drag.itemId);
    const ghost = document.createElement('div');
    ghost.className = 'tray-item drag-ghost';
    ghost.textContent = item.icon;
    document.body.appendChild(ghost);
    drag.ghostEl = ghost;
    moveGhost(drag.startX, drag.startY);
}

function moveGhost(x, y) {
    if (!pointerDrag || !pointerDrag.ghostEl) return;
    pointerDrag.ghostEl.style.left = x + 'px';
    pointerDrag.ghostEl.style.top = y + 'px';
}

/* ---------------------------------------------------------
   Fluxo geral
--------------------------------------------------------- */
function nextChallenge() {
    challengeIdx++;
    // fade-out/fade-in entre desafios (utils/elapsed.js)
    HY.transition.next(loadChallenge);
}

function finishTrack() {
    const earned = HY.stars.trackComplete(currentTrack);
    HY.elapsed.stopTrail();

    if (window.HY && HY.result) {
        // Tela de resultado padrão (utils/result.js). Modal antigo mantido como fallback.
        const isFinalTrack = currentTrack + 1 >= 12;
        HY.result.show(Object.assign(
            { onContinue: handleModalContinue },
            isFinalTrack ? { title: 'Jogo concluído!' } : {}
        ));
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
