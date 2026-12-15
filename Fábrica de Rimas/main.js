if (window.HY && window.HY.stars) HY.stars.init('fabrica-rimas');

const { useState, useEffect } = React;

    // --- DADOS DO JOGO: gerados dinamicamente de utils/words.js ---
    // LEGADO (desativado em 15/12/2026): gerador compartilhado. O desafio "intruso" (QUAL NÃO RIMA COM AS
    // OUTRAS?) usava o emoji da palavra sem rima como figura (ex.: papagaio com a opção PÁSSARO) e não tinha
    // relação com a figura; e os distratores de "match" podiam rimar com o alvo. Mantido só como fallback.
    const LEVELS_LEGACY = (function() {
      var banco = window.HYWords || [];
      return window.HY && window.HY.challenges
        ? window.HY.challenges.buildLevels('rimas', banco, 12)
        : [];
    })();

    // --- NOVO GERADOR (15/12/2026): rima de verdade, figura = nome escrito ---
    // Mecânica: figura + NOME dela escrito (maiúsculas) e a pergunta "QUAL PALAVRA RIMA COM [NOME]?".
    // Exatamente 1 opção rima com o nome (mesma terminação a partir da vogal tônica); as demais não rimam.
    const RIMA = (function() {
      var VOG = 'aeiouáéíóúâêôãõà';
      function ehV(c) { return VOG.indexOf(c) >= 0; }
      // Chave de rima: terminação sonora a partir da vogal tônica. null = não tratada (fica fora do jogo).
      function chave(palavra) {
        var w = String(palavra).toLowerCase();
        if (/(ão|ões|ãos)$/.test(w)) return 'ao';
        var ac = w.search(/[áéíóúâêôà]/);
        if (ac >= 0) return w.slice(ac);
        if (/[ms]$/.test(w) || /x$/.test(w)) return null;       // tonicidade ambígua
        var fim = w.length - 1;
        if (!ehV(w[fim])) {                                      // oxítona em consoante (amor, falar, feliz)
          var k0 = fim; while (k0 >= 0 && !ehV(w[k0])) k0--;
          if (k0 < 0) return null;
          var k1 = k0; while (k1 >= 0 && ehV(w[k1])) k1--;
          return w.slice(k1 + 1);
        }
        var i = fim; while (i >= 0 && ehV(w[i])) i--;
        var iniFinal = i + 1;
        if (w.slice(iniFinal) === 'ua') return 'ua';              // lua, rua
        if (w.length - iniFinal === 1 && /[iu]/.test(w[fim])) return null;
        var j = iniFinal - 1; while (j >= 0 && !ehV(w[j])) j--;
        if (j < 0) return null;
        var k = j; while (k >= 0 && ehV(w[k])) k--;
        return w.slice(k + 1);
      }
      // Fora do jogo: pouco conhecidas para o 1º-3º ano
      var OBSCURAS = { 'DATO': 1, 'NATO': 1, 'FATO': 1, 'PUA': 1, 'AFOGO': 1, 'DIÁLOGO': 1, 'GOLA': 1, 'RATA': 1,
        'BARRACO': 1, 'TRAIÇÃO': 1, 'SOLUÇÃO': 1, 'PISTOLA': 1, 'EMOÇÃO': 1, 'PAIXÃO': 1, 'FUNÇÃO': 1, 'PORÇÃO': 1,
        'VULCÃO': 1, 'BICICLETA': 1, 'ESPECÍFICO': 1, 'CIENTÍFICO': 1 };
      // Figuras claras (PNG bate com o nome). Os conflitos são palavras que dividem o mesmo emoji/PNG
      // (a camada visual escolheria a figura pela palavra vizinha) e por isso nunca entram como opção.
      // Figuras inequívocas: um único nome óbvio para a criança. Descartadas por ambiguidade (15/12/2026):
      // RATO (camundongo), SAPATO (tênis), PANELA (cozinha), LUA (noite), CORAÇÃO (amor), AVIÃO (viajar),
      // PATA (pegada), CANELA (pote), além de aves genéricas (papagaio/pássaro/arara).
      var FIGURAS = {
        'GATO': [], 'PATO': [], 'VACA': [], 'MACACO': [], 'BOLA': ['PÊNALTI'], 'FACA': [],
        'LATA': [], 'ESCOLA': [], 'VELA': [], 'COLA': [], 'GALINHA': [], 'LUVA': [], 'CHUVA': [],
        'ESTRELA': [], 'MÃO': [], 'PÃO': [], 'BURACO': [], 'PENTE': [], 'MOLA': [], 'JANELA': []
      };
      // Limite de letras por trilha (0-based): 1º ano 4-5, 2º ano 5-6, 3º ano 6-7 (alvo); respostas/distratores +1.
      var CAP = [4, 4, 4, 4, 5, 5, 6, 6, 6, 6, 7, 7];
      function embaralhar(a) {
        var b = a.slice();
        for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; }
        return b;
      }
      function fim(p, n) { return p.toLowerCase().slice(-n); }
      return { chave: chave, OBSCURAS: OBSCURAS, FIGURAS: FIGURAS, CAP: CAP, embaralhar: embaralhar, fim: fim };
    })();

    function construirNiveisRima(banco, trilhas) {
      var R = RIMA;
      var porPalavra = {};
      banco.forEach(function(w) { porPalavra[w.palavra] = w; });
      // pool de palavras utilizáveis (texto simples, com chave de rima, fora das obscuras)
      var pool = banco.filter(function(w) {
        return R.chave(w.palavra) && !R.OBSCURAS[w.palavra] && w.palavra.indexOf(' ') < 0;
      }).map(function(w) { return { p: w.palavra, k: R.chave(w.palavra), e: w.emoji, n: w.palavra.length }; });
      var alvosFigura = Object.keys(R.FIGURAS).filter(function(p) { return porPalavra[p] && R.chave(p); });
      var usados = {};

      function candidatosResposta(alvo, t) {
        var cap = R.CAP[t];
        var k = R.chave(alvo);
        var conf = R.FIGURAS[alvo] || [];
        return pool.filter(function(o) {
          return o.p !== alvo && o.k === k && o.n <= cap + 1 && o.n >= 3 && conf.indexOf(o.p) < 0 && o.e !== porPalavra[alvo].emoji;
        });
      }
      function distratores(alvo, resposta, qtd, t) {
        var cap = R.CAP[t];
        var k = R.chave(alvo);
        var conf = R.FIGURAS[alvo] || [];
        var primeiroAno = t < 4;
        var cand = R.embaralhar(pool.filter(function(o) {
          if (o.k === k || o.p === alvo || o.p === resposta) return false;
          if (o.n > cap + 1 || o.n < 3) return false;
          if (conf.indexOf(o.p) >= 0 || o.e === porPalavra[alvo].emoji) return false;
          // terminação visualmente diferente do alvo e da resposta (1º ano: 2 letras; demais: 3 letras)
          var n = primeiroAno ? 2 : 3;
          if (t >= 8 && o.n > n) n = 2; // 3º ano: aceita distratores com final parecido, mas de som diferente
          if (R.fim(o.p, n) === R.fim(alvo, n) || R.fim(o.p, n) === R.fim(resposta, n)) return false;
          return true;
        }));
        var out = [], ks = {};
        cand.forEach(function(o) {
          if (out.length >= qtd || ks[o.k]) return;
          ks[o.k] = true; out.push(o.p);
        });
        return out.length === qtd ? out : null;
      }
      function figura(alvo, t, nOpcoes, oculto) {
        var rs = R.embaralhar(candidatosResposta(alvo, t));
        for (var i = 0; i < rs.length; i++) {
          var d = distratores(alvo, rs[i].p, nOpcoes - 1, t);
          if (d) {
            return {
              type: 'match', target: alvo, answer: rs[i].p,
              options: R.embaralhar([rs[i].p].concat(d)),
              emoji: porPalavra[alvo].emoji,
              figura: true, ocultar: !!oculto,
              instruction: 'Qual palavra RIMA com ' + alvo + '?'
            };
          }
        }
        return null;
      }
      function ligar(t, ja) {
        var cap = R.CAP[t] + 1;
        var fam = {};
        pool.forEach(function(o) { if (o.n <= cap && o.n >= 3) (fam[o.k] = fam[o.k] || []).push(o); });
        var chaves = R.embaralhar(Object.keys(fam).filter(function(k) { return fam[k].length >= 2; }));
        var esc = [], fins = {};
        chaves.forEach(function(k) {
          if (esc.length >= 3) return;
          var par = R.embaralhar(fam[k]).filter(function(o) { return !ja[o.p]; });
          if (par.length < 2) return;
          var f2 = R.fim(par[0].p, 2);
          if (fins[f2] || fins[R.fim(par[1].p, 2)]) return; // famílias de final bem distinto
          fins[f2] = fins[R.fim(par[1].p, 2)] = true;
          esc.push([par[0].p, par[1].p]);
        });
        if (esc.length < 3) return null;
        var matches = {}, esq = [], dir = [];
        esc.forEach(function(par) { matches[par[0]] = par[1]; esq.push(par[0]); dir.push(par[1]); ja[par[0]] = ja[par[1]] = true; });
        return {
          type: 'connect', leftWords: esq, rightWords: R.embaralhar(dir), matches: matches,
          emoji: '🏭', instruction: 'Ligue os pares que rimam!'
        };
      }

      var niveis = [];
      for (var t = 0; t < trilhas; t++) {
        var cap = R.CAP[t];
        var elegiveis = alvosFigura.filter(function(p) { return p.length <= cap && candidatosResposta(p, t).length; });
        var novos = R.embaralhar(elegiveis.filter(function(p) { return !usados[p]; }));
        var velhos = R.embaralhar(elegiveis.filter(function(p) { return usados[p]; }));
        var alvos = novos.concat(velhos);
        var ja = {}, trilha = [];
        var ordem = [3, 3, 'c', 4, 4];
        for (var s = 0; s < ordem.length; s++) {
          if (ordem[s] === 'c') { trilha.push(ligar(t, ja)); continue; }
          var nv = null;
          while (alvos.length && !nv) {
            var a = alvos.shift();
            nv = figura(a, t, ordem[s], s >= 3); // 4º e 5º desafios escondem o nome até o acerto
            if (nv && s >= 3) nv.instruction = 'Qual palavra RIMA com a figura?';
            if (nv) usados[a] = true;
          }
          trilha.push(nv);
        }
        if (trilha.some(function(x) { return !x; })) return null;
        trilha.forEach(function(x) { niveis.push(x); });
      }
      return niveis.map(function(l, i) { return Object.assign({}, l, { id: i + 1 }); });
    }

    const LEVELS = (function() {
      var novo = null;
      try { novo = construirNiveisRima(window.HYWords || [], 12); } catch (e) { novo = null; }
      return novo && novo.length === 60 ? novo : LEVELS_LEGACY;
    })();
    window.HY_RIMA_LEVELS = LEVELS; // inspeção/teste
    window.HY_RIMA_BUILD = function() { return construirNiveisRima(window.HYWords || [], 12); };
    window.HY_RIMA_CHAVE = RIMA.chave;


    function App() {
      // Estados globais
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

      // Estados interativos
      const [draggedOption, setDraggedOption] = useState(null);
      const [isSuccess, setIsSuccess] = useState(false);
      const [shakeWrong, setShakeWrong] = useState(null);
      const [wrongAnswers, setWrongAnswers] = useState([]);

      // Estados para a mecânica de "Ligar Pontos"
      const [selectedLeft, setSelectedLeft] = useState(null);
      const [solvedPairs, setSolvedPairs] = useState([]);

      const level = LEVELS[currentPhaseIndex];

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
        HY.score.startChallenge();
      };

      // Função genérica de vitória
      const handleWin = () => {
        HY.playWin();
        HY.score.correct();
        setIsSuccess(true);
        setStars(prev => prev + 1);
        setTimeout(() => {
          const phaseInTrack = currentPhaseIndex - currentTrack * 5;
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

      // Lógica de Validação: Match, Intruder, Sentence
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

      // Lógica de Validação: Ligar Pontos
      const handleConnectRight = (rightWord) => {
        if (!selectedLeft) {
          alert("Escolha primeiro uma palavra da coluna da esquerda!");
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

      // --- Drag & Drop Handlers ---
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

      // ------------------------------------------------------------------------
      // TELA 1: CAPA
      // ------------------------------------------------------------------------
      if (gameState === 'cover') {
        return (
          <div className="min-h-screen factory-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <a href="../index.html" className="hy-back-link absolute top-4 left-4 text-orange-200 hover:text-orange-400 font-bold bg-slate-800/80 hover:bg-slate-700 px-4 py-2 rounded-full transition-colors z-20 border-2 border-orange-400">◀ Voltar</a>
            {/* Decoração Industrial */}
            <div className="absolute top-10 left-10 text-6xl opacity-30 gear-anim">⚙️</div>
            <div className="absolute top-32 right-10 text-7xl opacity-30 gear-anim-reverse" style={{animationDelay: '1s'}}>⚙️</div>
            <div className="absolute bottom-10 left-20 text-6xl opacity-30 gear-anim" style={{animationDelay: '2s'}}>🔩</div>
            <div className="absolute bottom-32 right-32 text-4xl opacity-30 gear-anim-reverse" style={{animationDelay: '0.5s'}}>🔧</div>

            <div className="bg-slate-800/80 backdrop-blur-md p-10 rounded-[3rem] shadow-[0_0_50px_rgba(249,115,22,0.3)] flex flex-col items-center text-center z-10 max-w-xl w-full border-4 border-slate-600 mb-10">
              <div className="text-8xl mb-4">🏭</div>
              <h1 className="text-5xl font-black text-slate-100 mb-2 tracking-tight uppercase drop-shadow-lg">
                Fábrica de<br/><span className="text-5xl text-orange-400">Rimas</span>
              </h1>
              <p className="text-slate-300 mb-8 text-xl font-bold px-4 drop-shadow-md">
                Entre na linha de montagem e junte as palavras que terminam com o mesmo som!
              </p>

              <button
                onClick={() => setGameState('trackSelect')}
                className="w-full py-5 px-8 bg-orange-500 hover:bg-orange-600 text-white rounded-3xl text-3xl font-black transition-all transform hover:scale-105 shadow-[0_8px_0_rgb(194,65,12)] hover:translate-y-1 active:shadow-none active:translate-y-2 uppercase"
              >
                Escolher Trilha
              </button>
            </div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA 2: SELEÇÃO DE TRILHA
      // ------------------------------------------------------------------------
      if (gameState === 'trackSelect') {
        return (
          <div className="min-h-screen factory-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <button onClick={() => setGameState('cover')} className="hy-back-link absolute top-4 left-4 text-orange-200 hover:text-orange-400 font-bold bg-slate-800/80 hover:bg-slate-700 px-4 py-2 rounded-full transition-colors z-20 border-2 border-orange-400">← Voltar</button>
            <h2 className="text-4xl font-black text-white mb-8 uppercase">Escolha a Trilha</h2>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-4 w-full max-w-2xl">
              {Array.from({length: 12}, (_, i) => {
                const locked = i + 1 > unlockedTracks;
                return (
                  <button
                    key={i}
                    disabled={locked}
                    onClick={() => startTrack(i)}
                    className={`aspect-square rounded-3xl flex flex-col items-center justify-center text-2xl font-black border-4 transition-all ${locked ? 'bg-slate-700 border-slate-600 opacity-50' : 'bg-orange-500 border-orange-300 hover:-translate-y-2 shadow-xl text-white'}`}
                  >
                    {locked ? '🔒' : <><span>{i + 1}</span><span className="text-sm">⚙️</span><span style={{color:'#fbbf24',fontSize:'0.9rem'}}>{'★'.repeat(window.HY && window.HY.stars ? HY.stars.getStars(i) : 0)}{'☆'.repeat(3 - (window.HY && window.HY.stars ? HY.stars.getStars(i) : 0))}</span></>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA 3: TRILHA CONCLUÍDA
      // ------------------------------------------------------------------------
      if (gameState === 'trackComplete') {
        return (
          <div className="min-h-screen factory-bg flex flex-col items-center justify-center p-4">
            <div className="bg-slate-800/90 p-10 rounded-[3rem] border-4 border-orange-400 flex flex-col items-center text-center max-w-lg w-full">
              <div className="text-8xl mb-4">🏭</div>
              <h1 className="text-4xl font-black text-white mb-2">Trilha {currentTrack + 1} Concluída!</h1>
              <p className="text-slate-300 mb-6 text-xl">Você fabricou {stars} rimas!</p>
              <div className="flex gap-4 w-full">
                <button onClick={() => setGameState('trackSelect')} className="flex-1 py-4 bg-slate-700 text-white rounded-3xl text-xl font-black">Trilhas</button>
                {currentTrack + 1 < 12 && <button onClick={() => startTrack(currentTrack + 1)} className="flex-1 py-4 bg-orange-500 text-white rounded-3xl text-xl font-black">Próxima!</button>}
              </div>
            </div>
          </div>
        );
      }

      // ------------------------------------------------------------------------
      // TELA 2: JOGABILIDADE (Múltiplas Mecânicas)
      // ------------------------------------------------------------------------
      return (
        <div className="min-h-screen w-full flex flex-col relative factory-bg text-white">

          {/* CABEÇALHO */}
          <div className="w-full flex justify-between items-center p-6 z-10 bg-slate-900/50 backdrop-blur-sm shadow-lg rounded-b-3xl border-b border-slate-700">
            <button aria-label="Voltar" title="Voltar" onClick={() => setGameState('trackSelect')} className="hy-back-btn">← Voltar</button>
            <div className="flex flex-col">
            </div>

            <div className="flex items-center text-3xl font-black text-amber-400 drop-shadow-md">
              <span className="mr-2">x{stars}</span>
              <span className="gear-anim">⚙️</span>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-4 z-10 w-full max-w-8xl mx-auto">
            {level.ocultar && isSuccess ? (
              // Revela o nome da figura só depois do acerto, destacando a terminação que rima.
              <span className="hy-instruction pop-anim text-2xl md:text-3xl font-black uppercase text-violet-200 drop-shadow-md mb-8">
                {[level.target, level.answer].map((pal, ix) => {
                  const k = (window.HY_RIMA_CHAVE(pal) || '').length;
                  return (
                    <span key={ix}>
                      {ix === 1 ? ' RIMA COM ' : ''}
                      {k ? pal.slice(0, pal.length - k) : pal}<span className="text-amber-400 underline">{k ? pal.slice(pal.length - k) : ''}</span>
                    </span>
                  );
                })}
              </span>
            ) : (
              <span className="hy-instruction text-2xl md:text-3xl font-black uppercase text-violet-200 drop-shadow-md mb-8">{level.instruction}</span>
            )}
            {level.type === 'match' && (
              <HYChallenges.Match
                layout="split"
                tone="dark"
                touchDrag
                dropHint={<>Arraste a<br/>palavra aqui!</>}
                level={level.ocultar && !isSuccess ? Object.assign({}, level, { target: '?' }) : level}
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
