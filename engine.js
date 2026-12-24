// Generadores y reglas de cada juego. Sin DOM, para poder probarlos aparte.
const Engine = (() => {
  const rng = str => {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const ri = (r, n) => Math.floor(r() * n);
  const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const range = n => Array.from({ length: n }, (_, i) => i);
  const around = (i, w, h, diag) => {
    const x = i % w, y = (i / w) | 0, out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy || !diag && dx && dy) continue;
      const a = x + dx, b = y + dy;
      if (a >= 0 && b >= 0 && a < w && b < h) out.push(b * w + a);
    }
    return out;
  };

  // Dificultades: 0-3 Suave a Experta, 4 modo Sin fin (solo Bloques), 5-7 Maestra, Élite y Leyenda
  const T = d => d > 4 ? d - 1 : d;

  /* ---------- Sudoku ---------- */
  const boxOf = (i, n) => { const bh = n === 6 ? 2 : 3, x = i % n, y = (i / n) | 0; return ((y / bh) | 0) * (n / 3) + ((x / 3) | 0); };
  // Cuenta soluciones (hasta `max`). Con r, prueba en orden aleatorio y deja la solución en g.
  function sudokuSolve(g, n, max, r) {
    const R = new Int32Array(n), C = new Int32Array(n), B = new Int32Array(n), all = (1 << n) - 1, box = range(n * n).map(i => boxOf(i, n));
    g.forEach((v, i) => { if (v) { const b = 1 << (v - 1); R[(i / n) | 0] |= b; C[i % n] |= b; B[box[i]] |= b; } });
    let found = 0;
    const bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
    const go = () => {
      let best = -1, bm = 0, bc = 99;
      for (let i = 0; i < n * n; i++) if (!g[i]) {
        const m = all & ~(R[(i / n) | 0] | C[i % n] | B[box[i]]), c = bits(m);
        if (c < bc) { bc = c; best = i; bm = m; if (c < 2) break; }
      }
      if (best < 0) return ++found >= max;
      if (!bc) return false;
      let opts = range(n).filter(k => bm >> k & 1);
      if (r) shuffle(r, opts);
      const y = (best / n) | 0, x = best % n;
      for (const k of opts) {
        const b = 1 << k;
        g[best] = k + 1; R[y] |= b; C[x] |= b; B[box[best]] |= b;
        if (go()) return true;
        g[best] = 0; R[y] &= ~b; C[x] &= ~b; B[box[best]] &= ~b;
      }
      return false;
    };
    go();
    return found;
  }
  // Mide la técnica que exige: 1 únicos, 2 pares y candidatos bloqueados, 3 tríos, X-Wing y XY-Wing, 4 más allá
  const U9 = []; for (let i = 0; i < 9; i++) { U9.push(range(9).map(k => i * 9 + k), range(9).map(k => k * 9 + i), range(81).filter(c => boxOf(c, 9) === i)); }
  const P9 = range(81).map(c => [...new Set(U9.filter(u => u.includes(c)).flat())].filter(x => x !== c));
  const bitc = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  function sudokuGrade(q) {
    const cand = Array(81).fill(511), val = Array(81).fill(0); let left = 81, lvl = 1;
    const place = (c, b) => { val[c] = b; cand[c] = 0; left--; for (const p of P9[c]) cand[p] &= ~b; };
    q.forEach((v, c) => v && place(c, 1 << (v - 1)));
    const cut = (cells, m) => { let ch = false; for (const c of cells) if (cand[c] & m) { cand[c] &= ~m; ch = true; } return ch; };
    const singles = () => {
      for (let c = 0; c < 81; c++) if (cand[c] && !(cand[c] & (cand[c] - 1))) { place(c, cand[c]); return true; }
      for (const u of U9) for (let b = 1; b < 512; b <<= 1) { let n = 0, at; for (const c of u) if (cand[c] & b) { n++; at = c; } if (n === 1) { place(at, b); return true; } }
      return false;
    };
    const locked = () => { for (const u of U9) for (let b = 1; b < 512; b <<= 1) { const cs = u.filter(c => cand[c] & b); if (cs.length < 2 || cs.length > 3) continue; for (const w of U9) if (w !== u && cs.every(c => w.includes(c)) && cut(w.filter(c => !cs.includes(c)), b)) return true; } return false; };
    const sets = k => {
      for (const u of U9) {
        const cs = u.filter(c => cand[c]); if (cs.length <= k) continue;
        const pick = (arr, f, i = 0, acc = [], m = 0) => { if (acc.length === k) return f(acc, m); for (let j = i; j < arr.length; j++) { const z = m | arr[j][1]; if (bitc(z) <= k && pick(arr, f, j + 1, [...acc, arr[j][0]], z)) return true; } return false; };
        if (pick(cs.filter(c => bitc(cand[c]) <= k).map(c => [c, cand[c]]), (a, m) => cut(cs.filter(c => !a.includes(c)), m))) return true;
        const ds = []; for (let b = 1; b < 512; b <<= 1) { let m = 0; cs.forEach((c, i) => { if (cand[c] & b) m |= 1 << i; }); if (m && bitc(m) <= k) ds.push([b, m]); }
        if (pick(ds, (a, m) => { const keep = a.reduce((x, y) => x | y, 0); return cut(cs.filter((_, i) => m >> i & 1), 511 & ~keep); })) return true;
      }
      return false;
    };
    const wings = () => {
      for (let b = 1; b < 512; b <<= 1) for (const [A, B] of [[0, 1], [1, 0]]) { const L = range(9).map(i => { let m = 0; U9[i * 3 + A].forEach((c, k) => { if (cand[c] & b) m |= 1 << k; }); return m; }); for (let i = 0; i < 9; i++) if (bitc(L[i]) === 2) for (let j = i + 1; j < 9; j++) if (L[j] === L[i]) { const cs = range(9).filter(k => L[i] >> k & 1).flatMap(k => U9[k * 3 + B].filter((_, z) => z !== i && z !== j)); if (cut(cs, b)) return true; } }
      for (let c = 0; c < 81; c++) if (bitc(cand[c]) === 2) { const q2 = P9[c].filter(x => bitc(cand[x]) === 2 && bitc(cand[x] & cand[c]) === 1); for (const x of q2) for (const y of q2) if (x < y) { const z = cand[x] & cand[y] & ~cand[c]; if (z && (cand[x] | cand[y] | cand[c]) === (cand[c] | z) && (cand[x] & cand[c]) !== (cand[y] & cand[c]) && cut(P9[x].filter(k => k !== c && P9[y].includes(k)), z)) return true; } }
      return false;
    };
    while (left) { if (singles()) continue; if (locked() || sets(2)) { lvl = Math.max(lvl, 2); continue; } if (sets(3) || wings()) { lvl = 3; continue; } return 4; }
    return lvl;
  }
  function sudoku(r, d, lv = 0) {
    const bk = bank('sudoku', d, lv);
    if (bk) { const ds = shuffle(r, range(9)), f = c => +c ? ds[c - 1] + 1 : 0, m = turnGrid(r, [...bk[0]].map((c, i) => [f(c), f(bk[1][i])]), 9); return { n: 9, q: m.map(q => q[0]), s: m.map(q => q[1]) }; }
    if (d > 4) for (;;) {
      const s = Array(81).fill(0); sudokuSolve(s, 9, 1, r); const q = s.slice(), stop = d === 5 ? 27 : 0; let left = 81;
      for (const i of shuffle(r, range(81))) { if (left <= stop) break; const v = q[i]; q[i] = 0; if (sudokuSolve(q.slice(), 9, 2) > 1) q[i] = v; else left--; }
      if (sudokuGrade(q) === d - 3) return { n: 9, q, s };
    }
    const n = d ? 9 : 6, target = [18, 38, 31, 26][d], s = Array(n * n).fill(0);
    sudokuSolve(s, n, 1, r);
    const q = s.slice(); let left = n * n;
    for (const i of shuffle(r, range(n * n))) {
      if (left <= target) break;
      const v = q[i]; q[i] = 0;
      if (sudokuSolve(q.slice(), n, 2) > 1) q[i] = v; else left--;
    }
    return { n, q, s };
  }

  /* ---------- Reinas ---------- */
  function queensSolve(reg, n, max) {
    const out = [], cur = [];
    const go = (y, cols, regs) => {
      if (y === n) { out.push(cur.slice()); return out.length >= max; }
      for (let x = 0; x < n; x++) {
        const g = reg[y * n + x];
        if (cols >> x & 1 || regs >> g & 1 || y && Math.abs(cur[y - 1] - x) < 2) continue;
        cur[y] = x;
        if (go(y + 1, cols | 1 << x, regs | 1 << g)) return true;
      }
      return false;
    };
    go(0, 0, 0);
    return out;
  }
  // 1: basta con descartar; 2: hay que ver qué casillas ahogan a una fila, columna o color; 3: hay que combinar varios colores
  function queensGrade(reg, n) {
    const N = n * n, on = Array(N).fill(true), at = i => [i % n, (i / n) | 0];
    const hit = (a, b) => { const [x, y] = at(a), [u, v] = at(b); return a !== b && (x === u || y === v || reg[a] === reg[b] || Math.abs(x - u) < 2 && Math.abs(y - v) < 2); };
    const units = range(3 * n).map(k => range(N).filter(i => (k < n ? (i / n) | 0 : k < 2 * n ? i % n : reg[i]) === k % n)), done = Array(3 * n).fill(false); let lvl = 1, put = 0;
    for (;;) {
      let mv = false;
      units.forEach((u, k) => { if (done[k]) return; const c = u.filter(i => on[i]); if (c.length !== 1) return; const q = c[0]; put++; mv = true; units.forEach((w, j) => { if (w.includes(q)) done[j] = true; }); for (let i = 0; i < N; i++) if (hit(q, i)) on[i] = false; });
      if (put === n) return lvl; if (mv) continue;
      const live = units.filter((_, k) => !done[k]).map(u => u.filter(i => on[i]));
      for (let i = 0; i < N; i++) if (on[i] && live.some(u => !u.includes(i) && u.every(j => hit(i, j)))) { on[i] = false; mv = true; }
      if (!mv) return 3; lvl = 2;
    }
  }
  // Tableros difíciles precalculados (bank.js). Cada nivel sale además girado, reflejado o con otros palos
  const bank = (g, d, lv) => { const b = typeof BANK !== 'undefined' && BANK[g + d]; return b ? b[lv % b.length] : null; };
  const turnGrid = (r, a, n) => { const k = ri(r, 8); return a.map((_, i) => { let x = i % n, y = (i / n) | 0; if (k & 1) x = n - 1 - x; if (k & 2) y = n - 1 - y; if (k & 4) [x, y] = [y, x]; return a[y * n + x]; }); };
  const parseMoves = s => s.split(' ').map(m => m.split('.').map(Number));
  function queens(r, d, lv = 0) {
    const bk = bank('queens', d, lv);
    if (bk) { const n = bk[1].length, m = turnGrid(r, [...bk[0]].map((c, i) => [parseInt(c, 36), bk[1][(i / n) | 0] === i % n]), n); return { n, reg: m.map(q => q[0]), sol: range(n).map(y => range(n).find(x => m[y * n + x][1])) }; }
    if (d > 4) for (;;) { const p = queensMake(r, [10, 11, 12][d - 5]); if (queensGrade(p.reg, p.n) >= (d === 5 ? 2 : 3)) return p; }
    return queensMake(r, [6, 7, 8, 9][d]);
  }
  function queensMake(r, n) {
    for (;;) {
      const sol = [];
      const put = y => {
        if (y === n) return true;
        for (const x of shuffle(r, range(n))) if (!sol.slice(0, y).includes(x) && !(y && Math.abs(sol[y - 1] - x) < 2)) { sol[y] = x; if (put(y + 1)) return true; }
        return false;
      };
      if (!put(0)) continue;
      const reg = Array(n * n).fill(-1);
      sol.forEach((x, y) => reg[y * n + x] = y);
      const weight = range(n).map(() => .3 + r());
      let empty = n * n - n;
      while (empty) {
        const opts = [];
        reg.forEach((g, i) => { if (g < 0) for (const j of around(i, n, n)) if (reg[j] >= 0 && r() < weight[reg[j]]) opts.push([i, reg[j]]); });
        if (!opts.length) continue;
        const [i, g] = opts[ri(r, opts.length)]; reg[i] = g; empty--;
      }
      const joined = (g, skip) => {
        const cs = range(n * n).filter(i => reg[i] === g && i !== skip);
        const seen = new Set([cs[0]]), st = [cs[0]];
        while (st.length) for (const j of around(st.pop(), n, n)) if (reg[j] === g && j !== skip && !seen.has(j)) { seen.add(j); st.push(j); }
        return seen.size === cs.length;
      };
      for (let k = 0; k < 150; k++) {
        const s = queensSolve(reg, n, 2);
        if (s.length === 1) return { n, reg, sol };
        const alt = s.find(a => a.some((x, y) => x !== sol[y]));
        const moves = [];
        alt.forEach((x, y) => {
          if (x === sol[y]) return;
          const c = y * n + x, g = reg[c];
          if (!joined(g, c)) return;
          for (const j of around(c, n, n)) if (reg[j] !== g) moves.push([c, reg[j]]);
        });
        if (!moves.length) break;
        const [c, g] = moves[ri(r, moves.length)]; reg[c] = g;
      }
    }
  }

  /* ---------- Trazo: un camino que cubre toda la grilla ---------- */
  function trace(r, d) {
    const t = T(d), n = [5, 6, 7, 8, 9, 10, 12][t], N = n * n;
    let p = range(N).map(i => { const y = (i / n) | 0, x = i % n; return y * n + (y % 2 ? n - 1 - x : x); });
    for (let k = 0; k < N * 30; k++) {
      if (r() < .5) p.reverse();
      const end = p[N - 1], opts = around(end, n, n).filter(c => c !== p[N - 2]), at = p.indexOf(opts[ri(r, opts.length)]);
      p = p.slice(0, at + 1).concat(p.slice(at + 1).reverse());
    }
    const count = [6, 8, 9, 10, 10, 10, 11][t], idx = [0, N - 1];
    for (const i of shuffle(r, range(N - 2).map(i => i + 1))) { if (idx.length >= count) break; if (idx.every(j => Math.abs(i - j) > 1)) idx.push(i); }
    idx.sort((a, b) => a - b);
    const pos = []; p.forEach((c, i) => pos[c] = i);
    const cand = [];
    for (let i = 0; i < N; i++) for (const j of around(i, n, n)) if (j > i && Math.abs(pos[i] - pos[j]) > 1) cand.push(i + '-' + j);
    return { n, pts: idx.map(i => p[i]), walls: shuffle(r, cand).slice(0, [0, 3, 8, 12, 24, 36, 62][t]), sol: p };
  }

  /* ---------- Suma: juntar vecinos iguales hasta dejar uno ---------- */
  const sumMerge = (a, b) => { // valor resultante o 0
    if (a.k === 'n' && b.k === 'n') return a.v === b.v ? a.v * 2 : 0;
    if (a.k !== 'n' && b.k !== 'n') return 0;
    const [n, o] = a.k === 'n' ? [a, b] : [b, a];
    return o.k === '+' ? n.v + o.v : n.v * o.v;
  };
  function sums(r, d) {
    const [w, h, count, top, wild] = [[3, 3, 7, 16, 0], [4, 3, 12, 32, 0], [4, 4, 16, 64, 1], [5, 5, 23, 128, 3], [5, 5, 25, 128, 4], [6, 6, 33, 256, 5], [6, 6, 36, 512, 7]][T(d)];
    for (;;) {
      const b = Array(w * h).fill(null), sol = [];
      b[ri(r, w * h)] = { k: 'n', v: top };
      let n = 1, wl = wild;
      while (n < count) {
        const opts = [];
        b.forEach((t, i) => { if (t && t.k === 'n' && t.v > 1) for (const j of around(i, w, h)) if (!b[j]) opts.push([i, j]); });
        if (!opts.length) break;
        // Prefiere fichas grandes: deja piezas variadas y evita quedarse sin divisiones
        const m = Math.max(...opts.map(o => b[o[0]].v)), good = opts.filter(o => b[o[0]].v >= m / 2 || r() < .25);
        const [i, j] = good[ri(r, good.length)], v = b[i].v;
        if (wl && n > 2 && v >= 4 && v <= 32 && r() < .4) {
          const c = [{ x: v / 2, o: { k: 'x', v: 2 } }];
          if (v >= 8) c.push({ x: v / 4, o: { k: 'x', v: 4 } });
          for (const p of [2, 4]) { const x = v - p; if (x > 0 && (x & (x - 1)) === 0) c.push({ x, o: { k: '+', v: p } }); }
          const { x, o } = c[ri(r, c.length)], num = { k: 'n', v: x };
          [b[i], b[j]] = r() < .5 ? [num, o] : [o, num];
          wl--;
        } else { b[i] = { k: 'n', v: v / 2 }; b[j] = { k: 'n', v: v / 2 }; }
        sol.push([j, i]); n++;
      }
      if (n === count && !wl) return { w, h, b, sol: sol.reverse() };
    }
  }
  const sumMoves = (b, w, h) => {
    const out = [];
    b.forEach((t, i) => { if (t) for (const j of around(i, w, h)) if (b[j] && sumMerge(t, b[j])) out.push([i, j]); });
    return out;
  };
  // Busca una solución desde cualquier posición. null = no existe; undefined = no alcanzó a saber.
  function sumSolve(b0, w, h, limit = 60000) {
    const dead = new Set(); let nodes = 0;
    const go = b => {
      if (b.reduce((c, t) => c + !!t, 0) === 1) return [];
      const key = b.map(t => t ? t.k + t.v : '').join();
      if (dead.has(key)) return null;
      if (++nodes > limit) return undefined;
      const ms = sumMoves(b, w, h).sort((x, y) => (b[x[0]].k === 'n' ? b[x[0]].v : 99) - (b[y[0]].k === 'n' ? b[y[0]].v : 99));
      for (const [i, j] of ms) {
        const c = b.slice(); c[j] = { k: 'n', v: sumMerge(b[i], b[j]) }; c[i] = null;
        const s = go(c);
        if (s) return [[i, j], ...s];
        if (s === undefined) return undefined;
      }
      dead.add(key); return null;
    };
    return go(b0);
  }

  /* ---------- Retazos: cubrir la grilla con rectángulos ---------- */
  const shapeOf = (w, h) => w === h ? 's' : w > h ? 'w' : 't';
  const patchOk = (c, w, h) => (!c.a || c.a === w * h) && (c.t === 'f' || c.t === shapeOf(w, h));
  function patchCount(cl, n) {
    const N = n * n, W = Math.ceil(N / 30), clueAt = Array(N).fill(-1); cl.forEach((c, k) => clueAt[c.i] = k);
    const cands = cl.map((c, k) => {
      const cx = c.i % n, cy = (c.i / n) | 0, out = [];
      for (let x0 = 0; x0 <= cx; x0++) for (let y0 = 0; y0 <= cy; y0++) for (let x1 = cx; x1 < n; x1++) for (let y1 = cy; y1 < n; y1++) {
        if (!patchOk(c, x1 - x0 + 1, y1 - y0 + 1)) continue;
        const m = new Int32Array(W); let ok = true;
        for (let y = y0; y <= y1 && ok; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (clueAt[i] >= 0 && clueAt[i] !== k) { ok = false; break; } m[(i / 30) | 0] |= 1 << i % 30; }
        if (ok) out.push(m);
      }
      return out;
    });
    const full = range(W).map(w => { let m = 0; for (let i = w * 30; i < Math.min(N, w * 30 + 30); i++) m |= 1 << i % 30; return m; });
    const hit = (a, b) => { for (let w = 0; w < W; w++) if (a[w] & b[w]) return true; return false; };
    let found = 0, nodes = 0;
    const go = (cs, cov) => {
      if (++nodes > 3000) { found = 9; return true; }
      if (!cs.length) return full.every((m, w) => cov[w] === m) ? ++found > 1 : false;
      const un = cov.slice(); let bi = 0;
      cs.forEach((c, i) => { if (c.length < cs[bi].length) bi = i; for (const m of c) for (let w = 0; w < W; w++) un[w] |= m[w]; });
      if (!cs[bi].length || full.some((m, w) => un[w] !== m)) return false;
      for (const m of cs[bi]) {
        const rest = []; for (let i = 0; i < cs.length; i++) if (i !== bi) rest.push(cs[i].filter(q => !hit(q, m)));
        if (go(rest, cov.map((v, w) => v | m[w]))) return true;
      }
      return false;
    };
    go(cands, new Int32Array(W));
    return found;
  }
  function patches(r, d) {
    const t = T(d), n = [5, 6, 7, 8, 9, 10, 11][t], maxA = [6, 8, 9, 12, 12, 15, 16][t], hide = [0, .15, .3, .4, 0, 0, 0][t], free = [.2, .4, .55, .6, 0, 0, 0][t];
    for (;;) {
      const g = Array(n * n).fill(-1), rects = [];
      let ok = true;
      for (let i = 0; i < n * n && ok; i++) {
        if (g[i] >= 0) continue;
        const x = i % n, y = (i / n) | 0, opts = [];
        for (let w = 1; x + w <= n && g[i + w - 1] < 0; w++) for (let h = 1; y + h <= n; h++) if (w * h > 1 && w * h <= maxA && w < 6 && h < 6) opts.push([w, h]);
        if (!opts.length) { ok = false; break; }
        const pick = () => opts[ri(r, opts.length)];
        const [w, h] = r() < .7 ? [pick(), pick()].sort((a, b) => b[0] * b[1] - a[0] * a[1])[0] : pick();
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) g[(y + b) * n + x + a] = rects.length;
        rects.push([x, y, w, h]);
      }
      if (!ok) continue;
      const cl = rects.map(([x, y, w, h]) => {
        const f = r() < free;
        return { i: (y + ri(r, h)) * n + x + ri(r, w), a: !f && r() < hide ? 0 : w * h, t: f ? 'f' : shapeOf(w, h) };
      });
      if (t > 3) {
        // Quita datos uno a uno mientras la solución siga siendo única
        if (patchCount(cl, n) !== 1) continue;
        let quota = Math.round(cl.length * [.85, .95, 1][t - 4]);
        for (const c of shuffle(r, cl.slice())) { if (!quota) break; const old = { ...c }, noNum = r() < [.45, .55, .7][t - 4]; for (const k of [noNum, !noNum]) { if (k) c.a = 0; else c.t = 'f'; if (patchCount(cl, n) === 1) { quota--; break; } Object.assign(c, old); } }
      }
      if (patchCount(cl, n) === 1) {
        // colores: vecinos siempre distintos
        const col = [];
        rects.forEach((_, k) => {
          const used = new Set();
          g.forEach((v, i) => { if (v === k) for (const j of around(i, n, n, true)) if (g[j] < k) used.add(col[g[j]]); });
          const fr = range(8).filter(c => !used.has(c)); col[k] = fr[ri(r, fr.length)];
        });
        return { n, cl: cl.map((c, k) => ({ ...c, c: col[k] })), sol: rects };
      }
    }
  }

  /* ---------- Buscaminas: tableros que se resuelven sin adivinar ---------- */
  const minesDim = d => [[8, 8, 9], [9, 11, 16], [10, 14, 25], [11, 17, 36], [11, 18, 43], [11, 20, 52], [12, 21, 62]][T(d)];
  function minesSolvable(mine, w, h, first, near, total) {
    const N = w * h, num = near.map(a => a.reduce((s, j) => s + mine[j], 0));
    const st = new Int8Array(N); let open = 0, flags = 0; // 1 abierta, 2 mina
    const reveal = i => { const s = [i]; while (s.length) { const c = s.pop(); if (st[c]) continue; st[c] = 1; open++; if (!num[c]) s.push(...near[c]); } };
    reveal(first);
    for (;;) {
      if (open === N - total) return true;
      let moved = false; const cons = [];
      for (let i = 0; i < N; i++) if (st[i] === 1 && num[i]) {
        let left = num[i]; const u = [];
        for (const j of near[i]) if (st[j] === 2) left--; else if (!st[j]) u.push(j);
        if (!u.length) continue;
        if (!left) { u.forEach(reveal); moved = true; }
        else if (left === u.length) { u.forEach(j => { st[j] = 2; flags++; }); moved = true; }
        else cons.push([u, left]);
      }
      if (moved) continue;
      out: for (const [a, x] of cons) for (const [b, y] of cons) {
        if (a === b || Math.abs(a[0] - b[0]) > 4 * w) continue;
        const only = b.filter(j => !a.includes(j)), shared = b.length - only.length;
        if (!only.length || !shared) continue;
        if (shared === a.length && y === x) { only.forEach(reveal); moved = true; break out; }
        if (y - x === only.length) { only.forEach(j => { st[j] = 2; flags++; }); moved = true; break out; }
      }
      if (moved) continue;
      if (flags === total) { for (let i = 0; i < N; i++) if (!st[i]) reveal(i); continue; }
      return false;
    }
  }
  function mines(r, d, first) {
    const [w, h, m] = minesDim(d), N = w * h, near = range(N).map(i => around(i, w, h, true));
    const free = range(N).filter(i => i !== first && !near[first].includes(i));
    let mine;
    for (let k = 0; k < 6000; k++) {
      mine = Array(N).fill(0);
      for (let a = 0; a < m; a++) { const j = a + ri(r, free.length - a);[free[a], free[j]] = [free[j], free[a]]; mine[free[a]] = 1; }
      if (minesSolvable(mine, w, h, first, near, m)) return { mine, fair: true };
    }
    return { mine, fair: false };
  }

  /* ---------- Flechas: sacar cada flecha cuando su salida está libre ----------
     Se arma al revés: cada flecha nueva tiene la salida libre respecto de las ya puestas,
     así que quitarlas en orden inverso siempre resuelve el tablero. */
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const rayOf = (i, dir, w, h) => { let x = i % w, y = (i / w) | 0; const o = [], [a, b] = DIRS[dir]; for (;;) { x += a; y += b; if (x < 0 || y < 0 || x >= w || y >= h) return o; o.push(y * w + x); } };
  function arrows(r, d) {
    if (d > 4) { // Entre varios laberintos, el que parte con menos salidas libres
      let best, bf = 1e9;
      for (let k = 0; k < 14; k++) { const p = arrowsMake(r, d), own = Array(p.w * p.h).fill(false); p.a.forEach(a => a.c.forEach(c => own[c] = true)); const f = p.a.filter(a => !rayOf(a.c[0], a.d, p.w, p.h).some(c => own[c])).length / p.a.length; if (f < bf) { bf = f; best = p; } }
      return { ...best, l: [3, 2, 1][d - 5] };
    }
    return arrowsMake(r, d);
  }
  function arrowsMake(r, d) {
    const [w, h, max] = [[6, 7, 5], [8, 10, 8], [10, 13, 11], [13, 17, 15], [14, 19, 17], [15, 21, 20], [16, 23, 24]][T(d)], N = w * h; let best = null;
    for (let tries = 0; tries < (d > 4 ? 9 : 40); tries++) {
      const own = Array(N).fill(-1), A = [];
      const deep = i => Math.min(i % w, w - 1 - i % w, (i / w) | 0, h - 1 - ((i / w) | 0)) + r() * 1.6;
      const order = range(N).map(i => [deep(i), i]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
      for (const head of order) {
        if (own[head] >= 0) continue;
        for (const dir of shuffle(r, range(4))) {
          const ray = rayOf(head, dir, w, h), x = head % w - DIRS[dir][0], y = ((head / w) | 0) - DIRS[dir][1], back = y * w + x;
          if (x < 0 || y < 0 || x >= w || y >= h || own[back] >= 0 || ray.some(c => own[c] >= 0)) continue;
          const body = [head, back], len = 2 + ri(r, max - 1);
          while (body.length < len) { const o = around(body[body.length - 1], w, h).filter(c => own[c] < 0 && !body.includes(c) && !ray.includes(c)); if (!o.length) break; const l = body.length, st = 2 * body[l - 1] - body[l - 2]; body.push(o.includes(st) && r() < .45 ? st : o[ri(r, o.length)]); }
          body.forEach(c => own[c] = A.length); A.push({ c: body, d: dir, ray }); break;
        }
      }
      // Alarga colas hacia huecos sin tapar la salida de las flechas que se quitan antes
      for (let go = true; go;) { go = false; A.forEach((a, k) => { const o = around(a.c[a.c.length - 1], w, h).filter(c => own[c] < 0 && !a.ray.includes(c) && !A.some((b, j) => j > k && b.ray.includes(c))); if (o.length) { const c = o[ri(r, o.length)]; a.c.push(c); own[c] = k; go = true; } }); }
      const free = own.filter(o => o < 0).length;
      if (!best || free < best.free) best = { free, w, h, a: A.map(a => ({ c: a.c, d: a.d })) };
      if (!free) break;
    }
    return best;
  }

  /* ---------- Conecta: unir parejas de color cubriendo toda la grilla ---------- */
  function links(r, d) {
    const t9 = T(d), n = [5, 6, 7, 9, 10, 11, 12][t9], k = [5, 6, 7, 9, 9, 10, 10][t9], N = n * n; let best = null, bs = 1e9;
    let p = range(N).map(i => { const y = (i / n) | 0, x = i % n; return y * n + (y % 2 ? n - 1 - x : x); });
    const mix = m => { while (m--) { if (r() < .5) p.reverse(); const o = around(p[N - 1], n, n).filter(c => c !== p[N - 2]), at = p.indexOf(o[ri(r, o.length)]); p = p.slice(0, at + 1).concat(p.slice(at + 1).reverse()); } };
    mix(N * 20);
    for (let t = 0; t < 260; t++) {
      mix(6);
      const cut = new Set(); let g = 0; while (cut.size < k - 1 && g++ < 300) { const c = 3 + ri(r, N - 5); if (![...cut].some(q => Math.abs(q - c) < 3)) cut.add(c); }
      if (cut.size < k - 1) continue;
      const e = [0, ...[...cut].sort((a, b) => a - b), N], segs = e.slice(1).map((x, i) => p.slice(e[i], x)); let s = 0;
      // Penaliza trazos que se tocan a sí mismos: dejan atajos y hacen el puzle ambiguo
      for (const q of segs) { q.forEach((c, i) => { for (let j = i + 2; j < q.length; j++) if (around(c, n, n).includes(q[j])) s += i || j < q.length - 1 ? 1 : 5; }); if (q.length > N / 3) s += 2; }
      if (s < bs) { bs = s; best = segs; }
    }
    return { n, sol: shuffle(r, best) };
  }

  /* ---------- Naipes. Carta 0..51: palo = c % 4 (pica, corazón, trébol, diamante), valor = c / 4 ---------- */
  const val = c => (c >> 2) + 1, suit = c => c & 3, red = c => c & 1;
  // Solitario. Jugada [desde, índice, hasta]: 0-6 columnas, 7 pozo, 8-11 bases; [-1] roba
  const soliRule = d => [{ n: 1, r: -1 }, { n: 1, r: -1 }, { n: 3, r: -1 }, { n: 3, r: 4 }][Math.min(d, 3)];
  const soliCopy = s => ({ t: s.t.map(c => c.slice()), u: s.u.slice(), s: s.s.slice(), w: s.w.slice(), f: s.f.slice(), r: s.r });
  const soliFit = (s, c, j) => { const q = s.t[j]; if (!q.length) return val(c) === 13; const l = q[q.length - 1]; return red(l) !== red(c) && val(l) === val(c) + 1; };
  const soliCards = (s, a, i) => a < 7 ? (i >= s.u[a] ? s.t[a].slice(i) : []) : a === 7 ? s.w.slice(-1) : s.f[a - 8] ? [(s.f[a - 8] - 1) * 4 + a - 8] : [];
  function soliOk(s, [a, i, b]) {
    if (a < 0) return !!(s.s.length || s.w.length && s.r);
    const cs = soliCards(s, a, i); if (!cs.length || a === b) return false;
    return b < 7 ? soliFit(s, cs[0], b) : cs.length === 1 && a < 8 && suit(cs[0]) === b - 8 && s.f[b - 8] === val(cs[0]) - 1;
  }
  function soliDo(s, [a, i, b], n) {
    if (a < 0) { if (s.s.length) s.w.push(...s.s.splice(-n).reverse()); else { s.s = s.w.reverse(); s.w = []; if (s.r > 0) s.r--; } return s; }
    const cs = soliCards(s, a, i);
    if (a < 7) { s.t[a].length = i; if (s.u[a] >= i) s.u[a] = Math.max(0, i - 1); } else if (a === 7) s.w.pop(); else s.f[a - 8]--;
    if (b < 7) { if (!s.t[b].length) s.u[b] = 0; s.t[b].push(...cs); } else s.f[b - 8]++;
    return s;
  }
  // Partida al azar con criterio: si gana, el reparto es ganable y la secuencia sirve de pista
  function soliPlay(s0, n, r) {
    const s = soliCopy(s0), out = []; let idle = 0;
    for (let k = 0; k < 700; k++) {
      if (s.f[0] + s.f[1] + s.f[2] + s.f[3] === 52) return out;
      let best = null, bw = 0; const add = (m, w) => { const q = w * (.25 + r()); if (q > bw) { bw = q; best = m; } };
      const low = Math.min(...s.f), king = s.w.length && val(s.w[s.w.length - 1]) === 13 || s.t.some((q, j) => s.u[j] > 0 && val(q[s.u[j]]) === 13);
      const base = (c, a, i, w) => { if (s.f[suit(c)] === val(c) - 1) add([a, i, 8 + suit(c)], val(c) <= low + 2 ? 30 : w); };
      if (s.w.length) { const c = s.w[s.w.length - 1]; base(c, 7, 0, 5); for (let j = 0; j < 7; j++) if (soliFit(s, c, j)) { add([7, 0, j], 5); if (val(c) === 13) break; } }
      for (let a = 0; a < 7; a++) {
        const q = s.t[a], u = s.u[a]; if (!q.length) continue;
        base(q[q.length - 1], a, q.length - 1, u === q.length - 1 && u ? 14 : 3);
        for (let i = u; i < q.length; i++) {
          if (val(q[i]) === 13 && !i) continue;
          const under = i > u ? q[i - 1] : -1, w = i === u ? (i ? 12 + u : king ? 6 : .3) : s.f[suit(under)] === val(under) - 1 ? 2 : 0; if (!w) continue;
          for (let j = 0; j < 7; j++) if (j !== a && soliFit(s, q[i], j)) { add([a, i, j], w); if (val(q[i]) === 13) break; }
        }
      }
      if (s.s.length || s.w.length && s.r) add([-1], 2.2);
      if (!best) return null;
      if (best[0] < 0) { if (++idle > s.s.length + s.w.length + 6) return null; } else idle = 0;
      soliDo(s, best, n); out.push(best);
    }
    return null;
  }
  // Reparte hasta encontrar una mesa amable: de 24 partidas al azar, al menos `need` se ganan
  const kind = (deal, play, need) => { let best = null, bw = -1; for (let k = 0; k < 400; k++) { const v = deal(); let w = 0, sol = null; for (let i = 0; i < 24; i++) { const s = play(v); if (s) { w++; if (!sol || s.length < sol.length) sol = s; } if (w + 23 - i < Math.max(need, bw + 1)) break; } if (w > bw && sol) { bw = w; best = { v, sol }; } if (bw >= need) break; } return best; };
  function solitaire(r, d) {
    const rule = soliRule(d);
    const b = kind(() => { const q = shuffle(r, range(52)); return { t: range(7).map(j => q.splice(0, j + 1)), u: range(7), s: q, w: [], f: [0, 0, 0, 0], r: rule.r }; }, v => soliPlay(v, rule.n, r), [16, 9, 6, 4][Math.min(d, 3)]);
    return { ...b, n: rule.n };
  }
  // Pirámide. y: 28 cartas (-1 = fuera), s: mazo con la última a la vista, w: pozo. Jugada [a, b] o [a] (rey) o [-1] pasar. 28 = mazo, 29 = pozo
  const PC = range(45).map(i => { let y = 0, k = i; while (k > y) { k -= y + 1; y++; } return [k, y]; });
  const pyraOpen = (s, i) => { const [x, y] = PC[i]; if (s.y[i] < 0) return false; if ((y + 1) * (y + 2) / 2 === s.y.length) return true; const c = (y + 1) * (y + 2) / 2 + x; return s.y[c] < 0 && s.y[c + 1] < 0; };
  const pyraCard = (s, i) => i < s.y.length ? (pyraOpen(s, i) ? s.y[i] : -1) : (q => q.length ? q[q.length - 1] : -1)(i === s.y.length ? s.s : s.w);
  const pyraCopy = s => ({ y: s.y.slice(), s: s.s.slice(), w: s.w.slice(), r: s.r });
  const pyraOk = (s, m) => { if (m[0] < 0) return !!(s.s.length || s.w.length && s.r); const c = m.map(i => pyraCard(s, i)); return c.every(q => q >= 0) && c.reduce((a, q) => a + val(q), 0) === 13; };
  function pyraDo(s, m) { if (m[0] < 0) { if (s.s.length) s.w.push(s.s.pop()); else { s.s = s.w.reverse(); s.w = []; if (s.r > 0) s.r--; } return s; } for (const i of m) if (i < s.y.length) s.y[i] = -1; else (i === s.y.length ? s.s : s.w).pop(); return s; }
  function pyraMoves(s) { const o = []; for (let i = 0; i < s.y.length + 2; i++) { const c = pyraCard(s, i); if (c >= 0) o.push([i, val(c)]); } const m = []; o.forEach(([i, a], k) => { if (a === 13) m.push([i]); else for (let j = k + 1; j < o.length; j++) if (a + o[j][1] === 13) m.push([i, o[j][0]]); }); return m; }
  function pyraPlay(s0, r) {
    const s = pyraCopy(s0), out = []; let idle = 0;
    for (;;) {
      if (s.y[0] < 0) return out;
      const ms = pyraMoves(s), k = ms.find(m => m.length === 1), pass = s.s.length || s.w.length && s.r; let m;
      if (k) m = k; else { const w = ms.map(m => m.filter(i => i < s.y.length).length); let b = pass ? .55 * r() : 0; if (pass) m = [-1]; ms.forEach((q, i) => { const z = [.12, .7, 1][w[i]] * r(); if (z > b) { b = z; m = q; } }); }
      if (!m) return null;
      if (m[0] < 0) { if (++idle > s.s.length + s.w.length + 2) return null; } else idle = 0;
      pyraDo(s, m); out.push(m);
    }
  }
  function pyramid(r, d) {
    return kind(() => { const q = shuffle(r, range(52)); return { y: q.slice(0, 28), s: q.slice(28), w: [], r: [-1, 3, 2, 1][Math.min(d, 3)] }; }, v => pyraPlay(v, r), [14, 9, 6, 3][Math.min(d, 3)]);
  }

  /* ---------- Frascos: ordenar líquidos. Cada frasco es una lista de colores, del fondo hacia arriba ---------- */
  const flaskRun = t => { let n = 0; while (n < t.length && t[t.length - 1 - n] === t[t.length - 1]) n++; return n; };
  const flaskOk = (ts, a, b, cap) => a !== b && ts[a].length && ts[b].length < cap && (!ts[b].length || ts[b][ts[b].length - 1] === ts[a][ts[a].length - 1]);
  const flaskPour = (ts, a, b, cap) => { const n = Math.min(flaskRun(ts[a]), cap - ts[b].length); for (let i = 0; i < n; i++) ts[b].push(ts[a].pop()); return n; };
  const flaskDone = (ts, cap) => ts.every(t => !t.length || t.length === cap && flaskRun(t) === cap);
  // Jugadas útiles: no vacía un frasco de un solo color en otro vacío ni prueba dos vacíos iguales
  const flaskMoves = (ts, cap) => { const o = []; ts.forEach((t, a) => { if (!t.length || flaskRun(t) === cap) return; let hollow = false; ts.forEach((u, b) => { if (!flaskOk(ts, a, b, cap)) return; if (!u.length) { if (hollow || flaskRun(t) === t.length) return; hollow = true; } o.push([a, b]); }); }); return o; };
  function flaskSolve(t0, cap, limit = 20000) {
    const seen = new Set(); let nodes = 0;
    const go = ts => {
      if (flaskDone(ts, cap)) return [];
      const key = ts.map(t => t.join('.')).sort().join('|'); if (seen.has(key)) return null; seen.add(key); if (++nodes > limit) return undefined;
      const ms = flaskMoves(ts, cap).map(m => { const [a, b] = m, r = flaskRun(ts[a]), fit = Math.min(r, cap - ts[b].length); return [ts[b].length ? (fit === r ? 6 : 1) + ts[b].length * .3 + (r === ts[a].length ? 5 : 0) : r * .5, m]; }).sort((x, y) => y[0] - x[0]);
      for (const [, m] of ms) { const c = ts.map(t => t.slice()); flaskPour(c, m[0], m[1], cap); const s = go(c); if (s) return [m, ...s]; if (s === undefined) return undefined; }
      return null;
    };
    return go(t0);
  }
  function flasks(r, d) {
    const [col, free, cap] = [[4, 2, 4], [6, 2, 4], [8, 2, 4], [10, 2, 4], [12, 2, 4], [11, 2, 5], [12, 2, 6]][T(d)]; let best = null, bw = 1e9;
    for (let k = 0, got = 0; got < [1, 1, 2, 4, 6, 5, 4][T(d)]; k++) {
      const q = shuffle(r, range(col * cap).map(i => i % col)), t = range(col).map(i => q.slice(i * cap, i * cap + cap)); if (t.some(x => flaskRun(x) > 2)) continue;
      for (let i = 0; i < free; i++) t.push([]);
      const sol = flaskSolve(t, cap); if (!sol) continue; got++;
      let w = 0; for (let i = 0; i < 12; i++) { const c = t.map(x => x.slice()); for (let g = 0; g < 300; g++) { if (flaskDone(c, cap)) { w++; break; } const ms = flaskMoves(c, cap); if (!ms.length) break; const m = ms[ri(r, ms.length)]; flaskPour(c, m[0], m[1], cap); } }
      if (w < bw) { bw = w; best = { cap, t, sol }; }
    }
    return best;
  }

  /* ---------- Mahjong solitario. Posiciones en medias fichas: [x, y, capa] ---------- */
  const MJ = [
    [[6, 4], [4, 2], [2, 2]], [[6, 6], [4, 4], [2, 2]], [[8, 7], [6, 5], [4, 3], [2, 1]], [[8, 8], [6, 6], [4, 4], [2, 2]],
    [[8, 9], [7, 7], [5, 5], [3, 3], [1, 1]], [[9, 9], [7, 7], [6, 5], [4, 3], [2, 1]], [[9, 10], [8, 8], [6, 6], [4, 4], [2, 2]]];
  function mahjongSpots(d) {
    const L = MJ[T(d)], [W, H] = L[0], out = []; L.forEach(([w, h], z) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push([W - w + 2 * x, H - h + 2 * y, z]); });
    if (out.length % 2) out.splice(out.findIndex(p => p[2] === 0), 1); // esquina fuera si el total es impar
    return { W, H, Z: L.length, at: out };
  }
  // Vecindad: qué fichas tapan a cada una y cuáles la aprietan por lado
  const mahjongNet = at => at.map(([x, y, z], i) => { const up = [], l = [], r = []; at.forEach(([a, b, c], j) => { if (i === j || Math.abs(b - y) > 1) return; if (c === z + 1 && Math.abs(a - x) < 2) up.push(j); if (c === z) { if (a === x - 2) l.push(j); if (a === x + 2) r.push(j); } }); return { up, l, r }; });
  const mahjongFree = (net, on, i) => on[i] && !net[i].up.some(j => on[j]) && (!net[i].l.some(j => on[j]) || !net[i].r.some(j => on[j]));
  // Reparte figuras desarmando la estructura de a pares libres: ese mismo orden la resuelve
  function mahjongDeal(net, on0, faces, r) {
    for (let k = 0; k < 200; k++) {
      const on = on0.slice(), f = faces.slice(), seq = [], t = []; let ok = true;
      while (f.length) { const fr = range(on.length).filter(i => mahjongFree(net, on, i)); if (fr.length < 2) { ok = false; break; } shuffle(r, fr); const [a, b] = fr, c = f.pop(); t[a] = t[b] = c; on[a] = on[b] = 0; seq.push([a, b]); }
      if (ok) return { t, seq };
    }
    return null;
  }
  const mahjongPairs = (net, on, t) => { const by = {}; on.forEach((o, i) => { if (o && mahjongFree(net, on, i)) (by[t[i]] ??= []).push(i); }); const out = []; for (const q of Object.values(by)) for (let a = 0; a < q.length; a++) for (let b = a + 1; b < q.length; b++) out.push([q[a], q[b]]); return out; };
  function mahjongPlay(net, on0, t, r) {
    const on = on0.slice(), out = []; let left = on.reduce((a, b) => a + !!b, 0);
    while (left) { const ps = mahjongPairs(net, on, t); if (!ps.length) return null; let best, bw = -1; for (const p of ps) { const w = r() * 2 + p.reduce((s, i) => s + net.reduce((c, q, j) => c + (on[j] && (q.up.includes(i) || q.l.includes(i) || q.r.includes(i)) ? .35 : 0), 0), 0); if (w > bw) { bw = w; best = p; } } best.forEach(i => on[i] = 0); left -= 2; out.push(best); }
    return out;
  }
  function mahjong(r, d) {
    const sp = mahjongSpots(d), n = sp.at.length, net = mahjongNet(sp.at), on = Array(n).fill(1), t = T(d), kinds = [10, 14, 20, 26, 32, 36, 36][t]; let best, bs = 1e9;
    // Desde Experta compara varios repartos y elige el que más castiga jugar sin mirar
    for (let k = 0; k < [1, 1, 2, 3, 3, 4, 4][t]; k++) {
      const ks = shuffle(r, range(36)).slice(0, kinds), faces = shuffle(r, range(n / 2).map(i => ks[(i >> 1) % kinds])), q = mahjongDeal(net, on, faces, r); if (!q) continue;
      let s = 0; for (let j = 0; j < (t > 2 ? 5 : 0); j++) if (mahjongPlay(net, on, q.t, r)) s++; if (s < bs) { bs = s; best = q; }
    }
    return { W: sp.W, H: sp.H, Z: sp.Z, at: sp.at, t: best.t, sol: best.seq };
  }

  /* ---------- Bloques ---------- */
  const SHAPES = [
    [4, [[0, 1], [1, 1], [2, 1], [3, 1]]], [3, [[0, 0], [0, 1], [1, 1], [2, 1]]], [3, [[2, 0], [0, 1], [1, 1], [2, 1]]],
    [2, [[0, 0], [1, 0], [0, 1], [1, 1]]], [3, [[1, 0], [2, 0], [0, 1], [1, 1]]], [3, [[1, 0], [0, 1], [1, 1], [2, 1]]], [3, [[0, 0], [1, 0], [1, 1], [2, 1]]]];
  const cellsOf = (k, rot) => { const [s, c] = SHAPES[k]; let a = c; for (let i = 0; i < rot; i++) a = a.map(([x, y]) => [s - 1 - y, x]); return a; };
  const KICK = { '01': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], '12': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], '23': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], '30': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]] };
  const KICKI = { '01': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]], '12': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]], '23': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]], '30': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]] };
  const kicks = (k, a, b) => { const T = k ? KICK : KICKI, f = T['' + a + b]; return f || T['' + b + a].map(([x, y]) => [-x, -y]); };
  const COLS = 10, ROWS = 22; // dos filas ocultas arriba
  const fits = (g, k, rot, x, y) => cellsOf(k, rot).every(([a, b]) => { const c = x + a, f = y + b; return c >= 0 && c < COLS && f < ROWS && (f < 0 || !g[f * COLS + c]); });

  /* ---------- 2048: tablero de 4 por 4. Direcciones: 0 arriba, 1 derecha, 2 abajo, 3 izquierda ---------- */
  const LANES = [0, 1, 2, 3].map(d => range(4).map(a => range(4).map(k => d === 0 ? k * 4 + a : d === 1 ? a * 4 + 3 - k : d === 2 ? (3 - k) * 4 + a : a * 4 + k)));
  function slide(b, d) {
    const o = Array(16).fill(0), mv = []; let gain = 0, moved = false;
    for (const l of LANES[d]) { let t = 0, last = 0; for (const f of l) { const n = b[f]; if (!n) continue; if (last === n) { const z = l[t - 1]; o[z] = n * 2; gain += n * 2; last = 0; mv.push([f, z]); moved = true; } else { const z = l[t++]; o[z] = last = n; mv.push([f, z]); if (z !== f) moved = true; } } }
    return { b: o, gain, moves: moved ? mv : null };
  }
  const slideMoves = b => [0, 1, 2, 3].filter(d => slide(b, d).moves);
  // La ficha nueva depende del tablero sembrado y del número de jugada: deshacer y repetir da lo mismo
  function spawn(v, seed) { const r = rng(seed + ':' + v.k++), e = range(16).filter(i => !v.b[i]), i = e[ri(r, e.length)]; v.b[i] = r() < .9 ? 2 : 4; return i; }
  const SNAKE = [15, 14, 13, 12, 8, 9, 10, 11, 7, 6, 5, 4, 0, 1, 2, 3], TURNS = range(8).map(k => range(16).map(i => { let x = i % 4, y = i >> 2; if (k & 1) x = 3 - x; if (k & 2) y = 3 - y; if (k & 4) [x, y] = [y, x]; return SNAKE[y * 4 + x]; }));
  function slideRate(b) { let best = 0, free = 0; for (const n of b) if (!n) free++; for (const t of TURNS) { let s = 0; for (let i = 0; i < 16; i++) if (b[i]) s += b[i] * 4 ** (t[i] - 11); if (s > best) best = s; } return best * (1 + free * .04); }
  function slideDeep(b, k) {
    let best = 0; for (let d = 0; d < 4; d++) { const s = slide(b, d); if (s.moves) best = Math.max(best, k ? slideAvg(s.b, k) : slideRate(s.b)); } return best;
  }
  function slideAvg(b, k) { const e = range(16).filter(i => !b[i]), st = Math.max(1, Math.ceil(e.length / 5)); let t = 0, n = 0; for (let j = 0; j < e.length; j += st) { b[e[j]] = 2; t += .9 * slideDeep(b, k - 1); b[e[j]] = 4; t += .1 * slideDeep(b, k - 1); b[e[j]] = 0; n++; } return t / n; }
  function slideBest(b) { const k = b.filter(n => !n).length > 5 ? 1 : 2; let best = -1, to = -1; for (let d = 0; d < 4; d++) { const s = slide(b, d); if (!s.moves) continue; const q = slideAvg(s.b, k); if (q > best) { best = q; to = d; } } return to; }

  /* ---------- Palabra ---------- */
  const plain = s => [...s].map(c => c === 'ñ' ? c : c.normalize('NFD')[0]).join('');
  function wordMark(g, w) { const o = Array(w.length).fill(0), rest = {}; for (let i = 0; i < w.length; i++) if (g[i] === w[i]) o[i] = 2; else rest[w[i]] = (rest[w[i]] || 0) + 1; for (let i = 0; i < w.length; i++) if (!o[i] && rest[g[i]]) { o[i] = 1; rest[g[i]]--; } return o; }

  /* ---------- Nonograma ---------- */
  const runs = l => { const o = []; let c = 0; for (const v of [...l, 0]) if (v) c++; else if (c) { o.push(c); c = 0; } return o; };
  // Casillas seguras de una línea: cruza todas las posiciones posibles de sus grupos. k: 0 sin saber, 1 pintada, 2 vacía
  function nonoLine(k, cl) {
    const n = k.length, fit = new Map();
    const go = (i, j) => { const q = i * 32 + j; if (fit.has(q)) return fit.get(q); let ok = false; if (j === cl.length) ok = !k.slice(i).includes(1); else { if (i < n && k[i] !== 1 && go(i + 1, j)) ok = true; if (!ok && put(i, j) && go(Math.min(n, i + cl[j] + 1), j + 1)) ok = true; } fit.set(q, ok); return ok; };
    const put = (i, j) => { const z = i + cl[j]; if (z > n) return false; for (let a = i; a < z; a++) if (k[a] === 2) return false; return z === n || k[z] !== 1; };
    if (!go(0, 0)) return null; const can = k.map(() => 0), seen = new Set();
    const walk = (i, j) => { const q = i * 32 + j; if (seen.has(q) || !go(i, j)) return; seen.add(q); if (j === cl.length) { for (let a = i; a < n; a++) can[a] |= 2; return; } if (i < n && k[i] !== 1 && go(i + 1, j)) { can[i] |= 2; walk(i + 1, j); } if (put(i, j) && go(Math.min(n, i + cl[j] + 1), j + 1)) { for (let a = i; a < i + cl[j]; a++) can[a] |= 1; if (i + cl[j] < n) can[i + cl[j]] |= 2; walk(Math.min(n, i + cl[j] + 1), j + 1); } };
    walk(0, 0); return can.map(v => v === 3 ? 0 : v);
  }
  // Próximo paso lógico: la línea que aporta más casillas; prefiere las que pintan
  function nonoStep(c, rows, cols, n) {
    let best = null; for (const d of [0, 1]) for (let i = 0; i < n; i++) { const at = range(n).map(k => d ? k * n + i : i * n + k), r = nonoLine(at.map(a => c[a]), (d ? cols : rows)[i]); if (!r) continue; const cells = at.map((a, k) => [a, r[k]]).filter(([a, s]) => s && !c[a]), sc = cells.reduce((t, [, s]) => t + (s === 1 ? 10 : 1), 0); if (sc && (!best || sc > best.sc)) best = { d, i, cells, sc }; } return best;
  }

  return { runs, nonoLine, nonoStep, slide, slideMoves, slideBest, spawn, plain, wordMark, rng, ri, shuffle, range, around, boxOf, sudokuSolve, sudokuGrade, sudoku, queensSolve, queensGrade, queens, trace, sums, sumMerge, sumMoves, sumSolve, shapeOf, patchOk, patchCount, patches, minesDim, mines, DIRS, rayOf, arrows, links, val, suit, red, soliRule, soliCards, soliOk, soliDo, soliPlay, solitaire, PC, pyraOpen, pyraCard, pyraOk, pyraDo, pyraMoves, pyraPlay, pyramid, flaskRun, flaskOk, flaskPour, flaskDone, flaskMoves, flaskSolve, flasks, mahjongNet, mahjongFree, mahjongDeal, mahjongPairs, mahjongPlay, mahjong, cellsOf, kicks, fits, COLS, ROWS, SHAPES };
})();
if (typeof module !== 'undefined') module.exports = Engine;
