/* Rebote: la pelota cae sola y tú giras la torre. Dibujo 3D propio sobre canvas, de abajo hacia arriba */
Object.assign(GAMES, { rebote: {
  name: 'Rebote', color: '#f3b4ea', desc: 'Gira la torre y deja caer la pelota hasta abajo.',
  subs: ['12 pisos, lenta', '16 pisos', '20 pisos', '24 pisos, algunos giran', 'Por puntaje, cada vez más difícil', '28 pisos, más rápida', '32 pisos, giran más', '36 pisos, la más rápida'], extra: 'Sin fin',
  floors: [12, 16, 20, 24, 0, 28, 32, 36], beat: [.88, .82, .76, .72, .8, .69, .66, .63],
  how: ['Desliza el dedo a los lados, mantén un botón o usa las flechas para girar la torre.', 'Haz que la pelota caiga por los espacios. Llega al piso amarillo.', 'No caigas en las zonas rojas con rayas.', 'Si pasas 3 pisos sin rebotar, la pelota se enciende y rompe el siguiente, aunque sea rojo. P pausa.'],
  make: (r, d, lv) => ({ seed: E.ri(r, 1e9), n: GAMES.rebote.floors[d], d, tone: (lv || 0) % 5 }), init: () => ({ i: 0, r: 0, sc: 0, t: 0 }),
  // Piso i: tramos {a, w, k} en radianes, k: 0 suelo, 1 zona roja. Lo que falta es espacio
  ring(p, i) {
    const R = Math.PI / 180, T = Math.PI * 2; if (p.n && i >= p.n) return { goal: true, spin: 0, s: [{ a: 0, w: T, k: 0 }], gaps: [] };
    const q = p.n ? p.d > 4 ? p.d - 1 : p.d : Math.min(6, i / 14), at = (a, k = q) => { const j = Math.floor(k); return a[j] + ((a[j + 1] ?? a[j]) - a[j]) * (k - j); };
    const mid = k => E.rng(p.seed + ':g' + k)() * T, r = E.rng(p.seed + ':' + i), gw = at([84, 74, 66, 60, 56, 53, 50]) * R, c = i ? mid(i) : 2 + mid(0) / T * 2.3, gaps = [[c - gw / 2, gw]];
    if (r() < at([.3, .25, .2, .2, .15, .1, .1])) gaps.push([c + (110 + r() * 100) * R, gw * .8]);
    const turn = a => ((a % T) + T) % T, bad = [], hit = (a, w, l, pad) => l.some(([x, y]) => turn(a - x + pad) < y + pad || turn(x - a + pad) < w + pad), above = i ? mid(i - 1) : 0, pw = at([84, 74, 66, 60, 56, 53, 50]) * R, wide = q < 4 ? 1.3 : 1.1, keep = [[above - pw * wide / 2, pw * wide]] /* siempre hay suelo bajo el espacio anterior */;
    const want = i < 1 ? 0 : Math.round(at([.7, 1, 1.4, 1.6, 1.8, 2, 2.2]) + r() - .5); for (let t = 0; t < 40 && bad.length < want; t++) { const w = (at([26, 28, 29, 30, 30, 31, 32]) + r() * 12) * R, a = r() * T; if (!hit(a, w, gaps, .06) && !hit(a, w, bad, .5) && !hit(a, w, keep, 0)) bad.push([a, w]); }
    const cut = [...gaps.map(g => [turn(g[0]), g[1], -1]), ...bad.map(g => [turn(g[0]), g[1], 1])].sort((a, b) => a[0] - b[0]), s = []; cut.forEach(([a, w, k], j) => { if (k > 0) s.push({ a, w, k }); const e = a + w, nx = cut[(j + 1) % cut.length][0] + (j + 1 === cut.length ? T : 0); if (nx - e > .001) s.push({ a: e, w: nx - e, k: 0 }); });
    const spin = i > 1 && r() < at([0, 0, 0, .14, .18, .22, .27]) ? (r() < .5 ? -1 : 1) * (.3 + r() * at([0, 0, 0, .1, .15, .2, .25])) : 0; return { s, spin, gaps };
  },
  mount(ctx) {
    const { p, d } = ctx, me = GAMES.rebote, V = () => ctx.v, T = Math.PI * 2, b = ctx.board, STEP = 2.9, RO = 2.65, RI = 1, BR = .33, BP = 1.85, HOP = 1.75, THICK = .38;
    b.className = 'board fresh blo vib tow drag'; b.style.setProperty('--w', 10); b.style.setProperty('--h', 12); b.tabIndex = 0; b.setAttribute('role', 'img');
    const cv = $h('canvas'), x = cv.getContext('2d'); b.append(cv);
    const strip = $h('div', 'strip'), A = $h('div'), B = $h('div'), na = $h('strong'), nb = $h('strong'); if (p.n) { A.append('Piso ', na); B.append('Faltan ', nb); } else { A.append(na, ' puntos'); B.append('Piso ', nb); } strip.append(A, B);
    const ks = $h('div', 'keys two'); let hold = 0, push = 0; [[-1, 3, 'izquierda'], [1, 1, 'derecha']].forEach(([w, i, t]) => { const k = $h('button'); k.type = 'button'; k.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIDES[i][2]}</svg>`; k.setAttribute('aria-label', `Girar a la ${t}`); k.onpointerdown = e => { e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch {} press(w); }; k.onpointerup = k.onpointercancel = k.onlostpointercapture = () => { if (hold === w) hold = 0; }; k.oncontextmenu = e => e.preventDefault(); k.onclick = e => { if (!e.detail) turn(w * .3); }; ks.append(k); }); strip.classList.add('hud'); strip.setAttribute('aria-hidden', 'true'); b.append(strip); ctx.controls.append(ks);
    const memo = new Map(), ring = i => { if (!memo.has(i)) memo.set(i, me.ring(p, i)); return memo.get(i); };
    const TONE = ['#7fdccb', '#94b8ff', '#c8b0ff', '#a6e59a', '#8fdcf5'][p.tone], BG = '#143338', norm = a => ((a % T) + T) % T;
    let raf = 0, last = performance.now(), idle = true, held = false, over = false, dead = false, y = HOP, vy = 0, eye = 0, combo = 0, bits = [], spots = [], trail = [], squash = 0, pop = null, burst = 0, lost = 0;
    const G = 8 * HOP / me.beat[d] ** 2, face = i => V().r + ring(i).spin * V().t, floor = i => -i * STEP;
    y = floor(V().i) + HOP; eye = floor(V().i);
    const ask = () => ctx.say('Desliza o usa las flechas para girar.', true);
    function side() { const v = V(); if (p.n) { na.textContent = `${v.i}/${p.n}`; nb.textContent = p.n - v.i; } else { na.textContent = v.sc; nb.textContent = v.i; } b.setAttribute('aria-label', `Torre de Rebote. Piso ${v.i}${p.n ? ` de ${p.n}` : `, ${v.sc} puntos`}`); }
    function begin() { if (over || ctx.locked()) return false; if (idle) { idle = false; ctx.say(''); ctx.say(p.n ? 'Llega al piso amarillo.' : 'Baja todo lo que puedas.', true); } return true; }
    function turn(a) { if (begin()) V().r += a; }
    function press(w) { if (begin()) { hold = w; push = 0; } }
    // Qué hay bajo la pelota: -1 espacio, 0 suelo, 1 zona roja. Los bordes perdonan un poco
    function under(i) { const q = ring(i), a = norm(-face(i)); if (q.goal) return 0; let z = -1; for (const s of q.s) { const o = norm(a - s.a); if (o < s.w) z = s.k && (o < .07 || s.w - o < .07) ? 0 : s.k; } if (z < 0 && q.gaps.every(([g, w]) => { const o = norm(a - g); return o < .035 || o > w - .035; })) z = 0; return z; }
    function shatter(i, hot) { const q = ring(i), f = face(i); if (!calm()) q.s.forEach(s => { for (let a = 0; a < s.w - .01; a += .8) bits.push({ y: floor(i), a: s.a + f + a, w: Math.min(.8, s.w - a), k: s.k, t: 0, hot }); }); }
    function tick(dt) {
      const v = V(); v.t += dt; if (hold) { push = Math.min(1, push + dt * 5); v.r += hold * (1.1 + 2.5 * push) * dt; }
      vy = Math.max(-19, vy - G * dt); const was = y; y += vy * dt;
      while (vy < 0 && y <= floor(v.i) && was >= floor(v.i) - .001 && !over) {
        const z = under(v.i), hot = combo >= 3;
        if (ring(v.i).goal) { y = floor(v.i); vy = 0; squash = 1; return won(); }
        if (z < 0) { shatter(v.i); v.i++; combo++; v.sc += combo; snd(Math.min(14, 1 + combo * 2), .07); if (combo > 1) pop = { t: 0, s: p.n ? `${combo} seguidos` : `+${combo}` }; if (combo === 3) say('Pelota encendida'); side(); if (y > floor(v.i)) break; continue; }
        if (hot) { shatter(v.i, true); v.i++; v.sc += 5; combo = 0; burst = 1; y = floor(v.i - 1); bounce(); snd(12, .12); snd(-2, .1); buzz(18); pop = { t: 0, s: p.n ? 'Lo rompiste' : '+5' }; side(); ctx.save(); break; }
        if (z > 0) { y = floor(v.i); return end(); }
        y = floor(v.i); combo = 0; bounce(); spots.push({ i: v.i, a: -face(v.i), s: Math.random() * 6 }); if (spots.length > 24) spots.shift(); snd(3, .045); ctx.save(); break;
      }
    }
    const buzz = n => { if (navigator.vibrate) try { navigator.vibrate(n); } catch {} };
    function bounce() { vy = Math.sqrt(2 * G * HOP); squash = 1; }
    function won() { over = true; side(); snd(9, .1); setTimeout(() => { if (!dead) ctx.win(b); }, calm() ? 0 : 450); }
    function end() { over = true; lost = 1; vy = 0; squash = 1; const v = V(); buzz(40); snd(-5, .12); ctx.say('Caíste en una zona roja.', true); setTimeout(() => { if (!dead) p.n ? ctx.lose({ m: v.i, text: `Llegaste al piso ${v.i} de ${p.n}` }) : ctx.win(b, { score: v.sc }); }, calm() ? 0 : 850); }
    /* ---------- Dibujo ---------- */
    const CH = 5.6, CD = 10.5, TH = Math.atan2(CH + 2.3, CD), sn = Math.sin(TH), cs = Math.cos(TH); let W = 0, H = 0, F = 0;
    const pr = (X, Y, Z) => { const a = Y - eye - CH, c = Z - CD, dp = -a * sn - c * cs; return [W / 2 + F * X / dp, H * .37 - F * (a * cs - c * sn) / dp, F / dp]; };
    const pol = (r, a, Y, o) => pr(r * Math.sin(a) + (o?.x || 0), Y + (o?.y || 0), r * Math.cos(a) + (o?.z || 0));
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, c, k) => { const m = hex(a), n = hex(c); return `rgb(${m.map((v, i) => Math.round(v + (n[i] - v) * k)).join()})`; };
    const path = q => { x.beginPath(); q.forEach(z => x.lineTo(z[0], z[1])); x.closePath(); };
    const arc = (r, a, w, Y, o) => { const n = Math.max(2, Math.ceil(w / .1)), q = []; for (let i = 0; i <= n; i++) q.push(pol(r, a + w * i / n, Y, o)); return q; };
    const slab = (a, w, Y, o) => path([...arc(RO, a, w, Y, o), ...arc(RI, a, w, Y, o).reverse()]);
    function stripes(a, w, Y, fade, o) { x.strokeStyle = mix('#5c0f1c', BG, fade); const n = Math.max(2, Math.round(w / .17)); for (let i = 0; i < n; i++) { const c = a + w * (i + .5) / n, m = pol(1.35, c, Y, o), e = pol(2.35, c + .05, Y, o); x.lineWidth = m[2] * .07; x.beginPath(); x.moveTo(m[0], m[1]); x.lineTo(e[0], e[1]); x.stroke(); } }
    function disc(i) {
      const q = ring(i), f = face(i), Y = floor(i), fade = Math.min(.86, Math.max(0, (-Y + eye) / STEP) * .095), vis = Math.acos(RO / CD), top = k => q.goal ? '#ffd23f' : k ? '#ff5a55' : TONE, dim = (c, m) => mix(c, BG, m), low = k => q.goal ? '#c9971c' : k ? '#a82a35' : WALL;
      // caras de los cortes, después el canto y al final la superficie
      if (!q.goal) for (const s of q.s) for (const [a, m] of [[s.a + f, -1], [s.a + s.w + f, 1]]) { const nx = Math.cos(a) * m, nz = -Math.sin(a) * m, X = 1.8 * Math.sin(a), Z = 1.8 * Math.cos(a); if (-X * nx + (CD - Z) * nz <= 0) continue; path([pol(RI, a, Y), pol(RO, a, Y), pol(RO, a, Y - THICK), pol(RI, a, Y - THICK)]); x.fillStyle = dim(low(s.k), Math.min(.9, fade + .12)); x.fill(); }
      for (const s of q.s) { const a0 = norm(s.a + f); for (const k of [-1, 0, 1]) { const u = Math.max(a0, k * T - vis), e = Math.min(a0 + s.w, k * T + vis); if (e - u < .001) continue; path([...arc(RO, u, e - u, Y), ...arc(RO, u, e - u, Y - THICK).reverse()]); x.fillStyle = dim(low(s.k), fade); x.fill(); } }
      for (const s of q.s) { slab(s.a + f, s.w, Y); x.fillStyle = dim(top(s.k), fade); x.fill(); if (root.classList.contains('hc')) { x.lineWidth = Math.max(2, W * .006); x.strokeStyle = mix('#ffffff', BG, fade); x.stroke(); } if (s.k) stripes(s.a + f, s.w, Y, fade); }
      if (q.goal) { x.strokeStyle = mix('#0c2326', BG, fade); for (let k = 0; k < 10; k++) { const c = k * T / 10 + f, m = pol(1.5, c, Y), e = pol(2.2, c, Y); x.lineWidth = m[2] * .09; x.lineCap = 'round'; x.beginPath(); x.moveTo(m[0], m[1]); x.lineTo(e[0], e[1]); x.stroke(); } x.lineCap = 'butt'; }
      for (const s of spots) if (s.i === i) { const c = s.a + f, X = BP * Math.sin(c), Z = BP * Math.cos(c), z = []; for (let k = 0; k < 18; k++) { const r = (k % 2 ? .3 : .44) + .1 * Math.sin(k * 2.7 + s.s); z.push(pr(X + Math.cos(k * T / 18) * r, Y, Z + Math.sin(k * T / 18) * r)); } path(z); x.fillStyle = mix('#ffd23f', BG, fade); x.fill(); }
      if (i === V().i && !over) { const h = Math.max(0, Math.min(1, (y - Y) / HOP)), z = []; if (under(i) >= 0) { for (let k = 0; k < 16; k++) z.push(pr(Math.cos(k * T / 16) * BR * (1.1 - h * .35), Y, BP + Math.sin(k * T / 16) * BR * (1.1 - h * .35))); path(z); x.fillStyle = `rgb(12 35 38/${.34 - h * .16})`; x.fill(); } }
    }
    const WALL = mix('#000000', TONE, .55).replace(/rgb\((.*)\)/, (_, q) => '#' + q.split(',').map(n => (+n).toString(16).padStart(2, 0)).join(''));
    function pole(y0, y1, fade) { const f = Math.acos(RI / CD), g = [...arc(RI, -f, 2 * f, y0), pol(RI, f, y1), pol(RI, -f, y1)], l = g[0][0], r = pol(RI, f, y0)[0], c = x.createLinearGradient(l, 0, r, 0); c.addColorStop(0, mix('#9fc0bd', BG, fade)); c.addColorStop(.35, mix('#f1faf7', BG, fade)); c.addColorStop(1, mix('#86aaa9', BG, fade)); path(g); x.fillStyle = c; x.fill(); }
    function chips(back) {
      for (const q of bits) { const a = q.a + q.w / 2; if (Math.cos(a) < .15 !== back) continue; const m = q.t * 3.2, o = { x: Math.sin(a) * m, z: Math.cos(a) * m, y: 1.2 * q.t - 7 * q.t * q.t }; x.globalAlpha = Math.max(0, 1 - q.t * 1.9); slab(q.a, q.w, q.y, o); x.fillStyle = q.hot ? '#ffb14a' : q.k ? '#ff5a55' : TONE; x.fill(); } x.globalAlpha = 1;
    }
    function paint() {
      const D = devicePixelRatio || 1, w = Math.round(b.clientWidth * D), h = Math.round(b.clientHeight * D); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } W = w; H = h; F = Math.min(w * 1.36, h * 1.02);
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); const v = V(), first = v.i, end = p.n ? Math.min(p.n, first + 10) : first + 10;
      if (burst > 0 && !calm()) x.translate(Math.sin(burst * 40) * burst * w * .008, 0);
      for (let i = end; i >= first; i--) { const Y = floor(i), fade = Math.min(.86, Math.max(0, (eye - Y) / STEP) * .095); if (i === end && !(p.n && i === p.n)) pole(Y - STEP, Y, Math.min(.9, fade + .1)); disc(i); if (i === first) chips(true); pole(Y, i === first ? eye + 14 : Y + STEP, Math.max(0, fade - .06)); }
      chips(false);
      const hot = combo >= 3, c = pr(0, y + BR, BP), r = c[2] * BR, sq = calm() ? 0 : squash * .24;
      if (!calm() && trail.length > 1) { const n = trail.length; for (let k = 0; k < n; k++) { const q = pr(0, trail[k] + BR, BP); x.globalAlpha = (k / n) * (hot ? .5 : .22); x.fillStyle = hot ? '#ff8a3d' : '#ffd23f'; x.beginPath(); x.arc(q[0], q[1], r * (.35 + .6 * k / n), 0, 7); x.fill(); } x.globalAlpha = 1; }
      if (hot) { x.fillStyle = 'rgb(255 138 61/.4)'; x.beginPath(); x.arc(c[0], c[1], r * 1.45, 0, 7); x.fill(); }
      x.save(); x.translate(c[0], c[1] + r * sq); x.scale(1 + sq, 1 - sq); x.fillStyle = hot ? '#ff8a3d' : '#ffd23f'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.lineWidth = Math.max(1.5, r * .1); x.strokeStyle = '#0c2326'; x.stroke(); x.fillStyle = 'rgb(255 255 255/.75)'; x.beginPath(); x.ellipse(-r * .32, -r * .38, r * .24, r * .16, -.6, 0, 7); x.fill(); x.restore();
      if (pop) { x.globalAlpha = Math.min(1, 2.4 - pop.t * 2.4); x.font = `800 ${w * .06}px Figtree,system-ui,sans-serif`; x.textAlign = 'center'; const Y = h * .15 - (calm() ? 0 : pop.t * h * .02), tw = x.measureText(pop.s).width; x.fillStyle = '#0c2326'; x.beginPath(); x.roundRect(w / 2 - tw / 2 - w * .035, Y - w * .055, tw + w * .07, w * .08, w * .012); x.fill(); x.fillStyle = '#fff'; x.fillText(pop.s, w / 2, Y + w * .006); x.globalAlpha = 1; }
    }
    function loop(t) {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (ctx.locked() && !over) { hold = 0; g = null; idle = true; if (!held) { held = true; if (typeof P !== 'undefined' && P?.paused) ctx.say('En pausa. Toca Pausa o la tecla P para seguir.', true); } } else if (held && !over) { held = false; ask(); }
      if (!over && !idle) for (let k = 0; k < 3 && !over; k++) tick(dt / 3);
      const goal = floor(V().i); eye += (goal - eye) * (1 - Math.exp(-dt * 9)); squash = Math.max(0, squash - dt * 6); burst = Math.max(0, burst - dt * 3); if (!idle) { trail.push(y); if (trail.length > 9) trail.shift(); }
      bits = bits.filter(q => (q.t += dt) < .55); if (pop && (pop.t += dt) > 1) pop = null; paint();
    }
    side(); ask(); raf = requestAnimationFrame(loop);
    let g = null; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch {} g = e.clientX; begin(); });
    b.addEventListener('pointermove', e => { if (g == null) return; const m = e.clientX - g; g = e.clientX; turn(m / b.clientWidth * 4.4); }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { g = null; });
    const free = e => { if (hold && way(e) === hold) hold = 0; }, blur = () => { hold = 0; }, way = e => ({ arrowleft: -1, a: -1, arrowright: 1, d: 1 })[e.key.toLowerCase()]; document.addEventListener('keyup', free); addEventListener('blur', blur);
    return { noHint: true, noUndo: true, pausable: true, draw: side, destroy() { dead = true; cancelAnimationFrame(raf); document.removeEventListener('keyup', free); removeEventListener('blur', blur); }, key(e) { const w = way(e); if (!w) return false; if (!e.repeat) press(w); return true; } };
  }
} });
