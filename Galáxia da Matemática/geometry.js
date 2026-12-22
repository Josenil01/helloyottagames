'use strict';
(() => {
    const G = window.Geometry;
    const $ = id => document.getElementById(id);
    const arena = $('geo-arena');
    let track = 0, phase = 0, selected = -1, quiz = [], answered = false, completed = false;
    let flight = null, frameId = 0, lastTime = 0, activePointer = null;
    const keys = new Set();
    // Zoom in (15/12/2026): tamanhos proporcionais a min(largura, altura) da arena.
    // Antes: nave 56x42 e formas 46px fixas, hitbox 37x31, limites 28/24.
    function metrics(w, h) {
        const u = Math.min(w, h);
        const sw = Math.round(u * .28), shape = Math.round(u * .19);
        return { sw, sh: Math.round(sw * .75), shape };
    }
    function applyMetrics() {
        const m = flight.m;
        arena.style.setProperty('--geo-ship-w', m.sw + 'px');
        arena.style.setProperty('--geo-ship-h', m.sh + 'px');
        arena.style.setProperty('--geo-shape', m.shape + 'px');
    }
    // Fundo de espaço: só ativa se o PNG existir (senão mantém o fundo escuro antigo).
    (() => { const img = new Image(); img.onload = () => document.documentElement.classList.add('geo-bg-ok'); img.src = '../assets/image/Assets/HY-Cenario-Espaco-Fundo.png'; })();
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

    function stopFlight() {
        cancelAnimationFrame(frameId);
        frameId = 0;
        keys.clear();
        activePointer = null;
        if (flight) flight.running = false;
    }
    function showScene(name) {
        stopFlight();
        flight = null;
        if (window.HY && HY.result) HY.result.hide();
        ['home', 'levels', 'game'].forEach(scene => $('geo-' + scene).hidden = scene !== name);
        if (name !== 'game') { HY.elapsed.stopTrail(); HY.elapsed.hide(); }
        if (name === 'levels') {
            HY.stars.renderGrid('geo-grid', { onPlay: startTrack, emoji: () => '🚀', accentColor: '#818cf8' });
            // O grid compartilhado usa divs: adiciona suporte ao teclado neste jogo.
            document.querySelectorAll('#geo-grid .hy-track-card').forEach((card, i) => {
                card.setAttribute('role', 'button');
                card.setAttribute('aria-disabled', String(i >= HY.stars.getUnlocked()));
                card.tabIndex = i < HY.stars.getUnlocked() ? 0 : -1;
                card.onkeydown = event => {
                    if (i < HY.stars.getUnlocked() && ['Enter', ' '].includes(event.key)) { event.preventDefault(); startTrack(i); }
                };
            });
            $('geo-stars').textContent = `⭐ ${Array.from({ length: 12 }, (_, i) => HY.stars.getStars(i)).reduce((a, b) => a + b, 0)} / 36`;
        }
    }
    function startTrack(index) {
        if (index < 0 || index >= HY.stars.getUnlocked()) return;
        track = index;
        phase = 0;
        quiz = G.questions(track);
        showScene('game');
        HY.score.reset();
        startChallenge();
    }
    function updateProgress(count) {
        $('geo-progress-fill').style.width = `${count / 5 * 100}%`;
        $('geo-progress-fill').parentElement.setAttribute('aria-valuenow', String(count));
    }
    function startChallenge() {
        stopFlight();
        flight = null;
        completed = false;
        $('geo-result').hidden = true;
        $('geo-recognition').hidden = phase >= 3;
        $('geo-flight').hidden = phase < 3;
        $('geo-phase').textContent = `Trilha ${track + 1} · Desafio ${phase + 1}/5`;
        updateProgress(phase);
        HY.score.startChallenge();
        if (phase < 3) showQuestion();
        else startFlight();
    }
    function showQuestion() {
        selected = -1;
        answered = false;
        const question = quiz[phase];
        $('geo-question').textContent = `Encontre: ${question.target.name}`;
        $('geo-answer-feedback').textContent = '';
        $('geo-confirm').disabled = true;
        $('geo-options').replaceChildren();
        const colors = G.shuffle(G.PALETTE);
        question.options.forEach((shape, index) => {
            const button = document.createElement('button');
            button.className = 'geo-option';
            button.setAttribute('aria-label', `Opção ${index + 1}: ${shape.name}`);
            button.setAttribute('aria-pressed', 'false');
            button.innerHTML = G.svg(shape, colors[index]);
            if (track >= 8) button.firstElementChild.style.transform = `rotate(${[0, 15, -15][index]}deg) scale(.9)`;
            button.onclick = () => {
                if (answered) return;
                selected = index;
                [...$('geo-options').children].forEach((option, i) => option.setAttribute('aria-pressed', String(i === index)));
                $('geo-confirm').disabled = false;
                $('geo-answer-feedback').textContent = 'Figura selecionada. Confirme sua resposta.';
            };
            $('geo-options').appendChild(button);
        });
    }
    function confirmAnswer() {
        if (selected < 0 || answered || completed || phase >= 3) return;
        const question = quiz[phase];
        if (question.options[selected].id === question.target.id) {
            answered = true;
            HY.score.correct();
            HY.playWin();
            finishChallenge();
        } else {
            HY.score.wrong();
            HY.playLose();
            const option = $('geo-options').children[selected];
            option.disabled = true;
            option.classList.add('wrong');
            option.setAttribute('aria-pressed', 'false');
            selected = -1;
            $('geo-confirm').disabled = true;
            $('geo-answer-feedback').textContent = 'Ainda não! −50 pontos. Observe o contorno e escolha outra figura.';
        }
    }
    function finishChallenge() {
        if (completed) return;
        completed = true;
        stopFlight();
        $('geo-recognition').hidden = true;
        $('geo-flight').hidden = true;
        $('geo-result').hidden = false;
        updateProgress(phase + 1);
        const final = phase === 4;
        let stars = 0;
        if (final) { HY.elapsed.stopTrail(); stars = HY.stars.trackComplete(track); }
        $('geo-result-title').textContent = final ? 'Trilha concluída!' : phase < 3 ? 'Figura reconhecida!' : 'Coleta concluída!';
        $('geo-result-text').textContent = phase < 3 ? `${quiz[phase].target.name}: resposta correta! +100 pontos.` : `10 formas corretas coletadas! Pontuação da trilha: ${HY.score.get()}.`;
        $('geo-result-stars').textContent = stars ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '';
        $('geo-next').textContent = final ? track === 11 ? 'VOLTAR AO MAPA' : 'PRÓXIMA TRILHA →' : phase === 2 ? 'INICIAR PILOTAGEM →' : 'PRÓXIMO DESAFIO →';
        if (final && window.HY && HY.result) {
            // Tela de resultado padrão (utils/result.js); o painel antigo (#geo-result) fica como fallback.
            $('geo-result').hidden = true;
            HY.result.show({
                title: track === 11 ? 'Jogo concluído!' : undefined,
                onContinue: () => showScene('levels') // antes: () => { if (track === 11) showScene('levels'); else startTrack(track + 1); }
            });
            return;
        }
        $('geo-next').focus({ preventScroll: true });
    }
    function nextChallenge() {
        if (!completed) return;
        if (phase === 4) { if (track === 11) showScene('levels'); else startTrack(track + 1); }
        else { HY.transition.next(() => { phase++; startChallenge(); }); } // fade-out/fade-in entre desafios
    }
    function currentTarget() { return flight.targets[G.targetIndex(track, flight.collected)]; }
    function updateTarget() {
        $('geo-target').innerHTML = G.svg(currentTarget()) + `<span>Colete: ${currentTarget().name}</span>`;
        $('geo-collected').textContent = `${flight.collected} / 10`;
    }
    function overlay(title, text, buttonLabel, autoSeconds = 0) {
        flight.running = false;
        keys.clear();
        activePointer = null;
        flight.switchRemaining = autoSeconds;
        $('geo-overlay-title').textContent = title;
        $('geo-overlay-text').textContent = text;
        $('geo-overlay-shape').innerHTML = G.svg(currentTarget());
        $('geo-resume').textContent = buttonLabel;
        $('geo-resume').hidden = autoSeconds > 0;
        $('geo-flight-overlay').hidden = false;
    }
    // Multiplicador da velocidade das formas (direita -> esquerda) por trilha. 1-4 = 1o ano, 5-8 = 2o, 9-12 = 3o.
    const TRACK_SPEED = [1.00, 1.09, 1.18, 1.27, 1.36, 1.45, 1.55, 1.64, 1.73, 1.82, 1.91, 2.00];
    // 21/12/2026: o voo não tem cronômetro (termina ao coletar 10); o "tempo" é a janela de reação e a duração da fase.
    // As formas ficam 3x mais tempo na tela e surgem 3x mais espaçadas (o jogador tem 3x mais tempo para completar).
    // 22/12/2026: fatores separados. FLIGHT_SPEED_FACTOR divide a velocidade (1,2 = 2,5x a velocidade de 21/12, que era /3).
    // FLIGHT_SPAWN_FACTOR multiplica o intervalo de surgimento (1,2 = formas na tela o tempo todo, sem buracos).
    // Antes (21/12/2026): const FLIGHT_TIME_FACTOR = 3; (velocidade /3 e intervalo x3)
    const FLIGHT_SPEED_FACTOR = 1.2;
    const FLIGHT_SPAWN_FACTOR = 1.2;
    function startFlight() {
        $('geo-objects').replaceChildren();
        const w = arena.clientWidth, h = arena.clientHeight;
        flight = {
            targets: G.flightTargets(track), collected: 0, running: false,
            width: w, height: h, m: metrics(w, h), ship: { x: w * .2, y: h * .5 }, pointer: { x: w * .2, y: h * .5 },
            objects: [], spawnIn: .25, spawnCount: 0, switchRemaining: 0, hitFor: 0
        };
        applyMetrics();
        $('geo-ship').classList.remove('hit');
        updateTarget();
        drawShip();
        $('geo-flight-feedback').textContent = 'Colete 10 formas corretas. Errar tira pontos, mas mantém suas coletas.';
        overlay('Prepare sua nave!', `Procure ${currentTarget().name}. A nave segue seu mouse ou seu dedo com suavidade.${track >= 5 ? ' O alvo muda após 3 e 6 acertos.' : ''}`, 'COMEÇAR VOO');
        lastTime = 0;
        frameId = requestAnimationFrame(tick);
    }
    function resumeFlight() {
        if (!flight || completed) return;
        flight.running = true;
        flight.switchRemaining = 0;
        flight.pointer = { ...flight.ship };
        $('geo-flight-overlay').hidden = true;
        lastTime = 0;
        arena.focus({ preventScroll: true });
    }
    function pauseFlight() {
        if (!flight || completed) return;
        overlay('Voo pausado', 'Suas coletas e pontos estão mantidos. Continue quando estiver pronto.', 'CONTINUAR VOO');
    }
    function spawnShape() {
        const available = G.pool(track);
        // Uma figura correta a cada três surgimentos, além dos sorteios extras.
        const target = currentTarget();
        const shape = flight.spawnCount++ % 3 === 0 || Math.random() < .25 ? target : available[Math.floor(Math.random() * available.length)];
        const node = document.createElement('div');
        node.className = 'geo-flying-shape';
        node.innerHTML = G.svg(shape, G.PALETTE[Math.floor(Math.random() * G.PALETTE.length)]);
        const half = flight.m.shape / 2;
        const item = { shape, node, x: flight.width + half + 6, y: half + 6 + Math.random() * (flight.height - 2 * half - 12) };
        node.style.transform = `translate(${item.x - half}px, ${item.y - half}px)`;
        $('geo-objects').appendChild(node);
        flight.objects.push(item);
    }
    function collect(item) {
        const correct = item.shape.id === currentTarget().id;
        if (correct) {
            HY.score.correct();
            flight.collected++;
            $('geo-collected').textContent = `${flight.collected} / 10`;
            $('geo-flight-feedback').textContent = `+100 pontos! ${flight.collected} de 10 formas coletadas.`;
            if (flight.collected === 10) { HY.playWin(); finishChallenge(); return; }
            if (track >= 5 && [3, 6].includes(flight.collected)) {
                // Limpa os objetos antigos para não punir o jogador durante a troca.
                flight.objects.forEach(object => object.node.remove());
                flight.objects = [];
                flight.spawnCount = 0;
                flight.spawnIn = .5;
                updateTarget();
                overlay('NOVO ALVO!', `Agora colete: ${currentTarget().name}. Suas ${flight.collected} coletas continuam valendo.`, '', 2.5);
                $('geo-flight-feedback').textContent = `Atenção! Novo alvo: ${currentTarget().name}.`;
            }
        } else {
            HY.score.wrong();
            HY.playLose();
            flight.hitFor = .35;
            $('geo-ship').classList.add('hit');
            $('geo-flight-feedback').textContent = `−50 pontos. Procure ${currentTarget().name}. Coletas mantidas: ${flight.collected}/10.`;
        }
    }
    // Foguete (HY-Foguete.png) desenhado apontando para cima; girado 90° no sentido horário para apontar para a direita (direção do voo).
    // Antes: translate(x - sw/2px, y - sh/2px);  (sem rotate)
    function drawShip() { $('geo-ship').style.transform = `translate(${flight.ship.x - flight.m.sw / 2}px, ${flight.ship.y - flight.m.sh / 2}px) rotate(90deg)`; }
    // Girado 90°: a largura visual passa a ser sh e a altura sw, então as meias-medidas da hitbox trocam.
    // Antes: const bx = () => flight.m.sw / 2, by = () => flight.m.sh / 2;
    const bx = () => flight.m.sh / 2, by = () => flight.m.sw / 2;
    function tick(time) {
        if (!flight || completed) return;
        const dt = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
        lastTime = time;
        if (flight.switchRemaining > 0 && !document.hidden) {
            flight.switchRemaining -= dt;
            if (flight.switchRemaining <= 0) resumeFlight();
        } else if (flight.running && !document.hidden) {
            const speed = Math.max(135, Math.min(300, flight.width * .48));
            if (keys.size) {
                flight.pointer = {
                    x: clamp(flight.ship.x + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * speed * dt, bx(), flight.width - bx()),
                    y: clamp(flight.ship.y + ((keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)) * speed * dt, by(), flight.height - by())
                };
            }
            flight.ship = G.moveToward(flight.ship, flight.pointer, speed, dt);
            drawShip();
            flight.spawnIn -= dt;
            // Antes: flight.spawnIn = Math.max(.65, 1.15 - track * .035);
            // Agora (22/12/2026): intervalo x FLIGHT_SPAWN_FACTOR (1,2), para não haver buracos na tela.
            // Antes (21/12/2026): ... * FLIGHT_TIME_FACTOR (3). Agora: fator próprio FLIGHT_SPAWN_FACTOR (1,2).
            if (flight.spawnIn <= 0) { spawnShape(); flight.spawnIn = Math.max(.65, 1.15 - track * .035) * FLIGHT_SPAWN_FACTOR; }
            // Antes: flight.width * (.10 + track * .0035) (1,0x a 1,39x ao longo das 12 trilhas).
            // Agora: velocidade-base (10% da largura/s) x multiplicador explícito por trilha.
            // Antes (21/12/2026): flight.width * .10 * (TRACK_SPEED[track] || 1);  -> agora dividido por FLIGHT_TIME_FACTOR (3x mais tempo).
            // Antes (21/12/2026): ... / FLIGHT_TIME_FACTOR (3). Agora: / FLIGHT_SPEED_FACTOR (1,2) = 2,5x a velocidade anterior.
            const objectSpeed = flight.width * .10 * (TRACK_SPEED[track] || 1) / FLIGHT_SPEED_FACTOR;
            for (const item of [...flight.objects]) {
                item.x -= objectSpeed * dt;
                const half = flight.m.shape / 2;
                item.node.style.transform = `translate(${item.x - half}px, ${item.y - half}px)`;
                // Hitbox proporcional (≈70% da soma das meias-medidas, como no tamanho antigo 37x31).
                const collides = Math.abs(item.x - flight.ship.x) < (bx() + half) * .72 && Math.abs(item.y - flight.ship.y) < (by() + half) * .7;
                if (collides || item.x < -half - 6) {
                    item.node.remove();
                    flight.objects = flight.objects.filter(object => object !== item);
                    if (collides) { collect(item); if (completed || !flight.running) break; }
                }
            }
            flight.hitFor -= dt;
            if (flight.hitFor <= 0) $('geo-ship').classList.remove('hit');
        }
        if (flight && !completed) frameId = requestAnimationFrame(tick);
    }
    function setPointer(event) {
        if (!flight || !flight.running || (event.pointerType !== 'mouse' && event.pointerId !== activePointer)) return;
        const rect = arena.getBoundingClientRect();
        flight.pointer = {
            x: clamp(event.clientX - rect.left, bx(), flight.width - bx()),
            y: clamp(event.clientY - rect.top - (event.pointerType === 'mouse' ? 0 : by() + 20), by(), flight.height - by())
        };
    }
    arena.addEventListener('pointermove', setPointer);
    arena.addEventListener('pointerdown', event => {
        if (!flight || !flight.running || (activePointer !== null && activePointer !== event.pointerId)) return;
        activePointer = event.pointerId;
        if (event.pointerType !== 'mouse') arena.setPointerCapture(event.pointerId);
        setPointer(event);
    });
    function endPointer(event) {
        if (event.pointerId !== activePointer) return;
        activePointer = null;
        if (flight && event.pointerType !== 'mouse') flight.pointer = { ...flight.ship };
    }
    arena.addEventListener('pointerup', endPointer);
    arena.addEventListener('pointercancel', endPointer);
    arena.addEventListener('lostpointercapture', endPointer);
    arena.addEventListener('keydown', event => {
        if (!flight || !flight.running || !event.key.startsWith('Arrow')) return;
        event.preventDefault(); keys.add(event.key);
    });
    window.addEventListener('keyup', event => keys.delete(event.key));
    window.addEventListener('blur', () => { if (flight && (flight.running || flight.switchRemaining > 0)) pauseFlight(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && flight) pauseFlight(); });
    new ResizeObserver(() => {
        if (!flight || arena.clientWidth < 1) return;
        const w = arena.clientWidth, h = arena.clientHeight;
        const sx = w / flight.width, sy = h / flight.height;
        flight.m = metrics(w, h); applyMetrics();
        flight.ship.x = clamp(flight.ship.x * sx, bx(), w - bx());
        flight.ship.y = clamp(flight.ship.y * sy, by(), h - by());
        flight.pointer.x = clamp(flight.pointer.x * sx, bx(), w - bx());
        flight.pointer.y = clamp(flight.pointer.y * sy, by(), h - by());
        flight.objects.forEach(item => { item.x *= sx; item.y = clamp(item.y * sy, flight.m.shape / 2, h - flight.m.shape / 2); });
        flight.width = w; flight.height = h;
        drawShip();
    }).observe(arena);

    $('geo-launch').onclick = () => showScene('levels');
    $('geo-home-btn').onclick = () => showScene('home');
    $('geo-exit').onclick = () => showScene('levels');
    $('geo-result-map').onclick = () => showScene('levels');
    $('geo-confirm').onclick = confirmAnswer;
    $('geo-next').onclick = nextChallenge;
    $('geo-pause').onclick = pauseFlight;
    $('geo-resume').onclick = resumeFlight;
    HY.stars.init('galaxia-geometrica');
})();
