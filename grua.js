/* Grúa: el piso cuelga y se balancea; se suelta con un toque. Una torre chueca se mece más */
Object.assign(GAMES, { grua: {
  name: 'Grúa', color: '#ffe27d', desc: 'Suelta cada piso justo a tiempo y levanta la torre más alta.',
  subs: ['8 pisos, lenta', '12 pisos', '16 pisos, la torre se mece', '20 pisos', 'Por vecinos, cada vez más rápida', '24 pisos, más rápida', '28 pisos, se mece más', '32 pisos, muy rápida'], extra: 'Sin fin',
  floors: [8, 12, 16, 20, 0, 24, 28, 32], reach: [1, 1.15, 1.3, 1.4, 1.2, 1.5, 1.55, 1.6], beat: [3.3, 3, 2.75, 2.55, 2.9, 2.4, 2.28, 2.16], sway: [0, .03, .08, .12, .05, .16, .2, .24], fit: [.62, .58, .55, .52, .56, .5, .49, .48], TOP: .085, LIVES: 3,
  how: ['Toca el tablero, el botón Soltar o la barra espaciadora para dejar caer el piso.', 'Mientras más centrado cae, mejor. Si queda muy afuera se cae, y tienes 3 vidas.', 'Una torre chueca se mece más. Cada piso perfecto la endereza.', '5 perfectos seguidos te devuelven una vida. P pausa.'],
  make: (r, d, lv) => ({ n: GAMES.grua.floors[d], seed: E.ri(r, 1e9), tone: (lv || 0) % 5 }), init: () => ({ n: 0, b: [], u: 0, c: 0, h: 3, sc: 0, t: 0 }),
  // Ritmo de la grúa y del vaivén según lo construido
  pace(d, n) { const me = GAMES.grua, k = d === 4 ? Math.min(1, n / 45) : 0; return { A: me.reach[d] + .4 * k, T: me.beat[d] - .8 * k, S: me.sway[d] + .2 * k, fit: me.fit[d] - .08 * k }; },
  lean(d, v, t) { const q = GAMES.grua.pace(d, v.n); return Math.min(.6, (q.S + v.u) * Math.min(1, v.n / 8)) * Math.sin(t * 1.15); },
  // Deja caer un piso en x (medido desde el centro de la torre): 2 perfecto, 1 queda, 0 se cae
  land(d, v, x) {
    const me = GAMES.grua, q = me.pace(d, v.n), o = v.n ? x : 0, top = v.b.length ? v.b[v.b.length - 1] : 0; if (Math.abs(o) > q.fit) { v.h--; v.c = 0; return 0; }
    const ok = v.n > 0 && Math.abs(o) <= me.TOP; v.n++; v.b.push(ok ? top : top + o); if (v.b.length > 16) v.b.shift(); if (ok) { v.c++; v.u *= .45; if (v.c % 5 === 0 && v.h < me.LIVES) v.h++; } else if (v.n > 1) { v.c = 0; v.u = Math.min(.4, v.u * .85 + Math.abs(o) * .16); } v.sc += ok ? 2 + Math.min(8, v.c) : Math.abs(o) < q.fit * .5 ? 2 : 1; return ok ? 2 : 1;
  },
  mount(ctx) {
    const { p, d } = ctx, me = GAMES.grua, V = () => ctx.v, b = ctx.board, FH = .72, GR = 15, T = Math.PI * 2, HOOK = 1.8;
    b.className = 'board fresh blo vib tow drag'; b.style.setProperty('--w', 10); b.style.setProperty('--h', 12); b.tabIndex = 0; b.setAttribute('role', 'img');
    const cv = $h('canvas'), x = cv.getContext('2d'); b.append(cv);
    const strip = $h('div', 'strip hud'), A = $h('div'), B = $h('div'), na = $h('strong'), nb = $h('strong'); if (p.n) A.append('Piso ', na); else A.append(na, ' vecinos'); B.append('Vidas ', nb); strip.append(A, B); strip.setAttribute('aria-hidden', 'true'); b.append(strip);
    const go = $h('button', 'drop', 'Soltar'); go.type = 'button'; go.onpointerdown = e => { e.preventDefault(); drop(); }; go.onclick = e => { if (!e.detail) drop(); }; ctx.controls.append(go);
    const [WALL, LOW] = [['#ff9c7a', '#d9714f'], ['#8fb8ff', '#6189d6'], ['#ffd55e', '#d3a52c'], ['#8fe0b4', '#58b083'], ['#cdb6ff', '#9a80d8']][p.tone], INK = '#0c2326';
    let raf = 0, last = performance.now(), dead = false, over = false, held = false, state = 'hang', born = 0, fx = 0, fy = 0, vy = 0, fr = 0, tum = 0, cam = V().n * FH, cx = 0, puffs = [], folk = [], pop = null, squash = 0, flag = 0, shake = 0;
    const tip = () => V().b.length ? V().b[V().b.length - 1] : 0, roof = () => p.n && V().n === p.n - 1, swing = () => { const q = me.pace(d, V().n); return q.A * Math.sin(V().t * T / q.T); }; cx = tip();
    const ask = () => ctx.say('Suéltalo cuando pase sobre la torre.', true);
    function side() { const v = V(); na.textContent = p.n ? `${v.n}/${p.n}` : v.sc; nb.textContent = v.h; b.setAttribute('aria-label', `Torre de ${v.n} ${v.n === 1 ? 'piso' : 'pisos'}${p.n ? ` de ${p.n}` : `, ${v.sc} vecinos`}. ${v.h} ${v.h === 1 ? 'vida' : 'vidas'}`); }
    function drop() { if (over || ctx.locked() || state !== 'hang' || born < .25) return; state = 'fall'; fx = cx + swing(); fy = V().n * FH + HOOK; vy = 0; fr = swing() * -.09; snd(2, .05); }
    function tick(dt) {
      const v = V(); v.t += dt; born += dt;
      if (state === 'fall') { vy += GR * dt; fy -= vy * dt; fr *= Math.exp(-dt * 7); if (fy <= v.n * FH) { fy = v.n * FH; hit(); } }
      else if (state === 'tumble') { vy += GR * dt; fy -= vy * dt; fx += tum * 1.3 * dt; fr += tum * 3.2 * dt; if (fy < v.n * FH - 5) next(); }
    }
    function next() { state = 'hang'; born = 0; if (V().h <= 0) return end(); }
    function hit() {
      const v = V(), sw = me.lean(d, v, v.t), top = tip() + sw, o = fx - top, had = v.h, r = me.land(d, v, o); side();
      if (!r) { state = 'tumble'; tum = Math.sign(o) || 1; vy = -2.2; shake = 1; snd(-4, .1); if (navigator.vibrate) try { navigator.vibrate(30); } catch {} ctx.say(v.h ? `Se cayó. Te ${v.h === 1 ? 'queda 1 vida' : `quedan ${v.h} vidas`}.` : 'Se cayó el último piso.'); ctx.save(); return; }
      squash = 1; state = 'hang'; born = 0; const y = (v.n - 1) * FH, back = v.h > had;
      for (let i = 0; i < (calm() ? 0 : r === 2 ? 12 : 5); i++) puffs.push({ x: tip() + (Math.random() - .5) * 1.1, y: y + (r === 2 ? Math.random() * FH : .03), u: (Math.random() - .5) * 2, w: Math.random() * (r === 2 ? 1.8 : .7), t: 0, s: r === 2 });
      if (!calm() && v.n > 1) for (let i = 0; i < (r === 2 ? 2 : 1); i++) folk.push({ n: v.n - 1, s: Math.random() < .5 ? -1 : 1, t: -i * .35, c: ['#ff6a5e', '#ffd23f', '#62d2e0', '#ff8ac8'][Math.random() * 4 | 0] });
      if (r === 2) { pop = { t: 0, s: back ? 'Vida de vuelta' : v.c > 1 ? `Perfecto x${v.c}` : 'Perfecto' }; [4, 7, 9].forEach((k, i) => setTimeout(() => snd(k + Math.min(5, v.c), .08), i * 55)); } else snd(1 + v.n % 5, .09);
      if (navigator.vibrate) try { navigator.vibrate(r === 2 ? 14 : 7); } catch {} if (p.n && v.n >= p.n) return won(); ctx.save();
    }
    function won() { over = true; ctx.say('Torre terminada.', true); setTimeout(() => { if (!dead) ctx.win(b); }, calm() ? 0 : 1000); }
    function end() { over = true; const v = V(); ctx.say('Sin vidas.', true); setTimeout(() => { if (!dead) p.n ? ctx.lose({ m: v.n, text: `Tu torre llegó a ${v.n} de ${p.n} pisos` }) : ctx.win(b, { score: v.sc }); }, calm() ? 0 : 500); }
    /* ---------- Dibujo ---------- */
    const city = (() => { const r = E.rng(p.seed + ':c'), o = []; for (const [k, l] of [['#1a4147', .25], ['#1f4b52', .45]]) for (let X = -5; X < 5;) { const w = .7 + r() * .9; o.push({ x: X, w, h: 1.6 + r() * (l < .3 ? 5 : 3), k, l, s: r() }); X += w + r() * .25; } return o; })(), stars = (() => { const r = E.rng(p.seed + ':s'); return E.range(60).map(() => [r(), r() * 26, r()]); })();
    function flat(n, first, cap) { // un piso, con su esquina inferior centrada en 0,0
      const hc = root.classList.contains('hc'); x.fillStyle = WALL; x.beginPath(); x.roundRect(-.5, -FH, 1, FH, .035); x.fill(); x.fillStyle = LOW; x.fillRect(-.5, -.09, 1, .09); x.fillRect(.36, -FH, .14, FH); x.fillStyle = 'rgb(255 255 255/.4)'; x.fillRect(-.5, -FH, 1, .06);
      const r = E.rng(p.seed + ':' + n); if (first) { x.fillStyle = INK; x.beginPath(); x.roundRect(-.15, -.5, .26, .5, [.05, .05, 0, 0]); x.fill(); x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(.05, -.24, .022, 0, 7); x.fill(); }
      for (const X of first ? [-.4, .17] : [-.38, -.1, .18]) { const w = first ? .17 : .18, on = r() < .62; x.fillStyle = INK; x.beginPath(); x.roundRect(X - .02, -.56, w + .04, .4, .03); x.fill(); x.fillStyle = on ? '#fff0b3' : '#2c5b63'; x.beginPath(); x.roundRect(X, -.54, w, .36, .02); x.fill(); x.fillStyle = INK; x.fillRect(X, -.375, w, .025); if (on && r() < .4) { x.fillStyle = INK; x.beginPath(); x.arc(X + w / 2, -.31, .045, 0, 7); x.fill(); x.beginPath(); x.roundRect(X + w / 2 - .06, -.265, .12, .085, .03); x.fill(); } }
      if (hc) { x.strokeStyle = '#fff'; x.lineWidth = .025; x.strokeRect(-.49, -FH + .01, .98, FH - .02); }
      if (cap) { x.fillStyle = LOW; x.beginPath(); x.moveTo(-.58, -FH); x.lineTo(-.3, -FH - .34); x.lineTo(.3, -FH - .34); x.lineTo(.58, -FH); x.fill(); x.fillStyle = INK; x.fillRect(-.012, -FH - .62, .024, .3); x.fillStyle = '#ff6a5e'; const k = calm() ? 0 : Math.sin(V().t * 6) * .03; x.beginPath(); x.moveTo(.012, -FH - .62); x.lineTo(.26, -FH - .54 + k); x.lineTo(.012, -FH - .46); x.fill(); }
    }
    function paint() {
      const D = devicePixelRatio || 1, w = Math.round(b.clientWidth * D), h = Math.round(b.clientHeight * D); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const v = V(), u = Math.min(w / 5.2, h / 6.5), H = h / u, W = w / u, base = H - .45 - Math.min(2.5, cam); // altura de la cima en el cuadro
      const Y = y => base - (y - cam), jolt = calm() ? 0 : Math.sin(shake * 30) * shake * .05; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(u, 0, 0, u, w / 2 + jolt * u, 0);
      const ground = Y(0), sky = Math.max(0, cam - 4); x.fillStyle = '#e9f5f1'; stars.forEach(([a, c, s]) => { const y = H - ((c + 7) - cam * .35); if (y > 0 && y < H) { x.globalAlpha = Math.min(.7, sky * .1) * (.4 + s * .6); x.beginPath(); x.arc((a - .5) * W, y, .012 + s * .014, 0, 7); x.fill(); } }); x.globalAlpha = 1;
      for (const c of city) { const y = H + cam * c.l - .3; x.fillStyle = c.k; x.fillRect(c.x - cx * c.l * .3, y - c.h, c.w, c.h + 4); x.fillStyle = 'rgb(255 240 179/.1)'; for (let i = 0; i < 5; i++) if ((c.s * 97 * (i + 1) | 0) % 3) x.fillRect(c.x - cx * c.l * .3 + c.w * .22, y - c.h + .25 + i * .42, c.w * .2, .16); }
      if (ground < H + .2) { x.fillStyle = '#2b5f57'; x.fillRect(-W, ground, W * 2, H); x.fillStyle = '#3b7a70'; x.fillRect(-W, ground, W * 2, .07); }
      const sw = me.lean(d, v, v.t), first = v.n - v.b.length, K = Math.min(v.n, 9), bend = i => { const k = (i + 1 - (v.n - K)) / (K || 1); return k <= 0 ? 0 : sw * Math.pow(k, 1.6); };
      for (let i = Math.max(first, v.n - 9); i < v.n; i++) { const X = v.b[i - first] - cx + bend(i), y = Y(i * FH); if (y - FH - .7 > H) continue; x.save(); x.translate(X, y); x.rotate(sw * .05 * Math.max(0, (i + 1 - v.n + K) / (K || 1))); if (i === v.n - 1 && squash > 0 && !calm()) x.scale(1 + squash * .05, 1 - squash * .08); flat(i, i === 0, p.n && i === p.n - 1); x.restore(); }
      // grúa: cable, gancho y piso colgando
      const wait = calm() ? 1 : Math.min(1, born / .25), up = (1 - wait) * 1.6, s = swing(), hy = Y(v.n * FH + HOOK + FH + .16) - up, hx = s;
      if (!over && v.h > 0) { const still = state === 'hang'; x.strokeStyle = '#9fc0bd'; x.lineWidth = .035; x.beginPath(); x.moveTo(s * .25, -.1); x.lineTo(hx, hy); x.stroke(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(hx, hy, .075, 0, 7); x.fill(); if (still) { x.strokeStyle = '#ffd23f'; x.lineWidth = .03; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx - .38, hy + .17); x.moveTo(hx, hy); x.lineTo(hx + .38, hy + .17); x.stroke(); x.save(); x.translate(hx, hy + .16 + FH); x.rotate(s * -.05); flat(v.n, v.n === 0, roof()); x.restore(); } }
      if (state === 'fall' || state === 'tumble') { x.save(); x.translate(fx - cx, Y(fy) - FH / 2); x.rotate(fr); x.translate(0, FH / 2); flat(v.n, v.n === 0, roof()); x.restore(); }
      for (const q of puffs) { x.globalAlpha = Math.max(0, 1 - q.t * 1.7); x.fillStyle = q.s ? '#ffe27d' : '#cfe0dc'; const X = q.x - cx + q.u * q.t, y = Y(q.y + q.w * q.t - (q.s ? 1.4 * q.t * q.t : 0)), r = q.s ? .06 : .05 + q.t * .12; x.beginPath(); if (q.s) { for (let k = 0; k < 8; k++) { const z = k * Math.PI / 4, m = k % 2 ? r * .35 : r * 1.3; x.lineTo(X + Math.cos(z) * m, y + Math.sin(z) * m); } } else x.arc(X, y, r, 0, 7); x.fill(); } x.globalAlpha = 1;
      for (const f of folk) if (f.t > 0) { const i = f.n - first; if (i < 0 || i >= v.b.length) continue; const k = Math.min(1, f.t / 1.9), X = v.b[i] - cx + bend(f.n) + f.s * (1 - k) * 1.5 + Math.sin(f.t * 5) * .06 * (1 - k), y = Y(f.n * FH + .3 + (1 - k) * 1.5); x.globalAlpha = Math.min(1, f.t * 4, (1 - k) * 6); x.fillStyle = f.c; x.beginPath(); x.arc(X, y - .2, .15, Math.PI, 0); x.fill(); x.strokeStyle = '#e9f5f1'; x.lineWidth = .02; x.beginPath(); x.moveTo(X, y - .2); x.lineTo(X, y); x.stroke(); x.fillStyle = '#e9f5f1'; x.beginPath(); x.arc(X, y - .02, .045, 0, 7); x.fill(); x.beginPath(); x.roundRect(X - .04, y + .03, .08, .12, .03); x.fill(); } x.globalAlpha = 1;
      if (pop) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = Math.min(1, 2.4 - pop.t * 2.4); x.font = `800 ${w * .058}px Figtree,system-ui,sans-serif`; x.textAlign = 'center'; const py = Y(cam + 1.05) * u, tw = x.measureText(pop.s).width; x.fillStyle = '#ffe27d'; x.beginPath(); x.roundRect(w / 2 - tw / 2 - w * .035, py - w * .055, tw + w * .07, w * .08, w * .012); x.fill(); x.fillStyle = INK; x.fillText(pop.s, w / 2, py + w * .005); x.globalAlpha = 1; }
    }
    function loop(t) {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; const stop = ctx.locked() && !over;
      if (stop) { if (!held) { held = true; if (typeof P !== 'undefined' && P?.paused) ctx.say('En pausa. Toca Pausa o la tecla P para seguir.', true); } } else if (held) { held = false; ask(); }
      if (!stop) { if (over) V().t += dt; else for (let k = 0; k < 2 && !over; k++) tick(dt / 2); const m = 1 - Math.exp(-dt * 6); cam += (V().n * FH - cam) * m; const a = tip() - cx; cx += a * m; if (state === 'fall') fx += 0; squash = Math.max(0, squash - dt * 5); shake = Math.max(0, shake - dt * 3); puffs = puffs.filter(q => (q.t += dt) < .6); folk = folk.filter(q => (q.t += dt) < 1.9); if (pop && (pop.t += dt) > 1) pop = null; }
      paint();
    }
    side(); ask(); raf = requestAnimationFrame(loop);
    b.addEventListener('pointerdown', e => { if (e.button) return; drop(); });
    return { noHint: true, noUndo: true, pausable: true, draw: side, destroy() { dead = true; cancelAnimationFrame(raf); }, key(e) { if (![' ', 'Enter', 'ArrowDown'].includes(e.key)) return false; if (!e.repeat) drop(); return true; } };
  }
} });
