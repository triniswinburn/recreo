/* Contra la IA: Cuatro en línea y Ajedrez. Las reglas y el rival están en ia.js.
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
