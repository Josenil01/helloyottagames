if (window.HY && window.HY.stars) HY.stars.init('detetives-ortografia');

const { useState, useEffect } = React;

    // --- DADOS DO JOGO: carregados de utils/ortografia.js ---
    const LEVELS = window.HYOrtografia || [];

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

      // Contador que muda a cada desafio/replay para re-embaralhar as opções
      const [shuffleSeed, setShuffleSeed] = useState(0);

      // Embaralha as opções (Match/Sentence) e as palavras (Intruder) do desafio atual.
      // A checagem continua pelo valor (level.answer), então a posição não importa.
      // O 'connect' já tem rightWords fora de ordem no banco e não é alterado.
      const level = React.useMemo(() => {
        const base = LEVELS[currentPhaseIndex];
        if (!base) return base;
        const shuf = (arr) => {
          const a = arr.slice();
          for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
          }
          return a;
        };
        if (base.options) return { ...base, options: shuf(base.options) };
        if (base.type === 'intruder' && base.words) return { ...base, words: shuf(base.words) };
        return base;
      }, [currentPhaseIndex, shuffleSeed]);

      const startTrack = (trackIdx) => {
        setCurrentTrack(trackIdx);
        setCurrentPhaseIndex(trackIdx * 5);
        setStars(0);
        setGameState('playing');
        HY.score.reset();
        resetTurn();
      };

      const resetTurn = () => {
        setIsSuccess(false);
        setWrongAnswers([]);
        setDraggedOption(null);
        setSelectedLeft(null);
        setSolvedPairs([]);
        setShakeWrong(null);
        setShuffleSeed(n => n + 1);
        HY.score.startChallenge();
      };

      const handleWin = () => {
        HY.playWin();
        HY.score.correct();
        setIsSuccess(true);
        setStars(prev => prev + 1);
        setTimeout(() => {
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
          setTimeout(() => setShakeWrong(null), 400);
        }
      };

      const handleConnectRight = (rightWord) => {
        if (!selectedLeft) {
          alert("Detetive, escolha primeiro uma palavra da coluna da esquerda!");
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
          setTimeout(() => setShakeWrong(null), 400);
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
          HY.stars.renderGrid('hy-track-grid', { onPlay: startTrack, accentColor: '#eab308' });
        }
      }, [gameState]);

      // ------------------------------------------------------------------------
      // TELA 1: CAPA
      // ------------------------------------------------------------------------
      if (gameState === 'cover') {
        return (
          <div className="min-h-screen detective-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <a href="../index.html" className="hy-back-link btn-back" style={{color: "#334155"}}>← Voltar</a>
            {/* Decoração Detetive */}
            <div className="absolute top-10 left-10 text-6xl opacity-30 float-anim">🔦</div>
            <div className="absolute top-32 right-10 text-7xl opacity-30 float-anim" style={{animationDelay: '1s'}}>👣</div>
            <div className="absolute bottom-10 left-20 text-6xl opacity-30 float-anim" style={{animationDelay: '2s'}}>🔎</div>
            <div className="absolute bottom-32 right-32 text-6xl opacity-30 float-anim" style={{animationDelay: '0.5s'}}>🕵️‍♂️</div>

            <div className="bg-slate-800/80 backdrop-blur-sm p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col items-center text-center z-10 max-w-xl w-full border-4 border-amber-500 mb-10">
              <div className="text-8xl mb-4">🔍</div>
              <h1 className="text-5xl font-black text-white mb-2 tracking-tight uppercase">
                Detetives da<br/><span className="text-5xl text-amber-500">Ortografia</span>
              </h1>
              <p className="text-slate-300 mb-8 text-xl font-bold px-4">
                Pegue sua lupa e seu bloquinho! Vamos investigar as letras e descobrir como as palavras são escritas de verdade!
              </p>

              <button
                onClick={() => setGameState('trackSelect')}
                className="w-full py-5 px-8 bg-emerald-600 hover:bg-emerald-500 text-white rounded-3xl text-3xl font-black transition-all transform hover:scale-105 shadow-[0_8px_0_rgb(5,150,105)] hover:translate-y-1 active:shadow-none active:translate-y-2 uppercase"
              >
                Iniciar Investigação!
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
          <div className="min-h-screen detective-bg flex flex-col items-center p-6 pt-12">
            <button onClick={() => setGameState('cover')} className="hy-back-link self-start mb-6 font-bold bg-yellow-400/80 text-gray-900 px-4 py-2 rounded-full border-2 border-yellow-600">← Voltar</button>
            <h2 className="text-4xl font-black text-white mb-8 uppercase font-game">Escolha o Caso</h2>
            <div id="hy-track-grid" style={{width:'100%',maxWidth:'720px'}}></div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA: TRILHA COMPLETA
      // ------------------------------------------------------------------------
      if (gameState === 'trackComplete') {
        return (
          <div className="min-h-screen detective-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <div className="bg-white p-10 rounded-[3rem] shadow-2xl flex flex-col items-center text-center max-w-lg w-full">
              <div className="text-8xl mb-4 pop-anim">🏆</div>
              <h1 className="text-4xl font-black text-gray-800 mb-2 uppercase">Caso {currentTrack + 1} Resolvido!</h1>
              <p className="text-gray-600 mb-6 text-xl font-bold">Você descobriu todos os 5 erros!</p>
              <div className="bg-yellow-100 border-4 border-yellow-400 rounded-3xl p-6 mb-8 w-full flex flex-col items-center">
                <div className="flex items-center text-6xl font-black text-amber-500">
                  <span className="mr-4">⭐</span> x{stars}
                </div>
              </div>
              <button
                onClick={() => setGameState('trackSelect')}
                className="w-full py-5 px-8 bg-yellow-500 hover:bg-yellow-400 text-gray-900 rounded-3xl text-2xl font-black transition-all transform hover:scale-105 uppercase"
              >
                Próximo Caso
              </button>
            </div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA 3: FINAL
      // ------------------------------------------------------------------------
      if (gameState === 'complete') {
        return (
          <div className="min-h-screen detective-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <div className="bg-slate-800/90 backdrop-blur-sm p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col items-center text-center z-10 max-w-lg w-full border-4 border-amber-500">
              <div className="text-8xl mb-4 pop-anim">🎖️</div>
              <h1 className="text-5xl font-black text-white mb-2 uppercase">
                Mestre Detetive!
              </h1>
              <p className="text-slate-300 mb-6 text-xl font-bold">Você resolveu todos os mistérios da ortografia!</p>

              <div className="bg-slate-900 border-4 border-slate-700 rounded-3xl p-6 mb-8 w-full flex flex-col items-center">
                <span className="text-slate-400 font-bold uppercase mb-2">Lupas Coletadas</span>
                <div className="flex items-center text-6xl font-black text-amber-500">
                  <span className="mr-4">🔍</span> x{stars}
                </div>
              </div>

              <button
                onClick={startGame}
                className="w-full py-5 px-8 bg-emerald-600 hover:bg-emerald-500 text-white rounded-3xl text-2xl font-black transition-all transform hover:scale-105 shadow-[0_8px_0_rgb(5,150,105)] hover:translate-y-1 active:shadow-none active:translate-y-2 uppercase"
              >
                Novo Caso
              </button>
            </div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA 2: JOGABILIDADE (Múltiplas Mecânicas)
      // ------------------------------------------------------------------------
      return (
        <div className="min-h-screen w-full flex flex-col relative detective-bg text-slate-100">

          {/* CABEÇALHO */}
          <div className="w-full flex justify-end items-center p-6 z-10 bg-slate-900/90 backdrop-blur-md shadow-xl rounded-b-3xl border-b-2 border-slate-700">
            <button aria-label="Voltar" title="Voltar" onClick={() => setGameState('trackSelect')} className="hy-back-btn">← Voltar</button>


            <div className="flex items-center text-3xl font-black text-amber-500 drop-shadow-md">
              <span className="mr-2">x{stars}</span>
              <span className="pop-anim">🔍</span>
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
