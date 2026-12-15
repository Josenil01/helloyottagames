window.HYChallenges = window.HYChallenges || {};

/* Arrastar com Pointer Events (mouse, toque e caneta). O drag and drop nativo do HTML5 não
 * dispara em telas de toque. Uso: const pd = HYChallenges.usePointerDrag(ativo, aoSoltar);
 * ref={pd.dropRef} na zona de soltar, {...pd.bind(opcao, desabilitado)} em cada opção e
 * {pd.renderGhost()} uma vez no componente. Toque/clique sem arrastar continua sendo clique. */
window.HYChallenges.usePointerDrag = function(enabled, onDropAnswer) {
  const dropRef = React.useRef(null);
  const info = React.useRef(null);
  const suppressClick = React.useRef(false);
  const [ghost, setGhost] = React.useState(null);

  const overZone = (x, y) => {
    const el = dropRef.current;
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const bind = (opt, disabled) => (!enabled || disabled) ? {} : {
    draggable: false,
    style: { touchAction: 'none' },
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      info.current = { opt, sx: e.clientX, sy: e.clientY, active: false, id: e.pointerId };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    },
    onPointerMove: (e) => {
      const d = info.current;
      if (!d || d.id !== e.pointerId) return;
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
        d.active = true;
      }
      setGhost({ opt: d.opt, x: e.clientX, y: e.clientY, over: overZone(e.clientX, e.clientY) });
    },
    onPointerUp: (e) => {
      const d = info.current;
      info.current = null;
      if (!d || !d.active) return;
      suppressClick.current = true;
      setTimeout(() => { suppressClick.current = false; }, 0);
      setGhost(null);
      if (overZone(e.clientX, e.clientY)) onDropAnswer(d.opt);
    },
    onPointerCancel: () => { info.current = null; setGhost(null); },
    onClickCapture: (e) => {
      if (suppressClick.current) { suppressClick.current = false; e.stopPropagation(); e.preventDefault(); }
    }
  };

  // Portal no body: o fantasma segue o dedo mesmo com transform nos contêineres do jogo.
  const renderGhost = () => ghost ? ReactDOM.createPortal(
    <div
      style={{ position: 'fixed', left: ghost.x, top: ghost.y, transform: 'translate(-50%, -60%) rotate(-3deg)', pointerEvents: 'none', zIndex: 9999 }}
      className={`px-5 py-3 rounded-2xl border-b-8 shadow-2xl font-black uppercase whitespace-nowrap text-xl md:text-3xl ${ghost.over ? 'bg-emerald-400 border-emerald-700 text-white' : 'bg-amber-400 border-amber-700 text-slate-900'}`}
    >
      {ghost.opt}
    </div>,
    document.body
  ) : null;

  return { dropRef, ghost, bind, renderGhost };
};

window.HYChallenges.Match = function({ level, isSuccess, shakeWrong, wrongAnswers, onAnswer, onDragStart, onDragOver, onDrop, layout, touchDrag, tone, dropHint }) {
  // touchDrag (opcional): arrastar também por toque (Pointer Events). Sem ele: HTML5 drag and drop.
  const pd = window.HYChallenges.usePointerDrag(!!touchDrag, onAnswer);
  // layout="split" (opcional): no desktop (lg), figura + palavra = resposta à esquerda e
  // alternativas empilhadas à direita. Abaixo de lg: figura grande no topo, palavra = resposta
  // e as alternativas numa linha. Quadro azul da figura em todas as resoluções. Sem layout: inalterado.
  if (layout === 'split') {
    // Fonte do mobile/tablet proporcional ao tamanho das palavras da questão (curtas = maiores).
    const wordLen = Math.max(String(level.target).length, String(level.answer).length);
    // Valor antigo (fixo por faixa, estourava a caixa com palavras como COMEÇAR/DESCER):
    // const wordSize = wordLen <= 6 ? 'text-[clamp(1.5rem,7vw,3.5rem)]' : wordLen <= 8 ? 'text-[clamp(1.35rem,6vw,3.5rem)]' : 'text-[clamp(1.2rem,5vw,3.5rem)]';
    // Fonte responsiva proporcional ao comprimento; a palavra nunca quebra (nowrap) e cabe na caixa.
    const wordSize = wordLen <= 5 ? 'text-[clamp(1.3rem,6vw,3.2rem)]' : wordLen <= 6 ? 'text-[clamp(1.2rem,5.2vw,3rem)]' : wordLen <= 8 ? 'text-[clamp(1rem,4.2vw,2.6rem)]' : 'text-[clamp(0.85rem,3.4vw,2.2rem)]';
    const wordSizeLg = wordLen <= 5 ? 'lg:text-[clamp(2rem,2.4vw,3.6rem)]' : wordLen <= 6 ? 'lg:text-[clamp(1.8rem,2.1vw,3.2rem)]' : wordLen <= 8 ? 'lg:text-[clamp(1.5rem,1.8vw,2.7rem)]' : 'lg:text-[clamp(1.25rem,1.5vw,2.2rem)]';
    const optLen = Math.max(...level.options.map(o => String(o).length));
    // tone="dark" (opcional): painéis e "=" para jogos de fundo escuro.
    const panel = tone === 'dark' ? 'lg:bg-white/10 lg:border-2 lg:border-white/10' : 'lg:bg-white/40';
    const equalsColor = tone === 'dark' ? 'text-slate-300' : 'text-slate-500';
    const optSize = optLen <= 6 ? 'text-[clamp(0.95rem,4.6vw,2rem)]' : optLen <= 8 ? 'text-[clamp(0.85rem,3.8vw,2rem)]' : 'text-[clamp(0.7rem,3vw,2rem)]';
    return (
      <div className="w-full max-w-6xl flex flex-col items-center lg:max-w-[94vw] lg:h-[clamp(26rem,calc(100vh-12.5rem),88vh)] lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-[clamp(1.5rem,2.2vw,3rem)] lg:items-stretch">

        {/* Coluna esquerda: figura e palavra = resposta */}
        <div className="flex flex-col items-center w-full gap-[clamp(1rem,2.5vh,2rem)] mb-[clamp(1rem,2.5vh,2rem)] lg:mb-0 lg:min-h-0">

          {/* Figura em destaque: quadro azul em todas as resoluções; no desktop preenche a coluna */}
          <div className="w-full h-[clamp(11rem,36vh,26rem)] lg:h-auto lg:flex-1 lg:min-h-0 flex items-center justify-center bg-gradient-to-b from-sky-200 to-sky-50 rounded-[2rem] border-4 border-white shadow-xl">
            <span className="inline-block leading-none text-[clamp(6rem,24vh,15rem)] lg:text-[clamp(8rem,30vh,26rem)] pop-anim drop-shadow-xl">{level.emoji}</span>
          </div>

          {/* Palavra = zona de soltar */}
          <div className={`flex flex-row items-center justify-center w-full gap-2 md:gap-6 ${panel} lg:rounded-[2rem] lg:p-[clamp(1rem,2.2vh,2rem)]`}>
            <div className="shrink-0 bg-slate-800 rounded-[1.5rem] md:rounded-[2rem] border-4 border-slate-600 px-[clamp(0.75rem,3.5vw,3rem)] py-[clamp(0.6rem,2vh,1.5rem)] lg:px-[clamp(0.9rem,1.2vw,2rem)] lg:py-[clamp(1.25rem,3vh,2.5rem)] shadow-xl text-center relative flex items-center justify-center">
              <span className={`${wordSize} ${wordSizeLg} font-black text-white tracking-normal relative z-10 whitespace-nowrap`}>
                {level.target}
              </span>
            </div>

            <div className={`text-3xl md:text-5xl font-black ${equalsColor}`}>=</div>

            <div
              className={`rounded-[1.5rem] md:rounded-[2rem] border-4 px-3 md:px-8 lg:px-4 min-w-[clamp(6.5rem,28vw,16rem)] lg:min-w-[clamp(7rem,8vw,14rem)] min-w-0 h-[clamp(4.5rem,11vh,8rem)] lg:h-[clamp(7rem,15vh,12rem)] shadow-xl flex items-center justify-center transition-all ${
                isSuccess
                  ? 'bg-emerald-600 border-emerald-400 pop-anim shadow-[0_0_30px_rgba(16,185,129,0.5)] text-white'
                  : 'bg-slate-900/50 border-amber-500 border-dashed backdrop-blur-sm text-amber-500'
              } ${shakeWrong ? 'shake-anim border-red-500 bg-red-900/80' : ''} ${pd.ghost && pd.ghost.over ? 'ring-8 ring-sky-300 scale-105' : ''}`}
              ref={pd.dropRef}
              onDragOver={onDragOver}
              onDrop={onDrop}
            >
              {isSuccess ? (
                <span className={`${wordSize} ${wordSizeLg} font-black drop-shadow-md whitespace-nowrap`}>
                  {level.answer}
                </span>
              ) : (
                <span className="opacity-60 text-[clamp(0.75rem,3.2vw,1.25rem)] lg:text-[clamp(0.9rem,1.1vw,1.5rem)] font-black animate-pulse uppercase text-center px-2 whitespace-nowrap">
                  {dropHint || <>Arraste a<br/>letra aqui!</>}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Alternativas: uma linha no mobile/tablet; coluna à direita, empilhadas, no desktop */}
        <div className={`flex flex-nowrap justify-center gap-2 md:gap-4 w-full lg:flex-col lg:flex-nowrap lg:justify-center lg:min-h-0 lg:gap-[clamp(1rem,3vh,2.5rem)] ${panel} lg:rounded-[2rem] lg:p-[clamp(1.25rem,2vw,2.5rem)]`}>
          {level.options.map((opt, i) => {
            const isWrong = wrongAnswers.includes(opt);
            let btnClass = "bg-amber-500 hover:bg-amber-400 border-b-8 border-amber-700 text-slate-900 cursor-grab active:cursor-grabbing hover:-translate-y-2";

            if (isWrong) {
              btnClass = "bg-slate-700 border-b-8 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed transform translate-y-2";
            } else if (isSuccess) {
              btnClass = "bg-amber-500 opacity-0 pointer-events-none";
            }

            return (
              <button
                key={i}
                draggable={!isWrong && !isSuccess}
                onDragStart={(e) => onDragStart(e, opt)}
                onClick={() => onAnswer(opt)}
                disabled={isWrong || isSuccess}
                {...pd.bind(opt, isWrong || isSuccess)}
                className={`${pd.ghost && pd.ghost.opt === opt ? 'opacity-40' : ''} flex-auto min-w-0 px-1.5 py-[clamp(0.6rem,1.8vh,1.25rem)] md:px-5 lg:w-full lg:flex-1 lg:max-h-[19vh] lg:min-h-[4.5rem] lg:px-6 lg:py-0 rounded-2xl md:rounded-[2rem] flex items-center justify-center transition-all duration-300 shadow-xl ${btnClass} ${shakeWrong === opt ? 'shake-anim' : ''}`}
              >
                <span className={`${optSize} lg:text-[clamp(1.6rem,2.1vw,3rem)] font-black tracking-normal md:tracking-wider uppercase whitespace-nowrap`} style={isWrong || isSuccess ? undefined : { color: '#0f172a' }}>
                  {opt}
                </span>
              </button>
            );
          })}
        </div>
        {pd.renderGhost()}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex flex-col items-center mb-12 w-full">
        {/* Emoji do Nível */}
        <div className="text-6xl mb-4 pop-anim drop-shadow-xl">{level.emoji}</div>

        {/* Container das Caixas e Sinal de Igual (Lado a Lado / Largura Total) */}
        <div className="flex flex-row items-center justify-center w-full gap-4 md:gap-6">

          {/* Caixa do Alvo - Largura dinâmica adaptada ao texto */}
          <div className="bg-slate-800 rounded-[2rem] border-4 border-slate-600 px-8 py-6 md:px-12 md:py-8 shadow-xl text-center relative flex items-center justify-center">
            <span className="text-4xl md:text-6xl font-black text-white tracking-normal md:tracking-wider relative z-10 whitespace-nowrap">
              {level.target}
            </span>
          </div>

          {/* Sinal de Igual */}
          <div className="text-4xl md:text-5xl font-black text-slate-500">=</div>

          {/* Zona de Soltar (Drop Zone) - Largura dinâmica adaptada à resposta */}
          <div
            className={`rounded-[2rem] border-4 px-8 md:px-12 min-w-[12rem] md:min-w-[16rem] h-32 md:h-40 shadow-xl flex items-center justify-center transition-all ${
              isSuccess
                ? 'bg-emerald-600 border-emerald-400 pop-anim shadow-[0_0_30px_rgba(16,185,129,0.5)] text-white'
                : 'bg-slate-900/50 border-amber-500 border-dashed backdrop-blur-sm text-amber-500'
            } ${shakeWrong ? 'shake-anim border-red-500 bg-red-900/80' : ''}`}
            onDragOver={onDragOver}
            onDrop={onDrop}
          >
            {isSuccess ? (
              <span className="text-4xl md:text-6xl font-black drop-shadow-md whitespace-nowrap">
                {level.answer}
              </span>
            ) : (
              <span className="opacity-60 text-lg md:text-xl font-black animate-pulse uppercase text-center px-2 whitespace-nowrap">
                {dropHint || <>Arraste a<br/>letra aqui!</>}
              </span>
            )}
          </div>

        </div>
      </div>

      {/* Botões de Opções - Largura dinâmica adaptada a cada palavra */}
      <div className="flex flex-wrap justify-center gap-4 md:gap-6 w-full">
        {level.options.map((opt, i) => {
          const isWrong = wrongAnswers.includes(opt);
          let btnClass = "bg-amber-500 hover:bg-amber-400 border-b-8 border-amber-700 text-slate-900 cursor-grab active:cursor-grabbing hover:-translate-y-2";

          if (isWrong) {
            btnClass = "bg-slate-700 border-b-8 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed transform translate-y-2";
          } else if (isSuccess) {
            btnClass = "bg-amber-500 opacity-0 pointer-events-none";
          }

          return (
            <button
              key={i}
              draggable={!isWrong && !isSuccess}
              onDragStart={(e) => onDragStart(e, opt)}
              onClick={() => onAnswer(opt)}
              disabled={isWrong || isSuccess}
              className={`px-6 py-4 md:px-10 md:py-6 min-w-fit rounded-2xl md:rounded-[2rem] flex items-center justify-center transition-all duration-300 shadow-xl ${btnClass} ${shakeWrong === opt ? 'shake-anim' : ''}`}
            >
              <span className="text-3xl md:text-5xl font-black tracking-widest uppercase whitespace-nowrap">
                {opt}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
