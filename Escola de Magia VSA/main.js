if (window.HY && window.HY.stars) HY.stars.init('escola-magia');

const { useState, useEffect } = React;

    // --- DADOS DO JOGO: carregados de utils/gramatica.js ---
    const LEVELS = window.HYGramatica || [];


    function App() {
      const [gameState, setGameState] = useState('cover');
      React.useLayoutEffect(() => {
        const hud = document.getElementById('hy-hud');
        if (hud) hud.style.display = gameState === 'playing' ? 'flex' : 'none';
      }, [gameState]);
      // Fecha a tela de resultado padrão sempre que o jogo sai do gameplay.
      React.useEffect(() => {
        if (gameState !== 'playing' && window.HY && HY.result) HY.result.hide();
      }, [gameState]);
      const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
      const [stars, setStars] = useState(0);
      const [currentTrack, setCurrentTrack] = useState(0);
      const [unlockedTracks, setUnlockedTracks] = useState(() => window.HY && window.HY.stars ? HY.stars.getUnlocked() : 1);

      const [draggedOption, setDraggedOption] = useState(null);
      const [isSuccess, setIsSuccess] = useState(false);
      const [shakeWrong, setShakeWrong] = useState(null);
      const [wrongAnswers, setWrongAnswers] = useState([]);

      const [selectedLeft, setSelectedLeft] = useState(null);
      const [solvedPairs, setSolvedPairs] = useState([]);

      // Rodada: muda a cada desafio montado, para reembaralhar as opções (inclusive ao repetir a trilha).
      const [turnKey, setTurnKey] = useState(0);
      // Timeouts pendentes (vitória, shake): cancelados ao sair do jogo / desmontar.
      const timersRef = React.useRef([]);
      const addTimer = (fn, ms) => { const id = setTimeout(fn, ms); timersRef.current.push(id); return id; };
      const clearTimers = () => { timersRef.current.forEach(clearTimeout); timersRef.current = []; };
      useEffect(() => () => clearTimers(), []);

      const shuffleArr = (arr) => {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      };
      // Nível com opções embaralhadas por desafio. A conferência é pelo VALOR (answer/matches), não pela posição.
      const level = React.useMemo(() => {
        const base = LEVELS[currentPhaseIndex];
        if (!base) return base;
        const l = { ...base };
        if (l.options) l.options = shuffleArr(l.options);
        if (l.words) l.words = shuffleArr(l.words);
        if (l.leftWords) l.leftWords = shuffleArr(l.leftWords);
        if (l.rightWords) l.rightWords = shuffleArr(l.rightWords);
        return l;
      }, [currentPhaseIndex, turnKey]);

      const exitToTracks = () => { clearTimers(); setGameState('trackSelect'); };

      const startTrack = (trackIdx) => {
        clearTimers();
        setCurrentTrack(trackIdx);
        setCurrentPhaseIndex(trackIdx * 5);
        setStars(0);
        setGameState('playing');
        HY.score.reset();
        resetTurn();
      };

      const resetTurn = () => {
        setTurnKey(k => k + 1);
        setIsSuccess(false);
        setWrongAnswers([]);
        setDraggedOption(null);
        setSelectedLeft(null);
        setSolvedPairs([]);
        setShakeWrong(null);
        HY.score.startChallenge();
      };

      const handleWin = () => {
        HY.playWin();
        HY.score.correct();
        setIsSuccess(true);
        setStars(prev => prev + 1);
        addTimer(() => {
          const phaseInTrack = (currentPhaseIndex - currentTrack * 5);
          if (phaseInTrack + 1 < 5) {
            // fade-out/fade-in entre desafios (utils/elapsed.js)
            HY.transition.next(() => {
              setCurrentPhaseIndex(prev => prev + 1);
              resetTurn();
            });
          } else {
            if (window.HY && window.HY.stars) HY.stars.trackComplete(currentTrack);
            setUnlockedTracks(prev => Math.max(prev, currentTrack + 2));
            HY.elapsed.stopTrail();
            if (window.HY && HY.result) {
              // Tela de resultado padrão (utils/result.js); o jogo segue em 'playing' por baixo do overlay.
              HY.result.show({
                title: currentTrack + 1 >= 12 ? 'Jogo concluído!' : undefined,
                onContinue: () => setGameState('trackSelect')
              });
            } else {
              setGameState('trackComplete'); // fallback: tela antiga
            }
          }
        }, 2500);
      };

      const checkAnswer = (value) => {
        if (isSuccess || wrongAnswers.includes(value)) return;

        if (value === level.answer) {
          handleWin();
        } else {
          HY.playLose();
          HY.score.wrong();
          setWrongAnswers(prev => [...prev, value]);
          setShakeWrong(value);
          addTimer(() => setShakeWrong(null), 400);
        }
      };

      const handleConnectRight = (rightWord) => {
        if (!selectedLeft) {
          alert("Jovem Mago, escolha primeiro uma palavra da coluna da esquerda!");
          return;
        }

        if (level.matches[selectedLeft] === rightWord) {
          const newSolved = [...solvedPairs, selectedLeft];
          setSolvedPairs(newSolved);
          setSelectedLeft(null);

          if (newSolved.length === level.leftWords.length) {
            handleWin();
          }
        } else {
          HY.playLose();
          HY.score.wrong();
          setShakeWrong(rightWord);
          addTimer(() => setShakeWrong(null), 400);
          setSelectedLeft(null);
        }
      };

      const handleDragStart = (e, value) => {
        setDraggedOption(value);
        e.dataTransfer.setData('text/plain', value);
      };
      const handleDragOver = (e) => e.preventDefault();
      const handleDrop = (e) => {
        e.preventDefault();
        const value = e.dataTransfer.getData('text/plain');
        if (value) checkAnswer(value);
      };

      useEffect(() => {
        if (gameState === 'trackSelect' && window.HY && window.HY.stars) {
          HY.stars.renderGrid('hy-track-grid', { onPlay: startTrack, accentColor: '#c026d3' });
        }
      }, [gameState]);

      // ------------------------------------------------------------------------
      // TELA 1: CAPA
      // ------------------------------------------------------------------------
      if (gameState === 'cover') {
        return (
          <div className="min-h-screen magic-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <a href="../index.html" className="hy-back-link absolute top-4 left-4 text-fuchsia-200 hover:text-fuchsia-400 font-bold bg-fuchsia-900/60 hover:bg-fuchsia-800 px-4 py-2 rounded-full transition-colors z-20 border-2 border-fuchsia-400">◀ Voltar</a>
            {/* Decoração Mágica */}
            <div className="absolute top-10 left-10 text-6xl opacity-40 float-anim">🪄</div>
            <div className="absolute top-32 right-10 text-7xl opacity-40 float-anim" style={{animationDelay: '1s'}}>📜</div>
            <div className="absolute bottom-10 left-20 text-6xl opacity-40 float-anim" style={{animationDelay: '2s'}}>🧪</div>
            <div className="absolute bottom-32 right-32 text-6xl opacity-40 float-anim" style={{animationDelay: '0.5s'}}>🔮</div>

            <div className="bg-fuchsia-900/60 backdrop-blur-md p-10 rounded-[3rem] shadow-[0_0_60px_rgba(217,70,239,0.4)] flex flex-col items-center text-center z-10 max-w-xl w-full border-4 border-fuchsia-400 mb-10">
              <div className="text-8xl mb-4">🧙‍♂️</div>
              <h1 className="text-5xl font-black text-white mb-2 tracking-tight uppercase">
                Escola de<br/><span className="text-5xl text-fuchsia-400">Magia</span>
              </h1>
              <p className="text-fuchsia-200 mb-8 text-xl font-bold px-4">
                Pegue sua varinha! Vamos aprender os feitiços secretos dos Nomes, Ações e Qualidades!
              </p>

              <button
                onClick={() => setGameState('trackSelect')}
                className="w-full py-5 px-8 bg-amber-400 hover:bg-amber-300 text-fuchsia-950 rounded-3xl text-3xl font-black transition-all transform hover:scale-105 shadow-[0_8px_0_rgb(217,119,6)] hover:translate-y-1 active:shadow-none active:translate-y-2 uppercase"
              >
                Escolher Trilha
              </button>
            </div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA: SELEÇÃO DE TRILHA
      // ------------------------------------------------------------------------
      if (gameState === 'trackSelect') {
        return (
          <div className="min-h-screen magic-bg flex flex-col items-center p-6 pt-12">
            <button onClick={() => setGameState('cover')} className="hy-back-link self-start mb-6 font-bold bg-fuchsia-900/60 text-fuchsia-200 px-4 py-2 rounded-full border-2 border-fuchsia-400">← Voltar</button>
            <h2 className="text-4xl font-black text-white mb-8 uppercase font-game">Escolha a Aula</h2>
            <div id="hy-track-grid" style={{width:'100%',maxWidth:'720px'}}></div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA: AULA COMPLETA
      // ------------------------------------------------------------------------
      if (gameState === 'trackComplete') {
        return (
          <div className="min-h-screen magic-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <div className="bg-fuchsia-900/80 backdrop-blur-md p-10 rounded-[3rem] shadow-2xl flex flex-col items-center text-center max-w-lg w-full border-4 border-fuchsia-400">
              <div className="text-8xl mb-4 pop-anim">🎓</div>
              <h1 className="text-4xl font-black text-white mb-2 uppercase">Aula {currentTrack + 1} Completa!</h1>
              <p className="text-fuchsia-200 mb-6 text-xl font-bold">Você dominou os 5 feitiços!</p>
              <div className="bg-fuchsia-950 border-4 border-fuchsia-700 rounded-3xl p-6 mb-8 w-full flex flex-col items-center">
                <div className="flex items-center text-6xl font-black text-amber-400">
                  <span className="mr-4">🧪</span> x{stars}
                </div>
              </div>
              <button
                onClick={() => setGameState('trackSelect')}
                className="w-full py-5 px-8 bg-amber-400 hover:bg-amber-300 text-fuchsia-950 rounded-3xl text-2xl font-black transition-all transform hover:scale-105 uppercase"
              >
                Próxima Aula
              </button>
            </div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA 2: JOGABILIDADE (Múltiplas Mecânicas)
      // ------------------------------------------------------------------------
      return (
        <div className="min-h-screen w-full flex flex-col relative magic-bg text-fuchsia-50">

          {/* CABEÇALHO */}
          <div className="w-full flex justify-between items-center p-6 z-10 bg-fuchsia-950/80 backdrop-blur-md shadow-xl rounded-b-3xl border-b-2 border-fuchsia-700">
            <button aria-label="Voltar" title="Voltar" onClick={exitToTracks} className="hy-back-btn">← Voltar</button>
            <div className="flex flex-col">
            </div>

            <div className="flex items-center text-3xl font-black text-amber-400 drop-shadow-md">
              <span className="mr-2">x{stars}</span>
              <span className="pop-anim">🧪</span>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-4 z-10 w-full max-w-8xl mx-auto">
            <span className="text-2xl md:text-3xl font-black uppercase text-violet-200 drop-shadow-md mb-8">{level.instruction}</span>
            {level.type === 'match' && (
              <HYChallenges.Match
                layout="split"
                tone="dark"
                touchDrag
                level={level}
                isSuccess={isSuccess}
                shakeWrong={shakeWrong}
                wrongAnswers={wrongAnswers}
                onAnswer={checkAnswer}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              />
            )}

            {level.type === 'connect' && (
              <HYChallenges.Connect
                layout="compact"
                touchDrag
                level={level}
                shakeWrong={shakeWrong}
                solvedPairs={solvedPairs}
                selectedLeft={selectedLeft}
                onSelectLeft={setSelectedLeft}
                onConnectRight={handleConnectRight}
              />
            )}

            {level.type === 'intruder' && (
              <HYChallenges.Intruder
                level={level}
                isSuccess={isSuccess}
                shakeWrong={shakeWrong}
                wrongAnswers={wrongAnswers}
                onAnswer={checkAnswer}
              />
            )}

            {level.type === 'sentence' && (
              <HYChallenges.Sentence
                touchDrag
                level={level}
                isSuccess={isSuccess}
                shakeWrong={shakeWrong}
                wrongAnswers={wrongAnswers}
                onAnswer={checkAnswer}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              />
            )}

          </div>
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
