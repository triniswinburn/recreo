// Conecta y los dos solitarios
const DOTS = ['#ff6b5e', '#ffc629', '#35c48a', '#4aa3ff', '#a77bff', '#ff80c4', '#9dd12f', '#26c2c8', '#b9977a', '#f2f7f5', '#ff9d3d', '#6f7dff'];
const SUIT = ['M12 2C9 6.500 3 9.500 3 14.200A4.300 4.300 0 0 0 10.800 16.600C10.700 19 9.800 20.500 8 22h8c-1.800-1.500-2.700-3-2.800-5.400A4.300 4.300 0 0 0 21 14.200C21 9.500 15 6.500 12 2z', 'M12 21.500C7 17 2.500 13.300 2.500 8.500A5 5 0 0 1 12 6.500a5 5 0 0 1 9.500 2C21.500 13.300 17 17 12 21.500z', 'M12 2a4.600 4.600 0 0 0-4 6.900A4.600 4.600 0 1 0 10.800 16C10.700 18.800 9.800 20.500 8 22h8c-1.800-1.500-2.700-3.200-2.800-6A4.600 4.600 0 1 0 16 8.900 4.600 4.600 0 0 0 12 2z', 'M12 1.500L20.500 12 12 22.500 3.500 12z'];
const SN = ['picas', 'corazones', 'tréboles', 'diamantes'], RK = v => ['', 'A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'][v];
const cname = c => `${{ 1: 'As', 11: 'Jota', 12: 'Reina', 13: 'Rey' }[E.val(c)] || E.val(c)} de ${SN[E.suit(c)]}`;
const cardArt = (x, y, a, v, s, z = 1) => `<g transform="translate(${x} ${y}) rotate(${a} 32 45) scale(${z})" fill="${s & 1 ? '#c81e43' : '#0c2326'}"><rect width="66" height="92" rx="5" fill="#fff" stroke="#0c2326" stroke-opacity=".25"/><text x="8" y="27" font-size="25" font-weight="800">${RK(v)}</text><g transform="translate(16 42) scale(1.500)"><path d="${SUIT[s]}"/></g></g>`;

/* Mesa de naipes: posiciones en px, movimiento animado, toque, arrastre y foco con flechas.
   o.place(W, H, put, slot) ubica todo · o.tap(id) · o.group(id) cartas que se arrastran · o.drop(id, x, y) */
function table(ctx, o) {
  const b = ctx.board; b.className = 'board fresh cards'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Mesa');
  const els = E.range(52).map(c => { const e = $h('button', 'card' + (E.red(c) ? ' red' : '')), k = $h('div'), v = `<svg class="s1" viewBox="0 0 24 24"><path d="${SUIT[E.suit(c)]}"/></svg>`; e.type = 'button'; k.innerHTML = `<b>${RK(E.val(c))}</b>${v}${v.replace('s1', 's2')}`; e.append(k); e.style.display = 'none'; e.dataset.c = c; b.append(e); return e; });
  const slots = new Map(); let cw = 50, seen = new Set(), hold = null; const T = { els, cw: 50, pos: [] };
  setTimeout(() => b.classList.remove('fresh'), 1500);
  T.draw = () => {
    const W = b.clientWidth, H = b.clientHeight; if (!W) return; const now = new Set(), used = new Set(); let n = 0;
    const size = w => { T.cw = cw = w; b.style.setProperty('--cw', w + 'px'); };
    const put = (c, x, y, z, { up = true, free = false, shut = false, label, hide = false } = {}) => {
      now.add(c); const e = els[c], q = T.pos[c], first = !seen.has(c); e.style.display = ''; e.style.visibility = hide ? 'hidden' : ''; e.style.opacity = ''; e.style.pointerEvents = '';
      const move = !q || q.x !== x || q.y !== y; if (move && !first) { e.style.zIndex = 200 + z; clearTimeout(e.t); e.t = setTimeout(() => e.style.zIndex = z, 300); } else if (move || !e.t || +e.style.zIndex < 200) e.style.zIndex = z;
      e.style.setProperty('--x', x + 'px'); e.style.setProperty('--y', y + 'px'); if (first) e.style.setProperty('--k', n++);
      if (!first && up && !e.classList.contains('up')) replay(e, 'flip'); e.classList.toggle('up', up); e.classList.toggle('shut', shut);
      e.tabIndex = free ? 0 : -1; e.disabled = false; e.setAttribute('aria-label', label || (up ? cname(c) : 'Carta tapada')); if (!up) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden');
      T.pos[c] = { x, y };
    };
    const slot = (id, x, y, html, act, label) => { used.add(id); let e = slots.get(id); if (!e) { e = $h(act ? 'button' : 'div', 'slot' + (act ? ' act' : '')); if (act) e.onclick = () => { if (!ctx.locked()) act(); }; b.prepend(e); slots.set(id, e); } if (e.h !== html) { e.innerHTML = html; e.h = html; } if (label) e.setAttribute('aria-label', label); e.style.setProperty('--x', x + 'px'); e.style.setProperty('--y', y + 'px'); };
    o.place(W, H, put, slot, size);
    for (const c of seen) if (!now.has(c)) { const e = els[c], q = T.pos[c]; e.tabIndex = -1; e.style.zIndex = 400; e.style.pointerEvents = 'none'; e.style.setProperty('--y', q.y - cw * 1.6 + 'px'); e.style.opacity = 0; const k = {}; e.k = k; setTimeout(() => { if (!seen.has(c)) e.style.display = 'none'; }, 340); T.pos[c] = null; }
    seen = now;
  };
  T.tip = c => { if (els[c]) replay(els[c], 'tip'); }; T.no = c => replay(els[c].firstChild, 'shake');
  const idOf = e => { const q = e.target.closest('.card'); return q ? +q.dataset.c : -1; };
  b.addEventListener('pointerdown', e => { if (e.button || ctx.locked()) return; const c = idOf(e); if (c < 0) return; e.preventDefault(); els[c].focus({ preventScroll: true }); const g = o.group ? o.group(c) : []; hold = { c, g, x: e.clientX, y: e.clientY, m: false }; try { b.setPointerCapture(e.pointerId); } catch {} });
  b.addEventListener('pointermove', e => { if (!hold || !hold.g.length) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!hold.m && Math.hypot(dx, dy) < 7) return; hold.m = true; hold.g.forEach((c, i) => { const s = els[c].style, q = T.pos[c]; els[c].classList.add('hold'); clearTimeout(els[c].t); s.zIndex = 500 + i; s.setProperty('--x', q.x + dx + 'px'); s.setProperty('--y', q.y + dy + 'px'); }); });
  const up = e => { if (!hold) return; const h = hold; hold = null; if (!h.m) { if (e.type === 'pointerup') o.tap(h.c); return; } h.g.forEach(c => els[c].classList.remove('hold')); const q = T.pos[h.c], x = q.x + e.clientX - h.x, y = q.y + e.clientY - h.y; h.g.forEach(c => { T.pos[c] = { x: 1e6, y: 0 }; }); if (e.type !== 'pointerup' || !o.drop(h.c, x + cw / 2, y + cw * .5)) T.draw(); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  b.addEventListener('click', e => { if (e.detail === 0 && !ctx.locked()) { const c = idOf(e); if (c >= 0) o.tap(c); } });
  b.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault();
    const a = document.activeElement.getBoundingClientRect(); let best, bs = 1e9;
    for (const q of b.querySelectorAll('.card[tabindex="0"],button.slot')) { if (q === document.activeElement || q.style.display === 'none') continue; const r = q.getBoundingClientRect(), dx = r.left - a.left, dy = r.top - a.top, f = dx * d[0] + dy * d[1], s = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (f > 4 && f + s * 2 < bs) { bs = f + s * 2; best = q; } }
    if (best) best.focus({ preventScroll: true });
  });
  const ro = new ResizeObserver(() => T.draw()); ro.observe(b); T.destroy = () => ro.disconnect();
  return T;
}
const RELOAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

Object.assign(GAMES, {
  conecta: {
    name: 'Conecta', color: '#94a4ff', desc: 'Une cada pareja de color sin cruzar los trazos.', kind: 'espacio',
    subs: ['5 por 5, 5 colores', '6 por 6, 6 colores', '7 por 7, 7 colores', '9 por 9, 9 colores', , '10 por 10, 9 colores', '11 por 11, 10 colores', '12 por 12, 10 colores'],
    how: ['Arrastra desde un punto hasta su pareja, o toca el punto y luego las casillas por donde pasa. Cada pareja comparte color y letra.', 'Los trazos no se cruzan y entre todos tienen que cubrir la grilla completa.', 'Si pasas por encima de otro trazo, lo cortas. Teclado: Enter toma un color, flechas lo extienden, Enter lo suelta.'],
    make: (r, d) => { const p = E.links(r, d); p.col = E.shuffle(r, E.range(d > 4 ? DOTS.length : 9)); return p; }, init: p => ({ p: p.sol.map(() => []) }),
    mount(ctx) {
      const { p } = ctx, n = p.n, N = n * n, dot = Array(N).fill(-1); let k = -1, was = '', pend = false, from = -1;
      p.sol.forEach((q, i) => { dot[q[0]] = dot[q[q.length - 1]] = i; });
      const V = () => ctx.v.p, done = i => { const q = V()[i]; return q.length > 1 && dot[q[q.length - 1]] === i; }, owner = c => V().findIndex(q => q.includes(c));
      function take(c) { was = JSON.stringify(ctx.v); k = dot[c] >= 0 ? dot[c] : owner(c); if (k < 0) return false; const q = V()[k]; if (dot[c] >= 0) { if (q[0] === c && q.length === 1) return true; V()[k] = [c]; } else q.length = q.indexOf(c) + 1; snd(k + 1, .06); draw(); return true; }
      function step(c) {
        const q = V()[k], l = q[q.length - 1], at = q.indexOf(c); if (at >= 0) { if (at < q.length - 1) { q.length = at + 1; draw(); } return true; }
        if (done(k) || !E.around(l, n, n).includes(c) || dot[c] >= 0 && dot[c] !== k) return false;
        const o = owner(c); if (o >= 0) V()[o].length = V()[o].indexOf(c);
        q.push(c); if (done(k)) snd(k + 5, .13); else snd(q.length % 10, .04); draw(); return true;
      }
      function reach(c) { for (let i = 0; i < 2 * n; i++) { const q = V()[k], l = q[q.length - 1]; if (l === c) return; if (q.includes(c)) { step(c); return; } const [x, y] = xy(l, n), [u, v] = xy(c, n), h = l + Math.sign(u - x), t = l + Math.sign(v - y) * n, a = Math.abs(u - x) >= Math.abs(v - y) ? [h, t] : [t, h]; if (!a.some(j => j !== l && !V()[k].includes(j) && step(j))) return; } }
      function keep() { const now = JSON.stringify(ctx.v); if (was !== now) { ctx.push(was); was = now; ctx.save(); check(); } }
      function commit() { k = -1; pend = false; draw(); keep(); }
      const g = grid(ctx, n, n, 'con', { tap: c => { if (k >= 0) commit(); else take(c); }, arrow: (i, j) => { if (k < 0) return true; if (!step(j)) { replay(g.cells[i], 'shake'); return false; } if (done(k)) setTimeout(commit, 0); return true; },
        start: c => { from = c; const q = k >= 0 ? V()[k] : null; if (pend && q && q[q.length - 1] !== c && (dot[c] < 0 || dot[c] === k)) return reach(c); const same = pend && q && q[q.length - 1] === c; if (k >= 0) commit(); if (same) { from = -1; return; } if (!take(c)) k = -1; },
        move: c => { if (c >= 0 && k >= 0) reach(c); }, end: c => { if (k < 0) return; if (done(k) || c !== from) return commit(); if (!pend) { pend = true; ctx.say('Color tomado. Toca hacia dónde llevarlo, o arrastra.'); } keep(); draw(); } });
      p.sol.forEach((q, i) => [q[0], q[q.length - 1]].forEach(c => { const s = $h('span', '', 'ABCDEFGHIJKL'[i]); s.style.setProperty('--q', DOTS[p.col[i]]); g.cells[c].append(s); }));
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `0 0 ${n} ${n}`); svg.innerHTML = p.sol.map((_, i) => `<polyline stroke="${DOTS[p.col[i]]}"/>`).join(''); ctx.board.append(svg);
      function draw() {
        let cover = 0; V().forEach((q, i) => svg.children[i].setAttribute('points', q.length > 1 ? q.map(c => { const [x, y] = xy(c, n); return `${x + .5},${y + .5}`; }).join(' ') : ''));
        g.cells.forEach((e, c) => { const o = owner(c), on = o >= 0 && V()[o].length > 1; cover += on; e.classList.toggle('on', on); e.classList.toggle('act', k >= 0 && dot[c] === k); e.classList.toggle('ok', dot[c] >= 0 && done(dot[c])); if (o >= 0) e.style.setProperty('--q', DOTS[p.col[o]]); e.setAttribute('aria-label', `${where(c, n)}${dot[c] >= 0 ? ', punto ' + 'ABCDEFGHIJKL'[dot[c]] : ''}: ${on ? 'trazo ' + 'ABCDEFGHIJKL'[o] : 'libre'}`); });
        ctx.say(`${V().filter((_, i) => done(i)).length} de ${p.sol.length} parejas, ${N - cover} casillas libres`, true);
      }
      function check() { const all = p.sol.every((_, i) => done(i)); if (all && V().reduce((s, q) => s + q.length, 0) === N) ctx.win(g.cells[p.sol[0][0]]); else if (all) ctx.say('Todas unidas, pero quedan casillas sin cubrir.'); }
      const clear = () => { k = -1; pend = false; };
      draw();
      return { draw() { clear(); draw(); }, key(e) { if (e.key === 'Escape' && k >= 0) { commit(); return true; } return false; }, hint() {
        clear(); const same = i => { const q = V()[i].join(), s = p.sol[i]; return q === s.join() || q === s.slice().reverse().join(); }, i = p.sol.findIndex((_, i) => !same(i)); if (i < 0) return; ctx.push(); k = -1;
        const s = p.sol[i]; V().forEach((q, j) => { if (j !== i) { const c = q.findIndex(z => s.includes(z)); if (c >= 0) q.length = c; } }); V()[i] = s.slice(); snd(8); draw(); g.flash(s[0]); g.flash(s[s.length - 1]); ctx.say(`El trazo ${'ABCDEFGHIJKL'[i]} va así.`); check();
      } };
    }
  },

  solitario: {
    name: 'Solitario', color: '#5ccb78', desc: 'El clásico: ordena los cuatro palos del as al rey.', kind: 'logica',
    subs: ['Roba 1, repartos amables', 'Roba 1, vueltas libres', 'Roba 3, vueltas libres', 'Roba 3, cuatro vueltas extra'],
    how: ['En las columnas, baja de a uno alternando rojo y negro. En un espacio vacío solo entra un rey.', 'Arriba, cada palo sube del as al rey. Gana quien completa los cuatro.', 'Toca una carta y se va sola al mejor lugar, o arrástrala adonde quieras. Cada reparto tiene al menos una solución.'],
    make: (r, d) => E.solitaire(r, d), init: p => ({ ...JSON.parse(JSON.stringify(p.v)), q: p.sol, k: 0 }),
    mount(ctx) {
      const { p } = ctx, V = () => ctx.v; let auto = 0, dead = false, geo = {};
      const find = c => { const v = V(); for (let a = 0; a < 7; a++) { const i = v.t[a].indexOf(c); if (i >= 0) return [a, i]; } if (v.w[v.w.length - 1] === c) return [7, 0]; const s = E.suit(c); if (v.f[s] === E.val(c)) return [8 + s, 0]; return v.s.includes(c) ? [-1, 0] : [-2, 0]; };
      const T = table(ctx, {
        place(W, H, put, slot, size) {
          const v = V(), cw = Math.min(W / 7.42, H / 5.2, 96), gap = Math.min(cw * .16, (W - 7 * cw) / 6), x0 = (W - 7 * cw - 6 * gap) / 2, X = j => x0 + j * (cw + gap), ch = cw * 1.4, y1 = ch + cw * .3; size(cw); geo = { X, cw, gap, y1 };
          for (let s = 0; s < 4; s++) { slot('f' + s, X(s), 2, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SUIT[s]}"/></svg>`); for (let r = Math.max(0, v.f[s] - 2); r < v.f[s]; r++) put(r * 4 + s, X(s), 2, r, { free: r === v.f[s] - 1 }); }
          for (let j = 0; j < 7; j++) slot('t' + j, X(j), y1, '');
          slot('s', X(6), 2, v.r ? RELOAD : STOP, draw1, v.w.length && v.r ? 'Dar vuelta el pozo' : 'Mazo vacío');
          v.s.forEach((c, i) => put(c, X(6), 2, i, { up: false, hide: i < v.s.length - 2, free: i === v.s.length - 1, label: `Mazo, ${v.s.length} cartas` })); if (v.s.length) T.els[v.s[v.s.length - 1]].removeAttribute('aria-hidden');
          const fan = Math.min(3, v.w.length); v.w.forEach((c, i) => { const k = Math.max(0, i - (v.w.length - fan)); put(c, X(5) - (fan - 1 - k) * cw * .3, 2, i, { hide: i < v.w.length - 4, free: i === v.w.length - 1 }); });
          v.t.forEach((q, j) => { const u = v.u[j], nu = q.length - 1 - u, room = H - y1 - ch - 4; let a = cw * .24, b = cw * .52; const need = u * a + Math.max(0, nu) * b; if (need > room) { const f = room / need; a *= f; b *= f; } let y = y1; q.forEach((c, i) => { put(c, X(j), y, i, { up: i >= u, free: i >= u }); y += i >= u ? b : a; }); });
        },
        group: c => { const [a, i] = find(c); return a >= 0 ? E.soliCards(V(), a, i) : []; },
        tap(c) {
          const [a, i] = find(c), v = V(); if (a === -1) return draw1(); if (a < 0) return; const cs = E.soliCards(v, a, i); if (!cs.length || a > 7) return T.no(c);
          const to = [8 + E.suit(c), ...E.range(7).filter(j => v.t[j].length), ...E.range(7).filter(j => !v.t[j].length && !(a < 7 && !i))].find(b => E.soliOk(v, [a, i, b])); if (to == null) { snd(-3, .05); return T.no(c); } go([a, i, to]);
        },
        drop(c, x, y) { const [a, i] = find(c), { X, cw, gap, y1 } = geo, j = Math.max(0, Math.min(6, Math.round((x - cw / 2 - X(0)) / (cw + gap)))); const b = y < y1 - cw * .1 ? 8 + E.suit(c) : j; if (!E.soliOk(V(), [a, i, b])) return false; go([a, i, b]); return true; }
      });
      function draw1() { if (!E.soliOk(V(), [-1])) return ctx.say('No quedan más vueltas.'); go([-1]); }
      function go(m, quiet) {
        const v = V(); if (!quiet) ctx.push(); v.k = v.k >= 0 && JSON.stringify(v.q[v.k]) === JSON.stringify(m) ? v.k + 1 : -1; if (v.k < 0) v.q = [];
        E.soliDo(v, m, p.n); snd(m[0] < 0 ? 1 : m[2] > 7 ? 3 + v.f[m[2] - 8] % 10 : 4, m[2] > 7 ? .1 : .05); T.draw(); status(); ctx.save();
        const sum = v.f.reduce((a, b) => a + b, 0); if (sum === 52) return ctx.win(ctx.board);
        if (!v.s.length && !v.w.length && v.u.every(u => u === 0)) { clearTimeout(auto); auto = setTimeout(() => { if (dead) return; for (let a = 0; a < 7; a++) { const q = v.t[a], c = q[q.length - 1]; if (c != null && v.f[E.suit(c)] === E.val(c) - 1) return go([a, q.length - 1, 8 + E.suit(c)], true); } }, 85); }
      }
      function status() { const v = V(); ctx.say(`${v.f.reduce((a, b) => a + b, 0)} de 52 arriba${v.r >= 0 ? `, ${v.r} ${v.r === 1 ? 'vuelta' : 'vueltas'}` : ''}`, true); }
      T.draw(); status();
      return { draw() { clearTimeout(auto); T.draw(); status(); }, destroy() { dead = true; clearTimeout(auto); T.destroy(); }, hint() {
        const v = V(); if (v.k < 0 || !v.q[v.k]) { const r = Math.random, t = performance.now(); let q = null; while (!q && performance.now() - t < 500) for (let i = 0; i < 20 && !q; i++) q = E.soliPlay(v, p.n, r); if (!q) return ctx.say('Desde aquí no encontré salida. Prueba deshacer algunas jugadas.'); v.q = q; v.k = 0; }
        const m = v.q[v.k], cs = m[0] < 0 ? [] : E.soliCards(v, m[0], m[1]); ctx.say(m[0] < 0 ? 'Roba del mazo.' : `${cname(cs[0])}: ${m[2] > 7 ? 'súbela a su palo' : 'conviene moverla aquí'}.`); go(m); if (cs.length) T.tip(cs[0]);
      } };
    }
  },

  piramide: {
    name: 'Pirámide', color: '#e6d3ae', desc: 'Saca parejas que sumen 13 hasta desarmarla.', kind: 'numeros',
    subs: ['Vueltas libres al mazo', 'Tres vueltas extra', 'Dos vueltas extra', 'Una vuelta extra'],
    how: ['Toca dos cartas libres que sumen 13. As vale 1, J vale 11 y Q vale 12.', 'El rey vale 13 y sale solo.', 'Sirven las cartas sin otra encima, la del mazo y la del pozo. Cada reparto tiene al menos una solución.'],
    make: (r, d) => E.pyramid(r, d), init: p => ({ ...JSON.parse(JSON.stringify(p.v)), q: p.sol, k: 0 }),
    mount(ctx) {
      const V = () => ctx.v; let sel = -1;
      const at = c => { const v = V(), i = v.y.indexOf(c); return i >= 0 ? i : v.s[v.s.length - 1] === c ? v.y.length : v.w[v.w.length - 1] === c ? v.y.length + 1 : -1; };
      const T = table(ctx, {
        place(W, H, put, slot, size) {
          const v = V(), rows = v.y.length === 45 ? 9 : v.y.length === 36 ? 8 : 7, cw = Math.min(W / (rows * 1.07 + .05), H / (6.9 + (rows - 7) * .5), 100), g = cw * .07, ch = cw * 1.4, st = Math.min(ch * .52, (H - 2 * ch - cw * .5) / (rows - 1)), y2 = (rows - 1) * st + ch + cw * .4, m = W / 2; size(cw);
          v.y.forEach((c, i) => { if (c < 0) return; const [x, y] = E.PC[i], open = E.pyraOpen(v, i); put(c, m - (y + 1) * (cw + g) / 2 + g / 2 + x * (cw + g), 2 + y * st, y * 8 + x, { free: open, shut: !open }); });
          slot('s', m - cw * 1.75, y2, ''); slot('w', m + cw * .75, y2, ''); slot('n', m - cw / 2, y2, v.s.length ? NEXT : v.r ? RELOAD : STOP, pass, v.s.length ? 'Pasar carta del mazo al pozo' : 'Dar vuelta el pozo');
          v.s.forEach((c, i) => put(c, m - cw * 1.75, y2, i, { hide: i < v.s.length - 2, free: i === v.s.length - 1 })); v.w.forEach((c, i) => put(c, m + cw * .75, y2, i, { hide: i < v.w.length - 2, free: i === v.w.length - 1 }));
        },
        tap(c) { const i = at(c), v = V(); if (i < 0 || i < v.y.length && !E.pyraOpen(v, i)) return T.no(c); if (E.val(c) === 13) return go([i]); if (sel === c) { sel = -1; return mark(); } if (sel >= 0) { const m = [at(sel), i].sort((a, b) => a - b); if (E.pyraOk(v, m)) return go(m); } sel = c; snd(E.val(c) % 10, .06); mark(); }
      });
      const mark = () => T.els.forEach((e, c) => { e.classList.toggle('sel', c === sel); if (e.tabIndex === 0) e.setAttribute('aria-pressed', c === sel); else e.removeAttribute('aria-pressed'); });
      function pass() { if (!E.pyraOk(V(), [-1])) return ctx.say('No quedan más vueltas.'); go([-1]); }
      function go(m) {
        const v = V(); ctx.push(); sel = -1; v.k = v.k >= 0 && JSON.stringify(v.q[v.k]) === JSON.stringify(m) ? v.k + 1 : -1; if (v.k < 0) v.q = [];
        E.pyraDo(v, m); if (m[0] < 0) snd(1, .05); else { snd(5, .1); setTimeout(() => snd(8, .1), 80); } T.draw(); mark(); status(); ctx.save();
        if (v.y[0] < 0) return ctx.win(ctx.board); if (!E.pyraMoves(v).length && !E.pyraOk(v, [-1])) ctx.say('No quedan parejas. Deshaz algunas jugadas o prueba otro reparto.');
      }
      function status() { const v = V(); ctx.say(`${v.y.filter(c => c >= 0).length} cartas, ${v.r < 0 ? 'vueltas libres' : `${v.r} ${v.r === 1 ? 'vuelta' : 'vueltas'}`}`, true); }
      T.draw(); mark(); status();
      return { draw() { sel = -1; T.draw(); mark(); status(); }, destroy: T.destroy, hint() {
        const v = V(); if (v.k < 0 || !v.q[v.k]) { const t = performance.now(); let q = null; while (!q && performance.now() - t < 500) for (let i = 0; i < 50 && !q; i++) q = E.pyraPlay(v, Math.random); if (!q) return ctx.say('Desde aquí no encontré salida. Prueba deshacer algunas jugadas.'); v.q = q; v.k = 0; }
        const m = v.q[v.k], c = m[0] < 0 ? [] : m.map(i => E.pyraCard(v, i)); ctx.say(m[0] < 0 ? 'Conviene pasar esta carta.' : c.map(cname).join(' con ') + '.'); go(m);
      } };
    }
  },

  mahjong: {
    name: 'Mahjong', color: '#e9a6f5', desc: 'Junta fichas iguales que estén libres hasta vaciar la mesa.', kind: 'espacio',
    subs: ['36 fichas, 3 pisos', '56 fichas, 3 pisos', '100 fichas, 4 pisos', '120 fichas, 4 pisos', , '156 fichas, 5 pisos', '174 fichas, 5 pisos', '210 fichas, 5 pisos'],
    how: ['Toca dos fichas iguales y salen juntas.', 'Una ficha está libre si no tiene otra encima y puede salir por la izquierda o por la derecha. Las bloqueadas se ven más apagadas.', 'Cada reparto tiene solución, pero elegir mal un par puede cerrarla. Si te trabas, deshaz o usa Mezclar, que cuenta como ayuda.'],
    make: (r, d) => E.mahjong(r, d), init: p => ({ on: p.t.map(() => 1), t: p.t.slice(), q: p.sol, k: 0 }),
    mount(ctx) {
      const { p } = ctx, net = E.mahjongNet(p.at), n = p.at.length, b = ctx.board, V = () => ctx.v; let sel = -1, dead = false;
      b.className = 'board fresh cards mah'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Mesa de mahjong');
      const els = p.at.map(([x, y, z], i) => { const e = $h('button', 'tl'); e.type = 'button'; e.style.zIndex = z * 1000 + y * 20 - x + 100; e.style.setProperty('--k', i % 40); e.onclick = () => { if (!ctx.locked()) tap(i); }; b.append(e); return e; });
      function layout() { const W = b.clientWidth, H = b.clientHeight; if (!W) return; const dz = .11, tw = Math.min(W / (p.W + dz * p.Z + .1), H / ((p.H + dz * p.Z + .1) * 1.28), 74), th = tw * 1.28, ox = (W - tw * p.W) / 2, oy = (H - th * p.H) / 2; b.style.setProperty('--tw', tw + 'px'); p.at.forEach(([x, y, z], i) => { els[i].style.left = ox + x * tw / 2 - (z - (p.Z - 1) / 2) * tw * dz + 'px'; els[i].style.top = oy + y * th / 2 - (z - (p.Z - 1) / 2) * tw * dz + 'px'; }); }
      const ro = new ResizeObserver(layout); ro.observe(b); layout(); setTimeout(() => b.classList.remove('fresh'), 1300);
      function draw() { const v = V(); els.forEach((e, i) => { const on = !!v.on[i], f = on && E.mahjongFree(net, v.on, i); e.classList.toggle('off', !on); e.disabled = !on; e.classList.toggle('shut', on && !f); e.classList.toggle('sel', i === sel); e.tabIndex = f ? 0 : -1; if (e.f !== v.t[i]) { e.f = v.t[i]; e.innerHTML = mjFace(v.t[i]); } e.setAttribute('aria-label', `${mjName(v.t[i])}${f ? '' : ', bloqueada'}`); if (f) e.setAttribute('aria-pressed', i === sel); else e.removeAttribute('aria-pressed'); }); const left = v.on.filter(Boolean).length, ps = E.mahjongPairs(net, v.on, v.t).length; ctx.say(`${left} fichas, ${ps} ${ps === 1 ? 'par disponible' : 'pares disponibles'}`, true); }
      function tap(i) { const v = V(); if (!E.mahjongFree(net, v.on, i)) { snd(-3, .05); return replay(els[i], 'shake'); } if (sel === i) { sel = -1; return draw(); } if (sel >= 0 && v.t[sel] === v.t[i]) return go([sel, i]); sel = i; snd(3, .06); draw(); }
      function go(m) {
        const v = V(); ctx.push(); const nx = v.k >= 0 && v.q[v.k]; v.k = nx && nx.includes(m[0]) && nx.includes(m[1]) ? v.k + 1 : -1; if (v.k < 0) v.q = [];
        const near = document.activeElement; m.forEach(i => v.on[i] = 0); sel = -1; snd(5, .1); setTimeout(() => snd(8, .1), 80); draw(); ctx.save();
        if (!v.on.some(Boolean)) return setTimeout(() => ctx.win(b), 260);
        if (els.includes(near) && near.disabled) { const o = els.filter(e => e.tabIndex === 0 && !e.disabled); o.sort((x, y) => Math.hypot(x.offsetLeft - near.offsetLeft, x.offsetTop - near.offsetTop) - Math.hypot(y.offsetLeft - near.offsetLeft, y.offsetTop - near.offsetTop)); if (o[0]) o[0].focus({ preventScroll: true }); }
        if (!E.mahjongPairs(net, v.on, v.t).length) ctx.say('No quedan pares. Deshaz algunas jugadas o usa Mezclar.');
      }
      function mix() { const v = V(), cnt = {}; v.on.forEach((o, i) => { if (o) cnt[v.t[i]] = (cnt[v.t[i]] || 0) + 1; }); const f = E.shuffle(Math.random, Object.entries(cnt).flatMap(([k, c]) => Array(c / 2).fill(+k))), q = E.mahjongDeal(net, v.on, f, Math.random); if (!q) return ctx.say('Quedan muy pocas fichas libres para mezclar. Deshaz una jugada.'); ctx.push(); ctx.help(); q.t.forEach((c, i) => { if (c != null) v.t[i] = c; }); v.q = q.seq; v.k = 0; sel = -1; snd(2, .1); draw(); els.forEach((e, i) => v.on[i] && replay(e, 'tap')); ctx.save(); ctx.say('Mezcladas. Este nuevo reparto tiene solución.'); }
      ctx.tool('skip', 'Mezclar', mix);
      b.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], a = document.activeElement; if (!d || !els.includes(a)) return; e.preventDefault(); let best, bs = 1e9; for (const q of els) { if (q === a || q.disabled || q.tabIndex) continue; const x = q.offsetLeft - a.offsetLeft, y = q.offsetTop - a.offsetTop, f = x * d[0] + y * d[1], s = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (f > 4 && f + s * 2 < bs) { bs = f + s * 2; best = q; } } if (best) best.focus({ preventScroll: true }); });
      draw();
      return { draw() { sel = -1; draw(); }, destroy() { dead = true; ro.disconnect(); }, hint() {
        const v = V(); if (!v.on.some(Boolean)) return; if (v.k < 0 || !v.q[v.k]) { const t = performance.now(); let q = null; while (!q && performance.now() - t < 450) q = E.mahjongPlay(net, v.on, v.t, Math.random); if (!q) return ctx.say('Desde aquí no encontré salida. Deshaz algunas jugadas o usa Mezclar.'); v.q = q; v.k = 0; }
        const m = v.q[v.k]; ctx.say(`${mjName(v.t[m[0]])}: este par conviene.`); m.forEach(i => replay(els[i], 'tip')); const s = JSON.stringify(v.on); setTimeout(() => { if (!dead && !ctx.locked() && JSON.stringify(V().on) === s) go(m); }, calm() ? 60 : 650);
      } };
    }
  }
});

/* Fichas de mahjong: 0-8 círculos, 9-17 bambú, 18-26 caracteres, 27-30 vientos, 31-33 dragones, 34-35 flores */
const mjName = f => f < 9 ? `${f + 1} de círculos` : f < 18 ? `${f - 8} de bambú` : f < 27 ? `${f - 17} de caracteres` : ['Viento este', 'Viento sur', 'Viento oeste', 'Viento norte', 'Dragón rojo', 'Dragón verde', 'Dragón blanco', 'Flor', 'Hoja'][f - 27];
const mjFace = f => {
  const R = '#c81e43', G = '#1d7a4c', B = '#1f5fae', K = '#0c2326', t = (s, c, z = 40, y = 50) => `<text x="30" y="${y}" font-size="${z}" font-weight="700" text-anchor="middle" fill="${c}">${s}</text>`, num = (n, c) => `<text x="5" y="17" font-size="17" font-weight="800" fill="${c}">${n}</text>`;
  const P = { 1: [[30, 42]], 2: [[30, 28], [30, 56]], 3: [[17, 28], [30, 43], [43, 58]], 4: [[19, 30], [41, 30], [19, 56], [41, 56]], 5: [[17, 30], [43, 30], [30, 44], [17, 58], [43, 58]], 6: [[19, 26], [41, 26], [19, 43], [41, 43], [19, 60], [41, 60]], 7: [[14, 25], [30, 25], [46, 25], [19, 44], [41, 44], [19, 61], [41, 61]], 8: [[14, 26], [30, 26], [46, 26], [19, 43], [41, 43], [14, 60], [30, 60], [46, 60]], 9: [[14, 26], [30, 26], [46, 26], [14, 43], [30, 43], [46, 43], [14, 60], [30, 60], [46, 60]] };
  let g; if (f < 9) { const n = f + 1, r = n === 1 ? 17 : n < 4 ? 11 : n < 6 ? 9.5 : 7; g = num(n, B) + P[n].map(([x, y], i) => `<circle cx="${x}" cy="${y + 2}" r="${r}" fill="${i % 3 === 1 ? R : B}"/><circle cx="${x}" cy="${y + 2}" r="${r * .38}" fill="#fff"/>`).join(''); }
  else if (f < 18) { const n = f - 8, h = n === 1 ? 38 : n < 4 ? 20 : n < 6 ? 18 : 13; g = num(n, G) + P[n].map(([x, y], i) => `<rect x="${x - 4}" y="${y + 2 - h / 2}" width="8" height="${h}" rx="1.5" fill="${i % 4 === 2 ? R : G}"/>`).join(''); }
  else if (f < 27) { const n = f - 17; g = num(n, K) + t('一二三四五六七八九'[f - 18], K, 25, 42) + t('萬', R, 25, 68); }
  else if (f < 31) g = num('ESON'[f - 27], K) + t('東南西北'[f - 27], K, 38, 58);
  else if (f < 34) g = f === 33 ? `<rect x="13" y="20" width="34" height="44" rx="2" fill="none" stroke="${B}" stroke-width="5"/>` : t(f === 31 ? '中' : '發', f === 31 ? R : G, 42, 57);
  else g = f === 34 ? [0, 72, 144, 216, 288].map(a => `<ellipse cx="30" cy="28" rx="8" ry="12" fill="${R}" transform="rotate(${a} 30 42)"/>`).join('') + '<circle cx="30" cy="42" r="6.500" fill="#ffd55e"/>' : `<path d="M30 14C52 28 50 54 30 66 10 54 8 28 30 14z" fill="${G}"/><path d="M30 24v46" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 60 77" aria-hidden="true">${g}</svg>`;
};

/* Frascos: ordenar colores. El estado cambia al instante; la animación lo acompaña */
const INKS = [['#ff6a5e', 'rojo'], ['#4aa8ff', 'azul'], ['#ffd23f', 'amarillo'], ['#35bd82', 'verde'], ['#ff8ac8', 'rosado'], ['#a98bff', 'morado'], ['#ff9d3d', 'naranjo'], ['#24c7d3', 'turquesa'], ['#b5dc3c', 'lima'], ['#f3eee2', 'blanco'], ['#93a1a8', 'gris'], ['#7f93f5', 'añil']];
Object.assign(GAMES, { frascos: {
  name: 'Frascos', color: '#62d2e0', desc: 'Ordena los líquidos hasta que cada frasco tenga un solo color.',
  subs: ['4 colores', '6 colores', '8 colores', '10 colores', , '12 colores', '11 colores, frascos de 5 capas', '12 colores, frascos de 6 capas'],
  how: ['Toca un frasco para tomarlo y otro para verter en él.', 'Solo puedes verter sobre el mismo color o en un frasco vacío, y mientras quepa.', 'Cada color lleva una letra, por si dos tonos se parecen. Si te trabas, deshaz o pide un frasco extra, que cuenta como ayuda.'],
  make: (r, d) => { const p = E.flasks(r, d), n = p.t.filter(t => t.length).length; p.ink = E.shuffle(r, E.range(n < 10 ? 9 : 12)); return p; }, init: p => ({ t: p.t.map(t => t.slice()), q: p.sol, k: 0, x: 0 }),
  mount(ctx) {
    const { p } = ctx, cap = p.cap, V = () => ctx.v, b = ctx.board; let sel = -1, els = [], cols = 1, busy = new Set(), dead = false;
    b.className = 'board fresh cards fra'; b.style.setProperty('--cap', cap); b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Frascos');
    const name = c => INKS[p.ink[c]][1], full = t => t.length === cap && E.flaskRun(t) === cap;
    const layers = t => { const o = []; t.forEach(c => { const l = o[o.length - 1]; if (l && l.c === c) l.n++; else o.push({ c, n: 1 }); }); return o; };
    const fluid = (c, n) => { const e = $h('i', '', 'ABCDEFGHIJKL'[p.ink[c]]); e.style.setProperty('--q', INKS[p.ink[c]][0]); e.style.height = n / cap * 100 + '%'; return e; };
    function build() {
      b.replaceChildren(); els = V().t.map((_, i) => { const e = $h('button', 'fk'); e.type = 'button'; e.tabIndex = 0; e.style.setProperty('--k', i); e.append($h('span', 'gls'), $h('span', 'cap')); e.onclick = () => { if (!ctx.locked()) tap(i); }; b.append(e); return e; });
      layout(); els.forEach((_, i) => paint(i)); marks();
    }
    function layout() { const W = b.clientWidth, H = b.clientHeight, n = els.length; if (!W) return; let best = 0; for (let c = 2; c <= n; c++) { const r = Math.ceil(n / c), w = Math.min(W / (c * 1.42), H / (r * (cap * .78 + .92) + .5), 70); if (w > best + .5) { best = w; cols = Math.ceil(n / r); } } b.style.setProperty('--fw', best + 'px'); b.style.setProperty('--fc', cols); }
    function paint(i) { els[i].firstChild.replaceChildren(...layers(V().t[i]).map(l => fluid(l.c, l.n))); }
    function marks() {
      const v = V(); els.forEach((e, i) => { const t = v.t[i]; e.classList.toggle('sel', i === sel); e.classList.toggle('full', full(t)); e.classList.toggle('ok', sel >= 0 && E.flaskOk(v.t, sel, i, cap)); e.setAttribute('aria-label', `Frasco ${i + 1}: ${t.length ? layers(t).map(l => `${l.n} ${name(l.c)}`).join(', ') + ', del fondo hacia arriba' : 'vacío'}${full(t) ? ', listo' : ''}${i === sel ? ', tomado' : ''}`); });
      const n = v.t.filter(full).length, all = p.sol.length && new Set(v.t.flat()).size; ctx.say(`${n} de ${all} colores listos`, true);
    }
    function tap(i) {
      const v = V(); if (busy.has(i)) return;
      if (sel < 0) { if (!v.t[i].length || full(v.t[i])) return replay(els[i], 'shake'); sel = i; snd(3, .06); return marks(); }
      if (sel === i) { sel = -1; snd(1, .04); return marks(); }
      if (E.flaskOk(v.t, sel, i, cap)) return go([sel, i]);
      if (v.t[i].length && !full(v.t[i])) { sel = i; snd(3, .06); return marks(); } snd(-3, .05); replay(els[i], 'shake');
    }
    function go([a, z]) {
      const v = V(), c = v.t[a][v.t[a].length - 1], had = v.t[z].length && E.flaskRun(v.t[z]); ctx.push(); sel = -1;
      const nx = v.k >= 0 && v.q[v.k]; v.k = nx && nx[0] === a && nx[1] === z ? v.k + 1 : -1; if (v.k < 0) v.q = [];
      const n = E.flaskPour(v.t, a, z, cap), A = els[a], Z = els[z], win = E.flaskDone(v.t, cap); marks(); ctx.save();
      const land = () => { if (dead) return; busy.delete(a); busy.delete(z); if (els[a] === A) { paint(a); paint(z); } if (full(v.t[z])) { snd(9, .12); replay(Z, 'pop'); } if (win && V() === v) ctx.win(Z); else if (!E.flaskMoves(v.t, cap).length) ctx.say('No quedan jugadas. Deshaz algunas o pide un frasco extra.'); };
      if (calm()) return land();
      busy.add(a); busy.add(z);
      const ra = A.getBoundingClientRect(), rz = Z.getBoundingClientRect(), side = ra.left < rz.left || ra.left === rz.left && ra.left < innerWidth / 2 ? 1 : -1, w = ra.width, dx = rz.left - ra.left - side * w * .95, dy = rz.top - ra.top - w * .95;
      A.style.zIndex = 9; const to = `translate(${dx}px,${dy}px) rotate(${side * 62}deg)`, m = A.animate([{ transform: 'none' }, { transform: to, offset: .32 }, { transform: to, offset: .7 }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.45,0,.2,1)' });
      setTimeout(() => {
        if (dead || els[a] !== A) return; for (let i = 0; i < n; i++) setTimeout(() => snd(2 + v.t[z].length - n + i, .07), i * 70);
        const src = A.firstChild.lastChild, left = src ? Math.round(parseFloat(src.style.height) / 100 * cap) - n : 0; if (src) src.style.height = left / cap * 100 + '%';
        let dst = Z.firstChild.lastChild; if (!had) { dst = fluid(c, 0); Z.firstChild.append(dst); void dst.offsetWidth; } dst.style.height = ((had || 0) + n) / cap * 100 + '%';
        const jet = $h('span', 'jet'); jet.style.background = INKS[p.ink[c]][0]; Z.append(jet); setTimeout(() => jet.remove(), 290);
      }, 245);
      m.finished.catch(() => {}).then(() => { A.style.zIndex = ''; land(); });
    }
    b.addEventListener('keydown', e => { const i = els.indexOf(document.activeElement), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]; if (i < 0 || !d) return; e.preventDefault(); els[i + d]?.focus({ preventScroll: true }); });
    const ro = new ResizeObserver(layout); build(); ro.observe(b); setTimeout(() => b.classList.remove('fresh'), 1200);
    ctx.tool('plus', 'Frasco', () => { const v = V(); if (v.x) return ctx.say('Solo hay un frasco extra por partida.'); if (busy.size) return; ctx.push(); ctx.help(); v.x = 1; v.t.push([]); sel = -1; build(); snd(6); ctx.save(); ctx.say('Agregué un frasco vacío.'); });
    return { draw() { sel = -1; busy.clear(); build(); }, destroy() { dead = true; ro.disconnect(); }, hint() {
      const v = V(); if (busy.size || E.flaskDone(v.t, cap)) return;
      if (v.k < 0 || !v.q[v.k]) { const q = E.flaskSolve(v.t, cap, 30000); if (!q) return ctx.say(q === null ? 'Desde aquí no hay salida. Deshaz algunas jugadas o pide un frasco extra.' : 'No encontré salida desde aquí. Prueba deshacer algunas jugadas.'); v.q = q; v.k = 0; }
      const m = v.q[v.k]; ctx.say(`Vierte el ${name(v.t[m[0]][v.t[m[0]].length - 1])} del frasco ${m[0] + 1} en el ${m[1] + 1}.`); go(m);
    }, key(e) { if (e.key === 'Escape' && sel >= 0) { sel = -1; marks(); return true; } return false; } };
  }
} });
