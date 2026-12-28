/* Víbora: tablero de 15 por 15. El juego espera tu primera dirección, también después de una pausa */
Object.assign(GAMES, { vibora: {
  name: 'Víbora', color: '#a3e07c', desc: 'Come, crece y no choques contigo.', fresh: true,
  subs: ['8 comidas, lenta y sin bordes', '12 comidas, sin bordes', '16 comidas, los bordes chocan', '20 comidas, más rápida', 'Por puntaje, cada vez más rápida', '24 comidas, con piedras', '28 comidas, más piedras', '34 comidas, muy rápida'], extra: 'Sin fin',
  goal: [8, 12, 16, 20, 0, 24, 28, 34], speed: [270, 225, 195, 165, 230, 150, 132, 112], rocks: [0, 0, 0, 0, 0, 6, 10, 12],
  how: ['Desliza el dedo, toca los botones o usa las flechas para cambiar de dirección.', 'Cada comida te hace crecer. Si chocas con tu cuerpo, se acaba.', 'En los dos primeros niveles sales por un lado y entras por el otro. Después, los bordes también chocan.', 'La estrella vale por 3 y dura poco. P pausa.'],
  make: (r, d) => ({ seed: E.ri(r, 1e9), goal: GAMES.vibora.goal[d], open: d < 2, rocks: GAMES.vibora.lay(r, GAMES.vibora.rocks[d]) }),
  // Piedras sueltas o de a dos, sin dejar callejones: cada casilla libre conserva dos salidas y todo queda conectado
  lay(r, n) {
    const N = 15, near = i => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i % N + a, ((i / N) | 0) + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N).map(([x, y]) => y * N + x);
    const fine = s => { const free = E.range(N * N).filter(i => !s.has(i)); if (free.some(i => near(i).filter(k => !s.has(k)).length < 2)) return false; const seen = new Set([free[0]]), q = [free[0]]; while (q.length) for (const k of near(q.pop())) if (!s.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } return seen.size === free.length; };
    let s = new Set(); for (let t = 0; s.size < n && t < 400; t++) { const x = 1 + E.ri(r, 13), y = 1 + E.ri(r, 13); if (Math.abs(y - 7) < 2) continue; const z = new Set(s).add(y * N + x); if (r() < .5) z.add(y * N + Math.min(13, x + 1)); if (fine(z)) s = z; } return [...s];
  },
  init: p => { const v = { s: [110, 109, 108], d: 1, n: 0, sc: 0, k: 0, f: -1, b: null }; GAMES.vibora.feed(v, p); return v; },
  feed(v, p) { const r = E.rng(p.seed + ':' + v.k++), free = E.range(225).filter(i => !v.s.includes(i) && !p.rocks.includes(i) && i !== v.b?.i); return v.f = free.length ? free[E.ri(r, free.length)] : -1; },
  mount(ctx) {
    const { p, d } = ctx, me = GAMES.vibora, N = 15, b = ctx.board, V = () => ctx.v, WAY = [[0, -1], [1, 0], [0, 1], [-1, 0]], NAMES = ['arriba', 'la derecha', 'abajo', 'la izquierda'];
    b.className = 'board fresh blo vib drag' + (p.open ? '' : ' wall'); b.style.setProperty('--w', N); b.style.setProperty('--h', N); b.tabIndex = 0; b.setAttribute('role', 'img');
    const cv = $h('canvas'), x = cv.getContext('2d'); b.append(cv);
    const strip = $h('div', 'strip'), A = $h('div'), B = $h('div'), na = $h('strong'), nb = $h('strong'); A.append(na, p.goal ? ' comidas' : ' puntos'); B.append('Largo ', nb); strip.append(A, B);
    const ks = $h('div', 'keys four'); [3, 0, 2, 1].forEach(i => { const k = $h('button'); k.type = 'button'; k.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIDES[i][2]}</svg>`; k.setAttribute('aria-label', 'Ir ' + toward(i)); k.onpointerdown = e => { e.preventDefault(); turn(i); }; k.onclick = e => { if (!e.detail) turn(i); }; ks.append(k); }); ctx.controls.append(strip, ks);
    let raf = 0, last = performance.now(), acc = 0, idle = true, turns = [], old = -1, over = false, held = false, grace = false, pop = 0, hurt = 0, dead = false;
    const pace = () => p.goal ? me.speed[d] : Math.max(88, me.speed[4] * Math.pow(.95, (V().n / 4) | 0));
    const ask = t => ctx.say(t || (V().n ? 'Elige una dirección para seguir.' : 'Desliza o usa las flechas para partir.'), true);
    function side() { const v = V(); na.textContent = p.goal ? `${Math.min(v.n, p.goal)}/${p.goal}` : v.sc; nb.textContent = v.s.length; b.setAttribute('aria-label', `Víbora de largo ${v.s.length}, va hacia ${NAMES[v.d]}. Comida en fila ${((v.f / N) | 0) + 1}, columna ${v.f % N + 1}`); }
    function turn(i) {
      if (over || ctx.locked()) return; const v = V(), from = turns.length ? turns[turns.length - 1] : v.d;
      if (idle) { if ((i + 2) % 4 === v.d) return ctx.say('No puedes darte vuelta en tu propio cuerpo.'); idle = false; acc = pace(); turns = [i]; ctx.say(''); ctx.say(p.goal ? `Llega a ${p.goal} comidas.` : 'Suma todo lo que puedas.', true); return; }
      if (i === from || (i + 2) % 4 === from || turns.length > 2) return; turns.push(i); snd(2, .025);
    }
    function ahead(i, w) { let a = i % N + WAY[w][0], c = ((i / N) | 0) + WAY[w][1]; if (p.open) { a = (a + N) % N; c = (c + N) % N; } else if (a < 0 || c < 0 || a >= N || c >= N) return -1; return c * N + a; }
    function step() {
      const v = V(); if (turns.length) v.d = turns.shift(); const to = ahead(v.s[0], v.d), eat = to === v.f, tail = v.s[v.s.length - 1], hit = to < 0 || p.rocks.includes(to) || v.s.includes(to) && !(to === tail && !eat);
      if (hit) { if (!grace) { grace = true; return; } return end(); } // un paso de gracia para alcanzar a doblar
      grace = false; v.s.unshift(to); old = eat ? -1 : v.s.pop();
      if (v.b && --v.b.t <= 0) v.b = null;
      if (v.b && to === v.b.i) { v.b = null; v.n += 3; v.sc += 30; pop = 1; [6, 9, 12].forEach((k, i) => setTimeout(() => snd(k, .07), i * 60)); say('Estrella, vale por 3'); score(); }
      else if (eat) { v.n++; v.sc += 10; pop = 1; snd(5 + v.n % 5, .09); if (navigator.vibrate) try { navigator.vibrate(10); } catch {} if (v.k % 5 === 0) { me.feed(v, p); v.b = { i: v.f, t: 45, m: 45 }; } if (me.feed(v, p) < 0) return won(); score(); }
      side();
    }
    function score() { if (p.goal && V().n >= p.goal) return won(); ctx.save(); }
    function won() { over = true; side(); if (!p.goal) return ctx.win(b, { score: V().sc }); setTimeout(() => ctx.win(b), calm() ? 0 : 350); }
    function end() { over = true; hurt = 1; snd(-5, .12); const v = V(); ctx.say(v.s.includes(ahead(v.s[0], v.d)) ? 'Chocaste con tu cuerpo.' : 'Chocaste.', true); setTimeout(() => { if (!dead) p.goal ? ctx.lose({ m: v.n, text: `Llegaste a ${v.n} de ${p.goal} comidas` }) : ctx.win(b, { score: v.sc }); }, calm() ? 0 : 850); }
    function draw(f) {
      const D = devicePixelRatio || 1, w = Math.round(b.clientWidth * D); if (!w) return; if (cv.width !== w) cv.width = cv.height = w;
      const s = w / N, v = V(), at = i => [i % N + .5, ((i / N) | 0) + .5], t = performance.now(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, w); x.setTransform(s, 0, 0, s, 0, 0);
      x.fillStyle = '#e9f5f1'; x.globalAlpha = .1; for (let i = 0; i < N * N; i++) { x.beginPath(); x.arc(...at(i), .06, 0, 7); x.fill(); } x.globalAlpha = 1;
      x.fillStyle = '#6f959b'; for (const i of p.rocks) { x.beginPath(); x.roundRect(i % N + .06, ((i / N) | 0) + .06, .88, .88, .14); x.fill(); }
      if (v.f >= 0) { const [a, c] = at(v.f), z = calm() ? 1 : 1 + Math.sin(t / 260) * .06; x.fillStyle = '#ff6a5e'; x.beginPath(); x.arc(a, c + .05, .34 * z, 0, 7); x.fill(); x.strokeStyle = '#8fe6a8'; x.lineWidth = .1; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, c - .26); x.lineTo(a + .16, c - .42); x.stroke(); }
      if (v.b) { const [a, c] = at(v.b.i); x.fillStyle = '#ffd23f'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? .19 : .42, q = k * Math.PI / 5 - Math.PI / 2; x.lineTo(a + Math.cos(q) * r, c + Math.sin(q) * r); } x.fill(); x.strokeStyle = '#ffd23f'; x.lineWidth = .08; x.beginPath(); x.arc(a, c, .56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v.b.t / v.b.m); x.stroke(); }
      // puntos seguidos, sin saltos al cruzar un borde
      const q = [at(v.s[0])]; const go = i => { const [a, c] = at(i), z = q[q.length - 1], fix = (k, l) => k + N * Math.round((l - k) / N); q.push([fix(a, z[0]), fix(c, z[1])]); }; for (let i = 1; i < v.s.length; i++) go(v.s[i]);
      if (f < 1) { const mix = (a, c, k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k]; if (old >= 0) { go(old); const e = q.length - 1; q[e] = mix(q[e], q[e - 1], f); } q[0] = mix(q[1], q[0], f); }
      const body = hurt ? '#ff8f86' : '#8fe6a8', spots = p.open ? [-N, 0, N] : [0];
      for (const X of spots) for (const Y of spots) {
        x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = body; x.lineWidth = .74; x.beginPath(); q.forEach(z => x.lineTo(...z)); x.stroke(); x.strokeStyle = '#143338'; x.globalAlpha = .16; x.lineWidth = .2; x.setLineDash([.01, .5]); x.beginPath(); q.slice(1).forEach(z => x.lineTo(...z)); x.stroke(); x.globalAlpha = 1; x.setLineDash([]);
        const [a, c] = q[0], [h, g] = WAY[turns[0] ?? v.d] && WAY[v.d], r = .45 + pop * .1; x.fillStyle = hurt ? '#ff6a5e' : '#c9f7a6'; x.beginPath(); x.roundRect(a - r, c - r, 2 * r, 2 * r, .26); x.fill(); x.fillStyle = '#0c2326'; for (const m of [-1, 1]) { x.beginPath(); x.arc(a + h * .14 - g * m * .2, c + g * .14 + h * m * .2, .085, 0, 7); x.fill(); } x.restore();
      }
    }
    function loop(t) {
      raf = requestAnimationFrame(loop); const dt = Math.min(60, t - last); last = t; if (pop > 0) pop = Math.max(0, pop - dt / 220);
      if (!over) { if (ctx.locked()) { if (!idle) { idle = true; turns = []; } if (!held) { held = true; if (typeof P !== 'undefined' && P?.paused) ctx.say('En pausa. Toca Pausa o la tecla P para seguir.', true); } } else if (held) { held = false; ask(); } else if (!idle) { acc += dt; const z = pace(); while (acc >= z && !over && !idle) { acc -= z; step(); } } }
      draw(over || idle || grace || calm() ? 1 : Math.min(1, acc / pace()));
    }
    side(); ask(); raf = requestAnimationFrame(loop);
    let o = null; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch {} o = [e.clientX, e.clientY]; });
    b.addEventListener('pointermove', e => { if (!o) return; const a = e.clientX - o[0], c = e.clientY - o[1]; if (Math.max(Math.abs(a), Math.abs(c)) < 18) return; turn(Math.abs(a) > Math.abs(c) ? a > 0 ? 1 : 3 : c > 0 ? 2 : 0); o = [e.clientX, e.clientY]; }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { o = null; });
    return { noHint: true, noUndo: true, pausable: true, draw: side, destroy() { dead = true; cancelAnimationFrame(raf); }, key(e) { const i = { arrowup: 0, w: 0, arrowright: 1, d: 1, arrowdown: 2, s: 2, arrowleft: 3, a: 3 }[e.key.toLowerCase()]; if (i == null) return false; if (!e.repeat) turn(i); return true; } };
  }
} });
