window.HYChallenges = window.HYChallenges || {};

window.HYChallenges.Connect = function({ level, shakeWrong, solvedPairs, selectedLeft, onSelectLeft, onConnectRight, layout, touchDrag }) {
  // touchDrag (opcional): segurar a palavra da esquerda e arrastar a linha até a da direita
  // (Pointer Events: mouse e toque). Tocar/clicar sem arrastar continua funcionando.
  const areaRef = React.useRef(null);
  const dragRef = React.useRef(null);
  const suppressClick = React.useRef(false);
  const [live, setLive] = React.useState(null);
  // Handlers mais recentes: o jogo lê selectedLeft no render atual.
  const connectRef = React.useRef(onConnectRight); connectRef.current = onConnectRight;
  const selectRef = React.useRef(onSelectLeft); selectRef.current = onSelectLeft;
  const rightSolved = (word) => Object.keys(level.matches).some(l => level.matches[l] === word && solvedPairs.includes(l));
  const rightAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const btn = el && el.closest('[data-connect-right]');
    return btn ? btn.getAttribute('data-connect-right') : null;
  };
  const leftDrag = (word, isSolved) => (!touchDrag || isSolved) ? {} : {
    style: { touchAction: 'none' },
    onPointerDown: (e) => {
      if (e.button !== 0 || !areaRef.current) return;
      const a = areaRef.current.getBoundingClientRect();
      const r = e.currentTarget.getBoundingClientRect();
      dragRef.current = { word, id: e.pointerId, sx: e.clientX, sy: e.clientY, active: false, x1: r.right - a.left, y1: r.top + r.height / 2 - a.top };
      selectRef.current(word);
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    },
    onPointerMove: (e) => {
      const d = dragRef.current;
      if (!d || d.id !== e.pointerId) return;
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
        d.active = true;
      }
      const a = areaRef.current.getBoundingClientRect();
      const hover = rightAt(e.clientX, e.clientY);
      setLive({ x1: d.x1, y1: d.y1, x2: e.clientX - a.left, y2: e.clientY - a.top, hover: hover && !rightSolved(hover) ? hover : null });
    },
    onPointerUp: (e) => {
      const d = dragRef.current;
      dragRef.current = null;
      if (!d || !d.active) return;
      suppressClick.current = true;
      setTimeout(() => { suppressClick.current = false; }, 0);
      setLive(null);
      const target = rightAt(e.clientX, e.clientY);
      if (target && !rightSolved(target)) connectRef.current(target);
      else selectRef.current(null);
    },
    onPointerCancel: () => { dragRef.current = null; setLive(null); },
    onClickCapture: (e) => {
      if (suppressClick.current) { suppressClick.current = false; e.stopPropagation(); e.preventDefault(); }
    }
  };
  // layout="compact" (opcional): altura do quadro e das caixas acompanha a tela, para caber inteiro
  // em mobile e desktop, com menos espaço entre as caixas. Sem layout: classes originais.
  // As caixas seguem em justify-around: os centros ficam em 1/6, 1/2 e 5/6, como as linhas do SVG.
  const compact = layout === 'compact';
  // Compacto: no desktop (lg) figura à esquerda num quadro azul e as caixas de ligar à direita;
  // abaixo de lg, figura (quadro azul menor) em cima e caixas embaixo.
  const ui = compact ? {
    root: 'flex flex-col items-center w-full lg:max-w-[94vw] lg:h-[clamp(24rem,calc(100vh-12.5rem),50rem)] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-rows-1 lg:gap-[clamp(1.5rem,2.2vw,3rem)] lg:items-stretch',
    figure: 'w-full max-w-4xl h-[clamp(7rem,20vh,14rem)] lg:h-auto lg:max-w-none lg:min-h-0 mb-[clamp(0.75rem,2vh,1.25rem)] lg:mb-0 flex items-center justify-center bg-gradient-to-b from-sky-200 to-sky-50 rounded-[2rem] border-4 border-white shadow-xl',
    emoji: 'inline-block leading-none text-[clamp(4.5rem,15vh,9rem)] lg:text-[clamp(8rem,32vh,24rem)] pop-anim drop-shadow-xl',
    panel: 'bg-slate-800/90 p-[clamp(0.6rem,1.8vh,1.5rem)] md:px-6 rounded-[2rem] border-4 border-slate-600 shadow-2xl w-full max-w-4xl lg:max-w-none lg:min-h-0 lg:flex lg:flex-col relative',
    area: 'flex justify-between h-[clamp(12rem,30vh,22rem)] lg:h-auto lg:flex-1 lg:min-h-0 relative w-full',
    leftBtn: 'h-[clamp(3.25rem,8vh,5.5rem)] lg:h-[clamp(4rem,12vh,8.5rem)] rounded-2xl flex items-center justify-center px-1 md:px-4',
    leftText: 'text-[clamp(0.8rem,3.6vw,1.9rem)] font-black uppercase tracking-wide md:tracking-wider whitespace-nowrap',
    rightBtn: 'h-[clamp(3.25rem,8vh,5.5rem)] lg:h-[clamp(4rem,12vh,8.5rem)] rounded-2xl flex items-center justify-center px-1 md:px-4',
    rightText: 'text-[clamp(0.8rem,3.6vw,1.9rem)] font-black uppercase tracking-wide md:tracking-wider whitespace-nowrap'
  } : {
    emoji: 'text-[5rem] mb-4 pop-anim',
    panel: 'bg-slate-800/90 p-4 md:p-8 rounded-[3rem] border-4 border-slate-600 shadow-2xl w-full max-w-4xl relative',
    area: 'flex justify-between h-[360px] md:h-[420px] relative w-full',
    leftBtn: 'h-20 md:h-24 rounded-2xl flex items-center justify-center px-2 md:px-6',
    leftText: 'text-lg md:text-2xl lg:text-3xl font-black uppercase tracking-wider',
    rightBtn: 'h-20 md:h-24 rounded-2xl flex items-center justify-center px-1 md:px-4',
    rightText: 'text-base md:text-xl lg:text-3xl font-black uppercase tracking-wider'
  };
  return (
    <div className={compact ? ui.root : 'flex flex-col items-center w-full'}>
      {compact ? (
        <div className={ui.figure}>
          <span className={ui.emoji}>{level.emoji}</span>
        </div>
      ) : (
        <div className={ui.emoji}>{level.emoji}</div>
      )}

      <div className={ui.panel}>
        <div className={ui.area} ref={areaRef}>

          {/* Linha sendo arrastada (touchDrag) */}
          {live && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-[5]" style={{ overflow: 'visible' }}>
              <line x1={live.x1} y1={live.y1} x2={live.x2} y2={live.y2} stroke={live.hover ? '#10b981' : '#f59e0b'} strokeWidth="6" strokeLinecap="round" strokeDasharray={live.hover ? '' : '14 10'} />
              <circle cx={live.x1} cy={live.y1} r="8" fill="#d97706" />
              <circle cx={live.x2} cy={live.y2} r="10" fill={live.hover ? '#059669' : '#d97706'} />
            </svg>
          )}

          {/* Coluna da Esquerda */}
          <div className="flex flex-col justify-around w-[35%] z-10">
            {level.leftWords.map((word) => {
              const isSolved = solvedPairs.includes(word);
              const isSelected = selectedLeft === word;
              let btnClass = "bg-slate-700 hover:bg-slate-600 border-b-4 border-slate-800 text-slate-200 transition-all hover:-translate-y-1 shadow-md";
              if (isSolved) {
                btnClass = "bg-emerald-600 border-b-4 border-emerald-800 text-white opacity-90 cursor-default scale-105";
              } else if (isSelected) {
                btnClass = "bg-amber-500 border-b-4 border-amber-700 text-slate-900 ring-4 ring-amber-300 scale-105";
              }
              return (
                <button
                  key={`L-${word}`}
                  onClick={() => !isSolved && onSelectLeft(word)}
                  {...leftDrag(word, isSolved)}
                  className={`${ui.leftBtn} ${btnClass} ${touchDrag && !isSolved ? 'cursor-grab active:cursor-grabbing' : ''}`}
                >
                  <span className={ui.leftText}>{word}</span>
                </button>
              );
            })}
          </div>

          {/* SVG linhas */}
          <svg className="absolute top-0 bottom-0 left-[35%] w-[30%] h-full pointer-events-none z-0">
            {solvedPairs.map((leftWord) => {
              const rightWord = level.matches[leftWord];
              const leftIndex = level.leftWords.indexOf(leftWord);
              const rightIndex = level.rightWords.indexOf(rightWord);
              const y1 = ['16.66%', '50%', '83.33%'][leftIndex];
              const y2 = ['16.66%', '50%', '83.33%'][rightIndex];
              return (
                <g key={`line-${leftWord}`}>
                  <line x1="0%" y1={y1} x2="100%" y2={y2} stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" className="line-anim" />
                  <circle cx="0%" cy={y1} r="8" fill="#d97706" className="pop-anim" />
                  <circle cx="100%" cy={y2} r="8" fill="#d97706" className="pop-anim" />
                </g>
              );
            })}
          </svg>

          {/* Coluna da Direita */}
          <div className="flex flex-col justify-around w-[35%] z-10">
            {level.rightWords.map((word) => {
              const isSolved = Object.keys(level.matches).find(l => level.matches[l] === word && solvedPairs.includes(l));
              const isShaking = shakeWrong === word;
              let btnClass = "bg-slate-700 hover:bg-slate-600 border-b-4 border-slate-800 text-slate-200 transition-all hover:-translate-y-1 shadow-md";
              if (isSolved) {
                btnClass = "bg-emerald-600 border-b-4 border-emerald-800 text-white opacity-90 cursor-default scale-105";
              } else if (isShaking) {
                btnClass = "bg-red-600 border-b-4 border-red-800 text-white";
              }
              return (
                <button
                  key={`R-${word}`}
                  onClick={() => !isSolved && onConnectRight(word)}
                  data-connect-right={word}
                  className={`${ui.rightBtn} ${btnClass} ${isShaking ? 'shake-anim' : ''} ${live && live.hover === word ? 'ring-4 ring-emerald-300 scale-105' : ''}`}
                >
                  <span className={ui.rightText}>{word}</span>
                </button>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
};
