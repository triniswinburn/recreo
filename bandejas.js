/* Bandejas: desliza cada bandeja hasta la entrada para que reciba los vasos de su color.
   El estado cambia al instante; la animación lo acompaña */
const TRAYS = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [-1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]]];
const BJ = {
  // p: {w, h, d: casilla de la entrada, pc: [{k: color, c: [[x, y]]}], at: posiciones, q: [[color, vasos]]}   v: {at, f: vasos puestos, n: vasos servidos}
  cap: t => t.c.length * 4,
  front(p, n) { for (const [k, m] of p.q) { if (n < m) return { k, m: m - n }; n -= m; } return null; },
  grid(p, at, skip) { const g = new Uint8Array(p.w * p.h); at.forEach((a, i) => { if (a >= 0 && i !== skip) for (const [x, y] of p.pc[i].c) g[a + x + y * p.w] = 1; }); return g; },
  fits(p, g, i, x, y) { for (const [a, b] of p.pc[i].c) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= p.w || Y >= p.h || g[Y * p.w + X]) return false; } return true; },
  // Todas las posiciones a las que llega deslizándose, con la anterior en el camino
  reach(p, at, i) {
    const g = BJ.grid(p, at, i), from = new Map([[at[i], -1]]), q = [at[i]];
    for (let h = 0; h < q.length; h++) { const x = q[h] % p.w, y = (q[h] / p.w) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, z = Y * p.w + X; if (X < 0 || Y < 0 || X >= p.w || Y >= p.h || from.has(z) || !BJ.fits(p, g, i, X, Y)) continue; from.set(z, q[h]); q.push(z); } }
    return from;
  },
  over: (p, i, a) => p.pc[i].c.some(([x, y]) => a + x + y * p.w === p.d),
  door(p, at, i) { for (const a of BJ.reach(p, at, i).keys()) if (BJ.over(p, i, a)) return a; return -1; },
  atDoor: (p, at) => at.findIndex((a, i) => a >= 0 && BJ.over(p, i, a)),
  // Mueve y sirve. Devuelve cuántos vasos entraron
  play(p, v, i, a) { v.at[i] = a; if (!BJ.over(p, i, a)) return 0; const f = BJ.front(p, v.n); if (!f || f.k !== p.pc[i].k) return 0; const m = Math.min(f.m, BJ.cap(p.pc[i]) - v.f[i]); v.f[i] += m; v.n += m; if (v.f[i] === BJ.cap(p.pc[i])) v.at[i] = -1; return m; },
  copy: v => ({ at: v.at.slice(), f: v.f.slice(), n: v.n }),
  // Jugadas que avanzan: liberar la entrada o llevar una bandeja del color que toca
  moves(p, v) {
    const o = [], z = BJ.atDoor(p, v.at), f = BJ.front(p, v.n);
    if (z >= 0) { for (const a of BJ.reach(p, v.at, z).keys()) if (!BJ.over(p, z, a)) o.push([z, a]); return o; }
    v.at.forEach((a, i) => { if (a >= 0 && p.pc[i].k === f.k) { const t = BJ.door(p, v.at, i); if (t >= 0) o.push([i, t]); } }); return o;
  },
  make(r, d) {
    const [w, h, cols, free, split, lo, hi] = [[5, 5, 3, 4, 0, .3, 1], [6, 6, 4, 4, 0, .08, .4], [6, 7, 4, 4, .12, .02, .15], [7, 7, 5, 4, .15, .004, .06], , [7, 8, 5, 4, .2, 0, .02], [7, 8, 6, 3, .25, 0, .01], [8, 8, 6, 3, .3, 0, .006]][d];
    let best = null, gap = 9;
    for (let t = 0; t < 400; t++) {
      const p = BJ.lay(r, w, h, free); if (!p) continue; p.pc.forEach((t, i) => { t.k = i < cols ? i : E.ri(r, cols); }); E.shuffle(r, p.pc.map(t => t.k)).forEach((k, i) => { p.pc[i].k = k; });
      const s = BJ.carve(r, p, split); if (!s) continue; Object.assign(p, s);
      let won = 0; const T = lo ? 60 : 40; for (let k = 0; k < T; k++) won += BJ.luck(r, p); const e = won / T, off = e < lo ? lo - e : e > hi ? e - hi : 0;
      if (off < gap) { best = p; best.e = e; gap = off; } if (!off || t > 60 && best) break;
    }
    return best;
  },
  // Tablero lleno, salvo unas casillas junto a la entrada
  lay(r, w, h, free) {
    const d = (w >> 1) - (w % 2 ? 0 : E.ri(r, 2)), g = new Uint8Array(w * h), hole = [d]; g[d] = 1;
    while (hole.length < free) { const c = hole[E.ri(r, hole.length)], n = [c + w, c % w ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1].filter(z => z >= 0 && z < 3 * w && !g[z]); if (!n.length) continue; const z = n[E.ri(r, n.length)]; g[z] = 1; hole.push(z); }
    const pc = [], at = [];
    for (let i = 0; i < w * h; i++) { if (g[i]) continue; const x = i % w, y = (i / w) | 0, ok = TRAYS.filter(s => s.every(([a, b]) => x + a >= 0 && x + a < w && y + b < h && !g[i + a + b * w])), big = ok.filter(s => s.length > 1), s = big.length && r() < .72 ? big[E.ri(r, big.length)] : ok[0]; s.forEach(([a, b]) => { g[i + a + b * w] = 1; }); pc.push({ k: 0, c: s }); at.push(i); }
    return { w, h, d, pc, at };
  },
  // Vacía el tablero al azar y anota el orden: de ahí sale la fila, y por eso siempre hay solución
  carve(r, p, split) {
    const v = { at: p.at.slice(), f: p.pc.map(() => 0), n: 0 }, q = [], sol = [], put = (k, m) => { const l = q[q.length - 1]; if (l && l[0] === k) l[1] += m; else q.push([k, m]); };
    for (let guard = 0; guard < 200; guard++) {
      if (v.at.every(a => a < 0)) return { q, sol };
      const z = BJ.atDoor(p, v.at);
      if (z >= 0) { const o = [...BJ.reach(p, v.at, z).keys()].filter(a => !BJ.over(p, z, a)); if (!o.length) return null; const a = o[E.ri(r, o.length)]; v.at[z] = a; sol.push([z, a]); }
      const last = q.length ? q[q.length - 1][0] : -1, o = []; v.at.forEach((a, i) => { if (a < 0 || i === z || z >= 0 && p.pc[i].k === last) return; // un tramo cortado debe seguir con otro color
        const t = BJ.door(p, v.at, i); if (t >= 0) { o.push([i, t]); if (p.pc[i].k !== last) o.push([i, t], [i, t]); } });
      if (!o.length) return null; const [i, t] = o[E.ri(r, o.length)], left = BJ.cap(p.pc[i]) - v.f[i]; sol.push([i, t]);
      const half = left > 4 && r() < split && v.at.filter(a => a >= 0).length > 3 ? 4 * (1 + E.ri(r, left / 4 - 1)) : left;
      put(p.pc[i].k, half); v.f[i] += half; v.at[i] = half === left ? -1 : t;
    }
    return null;
  },
  // Una partida jugada al azar, para medir qué tan fácil es equivocarse
  luck(r, p) { const v = { at: p.at.slice(), f: p.pc.map(() => 0), n: 0 }; for (let k = 0; k < 150; k++) { if (!BJ.front(p, v.n)) return 1; const o = BJ.moves(p, v); if (!o.length) return 0; BJ.play(p, v, ...o[E.ri(r, o.length)]); } return 0; },
  // Busca una salida desde cualquier estado. null: se agotaron las opciones; undefined: no alcanzó el tiempo
  solve(p, v0, ms = 900) {
    const end = performance.now() + ms, seen = new Set(), path = []; let cut = false;
    const go = (v, shifts) => {
      if (!BJ.front(p, v.n)) return true; if (performance.now() > end) { cut = true; return false; }
      const key = v.at.join() + '/' + v.f.join() + '/' + shifts; if (seen.has(key)) return false; seen.add(key);
      let o = BJ.moves(p, v); const f = BJ.front(p, v.n), z = BJ.atDoor(p, v.at);
      if (z >= 0 && p.pc[z].k === f.k) o.unshift([z, v.at[z]]);
      o = o.map(m => { const n = BJ.copy(v), got = BJ.play(p, n, ...m); return { m, n, s: got ? n.at[m[0]] < 0 ? 100 + p.pc[m[0]].c.length : 50 : n.at.filter((a, i) => a >= 0 && i !== m[0] && p.pc[i].k === f.k && BJ.door(p, n.at, i) >= 0).length }; }).sort((a, b) => b.s - a.s);
      for (const { m, n } of o) { path.push(m); if (go(n, shifts)) return true; path.pop(); if (cut) return false; }
      if (shifts && z < 0) for (let i = 0; i < v.at.length; i++) { if (v.at[i] < 0) continue; for (const a of BJ.reach(p, v.at, i).keys()) { if (a === v.at[i] || BJ.over(p, i, a)) continue; const n = BJ.copy(v); n.at[i] = a; path.push([i, a]); if (go(n, shifts - 1)) return true; path.pop(); if (cut) return false; } }
      else if (shifts === 0) deep = true;
      return false;
    };
    let deep = false; for (let s = 0; s < 4; s++) { deep = false; seen.clear(); path.length = 0; if (go(BJ.copy(v0), s)) return path.slice(); if (cut) return undefined; }
    return deep ? undefined : null;
  },
  // ¿Quedó sin ninguna forma de que llegue el color que toca? Revisa todos los acomodos posibles, con tope
  stuck(p, v) {
    const f = BJ.front(p, v.n); if (!f) return false; const seen = new Set([v.at.join()]), q = [v.at];
    for (let h = 0; h < q.length; h++) { const at = q[h]; for (let i = 0; i < at.length; i++) { if (at[i] < 0) continue; for (const a of BJ.reach(p, at, i).keys()) { if (p.pc[i].k === f.k && BJ.over(p, i, a)) return false; const n = at.slice(); n[i] = a; const k = n.join(); if (!seen.has(k)) { if (seen.size > 500) return false; seen.add(k); q.push(n); } } } }
    return true;
  }
};

const CUPS = [4, 3, 2, 1, 5, 6], CUPN = { 4: ['rosada', 'rosados'], 3: ['verde', 'verdes'], 2: ['amarilla', 'amarillos'], 1: ['azul', 'azules'], 5: ['morada', 'morados'], 6: ['naranja', 'naranjos'] };
// Cada color tiene además su figura
const mark = (x, i, a, c, r) => { x.beginPath(); if (i === 0) x.arc(a, c, r * .85, 0, 7); else if (i === 1) { x.moveTo(a, c - r); x.lineTo(a + r, c + r * .8); x.lineTo(a - r, c + r * .8); } else if (i === 2) x.rect(a - r * .8, c - r * .8, r * 1.6, r * 1.6); else if (i === 3) { const t = r * .36; x.rect(a - r, c - t, 2 * r, 2 * t); x.rect(a - t, c - r, 2 * t, 2 * r); } else if (i === 4) { x.moveTo(a, c - r * 1.1); x.lineTo(a + r * 1.1, c); x.lineTo(a, c + r * 1.1); x.lineTo(a - r * 1.1, c); } else { x.rect(a - r, c - r * .75, 2 * r, r * .5); x.rect(a - r, c + r * .25, 2 * r, r * .5); } x.fill(); };
Object.assign(GAMES, { bandejas: {
  name: 'Bandejas', color: '#8ce0ea', desc: 'Lleva a la entrada la bandeja del color que viene en la fila.',
  subs: ['5 por 5, 3 colores', '6 por 6, 4 colores', '6 por 7, 4 colores', '7 por 7, 5 colores', , '7 por 8, 5 colores', '7 por 8, 6 colores', '8 por 8, 6 colores'],
  how: ['Mira qué color sigue en la fila y lleva una bandeja de ese color a la entrada. Al llenarse, desaparece y deja espacio.', 'Arrastra las bandejas por los espacios libres. Si tocas una que tiene camino, va sola a la entrada.', 'Si queda a medio llenar, córrela para que pase otra. Volverá a servir más adelante.', 'Teclado: flechas para elegir, Enter para llevarla a la entrada y Mayús con flechas para correrla.'],
  make: (r, d) => { const p = BJ.make(r, d); p.ink = E.shuffle(r, E.range(6)); delete p.e; return p; },
  init: p => ({ at: p.at.slice(), f: p.pc.map(() => 0), n: 0, q: p.sol, k: 0 }),
  mount(ctx) {
    const { p } = ctx, b = ctx.board, V = () => ctx.v, { w: W, h: H } = p, D = p.d % W, s = W / 17, T = s * 4.7, total = p.q.reduce((a, q) => a + q[1], 0), row = p.q.flatMap(([k, m]) => Array(m).fill(k));
    b.className = 'board fresh tray drag'; b.style.setProperty('--w', W); b.style.setProperty('--h', H + T); b.setAttribute('role', 'group');
    const cv = $h('canvas'), x = cv.getContext('2d'); b.append(cv);
    const hue = k => INKS[CUPS[p.ink[k]]][0], one = k => CUPN[CUPS[p.ink[k]]][0], many = k => CUPN[CUPS[p.ink[k]]][1];
    // La fila entra por arriba, da dos vueltas y baja a la entrada
    const Y = [T - s * 1.3, T - s * 2.6, T - s * 3.9], line = document.createElementNS('http://www.w3.org/2000/svg', 'path'), bend = () => { const R = s * .65; return `M${D + .5} ${T + .1}V${Y[0] + R}Q${D + .5} ${Y[0]} ${D + .5 + R} ${Y[0]}H${W - s * .55 - R}A${R} ${R} 0 0 0 ${W - s * .55 - R} ${Y[1]}H${s * .55 + R}A${R} ${R} 0 0 1 ${s * .55 + R} ${Y[2]}H${W + s * 2}`; };
    line.setAttribute('d', bend()); const len = line.getTotalLength(), way = new Path2D(bend()), spot = E.range(Math.ceil(len / s * 12)).map(i => { const q = line.getPointAtLength(i * s / 12); return [q.x, q.y]; });
    const wells = p.pc.map(t => t.c.flatMap(([a, c]) => [[a + .28, c + .28], [a + .72, c + .28], [a + .28, c + .72], [a + .72, c + .72]]).sort((m, n) => m[1] - n[1] || m[0] - n[0]));
    let pos = [], road = [], show = [], out = 0, slide = 0, fly = [], gone = [], raf = 0, last = 0, busy = false, sel = -1, held = -1, foc = -1, dead = false, ink, g = null;
    const btn = p.pc.map((t, i) => { const e = $h('button', 'tb'); e.type = 'button'; e.tabIndex = -1; e.onclick = ev => { if (!ev.detail) tap(i, true); }; e.onfocus = () => { foc = e.matches(':focus-visible') ? i : -1; btn.forEach(z => { z.tabIndex = z === e ? 0 : -1; }); wake2(); }; e.onblur = () => { foc = -1; wake2(); }; b.append(e); return e; });
    const xy = a => [a % W, (a / W) | 0];
    function tint() { const k = isDark(); ink = { bg: k ? '#143338' : '#edf2f0', dot: k ? '#24525a' : '#d3dedb', belt: k ? '#1d444a' : '#dde6e3', ink: k ? '#e9f5f1' : '#0c2326', soft: k ? '#9dbab8' : '#4d6467', edge: k ? '#0a1f22' : '#0c2326', hc: document.documentElement.classList.contains('hc') }; }
    function reset() { const v = V(); pos = v.at.map(a => a < 0 ? null : xy(a)); road = v.at.map(() => []); show = v.f.slice(); out = slide = v.n; fly = []; gone = []; busy = false; sel = held = -1; g = null; tint(); label(); wake2(); }
    function label() {
      const v = V(), f = BJ.front(p, v.n); let first = -1; btn.forEach((e, i) => { const a = v.at[i]; e.hidden = a < 0; if (a < 0) return; if (first < 0 || e.tabIndex === 0) first = i; const [X, Y0] = xy(a), xs = p.pc[i].c.map(c => c[0]), lo = Math.min(...xs); e.style.left = (X + lo) / W * 100 + '%'; e.style.top = (Y0 + T) / (H + T) * 100 + '%'; e.style.width = (Math.max(...xs) - lo + 1) / W * 100 + '%'; e.style.height = (Math.max(...p.pc[i].c.map(c => c[1])) + 1) / (H + T) * 100 + '%';
        e.setAttribute('aria-label', `Bandeja ${one(p.pc[i].k)} de ${BJ.cap(p.pc[i])} vasos${v.f[i] ? `, tiene ${v.f[i]}` : ''}, fila ${Y0 + 1}, columna ${X + 1}${BJ.over(p, i, a) ? ', en la entrada' : BJ.door(p, v.at, i) >= 0 ? ', con camino a la entrada' : ''}${i === sel ? ', elegida' : ''}`); }); btn.forEach((e, i) => { e.tabIndex = i === first ? 0 : -1; });
      if (!f) return ctx.say('Fila completa', true); const nx = BJ.front(p, v.n + f.m); b.setAttribute('aria-label', `Quedan ${total - v.n} vasos. La entrada está arriba, en la columna ${D + 1}`);
      ctx.say(`Siguen ${f.m} ${many(f.k)}${nx ? `, después ${nx.m} ${many(nx.k)}` : ''}`, true);
    }
    // Recorrido casilla por casilla hasta el destino
    function drive(i, a, from) { const c = V().at.slice(); c[i] = from; const m = BJ.reach(p, c, i); if (!m.has(a)) return; const r = []; for (let z = a; z !== from; z = m.get(z)) r.unshift(xy(z)); road[i].push(...r); wake2(); }
    function go(i, a, via = V().at[i]) {
      const v = V(); drive(i, a, via); if (a === v.at[i]) return; ctx.push(); sel = -1;
      const nx = v.k >= 0 && v.q[v.k], on = nx && nx[0] === i && nx[1] === a, was = v.f[i], got = BJ.play(p, v, i, a); v.k = on ? v.k + 1 : -1; if (v.k < 0) v.q = []; ctx.save();
      const f = BJ.front(p, v.n), blocked = !got && BJ.over(p, i, a) && f; if (!got) { snd(2, .05); label(); if (blocked) ctx.say(`La entrada espera ${many(f.k)}. Corre esta bandeja.`); else sink(); return; }
      busy = true; const full = v.at[i] < 0, wait = () => { if (dead || V() !== v) return; if (road[i].length) return setTimeout(wait, 30); pour(i, was, got, a, full, v); }; wait();
    }
    function pour(i, was, got, a, full, v) {
      const [X, Y0] = xy(a), gap = calm() ? 0 : Math.max(26, Math.min(62, 620 / got)); let n = 0;
      const drop = () => { if (dead || V() !== v) return; const j = was + n; out++; n++; fly.push({ k: p.pc[i].k, a: [D + .5, T - .1], z: [X + wells[i][j][0], T + Y0 + wells[i][j][1]], t: calm() ? 1 : 0, i }); if (n % 2) snd(1 + (j % 8), .045); wake2(); if (n < got) return gap ? setTimeout(drop, gap) : drop(); setTimeout(end, calm() ? 0 : 230); };
      const end = () => { if (dead || V() !== v) return; show[i] = v.f[i]; if (full) { gone.push({ i, at: pos[i], t: calm() ? 1 : 0 }); pos[i] = null; snd(9, .1); setTimeout(() => snd(12, .07), 70); if (navigator.vibrate) try { navigator.vibrate(12); } catch {} }
        const had = document.activeElement === btn[i]; busy = false; label(); if (had && full) btn.find(e => e.tabIndex === 0)?.focus({ preventScroll: true }); wake2(); if (v.n >= total) setTimeout(() => { if (!dead && V() === v) ctx.win(b); }, calm() ? 0 : 320); else sink(); };
      drop();
    }
    function sink() { const v = V(), f = BJ.front(p, v.n); if (f && BJ.stuck(p, v)) ctx.say(`No queda camino para los ${many(f.k)}. Deshaz algunas jugadas.`); }
    function tap(i, kb) {
      if (ctx.locked() || busy) return; const v = V(), f = BJ.front(p, v.n), t = BJ.over(p, i, v.at[i]) ? -1 : BJ.door(p, v.at, i);
      if (f && p.pc[i].k === f.k && t >= 0) return go(i, t);
      if (BJ.reach(p, v.at, i).size > 1) { sel = sel === i ? -1 : i; snd(3, .05); label(); wake2(); if (sel >= 0) { const how = kb ? 'Córrela con Mayús y las flechas.' : 'Toca un espacio libre para correrla.'; ctx.say(p.pc[i].k === f.k ? 'No tiene camino a la entrada. ' + how : how); } return; }
      snd(-3, .05); shake = { i, t: 0 }; ctx.say('Esa bandeja está encerrada.'); wake2();
    }
    let shake = null;
    const at = e => { const r = b.getBoundingClientRect(), z = r.width / W; return [(e.clientX - r.left) / z, (e.clientY - r.top) / z - T]; };
    b.addEventListener('pointerdown', e => {
      if (ctx.locked() || busy || g) return; const [X, Y0] = at(e), cx = Math.floor(X), cy = Math.floor(Y0), v = V(); if (cx < 0 || cx >= W || cy < 0 || cy >= H) return; const z = cy * W + cx, i = v.at.findIndex((a, k) => a >= 0 && p.pc[k].c.some(([m, n]) => a + m + n * W === z));
      if (i < 0) { if (sel < 0) return; const j = sel, o = [...BJ.reach(p, v.at, j).keys()].filter(a => a !== v.at[j] && p.pc[j].c.some(([m, n]) => a + m + n * W === z)); if (o.length) go(j, o[0]); else { snd(-3, .05); ctx.say('No cabe o no alcanza a llegar ahí.'); } return; }
      try { b.setPointerCapture(e.pointerId); } catch {} g = { i, id: e.pointerId, o: [X, Y0], a: v.at[i], now: v.at[i], can: [...BJ.reach(p, v.at, i).keys()], far: false };
    });
    b.addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return; const [X, Y0] = at(e), dx = X - g.o[0], dy = Y0 - g.o[1]; if (!g.far && Math.hypot(dx, dy) < .22) return; if (!g.far) { g.far = true; held = g.i; sel = -1; if (g.can.length < 2) { shake = { i: g.i, t: 0 }; snd(-3, .05); } wake2(); }
      const [ax, ay] = xy(g.a), far = a => { const [m, n] = xy(a); return Math.hypot(m - ax - dx, n - ay - dy); }; let q = g.now, m = far(q) - .12; for (const a of g.can) { const d = far(a); if (d < m) { m = d; q = a; } } if (q !== g.now) { drive(g.i, q, g.now); g.now = q; }
    });
    const up = ok => e => { if (!g || e.pointerId !== g.id) return; const q = g; g = null; held = -1; wake2(); if (!q.far) { if (ok) tap(q.i); return; } if (ok) { if (q.now !== q.a) go(q.i, q.now, q.now); } else drive(q.i, q.a, q.now); };
    b.addEventListener('pointerup', up(true)); b.addEventListener('pointercancel', up(false));
    function slab(i, X, Y0, m, R) { const c = p.pc[i].c, has = (a, d) => c.some(q => q[0] === a && q[1] === d); x.beginPath(); for (const [a, d] of c) { x.roundRect(X + a + m, Y0 + d + m, 1 - 2 * m, 1 - 2 * m, R); if (has(a + 1, d)) x.rect(X + a + .5, Y0 + d + m, 1, 1 - 2 * m); if (has(a, d + 1)) x.rect(X + a + m, Y0 + d + .5, 1 - 2 * m, 1); if (has(a + 1, d) && has(a, d + 1) && has(a + 1, d + 1)) x.rect(X + a + .5, Y0 + d + .5, 1, 1); } x.fill(); }
    function cup(k, a, c, r) { x.fillStyle = '#0c2326'; x.globalAlpha = .16; x.beginPath(); x.arc(a, c + r * .16, r * 1.02, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = '#fff'; x.beginPath(); x.arc(a, c, r, 0, 7); x.fill(); x.fillStyle = hue(k); x.beginPath(); x.arc(a, c, r * .8, 0, 7); x.fill(); x.fillStyle = 'rgb(12 35 38/.78)'; mark(x, p.ink[k], a, c, r * .42); }
    function plate(i, X, Y0) {
      const k = p.pc[i].k; if (i === held) { x.globalAlpha = .22; x.fillStyle = '#0c2326'; slab(i, X, Y0 + .09, .03, .15); x.globalAlpha = 1; } if (i === sel || i === foc) { x.fillStyle = ink.ink; slab(i, X, Y0, ink.hc ? -.1 : -.02, .16); if (ink.hc) { x.fillStyle = ink.bg; slab(i, X, Y0, -.05, .15); } }
      // Más contraste: borde oscuro alrededor de cada bandeja
      if (ink.hc) { x.fillStyle = ink.edge; slab(i, X, Y0, 0, .14); } x.fillStyle = hue(k); slab(i, X, Y0, ink.hc ? .075 : .045, .12); wells[i].forEach(([a, c], j) => { if (j < show[i]) return cup(k, X + a, Y0 + c, .185); x.fillStyle = 'rgb(12 35 38/.24)'; x.beginPath(); x.arc(X + a, Y0 + c, .165, 0, 7); x.fill(); }); x.fillStyle = 'rgb(12 35 38/.8)'; for (const [a, c] of p.pc[i].c) mark(x, p.ink[k], X + a + .5, Y0 + c + .5, .1);
    }
    function paint() {
      // El lienzo sobresale 10 px por lado para que el borde de foco no se corte en las orillas
      const R = devicePixelRatio || 1, PAD = 10, cw = Math.round((b.clientWidth + 2 * PAD) * R), ch = Math.round((b.clientHeight + 2 * PAD) * R); if (!b.clientWidth) return; if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } const z = b.clientWidth * R / W; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cw, ch); x.setTransform(z, 0, 0, z, PAD * R, PAD * R);
      x.save(); x.beginPath(); x.rect(0, 0, W, T + H); x.clip(); x.strokeStyle = ink.belt; x.lineWidth = s * 1.08; x.lineJoin = 'round'; x.stroke(way);
      x.fillStyle = ink.bg; x.beginPath(); x.roundRect(0, T, W, H, .1); x.fill(); x.fillStyle = ink.belt; x.fillRect(D + .5 - s * .54, T - .02, s * 1.08, .1); x.beginPath(); x.roundRect(D + .05, T + .05, .9, .9, .12); x.fill();
      x.strokeStyle = ink.soft; x.lineWidth = .06; x.lineCap = 'round'; x.beginPath(); x.moveTo(D + .32, T + .42); x.lineTo(D + .5, T + .6); x.lineTo(D + .68, T + .42); x.stroke();
      x.fillStyle = ink.dot; for (let i = 0; i < W * H; i++) if (i !== p.d) { x.beginPath(); x.arc(i % W + .5, T + ((i / W) | 0) + .5, .05, 0, 7); x.fill(); }
      for (let n = Math.min(row.length - 1, out + Math.ceil(len / s) + 1); n >= out; n--) { const q = spot[Math.round((n - slide + .62) * 12)]; if (q) cup(row[n], q[0], q[1], s * .46); }
      x.fillStyle = ink.ink; x.textAlign = 'left'; x.textBaseline = 'middle'; x.save(); x.scale(1 / 100, 1 / 100); const fs = Math.min(s * 118, 46); x.font = `800 ${fs}px Figtree,system-ui,sans-serif`; const t = String(total - out), tw = x.measureText(t).width; x.fillText(t, 4, Y[0] * 100 + 6); x.font = `500 ${fs * .72}px Figtree,system-ui,sans-serif`; x.fillStyle = ink.soft; x.fillText('vasos', 4 + tw + fs * .22, Y[0] * 100 + 7); x.restore();
      x.restore();
      pos.forEach((q, i) => { if (q && i !== held && i !== sel && i !== foc) plate(i, q[0] + (shake?.i === i ? Math.sin(shake.t * 22) * .07 * (1 - shake.t) : 0), T + q[1]); }); for (const i of new Set([foc, sel, held])) if (i >= 0 && pos[i]) plate(i, pos[i][0] + (shake?.i === i ? Math.sin(shake.t * 22) * .07 * (1 - shake.t) : 0), T + pos[i][1]);
      for (const q of gone) { const k = q.t, cs = p.pc[q.i].c, mx = q.at[0] + cs.reduce((a, c) => a + c[0] + .5, 0) / cs.length, my = T + q.at[1] + cs.reduce((a, c) => a + c[1] + .5, 0) / cs.length, e = k < .3 ? 1 + k * .3 : 1.09 * (1 - (k - .3) / .7); x.save(); x.globalAlpha = 1; x.translate(mx, my); x.scale(Math.max(.001, e), Math.max(.001, e)); x.translate(-mx, -my); plate(q.i, q.at[0], T + q.at[1]); x.restore(); }
      for (const q of fly) { const k = 1 - (1 - q.t) ** 2; cup(q.k, q.a[0] + (q.z[0] - q.a[0]) * k, q.a[1] + (q.z[1] - q.a[1]) * k - Math.sin(k * Math.PI) * .12, s * .46 + (.185 - s * .46) * k); }
    }
    function step(t) {
      raf = 0; if (dead) return; const dt = Math.min(50, t - last) / 1000; last = t; let on = false;
      road.forEach((r, i) => { if (!r.length || !pos[i]) { r.length = 0; return; } on = true; let m = calm() ? 1e9 : dt * Math.max(16, r.length * 9); while (m > 0 && r.length) { const [X, Y0] = r[0], d = Math.hypot(X - pos[i][0], Y0 - pos[i][1]); if (d <= m) { pos[i] = r.shift(); m -= d; } else { pos[i] = [pos[i][0] + (X - pos[i][0]) * m / d, pos[i][1] + (Y0 - pos[i][1]) * m / d]; m = 0; } } });
      if (slide < out) { on = true; slide = calm() ? out : Math.min(out, slide + Math.max((out - slide) * 14, 5) * dt); }
      fly = fly.filter(q => { q.t += dt / .22; if (q.t < 1) { on = true; return true; } show[q.i]++; on = true; return false; }); gone = gone.filter(q => { on = true; q.t += dt / .3; return q.t < 1; }); if (shake) { on = true; shake.t += dt / .4; if (shake.t >= 1) shake = null; }
      paint(); if (on) raf = requestAnimationFrame(step);
    }
    function wake2() { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(step); } }
    const mq = matchMedia('(prefers-color-scheme:dark)'), re = () => { tint(); wake2(); }, ro = new ResizeObserver(wake2); mq.addEventListener('change', re); $('#help').addEventListener('close', re); ro.observe(b); document.fonts?.ready.then(wake2);
    function slip(i, a, c) { const v = V(), t = v.at[i] + a + c * W, m = BJ.reach(p, v.at, i); if (m.get(t) === v.at[i]) go(i, t); else { snd(-3, .05); shake = { i, t: 0 }; wake2(); } }
    b.addEventListener('keydown', e => { const w = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], i = btn.indexOf(document.activeElement); if (!w || i < 0) return; e.preventDefault(); e.stopPropagation(); if (ctx.locked() || busy) return; if (e.shiftKey) return slip(i, ...w);
      const mid = j => { const [X, Y0] = xy(V().at[j]), c = p.pc[j].c; return [X + c.reduce((a, q) => a + q[0], 0) / c.length, Y0 + c.reduce((a, q) => a + q[1], 0) / c.length]; }, o = mid(i); let best = -1, m = 1e9; V().at.forEach((a, j) => { if (a < 0 || j === i) return; const q = mid(j), f = (q[0] - o[0]) * w[0] + (q[1] - o[1]) * w[1], l = Math.abs((q[0] - o[0]) * w[1]) + Math.abs((q[1] - o[1]) * w[0]); if (f > .2 && f + l * 2 < m) { m = f + l * 2; best = j; } }); if (best >= 0) btn[best].focus({ preventScroll: true }); });
    reset(); setTimeout(() => b.classList.remove('fresh'), 900);
    return { draw: reset, destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); mq.removeEventListener('change', re); $('#help').removeEventListener('close', re); }, hint() {
      const v = V(); if (busy || !BJ.front(p, v.n)) return; if (v.k < 0 || !v.q[v.k]) { const q = BJ.solve(p, v); if (!q) return ctx.say(q === null ? 'Desde aquí no hay salida. Deshaz algunas jugadas.' : 'No encontré salida desde aquí. Prueba deshacer algunas jugadas.'); v.q = q; v.k = 0; }
      const [i, a] = v.q[v.k]; if (a === v.at[i]) { v.k++; return this.hint(); } const door = BJ.over(p, i, a), k = p.pc[i].k; go(i, a); ctx.say(door ? `La ${one(k)} de ${BJ.cap(p.pc[i])} va a la entrada.` : `Corre la ${one(k)} para hacer espacio.`);
    }, key(e) { if (e.key === 'Escape' && sel >= 0) { sel = -1; label(); wake2(); return true; } return false; } };
  }
} });
