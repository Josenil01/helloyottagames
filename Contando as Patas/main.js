HY.stars.init('contando-as-patas');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;

// Ilustrações PNG da nova identidade (assets/image/Assets/) em que todas as patas aparecem na figura.
// Formiga, joaninha, abelha e libélula mostram só parte das patas e confundiriam a contagem;
// por isso 6 patas usa só o mosquito. O máximo continua 6.
const LEG_ANIMALS = {
    2: [
        { name: 'galinha', file: 'HY-Galinha.png' },
        { name: 'pato', file: 'HY-Pato.png' },
        { name: 'pinguim', file: 'HY-Pinguim.png' }
    ],
    4: [
        { name: 'cavalo', file: 'HY-Cavalo.png' },
        { name: 'zebra', file: 'HY-Afrika-Zebra.png' },
        { name: 'ovelha', file: 'HY-Ovelha.png' }
    ],
    6: [
        // { name: 'formiga', file: 'HY-Formiga.png' } — a arte nova mostra só parte das patas
        { name: 'mosquito', file: 'HY-Mosquito.png' }
    ]
};

const LEG_OPTIONS_BY_BLOCK = [
    [2, 4],
    [2, 4, 6],
    [2, 4, 6],
    [2, 4, 6]
];
const GROUP_RANGE_BY_BLOCK = [
    { min: 2, max: 4 },
    { min: 2, max: 6 },
    { min: 2, max: 8 },
    { min: 2, max: 10 }
];
// Do bloco 3 em diante, o animal da pergunta 1 pode ser diferente do animal
// do grupo — antes disso, e sempre o mesmo animal nas duas perguntas.
const SAME_ANIMAL_BY_BLOCK = [true, true, true, false];

/* ---------------------------------------------------------
   Calibragem por trilha (nova regra: no maximo 2 cartoes, sempre do MESMO animal;
   a pergunta e sempre sobre patas).
   modes: 'single' = so o animal ("quantas patas tem esse animal?"),
          'group'  = so o grupo ("quantas patas tem o grupo todo?"),
          'both'   = animal + grupo do mesmo animal.
   1o ano (trilhas 1-4): 2 e 4 patas, grupos pequenos; comeca com 1 cartao e chega ao par.
   2o ano (5-8): par animal+grupo; grupos ate 6 e depois 8; 6 patas (mosquito) entra na trilha 7.
   3o ano (9-12): sempre o par; grupos ate 8 e depois 10; 2, 4 e 6 patas.
--------------------------------------------------------- */
const TRACK_RULES = [
    { legs: [2, 4], min: 2, max: 3, modes: ['single', 'group'] },                 // 1
    { legs: [2, 4], min: 2, max: 3, modes: ['single', 'group', 'both'] },         // 2
    { legs: [2, 4], min: 2, max: 4, modes: ['group', 'both', 'both'] },           // 3
    { legs: [2, 4], min: 2, max: 5, modes: ['both'] },                            // 4
    { legs: [2, 4], min: 2, max: 6, modes: ['both'] },                            // 5
    { legs: [2, 4], min: 3, max: 6, modes: ['both'] },                            // 6
    { legs: [2, 4, 6], min: 2, max: 6, modes: ['both'] },                         // 7
    { legs: [2, 4, 6], min: 3, max: 8, modes: ['both'] },                         // 8
    { legs: [2, 4, 6], min: 3, max: 8, modes: ['both'] },                         // 9
    { legs: [2, 4, 6], min: 4, max: 9, modes: ['both'] },                         // 10
    { legs: [2, 4, 6], min: 4, max: 10, modes: ['both'] },                        // 11
    { legs: [2, 4, 6], min: 5, max: 10, modes: ['both'] }                         // 12
];

let currentTrack = 0;
let challengeIdx = 0;
let currentChallenge = null;

function init() {
    HY.stars.init('contando-as-patas');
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
        emoji: () => '🐾',
        accentColor: '#2e7d32'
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

function pickLegCount(options) {
    return options[Math.floor(Math.random() * options.length)];
}

function pickAnimal(legCount) {
    const pool = LEG_ANIMALS[legCount];
    return pool[Math.floor(Math.random() * pool.length)];
}

/* ---------------------------------------------------------
   Geracao do desafio
--------------------------------------------------------- */
// Gerador antigo (3 cartoes, animais diferentes) — desativado pela regra de 2026-12-14, mantido como referencia.
function generateChallengeAntigo() {
    const block = blockForTrack(currentTrack);
    const legOptions = LEG_OPTIONS_BY_BLOCK[block];
    const groupRange = GROUP_RANGE_BY_BLOCK[block];
    const sameAnimal = SAME_ANIMAL_BY_BLOCK[block];

    const singleLegCount = pickLegCount(legOptions);
    const singleAnimal = pickAnimal(singleLegCount);

    let groupLegCount, groupAnimal;
    if (sameAnimal) {
        groupLegCount = singleLegCount;
        groupAnimal = singleAnimal;
    } else {
        groupLegCount = pickLegCount(legOptions);
        groupAnimal = pickAnimal(groupLegCount);
    }

    const randomSize = () => groupRange.min + Math.floor(Math.random() * (groupRange.max - groupRange.min + 1));
    const groupSize = randomSize();

    // Cartão 2 ("quantos animais?") é um desafio independente: outro animal e outra quantidade,
    // para não repetir a figura nem a resposta do cartão 3.
    const allAnimals = legOptions.reduce((list, legs) => list.concat(LEG_ANIMALS[legs]), []);
    const others = allAnimals.filter(a => a !== singleAnimal && a !== groupAnimal);
    const countPool = others.length ? others : allAnimals.filter(a => a !== groupAnimal);
    const countAnimal = countPool[Math.floor(Math.random() * countPool.length)];
    let countSize = randomSize();
    for (let tries = 0; countSize === groupSize && tries < 20; tries++) countSize = randomSize();
    if (countSize === groupSize) countSize = groupSize === groupRange.max ? groupSize - 1 : groupSize + 1;

    return {
        singleAnimal,
        singleLegCount,
        countAnimal,
        countSize,
        groupAnimal,
        groupLegCount,
        groupSize,
        groupTotal: groupLegCount * groupSize
    };
}

function generateChallenge() {
    const rule = TRACK_RULES[Math.min(currentTrack, TRACK_RULES.length - 1)];
    const legCount = pickLegCount(rule.legs);
    const animal = pickAnimal(legCount);
    const mode = rule.modes[Math.floor(Math.random() * rule.modes.length)];
    const groupSize = rule.min + Math.floor(Math.random() * (rule.max - rule.min + 1));
    return {
        mode,
        showSingle: mode !== 'group',
        showGroup: mode !== 'single',
        animal,
        legCount,
        groupSize,
        groupTotal: legCount * groupSize
    };
}

// Figura de um animal: a arte é pintada por utils/visual-assets.js (data-hy-file).
function animalFigure(el, animal) {
    el.dataset.hyFile = animal.file;
    el.setAttribute('aria-label', animal.name);
}

function renderGroup(el, animal, size) {
    el.setAttribute('aria-label', size + ' × ' + animal.name);
    el.innerHTML = Array(size).fill(`<div class="animal" data-hy-file="${animal.file}" aria-hidden="true"></div>`).join('');
    fitGroup(el, size);
}

// Maior tamanho de animal que faz o grupo inteiro caber na figura.
function fitGroup(el, size) {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    let best = 24;
    for (let cols = 1; cols <= size; cols++) {
        const rows = Math.ceil(size / cols);
        const s = Math.min((w - (cols - 1) * 2) / cols, (h - (rows - 1) * 2) / rows);
        if (s > best) best = s;
    }
    // -2px de folga: com a soma exata, o arredondamento de subpixel quebra a linha.
    el.style.setProperty('--pg', Math.floor(Math.min(best, 150) - 2) + 'px');
}

function refitGroups() {
    if (!currentChallenge) return;
    fitGroup(document.getElementById('group-animals'), currentChallenge.groupSize);
}
window.addEventListener('resize', refitGroups);
// Recalcula quando a figura muda de tamanho (troca de tela, layout de celular, fontes carregando).
if (window.ResizeObserver) {
    const groupObserver = new ResizeObserver(refitGroups);
    ['group-animals'].forEach(id => groupObserver.observe(document.getElementById(id)));
}

// (antes havia 'count-input' — cartao "quantos animais?" removido)
const ANSWER_INPUTS = ['single-input', 'group-input'];
function visibleInputs() {
    return ANSWER_INPUTS.filter(id => !document.getElementById(id).closest('.panel').hidden);
}

function loadChallenge() {
    answerLocked = false; // destrava dentro do fn de HY.transition.next
    currentChallenge = generateChallenge();

    const c = currentChallenge;
    document.getElementById('single-input').closest('.panel').hidden = !c.showSingle;
    document.getElementById('group-input').closest('.panel').hidden = !c.showGroup;
    document.querySelector('.panels-row').dataset.cards = String((c.showSingle ? 1 : 0) + (c.showGroup ? 1 : 0));
    animalFigure(document.getElementById('single-animal'), c.animal);
    renderGroup(document.getElementById('group-animals'), c.animal, c.groupSize);
    requestAnimationFrame(refitGroups);

    ANSWER_INPUTS.forEach(id => {
        const input = document.getElementById(id);
        input.value = '';
        input.classList.remove('state-correct', 'state-wrong');
    });

    HY.score.startChallenge();
}

// Enter em uma resposta passa para a próxima; na última, verifica.
ANSWER_INPUTS.forEach((id, i) => {
    document.getElementById(id).addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const vis = visibleInputs();
        const pos = vis.indexOf(id);
        if (pos >= 0 && pos < vis.length - 1) document.getElementById(vis[pos + 1]).focus();
        else verifyChallenge();
    });
});

function verifyChallenge() {
    if (answerLocked) return;
    const c = currentChallenge;
    const singleInput = document.getElementById('single-input');
    const groupInput = document.getElementById('group-input');
    const singleGuess = parseInt(singleInput.value, 10);
    const groupGuess = parseInt(groupInput.value, 10);

    // cartao oculto conta como certo (nao faz parte do desafio)
    const singleCorrect = !c.showSingle || (!isNaN(singleGuess) && singleGuess === c.legCount);
    const groupCorrect = !c.showGroup || (!isNaN(groupGuess) && groupGuess === c.groupTotal);

    if (c.showSingle) {
        singleInput.classList.toggle('state-correct', singleCorrect);
        singleInput.classList.toggle('state-wrong', !singleCorrect);
    }
    if (c.showGroup) {
        groupInput.classList.toggle('state-correct', groupCorrect);
        groupInput.classList.toggle('state-wrong', !groupCorrect);
    }

    if (singleCorrect && groupCorrect) {
        HY.playWin();
        HY.score.correct();
        scheduleAdvance();
    } else {
        HY.playLose();
        HY.score.wrong();
        const wrap = document.querySelector('.panels-wrap');
        wrap.classList.remove('shake-anim');
        void wrap.offsetWidth;
        wrap.classList.add('shake-anim');
        setTimeout(() => wrap.classList.remove('shake-anim'), 400);
    }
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
