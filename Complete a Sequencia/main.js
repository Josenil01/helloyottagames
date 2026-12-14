HY.stars.init('complete-a-sequencia');

const TRACK_COUNT = 12;
const CHALLENGES_PER_TRACK = 5;
const SEQUENCE_LENGTH = 10;

// Quantos passos DISTINTOS podem se repetir em ciclo ao longo da sequencia
// (1 = PA simples de passo constante; 2 ou 3 = alterna entre esses valores,
// ex: ciclo de 2 -> +3,+1,+3,+1... | ciclo de 3 -> +2,+1,+3,+2,+1,+3...).
const STEP_COUNT_BY_BLOCK = [1, 1, 2, 3];
const STEP_MAGNITUDE_RANGE_BY_BLOCK = [
    { min: 1, max: 2 },
    { min: 1, max: 5 },
    { min: 1, max: 6 },
    { min: 1, max: 9 }
];
const ALLOW_DESCENDING_BY_BLOCK = [false, false, true, true];
const BLANK_COUNT_BY_BLOCK = [2, 3, 3, 4];

// 1º ano (trilhas 1–4): sequências curtas, sempre de 1 em 1 (definição pedagógica de 14/12/2026).
//   Trilha 1: 3 números, 1 lacuna sempre no fim, crescente.
//   Trilha 2: 3 números, 1 lacuna em qualquer posição, crescente.
//   Trilha 3: 4 números, 1 ou 2 lacunas em qualquer posição, crescente.
//   Trilha 4: 4 números, 1 ou 2 lacunas em qualquer posição, crescente ou decrescente.
// Números de 1 a 20. As trilhas 5–12 continuam com a progressão por blocos acima.
const FIRST_YEAR_TRACKS = [
    { length: 3, minBlanks: 1, maxBlanks: 1, blankAtEnd: true,  descending: false },
    { length: 3, minBlanks: 1, maxBlanks: 1, blankAtEnd: false, descending: false },
    { length: 4, minBlanks: 1, maxBlanks: 2, blankAtEnd: false, descending: false },
    { length: 4, minBlanks: 1, maxBlanks: 2, blankAtEnd: false, descending: true }
];
const FIRST_YEAR_MAX = 20;
const FIRST_YEAR_INSTRUCTIONS = [
    'Conte de 1 em 1 e escreva o número que vem depois!',
    'Conte de 1 em 1 e escreva o número que falta!',
    'Conte de 1 em 1 e escreva os números que faltam!',
    'A sequência sobe ou desce de 1 em 1. Escreva os números que faltam!'
];
const DEFAULT_INSTRUCTION = 'Descubra o padrão e complete os números que faltam!';
let lastChallengeKey = '';

function firstYearConfig() {
    return currentTrack < FIRST_YEAR_TRACKS.length ? FIRST_YEAR_TRACKS[currentTrack] : null;
}

// Sequência de 1 em 1 do 1º ano; na trilha 4 metade dos desafios desce.
function generateFirstYearSequence(cfg) {
    const descending = cfg.descending && Math.random() < 0.5;
    const span = cfg.length - 1;
    const first = descending
        ? 1 + span + Math.floor(Math.random() * (FIRST_YEAR_MAX - span))   // último termo >= 1
        : 1 + Math.floor(Math.random() * (FIRST_YEAR_MAX - span));        // último termo <= 20
    return Array.from({ length: cfg.length }, (_, i) => descending ? first - i : first + i);
}

function pickFirstYearBlanks(cfg) {
    if (cfg.blankAtEnd) return [cfg.length - 1];
    const count = cfg.minBlanks + Math.floor(Math.random() * (cfg.maxBlanks - cfg.minBlanks + 1));
    return pickBlankPositions(count, cfg.length);
}

let currentTrack = 0;
let challengeIdx = 0;
let sequenceTerms = [];
let blankPositions = [];

function init() {
    HY.stars.init('complete-a-sequencia');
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
        emoji: () => '🔢',
        accentColor: '#0a40b5'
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
   Geracao da sequencia (PA simples ou com passos em ciclo)
--------------------------------------------------------- */
function generateSequence() {
    const block = blockForTrack(currentTrack);
    const maxCycleLen = STEP_COUNT_BY_BLOCK[block];
    const magRange = STEP_MAGNITUDE_RANGE_BY_BLOCK[block];
    const canDescend = ALLOW_DESCENDING_BY_BLOCK[block];

    const cycleLen = 1 + Math.floor(Math.random() * maxCycleLen);
    const isDescending = canDescend && Math.random() < 0.5;

    const stepMagnitudes = [];
    for (let i = 0; i < cycleLen; i++) {
        stepMagnitudes.push(magRange.min + Math.floor(Math.random() * (magRange.max - magRange.min + 1)));
    }
    const steps = stepMagnitudes.map(m => isDescending ? -m : m);

    let startValue;
    if (isDescending) {
        // garante que nenhum termo fique negativo: acha a maior "queda"
        // acumulada e comeca alto o suficiente pra nunca passar de zero.
        let cumulative = 0, minCumulative = 0;
        for (let i = 0; i < SEQUENCE_LENGTH - 1; i++) {
            cumulative += steps[i % cycleLen];
            if (cumulative < minCumulative) minCumulative = cumulative;
        }
        startValue = Math.abs(minCumulative) + 1 + Math.floor(Math.random() * 10);
    } else {
        startValue = 1 + Math.floor(Math.random() * 15);
    }

    const terms = [startValue];
    for (let i = 0; i < SEQUENCE_LENGTH - 1; i++) {
        terms.push(terms[terms.length - 1] + steps[i % cycleLen]);
    }
    return terms;
}

function hasAdjacentPositions(sortedPositions) {
    for (let i = 1; i < sortedPositions.length; i++) {
        if (sortedPositions[i] - sortedPositions[i - 1] === 1) return true;
    }
    return false;
}

// Nunca deixa duas lacunas vizinhas, pra sempre sobrar um numero visivel do
// lado de qualquer lacuna como ponto de apoio pro calculo.
function pickBlankPositions(count, length = SEQUENCE_LENGTH) {
    let positions;
    let guard = 0;
    do {
        guard++;
        positions = HY.shuffle(Array.from({ length }, (_, i) => i))
            .slice(0, count)
            .sort((a, b) => a - b);
    } while (hasAdjacentPositions(positions) && guard < 300);
    return positions;
}

/* ---------------------------------------------------------
   Desafio
--------------------------------------------------------- */
function loadChallenge() {
    answerLocked = false; // destrava dentro do fn de HY.transition.next
    const cfg = firstYearConfig();
    let key, guard = 0;
    do {
        if (cfg) {
            sequenceTerms = generateFirstYearSequence(cfg);
            blankPositions = pickFirstYearBlanks(cfg);
        } else {
            const block = blockForTrack(currentTrack);
            sequenceTerms = generateSequence();
            blankPositions = pickBlankPositions(BLANK_COUNT_BY_BLOCK[block]);
        }
        key = sequenceTerms.join(',') + '|' + blankPositions.join(',');
    } while (key === lastChallengeKey && ++guard < 20); // nunca repete o desafio anterior
    lastChallengeKey = key;

    document.getElementById('instruction').textContent = cfg ? FIRST_YEAR_INSTRUCTIONS[currentTrack] : DEFAULT_INSTRUCTION;
    renderSequence();
    HY.score.startChallenge();
}

function renderSequence() {
    const row = document.getElementById('sequence-row');
    row.classList.toggle('seq-short', sequenceTerms.length <= 4);
    row.innerHTML = sequenceTerms.map((term, i) => {
        if (blankPositions.includes(i)) {
            return `<input type="text" inputmode="numeric" class="seq-input" data-index="${i}" placeholder="?">`;
        }
        return `<div class="seq-cell">${term}</div>`;
    }).join('');
}

function verifySequence() {
    if (answerLocked) return;
    let allCorrect = true;

    blankPositions.forEach(pos => {
        const input = document.querySelector(`.seq-input[data-index="${pos}"]`);
        const guess = parseInt(input.value, 10);
        const isCorrect = !isNaN(guess) && guess === sequenceTerms[pos];
        input.classList.toggle('state-correct', isCorrect);
        input.classList.toggle('state-wrong', !isCorrect);
        if (!isCorrect) allCorrect = false;
    });

    if (allCorrect) {
        HY.playWin();
        HY.score.correct();
        scheduleAdvance();
    } else {
        HY.playLose();
        HY.score.wrong();
        const wrap = document.querySelector('.sequence-wrap');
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
