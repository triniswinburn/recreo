const $ = s => document.querySelector(s), root = document.documentElement;
const ORDER = ['reinas', 'sudoku', 'palabra', 'bloques', 'autitos', 'vibora', 'bandejas', 'rebote', 'grua', 'burbujas', 'ladrillos', 'rescate', 'trazo', 'dosmil', 'flechas', 'suma', 'conecta', 'solitario', 'buscaminas', 'piramide', 'retazos', 'nono', 'mahjong', 'frascos', 'carrera', 'batalla', 'letras', 'memo', 'cajas', 'reversi', 'cuatro', 'ajedrez'];
const LIVE = g => g === 'bloques' || g === 'grua' || GAMES[g].vs; // cada partida es distinta
// Racha contra la IA: ganadas seguidas sin ayuda. Los empates y las ganadas con ayuda no la cortan
const streak = r => { let n = 0; for (let i = r.length - 1; i >= 0 && r[i].w; i--) if (!r[i].h) n++; return n; };
const LV = ['Suave', 'Media', 'Intensa', 'Experta', , 'Maestra', 'Élite', 'Leyenda'];
// El 4 es el modo Sin fin de Bloques; los niveles van en este orden
const LADDER = [0, 1, 2, 3, 5, 6, 7], SHOWN = [...LADDER, 4];
const lvName = (g, d) => d === 4 ? GAMES[g].extra : LV[d];
const calm = () => S.set.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
const mmss = s => { s = Math.round(s); return s >= 3600 ? `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, 0)}:${String(s % 60).padStart(2, 0)}` : `${s / 60 | 0}:${String(s % 60).padStart(2, 0)}`; };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`;
const say = t => { $('#live').textContent = t; };

/* ---------- Progreso ----------
   g[juego][dif] = {w: ganadas, b: mejor tiempo, s: mejor puntaje, m: mejor intento, k: tableros saltados, r: últimas partidas}
   Se guarda solo en el dispositivo de cada persona. */
const KEY = 'recreo-v1';
const blank = () => ({ ep: 0, g: {}, days: {}, mix: {}, saved: {}, set: { snd: true, auto: true, clock: true, mode: '', ts: 0 } });
const st = (g, d) => ((S.g[g] ??= [])[d] ??= { w: 0, b: 0, s: 0, m: 0, k: 0, r: [] });
let S = blank();
function merge(a, b) {
  // Un reinicio borra todo lo anterior en cualquier equipo
  if ((a.ep || 0) !== (b.ep || 0)) { const n = (a.ep || 0) > (b.ep || 0) ? a : b, z = n === a ? b : a; return merge({ ...n }, { ep: n.ep, set: z.set }); }
  const o = blank(); o.ep = a.ep || 0;
  for (const g of ORDER) for (let d = 0; d < 8; d++) {
    const x = a.g?.[g]?.[d], y = b.g?.[g]?.[d]; if (!x && !y) continue;
    const u = x || y, v = y || x, r = new Map([...u.r, ...v.r].map(q => [q.t, q]));
    (o.g[g] ??= [])[d] = { w: Math.max(u.w, v.w), b: u.b && v.b ? Math.min(u.b, v.b) : u.b || v.b, s: Math.max(u.s, v.s), m: Math.max(u.m, v.m), k: Math.max(u.k, v.k), r: [...r.values()].sort((p, q) => p.t - q.t).slice(-40) };
  }
  const lim = dayKey(new Date(Date.now() - 60 * 864e5));
  for (const q of [a, b]) {
    for (const k in q.days || {}) if (k > lim) o.days[k] = Math.max(o.days[k] || 0, q.days[k]);
    for (const k in q.mix || {}) if (k > lim) o.mix[k] = [...new Set([...(o.mix[k] || []), ...q.mix[k]])];
    for (const k in q.saved || {}) if (!o.saved[k] || q.saved[k].ts > o.saved[k].ts) o.saved[k] = q.saved[k];
  }
  o.set = (b.set?.ts || 0) > (a.set?.ts || 0) ? { ...o.set, ...b.set } : { ...o.set, ...a.set };
  return o;
}
let db = null, ref = null, ready = false, writing = false, dirty = false, timer = 0;
try { const j = localStorage.getItem(KEY); if (j) S = merge(S, JSON.parse(j)); } catch {}
function saveLocal(soon) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} dirty = true; clearTimeout(timer); timer = setTimeout(push, soon ? 300 : 4000); }
async function push() {
  if (!ready || writing || !dirty) return; writing = true; dirty = false;
  try { await ref.set({ json: JSON.stringify(S), ts: Date.now() }); sync('Guardado en tu cuenta'); } catch { dirty = true; sync('Guardado en este dispositivo'); }
  writing = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 8000); }
}
const sync = t => { $('#sync').textContent = t; };
const connect = () => sync('Guardado en este dispositivo');

/* Superarse: la recomendación sube tras 3 victorias seguidas sin ayuda, baja tras 2 tropiezos */
const savedOf = g => { const v = S.saved[g]; return v && !v.x && GAMES[g].subs[v.d] && !(g === 'rescate' && v.p.sol[0]?.length === 2) ? v : null; }; // las partidas de la primera versión de Rescate ya no sirven
function advise(g) {
  const LADDER = [0, 1, 2, 3, 5, 6, 7].filter(d => GAMES[g].subs[d]);
  const last = (i, n) => (S.g[g]?.[LADDER[i]]?.r || []).slice(-n); let i = 0;
  LADDER.forEach((d, k) => { if (S.g[g]?.[d]?.r?.some(q => q.w && !q.h)) i = k; }); // parte desde lo más alto que ya ganaste sin ayuda
  while (i < LADDER.length - 1 && last(i, 3).length === 3 && last(i, 3).every(q => q.w && !q.h)) i++;
  if (i && last(i, 2).length === 2 && last(i, 2).every(q => !q.w)) i--;
  return LADDER[i];
}
const points = g => (S.g[g] || []).reduce((s, x, d) => s + (x ? x.w * (d === 4 ? 4 : LADDER.indexOf(d) + 1) : 0), 0);
const rank = g => { const p = points(g); let n = 1, base = 0; while (p >= base + n * 3) { base += n * 3; n++; } return { n, v: (p - base) / (n * 3), left: n * 3 - (p - base) }; };
/* ---------- Sonido ---------- */
/* Dos métodos. 'web': Web Audio. 'wav': archivos cortos en elementos <audio>.
   En iPhone, Web Audio se calla con el interruptor lateral; mantener un <audio> mudo sonando lo evita.
   El método que funciona se recuerda solo en este equipo. */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let ac, out, quiet, how = 'web', seenT = -1, seenAt = 0, audioErr = '';
try { how = localStorage.getItem('recreo-audio') || 'web'; } catch {}
const hz = n => { const sc = [0, 2, 4, 7, 9], i = Math.round(n); return 392 * 2 ** ((sc[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); };
function wav(secs, fn) { // WAV mono de 16 bits como data URI
  const R = 22050, n = Math.round(secs * R), h = 'RIFF' + le(36 + n * 2, 4) + 'WAVEfmt ' + le(16, 4) + le(1, 2) + le(1, 2) + le(R, 4) + le(R * 2, 4) + le(2, 2) + le(16, 2) + 'data' + le(n * 2, 4); let o = h;
  for (let i = 0; i < n; i++) o += le(Math.round(Math.max(-1, Math.min(1, fn(i / R))) * 32767) & 65535, 2);
  return 'data:audio/wav;base64,' + btoa(o);
}
function le(v, k) { let s = ''; for (let i = 0; i < k; i++) s += String.fromCharCode(v >>> (8 * i) & 255); return s; }
const mute = wav(.5, () => 0), clips = new Map(), pool = []; let turn = 0;
const clip = (n, vol) => { const k = n + ':' + vol; if (!clips.has(k)) { const f = hz(n), g = Math.min(.9, vol * 5); clips.set(k, wav(.32, t => { const p = f * t % 1; return (4 * Math.abs(p - .5) - 1) * g * Math.min(1, t / .006) * Math.exp(-t * 13); })); } return clips.get(k); };
const player = src => { const a = new Audio(src); a.setAttribute('playsinline', ''); a.preload = 'auto'; return a; };
function wake(e) {
  if (!S.set.snd) return;
  const touch = e && e.type !== 'pointerup'; // iOS solo acepta toque completo, clic o tecla
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch {}
  if (how === 'wav') { if (touch && !pool.length) for (let i = 0; i < 6; i++) { const a = player(mute); pool.push(a); a.play().catch(x => { if (x.name !== 'AbortError') audioErr = x.name; }); } return; }
  try {
    if (IOS && touch) { quiet ??= Object.assign(player(mute), { loop: true }); if (quiet.paused) quiet.play().catch(x => { if (x.name !== 'AbortError') audioErr = x.name; }); }
    // Un contexto que dice "running" pero no avanza quedó colgado: se rehace
    if (ac?.state === 'running') { const n = performance.now(); if (ac.currentTime !== seenT) { seenT = ac.currentTime; seenAt = n; } else if (n - seenAt > 1500) { ac.close().catch(() => {}); ac = null; } }
    if (!ac || ac.state === 'closed') { ac = new (window.AudioContext || window.webkitAudioContext)(); seenAt = performance.now(); seenT = -1; out = ac.createGain(); out.gain.value = 2.6; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); }
    if (ac.state !== 'running' && (touch || !e)) { ac.resume().catch(x => { if (x.name !== 'AbortError') audioErr = x.name; }); const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); }
  } catch (x) { audioErr = x.name; }
}
for (const e of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(e, wake, { capture: true, passive: true });
function hush() { quiet?.pause(); pool.forEach(a => a.pause()); }
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
function snd(n, vol = .08) {
  if (!S.set.snd) return;
  if (how === 'wav') { const a = pool.length ? pool[turn++ % pool.length] : player(mute); a.src = clip(Math.round(n), vol); a.play().catch(x => { if (x.name !== 'AbortError') audioErr = x.name; }); return; }
  wake(); if (!ac) return;
  const play = () => { try { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .26); o.connect(g); g.connect(out); o.start(t); o.stop(t + .3); } catch (x) { audioErr = x.name; } };
  if (ac.state === 'running') play(); else { const t0 = performance.now(); ac.resume().then(() => { if (performance.now() - t0 < 400) play(); }).catch(() => {}); }
}
const setHow = h => { hush(); how = h; pool.length = 0; try { localStorage.setItem('recreo-audio', h); } catch {} };
function testSound(tried = []) {
  tried = [...tried, how];
  const tune = () => [0, 4, 7, 9].forEach((n, i) => setTimeout(() => snd(n, .16), 60 + i * 230));
  const h = panel('Probar sonido', `<p>${tried.length > 1 ? 'Cambié a otro método de audio.' : 'Sube el volumen.'} ¿Oyes cuatro notas? <button class="lk in" id="re">Repetir</button></p><div class="duo"><button id="no">No se oye</button><button class="cta" id="yes">Sí, se oye</button></div>`);
  tune(); $('#re').onclick = tune; $('#yes').onclick = settings;
  $('#no').onclick = () => {
    const next = ['web', 'wav'].find(m => !tried.includes(m));
    if (next) { setHow(next); wake({ type: 'click' }); return testSound(tried); }
    panel('Sigue sin sonar', `<ul><li>Revisa que el volumen esté arriba.</li><li>Desconecta audífonos o parlantes Bluetooth.</li><li>Abre Recreo directo en Safari.</li></ul><p class="tiny">Si nada funciona, comparte este código:<br><span id="diag" style="user-select:text;-webkit-user-select:text"></span></p><div class="duo"><button class="cta" id="ok">Listo</button></div>`);
    $('#diag').textContent = [IOS ? 'ios' : 'otro', (navigator.userAgent.match(/OS (\d+_\d+)/) || [])[1] || '', /Safari/.test(navigator.userAgent) ? 'safari' : 'app', 'web:' + (ac ? ac.state + (ac.currentTime > 0 ? '+' : '0') : 'no'), 'sesion:' + (navigator.audioSession?.type || 'no'), 'mudo:' + (quiet ? quiet.paused ? 'pausado' : 'ok' : 'no'), 'error:' + (audioErr || 'no')].join(' / ');
    $('#ok').onclick = settings;
  };
}

/* ---------- Transición: el color del juego inunda la pantalla ---------- */
let view = 'home', cur = null, picked = 0, floodJob = 0;
const VIEWS = ['home', 'setup', 'play', 'done'];
function show(v) { view = v; document.body.dataset.v = v; if (cur) $('#site').style.setProperty('--a', GAMES[cur].color); VIEWS.forEach(k => $('#' + k).hidden = k !== v); scrollTo(0, 0); }
const rectOf = el => { const r = el?.getBoundingClientRect?.(); return r && r.width ? r : null; };
const inset = r => `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 10px)`;
const FULL = 'inset(0px 0px 0px 0px round 0px)';
async function sweep(color, from, to, ms) {
  const f = $('#flood'); f.style.background = color; f.style.visibility = 'visible';
  const a = f.animate({ clipPath: [from, to] }, { duration: calm() ? 1 : ms, easing: 'cubic-bezier(.65,0,.15,1)', fill: 'both' });
  await Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, ms + 120))]); return () => { f.style.visibility = 'hidden'; a.cancel(); };
}
const circle = (el, big) => { const r = rectOf(el) || { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }; return `circle(${big ? Math.hypot(innerWidth, innerHeight) : 0}px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`; };
function setHash(h) { if (location.hash.slice(1) !== h) { try { history.pushState(null, '', h ? '#' + h : '#inicio'); } catch { location.hash = h || 'inicio'; } } }

async function toSetup(g, el) {
  const job = ++floodJob; leave(); cur = g; snd(3); setHash(g);
  const end = await sweep(GAMES[g].color, rectOf(el) ? inset(rectOf(el)) : circle(null), rectOf(el) ? FULL : circle(null, 1), 480);
  if (job !== floodJob) return; setup(g); show('setup'); end(); $('#setup h1').focus({ preventScroll: true });
}
async function toHome() {
  const job = ++floodJob, g = cur, flooded = view === 'setup' || view === 'done'; leave(); setHash(''); home(); show('home');
  const t = g && $(`.tile[data-g=${g}]`);
  if (t && flooded) { t.scrollIntoView({ block: 'nearest' }); const end = await sweep(GAMES[g].color, FULL, inset(rectOf(t)), 460); if (job === floodJob) end(); }
  if (t) t.focus({ preventScroll: true });
}
async function toPlay(g, d, resume) {
  const job = ++floodJob; leave(); cur = g; setHash(g + '-jugar'); start(g, d, resume); show('play'); P.api = GAMES[g].mount(P.ctx); finishMount();
  const br = rectOf(P.ctx.board), end = await sweep(GAMES[g].color, br ? FULL : circle(null, 1), br ? inset(br) : circle(null), 520);
  if (job !== floodJob) return; end();
  $('#flood').animate({ opacity: [1, 0] }, { duration: 1 }); if (!$('#help').open) focusBoard();
}

/* ---------- Dibujos de las fichas ---------- */
let artN = 0;
const art = g => {
  const uid = 'fc' + artN++ + '-'; // cada dibujo con su propio recorte: si comparten id, se pierde al ocultar el otro
  const k = '#0c2326', w = (o = .5) => `rgb(255 255 255/${o})`, sq = (x, y, f, s = 34) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="${f}"/>`, tx = (x, y, t, f = k, z = 21) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="800" text-anchor="middle" fill="${f}">${t}</text>`;
  const G = (fn, n = 4) => E.range(n * n).map(i => fn(i % n, (i / n) | 0, i)).join('');
  const crown = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${k}">${CROWN.replace(/<\/?svg[^>]*>/g, '')}</g>`;
  const A = {
    rescate: () => `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="#1b4349"/>` + [[96, 54], [116, 50], [136, 52], [106, 36], [128, 34], [140, 18], [86, 66], [118, 64], [138, 66], [103, 66]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="9" fill="${['#8fa3a6', '#a7b8ba', '#76898d', '#bccaca'][i % 4]}"/>`).join('') + `<path d="M22 58v14M30 58v14M44 58v14M52 58v14" stroke="#2a3b40" stroke-width="5" stroke-linecap="round"/><g fill="#fdfbf4"><circle cx="20" cy="46" r="11"/><circle cx="31" cy="37" r="12"/><circle cx="45" cy="38" r="12"/><circle cx="37" cy="50" r="15"/><circle cx="51" cy="50" r="10"/></g><ellipse cx="60" cy="41" rx="9" ry="12" fill="#2a3b40"/><path d="M50 36q-8-1-9 4 6 4 10 0zM70 36q8-1 9 4-6 4-10 0z" fill="#2a3b40"/><circle cx="57" cy="40" r="2.600" fill="#fff"/><circle cx="64" cy="40" r="2.600" fill="#fff"/><circle cx="60" cy="58" r="4" fill="#ffd23f"/>` + ['#ff8ac8', '#4aa8ff', '#ffd23f', '#35bd82', '#35bd82', '#ff8ac8', '#ff8ac8', '#4aa8ff'].map((f, i) => `<rect x="${3 + i % 4 * 36.500}" y="${78 + (i >> 2) * 36}" width="34" height="33" rx="4" fill="${f}"/>`).join(''),
    burbujas: () => { const c = ['#ff8ac8', '#4aa8ff', '#ffd23f', '#35bd82'], b = (x, y, f, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><ellipse cx="${x - 5}" cy="${y - 6}" rx="4" ry="2.500" fill="#fff" opacity=".6"/>`; return `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/>` + [[0, 0, 1, 2, 2], [1, 0, 3, 3], [1, 1, 3]].map((q, y) => q.map((z, x) => b(16 + x * 29 + (y % 2) * 14.500, 16 + y * 25, c[z])).join('')).join('') + `<path d="M84 112L96 84" stroke="#e9f5f1" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>` + b(78, 128, c[3]); },
    ladrillos: () => `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/>` + ['#ff8f86', '#ffd95e', '#7fdccb'].map((f, y) => E.range(4).map(x => y === 2 && x === 2 ? '' : `<rect x="${7 + x * 34}" y="${12 + y * 18}" width="31" height="14" rx="2.500" fill="${f}"/>`).join('')).join('') + `<path d="M62 116L88 74" stroke="#ffd23f" stroke-width="5" opacity=".3" stroke-linecap="round"/><circle cx="88" cy="74" r="6.500" fill="#ffd23f"/><rect x="34" y="122" width="56" height="10" rx="3" fill="#e9f5f1"/>`,
    carrera: () => `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="#245b62"/><circle cx="104" cy="38" r="17" fill="#ffb59e"/><path d="M-2 54h152v92q0 4-4 4H3q-5 0-5-5z" fill="#2c7267"/><path d="M66 54h16l72 96H-6z" fill="#2b3c44"/><path d="M73 60h2l2 14h-6zM70 84h8l3 22H67z" fill="#e9f5f1"/><g transform="translate(74 138)"><path d="M-22-36h44l7 17h-58z" fill="#ff4b45"/><path d="M-18-33h36l5 13h-46z" fill="${k}"/><rect x="-32" y="-21" width="64" height="18" rx="4" fill="#ff4b45"/><path d="M-9-21h6v18h-6zM3-21h6v18H3z" fill="#fff"/><path d="M-29-16h9v5h-9zM20-16h9v5h-9z" fill="#ffe27d"/><path d="M-31-4h12v7h-12zM19-4h12v7H19z" fill="${k}"/></g>`,
    batalla: () => `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/>` + E.range(16).map(i => `<rect x="${5 + i % 4 * 35}" y="${5 + (i >> 2) * 35}" width="32" height="32" rx="3" fill="#2f7f9c"/>`).join('') + `<path d="M12 56q2-12 12-13h62q12 2 20 13-8 11-20 13H24q-10-1-12-13z" fill="#e9f5f1"/>` + [[56, 56], [91, 56]].map(([x, y]) => `<path d="M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" stroke="#ff4b45" stroke-width="6" stroke-linecap="round"/>`).join('') + [[126, 21], [21, 126], [91, 91]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".85"/>`).join(''),
    grua: () => { const fl = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a} 27 18)"><rect width="54" height="36" rx="2" fill="#ff9c7a"/><path d="M46 0h8v36h-8zM0 31h54v5H0z" fill="#d9714f"/>${[6, 20, 34].map((X, i) => `<rect x="${X}" y="8" width="9" height="17" rx="1" fill="${i === 1 ? '#2c5b63' : '#fff0b3'}" stroke="${k}" stroke-width="2"/>`).join('')}</g>`; return `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/><path d="M86-2L78 14M78 14L58 26M78 14L100 26" stroke="#ffd23f" stroke-width="2.500" fill="none"/>${fl(52, 26, -4)}${fl(40, 78)}${fl(46, 114)}`; },
    rebote: () => `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/>` + [[112, '#4d8f8a', '#2f625f', 0], [70, '#7fdccb', '#468a80', 1]].map(([y, f, l, i]) => `<path d="M${i ? 14 : 22} ${y}a${i ? 60 : 52} 22 0 0 0 ${i ? 74 : 104} ${i ? 21 : 0}v9a${i ? 60 : 52} 22 0 0 1-${i ? 74 : 104}-${i ? 21 : 0}z" fill="${l}"/><path d="${i ? 'M88 91A60 22 0 1 1 134 70L98 70A24 9 0 1 0 80 78.700z' : 'M22 112a52 22 0 0 0 104 0a52 22 0 0 0-104 0z'}" fill="${f}"/><path d="M50 ${y - 48}h48v48a24 9 0 0 1-48 0z" fill="#e9f5f1"/>`).join('') + `<path d="M50-2h48v30h-48z" fill="#e9f5f1"/><path d="M14 70a60 22 0 0 0 20 16l17-10a24 9 0 0 1-1-6z" fill="#ff5a55"/><circle cx="106" cy="66" r="13" fill="#ffd23f" stroke="${k}" stroke-width="3"/>`,
    autitos: () => `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/>` + [[2, 52, 2, '#ff4b45', 0, 1], [102, 4, 3, '#ffd23f', 1], [2, 4, 2, '#4aa8ff', 0], [4, 102, 2, '#b5dc3c', 0]].map(([x, y, l, f, v, m]) => `<svg x="${x}" y="${y}" width="${v ? 44 : l * 46}" height="${v ? l * 46 : 44}" viewBox="0 0 ${v ? 100 : l * 100} ${v ? l * 100 : 100}" style="--q:${f}"><g ${v ? 'transform="translate(100) rotate(90)"' : ''}>${carArt(l, m).replace(/<\/?svg[^>]*>/g, '')}</g></svg>`).join(''),
    bandejas: () => { const cup = (x, y, f) => `<circle cx="${x}" cy="${y}" r="10" fill="#fff"/><circle cx="${x}" cy="${y}" r="7.500" fill="${f}"/>`, tray = (x, y, a, b, f, n) => `<rect x="${x}" y="${y}" width="${a * 48 - 3}" height="${b * 48 - 3}" rx="5" fill="${f}"/>` + E.range(a * b * 4).map(i => { const X = x + 12 + i % (a * 2) * 23, Y = y + 12 + (i / (a * 2) | 0) * 22; return i < n ? cup(X, Y, f) : `<circle cx="${X}" cy="${Y}" r="7.500" fill="rgb(12 35 38/.26)"/>`; }).join(''); return ['#35bd82', '#35bd82', '#ff8ac8', '#ff8ac8', '#ff8ac8', '#ffd23f'].map((f, i) => cup(12 + i * 24.500, 14, f)).join('') + tray(2, 44, 2, 1, '#35bd82', 5) + tray(101, 44, 1, 2, '#ff8ac8', 0) + tray(2, 93, 2, 1, '#ffd23f', 0); },
    vibora: () => `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/><path d="M20 128H74V92H34V56H92V24H112" fill="none" stroke="#8fe6a8" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><rect x="101" y="12" width="24" height="24" rx="6" fill="#c9f7a6"/><circle cx="116" cy="19" r="2.600" fill="${k}"/><circle cx="116" cy="29" r="2.600" fill="${k}"/><circle cx="116" cy="94" r="10" fill="#ff6a5e"/><path d="M116 86l5-7" stroke="#8fe6a8" stroke-width="3.500" stroke-linecap="round"/>`,
    reversi: () => { const m = [0, 0, 2, 0, 0, 1, 2, 0, 1, 1, 1, 2, 0, 2, 0, 0]; return G((x, y, i) => sq(x * 38, y * 38, m[i] ? '#2c6f69' : '#4f938b', 35) + (m[i] ? `<circle cx="${x * 38 + 17.5}" cy="${y * 38 + 17.5}" r="13" fill="${['', '#ffd23f', '#ff6a5e'][m[i]]}"/>` + (m[i] === 2 ? `<circle cx="${x * 38 + 17.5}" cy="${y * 38 + 17.5}" r="6" fill="none" stroke="${k}" stroke-width="3"/>` : '') : '')); },
    letras: () => G((x, y, i) => sq(x * 38, y * 38, [1, 2, 3].includes(i) ? k : w(.6)) + tx(x * 38 + 17, y * 38 + 25, 'PSOLTAEIRMRANUDO'[i], [1, 2, 3].includes(i) ? '#fff' : k)),
    memo: () => [[0, 0, 0], [52, 0, -1], [104, 0, 16], [0, 76, -1], [52, 76, 0], [104, 76, -1]].map(([x, y, f]) => `<rect x="${x}" y="${y}" width="44" height="66" rx="4" fill="${f < 0 ? k : '#fff'}"/>` + (f < 0 ? `<circle cx="${x + 22}" cy="${y + 33}" r="7" fill="${w(.35)}"/>` : `<path transform="translate(${x + 6} ${y + 17}) scale(1.35)" d="${FACES[f][1]}" fill="${f ? '#ff6a5e' : k}"/>`)).join(''),
    cajas: () => { const P = (x, y) => `${14 + x * 60} ${14 + y * 60}`; return `<path d="M14 14h60v60h-60z" fill="#ffd23f"/><path d="M74 74h60v60h-60z" fill="#ff6a5e"/>` + [[0, 0, 2, 0], [0, 1, 2, 1], [1, 2, 2, 2], [0, 0, 0, 1], [1, 0, 1, 2], [2, 1, 2, 2]].map(([a, b, c, e]) => `<path d="M${P(a, b)}L${P(c, e)}" stroke="${k}" stroke-width="8" stroke-linecap="round"/>`).join('') + E.range(9).map(i => `<circle cx="${14 + i % 3 * 60}" cy="${14 + (i / 3 | 0) * 60}" r="10" fill="${k}"/>`).join(''); },
    cuatro: () => { const m = [0, 0, 0, 0, 0, 0, 1, 2, 0, 1, 2, 2, 1, 2, 1, 1]; return `<rect x="-2" y="-2" width="152" height="152" rx="5" fill="${k}"/>` + G((x, y, i) => `<circle cx="${17 + x * 38}" cy="${17 + y * 38}" r="15" fill="${['#2b4a4e', '#ffd23f', '#ff6a5e'][m[i]]}"/>` + (m[i] === 2 ? `<circle cx="${17 + x * 38}" cy="${17 + y * 38}" r="7" fill="none" stroke="${k}" stroke-width="3"/>` : '')); },
    ajedrez: () => { const m = { 1: -6, 3: -4, 6: 5, 9: 2, 12: 1, 14: 6 }; return G((x, y, i) => `<rect x="${x * 37}" y="${y * 37}" width="37" height="37" fill="${(x + y) % 2 ? '#4f8a84' : w(.75)}"/>` + (m[i] ? `<svg x="${x * 37 + 4}" y="${y * 37 + 4}" width="29" height="29" ${manArt(m[i]).slice(4)}` : '')); },
    nono: () => { const m = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..']; return m.map((r, y) => [...r].map((c, x) => sq(38 + x * 22, 38 + y * 22, c === 'X' ? k : w(.6), 20)).join('')).join('') + [2, 4, 4, 4, 2].map((v, i) => tx(48 + i * 22, 30, v, k, 16)).join('') + [1, 5, 5, 3, 1].map((v, i) => tx(25, 54 + i * 22, v, k, 16)).join('') + tx(8, 54, 1, k, 16); },
    dosmil: () => [[0, 0, 2, .75], [1, 0, 8, .5], [0, 1, 4, .62]].map(([x, y, t, o]) => sq(x * 76, y * 76, w(o), 70) + tx(x * 76 + 35, y * 76 + 47, t, k, 34)).join('') + sq(76, 76, k, 70) + tx(111, 123, '16', '#ffd55e', 34),
    palabra: () => ['LUNAR', 'JUEGO'].map((t, y) => [...t].map((c, x) => { const s = y ? 2 : x === 1 ? 2 : 0; return y ? `<rect x="${x * 30}" y="78" width="28" height="34" rx="3" fill="${k}"/>` + tx(x * 30 + 14, 102, c, '#fff', 20) : `<rect x="${x * 30}" y="38" width="28" height="34" rx="3" fill="${s ? k : w(.6)}"/>` + tx(x * 30 + 14, 62, c, s ? '#fff' : k, 20); }).join('')).join(''),
    sudoku: () => { const v = [5, '', 8, 1, '', 2, '', 6, 7, '', 3, '', '', 9, '', 4]; return G((x, y, i) => sq(x * 38, y * 38, i === 5 ? k : v[i] ? w(.62) : w(.28)) + (v[i] ? tx(x * 38 + 17, y * 38 + 25, v[i], i === 5 ? '#ffd55e' : k) : '')); },
    reinas: () => { const c = ['#ffe08a', '#ffe08a', '#a4d8ff', '#a4d8ff', '#ffe08a', '#d3bfff', '#d3bfff', '#a4d8ff', '#a9e8c4', '#d3bfff', '#d3bfff', '#a4d8ff', '#a9e8c4', '#a9e8c4', '#a9e8c4', '#a4d8ff']; return G((x, y, i) => sq(x * 38, y * 38, c[i], 36)) + crown(42, 4, 1.15) + crown(118, 42, 1.15) + crown(4, 80, 1.15) + crown(80, 118, 1.15); },
    trazo: () => G((x, y) => sq(x * 38, y * 38, w(.35))) + `<path d="${curvy([[17, 17], [93, 17], [93, 55], [17, 55], [17, 93], [55, 93], [55, 131], [131, 131], [131, 17]], 4)}" fill="none" stroke="${k}" stroke-width="19" stroke-linecap="round"/>` + [[17, 17, 1], [93, 55, 2], [55, 93, 3], [131, 17, 4]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff"/>` + tx(x, y + 6, n, k, 17)).join(''),
    bloques: () => [[1, 0, '#ffe066'], [2, 0, '#ffe066'], [1, 1, '#ffe066'], [2, 1, '#ffe066'], [0, 2, k], [0, 3, k], [1, 3, k], [2, 3, '#8fdcff'], [3, 3, '#8fdcff'], [3, 2, '#8fdcff'], [3, 1, '#8fdcff']].map(([x, y, f]) => sq(x * 38, y * 38, f, 36)).join(''),
    suma: () => [[0, 0, 2, .75], [1, 0, 4, .6], [2, 0, 2, .75], [0, 1, 8, .45], [1, 1, 8, .45], [2, 1, 4, .6], [1, 2, 1, .9]].map(([x, y, t, o]) => sq(x * 50, y * 50, w(o), 46) + tx(x * 50 + 23, y * 50 + 32, t, k, 26)).join('') + `<circle cx="123" cy="123" r="23" fill="${k}"/>` + tx(123, 131, '×2', '#fff', 22),
    buscaminas: () => { const v = [0, 1, 'f', 1, 0, 2, 3, 2, 1, 2, 'm', 'c', 'c', 'c', 'c', 'c']; return G((x, y, i) => sq(x * 38, y * 38, v[i] === 'c' ? '#2f9f77' : v[i] === 'f' ? '#2f9f77' : w(.55)) + (v[i] > 0 ? tx(x * 38 + 17, y * 38 + 25, v[i]) : '')) + `<g transform="translate(82 6)"><path d="M6 21V2" stroke="${k}" stroke-width="3" stroke-linecap="round"/><path d="M7 2l13 6-13 6z" fill="#fff"/></g><g transform="translate(81 81)">${MINE.replace(/<\/?svg[^>]*>/g, '')}</g>`; },
    mahjong: () => [[0, 8, 4], [50, 8, 31], [100, 8, 9], [25, 76, 34], [75, 76, 11]].map(([x, y, f]) => `<rect x="${x + 3}" y="${y + 4}" width="45" height="58" rx="3" fill="#0c2326"/><rect x="${x}" y="${y}" width="45" height="58" rx="3" fill="#fffdf6"/><svg x="${x}" y="${y}" width="45" height="58" ${mjFace(f).slice(4)}`).join(''),
    frascos: () => [[2, ['#4aa8ff', '#ffd23f', '#ff6a5e']], [54, ['#ff8ac8', '#ff8ac8', '#ff8ac8', '#ff8ac8']], [106, ['#ffd23f', '#4aa8ff']]].map(([x, c], i) => `<clipPath id="${uid}${i}"><path d="M${x} 16h38v100a19 19 0 0 1-38 0z"/></clipPath><g clip-path="url(#${uid}${i})"><path d="M${x} 16h38v120h-38z" fill="${w(.45)}"/>${c.map((f, j) => `<path d="M${x} ${108 - j * 27}h38v28h-38z" fill="${f}"/>`).join('')}</g><path d="M${x - 4} 10h46v8h-46z" fill="${k}"/>`).join(''),
    conecta: () => G((x, y) => sq(x * 38, y * 38, w(.3))) + [['M17 17v76h38', '#fff', 17, 17, 55, 93], ['M55 17h76v38', k, 55, 17, 131, 55], ['M55 55h38v76H17', '#ffd55e', 55, 55, 17, 131]].map(([q, f, a, b, c, e]) => `<path d="${q}" fill="none" stroke="${f}" stroke-width="13" stroke-linecap="butt" stroke-linejoin="miter"/><circle cx="${a}" cy="${b}" r="14" fill="${f}"/><circle cx="${c}" cy="${e}" r="14" fill="${f}"/>`).join(''),
    solitario: () => [[0, 0, -9, 13, 0], [30, 14, 2, 12, 1], [62, 34, 13, 11, 2]].map(([x, y, a, v, s]) => cardArt(x, y, a, v, s)).join(''),
    piramide: () => [[50, 0, 9, 1], [28, 30, 4, 0], [72, 30, 7, 3], [6, 62, 6, 2], [50, 62, 13, 1], [94, 62, 5, 3]].map(([x, y, v, s]) => cardArt(x, y, 0, v, s, .72)).join(''),
    flechas: () => [['M17 131V17', 17, 6, 0], ['M55 131V93h38v38h38V60', 131, 48, 0], ['M55 17h38v38H62', 50, 55, 270]].map(([q, x, y, a], i) => `<path d="${q}" fill="none" stroke="${i === 1 ? '#fff' : k}" stroke-width="12" stroke-linecap="butt" stroke-linejoin="miter"/><path transform="translate(${x} ${y}) rotate(${a})" d="M0-10L16 13H-16z" fill="${i === 1 ? '#fff' : k}" stroke="${i === 1 ? '#fff' : k}" stroke-width="2" stroke-linejoin="miter"/>`).join(''),
    retazos: () => [[0, 0, 2, 2, '#ff9c86', 4], [2, 0, 2, 1, '#8fd4ff', 2], [2, 1, 1, 3, '#c9b0ff', 3], [3, 1, 1, 2, '#ffe08a', 2], [0, 2, 2, 2, k, ''], [3, 3, 1, 1, '#fff', '']].map(([x, y, a, b, f, t]) => `<rect x="${x * 38}" y="${y * 38}" width="${a * 38 - 4}" height="${b * 38 - 4}" rx="3" fill="${f}"/>` + tx(x * 38 + a * 19 - 2, y * 38 + b * 19 + 6, t)).join('')
  };
  return `<svg class="art" viewBox="-2 -2 152 152" aria-hidden="true">${A[g]()}</svg>`;
};
const I = {
  lib: '<path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', undo: '<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>', bulb: '<path d="M9 18h6M10 21h4M8.500 15A6 6 0 1 1 15.500 15c-.7.600-1 1.300-1 2h-5c0-.7-.3-1.400-1-2z"/>', redo: '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>', help: '<path d="M9 9a3 3 0 1 1 4.200 2.700c-.8.400-1.200 1-1.200 1.900M12 17.500v.01"/><circle cx="12" cy="12" r="9.500"/>',
  son: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', soff: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16.500 9.500l5 5M21.500 9.500l-5 5"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>', moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',
  cfg: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
  plus: '<path d="M8 3h8M9 3v15a3 3 0 0 0 6 0V3M12 8v5M9.500 10.500h5"/>',
  swap: '<path d="M4 9h14l-4-4M20 15H6l4 4"/>', pencil: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>', erase: '<path d="M9 6h11v12H9l-6-6zM12.500 9.500l5 5M17.500 9.500l-5 5"/>', flag: '<path d="M6 21V4l12 4.500L6 13"/>', dots: '<path d="M6 6v.01M12 6v.01M18 6v.01M6 12v.01M12 12v.01M18 12v.01M6 18v.01M12 18v.01M18 18v.01" stroke-width="3.500"/>', skip: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c5 0 5-10 10-10h3M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- Créditos: ninguno de estos juegos es creación propia ---------- */
const CREDIT = {
  rescate: ['los juegos de reventar bloques, como Toon Blast, de Peak', ''],
  burbujas: ['Puzzle Bobble, de Taito', ''], ladrillos: ['Breakout, de Atari', ''], carrera: ['los clásicos de carreras, como OutRun, de Sega', ''], batalla: ['un juego tradicional de lápiz y papel', 'Popularizado como Battleship por Milton Bradley.'],
  grua: ['Tower Bloxx, de Digital Chocolate', ''],
  rebote: ['Helix Jump, de Voodoo', ''],
  autitos: ['Rush Hour, de Nob Yoshigahara', ''], bandejas: ['Coffee Mania', ''],
  vibora: ['Snake, del Nokia 6110', 'Creado por Taneli Armanto. Viene de Blockade, de 1976.'],
  reversi: ['Reversi, un juego inglés del siglo XIX', ''],
  letras: ['Boggle, de Allan Turoff', ''], memo: ['el memorice tradicional', ''], cajas: ['Puntos y cajas, de Édouard Lucas', ''],
  cuatro: ['Connect 4, de Howard Wexler', ''], ajedrez: ['el ajedrez tradicional', ''],
  nono: ['los nonogramas japoneses', ''],
  dosmil: ['2048, de Gabriele Cirulli', 'Basado en 1024 y Threes.'], palabra: ['Wordle, de Josh Wardle', ''],
  frascos: ['los juegos de ordenar líquidos', 'Como Water Sort Puzzle.'],
  reinas: ['Queens, de LinkedIn', 'De la familia de puzles Star Battle.'], sudoku: ['Sudoku', 'Puzle clásico. Su versión moderna se atribuye a Howard Garns y la popularizó Nikoli.'],
  trazo: ['Zip, de LinkedIn', ''], bloques: ['Tetris', 'Creado por Alekséi Pázhitnov.'], flechas: ['los juegos de despejar flechas', 'Como Arrows: Puzzle Escape.'],
  suma: ['Sumbreak, de LinkedIn', ''], conecta: ['los juegos de unir puntos', 'Como Flow Free, de la familia Numberlink.'], solitario: ['Klondike', 'Solitario tradicional de naipes.'],
  buscaminas: ['Buscaminas', 'Juego clásico, popularizado por Microsoft.'], piramide: ['Pirámide', 'Solitario tradicional de naipes.'], retazos: ['Patches, de LinkedIn', 'Emparentado con Shikaku, de Nikoli.'],
  mahjong: ['Mahjong solitario', 'Creado por Brodie Lockard y popularizado como Shanghai.']
};
const FROM = { rescate: 'Juegos como Toon Blast, de Peak', burbujas: 'Puzzle Bobble, de Taito', ladrillos: 'Breakout, de Atari', carrera: 'OutRun, de Sega', batalla: 'Juego tradicional', grua: 'Tower Bloxx, de Digital Chocolate', rebote: 'Helix Jump, de Voodoo', autitos: 'Rush Hour, de N. Yoshigahara', bandejas: 'Coffee Mania', vibora: 'Snake, de T. Armanto', reinas: 'Queens, de LinkedIn', sudoku: 'Clásico, de Howard Garns', trazo: 'Zip, de LinkedIn', bloques: 'Tetris, de A. Pázhitnov', flechas: 'Arrows: Puzzle Escape', suma: 'Sumbreak, de LinkedIn', conecta: 'Flow Free y Numberlink', solitario: 'Klondike, tradicional', buscaminas: 'Minesweeper, clásico', piramide: 'Naipes, tradicional', retazos: 'Patches, de LinkedIn', mahjong: 'Shanghai, de B. Lockard', frascos: 'Water Sort Puzzle', dosmil: '2048, de G. Cirulli', palabra: 'Wordle, de J. Wardle', nono: 'Nonogramas japoneses', cuatro: 'Connect 4, de H. Wexler', ajedrez: 'Tradicional', reversi: 'Clásico del siglo XIX', letras: 'Boggle, de A. Turoff', memo: 'Tradicional', cajas: 'La Pipopipette, de É. Lucas' };
const panel = (title, body) => { const h = $('#help'); h.onchange = null; h.className = 'slim'; h.innerHTML = `<header><h2 id="helpT">${title}</h2><button class="ic" id="x" aria-label="Cerrar">${ico('x')}</button></header>${body}`; h.querySelector('#x').onclick = () => h.close(); if (!h.open) h.showModal(); return h; };
function credits() {
  panel('Créditos', `<p>Ninguno de estos juegos es de mi creación. Cada uno se inspira en:</p><dl class="cred">${ORDER.map(g => `<div><dt>${GAMES[g].name}</dt><dd>${FROM[g]}</dd></div>`).join('')}</dl><p class="tiny">Las marcas son de sus dueños, sin afiliación con Recreo. Código y diseño © 2026 triniswinburn.</p>`);
}
$('#cred').onclick = credits;

/* ---------- Inicio ---------- */
const isDark = () => (root.style.colorScheme || root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark';
function applyMode() { root.style.colorScheme = S.set.mode || ''; root.classList.toggle('hc', S.set.hc ?? matchMedia('(prefers-contrast:more)').matches); root.classList.toggle('calm', !!S.set.calm); }
function settings() {
  const on = { snd: S.set.snd, hc: root.classList.contains('hc'), calm: calm(), clock: S.set.clock };
  const sw = (k, n, extra = '') => `<div class="sw"><label for="s-${k}">${n}</label>${extra}<input type="checkbox" role="switch" id="s-${k}" ${on[k] ? 'checked' : ''}></div>`;
  const h = panel('Ajustes', `<fieldset class="seg"><legend class="sr">Tema</legend>${[['', 'Auto'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([v, n]) => `<label><input type="radio" name="tema" value="${v}" ${(S.set.mode || '') === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>${sw('snd', 'Sonido', '<button class="lk" id="try">Probar</button>')}${sw('clock', 'Mostrar tiempo')}${sw('hc', 'Más contraste')}${sw('calm', 'Menos movimiento')}<button class="lk wipe" id="wipe">Borrar mi progreso</button>`);
  h.querySelector('#wipe').onclick = wipe;
  h.querySelector('#try').onclick = () => { if (!S.set.snd) { S.set.snd = true; S.set.ts = Date.now(); saveLocal(); } wake({ type: 'click' }); testSound(); };
  h.onchange = e => { const t = e.target; if (t.name === 'tema') S.set.mode = t.value; else S.set[t.id.slice(2)] = t.checked; S.set.ts = Date.now(); applyMode(); tick(); saveLocal(); if (t.id === 's-snd') { if (t.checked) { wake({ type: 'click' }); setTimeout(() => [4, 7, 9].forEach((n, i) => setTimeout(() => snd(n, .1), i * 110)), 120); } else hush(); } };
}
function wipe() {
  const h = panel('¿Borrar tu progreso?', `<p>Se eliminan niveles, récords y partidas a medias en este equipo. No se puede deshacer.</p><div class="duo"><button id="yes" class="danger">Borrar</button><button class="cta" id="no">Cancelar</button></div>`);
  h.querySelector('#no').onclick = settings; h.querySelector('#no').focus();
  h.querySelector('#yes').onclick = () => { if (P) { P.over = true; P.api?.destroy?.(); P = null; } S = { ...blank(), ep: Date.now(), set: { ...S.set, ts: Date.now() } }; saveLocal(true); h.close(); cur = null; setHash(''); home(); show('home'); say('Progreso borrado'); $('#sum').textContent = 'Todo borrado. Partes de cero.'; };
}
$('#cfg').insertAdjacentHTML('afterbegin', ico('cfg')); $('#cfg').onclick = settings;
$('#lib').insertAdjacentHTML('afterbegin', ico('lib')); $('#lib').onclick = toHome;
$('#logo').onclick = () => view === 'home' ? scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }) : toHome();
const STAR = '<svg class="str" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200l2.700 5.700 6.100.800-4.500 4.300 1.100 6.200L12 17.200l-5.400 3 1.100-6.200L3.200 9.700l6.100-.8z"/></svg>';
const favs = () => (S.set.fav || []).filter(g => ORDER.includes(g)), isFav = g => favs().includes(g);
const BRIEF = {
  rescate: 'Abre camino y salva a la ovejita',
  burbujas: 'Apunta y junta tres iguales', ladrillos: 'Rebota la pelota y rompe el muro', carrera: 'En autos, esquí o en el agua', batalla: 'Hunde la flota de la IA',
  grua: 'Suelta los pisos y arma la torre',
  rebote: 'Gira la torre y deja caer la pelota',
  autitos: 'Despeja el paso y saca el auto rojo', bandejas: 'Llena cada bandeja con su color',
  vibora: 'Come, crece y no choques',
  reversi: 'Encierra fichas y dalas vuelta',
  letras: 'Une letras y forma palabras', memo: 'Recuerda dónde está cada pareja', cajas: 'Une puntos y cierra cajas',
  cuatro: 'Junta cuatro fichas seguidas', ajedrez: 'Dale jaque mate a su rey',
  nono: 'Sigue los números y aparece un dibujo',
  dosmil: 'Desliza y junta números iguales', palabra: 'Adivina la palabra secreta',
  frascos: 'Vierte y ordena los colores',
  reinas: 'Una reina por fila, columna y color', sudoku: 'Completa la grilla sin repetir números', trazo: 'Une los números con una sola línea', bloques: 'Encaja las piezas y limpia filas',
  flechas: 'Saca las flechas sin que choquen', suma: 'Junta iguales hasta dejar una ficha', conecta: 'Une los colores sin cruzar líneas', solitario: 'Ordena los palos del as al rey',
  buscaminas: 'Despeja el campo y evita las minas', piramide: 'Saca parejas de cartas que sumen 13', retazos: 'Cubre la grilla con rectángulos', mahjong: 'Empareja fichas iguales y libres'
};
const TABS = { fav: ['Favoritos', g => isFav(g)], solo: ['En solitario', g => !GAMES[g].vs], ia: ['Contra la IA', g => GAMES[g].vs] };
const tabNow = () => Object.hasOwn(TABS, S.set.tab || '') ? S.set.tab : favs().length ? 'fav' : 'solo';
function toTab(t, keep) {
  if (t === tabNow() && S.set.tab) return; S.set.tab = t; S.set.ts = Date.now(); saveLocal(); snd(3, .05); home(); if (keep) $('#tab-' + t).focus({ preventScroll: true });
  const y = $('#tabs').offsetTop; if (scrollY > y) scrollTo(0, y); replay($('#bento'), 'swap');
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) toTab(b.dataset.t, true); });
$('#tabs').addEventListener('keydown', e => { const k = Object.keys(TABS), i = k.indexOf(tabNow()), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: k.length - 1 }[e.key]; if (n == null) return; e.preventDefault(); toTab(k[(n + k.length) % k.length], true); });
function home() {
  applyMode();
  const now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - (now.getDay() + 6) % 7); let days = 0;
  for (let i = 0; i < 7; i++) { const d = new Date(mon); d.setDate(mon.getDate() + i); if (S.days[dayKey(d)]) days++; }
  const live = savedOf;
  let n = 0; const tile = g => {
    const st = live(g) ? `<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg><span><span class="sr">Continuar en </span>${lvName(g, S.saved[g].d)}<br>${mmss(S.saved[g].t)}</span>` : points(g) ? `<span>Rango ${rank(g).n}</span>` : '<span>Nuevo</span>';
    return `<div class="tw" data-w="${g}" style="--a:${GAMES[g].color};--i:${n++}"><button class="tile" data-g="${g}"><b>${GAMES[g].name}</b><span class="ds">${BRIEF[g]}</span>${art(g)}<span class="st">${st}</span></button><button class="fav" data-f="${g}" aria-pressed="${isFav(g)}" title="${isFav(g) ? 'Quitar de favoritos' : 'Dejar en favoritos'}" aria-label="${GAMES[g].name} en favoritos">${STAR}</button></div>`;
  };
  const k = tabNow(), list = [...ORDER.filter(live).sort((a, b) => S.saved[b].ts - S.saved[a].ts), ...ORDER.filter(g => !live(g))].filter(TABS[k][1]);
  $('#tabs').innerHTML = Object.keys(TABS).map(t => `<button type="button" role="tab" id="tab-${t}" data-t="${t}" aria-controls="bento" aria-selected="${t === k}" tabindex="${t === k ? 0 : -1}">${TABS[t][0]}</button>`).join('');
  $('#bento').setAttribute('aria-labelledby', 'tab-' + k);
  $('#bento').innerHTML = list.length ? `<div class="grid">${list.map(tile).join('')}</div>` : `<div class="none">${STAR}<p>Aún no tienes favoritos.</p><p>Toca la estrella de un juego para dejarlo aquí.</p></div>`;
  let won = 0; for (const g in S.g) S.g[g].forEach(x => won += x?.w || 0);
  $('#sum').textContent = won ? `${won} ${won === 1 ? 'partida resuelta' : 'partidas resueltas'}, jugaste ${days} ${days === 1 ? 'día' : 'días'} esta semana` : 'Elige un juego y parte por el nivel suave.';
}
// Mueve las fichas a su nuevo lugar en vez de saltar
function toggleFav(g, el) {
  const on = !isFav(g); S.set.fav = on ? [...favs(), g] : favs().filter(x => x !== g); S.set.ts = Date.now(); saveLocal(true); snd(on ? 7 : 2, .08); say(on ? `${GAMES[g].name} quedó en favoritos` : `${GAMES[g].name} salió de favoritos`);
  if (view !== 'home') return;
  const at = {}; document.querySelectorAll('.tw').forEach(t => at[t.dataset.w] = t.getBoundingClientRect()); home();
  document.querySelectorAll('.tw').forEach(t => { const a = at[t.dataset.w], b = t.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top; if ((x || y) && !calm()) { if (t.dataset.w === g) t.style.zIndex = 3; t.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' }).finished.catch(() => {}).then(() => t.style.zIndex = ''); } });
  ($(`.fav[data-f=${g}]`) || $('#tab-fav')).focus({ preventScroll: true });
}
$('#bento').addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) return toggleFav(f.dataset.f); const b = e.target.closest('[data-g]'); if (b) toSetup(b.dataset.g, b); });

/* ---------- Dificultad ---------- */
function bars(g, d) {
  if (GAMES[g].vs) return '';
  const sc = d === 4, r = (S.g[g]?.[d]?.r || []).filter(q => q.w).slice(-10); if (r.length < 2) return '';
  const v = r.map(q => sc ? q.p : q.s), mx = Math.max(...v), best = sc ? mx : Math.min(...v);
  return `<div class="hist"><p>Tus últimas ${r.length} en ${lvName(g, d).toLowerCase()}. ${sc ? 'Más alta es más puntos.' : 'Más baja es más rápida.'}</p><div class="bars" role="img" aria-label="${v.map(x => sc ? x : mmss(x)).join(', ')}">${v.map((x, i) => `<i class="${x === best ? 'b' : ''}" style="--v:${Math.max(.08, x / (mx || 1))};--i:${i}"></i>`).join('')}</div></div>`;
}
function setup(g) {
  const m = GAMES[g], el = $('#setup'), sv = savedOf(g), adv = advise(g); picked = sv ? sv.d : adv; el.style.setProperty('--a', m.color);
  el.innerHTML = `<div class="wrap"><div class="cols"><div class="hero in"><h1 tabindex="-1" style="outline:0">${m.name}</h1><p style="--i:1">${m.desc}</p><p class="by" style="--i:1">Inspirado en ${CREDIT[g][0]}</p><button class="tx" id="fv" style="--i:1" aria-pressed="${isFav(g)}">${STAR}Favorito</button>${art(g)}</div><div class="in">${m.kinds ? `<fieldset class="seg kinds"><legend class="sr">Tipo de carrera</legend>${m.kinds.map((n, i) => `<label><input type="radio" name="kind" value="${i}" ${i === (S.set.race || 0) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>` : ''}
  <fieldset class="lv"><legend class="sr">Dificultad</legend>${SHOWN.filter(d => m.subs[d]).map(d => { const s = m.subs[d], x = S.g[g]?.[d]; return `<label><input type="radio" name="d" value="${d}" ${d === picked ? 'checked' : ''}><b>${lvName(g, d)}${d === adv ? '<em>Para ti</em>' : ''}</b><small>${s}</small><span class="r">${d === 4 ? (x?.s ? `Récord <strong>${x.s}</strong>` : '') : m.vs ? (x?.s ? `Mejor racha <strong>${x.s}</strong>` : '') : x?.b ? `Récord <strong>${mmss(x.b)}</strong>` : x?.m ? `Llegaste a <strong>${x.m}</strong>` : ''}</span></label>`; }).join('')}</fieldset>
  <div id="hs" style="--i:1"></div><div class="btns" style="--i:2"><button class="cta" id="go"></button></div></div></div></div>`;
  const upd = () => { const c = sv && sv.d === picked; $('#go').textContent = c ? m.vs ? 'Continuar partida' : `Continuar en ${mmss(sv.t)}` : picked === 4 || m.vs ? 'Jugar' : `Jugar nivel ${(S.g[g]?.[picked]?.w || 0) + 1}`; $('#hs').innerHTML = bars(g, picked); };
  upd(); el.querySelector('.lv').onchange = e => { picked = +e.target.value; snd(picked * 2); upd(); };
  const kd = el.querySelector('.kinds'); if (kd) kd.onchange = e => { S.set.race = +e.target.value; S.set.ts = Date.now(); saveLocal(true); snd(3 + S.set.race * 2); };
  $('#fv').onclick = () => { toggleFav(g); $('#fv').setAttribute('aria-pressed', isFav(g)); }; $('#go').onclick = () => toPlay(g, picked, sv && sv.d === picked);
}

/* ---------- Partida ---------- */
let P = null;
function start(g, d, resume) {
  const m = GAMES[g], x = st(g, d), sv = S.saved[g], ok = resume && sv && !sv.x && sv.d === d;
  P = { g, d, id: Math.random(), t: ok ? sv.t : 0, h: ok ? sv.h : 0, hist: ok ? sv.hist || [] : [], over: false, asking: false, paused: false, seen: performance.now(), lvl: x.w + 1 };
  const p = ok ? sv.p : m.make(E.rng(`${g}-${d}-${x.w + 1}-${x.k}${LIVE(g) ? '-' + Date.now() : ''}`), d, x.w + x.k);
  const el = $('#play'); el.style.setProperty('--a', m.color);
  el.innerHTML = `<header class="head"><h1>${m.name}<small>${lvName(g, d)}${d !== 4 && !m.vs ? `, nivel ${P.lvl}` : ''}</small></h1><button id="clock" aria-label="Mostrar u ocultar el tiempo"></button><button class="tx" id="bk" title="La partida queda guardada">Niveles</button><button class="tx" id="how">Ayuda</button></header><div class="stage"><div class="board"></div></div><div class="side"><div id="msg" role="status"></div><div id="ctl"></div><div class="tools" id="tools"></div></div>`;
  $('#ctl').style.cssText = 'display:grid;gap:10px';
  const me = P, msg = $('#msg'), alive = f => (...a) => P === me && f(...a); let base = '', mt;
  me.ctx = {
    p, d, v: ok ? sv.v : m.init(p), board: el.querySelector('.board'), controls: $('#ctl'),
    locked: () => me.over || me.asking || me.paused || $('#help').open,
    tool: (i, n, f) => { const b = $h('button', 'tool'); b.innerHTML = ico(i) + `<span>${n}</span>`; b.onclick = () => { if (!me.over && !me.asking) f(); }; $('#tools').append(b); return b; },
    say: alive((t, sticky) => { if (me.asking) return; if (sticky) { base = t; if (!mt) msg.textContent = t; return; } clearTimeout(mt); mt = 0; msg.textContent = t || base; if (t) mt = setTimeout(() => { mt = 0; if (P === me && !me.asking) msg.textContent = base; }, 4200); }),
    ask: (t, opts) => { me.asking = true; clearTimeout(mt); mt = 0; msg.replaceChildren($h('p', '', t)); const row = $h('div', 'opts'); msg.append(row); opts.forEach(([n, f]) => { const b = $h('button', '', n); b.onclick = () => { me.asking = false; msg.textContent = base; f(); if (P === me) focusBoard(); }; row.append(b); }); msg.querySelector('button').focus({ preventScroll: true }); },
    push: s => { me.hist.push(s || JSON.stringify(me.ctx.v)); if (me.hist.length > 60) me.hist.shift(); },
    save: alive(() => store()), help: () => { me.h++; }, fail: () => record(0), renew: () => { st(g, d).k++; again(); },
    win: alive((from, o = {}) => finish(true, from, o)), lose: alive(o => finish(false, null, o)), end: alive((res, from, o = {}) => finish(res > 0, from, { ...o, res }))
  };
  el.querySelector('#bk').onclick = () => { store(); const t = $('#play .board'); if (P.t < 2 && !P.hist.length) S.saved[g] = { x: 1, ts: Date.now() }; toSetup(g, t); };
  $('#clock').onclick = () => { S.set.clock = !S.set.clock; tick(); saveLocal(); };
  $('#how').onclick = () => howTo(g);
}
function finishMount() {
  const { ctx, api, g } = P, me = P;
  if (!api.noUndo) ctx.tool('undo', 'Deshacer', () => { if (!me.hist.length) return ctx.say('No hay nada que deshacer.'); if (GAMES[g].vs) me.h++; const v = JSON.parse(me.hist.pop()); for (const k in ctx.v) delete ctx.v[k]; Object.assign(ctx.v, v); snd(0); api.draw(); store(); });
  if (!api.noHint) ctx.tool('bulb', 'Pista', () => { me.h++; snd(8); api.hint(); store(); });
  if (api.pausable) { const b = ctx.tool('redo', 'Pausa', () => { me.paused = !me.paused; b.setAttribute('aria-pressed', me.paused); ctx.say(me.paused ? 'En pausa' : ''); }); b.querySelector('svg').innerHTML = '<path d="M9 6v12M15 6v12"/>'; me.pause = b; }
  if (!api.noRestart) ctx.tool('redo', 'Reiniciar', () => again(true));
  if (!LIVE(g)) ctx.tool('skip', 'Otro', () => { ctx.renew(); });
  tick(); if (!Object.values(S.g[g] || {}).some(x => x?.r.length) && !S.saved[g]) howTo(g);
}
function again(same) {
  const { g, d, ctx } = P, p = ctx.p; leave(); S.saved[g] = same && !LIVE(g) ? { d, p, v: GAMES[g].init(p), hist: [], t: 0, h: 0, ts: Date.now() } : { x: 1, ts: Date.now() };
  start(g, d, same && !LIVE(g)); P.api = GAMES[g].mount(P.ctx); finishMount(); saveLocal(); focusBoard();
}
const focusBoard = () => { const b = P?.ctx.board; (b?.querySelector('[tabindex="0"]') || b)?.focus({ preventScroll: true }); };
function store() { if (!P || P.over) return; count(); const { ctx } = P; S.saved[P.g] = JSON.parse(JSON.stringify({ d: P.d, p: ctx.p, v: ctx.v, hist: P.hist.slice(-20), t: P.t, h: P.h, ts: Date.now() })); saveLocal(); }
function leave() { if (!P) return; const q = P; if (!q.over) store(); P = null; q.api?.destroy?.(); if ($('#help').open) $('#help').close(); }
function count() { const n = performance.now(); if (P && !P.over && !P.paused && !$('#help').open && !document.hidden) P.t += Math.min(1.5, (n - P.seen) / 1000); if (P) P.seen = n; }
function tick() { if (!P) return; count(); const c = $('#clock'); if (c) { const lf = P.api?.left?.(), on = S.set.clock || lf != null, t = mmss(lf != null ? Math.ceil(lf) : Math.floor(P.t)); c.textContent = on ? t : 'Tiempo'; c.setAttribute('aria-label', lf != null ? `Quedan ${t}` : S.set.clock ? `Tiempo ${t}, ocultar` : 'Tiempo oculto, mostrar'); } }
setInterval(tick, 500);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (P) { const n = performance.now(); if (!P.over && !P.paused) P.t += Math.min(1.5, (n - P.seen) / 1000); P.seen = n; store(); if (P.pause && !P.paused && !P.over) P.pause.click(); } push(); } else if (P) P.seen = performance.now(); });
function howTo(g) {
  const m = GAMES[g], h = panel(m.name, `<ul>${m.how.map(x => `<li>${x}</li>`).join('')}</ul><p class="tiny">${m.vs && g !== 'carrera' ? 'Pista y Deshacer cuentan como ayuda: ganas igual, sin sumar a la racha.' : g === 'bloques' || g === 'vibora' || g === 'rebote' || g === 'grua' || g === 'ladrillos' || g === 'carrera' ? 'La partida se guarda si sales.' : 'Las pistas son libres. El récord cuenta solo sin ayuda.'} Inspirado en ${CREDIT[g][0]}.</p><div class="duo"><button id="oth">Ajustes</button><button class="cta" id="ok">Jugar</button></div>`);
  h.querySelector('#ok').onclick = () => h.close(); h.querySelector('#oth').onclick = settings; h.querySelector('#ok').focus();
}
$('#help').addEventListener('click', e => { if (e.target === $('#help')) $('#help').close(); });
$('#help').addEventListener('close', () => { if (P) { P.seen = performance.now(); if (view === 'play') focusBoard(); } });

function record(w, o = {}) { const x = st(P.g, P.d); x.r.push({ t: Date.now(), s: Math.round(P.t), h: P.h, w, p: o.score || 0 }); x.r = x.r.slice(-40); S.days[dayKey()] = (S.days[dayKey()] || 0) + 1; return x; }
function finish(won, from, o) {
  count(); const me = P; me.over = true; const { g, d } = me, x = st(g, d), before = { ...x, r: x.r.slice() }, rk = rank(g), t = Math.round(me.t), adv0 = advise(g);
  const vs = GAMES[g].vs, tie = vs && !o.res; if (tie) me.h ||= 1;
  record(won || tie ? 1 : 0, o); if (o.m) x.m = Math.max(x.m, o.m); if (!won && GAMES[g].fresh) x.k++;
  if (won) { x.w++; if (!vs && !me.h && (!x.b || t < x.b) && d !== 4) x.b = t; if (o.score) x.s = Math.max(x.s, o.score); }
  S.saved[g] = { x: 1, ts: Date.now() }; saveLocal(true);
  if (won) [0, 2, 4, 5, 7, 9].forEach((n, i) => setTimeout(() => snd(n, .1), i * 75)); else snd(-5, .1);
  const past = before.r.filter(q => q.w && !q.h), avg = past.length > 1 ? past.reduce((s, q) => s + q.s, 0) / past.length : 0, L = lvName(g, d).toLowerCase(), adv = advise(g);
  // Mensajes con hechos: comparan solo con marcas propias
  let big = d === 4 ? String(o.score) : mmss(t), h, s = '';
  if (vs) {
    const run = streak(x.r); if (run > x.s) { x.s = run; saveLocal(true); }
    big = won ? 'Ganaste' : tie ? 'Empate' : 'Perdiste'; h = won ? me.h ? 'Le ganaste a la IA con ayuda' : run > 1 ? `Llevas ${run} seguidas en ${L}` : `Le ganaste a la IA en ${L}` : tie ? 'Nadie ganó esta vez' : 'Esta vez ganó la IA';
    s = won ? me.h ? `${before.s ? `Tu racha sigue en ${run}. ` : ''}Suma cuando ganas sin pistas ni deshacer.` : run > before.s && before.s ? 'Es tu mejor racha en este nivel.' : before.s ? `Tu mejor racha es ${x.s}.` : 'Gana la próxima y armas una racha.' : tie ? 'El empate no corta tu racha.' : `${x.s ? `Tu mejor racha en ${L} es ${x.s}. ` : ''}${GAMES[g].both ? '' : `En la próxima ${turnOf(g, d) > 0 ? 'partes tú' : 'parte la IA'}.`}`;
  }
  else if (!won) { big = o.big || String(o.m); h = o.text; s = o.sub ? o.sub : before.m && o.m > before.m ? `Es tu mejor intento en ${L}. Antes habías llegado a ${before.m}.` : before.m ? `Tu mejor intento en ${L} es ${Math.max(before.m, o.m)}.` : 'Ya tienes una marca que superar.'; }
  else if (d === 4) { h = !before.s ? 'Tu primera marca' : o.score > before.s ? 'Nuevo récord' : 'Partida terminada'; s = before.s ? (o.score > before.s ? `Superaste tu récord por ${o.score - before.s} puntos.` : `Tu récord es ${before.s}.`) : 'Desde ahora compites contra este puntaje.'; }
  else if (me.h) { h = 'Resuelto con ayuda'; s = `Usaste ${me.h} ${me.h === 1 ? 'pista' : 'pistas'}. Avanzas igual, y el récord queda para una sin ayuda.`; }
  else if (!before.b) { h = `Tu primera marca en ${L}`; s = 'Sin pistas. Desde ahora compites contra este tiempo.'; }
  else if (t < before.b) { h = 'Nuevo récord'; s = `${mmss(before.b - t)} menos que tu mejor tiempo anterior.`; }
  else if (avg && t < avg - 1) { h = 'Más rápida que tu promedio'; s = `${mmss(avg - t)} menos de lo que sueles tardar. Tu récord es ${mmss(before.b)}.`; }
  else { h = 'Resuelto sin ayuda'; s = `Tu récord en ${L} es ${mmss(before.b)}.`; }
  if (o.note) s = o.note + s;
  const up = won && d !== 4 && adv !== adv0 && LADDER.indexOf(adv) > LADDER.indexOf(d); if (up) s += ` Llevas tres seguidas sin ayuda: ${LV[adv].toLowerCase()} ya está a tu alcance.`;
  setTimeout(async () => {
    if (P !== me) return; const job = ++floodJob, end = await sweep(GAMES[g].color, circle(from), circle(from, 1), 700); if (job !== floodJob) return;
    const r2 = rank(g), nd = up ? adv : d, el = $('#done'); el.style.setProperty('--a', GAMES[g].color);
    el.innerHTML = `<div class="wrap"><div class="fin in"><div class="big${o.big || vs ? ' txt' : ''}">${big}</div><h1 tabindex="-1" style="--i:1;outline:0">${h}</h1><p style="--i:2">${s}</p><div style="--i:3">${bars(g, d)}${o.extra || ''}</div>${won ? `<div style="--i:4;margin-top:14px"><p>${r2.n > rk.n ? `Subiste a rango ${r2.n} en ${GAMES[g].name}` : `Rango ${r2.n}. Te ${r2.left === 1 ? 'falta 1 punto' : `faltan ${r2.left} puntos`} para el ${r2.n + 1}`}</p><div class="rank"><i style="--v:${r2.n > rk.n ? 0 : rk.v}"></i></div></div>` : ''}<div class="btns" style="--i:5"><button class="cta" id="nx">${vs && !up ? 'Otra partida' : !won ? 'Otra vez' : up ? `Probar ${LV[adv].toLowerCase()}` : d === 4 ? 'Otra vez' : `Nivel ${x.w + 1}`}</button></div></div></div>`;
    leave(); show('done'); setHash(g + '-fin'); end(); if (won) confetti(from); requestAnimationFrame(() => requestAnimationFrame(() => el.querySelector('.rank i')?.style.setProperty('--v', Math.max(.02, r2.v)))); el.querySelector('h1').focus({ preventScroll: true }); say(`${h}. ${s}`);
    $('#nx').onclick = () => toPlay(g, nd);
  }, won ? (calm() ? 100 : 420) : 700);
}
function confetti() {
  if (calm()) return; const c = $('#fx'), x = c.getContext('2d'), D = devicePixelRatio || 1, W = c.width = innerWidth * D, H = c.height = innerHeight * D, col = ['#0c2326', '#fff', ...HUES.slice(0, 5)];
  const q = E.range(70).map(() => ({ x: W * (.5 + (Math.random() - .5) * .5), y: H * 1.02, u: (Math.random() - .5) * W * .0011, v: -H * (.0011 + Math.random() * .0011), s: (7 + Math.random() * 13) * D, r: Math.random() * 6, w: (Math.random() - .5) * .012, c: col[Math.random() * col.length | 0] })); let l = performance.now(), end = l + 2600;
  (function f(t) { const dt = Math.min(40, Math.max(0, t - l)); l = t; x.clearRect(0, 0, W, H); if (t > end || view !== 'done') return x.clearRect(0, 0, W, H); for (const p of q) { p.v += H * .0000017 * dt; p.x += p.u * dt; p.y += p.v * dt; p.r += p.w * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.beginPath(); x.roundRect(-p.s / 2, -p.s / 2, p.s, p.s, p.s * .08); x.fill(); x.restore(); } requestAnimationFrame(f); })(l);
}

document.addEventListener('keydown', e => {
  if (view !== 'play' || !P || $('#help').open || e.ctrlKey && e.key !== 'z' || e.metaKey && e.key !== 'z' || e.altKey) return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); const b = [...document.querySelectorAll('.tool')].find(b => b.textContent === 'Deshacer'); b?.click(); return; }
  if (e.key.toLowerCase() === 'p' && P.pause && !P.api.left) return P.pause.click();
  if (P.ctx.locked()) return;
  const onBtn = document.activeElement?.closest?.('.side,.head'); if (onBtn && (e.key === ' ' || e.key === 'Enter')) return;
  if (P.api.key?.(e)) e.preventDefault(); else if (e.key === 'Escape') $('#play #bk').click();
});
function route() {
  const [g, v] = location.hash.slice(1).split('-');
  if (!Object.hasOwn(GAMES, g)) { if (view !== 'home') toHome(); return; }
  if (v === 'jugar' && savedOf(g)) { if (view !== 'play' || cur !== g) toPlay(g, S.saved[g].d, true); return; }
  if (view !== 'setup' || cur !== g) toSetup(g, view === 'play' ? $('#play .board') : null);
}
addEventListener('popstate', route); addEventListener('hashchange', route);
$('#bento').classList.add('in'); home(); setTimeout(() => $('#bento').classList.remove('in'), 1200); if (Object.hasOwn(GAMES, location.hash.slice(1).split('-')[0])) route();
connect();
// Una pestaña abierta hace rato puede quedarse con una versión vieja: al volver se recarga, y la partida sigue donde estaba
const VER = new URL(document.currentScript?.src || location.href).searchParams.get('v'); if (VER) $('.fine').append($h('span', '', 'Versión ' + VER));
let awayAt = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { awayAt = Date.now(); return; } if (awayAt && Date.now() - awayAt > 9e5) location.reload(); });
