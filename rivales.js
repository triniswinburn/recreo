/* Contra la IA: Cuatro en línea, Ajedrez, Memorice, Puntos y cajas, Reversi y Letras. Las reglas y el rival están en ia.js.
   Figuras de ajedrez adaptadas de Material Design Icons (pictogrammers.com), licencia Apache 2.0. */
const CHESSMEN = ['', 'M19 22H5V20H19V22M16 18H8L10.180 10H8V8H10.720L10.790 7.740C10.100 7.440 9.550 6.890 9.250 6.200C8.580 4.680 9.270 2.910 10.790 2.250C12.310 1.580 14.080 2.270 14.740 3.790C15.410 5.310 14.720 7.070 13.200 7.740L13.270 8H16V10H13.820L16 18Z',
  'M19,22H5V20H19V22M13,2C11.750,2 10.580,2.620 9.890,3.660L7,8L9,10L11.060,8.630C11.500,8.320 12.140,8.440 12.450,8.900C12.800,9.590 12.690,10.300 12.220,10.770L7.420,15.570C6.870,16.130 6.870,17.030 7.430,17.580C7.690,17.840 8.050,18 8.420,18H17V6A4,4 0 0,0 13,2Z',
  'M19,22H5V20H19V22M17.160,8.260C18.220,9.630 18.860,11.280 19,13C19,15.760 15.870,18 12,18C8.130,18 5,15.760 5,13C5,10.620 7.330,6.390 10.460,5.270C10.160,4.910 10,4.460 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.460 13.840,4.910 13.540,5.270C14.400,5.600 15.180,6.100 15.840,6.740L11.290,11.290L12.710,12.710L17.160,8.260Z',
  'M5,20H19V22H5V20M17,2V5H15V2H13V5H11V2H9V5H7V2H5V8H7V18H17V8H19V2H17Z',
  'M18,3A2,2 0 0,1 20,5C20,5.810 19.500,6.500 18.830,6.820L17,13.150V18H7V13.150L5.170,6.820C4.500,6.500 4,5.810 4,5A2,2 0 0,1 6,3A2,2 0 0,1 8,5C8,5.500 7.820,5.950 7.500,6.300L10.300,9.350L10.830,5.620C10.330,5.260 10,4.670 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.670 13.670,5.260 13.170,5.620L13.700,9.350L16.470,6.290C16.180,5.940 16,5.500 16,5A2,2 0 0,1 18,3M5,20H19V22H5V20Z',
  'M19,22H5V20H19V22M17,10C15.580,10 14.260,10.770 13.550,12H13V7H16V5H13V2H11V5H8V7H11V12H10.450C9.350,10.090 6.900,9.430 5,10.540C3.070,11.640 2.420,14.090 3.500,16C4.240,17.240 5.570,18 7,18H17A4,4 0 0,0 21,14A4,4 0 0,0 17,10Z'];
const manArt = q => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CHESSMEN[Math.abs(q)]}" fill="${q > 0 ? '#fff' : '#0c2326'}" stroke="${q > 0 ? '#0c2326' : '#fff'}" stroke-width="${q > 0 ? 1.3 : .9}" stroke-linejoin="round" paint-order="stroke"/></svg>`;
// Quien parte se alterna partida por partida
const turnOf = (g, d) => (S.g[g]?.[d]?.r || []).length % 2 ? -1 : 1;

Object.assign(GAMES, { cuatro: {
  name: 'Cuatro en línea', color: '#ffc58f', vs: true, desc: 'Junta cuatro fichas seguidas antes que la IA.',
  subs: ['Se distrae seguido', 'Se le pasan jugadas', 'Ya te bloquea', 'Mira 4 jugadas adelante', , 'Mira 6 jugadas adelante', 'Mira 8 jugadas adelante', 'No regala nada'],
  how: ['Toca una columna y tu ficha cae hasta el fondo.', 'Gana quien junta cuatro seguidas: en fila, en columna o en diagonal.', 'Tus fichas son las amarillas lisas. Las de la IA son rojas con un anillo.', 'Parten una vez cada quien. Teclado: flechas y Enter.'],
  make: (r, d) => ({ first: turnOf('cuatro', d) }), init: p => ({ b: Array(42).fill(0), t: p.first, l: -1 }),
  mount(ctx) {
    const { d } = ctx, b = ctx.board, V = () => ctx.v; let els = [], job = 0, dead = false, done = false;
    const G = grid(ctx, 7, 6, 'cua', { tap: i => mine(i % 7) }); b.setAttribute('aria-label', 'Cuatro en línea, 7 columnas');
    b.addEventListener('pointerover', e => { const i = G.cells.indexOf(e.target.closest('.c')); G.cells.forEach((c, k) => c.classList.toggle('col', i >= 0 && k % 7 === i % 7 && !V().b[k])); }); b.addEventListener('pointerleave', () => G.cells.forEach(c => c.classList.remove('col')));
    const chip = (i, who) => { const e = $h('div', 'fi' + (who < 0 ? ' ia' : '')); e.style.setProperty('--x', i % 7); e.style.setProperty('--y', (i / 7) | 0); b.append(e); return e; };
    const names = () => G.cells.forEach((c, i) => c.setAttribute('aria-label', `Columna ${i % 7 + 1}, fila ${((i / 7) | 0) + 1}: ${['vacía', 'tu ficha', 'ficha de la IA'][V().b[i] < 0 ? 2 : V().b[i]]}`));
    function draw() { clearTimeout(job); els.forEach(e => e.remove()); els = []; V().b.forEach((q, i) => { if (q) els[i] = chip(i, q); }); els[V().l]?.classList.add('last'); names(); next(); }
    function put(c, who) {
      const v = V(), i = IA.land(v.b, c); v.b[i] = who; v.t = -who; els[v.l]?.classList.remove('last'); v.l = i; const e = els[i] = chip(i, who), y = (i / 7) | 0; e.classList.add('last'); names();
      if (!calm()) e.animate([{ transform: `translateY(-${(y + 1) * 100}%)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .72, easing: 'ease-out' }, { transform: 'translateY(-9%)', offset: .86, easing: 'ease-in' }, { transform: 'none' }], { duration: 230 + y * 55 });
      setTimeout(() => { if (!dead) snd(who > 0 ? 4 : 1, .08); }, calm() ? 0 : 150 + y * 40);
      const l = IA.four(v.b, i), full = v.b.every(Boolean); if (!l && !full) { ctx.save(); return next(); }
      done = true; ctx.say(l ? who > 0 ? '¡Cuatro en línea!' : 'La IA juntó cuatro.' : 'Se llenó el tablero.', true); if (l) setTimeout(() => l.forEach((k, n) => { els[k]?.classList.add('won'); els[k]?.style.setProperty('--k', n); }), calm() ? 0 : 480);
      setTimeout(() => ctx.end(l ? who : 0, e), calm() ? 0 : 1500);
    }
    function next() { if (done) return; if (V().t > 0) return ctx.say(V().l < 0 ? 'Partes tú. Elige una columna.' : `La IA jugó en la columna ${V().l % 7 + 1}. Te toca.`, true); ctx.say(V().l < 0 ? 'Parte la IA.' : 'La IA está pensando.', true); job = setTimeout(() => { if (!dead) put(IA.play4(V().b, -1, d), -1); }, calm() ? 250 : 750); }
    function mine(c) { if (done || V().t < 0) return; if (IA.land(V().b, c) < 0) { snd(-3, .05); ctx.say('Esa columna está llena.'); return replay(b, 'nudge'); } ctx.push(); ctx.say(''); put(c, 1); }
    draw();
    return { draw, destroy() { dead = true; clearTimeout(job); }, hint() { if (done || V().t < 0) return; const c = IA.play4(V().b, 1, 7), i = IA.land(V().b, c); G.flash(i); ctx.say(`Te conviene la columna ${c + 1}.`); G.focus(i); } };
  }
}, ajedrez: {
  name: 'Ajedrez', color: '#a9d3cd', vs: true, desc: 'Dale jaque mate al rey de la IA.',
  subs: ['Regala piezas', 'Se equivoca harto', 'Se equivoca a veces', 'Cuida sus piezas', , 'Juega ordenado', 'Mira 3 jugadas adelante', 'Lo mejor que puede'],
  how: ['Toca una pieza y verás a dónde puede ir. También puedes arrastrarla.', 'Gana quien deja al rey rival atacado y sin salida: eso es jaque mate.', 'Enroque: mueve el rey dos casillas hacia la torre.', 'Las blancas parten, y te tocan una partida por medio. Teclado: flechas y Enter.'],
  make: (r, d) => ({ me: turnOf('ajedrez', d) }), init: () => ({ P: IA.chess(), n: {}, l: [] }),
  mount(ctx) {
    const { p, d } = ctx, me = p.me, b = ctx.board, V = () => ctx.v, at = i => me > 0 ? i : 63 - i, NAME = ['', 'peón', 'caballo', 'alfil', 'torre', 'dama', 'rey'];
    const sq = s => 'abcdefgh'[s % 8] + (8 - (s >> 3)); let els = [], sel = -1, can = [], job = 0, dead = false, done = false, from = -1, was = -1, ox = 0, oy = 0;
    const G = grid(ctx, 8, 8, 'aje', { tap: i => tap(at(i)), start: (i, e) => { from = at(i); was = sel; ox = e.clientX; oy = e.clientY; if (mine(from) && !goes(from).length) pick(from); },
      move: (_, e) => { const t = els[from]; if (!t || sel !== from) return; const x = e.clientX - ox, y = e.clientY - oy; if (Math.hypot(x, y) < 6) return; t.classList.add('hold'); t.style.setProperty('--dx', x + 'px'); t.style.setProperty('--dy', y + 'px'); },
      end: i => { const t = els[from]; if (t) { t.classList.remove('hold'); t.style.setProperty('--dx', '0px'); t.style.setProperty('--dy', '0px'); } if (i < 0) return; const z = at(i); if (z === from) { if (!mine(z) || goes(z).length) tap(z); else if (was === z) pick(-1); } else if (sel === from && goes(z).length) play(z); } });
    b.setAttribute('aria-label', `Tablero de ajedrez, juegas con ${me > 0 ? 'blancas' : 'negras'}`);
    G.cells.forEach((c, i) => { const s = at(i); if ((s + (s >> 3)) % 2) c.classList.add('d'); const tag = (k, t) => { const e = $h('small', k, t); e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--x', i % 8); e.style.setProperty('--y', i >> 3); b.append(e); }; if (i % 8 === 0) tag('rk', 8 - (s >> 3)); if (i > 55) tag('fl', 'abcdefgh'[s % 8]); });
    const bag = $h('div', 'bag'), mineB = $h('div'), hers = $h('div'); bag.append(mineB, hers); ctx.controls.append(bag);
    const mine = s => V().P.b[s] * me > 0, goes = z => can.filter(m => IA.to(m) === z);
    const place = (e, s) => { const i = at(s); e.style.setProperty('--x', i % 8); e.style.setProperty('--y', i >> 3); };
    const man = (q, s) => { const e = $h('div', 'pz'); e.innerHTML = manArt(q); place(e, s); b.append(e); return e; };
    function marks() {
      const { P, l } = V(), k = IA.check(P) ? P.b.indexOf(6 * P.t) : -1;
      G.cells.forEach((c, i) => { const s = at(i), q = P.b[s], t = goes(s).length; c.classList.toggle('sel', s === sel); c.classList.toggle('to', !!t); c.classList.toggle('eat', !!t && !!q); c.classList.toggle('last', l.includes(s)); c.classList.toggle('chk', s === k); c.setAttribute('aria-label', `${sq(s)}: ${q ? NAME[Math.abs(q)] + (q * me > 0 ? ' tuyo' : ' de la IA') : 'vacía'}${s === sel ? ', elegida' : ''}${t ? ', puedes ir aquí' : ''}${s === k ? ', en jaque' : ''}`); });
      const lost = who => [5, 4, 3, 2, 1].flatMap(t => Array(Math.max(0, [0, 8, 2, 2, 2, 1][t] - P.b.filter(q => q === t * who).length)).fill(t * who)), fill = (e, t, a) => { e.innerHTML = `<span>${t}</span>` + (a.length ? `<div aria-label="${a.map(q => NAME[Math.abs(q)]).join(', ')}" role="img">${a.map(manArt).join('')}</div>` : '<span>nada aún</span>'); };
      fill(mineB, 'Comiste', lost(-me)); fill(hers, 'Te comieron', lost(me));
    }
    function draw() { clearTimeout(job); els.forEach(e => e?.remove()); els = V().P.b.map((q, s) => q ? man(q, s) : null); sel = -1; can = []; marks(); next(); }
    function pick(s) { sel = s; can = s < 0 ? [] : IA.legal(V().P).filter(m => IA.from(m) === s); marks(); if (s >= 0) { snd(3, .04); if (!can.length) { replay(els[s].firstChild, 'shake'); ctx.say(IA.check(V().P) ? 'Estás en jaque: esa pieza no puede ayudar a tu rey.' : 'Esa pieza no puede moverse ahora.'); sel = -1; marks(); } } }
    function tap(s) { if (done || V().P.t !== me) return; if (sel >= 0 && goes(s).length) return play(s); pick(mine(s) && s !== sel ? s : -1); }
    function play(z) { if (done || V().P.t !== me) return; const o = goes(z); if (o.length === 1) return go(o[0]); ctx.ask('¿En qué se convierte tu peón?', [5, 4, 3, 2].map(t => [NAME[t][0].toUpperCase() + NAME[t].slice(1), () => go(o.find(m => IA.promo(m) === t))])); }
    function go(m) {
      const v = V(), { P } = v, a = IA.from(m), z = IA.to(m), k = IA.sort(m), t = P.t, who = Math.abs(P.b[a]), x = k === 1 ? z + 8 * t : z, eaten = els[x]; if (t === me) ctx.push(); sel = -1; can = [];
      if (eaten) { els[x] = null; eaten.classList.add('out'); setTimeout(() => eaten.remove(), 260); } const e = els[a]; els[a] = null; els[z] = e; e.style.zIndex = 4; place(e, z); setTimeout(() => { e.style.zIndex = ''; if (IA.promo(m)) e.innerHTML = manArt(IA.promo(m) * t); }, calm() ? 0 : 260);
      if (k === 2) { const r = z > a ? a + 3 : a - 4, h = (a + z) / 2; els[h] = els[r]; els[r] = null; place(els[h], h); }
      IA.doIt(P, m); v.l = [a, z]; const key = IA.key(P); v.n[key] = (v.n[key] || 0) + 1; const chk = IA.check(P), why = IA.over(P, v.n); snd(eaten ? 6 : t === me ? 4 : 1, .08); if (chk) setTimeout(() => snd(8, .08), 120); marks();
      const said = k === 2 ? 'hizo enroque' : `movió ${NAME[who]} a ${sq(z)}`;
      if (!why) { ctx.save(); return next(t !== me ? `La IA ${said}. ${chk ? 'Estás en jaque.' : 'Te toca.'}` : ''); }
      done = true; const res = why === 'mate' ? t * me : 0, T = { mate: res > 0 ? '¡Jaque mate!' : `La IA ${said}. Jaque mate.`, ahogado: 'Tablas: no quedan jugadas legales y no hay jaque.', material: 'Tablas: no quedan piezas para dar mate.', repetida: 'Tablas: la posición se repitió tres veces.', cincuenta: 'Tablas: 50 jugadas sin capturas ni peones.' }[why];
      ctx.say(T, true); setTimeout(() => ctx.end(res, G.cells[at(z)], { note: res ? '' : T + ' ' }), calm() ? 0 : 1500);
    }
    function next(t) { if (done) return; const { P, n, l } = V(); if (P.t === me) return ctx.say(t || (l.length ? IA.check(P) ? 'Estás en jaque.' : 'Te toca.' : 'Juegas con blancas. Partes tú.'), true); ctx.say(l.length ? 'La IA está pensando.' : 'Juegas con negras. Parte la IA.', true); job = setTimeout(() => { if (!dead) go(IA.playC(P, d, n)); }, calm() ? 250 : 620); }
    draw();
    return { draw, destroy() { dead = true; clearTimeout(job); }, hint() { if (done || V().P.t !== me) return; const m = IA.playC(V().P, 7, V().n, Math.random, 600), a = IA.from(m), z = IA.to(m); pick(a); G.flash(at(z)); ctx.say(IA.sort(m) === 2 ? 'Te conviene hacer enroque.' : `Te conviene ${NAME[Math.abs(V().P.b[a])]} a ${sq(z)}.`); G.focus(at(z)); }, key(e) { if (e.key === 'Escape' && sel >= 0) { pick(-1); return true; } return false; } };
  }
} });

/* Marcador compartido: tú y la IA, con quien le toca marcado */
function score(ctx) {
  const e = $h('div', 'duel'), A = $h('div'), B = $h('div', 'ia'); [[A, 'Tú'], [B, 'IA']].forEach(([d, t]) => d.append($h('i'), $h('span', '', t), $h('strong', '', 0))); e.append(A, B); ctx.controls.prepend(e);
  return (a, b, turn) => { [[A, a], [B, b]].forEach(([d, n]) => { const s = d.lastChild; if (s.textContent !== String(n)) { s.textContent = n; replay(s, 'tap'); } }); A.classList.toggle('on', turn > 0); B.classList.toggle('on', turn < 0); };
}
const sumUp = (a, b, what) => `Tú ${a}, IA ${b}${what ? ' ' + what : ''}. `;

/* Dibujos adaptados de Material Design Icons, licencia Apache 2.0 */
const TONES = ['#ffb3a0', '#ffe08a', '#a9e8c4', '#a4d8ff', '#d3bfff', '#ffb8dc', '#d5ea7f', '#8fe0dc', '#ffb45c', '#94a4ff', '#ff9aa8'];
const FACES = [
  ['gato', 'M12,8L10.67,8.09C9.81,7.07 7.4,4.5 5,4.5C5,4.5 3.03,7.46 4.96,11.41C4.41,12.24 4.07,12.67 4,13.66L2.07,13.95L2.28,14.93L4.04,14.67L4.18,15.38L2.61,16.32L3.08,17.21L4.53,16.32C5.68,18.76 8.59,20 12,20C15.41,20 18.32,18.76 19.47,16.32L20.92,17.21L21.39,16.32L19.82,15.38L19.96,14.67L21.72,14.93L21.93,13.95L20,13.66C19.93,12.67 19.59,12.24 19.04,11.41C20.97,7.46 19,4.5 19,4.5C16.6,4.5 14.19,7.07 13.33,8.09L12,8M9,11A1,1 0 0,1 10,12A1,1 0 0,1 9,13A1,1 0 0,1 8,12A1,1 0 0,1 9,11M15,11A1,1 0 0,1 16,12A1,1 0 0,1 15,13A1,1 0 0,1 14,12A1,1 0 0,1 15,11M11,14H13L12.3,15.39C12.5,16.03 13.06,16.5 13.75,16.5A1.5,1.5 0 0,0 15.25,15H15.75A2,2 0 0,1 13.75,17C13,17 12.35,16.59 12,16V16H12C11.65,16.59 11,17 10.25,17A2,2 0 0,1 8.25,15H8.75A1.5,1.5 0 0,0 10.25,16.5C10.94,16.5 11.5,16.03 11.7,15.39L11,14Z'],
  ['perro', 'M18,4C16.29,4 15.25,4.33 14.65,4.61C13.88,4.23 13,4 12,4C11,4 10.12,4.23 9.35,4.61C8.75,4.33 7.71,4 6,4C3,4 1,12 1,14C1,14.83 2.32,15.59 4.14,15.9C4.78,18.14 7.8,19.85 11.5,20V15.72C10.91,15.35 10,14.68 10,14C10,13 12,13 12,13C12,13 14,13 14,14C14,14.68 13.09,15.35 12.5,15.72V20C16.2,19.85 19.22,18.14 19.86,15.9C21.68,15.59 23,14.83 23,14C23,12 21,4 18,4M4.15,13.87C3.65,13.75 3.26,13.61 3,13.5C3.25,10.73 5.2,6.4 6.05,6C6.59,6 7,6.06 7.37,6.11C5.27,8.42 4.44,12.04 4.15,13.87M9,12A1,1 0 0,1 8,11C8,10.46 8.45,10 9,10A1,1 0 0,1 10,11C10,11.56 9.55,12 9,12M15,12A1,1 0 0,1 14,11C14,10.46 14.45,10 15,10A1,1 0 0,1 16,11C16,11.56 15.55,12 15,12M19.85,13.87C19.56,12.04 18.73,8.42 16.63,6.11C17,6.06 17.41,6 17.95,6C18.8,6.4 20.75,10.73 21,13.5C20.75,13.61 20.36,13.75 19.85,13.87Z'],
  ['pez', 'M12,20L12.76,17C9.5,16.79 6.59,15.4 5.75,13.58C5.66,14.06 5.53,14.5 5.33,14.83C4.67,16 3.33,16 2,16C3.1,16 3.5,14.43 3.5,12.5C3.5,10.57 3.1,9 2,9C3.33,9 4.67,9 5.33,10.17C5.53,10.5 5.66,10.94 5.75,11.42C6.4,10 8.32,8.85 10.66,8.32L9,5C11,5 13,5 14.33,5.67C15.46,6.23 16.11,7.27 16.69,8.38C19.61,9.08 22,10.66 22,12.5C22,14.38 19.5,16 16.5,16.66C15.67,17.76 14.86,18.78 14.17,19.33C13.33,20 12.67,20 12,20M17,11A1,1 0 0,0 16,12A1,1 0 0,0 17,13A1,1 0 0,0 18,12A1,1 0 0,0 17,11Z'],
  ['pato', 'M8.5,5A1.5,1.5 0 0,0 7,6.5A1.5,1.5 0 0,0 8.5,8A1.5,1.5 0 0,0 10,6.5A1.5,1.5 0 0,0 8.5,5M10,2A5,5 0 0,1 15,7C15,8.7 14.15,10.2 12.86,11.1C14.44,11.25 16.22,11.61 18,12.5C21,14 22,12 22,12C22,12 21,21 15,21H9C9,21 4,21 4,16C4,13 7,12 6,10C2,10 2,6.5 2,6.5C3,7 4.24,7 5,6.65C5.19,4.05 7.36,2 10,2Z'],
  ['conejo', 'M18.05,21L15.32,16.26C15.32,14.53 14.25,13.42 12.95,13.42C12.05,13.42 11.27,13.92 10.87,14.66C11.2,14.47 11.59,14.37 12,14.37C13.3,14.37 14.36,15.43 14.36,16.73C14.36,18.04 13.31,19.11 12,19.11H15.3V21H6.79C6.55,21 6.3,20.91 6.12,20.72C5.75,20.35 5.75,19.75 6.12,19.38V19.38L6.62,18.88C6.28,18.73 6,18.5 5.72,18.26C5.5,18.76 5,19.11 4.42,19.11C3.64,19.11 3,18.47 3,17.68C3,16.9 3.64,16.26 4.42,16.26L4.89,16.34V14.37C4.89,11.75 7,9.63 9.63,9.63H9.65C11.77,9.64 13.42,10.47 13.42,9.16C13.42,8.23 13.62,7.86 13.96,7.34C13.23,7 12.4,6.79 11.53,6.79C11,6.79 10.58,6.37 10.58,5.84C10.58,5.41 10.86,5.05 11.25,4.93L10.58,4.89C10.06,4.89 9.63,4.47 9.63,3.95C9.63,3.42 10.06,3 10.58,3H11.53C13.63,3 15.47,4.15 16.46,5.85L16.74,5.84C17.45,5.84 18.11,6.07 18.65,6.45L19.1,6.83C21.27,8.78 21,10.1 21,10.11C21,11.39 19.94,12.44 18.65,12.44L18.16,12.39V12.47C18.16,13.58 17.68,14.57 16.93,15.27L20.24,21H18.05M18.16,7.74C17.63,7.74 17.21,8.16 17.21,8.68C17.21,9.21 17.63,9.63 18.16,9.63C18.68,9.63 19.11,9.21 19.11,8.68C19.11,8.16 18.68,7.74 18.16,7.74Z'],
  ['tortuga', 'M8.47,5.95C8.95,5.67 9.47,5.44 10,5.28V4C10,2.9 10.87,2 11.97,1.97C13.13,2 14,2.9 14,4V5.28C14.53,5.45 15.05,5.67 15.53,5.95L13.93,8.07H10.07L8.47,5.95M19,12C19,12.5 18.95,12.95 18.86,13.4L16.33,12.62L15.14,8.96L16.74,6.85C17.17,7.25 17.55,7.7 17.88,8.2C18.67,8.13 19.43,8.25 20.11,8.59C21.14,9.12 21.84,10.13 22,11.28L19,11.64C19,11.76 19,11.88 19,12M5,12C5,11.88 5,11.76 5,11.65L2,11.28C2.16,10.13 2.86,9.12 3.89,8.59C4.57,8.25 5.34,8.13 6.08,8.26C6.41,7.75 6.79,7.28 7.24,6.87L8.86,8.95L7.67,12.62L5.14,13.4C5.05,12.95 5,12.5 5,12M10.24,9.57H13.76L14.85,12.93L12,15L9.15,12.93L10.24,9.57M8.13,14.05L11.25,16.31V18.96C10.68,18.9 10.13,18.77 9.62,18.58L8.39,21.34C7.33,20.87 6.57,19.9 6.37,18.76C6.23,18 6.35,17.24 6.69,16.56C6.24,16.04 5.87,15.46 5.59,14.82L8.13,14.05M15.87,14.05L18.41,14.82C18.13,15.46 17.76,16.04 17.31,16.56C17.65,17.24 17.77,18 17.64,18.76C17.43,19.9 16.67,20.87 15.61,21.34L14.39,18.58C13.86,18.77 13.33,18.94 12.75,19V16.31L15.87,14.05Z'],
  ['mariposa', 'M13 21H11V6L9.03 3.97L10 3L12 5L14 3L15 4L13 6V21M7 6C4.24 6 2 8.24 2 11C2 12.64 2.79 14.09 4 15H4V17C4 19.21 5.79 21 8 21C8.72 21 9.39 20.81 9.97 20.5L10 20.46V7C9.16 6.37 8.13 6 7 6M6.5 12.5L5 11L6.5 9.5L8 11L6.5 12.5M22 11C22 8.24 19.76 6 17 6C15.88 6 14.85 6.37 14 7L14 7V20.46C14.59 20.81 15.27 21 16 21C18.21 21 20 19.21 20 17V15H20C21.21 14.09 22 12.64 22 11M17.5 12.5L16 11L17.5 9.5L19 11L17.5 12.5Z'],
  ['abeja', 'M17.4 9C17 7.8 16.2 7 15 6.5V5H14V6.4H13.6C12.5 6.4 11.6 6.8 10.8 7.6L10.4 8L9 7.5C8.7 7.4 8.4 7.3 8 7.3C7.4 7.3 6.8 7.5 6.3 7.9C5.7 8.3 5.4 8.8 5.2 9.3C5 10 5 10.6 5.2 11.3C5.5 12 5.8 12.5 6.3 12.8C5.9 14.3 6.2 15.6 7.3 16.7C8.1 17.5 9 17.9 10.1 17.9C10.6 17.9 10.9 17.9 11.2 17.8C11.8 18.6 12.6 19.1 13.6 19.1C13.9 19.1 14.3 19.1 14.6 19C15.2 18.8 15.6 18.4 16 17.9C16.4 17.3 16.6 16.8 16.6 16.2C16.6 15.8 16.6 15.5 16.5 15.2L16 13.6L16.6 13.2C17.4 12.4 17.8 11.3 17.7 10.1H19V9H17.4M7.7 11.3C7.1 11 6.9 10.6 7.1 10C7.3 9.4 7.7 9.2 8.3 9.4L11.5 10.6C9.9 11.4 8.7 11.6 7.7 11.3M14 16.9C13.4 17.1 13 16.9 12.7 16.3C12.4 15.3 12.6 14.1 13.4 12.5L14.6 15.6C14.8 16.3 14.6 16.7 14 16.9M15.2 11.6L14.6 10V9.9L14.3 9.6H14.2L12.6 9C13 8.7 13.4 8.5 13.9 8.5C14.4 8.5 14.9 8.7 15.3 9.1C15.7 9.5 15.9 9.9 15.9 10.4C15.7 10.7 15.5 11.2 15.2 11.6Z'],
  ['caracol', 'M20.31 8.03L21.24 4.95C21.67 4.85 22 4.47 22 4C22 3.45 21.55 3 21 3S20 3.45 20 4C20 4.26 20.11 4.5 20.27 4.68L19.5 7.26L18.73 4.68C18.89 4.5 19 4.26 19 4C19 3.45 18.55 3 18 3S17 3.45 17 4C17 4.47 17.33 4.85 17.76 4.95L18.69 8.03C17.73 8.18 17 9 17 10V12.25C15.65 9.16 12.63 7 9.11 7C5.19 7 2 10.26 2 14.26C2 16.1 2.82 17.75 4.1 18.85L2.88 19C2.38 19.06 2 19.5 2 20C2 20.55 2.45 21 3 21L19.12 21C20.16 21 21 20.16 21 19.12V11.72C21.6 11.38 22 10.74 22 10C22 9 21.27 8.18 20.31 8.03M15.6 17.41L12.07 17.86C12.5 17.1 12.8 16.21 12.8 15.26C12.8 12.94 10.95 11.06 8.67 11.06C8.14 11.06 7.62 11.18 7.14 11.41C6.65 11.66 6.44 12.26 6.69 12.75C6.93 13.25 7.53 13.45 8.03 13.21C8.23 13.11 8.45 13.06 8.67 13.06C9.85 13.06 10.8 14.04 10.8 15.26C10.8 16.92 9.5 18.27 7.89 18.27C5.75 18.27 4 16.47 4 14.26C4 11.36 6.29 9 9.11 9C12.77 9 15.75 12.06 15.75 15.82C15.75 16.36 15.69 16.89 15.6 17.41Z'],
  ['búho', 'M12,16C12.56,16.84 13.31,17.53 14.2,18L12,20.2L9.8,18C10.69,17.53 11.45,16.84 12,16M17,11.2A2,2 0 0,0 15,13.2A2,2 0 0,0 17,15.2A2,2 0 0,0 19,13.2C19,12.09 18.1,11.2 17,11.2M7,11.2A2,2 0 0,0 5,13.2A2,2 0 0,0 7,15.2A2,2 0 0,0 9,13.2C9,12.09 8.1,11.2 7,11.2M17,8.7A4,4 0 0,1 21,12.7A4,4 0 0,1 17,16.7A4,4 0 0,1 13,12.7A4,4 0 0,1 17,8.7M7,8.7A4,4 0 0,1 11,12.7A4,4 0 0,1 7,16.7A4,4 0 0,1 3,12.7A4,4 0 0,1 7,8.7M2.24,1C4,4.7 2.73,7.46 1.55,10.2C1.19,11 1,11.83 1,12.7A6,6 0 0,0 7,18.7C7.21,18.69 7.42,18.68 7.63,18.65L10.59,21.61L12,23L13.41,21.61L16.37,18.65C16.58,18.68 16.79,18.69 17,18.7A6,6 0 0,0 23,12.7C23,11.83 22.81,11 22.45,10.2C21.27,7.46 20,4.7 21.76,1C19.12,3.06 15.36,4.69 12,4.7C8.64,4.69 4.88,3.06 2.24,1Z'],
  ['pingüino', 'M19,16C19,17.72 18.37,19.3 17.34,20.5C17.75,20.89 18,21.41 18,22H6C6,21.41 6.25,20.89 6.66,20.5C5.63,19.3 5,17.72 5,16H3C3,14.75 3.57,13.64 4.46,12.91L4.47,12.89C6,11.81 7,10 7,8V7A5,5 0 0,1 12,2A5,5 0 0,1 17,7V8C17,10 18,11.81 19.53,12.89L19.54,12.91C20.43,13.64 21,14.75 21,16H19M16,16A4,4 0 0,0 12,12A4,4 0 0,0 8,16A4,4 0 0,0 12,20A4,4 0 0,0 16,16M10,9L12,10.5L14,9L12,7.5L10,9M10,5A1,1 0 0,0 9,6A1,1 0 0,0 10,7A1,1 0 0,0 11,6A1,1 0 0,0 10,5M14,5A1,1 0 0,0 13,6A1,1 0 0,0 14,7A1,1 0 0,0 15,6A1,1 0 0,0 14,5Z'],
  ['elefante', 'M19.5,15.5A0.5,0.5 0 0,1 19,16A0.5,0.5 0 0,1 18.5,15.5V8.5C18.5,6.57 16.43,5 14.5,5H6A4,4 0 0,0 2,9V19H6V15H11V19H15V14.5A0.5,0.5 0 0,1 15.5,14A0.5,0.5 0 0,1 16,14.5V16A3,3 0 0,0 19,19A3,3 0 0,0 22,16V14H19.5V15.5Z'],
  ['tulipán', 'M3,13A9,9 0 0,0 12,22A9,9 0 0,0 3,13M12,22A9,9 0 0,0 21,13A9,9 0 0,0 12,22M18,3V8A6,6 0 0,1 12,14A6,6 0 0,1 6,8V3C6.74,3 7.47,3.12 8.16,3.39C8.71,3.62 9.2,3.96 9.61,4.39L12,2L14.39,4.39C14.8,3.96 15.29,3.62 15.84,3.39C16.53,3.12 17.26,3 18,3Z'],
  ['pino', 'M10,21V18H3L8,13H5L10,8H7L12,3L17,8H14L19,13H16L21,18H14V21H10Z'],
  ['champiñón', 'M12,2A10,10 0 0,1 22,12A2,2 0 0,1 20,14H4A2,2 0 0,1 2,12A10,10 0 0,1 12,2M12,8A2,2 0 0,0 14,6A2,2 0 0,0 12,4A2,2 0 0,0 10,6A2,2 0 0,0 12,8M17,12A2,2 0 0,0 19,10A2,2 0 0,0 17,8A2,2 0 0,0 15,10A2,2 0 0,0 17,12M7,12A2,2 0 0,0 9,10A2,2 0 0,0 7,8A2,2 0 0,0 5,10A2,2 0 0,0 7,12M15,15L16.27,19.45L16.35,20C16.35,21.1 15.45,22 14.35,22H9.65A2,2 0 0,1 7.65,20L7.73,19.45L9,15H15Z'],
  ['cactus', 'M14,16V21H10V18H9A3,3 0 0,1 6,15V12A1,1 0 0,1 7,11A1,1 0 0,1 8,12V15C8,15.56 8.45,16 9,16H10V6A2,2 0 0,1 12,4A2,2 0 0,1 14,6V14H15A1,1 0 0,0 16,13V11A1,1 0 0,1 17,10A1,1 0 0,1 18,11V13A3,3 0 0,1 15,16H14Z'],
  ['corazón', 'M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z'],
  ['estrella', 'M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z'],
  ['paraguas', 'M12,2A9,9 0 0,1 21,11H13V19A3,3 0 0,1 10,22A3,3 0 0,1 7,19V18H9V19A1,1 0 0,0 10,20A1,1 0 0,0 11,19V11H3A9,9 0 0,1 12,2Z'],
  ['llave', 'M22,18V22H18V19H15V16H12L9.74,13.74C9.19,13.91 8.61,14 8,14A6,6 0 0,1 2,8A6,6 0 0,1 8,2A6,6 0 0,1 14,8C14,8.61 13.91,9.19 13.74,9.74L22,18M7,5A2,2 0 0,0 5,7A2,2 0 0,0 7,9A2,2 0 0,0 9,7A2,2 0 0,0 7,5Z'],
  ['campana', 'M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21'],
  ['ancla', 'M12 2A3 3 0 0 0 9 5A3 3 0 0 0 11 7.83V9H8V11H11V19.92C10.26 19.79 9.5 19.58 8.79 19.27C8.05 18.95 7.4 18.56 6.82 18.09C6.24 17.62 5.78 17.11 5.44 16.55L7 15L3 12V15C3 15.97 3.27 16.88 3.82 17.72C4.37 18.56 5.09 19.31 6 19.95C6.87 20.59 7.84 21.09 8.88 21.45C9.93 21.81 10.97 22 12 22C13.03 22 14.07 21.8 15.12 21.44C16.16 21.08 17.13 20.58 18 19.95C18.92 19.31 19.63 18.57 20.18 17.72C20.73 16.88 21 15.97 21 15V12L17 15L18.56 16.55C18.22 17.11 17.76 17.62 17.18 18.09C16.6 18.56 15.95 18.95 15.21 19.27C14.5 19.58 13.74 19.79 13 19.92V11H16V9H13V7.82A3 3 0 0 0 15 5A3 3 0 0 0 12 2M12 4A1 1 0 0 1 13 5A1 1 0 0 1 12 6A1 1 0 0 1 11 5A1 1 0 0 1 12 4Z'],
  ['cohete', 'M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M21.61 2.39C21.61 2.39 16.66 .269 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.79 17.45 10.61 17.63 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39M14.54 9.46C13.76 8.68 13.76 7.41 14.54 6.63S16.59 5.85 17.37 6.63C18.14 7.41 18.15 8.68 17.37 9.46C16.59 10.24 15.32 10.24 14.54 9.46M8.88 16.53L7.47 15.12L8.88 16.53M6.24 22L9.88 18.36C9.54 18.27 9.21 18.12 8.91 17.91L4.83 22H6.24M2 22H3.41L8.18 17.24L6.76 15.83L2 20.59V22M2 19.17L6.09 15.09C5.88 14.79 5.73 14.47 5.64 14.12L2 17.76V19.17Z'],
  ['helado', 'M17.5 6.05C17.25 3.22 14.89 1 12 1S6.75 3.22 6.5 6.05C5.09 6.28 4 7.5 4 9C4 10.66 5.34 12 7 12L12 22L17 12C18.66 12 20 10.66 20 9C20 7.5 18.91 6.28 17.5 6.05M12 17.53L8.89 11.31C8.95 11.26 9 11.21 9.08 11.16C9.93 11.69 10.93 12 12 12S14.07 11.69 14.92 11.16C15 11.21 15.05 11.26 15.11 11.31L12 17.53Z'],
  ['cerezas', 'M16 13H15.5C14.8 11.7 14.3 10 13.8 8.3L14.7 9.2C17.4 11.3 19.8 10.9 19.8 10.9S20.5 7.1 17.8 5.1C15.5 3.3 13.4 3.3 12.8 3.4C12.7 2.8 12.7 2.3 12.6 1.9L11.2 2C11.2 5.2 8.5 11.1 7.6 13C5.6 13.2 4 14.9 4 17C4 19.2 5.8 21 8 21C9.1 21 10 20.6 10.7 19.9C10.3 19 10 18 10 17S10.3 15 10.7 14.1C10.3 13.7 9.7 13.4 9.2 13.2C9.9 11.7 11.1 9 11.9 6.4C12.3 8.7 13.1 11.4 14.1 13.5C12.9 14.2 12 15.5 12 17C12 19.2 13.8 21 16 21S20 19.2 20 17 18.2 13 16 13M8 15.5C7.2 15.5 6.5 16.2 6.5 17H5.5C5.5 15.6 6.6 14.5 8 14.5V15.5M16 15.5C15.2 15.5 14.5 16.2 14.5 17H13.5C13.5 15.6 14.6 14.5 16 14.5V15.5Z'],
  ['manzana', 'M20,10C22,13 17,22 15,22C13,22 13,21 12,21C11,21 11,22 9,22C7,22 2,13 4,10C6,7 9,7 11,8V5C5.38,8.07 4.11,3.78 4.11,3.78C4.11,3.78 6.77,0.19 11,5V3H13V8C15,7 18,7 20,10Z'],
  ['zanahoria', 'M16,10L15.8,11H13.5A0.5,0.5 0 0,0 13,11.5A0.5,0.5 0 0,0 13.5,12H15.6L14.6,17H12.5A0.5,0.5 0 0,0 12,17.5A0.5,0.5 0 0,0 12.5,18H14.4L14,20A2,2 0 0,1 12,22A2,2 0 0,1 10,20L9,15H10.5A0.5,0.5 0 0,0 11,14.5A0.5,0.5 0 0,0 10.5,14H8.8L8,10C8,8.8 8.93,7.77 10.29,7.29L8.9,5.28C8.59,4.82 8.7,4.2 9.16,3.89C9.61,3.57 10.23,3.69 10.55,4.14L11,4.8V3A1,1 0 0,1 12,2A1,1 0 0,1 13,3V5.28L14.5,3.54C14.83,3.12 15.47,3.07 15.89,3.43C16.31,3.78 16.36,4.41 16,4.84L13.87,7.35C15.14,7.85 16,8.85 16,10Z'],
  ['guitarra', 'M19.59,3H22V5H20.41L16.17,9.24C15.8,8.68 15.32,8.2 14.76,7.83L19.59,3M12,8A4,4 0 0,1 16,12C16,13.82 14.77,15.42 13,15.87V16A5,5 0 0,1 8,21A5,5 0 0,1 3,16A5,5 0 0,1 8,11H8.13C8.58,9.24 10.17,8 12,8M12,10.5A1.5,1.5 0 0,0 10.5,12A1.5,1.5 0 0,0 12,13.5A1.5,1.5 0 0,0 13.5,12A1.5,1.5 0 0,0 12,10.5M6.94,14.24L6.23,14.94L9.06,17.77L9.77,17.06L6.94,14.24Z']
];

Object.assign(GAMES, { memo: {
  name: 'Memorice', color: '#c9b8ff', vs: true, desc: 'Encuentra más parejas que la IA.',
  subs: ['6 parejas, la IA olvida casi todo', '8 parejas, olvida harto', '10 parejas, olvida la mitad', '12 parejas, recuerda bastante', , '15 parejas, recuerda bien', '18 parejas, olvida poco', '18 parejas, casi no olvida'],
  how: ['Da vuelta dos cartas por turno.', 'Si son iguales, te llevas la pareja y juegas de nuevo. Si no, le toca a la IA.', 'La IA solo recuerda las cartas que ya se mostraron, igual que tú.', 'Teclado: flechas y Enter.'],
  dim: [[3, 4], [4, 4], [4, 5], [4, 6], , [5, 6], [6, 6], [6, 6]],
  make: (r, d) => { const [w, h] = GAMES.memo.dim[d], n = w * h / 2, f = E.shuffle(r, E.range(FACES.length)).slice(0, n); return { w, h, first: turnOf('memo', d), c: E.shuffle(r, [...f, ...f]) }; },
  init: p => ({ o: p.c.map(() => 0), u: [], k: {}, t: p.first }),
  mount(ctx) {
    const { p, d } = ctx, V = () => ctx.v, b = ctx.board, mark = score(ctx); let job = 0, dead = false, done = false, hold = false, peek = [];
    const G = grid(ctx, p.w, p.h, 'mem', { tap: i => mine(i), min: 44 }); b.setAttribute('aria-label', `Memorice, ${p.c.length} cartas`);
    G.cells.forEach((c, i) => { c.innerHTML = `<span class="in"><span class="bk"></span><span class="fr" style="--q:${TONES[p.c[i] % TONES.length]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FACES[p.c[i]][1]}"/></svg></span></span>`; });
    const has = w => V().o.filter(q => q === w).length / 2, later = (f, ms) => { job = setTimeout(() => { if (!dead) f(); }, calm() ? Math.min(ms, 900) : ms); };
    function draw() { const v = V(); G.cells.forEach((c, i) => { const up = v.o[i] || v.u.includes(i) || peek.includes(i); c.classList.toggle('up', !!up); c.classList.toggle('me', v.o[i] > 0); c.classList.toggle('ia', v.o[i] < 0); c.setAttribute('aria-label', `${where(i, p.w)}: ${up ? FACES[p.c[i]][0] + (v.o[i] ? v.o[i] > 0 ? ', tuya' : ', de la IA' : '') : 'tapada'}`); }); mark(has(1), has(-1), v.t); }
    function next(t) { if (done) return; draw(); if (V().t > 0) return ctx.say(t || 'Te toca. Da vuelta dos cartas.', true); ctx.say(t || 'Le toca a la IA.', true); later(() => flip(IA.memoPick(V(), p.c, d)), 900); }
    function mine(i) { const v = V(); if (done || hold || v.t < 0 || v.o[i] || v.u.includes(i)) return; flip(i); }
    function flip(i) {
      const v = V(); v.u.push(i); IA.memoSee(v, i, d); snd(v.t > 0 ? 3 : 1, .06); draw(); if (v.t < 0) say(`La IA da vuelta ${FACES[p.c[i]][0]}`);
      if (v.u.length < 2) { ctx.say(v.t > 0 ? `${cap(FACES[p.c[i]][0])}. Busca la otra.` : 'La IA busca la pareja.', true); if (v.t < 0) later(() => flip(IA.memoPick(V(), p.c, d)), 850); return; }
      hold = true; const [x, y] = v.u, name = FACES[p.c[x]][0];
      if (p.c[x] === p.c[y]) return later(() => { v.o[x] = v.o[y] = v.t; v.u = []; delete v.k[x]; delete v.k[y]; hold = false; snd(v.t > 0 ? 8 : 0, .1); draw(); [x, y].forEach(k => replay(G.cells[k], 'got')); if (v.o.every(Boolean)) return finale(G.cells[y]); ctx.save(); next(v.t > 0 ? `Pareja de ${name}. Juegas de nuevo.` : `La IA encontró ${name} y juega de nuevo.`); }, 480);
      ctx.say('No son iguales.', true); later(() => { v.u = []; IA.memoFade(v, d); v.t = -v.t; hold = false; ctx.save(); next(); }, v.t > 0 ? 1150 : 1450);
    }
    function finale(el) { done = true; const a = has(1), z = has(-1); ctx.say('Se acabaron las cartas.', true); setTimeout(() => ctx.end(Math.sign(a - z), el, { note: sumUp(a, z, 'parejas') }), calm() ? 0 : 900); }
    if (V().u.length) V().u = []; next();
    return { draw, noUndo: true, destroy() { dead = true; clearTimeout(job); }, hint() { const v = V(); if (done || hold || v.t < 0 || peek.length) return; const f = v.u.length ? p.c[v.u[0]] : p.c.find((q, i) => !v.o[i]); peek = E.range(p.c.length).filter(i => p.c[i] === f && !v.u.includes(i)); draw(); ctx.say(`Mira dónde está ${FACES[f][0]}.`); setTimeout(() => { peek = []; if (!dead) draw(); }, 1300); } };
  }
}, cajas: {
  name: 'Puntos y cajas', color: '#bfe38a', vs: true, desc: 'Cierra más cajas que la IA.',
  subs: ['3 por 3, se distrae seguido', '4 por 4, regala cajas', '4 por 4, regala pocas', '5 por 5, cuida sus líneas', , '5 por 5, calcula el final', '5 por 5, calcula más lejos', '6 por 6, no regala nada'], size: [3, 4, 4, 5, , 5, 5, 6],
  how: ['Por turnos, cada quien une dos puntos vecinos con una línea.', 'Quien pone la cuarta línea de una caja se la queda y juega de nuevo.', 'Gana quien cierra más cajas. El truco: no pongas la tercera línea, porque regalas la caja.', 'Teclado: flechas y Enter.'],
  make: (r, d) => ({ n: GAMES.cajas.size[d], first: turnOf('cajas', d) }), init: p => ({ e: Array(2 * p.n * (p.n + 1)).fill(0), b: Array(p.n * p.n).fill(0), t: p.first, l: -1 }),
  mount(ctx) {
    const { p, d } = ctx, n = p.n, g = IA.net(n), V = () => ctx.v, b = ctx.board, mark = score(ctx); let job = 0, dead = false, done = false;
    b.className = 'board fresh caj'; b.style.setProperty('--w', n + 1); b.style.setProperty('--h', n + 1); b.setAttribute('role', 'group'); b.setAttribute('aria-label', `Puntos y cajas, ${n} por ${n}`); setTimeout(() => b.classList.remove('fresh'), 900);
    const spot = k => k < g.H ? [k % n + 1, ((k / n) | 0) + .5] : [(k - g.H) % (n + 1) + .5, (((k - g.H) / (n + 1)) | 0) + 1], set = (e, x, y) => { e.style.setProperty('--x', x); e.style.setProperty('--y', y); };
    const boxes = V().b.map((_, i) => { const e = $h('div', 'bx'); set(e, i % n + 1, ((i / n) | 0) + 1); b.append(e); return e; });
    const lines = V().e.map((_, k) => { const e = $h('button', 'ln2' + (k < g.H ? '' : ' v')); e.type = 'button'; e.tabIndex = k ? -1 : 0; set(e, ...spot(k)); e.append($h('i')); e.onclick = () => { if (!ctx.locked()) { roam(k); mine(k); } }; b.append(e); return e; });
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { const e = $h('span', 'dt'); set(e, x + .5, y + .5); b.append(e); }
    const roam = k => { lines.forEach((e, i) => e.tabIndex = i === k ? 0 : -1); lines[k].focus({ preventScroll: true }); };
    b.addEventListener('keydown', e => { const k = lines.indexOf(document.activeElement), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k < 0 || !v) return; e.preventDefault(); const [x, y] = spot(k); let best = -1, m = 1e9; lines.forEach((_, i) => { const [a, c] = spot(i), f = (a - x) * v[0] + (c - y) * v[1], s = Math.abs((a - x) * v[1]) + Math.abs((c - y) * v[0]); if (f > .1 && f + 2 * s < m) { m = f + 2 * s; best = i; } }); if (best >= 0) roam(best); });
    const has = w => V().b.filter(q => q === w).length, name = k => { const [x, y] = spot(k); return k < g.H ? `Línea horizontal, fila ${y + .5}, tramo ${x}` : `Línea vertical, columna ${x + .5}, tramo ${y}`; };
    function paint() { const v = V(); lines.forEach((e, k) => { const o = v.e[k]; e.classList.toggle('me', o > 0); e.classList.toggle('ia', o < 0); e.classList.toggle('last', k === v.l); e.setAttribute('aria-label', name(k) + (o ? o > 0 ? ', tuya' : ', de la IA' : ', libre')); }); boxes.forEach((e, i) => { e.classList.toggle('me', v.b[i] > 0); e.classList.toggle('ia', v.b[i] < 0); }); mark(has(1), has(-1), v.t); }
    function draw() { clearTimeout(job); paint(); next(); }
    function put(k) {
      const v = V(), who = v.t, won = g.edge[k].filter(i => IA.left(g, v.e, i) === 1); v.e[k] = who; v.l = k; won.forEach(i => { v.b[i] = who; }); if (!won.length) v.t = -who; snd(won.length ? who > 0 ? 8 : 0 : who > 0 ? 4 : 1, .08); paint(); replay(lines[k], 'got'); won.forEach(i => replay(boxes[i], 'got'));
      if (v.b.every(Boolean)) { done = true; const a = has(1), z = has(-1); ctx.say('Se cerraron todas las cajas.', true); return setTimeout(() => ctx.end(Math.sign(a - z), boxes[won[0]], { note: sumUp(a, z, 'cajas') }), calm() ? 0 : 1000); }
      ctx.save(); next(won.length ? who > 0 ? `Cerraste ${won.length > 1 ? 'dos cajas' : 'una caja'}. Juegas de nuevo.` : 'La IA cerró una caja y juega de nuevo.' : '');
    }
    function next(t) { if (done) return; if (V().t > 0) return ctx.say(t || (V().l < 0 ? 'Partes tú. Toca entre dos puntos.' : 'Te toca.'), true); ctx.say(t || (V().l < 0 ? 'Parte la IA.' : 'La IA está pensando.'), true); job = setTimeout(() => { if (!dead) put(IA.playDots(V().e, n, d)); }, calm() ? 260 : t ? 430 : 620); }
    function mine(k) { if (done || V().t < 0) return; if (V().e[k]) return snd(-3, .04); ctx.push(); put(k); }
    draw();
    return { draw, destroy() { dead = true; clearTimeout(job); }, hint() { if (done || V().t < 0) return; const k = IA.playDots(V().e, n, 7); roam(k); replay(lines[k], 'tip'); ctx.say(IA.closes(g, V().e, k).length ? 'Aquí puedes cerrar una caja.' : 'Te conviene esta línea.'); } };
  }
}, letras: {
  name: 'Letras', color: '#ffb8c6', vs: true, both: true, desc: 'Encuentra palabras uniendo letras vecinas, antes de que se acabe el tiempo.',
  subs: ['La IA junta unos 5 puntos', 'Unos 9 puntos', 'Unos 14 puntos', 'Unos 20 puntos', , 'Unos 28 puntos', 'Unos 36 puntos', 'Unos 46 puntos'], aim: [5, 9, 14, 20, , 28, 36, 46], secs: 150,
  how: ['Arrastra por letras que se toquen, también en diagonal, sin repetir casilla. O tócalas una a una y envía.', 'Valen palabras de 3 a 7 letras. Las tildes no importan.', 'Puntos: 1 por 3 o 4 letras, 2 por 5, 3 por 6 y 5 por 7. Si ambos encuentran la misma, cuenta para los dos.', 'Con teclado, escribe la palabra y aprieta Enter.'],
  make: (r, d) => ({ seed: E.ri(r, 1e9), aim: GAMES.letras.aim[d], secs: GAMES.letras.secs }), init: p => ({ left: p.secs, f: [], t: null, ai: null }),
  mount(ctx) {
    const { p } = ctx, V = () => ctx.v, b = ctx.board, mark = score(ctx); let way = [], dead = false, done = false, seen = performance.now(), typed = '', wait = 0, G, on = false, moved = false, saved = 0, words;
    const box = $h('div', 'mine'), cur = $h('div', 'cur'), row = $h('div', 'opts2'), B1 = $h('button', '', 'Borrar'), B2 = $h('button', 'go', 'Enviar'), list = $h('div', 'fnd'); list.tabIndex = 0; list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Tus palabras'); [B1, B2].forEach(x => x.type = 'button'); row.append(B1, cur, B2); box.append(row, list); ctx.controls.append(box); B1.onclick = () => { if (!ctx.locked()) clear(); }; B2.onclick = () => { if (!ctx.locked()) send(); };
    cur.setAttribute('aria-live', 'polite'); b.className = 'board let'; b.style.setProperty('--w', 4); b.style.setProperty('--h', 4);
    const pts = l => l.reduce((s, w) => s + IA.wordPts(w), 0), aiNow = () => V().ai.filter(([, s]) => V().left <= p.secs - s).map(q => q[0]), text = () => way.map(i => V().t[i]).join('');
    function ready() {
      if (typeof LEX === 'undefined' || typeof COMMON === 'undefined') { ctx.say('Cargando palabras.', true); wait = setTimeout(() => { if (!dead) ready(); }, 150); return; }
      words = wordBank(); const v = V();
      if (!v.t) { const r = E.rng('letras' + p.seed); let com; for (let k = 0; k < 80; k++) { v.t = IA.shake(r); com = IA.findAll(v.t, words.common); if (com.length >= 28 && pts(com) >= Math.max(46, p.aim + 4)) break; } let s = 0; const get = []; for (const w of E.shuffle(r, com)) { const q = IA.wordPts(w); if (s + q > p.aim || q > Math.max(1, p.aim / 4)) continue; get.push(w); s += q; if (s === p.aim) break; } v.ai = get.map((w, i) => [w, Math.round((i + .35 + r() * .6) / get.length * (p.secs - 8)) + 4]); }
      G = grid(ctx, 4, 4, 'let', { min: 52, tap: i => step(i, true), start: (i, e) => { on = true; moved = false; if (way.length && way[way.length - 1] === i || way.length && IA.NEAR[way[way.length - 1]].includes(i) && !way.includes(i)) { step(i, false); } else { way = [i]; typed = ''; show(); snd(2, .04); } },
        move: (_, e) => { if (!on) return; const q = b.getBoundingClientRect(), s = q.width / 4, x = (e.clientX - q.left) / s, y = (e.clientY - q.top) / s, i = Math.floor(y) * 4 + Math.floor(x); if (x < 0 || y < 0 || x >= 4 || y >= 4 || Math.hypot(x % 1 - .5, y % 1 - .5) > .4) return; const l = way[way.length - 1]; if (i === l) return; if (way[way.length - 2] === i) { way.pop(); moved = true; return show(); } if (!way.includes(i) && IA.NEAR[l].includes(i)) { way.push(i); moved = true; snd(2 + way.length, .05); show(); } },
        end: () => { on = false; if (moved && way.length > 1) send(); } });
      b.setAttribute('aria-label', 'Tablero de letras, 4 por 4'); G.cells.forEach((c, i) => { c.append($h('b', '', v.t[i] === 'qu' ? 'Qu' : v.t[i].toUpperCase())); }); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 4 4'); svg.innerHTML = '<path/>'; b.prepend(svg);
      seen = performance.now(); show(); found(); ctx.say('Busca palabras de 3 a 7 letras.', true); if (view === 'play' && !$('#help').open) focusBoard();
    }
    function show() { const w = text(); cur.textContent = (w || typed).toUpperCase() || ' '; cur.classList.toggle('dim', !w && !typed); G.cells.forEach((c, i) => { const k = way.indexOf(i); c.classList.toggle('on', k >= 0); c.setAttribute('aria-label', `${V().t[i].toUpperCase()}, ${where(i, 4).toLowerCase()}${k >= 0 ? ', elegida' : ''}`); }); b.querySelector('svg path').setAttribute('d', way.length ? curvy(way.map(i => [i % 4 + .5, (i >> 2) + .5]), .1) : ''); }
    function clear() { way = []; typed = ''; if (G) show(); }
    function step(i, key) { const l = way[way.length - 1]; if (i === l) { if (way.length > 1) return send(); way = []; } else if (way.includes(i)) way = way.slice(0, way.indexOf(i) + 1); else if (l == null || IA.NEAR[l].includes(i)) way.push(i); else way = [i]; typed = ''; snd(2 + way.length, .04); show(); }
    function send() {
      const w = text() || typed, v = V(), bad = t => { ctx.say(t); snd(-3, .05); replay(cur, 'shake'); clear(); }; if (!w || done) return;
      if (w.length < 3) return bad('Tiene que ser de 3 letras o más.'); if (w.length > 7) return bad('Valen hasta 7 letras.'); if (v.f.includes(w)) return bad(`Ya tienes ${w}.`); if (!way.length && !IA.trail(v.t, w)) return bad(`${cap(w)} no se puede formar aquí.`); if (!words.all.has(w)) return bad(`No encontré "${w}" en el diccionario.`);
      v.f.unshift(w); const q = IA.wordPts(w); snd(6 + q, .1); way.forEach((i, k) => { G.cells[i].style.setProperty('--k', k); replay(G.cells[i], 'got'); }); ctx.say(`${cap(w)}: ${q} ${q === 1 ? 'punto' : 'puntos'}.`); clear(); found(); ctx.save();
    }
    function found() { const v = V(); list.replaceChildren(...(v.f.length ? v.f.map(w => $h('span', '', w)) : [$h('em', '', 'Aquí van quedando tus palabras')])); mark(pts(v.f), pts(aiNow()), 0); }
    function beat() {
      const n = performance.now(), dt = Math.min(1, (n - seen) / 1000); seen = n; if (!G || done || ctx.locked() || document.hidden) return; const v = V(), a = aiNow().length; v.left = Math.max(0, v.left - dt); if (aiNow().length > a) { snd(-1, .04); found(); } if (v.left <= 10 && Math.ceil(v.left) !== Math.ceil(v.left + dt)) snd(0, .05); $('#clock')?.classList.toggle('hot', v.left <= 10);
      if (n - saved > 5000) { saved = n; ctx.save(); } if (v.left <= 0) stop();
    }
    function stop() {
      done = true; clear(); found(); const v = V(), a = pts(v.f), z = pts(v.ai.map(q => q[0])), miss = IA.findAll(v.t, words.common).filter(w => !v.f.includes(w)).sort((x, y) => y.length - x.length).slice(0, 6), show = l => l.map(w => `<span>${w}</span>`).join(''); ctx.say('Se acabó el tiempo.', true);
      setTimeout(() => ctx.end(Math.sign(a - z), b, { note: sumUp(a, z, 'puntos'), extra: `<div class="recap"><h2>La IA encontró</h2><p>${show(v.ai.map(q => q[0]))}</p>${miss.length ? `<h2>También estaban</h2><p>${show(miss)}</p>` : ''}</div>` }), calm() ? 0 : 900);
    }
    const iv = setInterval(beat, 200); ready();
    return { draw() {}, left: () => V().left, noUndo: true, pausable: true, destroy() { dead = true; clearInterval(iv); clearTimeout(wait); }, hint() { if (!G || done) return; const v = V(), l = IA.findAll(v.t, words.common).filter(w => !v.f.includes(w)), w = l.find(q => q.length === 5) || l.find(q => q.length === 4) || l[0]; if (!w) return ctx.say('Ya encontraste todas las comunes.'); way = IA.trail(v.t, w).slice(0, 2); typed = ''; show(); ctx.say(`Hay una de ${w.length} letras que parte así.`); b.focus?.(); G.focus(way[1]); },
      key(e) { if (!G || done) return false; if (e.key === 'Enter' && (typed || way.length > 2)) { send(); return true; } if (e.key === 'Backspace') { if (typed) typed = typed.slice(0, -1); else way.pop(); if (typed) way = IA.trail(V().t, typed) || []; show(); return true; } if (e.key === 'Escape' && (typed || way.length)) { clear(); return true; } const ch = e.key.length === 1 ? E.plain(e.key.toLowerCase()) : ''; if (!/^[a-zñ]$/.test(ch) || typed.length > 7) return false; typed = (typed || text()) + ch; way = IA.trail(V().t, typed) || []; show(); return true; } };
  }
} });
Object.assign(GAMES, { reversi: {
  name: 'Reversi', color: '#8fd9c4', vs: true, desc: 'Encierra las fichas de la IA y conviértelas en tuyas.',
  subs: ['Juega casi al azar', 'Se equivoca harto', 'Ya cuida las esquinas', 'Mira 2 jugadas adelante', , 'Mira 3 jugadas y calcula el final', 'Mira 5 jugadas y calcula el final', 'Lo mejor que puede'],
  how: ['Pon una ficha de modo que las de la IA queden encerradas en línea entre dos tuyas: todas esas pasan a ser tuyas.', 'Los puntos muestran dónde puedes jugar. Si no puedes, pasas el turno.', 'Gana quien tiene más fichas al final. Un truco: las esquinas nunca se pueden dar vuelta.', 'Teclado: flechas y Enter.'],
  make: (r, d) => ({ first: turnOf('reversi', d) }), init: p => ({ b: IA.revStart(p.first), t: p.first, l: -1 }),
  mount(ctx) {
    const { d } = ctx, b = ctx.board, V = () => ctx.v, mark = score(ctx); let els = [], job = 0, dead = false, done = false;
    const G = grid(ctx, 8, 8, 'rev', { tap: i => mine(i), min: 40 }); b.setAttribute('aria-label', 'Tablero de Reversi, 8 por 8');
    const coin = i => { const e = $h('div', 'cn'); e.style.setProperty('--x', i % 8); e.style.setProperty('--y', i >> 3); const n = $h('div'); n.append($h('i'), $h('i', 'ia')); e.append(n); b.append(e); return e; };
    const has = w => V().b.filter(q => q === w).length;
    function paint(go) { const v = V(); G.cells.forEach((c, i) => { const q = v.b[i], can = go.includes(i); c.classList.toggle('to', can); c.classList.toggle('last', i === v.l); c.setAttribute('aria-label', `${where(i, 8)}: ${q ? q > 0 ? 'tuya' : 'de la IA' : can ? 'libre, puedes jugar aquí' : 'libre'}`); }); mark(has(1), has(-1), done ? 0 : v.t); }
    function draw() { clearTimeout(job); els.forEach(e => e?.remove()); els = V().b.map((q, i) => { if (!q) return null; const e = coin(i); e.classList.toggle('no', q < 0); return e; }); next(); }
    function put(i) {
      const v = V(), who = v.t, f = IA.revFlips(v.b, i, who); v.b[i] = who; v.l = i; v.t = -who; const e = els[i] = coin(i); e.classList.toggle('no', who < 0); e.classList.add('in'); snd(who > 0 ? 4 : 1, .08);
      f.forEach(k => { const far = Math.max(Math.abs(k % 8 - i % 8), Math.abs((k >> 3) - (i >> 3))); v.b[k] = who; els[k].style.setProperty('--k', far); els[k].classList.toggle('no', who < 0); if (!calm()) setTimeout(() => { if (!dead) snd((who > 0 ? 5 : 0) + far, .035); }, far * 70); });
      ctx.save(); next(who < 0 ? `La IA dio vuelta ${f.length} ${f.length === 1 ? 'ficha' : 'fichas'}. Te toca.` : '');
    }
    function next(t) {
      if (done) return; const v = V(); let go = IA.revMoves(v.b, v.t);
      if (!go.length) { if (!IA.revMoves(v.b, -v.t).length) return finale(); t = v.t > 0 ? 'No tienes jugadas y pasas. Sigue la IA.' : 'La IA no tiene jugadas y pasa. Te toca.'; v.t = -v.t; go = IA.revMoves(v.b, v.t); ctx.save(); }
      paint(v.t > 0 ? go : []); if (v.t > 0) return ctx.say(t || (v.l < 0 ? 'Partes tú. Toca un punto.' : 'Te toca.'), true); ctx.say(t || (v.l < 0 ? 'Parte la IA.' : 'La IA está pensando.'), true); job = setTimeout(() => { if (!dead) put(IA.playRev(v.b, -1, d)); }, (calm() ? 300 : 900) + (t ? 900 : 0));
    }
    function finale() { done = true; paint([]); const a = has(1), z = has(-1); ctx.say('No quedan jugadas para nadie.', true); setTimeout(() => ctx.end(Math.sign(a - z), G.cells[Math.max(0, V().l)], { note: sumUp(a, z, 'fichas') }), calm() ? 0 : 1500); }
    function mine(i) { if (done || V().t < 0) return; if (!IA.revFlips(V().b, i, 1).length) { snd(-3, .05); return ctx.say(V().b[i] ? 'Esa casilla está ocupada.' : 'Ahí no encierras ninguna. Prueba en un punto.'); } ctx.push(); put(i); }
    draw();
    return { draw, destroy() { dead = true; clearTimeout(job); }, hint() { if (done || V().t < 0) return; const i = IA.playRev(V().b, 1, 7), n = IA.revFlips(V().b, i, 1).length; G.flash(i); G.focus(i); ctx.say(`Te conviene aquí: das vuelta ${n}.`); } };
  }
} });
const cap = s => s[0].toUpperCase() + s.slice(1);
let bank = null;
function wordBank() { return bank ??= { all: new Set([3, 4, 5, 6, 7].flatMap(L => [...unpack(LEX[L], L)])), common: [3, 4, 5, 6, 7].flatMap(L => [...unpack(COMMON[L], L)]).map(w => ({ w, m: IA.bits(w) })) }; }
