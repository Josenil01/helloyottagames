if (window.HY && window.HY.stars) HY.stars.init('maisculo-minusculo');

const { useState, useEffect } = React;

// --- DADOS DO JOGO: gerados dinamicamente de utils/letters.js ---
const ALPHABET_DATA = (function () {
  var letters = window.HYLetters || [];
  return letters.map(function (l) {
    return { u: l.maiusculo, l: l.minusculo, d_u: l.distratoresUpper, d_l: l.distratoresLower };
  });
})();

// Each track is an array of 5 letter indices (0=A, 1=B, ..., 25=Z)
const TRACKS = [
  [0, 1, 2, 3, 4],       // Trilha 1: A, B, C, D, E
  [5, 6, 7, 8, 9],       // Trilha 2: F, G, H, I, J
  [10, 11, 12, 13, 14],  // Trilha 3: K, L, M, N, O
  [15, 16, 17, 18, 19],  // Trilha 4: P, Q, R, S, T
  [20, 21, 22, 23, 24],  // Trilha 5: U, V, W, X, Y
  [25, 0, 4, 8, 14],     // Trilha 6: Z + vogais A,E,I,O
  [1, 3, 6, 9, 16],      // Trilha 7: B,D,G,J,Q (oclusivas)
  [2, 5, 11, 13, 18],    // Trilha 8: C,F,L,N,S (fricativas)
  [7, 10, 12, 15, 21],   // Trilha 9: H,K,M,P,V (mistas)
  [17, 19, 22, 23, 24],  // Trilha 10: R,T,W,X,Y (difíceis)
  [0, 2, 4, 10, 20],     // Trilha 11: Vogais + K e U
  [1, 6, 11, 16, 21],    // Trilha 12: B,G,L,Q,V (revisão)
];

// Cartazes da parede da sala de aula (figura + letra inicial). Imagens da biblioteca visual.
const WALL_CARDS = [
  { l: 'A', w: 'Abelha', img: 'HY-Abelha' },
  { l: 'B', w: 'Banana', img: 'HY-Banana' },
  { l: 'C', w: 'Cachorro', img: 'HY-Cachorro' },
  { l: 'E', w: 'Elefante', img: 'HY-Afrika-Elefante' },
  { l: 'G', w: 'Girafa', img: 'HY-Afrika-Girafa' },
  { l: 'L', w: 'Leão', img: 'HY-Afrika-Leao' },
  { l: 'M', w: 'Maçã', img: 'HY-Maca' },
  { l: 'P', w: 'Pera', img: 'HY-Pera' },
  { l: 'U', w: 'Urso', img: 'HY-Urso-Marrom' },
  { l: 'V', w: 'Vaca', img: 'HY-Vaca' },
  { l: 'T', w: 'Tigre', img: 'HY-Afrika-Tigre' },
  { l: 'M', w: 'Macaco', img: 'HY-Afrika-Macaco' },
  { l: 'P', w: 'Porco', img: 'HY-Porco' },
  { l: 'L', w: 'Laranja', img: 'HY-Laranja' },
  { l: 'C', w: 'Coelho', img: 'HY-Coelho' },
  { l: 'R', w: 'Raposa', img: 'HY-Raposa' },
  { l: 'A', w: 'Abacaxi', img: 'HY-Abacaxi' },
  { l: 'M', w: 'Morango', img: 'HY-Morango' },
  { l: 'G', w: 'Gato', img: 'HY-Gato' },
  { l: 'P', w: 'Pinguim', img: 'HY-Pinguim' },
];
const WALL_TILTS = [-4, 3, -2, 4, -3, 2];

// 6 cartazes para a trilha, sem nenhuma letra da trilha (o cartaz nao pode entregar a resposta)
function wallCardsForTrack(trackIdx) {
  const trackLetters = TRACKS[trackIdx].map(i => (ALPHABET_DATA[i] || {}).u);
  const pool = WALL_CARDS.filter(c => !trackLetters.includes(c.l));
  const out = [];
  for (let k = 0; k < pool.length && out.length < 6; k++) out.push(pool[(trackIdx * 3 + k) % pool.length]);
  return out;
}

function WallPoster({ card, tilt }) {
  return (
    <figure className="mvm-poster" style={{ '--tilt': tilt + 'deg' }}>
      <span className="mvm-poster-letter">{card.l}<small>{card.l.toLowerCase()}</small></span>
      <img src={`../assets/image/Assets/${card.img}.png`} alt="" draggable="false" />
      <figcaption>{card.w}</figcaption>
    </figure>
  );
}

// capa e selecao de trilhas: parede da sala com cartazes nas laterais (sem o quadro)
function WallSides() {
  const left = [WALL_CARDS[0], WALL_CARDS[4], WALL_CARDS[8]];
  const right = [WALL_CARDS[6], WALL_CARDS[9], WALL_CARDS[14]];
  return (
    <>
      <div className="mvm-wall-side left" aria-hidden="true">
        {left.map((c, i) => <WallPoster key={c.w} card={c} tilt={WALL_TILTS[i]} />)}
      </div>
      <div className="mvm-wall-side right" aria-hidden="true">
        {right.map((c, i) => <WallPoster key={c.w} card={c} tilt={WALL_TILTS[i + 3]} />)}
      </div>
    </>
  );
}

function App() {
  const [gameState, setGameState] = useState('cover');
      React.useLayoutEffect(() => {
        const hud = document.getElementById('hy-hud');
        if (hud) hud.style.display = gameState === 'playing' ? 'flex' : 'none';
        if (gameState !== 'playing' && window.HY && HY.result) HY.result.hide(); // tela de resultado padrão
      }, [gameState]);
  const [mode, setMode] = useState('upperToLower');
  const [currentTrack, setCurrentTrack] = useState(0);
  const [letterInTrack, setLetterInTrack] = useState(0);
  const [options, setOptions] = useState([]);
  const [wrongAnswers, setWrongAnswers] = useState([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const currentLetterData = ALPHABET_DATA[TRACKS[currentTrack][letterInTrack]];

  const generateOptionsForLetter = (letterData, currentMode) => {
    let correct, distractors;
    if (currentMode === 'upperToLower') {
      correct = letterData.l;
      distractors = [...letterData.d_l];
    } else {
      correct = letterData.u;
      distractors = [...letterData.d_u];
    }
    const selected = HY.shuffle(distractors).slice(0, 2);
    return HY.shuffle([correct, ...selected]);
  };

  const startLetter = (track, lIdx, m) => {
    const letterData = ALPHABET_DATA[TRACKS[track][lIdx]];
    const opts = generateOptionsForLetter(letterData, m || mode);
    setOptions(opts);
    setWrongAnswers([]);
    setIsSuccess(false);
    setIsDragOver(false);
    HY.score.startChallenge();
  };

  const startTrack = (trackIdx) => {
    if (window.HY && HY.result) HY.result.hide();
    setCurrentTrack(trackIdx);
    setLetterInTrack(0);
    setGameState('playing');
    HY.score.reset();
    startLetter(trackIdx, 0, mode);
  };

  const handleAnswer = (answer) => {
    if (isSuccess || wrongAnswers.includes(answer)) return;
    const correct = mode === 'upperToLower' ? currentLetterData.l : currentLetterData.u;
    if (answer === correct) {
      HY.playWin();
      HY.score.correct();
      setIsSuccess(true);
      setTimeout(() => {
        const nextLIdx = letterInTrack + 1;
        if (nextLIdx < 5) {
          // fade-out/fade-in entre desafios (utils/elapsed.js)
          HY.transition.next(() => {
            setLetterInTrack(nextLIdx);
            startLetter(currentTrack, nextLIdx, mode);
          });
        } else {
          if (window.HY && window.HY.stars) HY.stars.trackComplete(currentTrack);
          HY.elapsed.stopTrail();
          if (window.HY && HY.result) {
            // tela de resultado padrão; o gameplay (já resolvido) fica por trás até Continuar
            const lastTrack = currentTrack + 1 >= 12;
            HY.result.show({
              title: lastTrack ? 'Jogo concluído!' : undefined,
              onContinue: () => {
                HY.result.hide();
                // if (!lastTrack) startTrack(currentTrack + 1); else setGameState('trackSelect'); // antigo: próxima trilha
                setGameState('trackSelect'); // decisão do usuário: Continuar sempre volta à seleção
              }
            });
          } else {
            setGameState('trackComplete'); // fallback: modal antigo
          }
        }
      }, 1500);
    } else {
      HY.playLose();
      HY.score.wrong();
      setWrongAnswers(prev => [...prev, answer]);
    }
  };

  useEffect(() => {
    if (gameState === 'trackSelect' && window.HY && window.HY.stars) {
      HY.stars.renderGrid('hy-track-grid', {
        onPlay: startTrack,
        emoji: (i) => ALPHABET_DATA[TRACKS[i][0]].u,
        accentColor: '#d046d9'
      });
    }
  }, [gameState]);

  const handleDragOver = (e) => { e.preventDefault(); setIsDragOver(true); };
  const handleDrop = (e) => { e.preventDefault(); setIsDragOver(false); const a = e.dataTransfer.getData('text/plain'); if (a) handleAnswer(a); };

  if (gameState === 'cover') {
    return (
      <div className="mvm-wall-bg min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <WallSides />
        <a href="../index.html" className="hy-back-link absolute top-4 left-4 bg-white/20 text-white px-4 py-2 rounded-full font-bold">◀ Voltar</a>
        <div className="mvm-wall-content flex flex-col items-center">
        <div className="text-8xl mb-6">🔤</div>
        <h1 className="text-5xl font-black text-purple-800 mb-4 uppercase font-game">Maiúsculo<br/>vs Minúsculo</h1>
        <p className="text-xl text-purple-700 font-bold mb-8">Associe as letras grandes com as pequenas!</p>
        <div className="flex gap-4 mb-8">
          <button onClick={() => setMode('upperToLower')} className={`px-6 py-3 rounded-3xl font-black text-lg border-4 transition-all ${mode === 'upperToLower' ? 'bg-purple-700 text-white border-purple-700' : 'bg-white/70 text-purple-700 border-purple-300'}`}>A → a</button>
          <button onClick={() => setMode('lowerToUpper')} className={`px-6 py-3 rounded-3xl font-black text-lg border-4 transition-all ${mode === 'lowerToUpper' ? 'bg-purple-700 text-white border-purple-700' : 'bg-white/70 text-purple-700 border-purple-300'}`}>a → A</button>
        </div>
        <button onClick={() => setGameState('trackSelect')} className="bg-purple-700 text-white px-12 py-5 rounded-full text-3xl font-black shadow-xl hover:-translate-y-1 transition-all">Jogar!</button>
        </div>
      </div>
    );
  }

  if (gameState === 'trackSelect') {
    return (
      <div key="trackSelect" className="mvm-wall-bg min-h-screen flex flex-col items-center p-6">
        <WallSides />
        <button onClick={() => setGameState('cover')} className="hy-back-link self-start bg-white/20 text-white px-4 py-2 rounded-full font-bold mb-6">← Voltar</button>
        <h2 className="mvm-wall-content text-4xl font-black text-purple-800 mb-8 uppercase font-game">Escolha a Trilha</h2>
        <div id="hy-track-grid" className="mvm-wall-content" style={{width:'100%', maxWidth:'720px'}}></div>
      </div>
    );
  }

  if (gameState === 'trackComplete') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center" style={{background: 'linear-gradient(135deg, #48076a 0%, #d046d9 100%)'}}>
        <div className="text-8xl mb-4">🏆</div>
        <h1 className="text-5xl font-black text-white mb-2 font-game">Trilha {currentTrack + 1} Concluída!</h1>
        <p className="text-xl text-purple-200 mb-8">5 letras dominadas!</p>
        <div className="flex gap-4">
          <button onClick={() => setGameState('trackSelect')} className="bg-white/20 text-white px-8 py-4 rounded-3xl text-xl font-black border-2 border-white">Trilhas</button>
          {currentTrack + 1 < 12 && <button onClick={() => startTrack(currentTrack + 1)} className="bg-white text-purple-700 px-8 py-4 rounded-3xl text-xl font-black">Próxima! →</button>}
        </div>
      </div>
    );
  }

  // Playing screen
  const question = mode === 'upperToLower' ? currentLetterData.u : currentLetterData.l;
  const correctAnswer = mode === 'upperToLower' ? currentLetterData.l : currentLetterData.u;

  const wallCards = wallCardsForTrack(currentTrack);

  // Sala de aula: parede com cartazes do alfabeto (figura + letra inicial) e o desafio no quadro negro
  return (
    <div className="mvm-classroom mvm-wall-bg min-h-screen w-full">
      <button aria-label="Voltar" title="Voltar" onClick={() => setGameState('trackSelect')} className="hy-back-btn">← Voltar</button>
      <div className="mvm-stage">
        <div className="mvm-wall-col" aria-hidden="true">
          {wallCards.slice(0, 3).map((c, i) => <WallPoster key={c.w} card={c} tilt={WALL_TILTS[i]} />)}
        </div>
      <div className="mvm-board">
      <div className="w-full max-w-3xl mvm-board-inner" data-hy-fade>

        <div className="text-center mb-8">
          <p className="font-bold mb-2 hy-instruction mvm-chalk-text mvm-instruction">{mode === 'upperToLower' ? 'Qual é a minúscula?' : 'Qual é a maiúscula?'}</p>
          <div
            className={`mvm-question font-black font-game mvm-chalk-letter mb-6 transition-all ${isSuccess ? 'text-green-300 scale-110' : 'text-white'}`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            {question}
          </div>
        </div>

        <div className="flex justify-center mvm-options">
          {options.map((opt, i) => {
            const isWrong = wrongAnswers.includes(opt);
            return (
              <button
                key={i}
                draggable={!isWrong && !isSuccess}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', opt)}
                onClick={() => handleAnswer(opt)}
                disabled={isWrong || isSuccess}
                className={`mvm-option rounded-3xl font-black font-game border-4 transition-all ${isSuccess && opt === correctAnswer ? 'bg-green-400 border-green-300 text-white scale-110' : isWrong ? 'bg-red-500/50 border-red-700 text-red-200 opacity-50' : 'bg-white border-purple-200 text-purple-700 hover:-translate-y-2 shadow-xl'}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
      </div>
        <div className="mvm-wall-col" aria-hidden="true">
          {wallCards.slice(3, 6).map((c, i) => <WallPoster key={c.w} card={c} tilt={WALL_TILTS[i + 3]} />)}
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
