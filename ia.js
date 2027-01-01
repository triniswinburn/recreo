/* Rivales de la IA: Cuatro en línea, Ajedrez, Memorice, Puntos y cajas, Reversi y Letras. Reglas y búsqueda propias, sin interfaz y sin conexión.
   Cada nivel combina cuánto mira hacia adelante con cuánto se equivoca. */
const IA = (() => {
  const now = () => (typeof performance !== 'undefined' ? performance : Date).now(), LATE = {};
  const range = n => Array.from({ length: n }, (_, i) => i);

  /* ---------- Cuatro en línea: 42 casillas, fila 0 arriba. 0 vacía, 1 y -1 los jugadores ---------- */
  const LINES = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const X = x + a * 3, Y = y + b * 3; if (X < 7 && Y >= 0 && Y < 6) LINES.push(range(4).map(k => (y + b * k) * 7 + x + a * k)); }
  const THRU = range(42).map(i => LINES.filter(l => l.includes(i))), MID = [3, 2, 4, 1, 5, 0, 6];
  const land = (b, c) => { for (let i = 35 + c; i >= 0; i -= 7) if (!b[i]) return i; return -1; };
  const four = (b, i) => THRU[i].find(l => b[l[0]] === b[i] && b[l[1]] === b[i] && b[l[2]] === b[i] && b[l[3]] === b[i]) || null;
  const worth = [0, 1, 6, 30];
  function rate4(b, p) { let s = 0; for (const l of LINES) { let a = 0, z = 0; for (const i of l) if (b[i] === p) a++; else if (b[i]) z++; if (a && !z) s += worth[a]; else if (z && !a) s -= worth[z]; } return s; }
  let stop = 0, nodes = 0;
  function dig(b, p, d, lo, hi) {
    if (!(++nodes & 1023) && now() > stop) throw LATE;
    let any = false; for (const c of MID) {
      const i = land(b, c); if (i < 0) continue; any = true; b[i] = p; let s;
      if (four(b, i)) s = 10000 + d; else if (d <= 1) s = rate4(b, p); else { try { s = -dig(b, -p, d - 1, -hi, -lo); } catch (e) { b[i] = 0; throw e; } }
      b[i] = 0; if (s > lo) { lo = s; if (lo >= hi) return lo; }
    } return any ? lo : 0;
  }
  // mira: jugadas hacia adelante; falla: probabilidad de jugar sin pensar; ojo: si aun así ve lo inmediato
  const C4 = [{ d: 1, slip: .5, see: 0 }, { d: 2, slip: .34, see: .5 }, { d: 3, slip: .22, see: 1 }, { d: 4, slip: .12, see: 1 }, null, { d: 6, slip: .06, see: 1 }, { d: 8, slip: .02, see: 1 }, { d: 20, slip: 0, see: 1 }];
  function play4(b0, p, lv, rnd = Math.random, ms = 600) {
    const b = b0.slice(), L = C4[lv], can = MID.filter(c => land(b, c) >= 0), wins = q => can.filter(c => { const i = land(b, c); b[i] = q; const r = four(b, i); b[i] = 0; return r; });
    if (rnd() < L.see || lv > 1) { const w = wins(p); if (w.length) return w[0]; const t = wins(-p); if (t.length) return t[0]; }
    if (rnd() < L.slip) return can[Math.floor(rnd() * can.length)];
    let best = null; stop = now() + ms;
    for (let d = L.d > 6 ? 4 : L.d; d <= L.d; d++) {
      const r = []; let lo = -1e6; try { for (const c of can) { const i = land(b, c); b[i] = p; try { r.push([c, four(b, i) ? 10000 + d : d <= 1 ? rate4(b, p) : -dig(b, -p, d - 1, -1e6, lv > 5 ? 1 - lo : 1e6)]); lo = Math.max(lo, r[r.length - 1][1]); } finally { b[i] = 0; } } } catch (e) { if (e !== LATE) throw e; if (!best) best = r.length ? r : [[can[0], 0]]; break; }
      best = r; if (Math.max(...r.map(q => q[1])) > 9000 || d >= b.filter(v => !v).length) break;
    }
    const top = Math.max(...best.map(q => q[1])), eq = best.filter(q => q[1] >= top - (lv < 5 ? 2 : 0)); return eq[Math.floor(rnd() * (lv < 6 ? eq.length : 1))][0];
  }

  /* ---------- Ajedrez. Casilla 0 = a8. Piezas 1 peón, 2 caballo, 3 alfil, 4 torre, 5 dama, 6 rey; negras en negativo ----------
     Posición: b tablero, t turno (1 blancas), c enroques (1 K, 2 Q, 4 k, 8 q), e casilla al paso o -1, h jugadas sin captura ni peón */
  const RAY = [], HOP = [], STEP = [];
  for (let s = 0; s < 64; s++) {
    const x = s % 8, y = s >> 3, inn = (a, b) => a >= 0 && b >= 0 && a < 8 && b < 8;
    RAY.push([[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const o = []; for (let k = 1; inn(x + a * k, y + b * k); k++) o.push((y + b * k) * 8 + x + a * k); return o; }));
    HOP.push([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].filter(([a, b]) => inn(x + a, y + b)).map(([a, b]) => (y + b) * 8 + x + a));
    STEP.push(RAY[s].filter(r => r.length).map(r => r[0]));
  }
  const START = [-4, -2, -3, -5, -6, -3, -2, -4, ...Array(8).fill(-1), ...Array(32).fill(0), ...Array(8).fill(1), 4, 2, 3, 5, 6, 3, 2, 4];
  const chess = () => ({ b: START.slice(), t: 1, c: 15, e: -1, h: 0 });
  function hit(b, s, by) { // ¿la casilla s está atacada por el bando by?
    const x = s % 8, f = s + by * 8; if (f >= 0 && f < 64) { if (x > 0 && b[f - 1] === by) return true; if (x < 7 && b[f + 1] === by) return true; }
    for (const k of HOP[s]) if (b[k] === 2 * by) return true; for (const k of STEP[s]) if (b[k] === 6 * by) return true;
    for (let d = 0; d < 8; d++) for (const k of RAY[s][d]) { const q = b[k]; if (!q) continue; if (q === 5 * by || q === (d < 4 ? 4 : 3) * by) return true; break; }
    return false;
  }
  // Jugada: desde | hasta << 6 | corona << 12 | tipo << 15 (1 al paso, 2 enroque, 3 peón doble)
  const mk = (a, z, pr = 0, k = 0) => a | z << 6 | pr << 12 | k << 15, from = m => m & 63, to = m => m >> 6 & 63, promo = m => m >> 12 & 7, sort = m => m >> 15;
  function moves(P, caps) {
    const { b, t } = P, o = [];
    for (let s = 0; s < 64; s++) {
      const q = b[s] * t; if (q <= 0) continue;
      if (q === 1) {
        const up = s - 8 * t, x = s % 8, last = t > 0 ? up < 8 : up > 55, add = (z, k) => { if (last) for (const r of caps ? [5] : [5, 4, 3, 2]) o.push(mk(s, z, r)); else o.push(mk(s, z, 0, k)); };
        if (!b[up]) { if (!caps || last) add(up); if (!caps && (s >> 3) === (t > 0 ? 6 : 1) && !b[up - 8 * t]) o.push(mk(s, up - 8 * t, 0, 3)); }
        for (const a of [-1, 1]) { if (x + a < 0 || x + a > 7) continue; const z = up + a; if (b[z] * t < 0) add(z); else if (z === P.e) o.push(mk(s, z, 0, 1)); }
      } else if (q === 2 || q === 6) {
        for (const z of q === 2 ? HOP[s] : STEP[s]) if (b[z] * t < 0 || !caps && !b[z]) o.push(mk(s, z));
        if (q === 6 && !caps) { const w = t > 0, r = w ? 56 : 0; if (s === r + 4 && !hit(b, s, -t)) { if (P.c & (w ? 1 : 4) && !b[r + 5] && !b[r + 6] && !hit(b, r + 5, -t)) o.push(mk(s, r + 6, 0, 2)); if (P.c & (w ? 2 : 8) && !b[r + 3] && !b[r + 2] && !b[r + 1] && !hit(b, r + 3, -t)) o.push(mk(s, r + 2, 0, 2)); } }
      } else for (let d = q === 3 ? 4 : 0, D = q === 4 ? 4 : 8; d < D; d++) for (const z of RAY[s][d]) { const c = b[z]; if (!c) { if (!caps) o.push(mk(s, z)); continue; } if (c * t < 0) o.push(mk(s, z)); break; }
    } return o;
  }
  const KEEP = Array(64).fill(15); KEEP[56] = 13; KEEP[63] = 14; KEEP[60] = 12; KEEP[0] = 7; KEEP[7] = 11; KEEP[4] = 3;
  function doIt(P, m) { // devuelve lo necesario para volver atrás
    const { b, t } = P, a = from(m), z = to(m), k = sort(m), u = { cap: b[z], c: P.c, e: P.e, h: P.h }, q = b[a];
    b[z] = promo(m) ? promo(m) * t : q; b[a] = 0; if (k === 1) b[z + 8 * t] = 0; if (k === 2) { const r = z > a ? a + 3 : a - 4; b[(a + z) / 2] = b[r]; b[r] = 0; }
    P.h = u.cap || q === t ? 0 : P.h + 1; P.c &= KEEP[a] & KEEP[z]; P.e = k === 3 ? (a + z) / 2 : -1; P.t = -t; return u;
  }
  function undo(P, m, u) { const { b } = P, t = -P.t, a = from(m), z = to(m), k = sort(m); b[a] = promo(m) ? t : b[z]; b[z] = u.cap; if (k === 1) b[z + 8 * t] = -t; if (k === 2) { const r = z > a ? a + 3 : a - 4; b[r] = b[(a + z) / 2]; b[(a + z) / 2] = 0; } P.c = u.c; P.e = u.e; P.h = u.h; P.t = t; }
  const check = (P, side = P.t) => hit(P.b, P.b.indexOf(6 * side), -side);
  const legal = P => moves(P).filter(m => { const u = doIt(P, m), ok = !check(P, -P.t); undo(P, m, u); return ok; });
  const key = P => { let e = -1; if (P.e >= 0) for (const a of [-1, 1]) { const s = P.e + 8 * P.t + a; if ((s >> 3) === (P.e + 8 * P.t) >> 3 && P.b[s] === P.t) e = P.e; } return P.b.map(q => '.PNBRQKpnbrqk'[q < 0 ? 6 - q : q]).join('') + P.t + ',' + P.c + ',' + e; };
  function thin(b) { const o = b.map((q, i) => [Math.abs(q), i]).filter(([q]) => q && q < 6 || false); if (!o.length) return true; if (o.length === 1) return o[0][0] === 2 || o[0][0] === 3; return o.every(([q, i]) => q === 3 && (i + (i >> 3)) % 2 === (o[0][1] + (o[0][1] >> 3)) % 2); }
  // '' sigue; 'mate', 'ahogado', 'material', 'repetida', 'cincuenta'
  function over(P, seen = {}) { if (!legal(P).length) return check(P) ? 'mate' : 'ahogado'; if (thin(P.b)) return 'material'; if (seen[key(P)] >= 3) return 'repetida'; return P.h >= 100 ? 'cincuenta' : ''; }

  const VAL = [0, 100, 320, 330, 500, 900, 0], T = s => s.trim().split(/\s+/).map(Number);
  const PST = [null,
    T('0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 0 20 20 0 0 0 5 -5 -10 0 0 -10 -5 5 5 10 10 -20 -20 10 10 5 0 0 0 0 0 0 0 0'),
    T('-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 10 15 15 10 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50'),
    T('-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 10 10 10 10 0 -10 -10 10 10 10 10 10 10 -10 -10 5 0 0 0 0 5 -10 -20 -10 -10 -10 -10 -10 -10 -20'),
    T('0 0 0 0 0 0 0 0 5 10 10 10 10 10 10 5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 5 5 0 0 0'),
    T('-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20'),
    T('-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 20 20 0 0 0 0 20 20 20 30 10 0 0 10 30 20')];
  const rim = s => Math.max(3 - s % 8, s % 8 - 4) + Math.max(3 - (s >> 3), (s >> 3) - 4);
  function rate(P) {
    const { b } = P; let s = 0, w = 0, l = 0, K = 0, k = 0;
    for (let i = 0; i < 64; i++) { const q = b[i]; if (!q) continue; if (q === 6) { K = i; continue; } if (q === -6) { k = i; continue; } if (q > 0) { s += VAL[q] + PST[q][i]; if (q > 1) w += VAL[q]; } else { s -= VAL[-q] + PST[-q][i ^ 56]; if (q < -1) l += VAL[-q]; } }
    if (l > 1300) s += PST[6][K]; else s += 20 - 8 * rim(K); if (w > 1300) s -= PST[6][k ^ 56]; else s -= 20 - 8 * rim(k);
    const near = 14 - Math.abs(K % 8 - k % 8) - Math.abs((K >> 3) - (k >> 3)); if (w >= 500 && !l) s += 12 * rim(k) + 5 * near; if (l >= 500 && !w) s -= 12 * rim(K) + 5 * near;
    return s * P.t;
  }
  const order = (P, l, kl) => { const v = l.map(m => { const c = Math.abs(P.b[to(m)]); return (c ? 1000 + VAL[c] - Math.abs(P.b[from(m)]) : 0) + (promo(m) === 5 ? 900 : 0) + (m === kl ? 500 : 0); }); return l.map((m, i) => i).sort((a, b) => v[b] - v[a]).map(i => l[i]); };
  function calm(P, lo, hi) { // sigue solo capturas, para no evaluar a mitad de un cambio de piezas
    if (!(++nodes & 511) && now() > stop) throw LATE; const s = rate(P); if (s >= hi) return s; if (s > lo) lo = s;
    for (const m of order(P, moves(P, true), 0)) { if (s + VAL[Math.abs(P.b[to(m)])] + 950 * !!promo(m) + 200 < lo && !sort(m)) continue; const u = doIt(P, m); if (check(P, -P.t)) { undo(P, m, u); continue; } let r; try { r = -calm(P, -hi, -lo); } finally { undo(P, m, u); } if (r > lo) { lo = r; if (lo >= hi) break; } } return lo;
  }
  const kills = [];
  function seek(P, d, lo, hi, ply) {
    if (P.h >= 100) return 0; const c = check(P); if (c) d++; if (d <= 0) return calm(P, lo, hi); if (!(++nodes & 511) && now() > stop) throw LATE;
    let any = false; for (const m of order(P, moves(P), kills[ply])) { const u = doIt(P, m); if (check(P, -P.t)) { undo(P, m, u); continue; } any = true; let r; try { r = -seek(P, d - 1, -hi, -lo, ply + 1); } finally { undo(P, m, u); } if (r > lo) { lo = r; if (lo >= hi) { if (!P.b[to(m)]) kills[ply] = m; break; } } }
    return any ? lo : c ? -30000 + ply : 0;
  }
  // d: profundidad; fuzz: ruido en centésimas de peón; quiet: si revisa los cambios de piezas
  const CH = [{ d: 0, fuzz: 420, slip: .22 }, { d: 1, fuzz: 230, slip: .1 }, { d: 1, fuzz: 110, slip: .04 }, { d: 2, fuzz: 130, slip: 0 }, null, { d: 2, fuzz: 20, slip: 0 }, { d: 3, fuzz: 10, slip: 0 }, { d: 12, fuzz: 0, slip: 0 }];
  function playC(P0, lv, seen = {}, rnd = Math.random, ms = 700) {
    const P = { ...P0, b: P0.b.slice() }, L = CH[lv]; let l = legal(P); if (rnd() < L.slip) return l[Math.floor(rnd() * l.length)];
    l = order(P, l, 0); stop = now() + ms; nodes = 0; let best = null;
    for (let d = L.d > 2 ? 1 : L.d; d <= L.d; d++) {
      const r = []; let lo = -1e6, late = false;
      for (const m of l) { const u = doIt(P, m); let s; try { s = L.d ? -seek(P, d - 1, -1e6, L.fuzz ? 1e6 : -lo + 1, 1) : legal(P).length ? -rate(P) : check(P) ? 30000 : 0; if (seen[key(P)] >= 2 || P.h >= 100 || thin(P.b)) s = 0; else if (seen[key(P)] && s > 0) s -= 60; } catch (e) { if (e !== LATE) throw e; late = true; } finally { undo(P, m, u); } if (late) break; r.push([m, s]); if (s > lo) lo = s; }
      if (late) { if (!best) best = r.length ? r : [[l[0], 0]]; else if (r.length && r[0][0] === best[0][0] && r.length > 1) { const z = r.slice().sort((a, b) => b[1] - a[1])[0]; if (z[1] > r[0][1]) best = [z]; } break; }
      best = r.sort((a, b) => b[1] - a[1]); l = best.map(q => q[0]); if (Math.abs(best[0][1]) > 29000) break;
    }
    if (best[0][1] > 29000 && lv) return best[0][0];
    let top = -1e9, pick = best[0][0]; for (const [m, s] of best) { const v = s + (rnd() + rnd() - 1) * L.fuzz; if (v > top) { top = v; pick = m; } } return pick;
  }

  /* ---------- Memorice: la IA recuerda cada carta vista con probabilidad `keep` y olvida un poco por turno ---------- */
  const MEMO = [.15, .3, .46, .6, null, .72, .84, .95];
  const memoSee = (v, i, lv, rnd = Math.random) => { if (rnd() < MEMO[lv]) v.k[i] = 1; };
  const memoFade = (v, lv, rnd = Math.random) => { for (const i in v.k) if (rnd() < (1 - MEMO[lv]) * .16) delete v.k[i]; };
  function memoPick(v, faces, lv, rnd = Math.random) { // una carta por vez; v.u lleva la que ya dio vuelta
    const free = range(faces.length).filter(i => !v.o[i] && !v.u.includes(i)), know = free.filter(i => v.k[i]), any = l => l[Math.floor(rnd() * l.length)];
    if (v.u.length) { const m = know.find(i => faces[i] === faces[v.u[0]]); if (m != null) return m; const n = free.filter(i => !v.k[i]); return any(n.length ? n : free); }
    for (const i of know) if (know.some(j => j !== i && faces[j] === faces[i])) return i;
    const n = free.filter(i => !v.k[i]); return any(n.length ? n : free);
  }

  /* ---------- Puntos y cajas: n por n cajas. Líneas: primero las horizontales, (n+1) filas de n; luego las verticales, n filas de n+1 ---------- */
  const NETS = {};
  function net(n) {
    if (NETS[n]) return NETS[n]; const H = (n + 1) * n, box = [], edge = range(2 * H).map(() => []);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const b = [y * n + x, (y + 1) * n + x, H + y * (n + 1) + x, H + y * (n + 1) + x + 1]; b.forEach(e => edge[e].push(box.length)); box.push(b); }
    let s = 12345; const r = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0; return NETS[n] = { n, H, N: 2 * H, box, edge, z: range(2 * H).map(() => [r() & 0x1fffff, r()]) };
  }
  const left = (g, e, b) => { let c = 0; for (const k of g.box[b]) if (!e[k]) c++; return c; };
  const closes = (g, e, k) => g.edge[k].filter(b => left(g, e, b) === 1); // cajas que cierra jugar k
  const gifts = (g, e, k) => { const f = e.slice(); f[k] = 1; let c = 0, m; while ((m = f.findIndex((v, i) => !v && closes(g, f, i).length)) >= 0) { c += closes(g, f, m).length; f[m] = 1; } return c; };
  function dotsSolve(g, e, seen, d) { // diferencia de cajas para quien juega
    if (!(++nodes & 255) && now() > stop) throw LATE;
    let h1 = 0, h2 = 0, any = false; for (let i = 0; i < g.N; i++) if (e[i]) { h1 ^= g.z[i][0]; h2 ^= g.z[i][1]; } else any = true; if (!any) return 0;
    const key = h1 * 4294967296 + (h2 >>> 0), got = seen.get(key); if (got !== undefined) return got;
    let best = -99; for (const k of dotsTry(g, e)) { const c = closes(g, e, k).length; e[k] = 1; let s; try { s = c ? c + dotsSolve(g, e, seen) : -dotsSolve(g, e, seen); } finally { e[k] = 0; } if (s > best) best = s; } seen.set(key, best); return best;
  }
  function dotsTry(g, e) { // si hay cajas por cerrar: tomar una, o ceder las dos últimas de la cadena para conservar el control
    for (let k = 0; k < g.N; k++) if (!e[k]) { const c = closes(g, e, k); if (!c.length) continue; if (c.length === 2) return [k]; const o = g.edge[k].find(b => !c.includes(b)); if (o == null || left(g, e, o) !== 2) return [k]; const z = g.box[o].find(q => !e[q] && q !== k), far = g.edge[z].find(b => b !== o); return far != null && left(g, e, far) === 1 || far != null && left(g, e, far) === 2 && false ? [k] : [k, z]; }
    const l = []; for (let k = 0; k < g.N; k++) if (!e[k]) l.push(k); return l;
  }
  const DOTS = [{ take: .55, safe: .2, look: 0 }, { take: .85, safe: .5, look: 0 }, { take: 1, safe: .8, look: 0 }, { take: 1, safe: 1, look: 0 }, null, { take: 1, safe: 1, look: 14 }, { take: 1, safe: 1, look: 22 }, { take: 1, safe: 1, look: 34 }];
  function playDots(e0, n, lv, rnd = Math.random, ms = 550) {
    const g = net(n), L = DOTS[lv], e = e0.map(v => v ? 1 : 0), free = range(g.N).filter(k => !e[k]), any = l => l[Math.floor(rnd() * l.length)], grab = free.filter(k => closes(g, e, k).length), safe = free.filter(k => !closes(g, e, k).length && g.edge[k].every(b => left(g, e, b) > 2));
    if (L.look >= free.length && !safe.length) { stop = now() + ms; nodes = 0; try { const seen = new Map(); let top = -99, o = []; for (const k of dotsTry(g, e)) { const c = closes(g, e, k).length; e[k] = 1; let s; try { s = c ? c + dotsSolve(g, e, seen) : -dotsSolve(g, e, seen); } finally { e[k] = 0; } if (s > top) { top = s; o = [k]; } else if (s === top) o.push(k); } return o[0]; } catch (x) { if (x !== LATE) throw x; } }
    if (grab.length && rnd() < L.take) return grab[0]; if (safe.length && rnd() < L.safe) return any(safe); if (lv < 3) return any(free);
    if (grab.length) return grab[0]; let top = 1e9, o = []; for (const k of free) { const c = gifts(g, e, k); if (c < top) { top = c; o = [k]; } else if (c === top) o.push(k); } return any(o);
  }

  /* ---------- Letras: tablero de 4 por 4, caminos por casillas vecinas sin repetir ---------- */
  const NEAR = range(16).map(i => range(16).filter(j => j !== i && Math.abs(i % 4 - j % 4) < 2 && Math.abs((i >> 2) - (j >> 2)) < 2));
  function trail(t, w) { // camino de una palabra, o null. Una casilla puede valer "qu"
    const go = (i, k, used) => { const c = t[i]; if (!w.startsWith(c, k)) return null; used.push(i); if (k + c.length === w.length) return used; for (const j of NEAR[i]) if (!used.includes(j)) { const r = go(j, k + c.length, used); if (r) return r; } used.pop(); return null; };
    for (let i = 0; i < 16; i++) { const r = go(i, 0, []); if (r) return r; } return null;
  }
  const bits = w => { let m = 0; for (const c of w) m |= 1 << (c === 'ñ' ? 26 : c.charCodeAt(0) - 97); return m; };
  function findAll(t, words) { const no = ~bits(t.join('')); return words.filter(w => !(w.m & no) && trail(t, w.w)).map(w => w.w); }
  const BAG = 'aaaaaaaaaaaaeeeeeeeeeeeeoooooooooiiiiiiuuuusssssssrrrrrrrnnnnnnlllllttttttddddccccmmmppbbghvyfzjñq';
  const shake = rnd => { for (;;) { const t = range(16).map(() => BAG[Math.floor(rnd() * BAG.length)]), v = t.filter(c => 'aeiou'.includes(c)).length; if (v < 6 || v > 9 || t.filter(c => c === 'q').length > 1) continue; return t.map(c => c === 'q' ? 'qu' : c); } };
  const wordPts = w => [0, 0, 0, 1, 1, 2, 3, 5][Math.min(7, w.length)];

  /* ---------- Reversi: 8 por 8, 1 y -1 ---------- */
  const revFlips = (b, i, p) => { const o = []; if (b[i]) return o; for (const r of RAY[i]) { let k = 0; while (k < r.length && b[r[k]] === -p) k++; if (k && k < r.length && b[r[k]] === p) for (let j = 0; j < k; j++) o.push(r[j]); } return o; };
  const revMoves = (b, p) => { const o = []; for (let i = 0; i < 64; i++) if (!b[i] && revFlips(b, i, p).length) o.push(i); return o; };
  const revStart = first => { const b = Array(64).fill(0); b[28] = b[35] = first; b[27] = b[36] = -first; return b; };
  const RW = T('120 -25 18 8 8 18 -25 120 -25 -45 -4 -4 -4 -4 -45 -25 18 -4 12 3 3 12 -4 18 8 -4 3 2 2 3 -4 8 8 -4 3 2 2 3 -4 8 18 -4 12 3 3 12 -4 18 -25 -45 -4 -4 -4 -4 -45 -25 120 -25 18 8 8 18 -25 120');
  const revDiff = (b, p) => { let s = 0; for (const q of b) s += q; return s * p; };
  function revRate(b, p) { let s = 0; for (let i = 0; i < 64; i++) if (b[i]) s += (RW[i] < 0 && b[RW[i] === -45 ? (i < 32 ? 0 : 56) + (i % 8 < 4 ? 0 : 7) : i] === b[i] && RW[i] === -45 ? 8 : RW[i]) * b[i]; return s * p + 9 * (revMoves(b, p).length - revMoves(b, -p).length); }
  function revDig(b, p, d, lo, hi, full) {
    if (!(++nodes & 63) && now() > stop) throw LATE; if (d <= 0 && !full) return revRate(b, p);
    const l = revMoves(b, p); if (!l.length) { if (!revMoves(b, -p).length) return revDiff(b, p) * 1000; return -revDig(b, -p, d - 1, -hi, -lo, full); }
    l.sort((x, y) => RW[y] - RW[x]); for (const i of l) { const f = revFlips(b, i, p); b[i] = p; for (const k of f) b[k] = p; let s; try { s = -revDig(b, -p, d - 1, -hi, -lo, full); } finally { b[i] = 0; for (const k of f) b[k] = -p; } if (s > lo) { lo = s; if (lo >= hi) break; } } return lo;
  }
  // bad: qué tan seguido elige a propósito su peor jugada, para que los primeros niveles se puedan ganar
  const REV = [{ d: 0, slip: 1, bad: .8 }, { d: 0, slip: 1, bad: .4 }, { d: 0, slip: .6, bad: .12 }, { d: 1, slip: .5 }, null, { d: 1, slip: .2 }, { d: 3, slip: .06, end: 6 }, { d: 12, slip: 0, end: 12 }];
  function playRev(b0, p, lv, rnd = Math.random, ms = 650) {
    const b = b0.slice(), L = REV[lv], l = revMoves(b, p).sort((x, y) => RW[y] - RW[x]); if (l.length < 2) return l[0] ?? -1; if (L.bad && rnd() < L.bad) return l.map(i => { const f = revFlips(b, i, p); b[i] = p; for (const k of f) b[k] = p; const s = revRate(b, p); b[i] = 0; for (const k of f) b[k] = -p; return [s + rnd(), i]; }).sort((x, y) => x[0] - y[0])[0][1]; if (rnd() < L.slip) return l[Math.floor(rnd() * l.length)];
    if (!L.d) return l.map(i => [revFlips(b, i, p).length + rnd(), i]).sort((x, y) => y[0] - x[0])[0][1]; // el que recién parte: come todo lo que puede
    const root = (d, full) => { let lo = -1e9, pick = l[0]; for (const i of l) { const f = revFlips(b, i, p); b[i] = p; for (const k of f) b[k] = p; let s; try { s = -revDig(b, -p, d - 1, -1e9, -lo, full); } finally { b[i] = 0; for (const k of f) b[k] = -p; } if (s > lo) { lo = s; pick = i; } } return pick; };
    const free = b.filter(q => !q).length; let best = l[0]; const t = now(); nodes = 0;
    try { for (let d = Math.min(2, L.d); d <= L.d; d++) { stop = t + (free <= L.end ? ms * .35 : ms); best = root(d, false); const k = l.indexOf(best); l.splice(k, 1); l.unshift(best); } } catch (e) { if (e !== LATE) throw e; }
    if (free <= (L.end || 0)) try { stop = now() + ms; best = root(99, true); } catch (e) { if (e !== LATE) throw e; } return best;
  }

  const fen = f => { const [a, t, c, e, h] = f.split(' '), b = []; for (const q of a.replace(/\//g, '')) if (q > '0' && q < '9') b.push(...Array(+q).fill(0)); else { const i = 'PNBRQK'.indexOf(q.toUpperCase()) + 1; b.push(q < 'a' ? i : -i); } return { b, t: t === 'w' ? 1 : -1, c: [...'KQkq'].reduce((s, k, i) => s + (c.includes(k) ? 1 << i : 0), 0), e: e === '-' ? -1 : 'abcdefgh'.indexOf(e[0]) + (8 - e[1]) * 8, h: +h || 0 }; };
  const perft = (P, d) => { if (!d) return 1; let n = 0; for (const m of moves(P)) { const u = doIt(P, m); if (!check(P, -P.t)) n += perft(P, d - 1); undo(P, m, u); } return n; };
  return { revFlips, revMoves, revStart, playRev, memoSee, memoFade, memoPick, net, left, closes, playDots, trail, bits, findAll, shake, wordPts, NEAR, land, four, play4, chess, legal, check, key, over, doIt, playC, from, to, promo, sort, fen, perft };
})();
if (typeof module !== 'undefined') module.exports = IA;
