/* Burbujas, Ladrillos y Carrera. Comparten la misma base: lienzo, pausa, contador y avisos */
function arena(ctx, o) {
  const b = ctx.board, cv = $h('canvas'), x = cv.getContext('2d'), strip = $h('div', 'strip hud'); b.className = 'board fresh blo vib drag'; b.style.setProperty('--w', o.w); b.style.setProperty('--h', o.h); b.tabIndex = 0; b.setAttribute('role', 'img'); strip.setAttribute('aria-hidden', 'true'); b.append(cv); if (o.below) { strip.classList.remove('hud'); ctx.controls.append(strip); } else b.append(strip);
  const out = o.hud.map(([a, c]) => { const e = $h('div'), s = $h('strong'); e.append(a ? a + ' ' : '', s, c ? ' ' + c : ''); strip.append(e); return s; });
  const A = { b, x, idle: true, over: false, dead: false, held: false, t: 0, pop: null, bits: [], shake: 0, hud: (...v) => v.forEach((q, i) => { if (out[i].textContent !== String(q)) out[i].textContent = q; }),
    at: e => { const r = b.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * o.w, (e.clientY - r.top) / r.height * o.h]; },
    note: s => { A.pop = { t: 0, s }; }, spark: (X, Y, c, n = 6, f = 3) => { if (calm()) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, m = f * (.4 + Math.random()); A.bits.push({ x: X, y: Y, u: Math.cos(a) * m, w: Math.sin(a) * m, c, t: 0 }); } },
    label: (s, X, Y, z, c, w = 800) => { x.save(); x.scale(.01, .01); x.font = `${w} ${z * 100}px Figtree,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X * 100, Y * 100); x.restore(); },
    stop() { A.dead = true; cancelAnimationFrame(raf); } };
  let raf = 0, last = performance.now();
  const buzz = n => { if (navigator.vibrate) try { navigator.vibrate(n); } catch {} }; A.buzz = buzz;
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; const stop = ctx.locked() && !A.over;
    if (stop) { if (!A.held) { A.held = true; if (typeof P !== 'undefined' && P?.paused) ctx.say('En pausa. Toca Pausa o la tecla P para seguir.', true); } if (o.freeze) { A.idle = true; o.freeze(); } } else if (A.held) { A.held = false; o.ask(); }
    if (!stop) { A.t += dt; o.tick(dt); A.bits = A.bits.filter(q => { q.t += dt; q.w += 9 * dt; q.x += q.u * dt; q.y += q.w * dt; return q.t < .6; }); if (A.pop && (A.pop.t += dt) > 1.1) A.pop = null; A.shake = Math.max(0, A.shake - dt * 3); }
    const D = devicePixelRatio || 1, w = Math.round(b.clientWidth * D), h = Math.round(b.clientHeight * D); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const z = w / o.w, j = calm() ? 0 : Math.sin(A.shake * 30) * A.shake * .12;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(z, 0, 0, h / o.h, j * z, 0); o.paint(x);
    for (const q of A.bits) { x.globalAlpha = Math.max(0, 1 - q.t * 1.7); x.fillStyle = q.c; x.beginPath(); x.arc(q.x, q.y, .1, 0, 7); x.fill(); } x.globalAlpha = 1;
    if (A.pop) { const s = A.pop.s, y = o.popY || o.h * .5; x.globalAlpha = Math.min(1, 2.6 - A.pop.t * 2.4); x.save(); x.scale(.01, .01); x.font = `800 ${o.w * 5.6}px Figtree,system-ui,sans-serif`; const tw = x.measureText(s).width / 100; x.restore(); x.fillStyle = '#ffe27d'; x.beginPath(); x.roundRect(o.w / 2 - tw / 2 - .4, y - .45, tw + .8, .9, .12); x.fill(); A.label(s, o.w / 2, y + .03, o.w * .056, '#0c2326'); x.globalAlpha = 1; }
  }
  raf = requestAnimationFrame(t => { last = t; loop(t); }); return A;
}
const isHC = () => document.documentElement.classList.contains('hc');
// Dos botones para mantener presionados; cambia(-1, 0, 1)
function twoKeys(ctx, name, cambia) { const ks = $h('div', 'keys two'); let on = 0; const set = w => { on = w; cambia(w); }; [[-1, 3, 'izquierda'], [1, 1, 'derecha']].forEach(([w, i, t]) => { const k = $h('button'); k.type = 'button'; k.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIDES[i][2]}</svg>`; k.setAttribute('aria-label', `${name} a la ${t}`); k.onpointerdown = e => { e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch {} set(w); }; k.onpointerup = k.onpointercancel = k.onlostpointercapture = () => { if (on === w) set(0); }; k.oncontextmenu = e => e.preventDefault(); k.onclick = e => { if (!e.detail) { set(w); setTimeout(() => { if (on === w) set(0); }, 160); } }; ks.append(k); }); ctx.controls.append(ks); return ks; }
const sideKey = e => ({ arrowleft: -1, a: -1, arrowright: 1, d: 1 })[e.key.toLowerCase()];

/* ---------- Burbujas ---------- */
const BB = {
  C: 10, H: .866, MAX: 12, X: 5.25, Y: 12.65, rows: [5, 6, 7, 8, 5, 8, 9, 9], cols: [3, 4, 4, 5, 5, 5, 6, 6], mix: [.5, .44, .38, .33, .4, .28, .26, .2], miss: [8, 7, 6, 6, 5, 5, 6, 4],
  make(r, d) { const n = BB.rows[d], k = BB.cols[d], g = []; for (let y = 0; y < n; y++) { g.push([]); for (let c = 0; c < BB.C; c++) { const near = [g[y][c - 1], g[y - 1]?.[c], g[y - 1]?.[c - 1]].filter(q => q >= 0); g[y].push(near.length && r() < BB.mix[d] ? near[E.ri(r, near.length)] : E.ri(r, k)); } } return { g, k, d, seed: E.ri(r, 1e9), ink: E.shuffle(r, E.range(6)) }; },
  init(p) { const v = { g: p.g.map(q => q.slice()), par: 0, top: 0, m: 0, s: 0, sc: 0, q: [0, 0] }; v.q = [BB.pick(p, v, 0), BB.pick(p, v, 1)]; return v; },
  alive: v => [...new Set(v.g.flat().filter(q => q >= 0))], pick(p, v, n) { const a = BB.alive(v).sort((x, y) => x - y); return a.length ? a[E.ri(E.rng(p.seed + ':n' + n), a.length)] : 0; },
  pos: (v, r, c) => [c + .5 + ((r + v.par) % 2 ? .5 : 0), .5 + (r + v.top) * BB.H],
  near: (v, r, c) => { const k = (r + v.par) % 2 ? 0 : -1; return [[r, c - 1], [r, c + 1], [r - 1, c + k], [r - 1, c + k + 1], [r + 1, c + k], [r + 1, c + k + 1]].filter(([a, b]) => a >= 0 && b >= 0 && b < BB.C); },
  // Recorrido del tiro: puntos de quiebre y casilla donde queda
  trace(v, a) {
    let x = BB.X, y = BB.Y, u = Math.sin(a) * .06; const w = -Math.cos(a) * .06, path = [[x, y]], all = []; v.g.forEach((q, r) => q.forEach((k, c) => { if (k >= 0) all.push(BB.pos(v, r, c)); }));
    for (let n = 0; n < 1500; n++) { x += u; y += w; if (x < .5 || x > BB.C) { x = x < .5 ? 1 - x : 2 * BB.C - x; u = -u; path.push([x, y]); } if (y <= .5 + v.top * BB.H || all.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < .74)) break; }
    path.push([x, y]); let best = null, m = 9; const at = (r, c) => v.g[r]?.[c] ?? -1; for (let r = 0; r <= v.g.length; r++) for (let c = 0; c < BB.C; c++) { if (at(r, c) >= 0 || r && !BB.near(v, r, c).some(([a, b]) => at(a, b) >= 0)) continue; const [X, Y] = BB.pos(v, r, c), e = Math.hypot(X - x, Y - y); if (e < m) { m = e; best = [r, c]; } }
    return { path, cell: best };
  },
  shoot(p, v, t, k = v.q[0]) {
    const [r, c] = t.cell; while (v.g.length <= r) v.g.push(Array(BB.C).fill(-1)); v.g[r][c] = k; const at = (a, b) => v.g[a]?.[b] ?? -1, flood = (s, ok) => { const seen = new Set(s.map(String)), q = s.slice(); for (let h = 0; h < q.length; h++) for (const z of BB.near(v, ...q[h])) if (!seen.has(String(z)) && ok(at(...z))) { seen.add(String(z)); q.push(z); } return q; };
    const same = flood([[r, c]], z => z === k), o = { pop: [], fall: [], down: false }; const take = l => l.map(([a, b]) => { const z = { k: v.g[a][b], at: BB.pos(v, a, b) }; v.g[a][b] = -1; return z; });
    if (same.length > 2) { o.pop = take(same); const held = new Set(flood(E.range(BB.C).filter(b => at(0, b) >= 0).map(b => [0, b]), z => z >= 0).map(String)), loose = []; v.g.forEach((q, a) => q.forEach((z, b) => { if (z >= 0 && !held.has(`${a},${b}`)) loose.push([a, b]); })); o.fall = take(loose); v.sc += o.pop.length + o.fall.length * 2; } else v.m++;
    while (v.g.length && v.g[v.g.length - 1].every(z => z < 0)) v.g.pop(); v.s++; const end = p.d === 4;
    if (end ? v.s % Math.max(3, 6 - (v.s / 40 | 0)) === 0 || v.g.length < 3 : v.m >= BB.miss[p.d]) { v.m = 0; o.down = true; if (end) { const q = E.rng(p.seed + ':f' + v.s), row = []; for (let b = 0; b < BB.C; b++) row.push(b && q() < .5 ? row[b - 1] : E.ri(q, p.k)); v.g.unshift(row); v.par ^= 1; } else v.top++; }
    o.won = !end && !v.g.length; const live = BB.alive(v); v.q = [v.q[1], BB.pick(p, v, v.s + 1)]; if (live.length && !live.includes(v.q[0])) v.q[0] = BB.pick(p, v, v.s + 7e5); o.lost = v.g.some((q, a) => a + v.top >= BB.MAX && q.some(z => z >= 0)); return o;
  },
  // Mejor ángulo para la burbuja de turno, mirando un solo tiro
  best(p, v, k, N = 45) { let b = null, m = -1e9; const seen = new Set(); for (let i = -N; i <= N; i++) { const a = i / N * 1.3, t = BB.trace(v, a); if (!t.cell || seen.has(String(t.cell))) continue; seen.add(String(t.cell)); const z = JSON.parse(JSON.stringify(v)), o = BB.shoot(p, z, t, k), pal = BB.near(v, ...t.cell).filter(([x, y]) => (v.g[x]?.[y] ?? -1) === k).length, s = o.pop.length * 3 + o.fall.length * 5 + pal * 2 - t.cell[0] * .3 - (o.lost ? 1e3 : 0) + (o.won ? 1e3 : 0) - Math.abs(a) * .1; if (s > m) { m = s; b = { a, o, s }; } } return b; }
};
Object.assign(GAMES, { burbujas: {
  name: 'Burbujas', color: '#a9c8ff', desc: 'Apunta y junta tres del mismo color hasta vaciar el techo.',
  subs: ['5 filas, 3 colores', '6 filas, 4 colores', '7 filas, 4 colores', '8 filas, 5 colores', 'Por puntaje, siguen bajando filas', '8 filas, el techo baja antes', '9 filas, 6 colores', '9 filas, techo muy apurado'], extra: 'Sin fin',
  how: ['Arrastra para apuntar y suelta para disparar. También puedes tocar directo donde quieras lanzar.', 'Tres o más del mismo color explotan, y lo que queda colgando se cae. La burbuja puede rebotar en los lados.', 'Cada ciertos tiros sin explotar, el techo baja. Si cruzan la línea, pierdes.', 'Cambiar usa la burbuja siguiente. Teclado: flechas, Enter para lanzar y C para cambiar.'],
  make: (r, d) => BB.make(r, d), init: p => BB.init(p),
  mount(ctx) {
    const { p, d } = ctx, V = () => ctx.v, hue = k => INKS[CUPS[p.ink[k]]][0], many = k => CUPN[CUPS[p.ink[k]]][0]; let a = 0, aim = false, shot = null, gone = [], key = 0, view = null, ride = 0, load = 1, flash = 0, glow = null;
    const A = arena(ctx, { w: 10.5, h: 13.6, popY: 9.6, below: true, hud: d === 4 ? [['', 'puntos']] : [['Quedan'], ['Techo baja en']], ask, tick, paint });
    function ask() { ctx.say('Arrastra para apuntar y suelta para lanzar.', true); }
    function side() { const v = V(), n = v.g.flat().filter(z => z >= 0).length; if (d === 4) A.hud(v.sc); else A.hud(n, BB.miss[d] - v.m); A.b.setAttribute('aria-label', `Burbujas: quedan ${n}. Tienes una ${many(v.q[0])}, sigue una ${many(v.q[1])}${d === 4 ? `. ${v.sc} puntos` : `. El techo baja en ${BB.miss[d] - v.m} tiros sin explotar`}`); }
    const lim = z => Math.max(-1.36, Math.min(1.36, z)), busy = () => ctx.locked() || A.over || shot;
    function fire() { if (busy()) return; const t = BB.trace(V(), a); if (!t.cell) return; let l = 0; for (let i = 1; i < t.path.length; i++) l += Math.hypot(t.path[i][0] - t.path[i - 1][0], t.path[i][1] - t.path[i - 1][1]); shot = { t, l, z: 0, k: V().q[0] }; load = 0; glow = null; snd(2, .05); }
    function swap() { if (busy()) return; ctx.push(); V().q.reverse(); load = 0; snd(4, .05); side(); ctx.save(); }
    function hit() {
      const s = shot, v = V(), was = BB.pos(v, ...s.t.cell); shot = null; ctx.push(); const o = BB.shoot(p, v, s.t); side();
      o.pop.forEach((q, i) => { A.spark(...q.at, hue(q.k), 4, 2.6); if (i < 7) setTimeout(() => { if (!A.dead) snd(2 + i, .05); }, i * 38); }); o.fall.forEach(q => gone.push({ ...q, t: 0, u: (Math.random() - .5) * 2 }));
      if (!o.pop.length) snd(0, .07); else A.buzz(10); if (o.fall.length > 2) A.note(`Cayeron ${o.fall.length}`); if (o.down) { ride = 1; snd(-4, .07); if (d !== 4) ctx.say('El techo bajó.'); } flash = 1;
      if (o.won) { A.over = true; ctx.say('Techo despejado.', true); setTimeout(() => { if (!A.dead) ctx.win(A.b); }, calm() ? 0 : 750); return; }
      if (o.lost) { A.over = true; A.shake = 1; snd(-5, .1); ctx.say('Cruzaron la línea.', true); const n = v.g.flat().filter(z => z >= 0).length, all = p.g.flat().length; setTimeout(() => { if (!A.dead) d === 4 ? ctx.win(A.b, { score: v.sc }) : ctx.lose({ m: Math.max(0, all - n), text: `Te quedaron ${n} burbujas` }); }, calm() ? 0 : 900); return; }
      ctx.save();
    }
    function tick(dt) { if (key && !shot) a = lim(a + key * dt * 1.1); load = Math.min(1, load + dt * 5); ride = Math.max(0, ride - dt * 4); flash = Math.max(0, flash - dt * 5); gone = gone.filter(q => (q.t += dt) < .8); if (shot) { shot.z += dt * (calm() ? 400 : 25); if (shot.z >= shot.l) hit(); } }
    function ball(x, k, X, Y, r = .48) { x.fillStyle = hue(k); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); if (isHC()) { x.strokeStyle = '#fff'; x.lineWidth = .05; x.stroke(); } x.fillStyle = 'rgb(255 255 255/.5)'; x.beginPath(); x.ellipse(X - r * .36, Y - r * .46, r * .26, r * .15, -.6, 0, 7); x.fill(); x.fillStyle = 'rgb(12 35 38/.72)'; mark(x, p.ink[k], X, Y + r * .06, r * .36); }
    function paint(x) {
      const v = V(), up = calm() ? 0 : ride * BB.H; x.save(); x.translate(0, -up);
      if (v.top) { x.fillStyle = '#2b5f66'; x.fillRect(0, -1, 10.5, 1 + v.top * BB.H); x.fillStyle = '#3d7a80'; x.fillRect(0, v.top * BB.H - .1, 10.5, .1); }
      v.g.forEach((q, r) => q.forEach((k, c) => { if (k >= 0) ball(x, k, ...BB.pos(v, r, c)); })); x.restore();
      for (const q of gone) { x.globalAlpha = Math.max(0, 1 - q.t * 1.2); ball(x, q.k, q.at[0] + q.u * q.t, q.at[1] + 14 * q.t * q.t); } x.globalAlpha = 1;
      const Y = .5 + (BB.MAX - .5) * BB.H; x.strokeStyle = '#ff8f86'; x.lineWidth = .06; x.setLineDash([.28, .2]); x.beginPath(); x.moveTo(0, Y); x.lineTo(10.5, Y); x.stroke(); x.setLineDash([]);
      if (!shot && !A.over) { const t = BB.trace(v, a), dots = aim || key || glow ? 60 : 15; let n = 0, off = .9; x.fillStyle = '#e9f5f1'; for (let i = 1; i < t.path.length && n < dots; i++) { const [X, Z] = t.path[i - 1], [U, W] = t.path[i], l = Math.hypot(U - X, W - Z); for (; off < l && n < dots; off += .48, n++) { x.globalAlpha = Math.max(.15, .85 - n / dots * .7); x.beginPath(); x.arc(X + (U - X) * off / l, Z + (W - Z) * off / l, .07, 0, 7); x.fill(); } off -= l; } x.globalAlpha = 1; if ((aim || key || glow) && t.cell) { x.strokeStyle = '#fff'; x.lineWidth = .06; x.beginPath(); x.arc(...BB.pos(v, ...t.cell), .42, 0, 7); x.stroke(); } }
      x.fillStyle = '#1d4a51'; x.beginPath(); x.arc(BB.X, BB.Y + .2, .95, 0, 7); x.fill(); x.save(); x.translate(BB.X, BB.Y); x.rotate(a); x.fillStyle = '#3d7a80'; x.beginPath(); x.moveTo(-.3, -.62); x.lineTo(0, -1.1); x.lineTo(.3, -.62); x.fill(); x.restore();
      if (shot) { let z = shot.z, c = shot.t.path; for (let i = 1; i < c.length; i++) { const l = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); if (z <= l || i === c.length - 1) { const k = Math.min(1, z / (l || 1)); ball(x, shot.k, c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k); break; } z -= l; } ball(x, v.q[1], 3.2, 12.95, .34); }
      else { const k = calm() ? 1 : load; ball(x, v.q[0], 3.2 + (BB.X - 3.2) * k, 12.95 + (BB.Y - 12.95) * k, .34 + .14 * k); ball(x, v.q[1], 3.2, 12.95, .34 * k); } A.label('Sigue', 2.05, 12.98, .46, '#b9d3d0', 500);
    }
    const look = e => { const [X, Y] = A.at(e); a = lim(Math.atan2(X - BB.X, Math.max(.3, BB.Y - Y))); glow = null; };
    A.b.addEventListener('pointerdown', e => { if (e.button || busy()) return; const [X, Y] = A.at(e); if (Y > 12.2 && X < 4) return swap(); try { A.b.setPointerCapture(e.pointerId); } catch {} aim = true; look(e); });
    A.b.addEventListener('pointermove', e => { if (aim || e.pointerType === 'mouse' && !busy()) look(e); }); A.b.addEventListener('pointerup', e => { if (!aim) return; aim = false; const [, Y] = A.at(e); if (Y > 12.4) return ctx.say('Apunta hacia arriba para lanzar.'); look(e); fire(); }); A.b.addEventListener('pointercancel', () => { aim = false; });
    const free = e => { if (sideKey(e) === key) key = 0; }; document.addEventListener('keyup', free); ctx.tool('swap', 'Cambiar', swap); side(); ask();
    return { draw() { shot = null; gone = []; load = 1; side(); }, destroy() { A.stop(); document.removeEventListener('keyup', free); }, hint() { if (busy()) return; const v = V(), one = BB.best(p, v, v.q[0]), two = BB.best(p, v, v.q[1]); if (!one) return; if (two && two.o.pop.length && !one.o.pop.length) { swap(); a = two.a; } else a = one.a; glow = 1; A.b.focus({ preventScroll: true }); const o = BB.trace(v, a); ctx.say(one.o.pop.length || two?.o.pop.length ? 'Apunté al mejor tiro. Lanza con Enter o toca ahí.' : 'Ninguna explota ahora. Este deja bien ubicada la burbuja.'); return o; },
      key(e) { const w = sideKey(e), k = e.key.toLowerCase(); if (w && !busy()) { key = w; return true; } if (k === 'c') { swap(); return true; } if ([' ', 'Enter', 'ArrowUp'].includes(e.key)) { if (!e.repeat) fire(); return true; } return false; } };
  }
},

/* ---------- Ladrillos ---------- */
ladrillos: {
  name: 'Ladrillos', color: '#ffb3a7', desc: 'Rebota la pelota y rompe todo el muro.',
  subs: ['4 filas, pelota lenta', '5 filas', '6 filas, algunos duros', '7 filas, más rápida', 'Por puntaje, muro tras muro', '7 filas, paleta más corta', '8 filas, más duros', '9 filas, muy rápida'], extra: 'Sin fin',
  rows: [4, 5, 6, 7, 5, 7, 8, 9], speed: [6, 6.8, 7.5, 8.2, 7, 8.8, 9.4, 10], wide: [2.7, 2.45, 2.25, 2.1, 2.3, 1.95, 1.85, 1.75], hard: [0, .06, .14, .18, .1, .24, .3, .34],
  how: ['Desliza el dedo para mover la paleta y suelta para lanzar la pelota. También sirven los botones y las flechas.', 'Según dónde pegue en la paleta, la pelota sale más inclinada.', 'Los ladrillos con doble borde necesitan dos golpes. Tienes 3 vidas.', 'Atrapa lo que cae: paleta más ancha, tres pelotas o una vida. P pausa.'],
  make: (r, d) => ({ d, seed: E.ri(r, 1e9) }), init(p) { return { b: GAMES.ladrillos.wall(p, 0), h: 3, sc: 0, n: 0 }; },
  wall(p, n) { // 8 columnas, con dibujo simétrico
    const me = GAMES.ladrillos, r = E.rng(p.seed + ':w' + n), R = Math.min(9, me.rows[p.d] + (p.d === 4 ? Math.min(3, n / 2 | 0) : 0)), kind = E.ri(r, 7), hard = me.hard[p.d] + (p.d === 4 ? Math.min(.25, n * .04) : 0), o = [];
    for (let y = 0; y < R; y++) { const half = []; for (let c = 0; c < 4; c++) { const on = [true, (c + y) % 2 === 0 || y % 3 === 0, c >= 3 - y % 4, c !== (y % 2 ? 1 : 3), c + y >= 2 && c - y >= 4 - R - 1, y % 2 === 0 || c === 0 || c === 3, c !== 2][kind]; half.push(on ? r() < hard ? 2 : 1 : 0); } o.push(...half, ...half.slice().reverse()); } return o;
  },
  mount(ctx) {
    const { p, d } = ctx, me = GAMES.ladrillos, V = () => ctx.v, W = 10, H = 12.6, BW = 1.25, BH = .56, TOP = 1.35, PY = 11.55, R = .17, TONE = ['#ff8f86', '#ffb45c', '#ffd95e', '#9fe08f', '#7fdccb', '#8fc4ff', '#b9a5ff', '#ff9fd0', '#ffb3a0'];
    let px = W / 2, to = null, key = 0, balls = [], drops = [], wide = 0, stuck = true, combo = 0, quiet = 0, hits = [], lastX = px;
    const A = arena(ctx, { w: W, h: H, popY: 8.6, hud: [d === 4 ? ['', 'puntos'] : ['Quedan'], ['Vidas']], ask, tick, paint, freeze() { key = 0; } });
    const size = () => me.wide[d] * (wide > 0 ? 1.55 : 1), pace = () => me.speed[d] + (d === 4 ? Math.min(3, V().n * .35) : 0), left = () => V().b.reduce((a, q) => a + (q > 0), 0), box = i => [(i % 8) * BW, TOP + (i >> 3) * BH];
    function ask() { ctx.say(stuck ? 'Mueve la paleta y suelta para lanzar.' : 'Rompe todos los ladrillos.', true); }
    function side() { const v = V(); A.hud(d === 4 ? v.sc : left(), v.h); A.b.setAttribute('aria-label', `Ladrillos: quedan ${left()}, ${v.h} ${v.h === 1 ? 'vida' : 'vidas'}${d === 4 ? `, ${v.sc} puntos` : ''}`); }
    function serve() { stuck = true; balls = [{ x: px, y: PY - R - .02, u: 0, w: 0, r: [] }]; drops = []; wide = 0; combo = 0; quiet = 0; ask(); }
    function launch() { if (!stuck || ctx.locked() || A.over) return; stuck = false; const a = (Math.random() < .5 ? -1 : 1) * (.25 + Math.random() * .3), s = pace(); balls[0].u = Math.sin(a) * s; balls[0].w = -Math.cos(a) * s; snd(4, .06); ask(); }
    function smash(i, q) {
      const v = V(), [X, Y] = box(i); v.b[i]--; combo++; quiet = 0; hits.push({ i, t: 0 }); snd(Math.min(14, 1 + combo), .05); if (v.b[i] > 0) return side(); A.spark(X + BW / 2, Y + BH / 2, TONE[(i >> 3) % 9], 6); v.sc += 1 + Math.min(4, combo / 4 | 0);
      const g = E.rng(p.seed + ':d' + v.n + ':' + i); if (g() < .14 && left()) { const k = g(); drops.push({ x: X + BW / 2, y: Y, k: k < .45 ? 0 : k < .86 ? 1 : 2 }); } side();
      if (!left()) { if (d === 4) { v.n++; v.b = me.wall(p, v.n); v.sc += 20; A.note(`Muro ${v.n + 1}`); [4, 7, 11].forEach((k, j) => setTimeout(() => snd(k, .08), j * 80)); serve(); side(); ctx.save(); } else { A.over = true; ctx.say('Muro derribado.', true); setTimeout(() => { if (!A.dead) ctx.win(A.b); }, calm() ? 0 : 600); } } else if (combo % 5 === 0) ctx.save();
    }
    function fly(q, dt) {
      const v = V(), n = Math.ceil(Math.hypot(q.u, q.w) * dt / .09); for (let k = 0; k < n && !A.over && !stuck; k++) {
        q.x += q.u * dt / n; q.y += q.w * dt / n; if (q.x < R) { q.x = R; q.u = Math.abs(q.u); } if (q.x > W - R) { q.x = W - R; q.u = -Math.abs(q.u); } if (q.y < R + .95) { q.y = R + .95; q.w = Math.abs(q.w); }
        const s = size() / 2; if (q.w > 0 && q.y > PY - R && q.y < PY + .35 && Math.abs(q.x - px) < s + R * .8) { const f = Math.max(-1, Math.min(1, (q.x - px) / s)), sp = pace(); let a = f * 1.02; const few = v.b.map((z, i) => z > 0 ? i : -1).filter(i => i >= 0); if (few.length < 4) { const [X, Y] = box(few[0]), g = Math.atan2(X + BW / 2 - q.x, q.y - Y); a = a * .55 + Math.max(-1, Math.min(1, g)) * .45; } /* al final ayuda un poco a apuntar */ q.u = Math.sin(a) * sp; q.w = -Math.cos(a) * sp; q.y = PY - R; combo = 0; quiet = 0; snd(0, .06); A.hitP = 1; }
        const r0 = Math.floor((q.y - R - TOP) / BH), r1 = Math.floor((q.y + R - TOP) / BH); let done = false; for (let r = Math.max(0, r0); r <= r1 && !done; r++) for (let c = Math.max(0, Math.floor((q.x - R) / BW)); c <= Math.min(7, Math.floor((q.x + R) / BW)) && !done; c++) { const i = r * 8 + c; if (!(v.b[i] > 0)) continue; const [X, Y] = box(i), dx = q.x - Math.max(X, Math.min(X + BW, q.x)), dy = q.y - Math.max(Y, Math.min(Y + BH, q.y)); if (dx * dx + dy * dy > R * R) continue; const ox = Math.min(q.x + R - X, X + BW - q.x + R), oy = Math.min(q.y + R - Y, Y + BH - q.y + R); if (ox < oy) { q.u = Math.abs(q.u) * (q.x < X + BW / 2 ? -1 : 1); q.x += Math.sign(q.u) * ox; } else { q.w = Math.abs(q.w) * (q.y < Y + BH / 2 ? -1 : 1); q.y += Math.sign(q.w) * oy; } done = true; smash(i, q); }
        const sp = Math.hypot(q.u, q.w); if (sp && Math.abs(q.w) < sp * .22) { q.w = (q.w < 0 ? -1 : 1) * sp * .24; q.u = Math.sign(q.u) * Math.sqrt(sp * sp - q.w * q.w); }
      }
    }
    function tick(dt) {
      const v = V(); lastX = px; if (key) { px += key * 11 * dt; to = null; } if (to != null) px += Math.max(-40 * dt, Math.min(40 * dt, to - px)); const s = size() / 2; px = Math.max(s, Math.min(W - s, px)); A.hitP = Math.max(0, (A.hitP || 0) - dt * 6); hits = hits.filter(q => (q.t += dt) < .15);
      if (A.over) return; if (stuck) { balls[0].x = px; balls[0].y = PY - R - .02; return; } wide = Math.max(0, wide - dt); quiet += dt; if (quiet > 9) { quiet = 0; balls.forEach(q => { const a = Math.atan2(q.u, -q.w) + .35, z = pace(); q.u = Math.sin(a) * z; q.w = -Math.cos(a) * z; }); }
      for (const q of balls.slice()) { q.r.push([q.x, q.y]); if (q.r.length > 8) q.r.shift(); fly(q, dt); if (stuck || A.over) return; } balls = balls.filter(q => q.y < H + .5);
      drops = drops.filter(q => { q.y += 3.1 * dt; if (q.y > PY - .3 && q.y < PY + .5 && Math.abs(q.x - px) < s + .4) { snd(8, .08); A.buzz(8); if (q.k === 0) { wide = 14; A.note('Paleta ancha'); } else if (q.k === 1) { const z = balls[0]; if (z) for (const a of [-.45, .45]) { const c = Math.cos(a), n = Math.sin(a); balls.push({ x: z.x, y: z.y, u: z.u * c - z.w * n, w: z.u * n + z.w * c, r: [] }); } A.note('Tres pelotas'); } else { v.h = Math.min(5, v.h + 1); A.note('Una vida más'); side(); } return false; } return q.y < H + .5; });
      if (!balls.length) { v.h--; side(); A.shake = 1; A.buzz(30); snd(-4, .1); if (v.h > 0) { serve(); ctx.say(`Se cayó. Te ${v.h === 1 ? 'queda 1 vida' : `quedan ${v.h} vidas`}.`); ctx.save(); } else { A.over = true; ctx.say('Sin vidas.', true); const n = left(); setTimeout(() => { if (!A.dead) d === 4 ? ctx.win(A.b, { score: v.sc }) : ctx.lose({ m: me.wall(p, 0).filter(Boolean).length - n, text: `Te ${n === 1 ? 'quedó 1 ladrillo' : `quedaron ${n} ladrillos`}` }); }, calm() ? 0 : 700); } }
    }
    function paint(x) {
      const v = V(); v.b.forEach((q, i) => { if (!q) return; const [X, Y] = box(i), lit = hits.some(z => z.i === i); x.fillStyle = lit ? '#fff' : TONE[(i >> 3) % 9]; x.beginPath(); x.roundRect(X + .045, Y + .045, BW - .09, BH - .09, .08); x.fill(); if (q > 1) { x.strokeStyle = '#0c2326'; x.lineWidth = .07; x.beginPath(); x.roundRect(X + .15, Y + .14, BW - .3, BH - .28, .04); x.stroke(); } if (isHC()) { x.strokeStyle = '#fff'; x.lineWidth = .04; x.strokeRect(X + .05, Y + .05, BW - .1, BH - .1); } });
      for (const q of drops) { x.fillStyle = ['#ffe27d', '#8fc4ff', '#ff9fd0'][q.k]; x.beginPath(); x.roundRect(q.x - .48, q.y - .24, .96, .48, .12); x.fill(); x.fillStyle = '#0c2326'; x.strokeStyle = '#0c2326'; x.lineWidth = .07; x.beginPath(); if (q.k === 0) { x.moveTo(q.x - .3, q.y); x.lineTo(q.x + .3, q.y); x.moveTo(q.x - .18, q.y - .11); x.lineTo(q.x - .3, q.y); x.lineTo(q.x - .18, q.y + .11); x.moveTo(q.x + .18, q.y - .11); x.lineTo(q.x + .3, q.y); x.lineTo(q.x + .18, q.y + .11); x.stroke(); } else if (q.k === 1) { for (const k of [-.24, 0, .24]) { x.moveTo(q.x + k + .08, q.y); x.arc(q.x + k, q.y, .08, 0, 7); } x.fill(); } else { x.moveTo(q.x - .14, q.y); x.lineTo(q.x + .14, q.y); x.moveTo(q.x, q.y - .14); x.lineTo(q.x, q.y + .14); x.stroke(); } }
      const s = size(), dip = calm() ? 0 : A.hitP * .07; x.fillStyle = '#e9f5f1'; x.beginPath(); x.roundRect(px - s / 2, PY + dip, s, .34, .1); x.fill(); x.fillStyle = '#ff8f86'; x.fillRect(px - s / 2 + .28, PY + dip, .16, .34); x.fillRect(px + s / 2 - .44, PY + dip, .16, .34); if (wide > 0 && wide < 3 && Math.sin(A.t * 14) > 0) { x.strokeStyle = '#ffe27d'; x.lineWidth = .06; x.strokeRect(px - s / 2, PY + dip, s, .34); }
      for (const q of balls) { if (!calm() && !stuck) q.r.forEach(([X, Y], i) => { x.globalAlpha = i / 20; x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(X, Y, R * (.4 + i / 14), 0, 7); x.fill(); }); x.globalAlpha = 1; x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(q.x, q.y, R + .02, 0, 7); x.fill(); }
    }
    const ks = twoKeys(ctx, 'Mover', w => { key = w; if (w) to = null; }); let hold = false, off = 0;
    A.b.addEventListener('pointerdown', e => { if (e.button || ctx.locked()) return; try { A.b.setPointerCapture(e.pointerId); } catch {} hold = true; const X = A.at(e)[0]; off = e.pointerType === 'mouse' || Math.abs(X - px) > size() ? 0 : px - X; to = X + off; }); A.b.addEventListener('pointermove', e => { if (hold || e.pointerType === 'mouse' && !ctx.locked()) to = A.at(e)[0] + off; }); A.b.addEventListener('pointerup', () => { if (hold) launch(); hold = false; off = 0; }); A.b.addEventListener('pointercancel', () => { hold = false; });
    const go = $h('button', '', 'Lanzar'); go.type = 'button'; go.onclick = launch; ks.classList.replace('two', 'tri'); ks.insertBefore(go, ks.lastChild);
    const free = e => { if (sideKey(e) === key) key = 0; }; document.addEventListener('keyup', free); serve(); side();
    if (typeof window !== 'undefined') A.test = () => ({ px, balls, stuck, launch, set: q => { to = q; } }); ctx.test = A.test;
    return { noHint: true, noUndo: true, pausable: true, draw: side, destroy() { A.stop(); document.removeEventListener('keyup', free); }, key(e) { const w = sideKey(e); if (w) { key = w; return true; } if ([' ', 'Enter', 'ArrowUp'].includes(e.key)) { if (!e.repeat) launch(); return true; } return false; } };
  }
} });
