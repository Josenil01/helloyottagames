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
function generateChallenge() {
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
    fitGroup(document.getElementById('count-animals'), currentChallenge.countSize);
    fitGroup(document.getElementById('group-animals'), currentChallenge.groupSize);
}
window.addEventListener('resize', refitGroups);
// Recalcula quando a figura muda de tamanho (troca de tela, layout de celular, fontes carregando).
if (window.ResizeObserver) {
    const groupObserver = new ResizeObserver(refitGroups);
    ['count-animals', 'group-animals'].forEach(id => groupObserver.observe(document.getElementById(id)));
}

const ANSWER_INPUTS = ['single-input', 'count-input', 'group-input'];

function loadChallenge() {
    answerLocked = false; // destrava dentro do fn de HY.transition.next
    currentChallenge = generateChallenge();

    animalFigure(document.getElementById('single-animal'), currentChallenge.singleAnimal);
    renderGroup(document.getElementById('count-animals'), currentChallenge.countAnimal, currentChallenge.countSize);
    renderGroup(document.getElementById('group-animals'), currentChallenge.groupAnimal, currentChallenge.groupSize);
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
        if (i < ANSWER_INPUTS.length - 1) document.getElementById(ANSWER_INPUTS[i + 1]).focus();
        else verifyChallenge();
    });
});

function verifyChallenge() {
    if (answerLocked) return;
    const singleInput = document.getElementById('single-input');
    const countInput = document.getElementById('count-input');
    const groupInput = document.getElementById('group-input');
    const singleGuess = parseInt(singleInput.value, 10);
    const countGuess = parseInt(countInput.value, 10);
    const groupGuess = parseInt(groupInput.value, 10);

    const singleCorrect = !isNaN(singleGuess) && singleGuess === currentChallenge.singleLegCount;
    const countCorrect = !isNaN(countGuess) && countGuess === currentChallenge.countSize;
    const groupCorrect = !isNaN(groupGuess) && groupGuess === currentChallenge.groupTotal;

    singleInput.classList.toggle('state-correct', singleCorrect);
    singleInput.classList.toggle('state-wrong', !singleCorrect);
    countInput.classList.toggle('state-correct', countCorrect);
    countInput.classList.toggle('state-wrong', !countCorrect);
    groupInput.classList.toggle('state-correct', groupCorrect);
    groupInput.classList.toggle('state-wrong', !groupCorrect);

    if (singleCorrect && countCorrect && groupCorrect) {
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
