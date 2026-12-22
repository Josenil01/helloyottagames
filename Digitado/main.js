if (window.HY && window.HY.stars) HY.stars.init('digitado');

const { useState, useEffect, useRef } = React;

// Critérios de filtragem por trilha — ajustar conforme demanda pedagógica
const CRITERIOS = [
  w => w.dificuldade === 'facil',   // Trilha 1
  w => w.dificuldade === 'facil',   // Trilha 2
  w => w.dificuldade === 'facil',   // Trilha 3
  w => w.dificuldade === 'facil',   // Trilha 4
  w => w.dificuldade === 'medio',   // Trilha 5
  w => w.dificuldade === 'medio',   // Trilha 6
  w => w.dificuldade === 'medio',   // Trilha 7
  w => w.dificuldade === 'medio',   // Trilha 8
  w => w.dificuldade === 'dificil', // Trilha 9
  w => w.dificuldade === 'dificil', // Trilha 10
  w => w.dificuldade === 'dificil', // Trilha 11
  w => w.dificuldade === 'dificil', // Trilha 12
];

function App() {
  const trackWordsRef = useRef([]);
  const [gameState, setGameState] = useState('cover');
      React.useLayoutEffect(() => {
        const hud = document.getElementById('hy-hud');
        if (hud) hud.style.display = gameState === 'playing' ? 'flex' : 'none';
      }, [gameState]);
  const [mode, setMode] = useState('infantil');
  const [currentTrack, setCurrentTrack] = useState(0);
  const [wordInTrack, setWordInTrack] = useState(0);
  const [currentWord, setCurrentWord] = useState('');
  const [currentEmoji, setCurrentEmoji] = useState('');
  const [typedCount, setTypedCount] = useState(0);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const getDisplayWord = (word, m) => m === 'infantil' ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

  const startTrack = (trackIdx) => {
    const raw = HY.rand.pick(HY.rand.PALAVRAS.filter(CRITERIOS[trackIdx]), 5);
    trackWordsRef.current = raw.map(w => ({ word: w.palavra, emoji: w.emoji }));
    setCurrentTrack(trackIdx);
    setWordInTrack(0);
    setGameState('playing');
    HY.score.reset();
    const entry = trackWordsRef.current[0];
    setCurrentWord(getDisplayWord(entry.word, mode));
    setCurrentEmoji(entry.emoji);
    setTypedCount(0);
    setIsSuccess(false);
    setWrongFlash(false);
    HY.score.startChallenge();
  };

  const advanceWord = (track, wIdx) => {
    const nextWIdx = wIdx + 1;
    if (nextWIdx < 5) {
      setWordInTrack(nextWIdx);
      const entry = trackWordsRef.current[nextWIdx];
      setCurrentWord(getDisplayWord(entry.word, mode));
      setCurrentEmoji(entry.emoji);
      setTypedCount(0);
      setIsSuccess(false);
      HY.score.startChallenge();
    } else {
      if (window.HY && window.HY.stars) HY.stars.trackComplete(track);
      HY.elapsed.stopTrail();
      setGameState('trackComplete');
      // tela de resultado padrão (utils/result.js); a tela antiga 'trackComplete' fica como fallback
      if (window.HY && HY.result) {
        HY.result.show({
          title: track >= 11 ? 'Jogo concluído!' : undefined,
          onContinue: () => setGameState('trackSelect')
        });
      }
    }
  };

  useEffect(() => {
    if (gameState !== 'trackComplete' && window.HY && HY.result) HY.result.hide();
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'trackSelect' && window.HY && window.HY.stars) {
      HY.stars.renderGrid('hy-track-grid', {
        onPlay: startTrack,
        emoji: () => '⌨️',
        accentColor: '#0d9488'
      });
    }
  }, [gameState]);

  const inputRef = useRef(null);

  // Usa um <input> oculto + evento "input" em vez de keydown na window:
  // teclas mortas (´, ~ do layout ABNT2) e teclados virtuais só entregam
  // o caractere acentuado já composto através de "input", nunca de forma
  // confiável em "keydown".
  useEffect(() => {
    if (gameState === 'playing' && inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  }, [gameState, currentWord]);

  const handleTypedChar = (rawChar) => {
    if (isSuccess) return;
    const key = rawChar.normalize('NFC').toUpperCase();
    if (!/^[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÚÜÇ]$/.test(key)) return;
    const expected = currentWord[typedCount];
    if (!expected) return;
    if (key === expected.normalize('NFC').toUpperCase()) {
      const newTyped = typedCount + 1;
      setTypedCount(newTyped);
      if (newTyped === currentWord.length) {
        HY.playWin();
        HY.score.correct();
        setIsSuccess(true);
        // fade-out/fade-in entre desafios (utils/elapsed.js)
        setTimeout(() => HY.transition.next(() => advanceWord(currentTrack, wordInTrack)), 1200);
      }
    } else {
      HY.playLose();
      HY.score.wrong();
      setWrongFlash(true);
      setTimeout(() => setWrongFlash(false), 400);
    }
  };

  const handleHiddenInputChange = (e) => {
    const val = e.target.value;
    e.target.value = '';
    if (!val) return;
    handleTypedChar(val.slice(-1));
  };

  const handleHiddenInputBlur = () => {
    if (gameState === 'playing' && inputRef.current) inputRef.current.focus();
  };

  if (gameState === 'cover') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-teal-500 to-teal-700">
        <a href="../index.html" className="hy-back-link absolute top-4 left-4 bg-white/20 text-white px-4 py-2 rounded-full font-bold">◀ Voltar</a>
        <div className="text-8xl mb-6 animate-bounce">⌨️</div>
        <h1 className="text-6xl font-black text-white mb-4 uppercase font-game">Digitado</h1>
        <p className="text-xl text-teal-100 mb-8">Escolha o modo e pratique a digitação!</p>
        <div className="flex gap-4 mb-8">
          <button onClick={() => setMode('infantil')} className={`px-6 py-3 rounded-3xl font-black text-lg border-4 transition-all ${mode === 'infantil' ? 'bg-white text-teal-700 border-white' : 'bg-transparent text-white border-white/50'}`}>MAIÚSCULAS</button>
          <button onClick={() => setMode('fundamental')} className={`px-6 py-3 rounded-3xl font-black text-lg border-4 transition-all ${mode === 'fundamental' ? 'bg-white text-teal-700 border-white' : 'bg-transparent text-white border-white/50'}`}>minúsculas</button>
        </div>
        <button onClick={() => setGameState('trackSelect')} className="bg-white text-teal-700 px-12 py-5 rounded-full text-3xl font-black shadow-xl hover:-translate-y-1 transition-all">Começar!</button>
      </div>
    );
  }

  if (gameState === 'trackSelect') {
    return (
      <div key="trackSelect" className="min-h-screen flex flex-col items-center p-6 bg-gradient-to-b from-teal-500 to-teal-700">
        <button onClick={() => setGameState('cover')} className="hy-back-link self-start bg-white/20 text-white px-4 py-2 rounded-full font-bold mb-6">← Voltar</button>
        <h2 className="text-4xl font-black text-white mb-8 uppercase font-game">Escolha a Fase</h2>
        <div id="hy-track-grid" style={{width:'100%', maxWidth:'720px'}}></div>
      </div>
    );
  }

  if (gameState === 'trackComplete') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-teal-500 to-teal-700">
        <div className="text-8xl mb-4">🏆</div>
        <h1 className="text-5xl font-black text-white mb-2 font-game">Fase {currentTrack + 1} Concluída!</h1>
        <p className="text-xl text-teal-100 mb-8">Você digitou 5 palavras!</p>
        <div className="flex gap-4">
          <button onClick={() => setGameState('trackSelect')} className="bg-white/20 text-white px-8 py-4 rounded-3xl text-xl font-black border-2 border-white">Fases</button>
          {currentTrack + 1 < 12 && <button onClick={() => startTrack(currentTrack + 1)} className="bg-white text-teal-700 px-8 py-4 rounded-3xl text-xl font-black">Próxima! →</button>}
        </div>
      </div>
    );
  }

  // Playing screen
  const letters = currentWord.split('');
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-teal-500 to-teal-700" onClick={() => inputRef.current && inputRef.current.focus()}>
      <input
        ref={inputRef}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
        onChange={handleHiddenInputChange}
        onBlur={handleHiddenInputBlur}
        style={{ position: 'absolute', top: 0, left: 0, width: 1, height: 1, opacity: 0, border: 'none', padding: 0 }}
      />
      {/* Painel sólido grande (aumento da área de interação). Versão antiga: <div className="w-full max-w-lg"> sem painel, ~380x265 px. */}
      <div style={{
        '--pw': 'max(82vw, min(94vw, 620px))',
        width: 'min(var(--pw), 1100px)',
        height: 'calc(100dvh - var(--hy-band, 106px) - 9vh)',
        minHeight: 0,
        background: '#0f766e',
        border: '0.6vmin solid #5eead4',
        borderRadius: '3vmin',
        boxShadow: '0 1vmin 0 #115e59',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly',
        padding: '2vmin 2.5vw',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}>
        <button aria-label="Voltar" title="Voltar" onClick={() => setGameState('trackSelect')} className="hy-back-btn">← Voltar</button>

        <div style={{
          width: 'min(34vmin, 30dvh, 100%)', height: 'min(34vmin, 30dvh)', background: '#fff',
          border: '0.8vmin solid #99f6e4', borderRadius: '3vmin',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 'min(22vmin, 19dvh)', lineHeight: 1, flex: '0 0 auto'
        }}>{currentEmoji}</div>

        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'nowrap', gap: '1vmin', width: '100%' }}>
          {letters.map((letter, i) => {
            const cw = `min(13vmin, calc((min(var(--pw), 1100px) - 5vw - ${letters.length} * 1vmin) / ${letters.length}), 15dvh)`;
            return (
              <span key={i} style={{ width: cw, height: `calc(${cw} * 1.15)`, fontSize: `calc(${cw} * 0.68)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', boxSizing: 'border-box', lineHeight: 1 }}
                className={`font-black font-game rounded-2xl border-4 transition-all ${i < typedCount ? 'bg-green-400 border-green-300 text-white' : i === typedCount ? 'bg-white border-teal-300 text-teal-700 animate-pulse' : 'bg-teal-900 border-teal-400 text-teal-100'} ${wrongFlash && i === typedCount ? 'bg-red-400 border-red-300' : ''}`}>
                {letter}
              </span>
            );
          })}
        </div>
        <div style={{ minHeight: '4dvh', fontSize: 'min(4.5vmin, 4dvh)', color: '#bbf7d0' }} className="font-black text-center">{isSuccess ? '✓ Correto!' : ''}</div>

        <div style={{ fontSize: 'min(4vmin, 3.6dvh)', color: '#ccfbf1', whiteSpace: 'nowrap' }} className="text-center font-bold hy-instruction">Use o teclado para digitar a palavra</div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root')); root.render(<App />);
