HY.stars.init('monster-typer-1');

// Banco de palavras por letra inicial. Cada desafio da trilha usa UMA letra diferente;
// a palavra/emoji de cada letra e sorteada deste banco ao iniciar a trilha.
const LETTER_WORDS = {
  A: [{ word: 'ABELHA', emoji: '🐝' }, { word: 'ANEL', emoji: '💍' }, { word: 'AVIÃO', emoji: '✈️' }, { word: 'ABACAXI', emoji: '🍍' }, { word: 'ARANHA', emoji: '🕷️' }],
  B: [{ word: 'BOLA', emoji: '⚽' }, { word: 'BALA', emoji: '🍬' }, { word: 'BONECA', emoji: '🪆' }, { word: 'BALEIA', emoji: '🐋' }, { word: 'BOTA', emoji: '👢' }],
  C: [{ word: 'CASA', emoji: '🏠' }, { word: 'CARRO', emoji: '🚗' }, { word: 'COELHO', emoji: '🐰' }, { word: 'COBRA', emoji: '🐍' }, { word: 'CAMA', emoji: '🛏️' }],
  D: [{ word: 'DADO', emoji: '🎲' }, { word: 'DENTE', emoji: '🦷' }, { word: 'DOCE', emoji: '🍰' }, { word: 'DINOSSAURO', emoji: '🦕' }, { word: 'DEDO', emoji: '🤚' }],
  E: [{ word: 'ELEFANTE', emoji: '🐘' }, { word: 'ESTRELA', emoji: '⭐' }, { word: 'ESCOVA', emoji: '🪥' }, { word: 'ESPELHO', emoji: '🪞' }, { word: 'ESQUILO', emoji: '🐿️' }],
  F: [{ word: 'FOCA', emoji: '🦭' }, { word: 'FOGO', emoji: '🔥' }, { word: 'FACA', emoji: '🔪' }, { word: 'FLOR', emoji: '🌸' }, { word: 'FORMIGA', emoji: '🐜' }],
  G: [{ word: 'GATO', emoji: '🐱' }, { word: 'GALINHA', emoji: '🐔' }, { word: 'GELO', emoji: '🧊' }, { word: 'GIRAFA', emoji: '🦒' }, { word: 'GAIOLA', emoji: '🐦' }],
  H: [{ word: 'HIPOPÓTAMO', emoji: '🦛' }, { word: 'HARPA', emoji: '🎵' }, { word: 'HÉLICE', emoji: '🌀' }, { word: 'HELICÓPTERO', emoji: '🚁' }, { word: 'HOMEM', emoji: '👨' }],
  I: [{ word: 'IGREJA', emoji: '⛪' }, { word: 'ILHA', emoji: '🏝️' }, { word: 'IOIÔ', emoji: '🪀' }, { word: 'ÍMÃ', emoji: '🧲' }, { word: 'INVERNO', emoji: '❄️' }],
  J: [{ word: 'JACARÉ', emoji: '🐊' }, { word: 'JANELA', emoji: '🪟' }, { word: 'JOGO', emoji: '🎮' }, { word: 'JARRO', emoji: '🏺' }, { word: 'JACA', emoji: '🍈' }],
  L: [{ word: 'LEÃO', emoji: '🦁' }, { word: 'LIVRO', emoji: '📚' }, { word: 'LUA', emoji: '🌙' }, { word: 'LÁPIS', emoji: '✏️' }, { word: 'LARANJA', emoji: '🍊' }],
  M: [{ word: 'MACACO', emoji: '🐒' }, { word: 'MALA', emoji: '💼' }, { word: 'MÃO', emoji: '🤚' }, { word: 'MILHO', emoji: '🌽' }, { word: 'MORANGO', emoji: '🍓' }],
  N: [{ word: 'NUVEM', emoji: '☁️' }, { word: 'NAVIO', emoji: '🚢' }, { word: 'NARIZ', emoji: '👃' }],
  O: [{ word: 'OVO', emoji: '🥚' }, { word: 'ÓCULOS', emoji: '👓' }, { word: 'ONÇA', emoji: '🐆' }, { word: 'OLHO', emoji: '👁️' }, { word: 'ONDA', emoji: '🌊' }],
  P: [{ word: 'PATO', emoji: '🦆' }, { word: 'PIPA', emoji: '🪁' }, { word: 'PORCO', emoji: '🐷' }, { word: 'PÃO', emoji: '🍞' }, { word: 'PEIXE', emoji: '🐟' }],
  Q: [{ word: 'QUEIJO', emoji: '🧀' }, { word: 'QUADRO', emoji: '🖼️' }],
  R: [{ word: 'RATO', emoji: '🐭' }, { word: 'ROSA', emoji: '🌹' }, { word: 'RÁDIO', emoji: '📻' }, { word: 'RELÓGIO', emoji: '⏰' }],
  S: [{ word: 'SOL', emoji: '☀️' }, { word: 'SAPO', emoji: '🐸' }, { word: 'SAPATO', emoji: '👟' }, { word: 'SORVETE', emoji: '🍦' }, { word: 'SINO', emoji: '🔔' }],
  T: [{ word: 'TOMATE', emoji: '🍅' }, { word: 'TARTARUGA', emoji: '🐢' }, { word: 'TELEFONE', emoji: '📞' }, { word: 'TREM', emoji: '🚆' }, { word: 'TUCANO', emoji: '🦜' }],
  U: [{ word: 'UVA', emoji: '🍇' }, { word: 'URSO', emoji: '🐻' }, { word: 'UNHA', emoji: '💅' }, { word: 'UNICÓRNIO', emoji: '🦄' }],
  V: [{ word: 'VACA', emoji: '🐄' }, { word: 'VASSOURA', emoji: '🧹' }, { word: 'VIOLÃO', emoji: '🎸' }, { word: 'VELA', emoji: '🕯️' }, { word: 'VENTO', emoji: '💨' }],
  X: [{ word: 'XÍCARA', emoji: '☕' }, { word: 'XADREZ', emoji: '♟️' }],
  Z: [{ word: 'ZEBRA', emoji: '🦓' }, { word: 'ZERO', emoji: '0️⃣' }],
};

// Cada trilha tem 5 letras DIFERENTES (uma por desafio); nenhuma letra se repete dentro da trilha.
// 1o ano (1-4): vogais, depois letras de som mais regular. 2o ano (5-8): alfabeto em blocos.
// 3o ano (9-12): letras menos frequentes, de som variavel (C, G, R, S, X) e pares confundiveis (B/D/P/Q).
const TRACK_LETTERS = [
  ['A', 'E', 'I', 'O', 'U'],  // Trilha 1 — vogais
  ['B', 'C', 'D', 'F', 'G'],  // Trilha 2
  ['L', 'M', 'N', 'P', 'R'],  // Trilha 3
  ['S', 'T', 'V', 'X', 'Z'],  // Trilha 4
  ['A', 'B', 'C', 'D', 'E'],  // Trilha 5
  ['F', 'G', 'H', 'I', 'J'],  // Trilha 6
  ['L', 'M', 'N', 'O', 'P'],  // Trilha 7
  ['Q', 'R', 'S', 'T', 'U'],  // Trilha 8
  ['H', 'J', 'Q', 'X', 'Z'],  // Trilha 9
  ['C', 'G', 'R', 'S', 'V'],  // Trilha 10
  ['B', 'D', 'P', 'F', 'T'],  // Trilha 11
  ['E', 'L', 'M', 'N', 'U'],  // Trilha 12
];

const TRACKS = TRACK_LETTERS.map((letters, i) => ({
  name: 'Trilha ' + (i + 1),
  letters,
  // emoji do cartao da trilha: palavra-modelo da primeira letra
  emoji: LETTER_WORDS[letters[0]][0].emoji,
}));

// Gera os 5 desafios da trilha: uma palavra por letra (sorteada), ordem embaralhada.
function buildTrackPhases(index) {
  const phases = TRACKS[index].letters.map(letter => {
    const opts = LETTER_WORDS[letter];
    const pick = opts[Math.floor(Math.random() * opts.length)];
    return { letter, word: pick.word, emoji: pick.emoji };
  });
  for (let i = phases.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [phases[i], phases[j]] = [phases[j], phases[i]];
  }
  return phases;
}

let unlockedTracks = parseInt(localStorage.getItem('mt1_unlockedTracks') || '1');
let activeTrackIdx = 0;
let activePhaseIdx = 0;
let canType = false;
// Modo fixo 'fundamental' (maiusculas e minusculas, "A a"): as 12 trilhas sao do Ensino Fundamental.
// O modo 'infantil' e a tela #screen-mode foram desativados (mantidos no codigo, sem acesso).
let gameMode = 'fundamental';
let currentPhases = [];

let timeLeft = 100;
let timerInterval = null;
let timeoutRestartId = null; // setTimeout que reinicia o cronômetro após o tempo esgotar
let nextPhaseTimeoutId = null; // setTimeout que avança para o próximo desafio após acerto
const PHASE_TIME = 10000;

function showScreen(screenId) {
    const hud = document.getElementById('hy-hud');
    if (hud) hud.style.display = screenId === 'screen-game' ? 'flex' : 'none';
    if (window.HY && HY.result) HY.result.hide();
    stopTimer();
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
    document.getElementById(screenId).classList.add('active-screen');
    document.getElementById('win-modal').classList.add('hidden');
    if (screenId === 'screen-levels') renderTracksGrid();
}

// Desativado no fluxo: a tela "QUEM VAI JOGAR?" nao e mais exibida (a capa vai direto as trilhas).
function setMode(mode) {
    gameMode = mode;
    showScreen('screen-levels');
}

function goToTracks() {
    gameMode = 'fundamental';
    showScreen('screen-levels');
}

function renderTracksGrid() {
    HY.stars.renderGrid('levels-grid', {
        onPlay: startTrack,
        emoji: (i) => TRACKS[i].emoji,
        label: (i) => TRACKS[i].name,
        accentColor: '#14b8a6'
    });
}

function startTrack(index) {
    activeTrackIdx = index;
    activePhaseIdx = 0;
    HY.score.reset();
    currentPhases = buildTrackPhases(index);
    showScreen('screen-game');
    initPhase();
}

function initPhase() {
    const data = currentPhases[activePhaseIdx];
    const bigLetter = document.getElementById('big-letter-display');
    const wordName = document.getElementById('word-name');

    canType = true;
    document.getElementById('display-emoji').innerText = data.emoji;

    const letter = data.letter;
    if (gameMode === 'infantil') {
        bigLetter.innerText = letter.toUpperCase();
        bigLetter.classList.add('font-game');
        wordName.innerText = data.word.toUpperCase();
        wordName.classList.remove('tracking-normal');
        wordName.classList.add('tracking-widest');
    } else {
        bigLetter.innerText = letter.toUpperCase() + ' ' + letter.toLowerCase();
        bigLetter.classList.remove('font-game');
        const wordLower = data.word.charAt(0).toUpperCase() + data.word.slice(1).toLowerCase();
        wordName.innerText = wordLower;
        wordName.classList.remove('tracking-widest');
        wordName.classList.add('tracking-normal');
    }

    bigLetter.className = 'letter-big text-teal-500 drop-shadow-lg';
    if (gameMode === 'infantil') bigLetter.classList.add('font-game');
    bigLetter.style.color = '';
    resetTimer();
    HY.score.startChallenge();
}

function resetTimer() {
    stopTimer();
    timeLeft = 100;
    updateTimerUI();

    const step = 100;
    const decrement = (step / PHASE_TIME) * 100;

    timerInterval = setInterval(() => {
        timeLeft -= decrement;
        if (timeLeft <= 0) {
            timeLeft = 0;
            handleTimeOut();
        }
        updateTimerUI();
    }, step);
}

function stopTimer() {
    if (timerInterval) clearInterval(timerInterval);
}

function updateTimerUI() {
    const bar = document.getElementById('timer-bar');
    bar.style.width = `${timeLeft}%`;

    if (timeLeft > 50) bar.style.backgroundColor = '#14b8a6';
    else if (timeLeft > 20) bar.style.backgroundColor = '#facc15';
    else bar.style.backgroundColor = '#ef4444';
}

function handleTimeOut() {
    stopTimer();
    const bigLetter = document.getElementById('big-letter-display');
    HY.shake(bigLetter);

    timeoutRestartId = setTimeout(() => {
        timeoutRestartId = null;
        if (document.getElementById('screen-game').classList.contains('active-screen')) {
            resetTimer();
        }
    }, 500);
}

function quitGame() {
    stopTimer();
    if (timeoutRestartId) {
        clearTimeout(timeoutRestartId);
        timeoutRestartId = null;
    }
    if (nextPhaseTimeoutId) {
        clearTimeout(nextPhaseTimeoutId);
        nextPhaseTimeoutId = null;
    }
    showScreen('screen-levels');
}

window.addEventListener('keydown', (e) => {
    if (!document.getElementById('screen-game').classList.contains('active-screen') || !canType) return;
    const typedKey = e.key.toUpperCase();
    const targetKey = currentPhases[activePhaseIdx].letter.toUpperCase();
    const bigLetter = document.getElementById('big-letter-display');
    if (typedKey === targetKey) {
        canType = false;
        stopTimer();
        HY.playWin();
        HY.score.correct();
        bigLetter.classList.remove('shake-anim');
        bigLetter.classList.add('correct-anim');
        bigLetter.style.color = '#22c55e';
        nextPhaseTimeoutId = setTimeout(() => {
            nextPhaseTimeoutId = null;
            nextPhase();
        }, 1100);
    } else {
        if (e.key.length === 1 && /[a-zA-Záàâãéèêíïóôõúüç]/.test(e.key)) {
            HY.playLose();
            HY.score.wrong();
            HY.shake(bigLetter);
        }
    }
});

function nextPhase() {
    activePhaseIdx++;
    if (activePhaseIdx < 5) {
        HY.transition.next(initPhase); // fade-out/fade-in entre desafios
    } else {
        stopTimer();
        HY.stars.trackComplete(activeTrackIdx);
        unlockedTracks = HY.stars.getUnlocked();
        if (activeTrackIdx + 1 === unlockedTracks && unlockedTracks < TRACKS.length) {
            unlockedTracks++;
            localStorage.setItem('mt1_unlockedTracks', unlockedTracks);
        }
        const isFinal = activeTrackIdx + 1 === TRACKS.length;
        document.getElementById('modal-title').innerText = isFinal ? 'JOGO CONCLUÍDO!' : 'TRILHA CONCLUÍDA!';
        HY.elapsed.stopTrail();
        if (HY.result) {
            // Tela de resultado padrão (utils/result.js)
            HY.result.show({
                title: isFinal ? 'Jogo concluído!' : undefined,
                onContinue: () => showScreen('screen-levels')
            });
        } else {
            document.getElementById('win-modal').classList.remove('hidden');
        }
    }
}
