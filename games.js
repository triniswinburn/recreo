// Cada juego: make(rng, dificultad) crea el puzle; mount(ctx) lo dibuja y devuelve { hint, key, destroy, ... }
const E = Engine;
const $h = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
const HUES = ['#ffb3a0', '#ffe08a', '#a9e8c4', '#a4d8ff', '#d3bfff', '#ffb8dc', '#d5ea7f', '#8fe0dc', '#d9d2c5', '#ffb45c', '#94a4ff', '#ffffff'];
const CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5a1.7 1.7 0 1 1 2.6 1.4L8.500 12 11 6.200a1.900 1.900 0 1 1 2 0L15.500 12l2.900-3.100A1.700 1.700 0 1 1 21 7.500a1.700 1.700 0 0 1-1 1.600L18.400 17H5.600L4 9.100a1.700 1.700 0 0 1-1-1.600zM5.700 18.500h12.600v2H5.700z"/></svg>';
const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V4" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M8 4.500l11 4.500-11 5z" fill="#ffd23f"/></svg>';
const MISS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V4" stroke="#0c2326" stroke-width="2.600" stroke-linecap="round"/><path d="M8 4.500l11 4.500-11 5z" fill="#0c2326"/><path d="M3 4l18 17M21 4L3 21" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/></svg>';
const MINE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" stroke="#0c2326" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="12" r="6.500" fill="#0c2326"/><circle cx="9.800" cy="9.800" r="1.700" fill="#fff"/></svg>';
const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
const xy = (i, w) => [i % w, (i / w) | 0];
// Camino con esquinas curvas: puntos [x, y] unidos por tramos rectos, radio r
const curvy = (q, r) => { let o = `M${q[0]}`; for (let i = 1; i < q.length - 1; i++) { const [a, b, c] = [q[i - 1], q[i], q[i + 1]], k = z => { const l = Math.hypot(z[0] - b[0], z[1] - b[1]) || 1, t = Math.min(r, l / 2) / l; return [b[0] + (z[0] - b[0]) * t, b[1] + (z[1] - b[1]) * t]; }; o += `L${k(a)}Q${b} ${k(c)}`; } return o + `L${q[q.length - 1]}`; };
const where = (i, w) => `Fila ${((i / w) | 0) + 1}, columna ${i % w + 1}`;

/* Grilla accesible: botones, foco con flechas, toque y arrastre.
   o.tap(i) pulsar · o.start/move/end arrastre · o.focus(i) */
function grid(ctx, w, h, cls, o) {
  const b = ctx.board; b.className = 'board fresh ' + cls + (o.start ? ' drag' : '');
  b.style.setProperty('--w', w); b.style.setProperty('--h', h); b.parentElement.style.setProperty('--mh', h * (o.min || 25) + 'px');
  b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Tablero');
  const cells = E.range(w * h).map(i => {
    const c = $h('button', 'c'); c.type = 'button'; c.tabIndex = i ? -1 : 0;
    c.style.setProperty('--x', i % w); c.style.setProperty('--y', (i / w) | 0);
    b.append(c); return c;
  });
  setTimeout(() => b.classList.remove('fresh'), 1300);
  const at = e => { const r = b.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * w), y = Math.floor((e.clientY - r.top) / r.height * h); return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; };
  const focus = i => { cells.forEach((c, k) => c.tabIndex = k === i ? 0 : -1); cells[i].focus({ preventScroll: true }); };
  b.addEventListener('keydown', e => {
    const i = cells.indexOf(document.activeElement), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (i < 0) return;
    if (d) {
      e.preventDefault();
      const [x, y] = xy(i, w), a = x + d[0], c = y + d[1];
      if (a < 0 || c < 0 || a >= w || c >= h) return;
      const j = c * w + a;
      if (o.arrow && o.arrow(i, j) === false) return;
      focus(j); o.focus && o.focus(j);
    }
  });
  b.addEventListener('contextmenu', e => e.preventDefault());
  if (o.start) {
    let on = false;
    b.addEventListener('pointerdown', e => {
      if (e.button || ctx.locked()) return; const i = at(e); if (i < 0) return;
      on = true; try { b.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); focus(i); o.start(i, e);
    });
    b.addEventListener('pointermove', e => { if (on) o.move(at(e), e); });
    const up = e => { if (on) { on = false; o.end(e.type === 'pointercancel' ? -2 : at(e), e); } };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', e => { const i = cells.indexOf(e.target.closest('.c')); if (e.detail === 0 && i >= 0 && !ctx.locked()) o.tap(i); });
  } else b.addEventListener('click', e => { const i = cells.indexOf(e.target.closest('.c')); if (i >= 0 && !ctx.locked()) { focus(i); o.tap(i, e); } });
  return { cells, focus, flash: i => replay(cells[i], 'hintc') };
}

const GAMES = {
  sudoku: {
    name: 'Sudoku', color: '#ffd55e', desc: 'Completa filas, columnas y cajas sin repetir cifras.', kind: 'numeros',
    subs: ['Mini de 6 por 6', '9 por 9, 38 pistas', '9 por 9, 31 pistas', '9 por 9, 26 pistas', , 'Exige pares y candidatos bloqueados', 'Exige tríos, X-Wing o XY-Wing', 'Más allá de las técnicas conocidas'],
    how: ['Cada fila, columna y caja lleva todas las cifras una sola vez.', 'Con Notas anotas candidatas en pequeño.', 'Teclado: flechas para moverte, cifras para escribir, N para notas.'],
    make: (r, d, lv) => E.sudoku(r, d, lv), init: p => ({ c: p.q.slice(), n: p.q.map(() => 0) }),
    mount(ctx) {
      const { p } = ctx, n = p.n, N = n * n, box = E.range(N).map(i => E.boxOf(i, n)); let sel = -1, note = false;
      const peer = (a, b) => a % n === b % n || ((a / n) | 0) === ((b / n) | 0) || box[a] === box[b];
      const g = grid(ctx, n, n, 'sud', { tap: i => { sel = i; draw(); }, focus: i => { sel = i; draw(); } });
      g.cells.forEach((c, i) => { const [x, y] = xy(i, n); const bh = n === 6 ? 2 : 3, bx = x % 3, by = y % bh, M = (k, len) => len === 3 ? [[4, 0], [2, 2], [0, 4]][k] : [[3, 1], [1, 3]][k], [ml, mr] = M(bx, 3), [mt, mb] = M(by, bh);
        Object.entries({ ml, mr, mt, mb }).forEach(([k, v]) => c.style.setProperty('--' + k, v + 'px'));
        if (bx !== 1 && (by === 0 || by === bh - 1)) c.style[`border${by ? 'Bottom' : 'Top'}${bx ? 'Right' : 'Left'}Radius`] = '10%';
        if (p.q[i]) c.classList.add('given'); else c.classList.add('mine'); });
      const pad = $h('div', 'pad'); pad.style.setProperty('--n', n);
      const keys = E.range(n).map(k => { const b = $h('button', '', k + 1); b.onclick = () => put(k + 1); pad.append(b); return b; });
      ctx.controls.append(pad);
      const bN = ctx.tool('pencil', 'Notas', () => { note = !note; bN.setAttribute('aria-pressed', note); }); bN.setAttribute('aria-pressed', false);
      ctx.tool('erase', 'Borrar', () => put(0));
      function put(v) {
        if (ctx.locked()) return;
        if (sel < 0) sel = g.cells.indexOf(document.activeElement);
        if (sel < 0) return ctx.say('Elige primero una casilla.');
        if (p.q[sel]) return replay(g.cells[sel], 'shake');
        const V = ctx.v;
        if (note && v) { ctx.push(); V.c[sel] = 0; V.n[sel] ^= 1 << v; snd(2); return draw(), ctx.save(); }
        if (!v && !V.c[sel] && !V.n[sel]) return;
        ctx.push(); V.n[sel] = 0; V.c[sel] = V.c[sel] === v ? 0 : v;
        if (V.c[sel]) { for (let j = 0; j < N; j++) if (peer(sel, j)) V.n[j] &= ~(1 << v); replay(g.cells[sel], 'tap'); units(sel); }
        snd(v || 0); draw(); ctx.save(); if (V.c[sel] && V.c.some((x, j) => j !== sel && x === v && peer(sel, j))) ctx.say(`Ese ${v} se repite en la fila, la columna o la caja.`); check();
      }
      function units(i) { // onda al completar bien una fila, columna o caja
        for (const f of [j => ((j / n) | 0) === ((i / n) | 0), j => j % n === i % n, j => box[j] === box[i]]) {
          const u = E.range(N).filter(f);
          if (u.every(j => ctx.v.c[j] === p.s[j])) { const m = u.indexOf(i); u.forEach((j, k) => { g.cells[j].style.setProperty('--k', Math.abs(k - m)); replay(g.cells[j], 'wave'); }); snd(9, .12); }
        }
      }
      function check() {
        const c = ctx.v.c; if (c.some(x => !x)) return;
        if (c.every((x, i) => x === p.s[i])) ctx.win(g.cells[Math.max(sel, 0)]); else ctx.say('Está completo, pero hay cifras repetidas.');
      }
      function draw() {
        const { c, n: nt } = ctx.v, sv = sel >= 0 ? c[sel] : 0;
        g.cells.forEach((e, i) => {
          const bad = c[i] && c.some((x, j) => j !== i && x === c[i] && peer(i, j));
          e.classList.toggle('sel', i === sel); e.classList.toggle('peer', sel >= 0 && i !== sel && peer(i, sel)); e.classList.toggle('same', !!sv && i !== sel && c[i] === sv); e.classList.toggle('bad', !!bad); e.classList.toggle('fill', !!c[i] && !p.q[i]);
          if (c[i]) e.textContent = c[i];
          else if (nt[i]) { const t = $h('span', 'notes'); for (let k = 1; k <= n; k++) t.append($h('span', '', nt[i] >> k & 1 ? k : '\u00a0')); e.replaceChildren(t); }
          else e.textContent = '';
          e.setAttribute('aria-label', `${where(i, n)}: ${c[i] ? c[i] + (p.q[i] ? ', pista' : '') + (bad ? ', repetida' : '') : 'vacía'}`);
        });
        keys.forEach((b, k) => { const f = c.filter(x => x === k + 1).length >= n; b.classList.toggle('full', f); b.setAttribute('aria-label', `${k + 1}${f ? ', completa' : ''}`); });
      }
      draw();
      return {
        draw,
        hint() {
          const c = ctx.v.c, w = c.findIndex((x, i) => x && x !== p.s[i]); ctx.push();
          if (w >= 0) { c[w] = 0; sel = w; ctx.say('Esta cifra no iba ahí, la quité.'); }
          else { const e = E.range(N).filter(i => !c[i]); if (sel < 0 || c[sel]) sel = e.sort((a, b) => E.range(N).filter(j => c[j] && peer(b, j)).length - E.range(N).filter(j => c[j] && peer(a, j)).length)[0]; c[sel] = p.s[sel]; ctx.v.n[sel] = 0; ctx.say(`Aquí va un ${p.s[sel]}.`); }
          g.flash(sel); draw(); check();
        },
        key(e) { const k = +e.key; if (k >= 1 && k <= n) put(k); else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') put(0); else if (e.key.toLowerCase() === 'n') bN.click(); else return false; return true; }
      };
    }
  },

  flechas: {
    name: 'Flechas', color: '#ffb14a', desc: 'Saca las flechas del laberinto sin que choquen.', kind: 'logica',
    subs: ['Laberinto chico', 'Laberinto mediano', 'Laberinto grande', 'Laberinto enorme', , 'Más denso, tres vidas', 'Muy denso, dos vidas', 'Gigante, una sola vida'],
    how: ['Toca una flecha y saldrá hacia donde apunta, arrastrando toda su cola.', 'Solo sale si no hay otra flecha en su camino. Si choca, pierdes una vida.', 'Siempre hay al menos una flecha libre. Teclado: flechas para moverte, Enter para sacar.'],
    make: (r, d) => E.arrows(r, d), init: p => ({ on: p.a.map(() => 1), l: p.l || 3 }),
    mount(ctx) {
      const { p } = ctx, { w, h } = p, own = Array(w * h).fill(-1), NS = 'http://www.w3.org/2000/svg', run = new Map(); let raf = 0, dead = false;
      p.a.forEach((a, k) => a.c.forEach(c => own[c] = k));
      const g = grid(ctx, w, h, 'fle', { min: 22, tap: i => { const k = own[i]; if (k >= 0 && ctx.v.on[k] && !run.has(k)) fire(k); } });
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`); ctx.board.append(svg);
      const els = p.a.map((a, k) => { const e = document.createElementNS(NS, 'g'); e.innerHTML = '<polyline/><path d="M.34 0L-.1-.31V.31z"/>'; e.style.setProperty('--k', k); svg.append(e); return e; });
      // Recorrido completo: cola, cabeza y salida más allá del borde
      const way = p.a.map(a => { const q = a.c.slice().reverse().map(c => { const [x, y] = xy(c, w); return [x + .5, y + .5]; }), [dx, dy] = E.DIRS[a.d], n = E.rayOf(a.c[0], a.d, w, h).length + a.c.length + 3; for (let i = 0; i < n; i++) { const l = q[q.length - 1]; q.push([l[0] + dx, l[1] + dy]); } return q; });
      const at = (q, s) => { const i = Math.min(q.length - 2, Math.floor(s)), f = s - i; return [q[i][0] + (q[i + 1][0] - q[i][0]) * f, q[i][1] + (q[i + 1][1] - q[i][1]) * f]; };
      function put(k, s) { const q = way[k], L = p.a[k].c.length - 1, pts = [at(q, s)]; for (let i = Math.floor(s) + 1; i < s + L; i++) pts.push(q[i]); const e = at(q, s + L); pts.push(e); const [l, t] = els[k].children; l.setAttribute('points', pts.map(z => z.map(v => v.toFixed(3)).join()).join(' ')); t.setAttribute('transform', `translate(${e[0].toFixed(3)} ${e[1].toFixed(3)}) rotate(${p.a[k].d * 90 - 90})`); }
      const gap = k => { const r = E.rayOf(p.a[k].c[0], p.a[k].d, w, h), i = r.findIndex(c => own[c] >= 0 && ctx.v.on[own[c]]); return i; };
      function loop(t) { raf = 0; for (const [k, m] of run) { const e = t - m.t; if (m.hit == null) { const s = Math.max(0, e) ** 2 * .00006 + Math.max(0, e) * .006; if (s >= m.end) { els[k].style.display = 'none'; run.delete(k); } else put(k, s); } else { const u = Math.min(1, Math.max(0, e) / 340); put(k, (m.hit + .22) * Math.sin(Math.PI * u)); if (u === 1) { put(k, 0); els[k].classList.remove('no'); run.delete(k); } } } if (run.size && !dead) raf = requestAnimationFrame(loop); }
      const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
      function fire(k) {
        const i = gap(k), v = ctx.v, still = calm();
        if (i < 0) {
          v.on[k] = 0; els[k].classList.add('go'); const left = v.on.filter(Boolean).length; snd((p.a.length - left) % 10, .1); svg.append(els[k]);
          if (still) els[k].style.display = 'none'; else { run.set(k, { t: performance.now(), end: way[k].length - p.a[k].c.length - .01 }); kick(); }
          status(); ctx.save(); if (!left) setTimeout(() => ctx.win(g.cells[p.a[k].c[0]]), still ? 0 : 420);
        } else {
          v.l--; const o = own[E.rayOf(p.a[k].c[0], p.a[k].d, w, h)[i]]; els[k].classList.add('no'); replay(els[o], 'hit'); snd(-5, .14); if (navigator.vibrate) try { navigator.vibrate(30); } catch {}
          if (still) setTimeout(() => els[k].classList.remove('no'), 500); else { run.set(k, { t: performance.now(), hit: i }); kick(); }
          status(); ctx.save();
          if (v.l <= 0) out();
        }
      }
      function out() { ctx.ask('Se acabaron las vidas.', [['Seguir', () => { ctx.v.l = p.l || 3; ctx.help(); status(); ctx.save(); }], ['Otro tablero', () => { ctx.fail(); ctx.renew(); }]]); }
      const DN = ['arriba', 'la derecha', 'abajo', 'la izquierda'];
      function status() { const v = ctx.v, n = v.on.filter(Boolean).length; ctx.say(`${n} ${n === 1 ? 'flecha' : 'flechas'}, ${v.l} ${v.l === 1 ? 'vida' : 'vidas'}`, true); g.cells.forEach((c, i) => { const k = own[i], a = k >= 0 && v.on[k]; c.classList.toggle('off', !a); c.setAttribute('aria-label', `${where(i, w)}: ${a ? `flecha ${k + 1} hacia ${DN[p.a[k].d]}` : 'libre'}`); }); }
      function draw() { els.forEach((e, k) => { e.style.display = ctx.v.on[k] ? '' : 'none'; e.classList.remove('go'); put(k, 0); }); status(); }
      draw(); if (ctx.v.l <= 0) setTimeout(out, 0);
      return { noUndo: true, draw, destroy() { dead = true; cancelAnimationFrame(raf); },
        hint() { const k = p.a.findIndex((_, k) => ctx.v.on[k] && !run.has(k) && gap(k) < 0); if (k < 0) return; replay(els[k], 'tip'); ctx.say(`Esta flecha tiene libre la salida hacia ${DN[p.a[k].d]}.`); setTimeout(() => { if (!dead && ctx.v.on[k] && !ctx.locked()) fire(k); }, 700); } };
    }
  },

  bloques: {
    name: 'Bloques', color: '#ff8577', desc: 'Encaja las piezas que caen y limpia filas.', kind: 'espacio',
    subs: ['10 filas, caída lenta', '20 filas, caída media', '30 filas, caída rápida', '40 filas, caída veloz', 'Por puntaje, hasta donde llegues', '50 filas, partes con 4 sucias', '60 filas, 7 sucias, caída extrema', '80 filas, 10 sucias, casi instantánea'], extra: 'Sin fin',
    goal: [10, 20, 30, 40, 0, 50, 60, 80], speed: [820, 560, 360, 220, 820, 130, 75, 35],
    how: ['Completa filas enteras para limpiarlas y llega a la meta.', 'En el celular: arrastra para mover, toca para girar, desliza rápido hacia abajo para soltar.', 'Teclado: flechas para mover y girar, Z gira al otro lado, espacio suelta, C guarda, P pausa.'],
    make: (r, d) => ({ seed: E.ri(r, 1e9), junk: [0, 0, 0, 0, 0, 4, 7, 10][d] }),
    init: p => ({ g: Array(E.COLS * E.ROWS).fill(0).map((_, i) => { const y = E.ROWS - 1 - ((i / E.COLS) | 0); if (y >= (p.junk || 0)) return 0; const r = E.rng(p.seed + 'j' + y), a = E.ri(r, 10), b = E.ri(r, 10), x = i % E.COLS; return x === a || x === b ? 0 : 1 + (x * 3 + y * 5) % 7; }), q: [], bag: 0, cur: null, held: -1, used: false, lines: 0, score: 0 }),
    mount(ctx) {
      const { p, d } = ctx, me = GAMES.bloques, goal = me.goal[d], C = E.COLS, R = E.ROWS, H = R - 2, b = ctx.board;
      const pal = ['#8fdcff', '#8fa8ff', '#ffb35c', '#ffe066', '#8fe6a8', '#d3a8ff', '#ff8fa3'];
      b.className = 'board fresh blo drag'; b.style.setProperty('--w', C); b.style.setProperty('--h', H); b.tabIndex = 0; b.setAttribute('role', 'img');
      const cv = $h('canvas'), x = cv.getContext('2d'); b.append(cv);
      const strip = $h('div', 'strip'), hb = $h('button'), hc = $h('canvas'), nc = $h('canvas'), st = $h('div'), num = $h('strong'), lab = $h('span');
      hb.append('Guardar', hc); hb.onclick = () => hold(); st.append(num, ' ', lab); const nx = $h('div'); nx.setAttribute('role', 'img'); nx.setAttribute('aria-label', 'Siguientes piezas'); nx.append(nc); strip.append(hb, st, nx);
      const ks = $h('div', 'keys');
      const K = (path, name, fn, rep) => { const k = $h('button'); k.innerHTML = `<svg viewBox="0 0 24 24">${path}</svg>`; k.setAttribute('aria-label', name); let t; const stop = () => clearTimeout(t);
        k.onpointerdown = e => { e.preventDefault(); fn(); if (rep) { const go = () => { fn(); t = setTimeout(go, 45); }; t = setTimeout(go, 190); } }; k.onpointerup = k.onpointerleave = k.onpointercancel = stop; k.onclick = e => { if (!e.detail) fn(); }; ks.append(k); };
      K('<path d="M15 5l-7 7 7 7"/>', 'Izquierda', () => shift(-1), 1); K('<path d="M9 5l7 7-7 7"/>', 'Derecha', () => shift(1), 1);
      K('<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>', 'Girar', () => turn(1)); K('<path d="M5 9l7 7 7-7"/>', 'Bajar', () => soft(), 1); K('<path d="M6 5l6 6 6-6M6 13l6 6 6-6"/>', 'Soltar', () => drop());
      ctx.controls.append(strip, ks);
      let raf, last = 0, fall = 0, lock = 0, resets = 0, clearing = null, vx = 0, vy = 0, flash = 0, over = false;
      const V = () => ctx.v;
      const bagN = k => E.shuffle(E.rng(p.seed + ':' + k), E.range(7));
      const next = () => { const v = V(); while (v.q.length < 5) v.q.push(...bagN(v.bag++)); return v.q.shift(); };
      const spawn = k => { const v = V(), s = E.SHAPES[k][0]; v.cur = { k, r: 0, x: k === 3 ? 4 : 3, y: k === 0 ? 0 : 0 }; vx = v.cur.x; vy = v.cur.y - .6; fall = lock = resets = 0; while (v.q.length < 5) v.q.push(...bagN(v.bag++)); side(); if (!E.fits(v.g, k, 0, v.cur.x, v.cur.y)) end(); };
      const ok = (r, x, y) => { const c = V().cur; return E.fits(V().g, c.k, r, x, y); };
      const busy = () => ctx.locked() || clearing || over || !V().cur;
      const touch = () => { if (resets++ < 15) lock = 0; };
      function shift(dx) { if (busy()) return; const c = V().cur; if (ok(c.r, c.x + dx, c.y)) { c.x += dx; touch(); snd(1, .03); } }
      function turn(s) { if (busy()) return; const c = V().cur; if (c.k === 3) return; const r = (c.r + s + 4) % 4; for (const [a, f] of E.kicks(c.k, c.r, r)) if (ok(r, c.x + a, c.y + f)) { c.x += a; c.y += f; c.r = r; vx = c.x; touch(); snd(4, .04); return; } }
      function soft() { if (busy()) return; const c = V().cur; if (ok(c.r, c.x, c.y + 1)) { c.y++; V().score++; fall = 0; } }
      const ghost = () => { const c = V().cur; let y = c.y; while (ok(c.r, c.x, y + 1)) y++; return y; };
      function drop() { if (busy()) return; const c = V().cur, y = ghost(); V().score += 2 * (y - c.y); c.y = y; vy = y; flash = 1; if (navigator.vibrate) try { navigator.vibrate(12); } catch {} fix(); }
      function hold() { if (busy() || V().used) return; const v = V(), k = v.held; v.held = v.cur.k; v.used = false; spawn(k < 0 ? next() : k); v.used = true; snd(5, .05); side(); }
      function fix() {
        const v = V(), c = v.cur; let out = true;
        for (const [a, f] of E.cellsOf(c.k, c.r)) { v.g[(c.y + f) * C + c.x + a] = c.k + 1; if (c.y + f >= 2) out = false; }
        snd(0, .06); v.cur = null; v.used = false;
        if (out) return end();
        const rows = E.range(R).filter(y => E.range(C).every(a => v.g[y * C + a]));
        if (rows.length) { clearing = { rows, t: 0 }; E.range(rows.length + 1).forEach(i => setTimeout(() => snd(4 + i * 2, .09), i * 55)); }
        else spawn(next());
        ctx.save();
      }
      function clearDone() {
        const v = V(), { rows } = clearing; clearing = null;
        rows.forEach(y => { v.g.splice(y * C, C); v.g.unshift(...Array(C).fill(0)); });
        v.lines += rows.length; v.score += [0, 100, 300, 500, 800][rows.length] * (1 + ((v.lines / 10) | 0));
        if (goal && v.lines >= goal) { over = true; side(); draw(); return ctx.win(b); }
        spawn(next()); ctx.save();
      }
      function end() { over = true; V().cur = null; draw(); if (goal) ctx.lose({ m: V().lines, text: `Llegaste a ${V().lines} de ${goal} filas` }); else ctx.win(b, { score: V().score }); }
      function piece(c, k, s, ox, oy, r = 0) { c.fillStyle = pal[k]; for (const [a, f] of E.cellsOf(k, r)) block(c, ox + a * s, oy + f * s, s); }
      function block(c, X, Y, s) { const m = s * .05; c.beginPath(); c.roundRect(X + m, Y + m, s - 2 * m, s - 2 * m, s * .08); c.fill(); }
      function mini(cv, ks) { const s = 11, D = devicePixelRatio || 1, w = Math.max(46, ks.length * 46); cv.width = w * D; cv.height = 40 * D; cv.style.width = w + 'px'; const c = cv.getContext('2d'); c.scale(D, D); ks.forEach((k, i) => { if (k < 0) return; const cs = E.cellsOf(k, 0), mx = Math.max(...cs.map(q => q[0])) + 1, my = Math.min(...cs.map(q => q[1])), My = Math.max(...cs.map(q => q[1])) + 1; c.globalAlpha = i ? .6 : 1; piece(c, k, s, i * 46 + (46 - mx * s) / 2, 20 - (my + My) * s / 2); }); }
      function side() { const v = V(); mini(hc, [v.held]); mini(nc, v.q.slice(0, 3)); hb.setAttribute('aria-label', v.held < 0 ? 'Guardar pieza' : 'Cambiar por la pieza guardada'); num.textContent = goal ? `${Math.min(v.lines, goal)}/${goal}` : v.score; lab.textContent = goal ? 'filas' : 'puntos'; b.setAttribute('aria-label', `Tablero de bloques, ${v.lines} filas limpias`); }
      function draw() {
        const D = devicePixelRatio || 1, w = Math.round(b.clientWidth * D), h = Math.round(b.clientHeight * D); if (!w) return;
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        const s = w / C, v = V(), ink = getComputedStyle(b).color; x.clearRect(0, 0, w, h);
        x.fillStyle = ink; x.globalAlpha = .09; for (let i = 0; i < C * H; i++) { x.beginPath(); x.arc((i % C + .5) * s, (((i / C) | 0) + .5) * s, s * .06, 0, 7); x.fill(); } x.globalAlpha = 1;
        for (let i = 2 * C; i < C * R; i++) if (v.g[i]) {
          const y = (i / C) | 0, a = i % C; x.fillStyle = pal[v.g[i] - 1];
          if (clearing && clearing.rows.includes(y)) { const t = Math.max(0, Math.min(1, clearing.t * 1.7 - Math.abs(a - 4.5) * .13)), z = s * (1 - t); x.globalAlpha = 1 - t * .5; block(x, a * s + (s - z) / 2, (y - 2) * s + (s - z) / 2, z); x.globalAlpha = 1; }
          else block(x, a * s, (y - 2) * s, s);
        }
        const c = v.cur; if (!c) return;
        const gy = ghost(); x.strokeStyle = pal[c.k]; x.lineWidth = Math.max(2, s * .08);
        for (const [a, f] of E.cellsOf(c.k, c.r)) { x.beginPath(); x.roundRect((c.x + a + .1) * s, (gy + f - 2 + .1) * s, s * .8, s * .8, s * .06); x.stroke(); }
        piece(x, c.k, s, vx * s, (vy - 2) * s, c.r);
      }
      function loop(t) {
        raf = requestAnimationFrame(loop); const dt = Math.min(50, t - last); last = t;
        if (!ctx.locked() && !over) {
          const v = V(), sp = Math.max(d > 4 ? 18 : 70, me.speed[d] * Math.pow(goal ? .93 : .84, (v.lines / 10) | 0));
          if (clearing) { clearing.t += dt / 300; if (clearing.t >= 1) clearDone(); }
          else if (v.cur) {
            const c = v.cur; if (ok(c.r, c.x, c.y + 1)) { fall += dt; lock = 0; while (fall >= sp && ok(c.r, c.x, c.y + 1)) { fall -= sp; c.y++; } } else { lock += dt; if (lock > 480) fix(); }
          }
          if (v.cur) { const e = 1 - Math.pow(.0000001, dt / 400); vx += (v.cur.x - vx) * e; vy += (v.cur.y - vy) * e; }
        }
        draw();
      }
      if (!V().cur) spawn(next()); else { vx = V().cur.x; vy = V().cur.y; side(); }
      raf = requestAnimationFrame(loop);
      let q = null;
      b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); q = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), m: false }; });
      b.addEventListener('pointermove', e => { if (!q) return; const s = b.clientWidth / C * .9; while (Math.abs(e.clientX - q.x) > s) { const k = Math.sign(e.clientX - q.x); shift(k); q.x += k * s; q.m = true; } while (e.clientY - q.y > s) { if (performance.now() - q.t > 180) soft(); q.y += s; q.m = true; } });
      b.addEventListener('pointerup', e => { if (!q) return; const dy = e.clientY - q.y0, dt = performance.now() - q.t; if (dy > 50 && dt < 220 && dy > Math.abs(e.clientX - q.x0)) drop(); else if (!q.m && Math.abs(dy) < 14) turn(1); q = null; });
      b.addEventListener('pointercancel', () => q = null);
      return { noHint: true, noUndo: true, pausable: true, draw: side, destroy: () => cancelAnimationFrame(raf),
        key(e) { const k = e.key.toLowerCase(); const f = { arrowleft: () => shift(-1), arrowright: () => shift(1), arrowdown: soft, arrowup: () => !e.repeat && turn(1), x: () => !e.repeat && turn(1), z: () => !e.repeat && turn(-1), ' ': () => !e.repeat && drop(), c: hold }[k]; if (!f) return false; f(); return true; } };
    }
  },

  buscaminas: {
    name: 'Buscaminas', color: '#6fe0b0', desc: 'Despeja el campo. Siempre se puede deducir, nunca adivinar.', kind: 'logica',
    subs: ['8 por 8, 9 minas', '9 por 11, 16 minas', '10 por 14, 25 minas', '11 por 17, 36 minas', , '11 por 18, 43 minas', '11 por 20, 52 minas', '12 por 21, 62 minas'],
    how: ['Cada número dice cuántas minas tocan esa casilla, contando diagonales.', 'Mantén presionada una casilla para poner bandera, o usa clic derecho.', 'Toca un número con sus banderas listas y abre el resto. Si un número queda con marco rojo, le sobran banderas.', 'Teclado: Enter abre, F pone bandera.'],
    make: (r, d) => { const [w, h, m] = E.minesDim(d); return { w, h, m, seed: E.ri(r, 1e9), mine: null }; },
    init: p => ({ o: Array(p.w * p.h).fill(0), f: Array(p.w * p.h).fill(0) }),
    mount(ctx) {
      const { p, d } = ctx, { w, h, m } = p, N = w * h, near = E.range(N).map(i => E.around(i, w, h, true)); let mode = false, long = false, t, foc = 0;
      const num = i => near[i].reduce((s, j) => s + p.mine[j], 0);
      const g = grid(ctx, w, h, 'min', { tap: i => { foc = i; if (long) return long = false; mode && !ctx.v.o[i] ? flag(i) : open(i); }, focus: i => foc = i, min: matchMedia('(pointer:coarse)').matches ? 32 : 25 });
      const marks = i => near[i].filter(j => ctx.v.f[j]).length; let down = null;
      const at = e => g.cells.indexOf(e.target.closest('.c'));
      ctx.board.addEventListener('pointerdown', e => { clearTimeout(t); if (!e.isPrimary) return; long = false; if (e.button) return; const i = at(e); if (i < 0) return; down = [e.clientX, e.clientY]; t = setTimeout(() => { long = true; flag(i); }, 360); });
      ctx.board.addEventListener('pointermove', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9) clearTimeout(t); }); // al desplazar o hacer zoom no se pone bandera
      for (const k of ['pointerup', 'pointercancel', 'pointerleave']) ctx.board.addEventListener(k, () => clearTimeout(t));
      ctx.board.addEventListener('contextmenu', e => { clearTimeout(t); const i = at(e); if (i >= 0 && !long) flag(i); });
      const bF = ctx.tool('flag', 'Banderas', () => { mode = !mode; bF.setAttribute('aria-pressed', mode); }); bF.setAttribute('aria-pressed', false);
      function flag(i) { const v = ctx.v; if (ctx.locked() || v.o[i]) return; ctx.push(); v.f[i] ^= 1; if (navigator.vibrate) try { navigator.vibrate(15); } catch {} snd(v.f[i] ? 6 : 2); draw(); replay(g.cells[i], 'tap'); ctx.save(); }
      function open(i) {
        const v = ctx.v;
        if (!p.mine) p.mine = E.mines(E.rng(p.seed + ':' + i), d, i).mine;
        let st = [i];
        if (v.o[i]) { if (!num(i) || near[i].filter(j => v.f[j]).length !== num(i)) return; st = near[i].filter(j => !v.f[j] && !v.o[j]); if (!st.length) return; }
        else if (v.f[i]) return;
        ctx.push();
        const boom = st.find(j => p.mine[j]);
        if (boom != null) return bang(boom, v.o[i] ? near[i].filter(j => v.f[j] && !p.mine[j]) : []);
        const q = st.map(j => [j, 0]), fresh = [];
        while (q.length) { const [c, k] = q.shift(); if (v.o[c] || v.f[c]) continue; v.o[c] = 1; fresh.push([c, k]); if (!num(c)) near[c].forEach(j => v.o[j] || q.push([j, k + 1])); }
        draw(); fresh.forEach(([c, k]) => { g.cells[c].style.setProperty('--k', k); replay(g.cells[c], 'new'); });
        snd(Math.min(9, 1 + fresh.length / 3 | 0), .1); ctx.save();
        if (v.o.reduce((a, b) => a + b, 0) === N - m) ctx.win(g.cells[i]);
      }
      function bang(i, wrong) { // wrong: banderas mal puestas que provocaron la explosión
        const c = g.cells[i]; c.innerHTML = MINE; c.classList.add('boom'); wrong.forEach(j => { g.cells[j].innerHTML = MISS; g.cells[j].classList.add('miss'); }); replay(c, 'shake'); snd(-7, .2);
        ctx.ask(wrong.length > 1 ? 'Las banderas con X estaban mal puestas.' : wrong.length ? 'La bandera con X estaba mal puesta.' : 'Había una mina ahí.', [['Seguir', () => { wrong.forEach(j => { ctx.v.f[j] = 0; }); ctx.v.f[i] = 1; ctx.help(); draw(); ctx.save(); }], ['Otro tablero', () => { ctx.fail(); ctx.renew(); }]]);
        requestAnimationFrame(() => $('#msg').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }));
      }
      function draw() {
        const v = ctx.v; g.cells.forEach((c, i) => { const n = v.o[i] ? num(i) : 0, over = n && marks(i) > n; c.className = 'c' + (v.o[i] ? ' o n' + n : '') + (over ? ' over' : ''); if (v.o[i]) c.textContent = n || ''; else c.innerHTML = v.f[i] ? FLAG : ''; c.setAttribute('aria-label', `${where(i, w)}: ${v.o[i] ? (n || 'despejada') + (over ? ', le sobran banderas' : '') : v.f[i] ? 'bandera' : 'cubierta'}`); });
        ctx.say(`${m - v.f.reduce((a, b) => a + b, 0)} minas por marcar`, true);
      }
      draw();
      return { draw,
        hint() {
          const v = ctx.v; if (!p.mine) return open(((h / 2) | 0) * w + ((w / 2) | 0));
          const bad = v.f.findIndex((f, i) => f && !p.mine[i]); if (bad >= 0) { ctx.push(); v.f[bad] = 0; draw(); g.flash(bad); return ctx.say('Esta bandera no correspondía.'); }
          const c = E.range(N).filter(i => !v.o[i] && !p.mine[i]).sort((a, b) => near[b].filter(j => v.o[j]).length - near[a].filter(j => v.o[j]).length)[0]; open(c); g.flash(c);
        },
        key(e) { if (e.key.toLowerCase() === 'f') { const i = g.cells.indexOf(document.activeElement); if (i >= 0) flag(i); return true; } return false; } };
    }
  },

  reinas: {
    name: 'Reinas', color: '#ff9fc9', desc: 'Una reina por fila, columna y color, sin que se toquen.', kind: 'logica',
    subs: ['6 por 6', '7 por 7', '8 por 8', '9 por 9', , '10 por 10, hay que descartar a fondo', '11 por 11, hay que combinar colores', '12 por 12, hay que combinar colores'],
    how: ['Pon una reina en cada fila, cada columna y cada color. Ninguna puede tocar a otra, tampoco en diagonal.', 'Un toque descarta la casilla, otro pone la reina, otro la limpia. Arrastra para descartar varias.', 'Los puntos marcan lo que ya bloquean tus reinas. Puedes apagarlos con Puntos.'],
    make: (r, d, lv) => { const p = E.queens(r, d, lv); p.col = E.shuffle(r, E.range(Math.max(9, p.n))); return p; }, init: p => ({ c: p.reg.map(() => 0) }),
    mount(ctx) {
      const { p } = ctx, n = p.n, N = n * n; let s0 = -1, moved = false;
      const cycle = i => { ctx.push(); const v = ctx.v.c; v[i] = (v[i] + 1) % 3; snd(v[i] === 2 ? 7 : 1); draw(); if (v[i]) { const k = g.cells[i].firstChild; k && replay(k, 'tap'); } ctx.save(); if (v[i] === 2 && E.range(N).some(j => v[j] === 2 && hit(i, j))) ctx.say('Esa reina choca con otra.'); check(i); };
      const g = grid(ctx, n, n, 'que', { tap: cycle, start: i => { s0 = i; moved = false; },
        move: i => { if (i < 0 || i === s0 && !moved) return; if (!moved) { moved = true; ctx.push(); paint(s0); } paint(i); }, end: i => { if (!moved && i === s0) cycle(i); else if (moved) ctx.save(); } });
      const paint = i => { if (!ctx.v.c[i]) { ctx.v.c[i] = 1; snd(1, .03); draw(); } };
      g.cells.forEach((c, i) => { const [x, y] = xy(i, n), q = p.reg[i], e = (a, b) => a < 0 || b < 0 || a >= n || b >= n ? 0 : p.reg[b * n + a] !== q ? 1.5 : 0; c.style.setProperty('--q', HUES[p.col[q]]); c.style.setProperty('--bw', `${e(x, y - 1)}px ${e(x + 1, y)}px ${e(x, y + 1)}px ${e(x - 1, y)}px`); });
      const bA = ctx.tool('dots', 'Puntos', () => { S.set.auto = !S.set.auto; bA.setAttribute('aria-pressed', S.set.auto); draw(); saveLocal(); }); bA.setAttribute('aria-pressed', S.set.auto);
      const hit = (a, b) => { const [x, y] = xy(a, n), [u, v] = xy(b, n); return a !== b && (x === u || y === v || p.reg[a] === p.reg[b] || Math.abs(x - u) < 2 && Math.abs(y - v) < 2); };
      function check(i) { const q = E.range(N).filter(k => ctx.v.c[k] === 2); if (q.length === n && q.every(a => !q.some(b => hit(a, b)))) ctx.win(g.cells[i]); }
      let sig = [];
      function draw() {
        const v = ctx.v.c, q = E.range(N).filter(i => v[i] === 2);
        g.cells.forEach((c, i) => {
          const bad = v[i] === 2 && q.some(j => hit(i, j)), dot = !v[i] && S.set.auto && q.some(j => hit(i, j)), k = v[i] + '' + bad + dot; if (sig[i] === k) return; sig[i] = k;
          c.innerHTML = v[i] === 2 ? CROWN : v[i] ? '<i class="x"></i>' : dot ? '<i class="dot"></i>' : ''; c.classList.toggle('bad', bad);
          c.setAttribute('aria-label', `${where(i, n)}, color ${p.reg[i] + 1}: ${v[i] === 2 ? 'reina' + (bad ? ', en conflicto' : '') : v[i] ? 'descartada' : dot ? 'bloqueada' : 'vacía'}`);
        });
      }
      draw();
      return { draw, hint() {
        const v = ctx.v.c, sol = i => p.sol[(i / n) | 0] === i % n; ctx.push();
        let i = v.findIndex((x, i) => x === 2 && !sol(i)); if (i >= 0) { v[i] = 0; ctx.say('Esta reina no iba ahí.'); }
        else if ((i = v.findIndex((x, i) => x === 1 && sol(i))) >= 0) { v[i] = 0; ctx.say('No descartes esta casilla todavía.'); }
        else { const size = E.range(n).map(k => p.reg.filter(x => x === k).length); i = E.range(N).filter(i => sol(i) && v[i] !== 2).sort((a, b) => size[p.reg[a]] - size[p.reg[b]])[0]; v[i] = 2; ctx.say('Aquí va una reina.'); }
        draw(); g.flash(i); check(i);
      } };
    }
  },

  trazo: {
    name: 'Trazo', color: '#74c9ff', desc: 'Une los números en orden con un solo trazo que pase por todo.', kind: 'espacio',
    subs: ['5 por 5', '6 por 6, con muros', '7 por 7, más muros', '8 por 8, muchos muros', , '9 por 9, 24 muros', '10 por 10, 36 muros', '12 por 12, 62 muros'],
    how: ['Parte en el 1 y pasa por los números en orden, terminando en el último.', 'El trazo tiene que cubrir todas las casillas y no puede cruzar muros.', 'Arrastra para avanzar. Vuelve sobre el trazo para corregir. Teclado: flechas.'],
    make: (r, d) => E.trace(r, d), init: p => ({ path: [p.pts[0]] }),
    mount(ctx) {
      const { p } = ctx, n = p.n, N = n * n, wall = new Set(p.walls), V = () => ctx.v.path; let was;
      const can = i => { const a = V(), l = a[a.length - 1]; if (!E.around(l, n, n).includes(i) || a.includes(i) || wall.has(Math.min(l, i) + '-' + Math.max(l, i))) return false; const k = p.pts.indexOf(i); return k < 0 || a.filter(c => p.pts.includes(c)).length === k; };
      const go = i => { const a = V(), k = a.indexOf(i); if (k >= 0) { if (k === a.length - 1) return true; a.length = k + 1; snd(1, .04); draw(); return true; } if (!can(i)) return false; a.push(i); snd(a.length % 5 + (a.length / 5 | 0) % 3 * 5, .06); draw(); return true; };
      const reach = i => { for (let k = 0; k < 2 * n; k++) { const a = V(), l = a[a.length - 1]; if (l === i) return; if (a.includes(i)) return go(i); const [x, y] = xy(l, n), [u, v] = xy(i, n), h = l + Math.sign(u - x), t = l + Math.sign(v - y) * n; const o = Math.abs(u - x) >= Math.abs(v - y) ? [h, t] : [t, h]; if (!o.some(j => j !== l && !V().includes(j) && go(j))) return; } };
      const begin = () => { was = JSON.stringify(ctx.v); }, commit = () => { if (was !== JSON.stringify(ctx.v)) { ctx.push(was); ctx.save(); check(); } };
      const g = grid(ctx, n, n, 'tra', { tap: i => { begin(); reach(i); commit(); }, arrow: (i, j) => { if (ctx.locked()) return false; const a = V(); if (a[a.length - 1] !== i) { g.focus(a[a.length - 1]); return false; } begin(); const r = go(j); commit(); if (!r) replay(g.cells[i], 'shake'); return r; },
        start: i => { begin(); if (V().includes(i)) go(i); else reach(i); }, move: i => { if (i >= 0) reach(i); }, end: () => commit() });
      p.pts.forEach((c, k) => g.cells[c].append($h('span', '', k + 1)));
      const pt = i => { const [x, y] = xy(i, n); return [x + .5, y + .5]; };
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `0 0 ${n} ${n}`);
      svg.innerHTML = '<path class="ln"/>' + p.walls.map(s => { const [a] = s.split('-').map(Number), b = +s.split('-')[1], [x, y] = xy(b, n); return b === a + 1 ? `<path class="wl" d="M${x} ${y + .08}v.84"/>` : `<path class="wl" d="M${x + .08} ${y}h.84"/>`; }).join('');
      ctx.board.append(svg);
      function draw() { const a = V(); svg.firstChild.setAttribute('d', curvy((a.length < 2 ? [a[0], a[0]] : a).map(pt), .1)); g.cells.forEach((c, i) => { const k = a.indexOf(i), m = p.pts.indexOf(i); c.classList.toggle('on', k >= 0); c.classList.toggle('now', k === a.length - 1); c.setAttribute('aria-label', `${where(i, n)}${m >= 0 ? ', número ' + (m + 1) : ''}: ${k < 0 ? 'libre' : 'en el trazo'}`); }); ctx.say(`${N - a.length} casillas por cubrir`, true); }
      function check() { const a = V(); if (a.length === N && a[N - 1] === p.pts[p.pts.length - 1]) ctx.win(g.cells[a[N - 1]]); else if (a[a.length - 1] === p.pts[p.pts.length - 1]) ctx.say('Llegaste al final, pero quedan casillas sin cubrir.'); }
      draw();
      return { draw, hint() { ctx.push(); const a = V(); let k = 0; while (k < a.length && a[k] === p.sol[k]) k++; const back = k < a.length; ctx.v.path = p.sol.slice(0, Math.min(N, k + 3)); draw(); g.flash(ctx.v.path[ctx.v.path.length - 1]); ctx.say(back ? 'Volví a donde el camino se desvió y avancé un poco.' : 'Avancé tres casillas.'); check(); } };
    }
  },

  suma: {
    name: 'Suma', color: '#c3a9ff', desc: 'Junta vecinos iguales hasta que quede una sola ficha.', kind: 'numeros',
    subs: ['3 por 3', '4 por 3, más fichas', '4 por 4, con comodín', '5 por 5, con tres comodines', , '5 por 5 llena, cuatro comodines', '6 por 6, cinco comodines', '6 por 6 llena, siete comodines'],
    how: ['Arrastra una ficha sobre una vecina igual y se suman. El espacio que deja queda vacío.', 'Las fichas redondas son comodines: suman o multiplican a cualquier número vecino.', 'Elegir dónde cae cada resultado es la clave. También puedes tocar una ficha y luego la otra.'],
    make: (r, d) => E.sums(r, d), init: p => ({ b: p.b.slice(), m: [] }),
    mount(ctx) {
      const { p } = ctx, { w, h } = p; let sel = -1, from = -1, ox, oy;
      const g = grid(ctx, w, h, 'sum', { tap: pick, start: (i, e) => { from = i; ox = e.clientX; oy = e.clientY; },
        move: (_, e) => { const t = tk[from]; if (!t) return; const s = g.cells[0].offsetWidth + 8, c = z => Math.max(-s, Math.min(s, z)); let dx = c(e.clientX - ox), dy = c(e.clientY - oy); if (Math.abs(dx) > Math.abs(dy)) dy *= .15; else dx *= .15; t.classList.add('hold'); t.style.setProperty('--dx', dx + 'px'); t.style.setProperty('--dy', dy + 'px'); },
        end: (i, e) => { const t = tk[from]; if (t) { t.classList.remove('hold'); t.style.setProperty('--dx', '0px'); t.style.setProperty('--dy', '0px'); } if (i === -2) return; const dx = e.clientX - ox, dy = e.clientY - oy, s = g.cells[0].offsetWidth; if (Math.max(Math.abs(dx), Math.abs(dy)) < s * .35) return pick(from); const [x, y] = xy(from, w), a = x + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0), b = y + (Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy)); if (a >= 0 && b >= 0 && a < w && b < h) join(from, b * w + a); } });
      let tk = [];
      function el(t, i) { const e = $h('div', 'tk'), k = $h('div'); e.append(k); e.setAttribute('aria-hidden', 'true'); pos(e, i); face(e, t); ctx.board.append(e); return e; }
      function pos(e, i) { const [x, y] = xy(i, w); e.style.setProperty('--x', x); e.style.setProperty('--y', y); }
      function face(e, t) { e.classList.toggle('op', t.k !== 'n'); e.firstChild.textContent = t.k === 'n' ? t.v : (t.k === 'x' ? '\u00d7' : '+') + t.v; e.firstChild.style.fontSize = t.v > 99 ? '.78em' : ''; e.style.setProperty('--p', t.k === 'n' ? Math.min(7, Math.log2(t.v)) : 0); }
      function marks() { const b = ctx.v.b; tk.forEach((e, i) => { if (!e) return; e.classList.toggle('s', i === sel); e.classList.toggle('ok', sel >= 0 && i !== sel && E.around(sel, w, h).includes(i) && !!E.sumMerge(b[sel], b[i])); }); g.cells.forEach((c, i) => c.setAttribute('aria-label', `${where(i, w)}: ${b[i] ? (b[i].k === 'n' ? b[i].v : 'comodín ' + (b[i].k === 'x' ? 'por ' : 'más ') + b[i].v) + (i === sel ? ', elegida' : '') : 'vacía'}`)); }
      function draw() { ctx.board.querySelectorAll('.tk').forEach(e => e.remove()); tk = ctx.v.b.map((t, i) => t ? el(t, i) : null); sel = -1; marks(); }
      function pick(i) { const b = ctx.v.b; if (sel >= 0 && sel !== i && b[i] && E.around(sel, w, h).includes(i) && E.sumMerge(b[sel], b[i])) return join(sel, i); sel = b[i] && sel !== i ? i : -1; snd(2, .05); marks(); }
      function join(i, j) {
        const b = ctx.v.b; if (!b[i] || !b[j]) return; const r = E.sumMerge(b[i], b[j]); sel = -1;
        if (!r) { replay(tk[j].firstChild, 'shake'); snd(-3, .06); return marks(); }
        ctx.push(); b[j] = { k: 'n', v: r }; b[i] = null; ctx.v.m.push([i, j]);
        const a = tk[i], c = tk[j]; tk[i] = null; pos(a, j); setTimeout(() => { a.remove(); face(c, b[j] || { k: 'n', v: r }); replay(c, 'pp'); }, 150);
        snd(Math.min(12, Math.log2(r) + 1), .12); marks(); ctx.save();
        if (b.filter(Boolean).length === 1) setTimeout(() => ctx.win(g.cells[j]), 380);
        else if (!E.sumMoves(b, w, h).length) ctx.say('No quedan movimientos. Deshaz algunos pasos y prueba otro orden.');
        else ctx.say('');
      }
      draw();
      return { draw, hint() {
        if (ctx.v.b.filter(Boolean).length < 2) return;
        const { b, m } = ctx.v, key = q => q.join('>'), sol = new Set(p.sol.map(key)), done = new Set(m.map(key));
        let mv;
        if (m.every(q => sol.has(key(q)))) mv = p.sol.find(q => !done.has(key(q)));
        else { const s = E.sumSolve(b, w, h, 6000); mv = s && s[0]; }
        if (mv) { ctx.say('Esta unión sirve.'); join(...mv); g.flash(mv[1]); return; }
        ctx.push(); const keep = []; for (const q of m) { if (!sol.has(key(q))) break; keep.push(q); }
        const nb = p.b.slice(); for (const [i, j] of keep) { nb[j] = { k: 'n', v: E.sumMerge(nb[i], nb[j]) }; nb[i] = null; } ctx.v.b = nb; ctx.v.m = keep; draw(); ctx.say('Desde ahí no veía salida segura. Volví al último punto que sí la tiene.');
      } };
    }
  },

  retazos: {
    name: 'Retazos', color: '#cbe663', desc: 'Cubre toda la grilla con rectángulos, uno por pista.', kind: 'espacio',
    subs: ['5 por 5', '6 por 6, algunas sin número', '7 por 7, menos datos', '8 por 8, pocos datos', , '9 por 9, casi sin datos completos', '10 por 10, mínimo de datos', '11 por 11, mínimo de datos'],
    how: ['Arrastra de esquina a esquina, o toca una esquina y luego la opuesta, para crear un rectángulo. Cada uno contiene una sola pista.', 'El número dice cuántas casillas ocupa. La figura de color dice su forma: cuadrada, ancha o alta. Sin figura, la forma es libre.', 'Si la figura no trae número, el tamaño lo deduces tú.', 'Toca un retazo para quitarlo. Teclado: Enter marca una esquina, flechas, Enter confirma.'],
    make: (r, d) => E.patches(r, d), init: () => ({ r: [] }),
    mount(ctx) {
      const { p } = ctx, n = p.n, N = n * n; let a0 = -1, els = [], pre = null, pend = false;
      const rect = (a, b) => { const [x, y] = xy(a, n), [u, v] = xy(b, n); return [Math.min(x, u), Math.min(y, v), Math.abs(x - u) + 1, Math.abs(y - v) + 1]; };
      const has = (r, i) => { const [x, y] = xy(i, n); return x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]; };
      const hits = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      const clues = r => p.cl.filter(c => has(r, c.i)), good = r => { const c = clues(r); return c.length === 1 && E.patchOk(c[0], r[2], r[3]); };
      const g = grid(ctx, n, n, 'ret', { tap: i => { if (a0 < 0) { a0 = i; show(i); } else place(i); }, focus: i => { if (a0 >= 0) show(i); }, start: i => { if (!pend) a0 = i; show(i); }, move: i => { if (i >= 0) show(i); }, end: i => { if (i < 0) return cancel(); if (!pend && i === a0 && !ctx.v.r.some(r => has(r, i))) { pend = true; return ctx.say('Ahora toca la esquina opuesta.'); } place(i); } });
      p.cl.forEach(c => { const s = $h('span', 'gl t-' + c.t + (c.a ? '' : ' solo'), c.a || ''), e = g.cells[c.i]; e.classList.add('clue'); e.style.setProperty('--q', HUES[c.c]); e.append(s); });
      const key = $h('div', 'key');
      [['s', 'Cuadrado', 4], ['w', 'Ancho', 6], ['t', 'Alto', 6], ['f', 'Libre', 8]].forEach(([t, name, v]) => { const d = $h('div'), b = $h('b'); b.style.setProperty('--q', ctx.board.closest('#play').style.getPropertyValue('--a')); b.setAttribute('aria-hidden', 'true'); b.append($h('span', 'gl t-' + t, v)); d.append(b, name); key.append(d); });
      ctx.controls.append(key);
      const box = (r, cls) => { const e = $h('div', 'pt ' + cls); ['--x', '--y', '--pw', '--ph'].forEach((k, i) => e.style.setProperty(k, r[i])); e.append($h('div')); return e; };
      let prev = -1;
      function show(i) { if (i === prev && pre) return; prev = i; const r = rect(a0, i); if (pre) pre.remove(); pre = box(r, 'pre'); if (r[2] * r[3] > 1) { pre.append($h('em', '', r[2] * r[3])); snd(Math.min(10, r[2] * r[3]), .03); } ctx.board.append(pre); }
      function cancel() { a0 = -1; pend = false; if (pre) pre.remove(); pre = null; }
      function place(i) {
        const r = rect(a0, i), v = ctx.v; cancel();
        const hit = v.r.filter(q => hits(q, r));
        if (r[2] * r[3] === 1) { if (hit.length) { ctx.push(); v.r = v.r.filter(q => q !== hit[0]); snd(1); draw(); ctx.save(); } return; }
        ctx.push(); v.r = v.r.filter(q => !hits(q, r)); v.r.push(r); const ok = good(r); snd(ok ? 7 : 2, .1); draw(); ctx.save();
        if (!ok) { const c = clues(r); ctx.say(!c.length ? 'Ese retazo no contiene ninguna pista.' : c.length > 1 ? 'Ese retazo contiene más de una pista.' : c[0].a && c[0].a !== r[2] * r[3] ? `Esa pista pide ${c[0].a} casillas y cubriste ${r[2] * r[3]}.` : 'Esa pista pide otra forma.'); }
        check(i);
      }
      function check(i) { const v = ctx.v.r; if (v.reduce((s, r) => s + r[2] * r[3], 0) === N && v.every(good)) ctx.win(g.cells[i]); }
      let old = [];
      function draw() {
        const v = ctx.v.r, map = new Map(old.map((r, i) => [r.join(), els[i]])), ne = v.map(r => { const k = r.join(); if (map.has(k)) { const e = map.get(k); map.delete(k); return e; } const e = box(r, good(r) ? '' : 'no'), c = clues(r)[0]; e.style.setProperty('--q', c ? HUES[c.c] : 'var(--cell2)'); ctx.board.append(e); return e; });
        map.forEach(e => e.remove()); els = ne; old = v.slice();
        g.cells.forEach((c, i) => { const q = p.cl.find(c => c.i === i), r = v.findIndex(r => has(r, i)); c.classList.toggle('cov', r >= 0 && good(v[r])); c.setAttribute('aria-label', `${where(i, n)}${q ? `, pista ${q.a || 'sin número'} ${{ s: 'cuadrada', w: 'ancha', t: 'alta', f: 'libre' }[q.t]}` : ''}: ${r < 0 ? 'sin cubrir' : 'retazo ' + (r + 1)}`); });
        ctx.say(`${N - v.reduce((s, r) => s + r[2] * r[3], 0)} casillas por cubrir`, true);
      }
      draw();
      return { draw() { cancel(); draw(); }, hint() {
        cancel(); ctx.push(); const v = ctx.v, sol = new Set(p.sol.map(r => r.join())), w = v.r.find(r => !sol.has(r.join()));
        if (w) { v.r = v.r.filter(r => r !== w); draw(); g.flash(w[1] * n + w[0]); return ctx.say('Ese retazo no iba ahí, lo quité.'); }
        const r = p.sol.filter(r => !v.r.some(q => q.join() === r.join())).sort((a, b) => b[2] * b[3] - a[2] * a[3])[0]; v.r.push(r.slice()); snd(7); draw(); const c = clues(r)[0]; g.flash(c.i); ctx.say('Este retazo va así.'); check(c.i);
      }, key(e) { if (e.key === 'Escape' && a0 >= 0) { cancel(); return true; } return false; } };
    }
  }
};
