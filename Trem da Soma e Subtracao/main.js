HY.stars.init('trem-soma');

        // Critérios de filtragem por trilha — ajustar conforme demanda pedagógica
        const CRITERIOS = [
          function(c) { return c.op === '+' && c.valorMax <= 5  && c.unknown === 'answer'; }, // T1  Soma simples
          function(c) { return c.op === '+' && c.valorMax <= 8  && c.unknown === 'answer'; }, // T2  Soma até 8
          function(c) { return c.op === '+' && c.valorMax <= 10 && c.unknown === 'answer'; }, // T3  Soma até 10
          function(c) { return c.op === '+' && c.valorMax <= 15 && c.unknown === 'answer'; }, // T4  Soma maior
          function(c) { return c.op === '-' && c.valorMax <= 10 && c.unknown === 'answer'; }, // T5  Subtração simples
          function(c) { return c.op === '-' && c.valorMax <= 15 && c.unknown === 'answer'; }, // T6  Subtração média
          function(c) { return c.op === '-' && c.valorMax <= 20 && c.unknown === 'answer'; }, // T7  Subtração até 20
          function(c) { return c.op === '+' && c.valorMax <= 21 && c.unknown === 'answer'; }, // T8  Soma mista
          function(c) { return c.op === '+' && c.valorMax <= 25 && c.unknown === 'answer'; }, // T9  Soma maior
          function(c) { return c.op === '-' && c.valorMax <= 28 && c.unknown === 'answer'; }, // T10 Subtração maior
          function(c) { return c.op === '+' && c.valorMax > 20  && c.unknown === 'answer'; }, // T11 Soma avançada
          function(c) { return                 c.valorMax > 30  && c.unknown === 'answer'; }, // T12 Desafio máximo
        ];

        // Banco local de contas por trilha (substitui HY.rand.NUMEROS, que deixava trilhas com
        // menos de 5 itens -- utils/rand.js e compartilhado e nao foi alterado).
        // Cada faixa: op, lo/hi = intervalo de valorMax (soma: resultado; subtracao: minuendo).
        // 1o ano (T1-T4): somas ate 5, 8, 10 e 15; 2o/3o anos mantem a progressao anterior.
        const FAIXAS = [
          { op: '+', lo: 2,  hi: 5  },  // T1
          { op: '+', lo: 5,  hi: 8  },  // T2
          { op: '+', lo: 8,  hi: 10 },  // T3
          { op: '+', lo: 10, hi: 15 },  // T4
          { op: '-', lo: 4,  hi: 10 },  // T5
          { op: '-', lo: 10, hi: 15 },  // T6
          { op: '-', lo: 15, hi: 20 },  // T7
          { op: '+', lo: 15, hi: 21 },  // T8
          { op: '+', lo: 20, hi: 25 },  // T9
          { op: '-', lo: 20, hi: 28 },  // T10
          { op: '+', lo: 25, hi: 40 },  // T11
          { op: '*', lo: 31, hi: 50 },  // T12 mistura (+ e -)
        ];

        function buildPool(idx) {
          const f = FAIXAS[idx];
          const pool = [];
          for (let m = f.lo; m <= f.hi; m++) {
            for (let b = 1; b < m; b++) {
              const a = m - b;
              if (f.op === '+' || f.op === '*') {
                if (a >= b) pool.push({ n1: a, n2: b, op: '+', valorMax: m, unknown: 'answer' });
                else pool.push({ n1: a, n2: b, op: '+', valorMax: m, unknown: 'answer' });
              }
              if (f.op === '-' || f.op === '*') {
                // minuendo m, subtraendo b (1..m-1), resultado >= 1
                pool.push({ n1: m, n2: b, op: '-', valorMax: m, unknown: 'answer' });
              }
            }
          }
          return pool;
        }

        // Sorteia 5 contas distintas (sem repetir a mesma conta nem a mesma resposta quando possivel).
        function pickChallenges(idx) {
          const pool = HY.shuffle(buildPool(idx));
          const out = [];
          const usedKey = new Set();
          const usedAns = new Set();
          for (const c of pool) {
            const ans = c.op === '+' ? c.n1 + c.n2 : c.n1 - c.n2;
            const key = c.n1 + c.op + c.n2;
            if (usedKey.has(key) || usedAns.has(ans)) continue;
            usedKey.add(key); usedAns.add(ans); out.push(c);
            if (out.length === 5) return out;
          }
          // fallback: completa sem exigir respostas distintas
          for (const c of pool) {
            const key = c.n1 + c.op + c.n2;
            if (usedKey.has(key)) continue;
            usedKey.add(key); out.push(c);
            if (out.length === 5) break;
          }
          return out;
        }

        let trackChallenges = [];
        let pendingTimeout = null;  // setTimeout do fim de desafio (cancelado ao sair)
        let runToken = 0;           // invalida callbacks de animacao de uma rodada abandonada

        function stopGameTimers() {
          if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
          if (pendingTimeout) { clearTimeout(pendingTimeout); pendingTimeout = null; }
          stopTrainRun(); // cancela o requestAnimationFrame e os timeouts da corrida do trem
          runToken++;
          document.querySelectorAll('.flying-num').forEach(n => n.remove());
        }

        /* ================================================================
         * Nova dinamica (21/12/2026): o trem anda da esquerda para a direita
         * ate o desvio durante o tempo do desafio (CHALLENGE_SECONDS, o mesmo
         * prazo da antiga barra de tempo). Por padrao o desvio manda o trem
         * pelo ramo curvo para a boca do monstro. Acertar a conta antes de o
         * trem chegar ao desvio vira a alavanca: o trem segue reto e sai pela
         * direita (acerto). Errar conta HY.score.wrong e a crianca tenta de
         * novo enquanto o trem anda. Se o trem chega ao desvio sem acerto, o
         * monstro engole o trem (erro/tempo esgotado) e vem a proxima conta.
         * ================================================================ */
        const CHALLENGE_SECONDS = 30;           // mesmo prazo da barra antiga (timeLeft = 30), igual em todas as trilhas
        const ART = '../assets/image/Assets/';
        const SVGNS = 'http://www.w3.org/2000/svg';
        // Cena aberta (21/12/2026, 2a versao): ocupa toda a faixa abaixo do painel da conta, sem quadro.
        // O viewBox acompanha o tamanho da area (sem distorcer). Medidas dos PNGs em px:
        // tile 256x48 (topo do trilho y=3), desvio 512x220 (topo do trilho reto y=17,
        // ramo sai em x~120 e chega a y~179 na borda direita), alavanca 200x220 (pivo 100,150),
        // locomotiva 360x240 (rodas y=226), vagoes 300x220 (rodas y=199), monstro 600x560.
        const SCN = {
          K: 1.3,         // escala horizontal do tile e do desvio (paisagem)
          KY: 1.6,        // escala vertical do tile e do desvio: ramo mais fundo, monstro abaixo do trilho reto
          S: 0.36,        // escala do trem
          M: 0.48,        // escala do monstro
          LS: 0.55,       // escala da alavanca
          GAP: 5,         // folga entre locomotiva e vagoes
          MIN_W: 1393,    // largura minima do viewBox: encruzilhada no meio da largura (ver computeLayout)
          MIN_H: 470      // altura minima do viewBox: bloco do trilho/monstro (380) + horizonte
        };
        // Topo do trilho do ramo curvo, em px do PNG do desvio (x, y), medido no asset.
        const BRANCH_PX = [[120,17],[140,20],[154,25],[170,32],[186,38],[202,45],[218,53],[234,62],[250,71.5],
          [266,81.5],[282,91.5],[298,102.5],[314,112.5],[330,122.5],[346,131.5],[362,140],[378,148],[394,155],
          [410,161],[426,166.5],[442,171],[458,174],[474,176.5],[490,178],[506,179],[512,179.5]];
        const UNIT = {
          loco: { file: 'HY-Trem.png', w: 360, h: 240, wheel: 226, len: 324 },
          car:  { w: 300, h: 220, wheel: 199, len: 290 }
        };
        const CAR_FILES = ['HY-Trem-Vagao-Azul.png', 'HY-Trem-Vagao-Amarelo.png', 'HY-Trem-Vagao-Verde.png'];
        const ROUTE_START_X = -700;
        const FRONT_START = -ROUTE_START_X + 40;     // nariz da locomotiva comeca em x=40

        // Layout em unidades do viewBox, recalculado pelo tamanho da area da cena.
        // A largura minima MIN_W poe a encruzilhada (JX) no meio: JX = vbW - 187 - 392*K = vbW/2.
        function computeLayout(pxW, pxH) {
          const K = SCN.K, KY = SCN.KY, M = SCN.M;
          // Celular em pe: o desvio e comprimido na horizontal (KX) e a encruzilhada fica em 45%,
          // senao a cena inteira ficaria pequena demais em 390 px de largura.
          const portrait = pxW / pxH < 1.2;
          const KX = portrait ? 0.8 : K;
          const jf = portrait ? 0.45 : 0.5;                   // fracao da largura onde fica a encruzilhada
          // Monstro avancado 50 unidades para fora da borda direita (costas cortadas, pedido do usuario):
          // fim do ramo = vbW - 132; encruzilhada = vbW - 132 - 392*KX = jf * vbW.
          const minW = (132 + 392 * KX) / (1 - jf);
          const u = Math.min(pxH / SCN.MIN_H, pxW / minW);    // px por unidade
          const w = pxW / u, h = pxH / u;
          const L = { w, h, u, KX, KY };
          L.R = h - 400 + 95;                         // topo do trilho reto (bloco trilho+monstro no pe da area)
          L.MX = w - 600 * M + 50;                    // monstro no canto inferior direito, costas para fora da tela
          // centro da boca (50% x 64%) na altura do corpo do vagao no fim do ramo (topo do trilho R+162.5*KY, corpo 27 acima).
          // Com KY=1.6 os chifres (y=26 do PNG) ficam abaixo dos dormentes do trilho reto (R+41*KY).
          L.MY = L.R + 162.5 * KY - 27 - 358 * M;
          L.DX = L.MX + 106 - 512 * KX;               // fim do ramo entra na boca
          L.JX = L.DX + 120 * KX;                     // encruzilhada (ramo sai do reto)
          L.CUTX = L.MX + 0.28 * 600 * M + 17;        // borda da boca: o trem e cortado a partir daqui
          L.LX = L.JX - 150; L.LY = L.R + 52;         // alavanca logo antes da encruzilhada, abaixo do trilho
          L.HZ = L.R - 30;                            // horizonte: topo do gramado
          L.FRONT_SWITCH = -ROUTE_START_X + L.JX - 4; // nariz chega a encruzilhada
          const straight = makePolyline([[ROUTE_START_X, L.R], [L.JX, L.R], [w + 4000, L.R]]); // o trilho reto segue alem da tela
          const bpts = [[ROUTE_START_X, L.R]];
          BRANCH_PX.forEach(([x, y]) => bpts.push([L.DX + x * KX, L.R + (y - 17) * KY]));
          const last = bpts[bpts.length - 1];
          bpts.push([last[0] + 600, last[1]]); // segue reto para dentro da boca (cortado pelo clip)
          L.routes = { straight, branch: makePolyline(bpts) };
          return L;
        }

        function makePolyline(pts) {
          const cum = [0];
          for (let i = 1; i < pts.length; i++) {
            cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
          }
          return { pts, cum, total: cum[cum.length - 1] };
        }
        function pointAt(poly, d) {
          const { pts, cum } = poly;
          let i = 1;
          if (d <= 0) i = 1;
          else if (d >= poly.total) i = pts.length - 1;
          else while (i < pts.length - 1 && cum[i] < d) i++;
          const a = pts[i - 1], b = pts[i];
          const seg = cum[i] - cum[i - 1] || 1;
          const t = (d - cum[i - 1]) / seg; // extrapola alem das pontas
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
        function distAtX(poly, x) { // distancia ao longo da rota em que ela passa por x (rotas sempre avancam em x)
          let lo = 0, hi = poly.total + 2000;
          for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (pointAt(poly, mid)[0] < x) lo = mid; else hi = mid; }
          return (lo + hi) / 2;
        }

        let LAY = null;      // layout atual
        let scene = null;    // referencias aos elementos do SVG
        let trainRun = null; // estado da corrida atual
        let trainRaf = null;
        let trainTimeouts = [];
        let sceneRO = null;

        function svgEl(tag, attrs, parent) {
          const e = document.createElementNS(SVGNS, tag);
          Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k]));
          if (parent) parent.appendChild(e);
          return e;
        }
        function setHref(e, file) {
          e.setAttribute('href', ART + file);
          e.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', ART + file);
        }
        function svgImg(file, x, y, w, h, parent, extra) {
          const e = svgEl('image', Object.assign({ x, y, width: w, height: h, preserveAspectRatio: 'none' }, extra || {}), parent);
          setHref(e, file);
          return e;
        }
        function hlPath(points) { return 'M' + points.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'); }

        // Decoracao do chao (decorativa, aria-hidden): longe do trilho, da alavanca e da boca do monstro.
        // [arquivo, x (fracao da faixa a esquerda da alavanca), altura em unidades, base (unidades abaixo de R), opacidade]
        const GROUND_DECOR = [
          ['HY-Celeiro.png', 0.10, 120, 175, 1],
          ['HY-CercaFazenda.png', 0.33, 46, 150, 1, 640 / 155],
          ['HY-Vaca.png', 0.30, 70, 230, 1],
          ['HY-Tree.png', 0.58, 120, 165, 1],
          ['HY-Ovelha.png', 0.72, 58, 252, 1],
          ['HY-Flor.png', 0.50, 34, 262, 1],
          ['HY-Flor.png', 0.88, 30, 205, 1],
          ['HY-Cogumelo.png', 0.02, 36, 262, 1]
        ];
        // Horizonte (ao longe, menores e mais claros): [arquivo, x (fracao da largura), altura, opacidade]
        const HORIZON_DECOR = [
          ['HY-Moinho.png', 0.06, 74, 0.8], ['HY-Tree.png', 0.13, 52, 0.75], ['HY-Casa1.png', 0.22, 48, 0.75],
          ['HY-Tree.png', 0.36, 44, 0.7], ['HY-Casa2.png', 0.47, 46, 0.75], ['HY-Tree.png', 0.58, 50, 0.75],
          ['HY-Tree.png', 0.66, 40, 0.7], ['HY-Casa1.png', 0.74, 42, 0.7]
        ];

        // Curral (21/12/2026, pedido do usuario): cerca da borda esquerda da TELA ate antes da alavanca,
        // com canto e descida ate a borda de baixo da tela. Celeiro, arvore, vaca, ovelha e cogumelo dentro.
        // Flores na grama livre entre a curva do ramo e a cabeca do monstro. Tudo decorativo (aria-hidden),
        // longe do trilho, da alavanca e do trem. Adapta-se ao layout (celular em pe: bichos menores).
        function buildFarm(L, deco) {
          const { w, h, R, LX, LY, KY } = L;
          const host = document.getElementById('track-scene');
          const rr = host ? host.getBoundingClientRect() : null;
          const sc = rr && rr.width ? (w / rr.width) : 1;                  // unidades por px de tela
          const offL = (rr ? Math.max(0, rr.left) * sc : 0) + 600;  // folga: a janela corta o excesso           // ate a borda esquerda da tela
          const offB = (rr ? Math.max(0, window.innerHeight - rr.bottom) * sc : 0) + 600; // ate a borda de baixo (com folga)
          const tiesB = R + 41 * KY + 6;                                    // abaixo dos dormentes do trilho reto
          const FH = 40, FW = FH * 640 / 155, STEP = FW * 0.885;            // cerca horizontal (HY-CercaFazenda.png)
          const VW = 40, VH = VW * 640 / 155, VSTEP = VH * 0.885;           // cerca vertical (HY-CercaFazendaV.png)
          const yF = tiesB + Math.max(60, (h - tiesB) * 0.34);              // base da cerca horizontal
          const xV = Math.max(160, LX - 36);                                // canto: depois da ovelha, antes da alavanca
          const fence = svgEl('g', { class: 'scene-deco-fence', 'aria-hidden': 'true' }, deco);
          // Versao anterior (mourao duplicado no canto, desalinhado):
          // for (let x = xV - FW; x > -offL - FW; x -= STEP) svgImg('HY-CercaFazenda.png', x, yF - FH, FW, FH, fence);
          // for (let y = yF - FH; y < h + offB; y += VSTEP) svgImg('HY-CercaFazendaV.png', xV - VW / 2 - 8, y, VW, VH, fence);
          // Canto com um mourao so (21/12/2026): o eixo da cerca vertical passa pelo centro do ultimo mourao
          // da horizontal (centro a 42/640 da borda direita do PNG); a tampa de cima da vertical e cortada
          // (clipPath a partir da base do mourao) e a horizontal e desenhada por cima, cobrindo a juncao.
          const postCx = xV - FW * 42 / 640;
          const railCx = VW * 68.5 / 155;                                   // eixo das travessas no PNG vertical
          const svgRoot = deco.ownerSVGElement;
          const defsEl = svgRoot && svgRoot.querySelector('defs');
          if (defsEl) {
            const cp = svgEl('clipPath', { id: 'trem-cerca-v-clip', clipPathUnits: 'userSpaceOnUse' }, defsEl);
            svgEl('rect', { x: -10000, y: yF + 1, width: 20000, height: 20000 }, cp); // abaixo da tampa (ate yF+1)
          }
          const vFence = svgEl('g', defsEl ? { 'clip-path': 'url(#trem-cerca-v-clip)' } : {}, fence);
          for (let y = yF - 21; y < h + offB; y += VSTEP) svgImg('HY-CercaFazendaV.png', postCx - railCx, y, VW, VH, vFence);
          for (let x = xV - FW; x > -offL - FW; x -= STEP) svgImg('HY-CercaFazenda.png', x, yF - FH, FW, FH, fence);

          // Dentro do curral: [arquivo, x (fracao), altura, base (fracao da altura interna)]
          const inL = 12, inR = xV - VW / 2 - 18, inT = yF + 8, inB = h - 6;
          const inW = inR - inL, inH = inB - inT;
          const narrow = inW < 260;                                         // celular em pe: curral estreito
          const k = Math.max(0.5, Math.min(1, inW / (narrow ? 230 : 560), inH / 125));
          const items = narrow ? [
            ['HY-Celeiro.png', 0.00, 96, 0.97],
            ['HY-Vaca.png',    0.55, 62, 0.80],
            ['HY-Ovelha.png',  0.95, 50, 0.99]
          ] : [
            ['HY-Celeiro.png', 0.02, 128, 0.97],
            ['HY-Tree.png',    0.30, 132, 0.95],
            ['HY-Cogumelo.png', 0.22, 34, 0.99],
            ['HY-Vaca.png',    0.58, 80, 0.88],
            ['HY-Ovelha.png',  0.86, 64, 0.99]
          ];
          items.forEach(([f, fx, hh, fb]) => {
            const ih = Math.min(hh * k, inH * 0.92);
            const x = inL + fx * Math.max(0, inW - ih);
            const yb = inT + fb * inH;
            if (x + ih > inR || yb - ih < inT - 2) return;
            svgImg(f, x, yb - ih, ih, ih, deco);
          });

          // Flores fora do curral, abaixo da alavanca (entre a cerca e o ramo)
          const leverB = LY + 220 * SCN.LS;
          [[xV + 24, h - 40], [xV + 64, h - 14]].forEach(([x, yb]) => {
            const hh = 26 * Math.max(0.7, k);
            if (x + hh < L.JX - 10 && yb - hh > leverB + 8) svgImg('HY-Flor.png', x, yb - hh, hh, hh, deco);
          });
          // Flores entre a curva do ramo e a cabeca do monstro (a esquerda do chifre, abaixo do trilho reto)
          const branchY = x => pointAt(L.routes.branch, distAtX(L.routes.branch, x))[1];
          [[-110, 24, 40], [-62, 28, 58], [-16, 22, 36]].forEach(([dx, hh, by]) => {
            const x = L.MX + dx;
            const yb = tiesB + by;
            const bY = branchY(x + hh / 2);
            if (yb < bY - 18 && x > L.JX + 40) svgImg('HY-Flor.png', x, yb - hh, hh, hh, deco);
          });
        }

        function buildTrackScene(carFiles) {
          const host = document.getElementById('track-scene');
          if (!host) return null;
          const pw = host.clientWidth, ph = host.clientHeight;
          if (!pw || !ph) return null;
          const L = LAY = computeLayout(pw, ph);
          const { M, LS } = SCN;
          const { w, h, R, MX, MY, DX, LX, LY, KX, KY } = L;
          host.innerHTML = '';
          const svg = svgEl('svg', { viewBox: `0 0 ${w.toFixed(1)} ${h.toFixed(1)}`, preserveAspectRatio: 'xMidYMax meet',
            role: 'img', 'aria-label': 'Trem andando para o desvio do monstro' }, host);
          const defs = svgEl('defs', {}, svg);
          const pat = svgEl('pattern', { id: 'trem-tile', patternUnits: 'userSpaceOnUse', x: 0, y: R - 3 * KY, width: 256 * KX, height: 48 * KY }, defs);
          svgImg('HY-Trilho-Tile.png', 0, 0, 256 * KX, 48 * KY, pat);
          const clip = svgEl('clipPath', { id: 'trem-boca-clip', clipPathUnits: 'userSpaceOnUse' }, defs);
          svgEl('rect', { x: -2000, y: -2000, width: 2000 + L.CUTX, height: 6000 }, clip);

          // Camada decorativa (atras de tudo): horizonte e chao
          const deco = svgEl('g', { class: 'scene-deco', 'aria-hidden': 'true' }, svg);
          HORIZON_DECOR.forEach(([f, fx, hh, op]) => {
            const x = fx * w;
            if (x + hh > L.MX - 40 && x < L.MX + 300) return; // nada atras dos chifres do monstro
            svgImg(f, x, L.HZ - hh + 10, hh, hh, deco, { opacity: op });
          });
          // Versao anterior (cerca curta solta e flores entre os dormentes do ramo), desativada em 21/12/2026:
          // const leftW = Math.max(200, LX - 40);
          // GROUND_DECOR.forEach(([f, fx, hh, base, op, ar]) => {
          // const ww = hh * (ar || 1);
          // const x = 20 + fx * (leftW - ww - 20);
          // if (x + ww > LX - 10) return;
          // if (R + base > h - 4) return;
          // svgImg(f, x, R + base - hh, ww, hh, deco, { opacity: op });
          // });
          // // Flores entre o trilho reto e o ramo curvo (a direita da encruzilhada), longe da boca
          // [[0.42, 26, 84], [0.58, 22, 80]].forEach(([fx, hh, base]) => {
          // const x = L.JX + fx * (L.MX - L.JX) * 0.9;
          // if (x + hh < L.MX - 20) svgImg('HY-Flor.png', x, R + base - hh, hh, hh, deco);
          // });

          buildFarm(L, deco);

          // Monstro (atras dos trilhos: os chifres ficam atras do trilho reto)
          const monster = svgEl('g', { class: 'monster-g' }, svg);
          svgImg('HY-Monstro-Boca.png', MX, MY, 600 * M, 560 * M, monster);

          // Trilho reto (tile repetido em x) antes e depois do desvio
          // O trilho reto vai de borda a borda da TELA (o SVG tem overflow visivel; a sobra e cortada
          // pela propria janela), como se continuasse alem dela. Decorativo para o encaixe de 95%.
          svgEl('rect', { x: -4000, y: R - 3 * KY, width: 4000 + DX + 10, height: 48 * KY, fill: 'url(#trem-tile)', class: 'scene-rail', 'aria-hidden': 'true' }, svg);
          svgEl('rect', { x: DX + 512 * KX - 12, y: R - 3 * KY, width: w - (DX + 512 * KX) + 4012, height: 48 * KY, fill: 'url(#trem-tile)', class: 'scene-rail', 'aria-hidden': 'true' }, svg);
          // Desvio: o reto do PNG esta 14 px mais baixo que o do tile, por isso y = R - 17*KY
          svgImg('HY-Trilho-Desvio.png', DX, R - 17 * KY, 512 * KX, 220 * KY, svg);

          // Destaque da rota ativa do desvio (vermelho = para o monstro, verde = reto)
          const railMid = 10.5 * KY;
          const hlStraight = svgEl('path', { class: 'track-hl off', stroke: '#22c55e',
            d: hlPath([[L.JX - 70, R + railMid], [DX + 512 * KX, R + railMid]]) }, svg);
          const bp = [[L.JX - 70, R + railMid]];
          BRANCH_PX.forEach(([x, y]) => bp.push([DX + x * KX, R + (y - 17) * KY + railMid]));
          const hlBranch = svgEl('path', { class: 'track-hl', stroke: '#ff3041', d: hlPath(bp) }, svg);

          // Alavanca (pivo em 100,150 do PNG)
          const lever = svgEl('g', {}, svg);
          const leverImg = svgImg('HY-Alavanca-Trilho-Esq.png', LX, LY, 200 * LS, 220 * LS, lever);
          const pivot = [LX + 100 * LS, LY + 150 * LS];

          // Trem
          const train = svgEl('g', { 'clip-path': 'url(#trem-boca-clip)' }, svg);

          const nham = svgEl('text', { class: 'nham-text', x: MX + 300 * M, y: MY + 40, 'text-anchor': 'middle' }, svg);
          nham.textContent = 'NHAM!';

          scene = { svg, monster, hlStraight, hlBranch, lever, leverImg, pivot, train, nham, units: [], carFiles: carFiles || [], w: pw, h: ph };
          makeUnits();
          syncGrass();
          return scene;
        }

        function makeUnits() {
          const S = SCN.S;
          scene.train.innerHTML = '';
          scene.units = [];
          const mk = (file, spec) => {
            const g = svgEl('g', {}, scene.train);
            svgImg(file, -spec.w / 2 * S, -spec.wheel * S + 8, spec.w * S, spec.h * S, g); // rodas apoiadas no trilho
            return { g, len: spec.len * S };
          };
          scene.units.push(mk(UNIT.loco.file, UNIT.loco));
          scene.carFiles.forEach(f => scene.units.push(mk(f, UNIT.car)));
        }

        // Quantas unidades do viewBox ha entre a borda direita do SVG e a borda da tela (o trem sai da TELA).
        function screenRightUnits() {
          if (!scene || !LAY) return 0;
          const r = scene.svg.getBoundingClientRect();
          if (!r.width) return 0;
          return Math.max(0, (window.innerWidth - r.right) * (LAY.w / r.width));
        }

        // O gramado do fundo da pagina (.grass, fixo) comeca no horizonte da cena, de borda a borda.
        function syncGrass() {
          const grass = document.querySelector('#scenery .grass');
          if (!grass) return;
          const game = document.getElementById('screen-game');
          if (!scene || !LAY || !game || !game.classList.contains('active')) { grass.style.height = ''; return; }
          const r = scene.svg.getBoundingClientRect();
          if (!r.height) return;
          const top = r.top + (LAY.HZ / LAY.h) * r.height;
          grass.style.height = Math.max(60, Math.round(window.innerHeight - top)) + 'px';
        }

        // Reconstroi a cena se a area mudar de tamanho (janela, encaixe de 95%), preservando o progresso do trem.
        function checkSceneSize() {
          const host = document.getElementById('track-scene');
          if (!host || !scene) return;
          const pw = host.clientWidth, ph = host.clientHeight;
          if (!pw || !ph) return;
          if (Math.abs(pw - scene.w) < 2 && Math.abs(ph - scene.h) < 2) { syncGrass(); return; }
          const old = LAY;
          const st = scene;
          buildTrackScene(st.carFiles);
          if (!scene) return;
          // restaura o estado visual
          if (st.hlBranch.classList.contains('off')) { scene.hlBranch.classList.add('off'); scene.hlStraight.classList.remove('off'); scene.train.removeAttribute('clip-path'); setHref(scene.leverImg, 'HY-Alavanca-Trilho-Dir.png'); }
          const run = trainRun;
          if (run && old) {
            if (run.phase === 'approach') {
              const frac = (run.front - FRONT_START) / (old.FRONT_SWITCH - FRONT_START);
              run.front = FRONT_START + frac * (LAY.FRONT_SWITCH - FRONT_START);
              run.speed = (LAY.FRONT_SWITCH - FRONT_START) / CHALLENGE_SECONDS;
            } else {
              run.front += (LAY.JX - old.JX);
            }
            run.cutDist = distAtX(LAY.routes.branch, LAY.CUTX);
            placeTrain(run.route, run.front);
          }
        }
        window.addEventListener('resize', () => { checkSceneSize(); syncGrass(); });

        function resetScene(nCars) {
          const files = HY.shuffle(CAR_FILES.slice()).slice(0, nCars);
          buildTrackScene(files); // reconstroi a cena com o tamanho atual da area
          if (!scene) return;
          if (!sceneRO && window.ResizeObserver) {
            sceneRO = new ResizeObserver(() => checkSceneSize());
            sceneRO.observe(document.getElementById('track-scene'));
          }
        }

        function placeTrain(route, front) {
          const poly = LAY.routes[route];
          let d = front;
          scene.units.forEach((u, i) => {
            if (i > 0) d -= SCN.GAP;
            const c = d - u.len / 2;
            const hw = u.len * 0.35;
            const p1 = pointAt(poly, c - hw), p2 = pointAt(poly, c + hw);
            const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180 / Math.PI;
            const cx = (p1[0] + p2[0]) / 2, cy = (p1[1] + p2[1]) / 2;
            if (i === 0) scene.locoPos = [cx, cy, ang];
            u.g.setAttribute('transform', `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${ang.toFixed(2)})`);
            d -= u.len;
          });
          return d; // distancia da traseira do ultimo vagao
        }

        function stopTrainRun() {
          if (trainRaf) { cancelAnimationFrame(trainRaf); trainRaf = null; }
          trainTimeouts.forEach(t => clearTimeout(t));
          trainTimeouts = [];
          trainRun = null;
        }
        function trainLater(fn, ms) {
          const token = runToken;
          const t = setTimeout(() => {
            trainTimeouts = trainTimeouts.filter(x => x !== t);
            if (token === runToken) fn();
          }, ms);
          trainTimeouts.push(t);
        }

        function startTrainRun() {
          stopTrainRun();
          const nCars = currentTrack < 4 ? 2 : 3; // 2 vagoes no 1o ano, 3 depois
          resetScene(nCars);
          if (!scene) return;
          const token = runToken;
          // Velocidade proporcional a distancia ate a encruzilhada: chega nela em CHALLENGE_SECONDS.
          trainRun = {
            token, route: 'branch', phase: 'approach', front: FRONT_START,
            speed: (LAY.FRONT_SWITCH - FRONT_START) / CHALLENGE_SECONDS, elapsed: 0,
            cutDist: distAtX(LAY.routes.branch, LAY.CUTX), last: null, frames: 0
          };
          placeTrain('branch', FRONT_START);
          trainRaf = requestAnimationFrame(trainStep);
        }

        function trainStep(ts) {
          trainRaf = null;
          const run = trainRun;
          if (!run || run.token !== runToken) return;
          // dt limitado: com a aba oculta o rAF para e o trem nao "pula" ao voltar
          const dt = run.last == null ? 0 : Math.min(0.1, (ts - run.last) / 1000);
          run.last = ts;
          if ((run.frames++ % 20) === 0) syncGrass(); // acompanha o encaixe de 95% (zoom) do elapsed.js
          if (run.phase === 'approach') {
            run.elapsed += dt;
            run.front += run.speed * dt;
            timeLeft = Math.max(0, Math.ceil(CHALLENGE_SECONDS - run.elapsed));
            if (run.front >= LAY.FRONT_SWITCH) {
              run.front = LAY.FRONT_SWITCH;
              trainTimeUp(run);
            }
          } else if (run.phase === 'exit') {
            run.speed = Math.min(900, run.speed + 650 * dt);
            run.front += run.speed * dt;
          } else if (run.phase === 'eaten') {
            run.speed = Math.min(420, run.speed + 300 * dt);
            run.front += run.speed * dt;
          }
          const rear = placeTrain(run.route, run.front);
          if (run.phase === 'exit' && rear > -ROUTE_START_X + LAY.w + screenRightUnits() + 20) {
            run.phase = 'done';
            run.onDone && run.onDone();
            return;
          }
          if (run.phase === 'eaten') {
            if (run.front > run.cutDist && !scene.monster.classList.contains('chomp')) scene.monster.classList.add('chomp');
            if (rear > run.cutDist + 4) {
              run.phase = 'done';
              run.onDone && run.onDone();
              return;
            }
          }
          if (run.phase !== 'done') trainRaf = requestAnimationFrame(trainStep);
        }

        // Erro acelera o trem (21/12/2026, pedido do usuario): cada erro no desafio multiplica a velocidade
        // por HURRY_FACTOR (cumulativo), de modo que o tempo ate o desvio cai na mesma proporcao, mas nunca
        // para menos de HURRY_MIN_SECONDS depois do erro. A velocidade volta ao normal no proximo desafio
        // (startTrainRun recalcula). Feedback: tranco, fumaca forte e linhas de velocidade.
        const HURRY_FACTOR = 1.5;
        const HURRY_MIN_SECONDS = 3.5;
        function trainHurry() {
          const run = trainRun;
          if (!run || run.phase !== 'approach' || run.token !== runToken) return;
          const remaining = Math.max(0, LAY.FRONT_SWITCH - run.front);
          const capped = remaining / HURRY_MIN_SECONDS;               // velocidade maxima permitida agora
          const next = Math.min(run.speed * HURRY_FACTOR, Math.max(run.speed, capped));
          run.speed = next;
          run.hurries = (run.hurries || 0) + 1;
          trainHurryFx();
        }
        function trainHurryFx() {
          if (!scene || !scene.units.length) return;
          const S = SCN.S;
          // tranco
          scene.train.classList.remove('jolt');
          void scene.train.getBoundingClientRect();
          scene.train.classList.add('jolt');
          // linhas de velocidade atras do ultimo vagao (andam junto com o trem)
          const rear = scene.units[scene.units.length - 1];
          const lines = svgEl('g', { class: 'speed-lines', 'aria-hidden': 'true' }, rear.g);
          [[-0.62, -0.55, 70], [-0.62, -0.32, 95], [-0.62, -0.1, 60]].forEach(([fx, fy, len]) => {
            const x0 = -rear.len / 2 - 8;
            svgEl('line', { x1: x0, y1: fy * 220 * S, x2: x0 - len, y2: fy * 220 * S }, lines);
          });
          trainLater(() => lines.remove(), 900);
          // fumaca forte saindo da chamine (fica no ar, o trem segue)
          if (scene.locoPos) {
            const [cx, cy, ang] = scene.locoPos;
            const a = ang * Math.PI / 180;
            const lx = (265 - 180) * S, ly = (20 - 226) * S + 8;      // chamine no PNG da locomotiva
            const px = cx + lx * Math.cos(a) - ly * Math.sin(a);
            const py = cy + lx * Math.sin(a) + ly * Math.cos(a);
            const puffs = svgEl('g', { class: 'hurry-smoke', 'aria-hidden': 'true' }, scene.svg);
            [0, 1, 2, 3].forEach(k => {
              const c = svgEl('circle', { cx: px - k * 10, cy: py - k * 4, r: 9 + k * 4, style: `animation-delay:${k * 0.08}s` }, puffs);
              c.classList.add('puff');
            });
            trainLater(() => puffs.remove(), 1200);
          }
        }

        // Alavanca vira (Esq -> Dir) e o desvio passa para o reto.
        function flipLever() {
          if (!scene) return;
          const token = runToken;
          const t0 = performance.now();
          const D = 420;
          let swapped = false;
          scene.hlBranch.classList.add('off');
          scene.hlStraight.classList.remove('off');
          scene.train.removeAttribute('clip-path');
          const step = (now) => {
            if (token !== runToken || !scene) return;
            const [px, py] = scene.pivot;
            const t = Math.min(1, (now - t0) / D);
            // Girar a imagem inteira inclinava a base; em vez disso a alavanca "aperta" no pivo,
            // troca de PNG (Esq -> Dir) no meio e volta com um pequeno balanco.
            if (t >= 0.45 && !swapped) {
              swapped = true;
              setHref(scene.leverImg, 'HY-Alavanca-Trilho-Dir.png');
            }
            const b = Math.sin(t * Math.PI);                         // 0 -> 1 -> 0
            const wob = t < 0.45 ? 0 : 4 * Math.sin((t - 0.45) / 0.55 * Math.PI * 2) * (1 - t);
            const sx = 1 + 0.10 * b, sy = 1 - 0.12 * b;
            scene.lever.setAttribute('transform',
              `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${wob.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${(-px).toFixed(1)} ${(-py).toFixed(1)})`);
            if (t < 1) requestAnimationFrame(step);
            else scene.lever.removeAttribute('transform');
          };
          requestAnimationFrame(step);
        }

        function lockOptions() {
          document.querySelectorAll('#options .opt-btn').forEach(b => { b.disabled = true; });
        }

        // Acerto antes do desvio: alavanca vira, trem segue reto e sai pela direita.
        function trainEscape() {
          const run = trainRun;
          if (!run || run.phase !== 'approach') return false;
          run.route = 'straight';
          run.phase = 'exit';
          run.speed = Math.max(run.speed, 40);
          flipLever();
          run.onDone = () => goNextChallenge();
          if (!trainRaf) trainRaf = requestAnimationFrame(trainStep);
          return true;
        }

        // Trem chegou ao desvio sem acerto: segue pelo ramo e o monstro engole.
        function trainTimeUp(run) {
          isLocked = true;
          lockOptions();
          run.phase = 'eaten';
          run.speed = Math.max(run.speed, 60);
          run.onDone = () => {
            scene.monster.classList.remove('chomp');
            void scene.monster.getBoundingClientRect();
            scene.monster.classList.add('gulp');
            scene.nham.classList.remove('show');
            void scene.nham.getBoundingClientRect();
            scene.nham.classList.add('show');
            SFX.wrong();
            HY.playLose();
            HY.score.wrong(); // tempo esgotado conta como erro
            // mostra a resposta certa no vagao da conta (pista pedagogica)
            const t = document.getElementById('target-wagon');
            const c = trackChallenges[challengeInTrack];
            if (t && c) {
              t.textContent = c.op === '+' ? c.n1 + c.n2 : c.n1 - c.n2;
              t.classList.add('missed');
            }
            trainLater(goNextChallenge, 1300);
          };
        }

        function goNextChallenge() {
          if (challengeInTrack < 4) {
            challengeInTrack++;
            HY.transition.next(startNextChallenge); // fade-out/fade-in entre desafios
          } else {
            endLevel(true); // fim da trilha: HY.result
          }
        }

        const SKEY = 'math_train_v4';
        let userData = loadData();
        let currentTrack = 0;
        let challengeInTrack = 0;
        let timeLeft = 30;
        let timerInterval = null;
        let isLocked = false;
        let tries = 0;
        let lastResultSuccess = false;

        const SVG_ENGINE = `
            <svg class="svg-icon" viewBox="0 0 100 100">
                <rect x="10" y="40" width="70" height="40" fill="#ef4444" rx="5"/>
                <rect x="50" y="20" width="25" height="30" fill="#ef4444" rx="2"/>
                <rect x="55" y="10" width="10" height="15" fill="#334155" />
                <circle cx="25" cy="85" r="10" fill="#334155" stroke="white" stroke-width="2"/>
                <circle cx="65" cy="85" r="10" fill="#334155" stroke="white" stroke-width="2"/>
                <rect x="15" y="45" width="20" height="20" fill="#93c5fd" rx="2"/>
            </svg>`;

        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        function playTone(freq, type, duration) {
            try {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + duration);
            } catch(e) {}
        }

        const SFX = {
            correct: () => { playTone(523, 'sine', 0.2); setTimeout(() => playTone(659, 'sine', 0.3), 100); },
            wrong: () => { playTone(220, 'sawtooth', 0.3); },
            click: () => { playTone(440, 'triangle', 0.05); }
        };

        function init() {
            createScenery();
            renderLevelGrid();
            updateGlobalStats();
            document.getElementById('home-train').innerHTML = SVG_ENGINE + `<div class="wagon">1</div><div class="wagon op">+</div><div class="wagon">1</div>`;
        }

        function createScenery() {
            const container = document.getElementById('scenery');
            // Nuvens em capsula (div branca arredondada) desativadas em 21/12/2026 a pedido do usuario:
            // ficam so as nuvens ilustradas (HY-Nuvem.png) abaixo. Loop mantido com 0 repeticoes.
            for(let i=0; i<0; i++) {
                const cloud = document.createElement('div');
                cloud.className = 'cloud';
                const size = 40 + Math.random() * 60;
                cloud.style.width = size + 'px';
                cloud.style.height = (size * 0.6) + 'px';
                cloud.style.top = (Math.random() * 40) + '%';
                cloud.style.animationDuration = (15 + Math.random() * 20) + 's';
                cloud.style.animationDelay = (Math.random() * 10) + 's';
                container.appendChild(cloud);
            }
            // Decoracao do ceu com assets HY (21/12/2026): sol, nuvens, passaros e balao, so de fundo.
            const sky = [
                ['HY-Sol.png', 'sky-sun', {}],
                ['HY-BalaoViagem.png', 'sky-balloon', {}],
                ['HY-Nuvem.png', 'sky-cloud', { top: '6vh', animationDuration: '60s', animationDelay: '-10s' }],
                ['HY-Nuvem.png', 'sky-cloud', { top: '20vh', animationDuration: '80s', animationDelay: '-45s' }],
                ['HY-Nuvem.png', 'sky-cloud', { top: '12vh', animationDuration: '70s', animationDelay: '-30s', opacity: '0.7' }],
                // passaros mais baixos (21/12/2026), entre o painel da conta e o horizonte, longe do sol. Antes: top 14vh e 22vh
                ['HY-Passaro.png', 'sky-bird', { top: '44vh', animationDuration: '26s', animationDelay: '-4s' }],
                ['HY-Passaro.png', 'sky-bird', { top: '49vh', animationDuration: '34s', animationDelay: '-20s' }]
            ];
            sky.forEach(([file, cls, st]) => {
                // Passaro (21/12/2026): antes era um <img> HY-Passaro.png de asas fechadas. Agora e um
                // bloco com os dois quadros de asas abertas (HY-Passaro-Voando.png / -2.png) que se alternam (CSS birdFlap).
                if (file === 'HY-Passaro.png') {
                    const bird = document.createElement('div');
                    bird.setAttribute('aria-hidden', 'true');
                    bird.className = 'sky-deco ' + cls;
                    Object.assign(bird.style, st);
                    // Bater de asas desativado (21/12/2026, pedido do usuario): so o quadro estatico de voo.
                    // Antes: ['HY-Passaro-Voando.png', 'HY-Passaro-Voando-2.png'] alternados por CSS.
                    ['HY-Passaro-Voando.png'].forEach((f, k) => {
                        const fr = document.createElement('img');
                        fr.src = '../assets/image/Assets/' + f;
                        fr.alt = '';
                        fr.className = 'bird-frame bird-frame-' + (k + 1);
                        bird.appendChild(fr);
                    });
                    container.appendChild(bird);
                    return;
                }
                const img = document.createElement('img');
                img.src = '../assets/image/Assets/' + file;
                img.alt = '';
                img.setAttribute('aria-hidden', 'true');
                img.className = 'sky-deco ' + cls;
                Object.assign(img.style, st);
                container.appendChild(img);
            });
            const grass = document.createElement('div');
            grass.className = 'grass';
            container.appendChild(grass);
        }

        function loadData() {
            const d = localStorage.getItem(SKEY);
            return d ? JSON.parse(d) : { unlocked: 1, stars: Array(12).fill(0) };
        }

        function saveGame() {
            localStorage.setItem(SKEY, JSON.stringify(userData));
        }

        function renderLevelGrid() {
            HY.stars.renderGrid('level-grid', {
                onPlay: startLevel,
                emoji: () => '🚂',
                accentColor: '#ef4444'
            });
        }

        function updateGlobalStats() {
            const total = userData.stars.reduce((a, b) => a + b, 0);
            document.getElementById('total-stars').textContent = `⭐ ${total}/${12 * 3}`;
            document.getElementById('lvl-star-count').textContent = `⭐ ${total}`;
        }

        function changeScreen(id) {
    if (window.HY && HY.result) HY.result.hide();
    const hud = document.getElementById('hy-hud');
    if (hud) hud.style.display = id === 'game' ? 'flex' : 'none';
            SFX.click();
            if (id !== 'game') {
                stopGameTimers(); // sair do gameplay cancela timer e timeouts pendentes
                const rm = document.getElementById('result-modal');
                if (rm) rm.style.display = 'none';
            }
            document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
            document.getElementById('screen-' + id).classList.add('active');
            if(id === 'levels') renderLevelGrid();
            syncGrass(); // gramado do fundo volta ao normal fora do gameplay
        }

        function startLevel(idx) {
            currentTrack = idx;
            challengeInTrack = 0;
            stopGameTimers();
            // trackChallenges = HY.rand.pick(HY.rand.NUMEROS.filter(CRITERIOS[idx]), 5); // antigo: bancos pequenos davam <5 itens
            trackChallenges = pickChallenges(idx);
            tries = 0;
            isLocked = false;
            timeLeft = 30;
            HY.score.reset();
            changeScreen('game');
            loadQuestion();
            // startTimer(); // barra de tempo antiga (desativada em 21/12/2026: o trem marca o tempo)
            startTrainRun();
        }

        function startTimer() {
            if(timerInterval) clearInterval(timerInterval);
            const bar = document.getElementById('timer-bar');
            timerInterval = setInterval(() => {
                timeLeft--;
                bar.style.width = (timeLeft / 30 * 100) + '%';
                if(timeLeft <= 0) endLevel(false);
            }, 1000);
        }

        function loadQuestion() {
            const { n1: a, op, n2: b } = trackChallenges[challengeInTrack];
            const train = document.getElementById('active-train');
            
            // A locomotiva da linha da conta saiu (21/12/2026): o trem agora anda na cena dos trilhos.
            // Antes: <div class="engine-box">${SVG_ENGINE}</div> como primeiro item.
            train.innerHTML = `
                <div class="wagon">${a}</div>
                <div class="wagon op">${op}</div>
                <div class="wagon">${b}</div>
                <div class="wagon op">=</div>
                <div class="wagon target" id="target-wagon">?</div>
            `;

            const ans = op === '+' ? a + b : a - b;
            const options = new Set([ans]);
            while(options.size < 3) {
                const fake = Math.max(0, ans + (Math.floor(Math.random() * 9) - 4));
                options.add(fake);
            }

            const btnContainer = document.getElementById('options');
            btnContainer.innerHTML = '';
            HY.shuffle([...options]).forEach(val => {
                const btn = document.createElement('button');
                btn.className = 'opt-btn';
                btn.textContent = val;
                btn.onclick = (e) => checkAnswer(val, ans, btn, e);
                btnContainer.appendChild(btn);
            });
            HY.score.startChallenge();
        }

        function checkAnswer(selected, correct, btn, event) {
            if(isLocked) return;
            
            const rect = btn.getBoundingClientRect();
            const flying = document.createElement('div');
            flying.className = 'flying-num';
            flying.textContent = selected;
            flying.style.left = rect.left + 'px';
            flying.style.top = rect.top + 'px';
            document.body.appendChild(flying);

            if(selected === correct) {
                isLocked = true;
                tries++;
                clearInterval(timerInterval);
                lockOptions();
                SFX.correct();
                HY.playWin();
                HY.score.correct();
                const escaped = trainEscape(); // alavanca vira e o trem segue reto (avanca ao sair da tela)

                const token = runToken;
                const target = document.getElementById('target-wagon');
                const targetRect = target.getBoundingClientRect();
                
                flying.animate([
                    { left: rect.left + 'px', top: rect.top + 'px', transform: 'scale(1)' },
                    { left: targetRect.left + 'px', top: targetRect.top + 'px', transform: 'scale(0.8)' }
                ], { duration: 600, easing: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)', fill: 'forwards' })
                .onfinish = () => {
                    flying.remove();
                    if (token !== runToken) return; // jogador saiu do gameplay
                    target.textContent = selected;
                    target.classList.add('filled');
                    // Antes: modal "Na mosca!" a cada acerto (endLevel(true) apos 600 ms).
                    // Agora o proximo desafio vem quando o trem sai pela direita (trainEscape).
                    if (!escaped) pendingTimeout = setTimeout(() => { pendingTimeout = null; goNextChallenge(); }, 600);
                };

            } else {
                tries++;
                SFX.wrong();
                HY.playLose();
                HY.score.wrong();
                trainHurry(); // erro acelera o trem (21/12/2026): senso de urgencia

                const randomX = (Math.random() - 0.5) * 1000;
                const randomRot = (Math.random() - 0.5) * 1000;
                
                flying.animate([
                    { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
                    { transform: `translate(${randomX}px, 800px) rotate(${randomRot}deg)`, opacity: 0 }
                ], { duration: 1000, easing: 'ease-in' })
                .onfinish = () => flying.remove();

                btn.style.opacity = '0.3';
                btn.disabled = true;
            }
        }

        function endLevel(success) {
            clearInterval(timerInterval);
            lastResultSuccess = success;
            const modal = document.getElementById('result-modal');
            const starDiv = document.getElementById('result-stars');
            const btn = document.getElementById('modal-next-btn');
            const msg = document.getElementById('result-msg');

            if(success) {
                document.getElementById('result-title').textContent = "Na mosca!";
                msg.textContent = "O trem esta pronto para partir!";

                if(challengeInTrack < 4) {
                    starDiv.textContent = "⭐";
                    btn.textContent = "PROXIMO DESAFIO";
                } else {
                    let earned = (tries === 1 && timeLeft > 15) ? 3 : (tries <= 2 && timeLeft > 5) ? 2 : 1;
                    HY.stars.trackComplete(currentTrack);
                    userData.stars[currentTrack] = Math.max(userData.stars[currentTrack] || 0, earned);

                    // Desbloquear proximo nivel
                    userData.unlocked = Math.max(userData.unlocked, currentTrack + 2);
                    saveGame();

                    starDiv.textContent = "⭐".repeat(earned) + "☆".repeat(3-earned);
                    btn.textContent = "PROXIMO";
                }
            } else {
                document.getElementById('result-title').textContent = "Ue, parou?";
                starDiv.textContent = "⏰";
                msg.textContent = "O tempo acabou ou houveram muitos erros.";
                btn.textContent = "TENTAR DENOVO";
            }

            HY.elapsed.stopTrail();
            if (HY.result && success && challengeInTrack >= 4) {
                // Fim de trilha: tela de resultado padrão (utils/result.js). Derrota e desafios intermediários seguem no modal.
                HY.result.show({
                    title: currentTrack + 1 >= 12 ? 'Jogo concluído!' : undefined,
                    onContinue: () => { SFX.click(); changeScreen('levels'); }
                });
            } else {
                modal.style.display = 'flex';
            }
            updateGlobalStats();
        }

        function handleModalAction() {
            if (lastResultSuccess) {
                if (challengeInTrack < 4) {
                    challengeInTrack++;
                    document.getElementById('result-modal').style.display = 'none';
                    SFX.click();
                    HY.transition.next(startNextChallenge); // fade-out/fade-in entre desafios
                } else {
                    document.getElementById('result-modal').style.display = 'none';
                    SFX.click();
                    changeScreen('levels');
                }
            } else {
                document.getElementById('result-modal').style.display = 'none';
                SFX.click();
                startLevel(currentTrack);
            }
        }

        function startNextChallenge() {
            tries = 0;
            isLocked = false;
            timeLeft = 30;
            HY.score.startChallenge();
            loadQuestion();
            // startTimer(); // barra de tempo antiga (desativada em 21/12/2026)
            startTrainRun();
        }

        function closeModal() {
            // Funcao legada se necessario, mas handleModalAction substitui o clique principal
            document.getElementById('result-modal').style.display = 'none';
            changeScreen('levels');
        }

        window.onload = init;