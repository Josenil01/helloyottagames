HY.stars.init('vowel');

// Legado: derivava LEVELS só dos itens com vogalFaltante de HYWords (39 itens, insuficiente para 60 posições).
// Mantido apenas como referência; não é mais usado.
const LEVELS_LEGACY = (function () {
  var banco = window.HYWords || [];
  return banco
    .filter(function (w) { return w.vogalFaltante !== null && w.vogalFaltante !== undefined; })
    .map(function (w) {
      return { prefix: w.vogalFaltante.prefix, vowel: w.vogalFaltante.vogal, suffix: w.vogalFaltante.suffix, emoji: w.emoji };
    });
})();

// 12 trilhas x 5 desafios. Cada entrada: [palavra do HYWords, índice da vogal que falta].
// Trilhas 1-4 (1º ano): palavras de 3-5 letras; lacuna no fim (T1), logo após a consoante inicial (T2),
//   no meio/início (T3) e palavras de 5 letras (T4).
// Trilhas 5-8 (2º ano): palavras de 5-7 letras, sílabas com encontros e lacunas no meio/fim.
// Trilhas 9-12 (3º ano): palavras de 6-11 letras, lacuna no meio de palavras longas.
const TRACK_WORDS = [
  [['GATO',3],['BOLA',3],['LUA',2],['VACA',3],['RATO',3]],
  [['PATO',1],['MESA',1],['SAPO',1],['FOCA',1],['DADO',1]],
  [['TELA',1],['LATA',1],['COPO',3],['RUA',1],['URSO',0]],
  [['FRUTA',2],['DENTE',1],['PEIXE',2],['BANCO',1],['COBRA',1]],
  [['ZEBRA',1],['NAVIO',3],['HORTA',1],['PENTE',4],['NOITE',4]],
  [['ESCOLA',0],['JANELA',1],['PANELA',3],['CANETA',5],['BONECA',1]],
  [['PIPOCA',1],['BANANA',3],['SALADA',1],['TOMATE',1],['ABELHA',0]],
  [['CADERNO',3],['LAGARTO',3],['FORMIGA',4],['ESTRELA',4],['PLANETA',4]],
  [['GIRAFA',1],['CAVALO',3],['MACACO',3],['SAPATO',1],['ABACAXI',4]],
  [['CACHORRO',1],['BISCOITO',4],['MOSQUITO',4],['TELEFONE',3],['MELANCIA',6]],
  [['ELEFANTE',2],['TARTARUGA',6],['BORBOLETA',4],['GELADEIRA',3],['CHOCOLATE',4]],
  [['BICICLETA',6],['PASSARINHO',4],['COMPUTADOR',4],['MARAVILHOSO',5],['PRIMAVERA',6]]
];

const LEVELS = (function () {
  var banco = window.HYWords || [];
  var out = [];
  TRACK_WORDS.forEach(function (trilha) {
    trilha.forEach(function (par) {
      var w = banco.find(function (x) { return x.palavra === par[0]; });
      var emoji = w && w.emoji ? w.emoji : '🎹';
      out.push({
        prefix: par[0].slice(0, par[1]),
        vowel: par[0].charAt(par[1]),
        suffix: par[0].slice(par[1] + 1),
        emoji: emoji
      });
    });
  });
  return out;
})();

// Timeouts pendentes (feedback de tecla e avanço de fase): cancelados ao sair do gameplay.
let pendingTimers = [];
function later(fn, ms) {
  const id = setTimeout(function () {
    pendingTimers = pendingTimers.filter(function (t) { return t !== id; });
    fn();
  }, ms);
  pendingTimers.push(id);
  return id;
}
function clearPendingTimers() {
  pendingTimers.forEach(clearTimeout);
  pendingTimers = [];
}

let unlockedTracks = 1;
let currentTrack = 0;
let challengeInTrack = 0;
let canType = false;
// A tela "Como vamos jogar?" (#screen-mode) foi desativada em 14/12/2026 (mantida no HTML, sem acesso):
// a capa vai direto para as trilhas no modo Escola (maiúsculas e minúsculas), como em Aprendendo a Digitar.
let gameMode = 'fundamental';

function showScreen(screenId) {
    if (screenId !== 'screen-game') { clearPendingTimers(); canType = false; }
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
    document.getElementById(screenId).classList.add('active-screen');
    const hud = document.getElementById('hy-hud');
    if (hud) hud.style.display = screenId === 'screen-game' ? 'flex' : 'none';
    document.getElementById('win-modal').classList.add('hidden');
    if (window.HY && HY.result) HY.result.hide();
    if (screenId === 'screen-levels') renderTracksGrid();
}

function setMode(mode) {
    gameMode = mode;
    showScreen('screen-levels');
}

function renderTracksGrid() {
    HY.stars.renderGrid('levels-grid', {
        onPlay: startTrack,
        emoji: (i) => LEVELS[i * 5] ? LEVELS[i * 5].emoji : '🎮',
        accentColor: '#3b82f6'
    });
}

function startTrack(trackIdx) {
    currentTrack = trackIdx;
    challengeInTrack = 0;
    // Trilhas 1-4 (1º ano, índices 0-3): modo 'infantil', palavra toda em maiúsculas (ex.: RAT_).
    // Trilhas 5-12 (2º e 3º ano): modo 'fundamental', só a inicial maiúscula (ex.: Rat_).
    gameMode = trackIdx < 4 ? 'infantil' : 'fundamental';
    // Antes: gameMode ficava sempre no padrão 'fundamental' em todas as trilhas.
    // gameMode = 'fundamental';
    HY.score.reset();
    showScreen('screen-game');
    initPhase();
}

function formatText(text) {
    if (!text) return '';
    return gameMode === 'infantil' ? text.toUpperCase() : text.toLowerCase();
}

function initPhase() {
    // Transição pendente de um desafio abandonado: não remonta fora do gameplay.
    if (!document.getElementById('screen-game').classList.contains('active-screen')) return;
    const data = LEVELS[currentTrack * 5 + challengeInTrack];
    const prefixEl = document.getElementById('word-prefix');
    const suffixEl = document.getElementById('word-suffix');
    const gapEl = document.getElementById('word-gap');

    canType = true;
    document.getElementById('display-emoji').innerText = data.emoji;

    let displayPrefix = data.prefix;
    let displaySuffix = data.suffix;

    if (gameMode === 'fundamental') {
        if (displayPrefix.length > 0) {
            displayPrefix = displayPrefix.charAt(0).toUpperCase() + displayPrefix.slice(1).toLowerCase();
            displaySuffix = displaySuffix.toLowerCase();
        } else if (displaySuffix.length > 0) {
            displaySuffix = displaySuffix.toLowerCase();
        }
    }

    prefixEl.innerText = displayPrefix;
    suffixEl.innerText = displaySuffix;

    gapEl.innerText = '_';
    gapEl.className = 'text-transparent mx-2 relative top-[-5px] border-b-8 border-gray-400 min-w-[50px] md:min-w-[80px] inline-block text-center transition-all duration-200';

    if (gameMode === 'infantil') {
        prefixEl.classList.add('uppercase');
        suffixEl.classList.add('uppercase');
    } else {
        prefixEl.classList.remove('uppercase');
        suffixEl.classList.remove('uppercase');
    }
    HY.score.startChallenge();
}


function quitGame() {
    showScreen('screen-levels');
}

function checkVowel(vowel) {
    if (!canType) return;

    const btn = document.getElementById(`btn-${vowel}`);
    if (btn) {
        btn.classList.add('active-press');
        later(() => btn.classList.remove('active-press'), 150);
    }

    const data = LEVELS[currentTrack * 5 + challengeInTrack];
    const gapEl = document.getElementById('word-gap');

    if (vowel === data.vowel) {
        canType = false;
        let displayVowel = vowel;
        if (gameMode === 'fundamental' && data.prefix.length > 0) {
            displayVowel = vowel.toLowerCase();
        } else if (gameMode === 'fundamental' && data.prefix.length === 0) {
            displayVowel = vowel.toUpperCase();
        }
        gapEl.innerText = displayVowel;
        HY.playWin();
        HY.score.correct();
        gapEl.classList.remove('text-transparent', 'border-gray-400', 'border-b-8', 'shake-anim', 'top-[-5px]');
        gapEl.classList.add('text-green-500', 'border-transparent', 'correct-anim');
        later(nextPhase, 1200);
    } else {
        HY.playLose();
        HY.score.wrong();
        if (HY.shake) HY.shake(gapEl);
    }
}

window.addEventListener('keydown', (e) => {
    if (!document.getElementById('screen-game').classList.contains('active-screen') || !canType) return;
    const typedKey = e.key.toUpperCase();
    if (['A', 'E', 'I', 'O', 'U'].includes(typedKey)) {
        checkVowel(typedKey);
    }
});

function nextPhase() {
    challengeInTrack++;
    if (challengeInTrack < 5) {
        HY.transition.next(initPhase); // fade-out/fade-in entre desafios
    } else {
        HY.stars.trackComplete(currentTrack);
        unlockedTracks = HY.stars.getUnlocked();
        if (currentTrack + 1 === unlockedTracks && unlockedTracks < 12) {
            unlockedTracks++;
        }
        const isFinalTrack = currentTrack + 1 >= Math.floor(LEVELS.length / 5);
        document.getElementById('modal-title').innerText = isFinalTrack ? 'JOGO CONCLUÍDO!' : 'TRILHA CONCLUÍDA!';
        HY.elapsed.stopTrail();
        if (HY.result) {
            // Tela de resultado padrão (utils/result.js): estrelas da trilha + troféu + Continuar.
            HY.result.show({
                title: isFinalTrack ? 'Jogo concluído!' : 'Trilha concluída!',
                onContinue: () => showScreen('screen-levels')
            });
        } else {
            document.getElementById('win-modal').classList.remove('hidden');
        }
    }
}
