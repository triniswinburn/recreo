{
  // El enlace dice para quién es: #mama o cualquier nombre, como #Ana
  let raw = ''; try { raw = decodeURIComponent(location.hash.slice(1)); } catch {}
  const who = new Map([['mama', 'mamá'], ['hermana', 'hermana']]).get(raw.toLowerCase()) || (/^[\p{L} ]{2,20}$/u.test(raw) ? raw : ''), $ = s => document.querySelector(s);
  if (who) { $('#para').textContent = `Un regalo para\u00a0ti,\u00a0${who}`; $('#feliz').textContent = `Feliz Navidad, ${who}`; }
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, red = ['#c9352f', '#b92b2c', '#d43f37'], green = ['#2f8f5b', '#27804f', '#3a9e68'];
  const heart = 'M12 21.500C7 17 2.500 13.300 2.500 8.500A5 5 0 0 1 12 6.500a5 5 0 0 1 9.500 2C21.500 13.300 17 17 12 21.500z', crown = 'M3 7l5 5 4-7 4 7 5-5-2 10H5zM5.500 18.500h13v2h-13z', flag = 'M6 3h2v18H6zM9 4l10 4.500L9 13z', up = 'M12 3l7 8h-5v10h-4V11H5z', star = 'M12 1l3.100 7.200 7.900.700-6 5.200 1.800 7.700L12 17.700l-6.800 4.100L7 14.100 1 8.900l7.900-.700z', spade = 'M12 2C9 6.500 3 9.500 3 14.200a4.300 4.300 0 0 0 7.800 2.400C10.700 19 9.800 20.500 8 22h8c-1.800-1.500-2.700-3-2.800-5.400a4.300 4.300 0 0 0 7.800-2.400C21 9.500 15 6.500 12 2z';
  // Árbol: estrella, seis filas y tronco. Las fichas de color son los adornos
  const deco = { 3: ['#ff9fc9', svg(crown)], 4: ['#ffd55e', '<span>5</span>'], 8: ['#fffdf6', '<span style="color:#c81e43">中</span>'], 10: ['#74c9ff', '<span>1</span>'], 11: ['#ff8577', svg(up)], 14: ['#fffdf6', svg(heart).replace('<svg ', '<svg style="color:#c81e43" ')], 18: ['#94a4ff', svg(spade)], 21: ['#c3a9ff', '<span style="font-size:.8em">×2</span>'] };
  const spots = [[3.2, 0]]; for (let r = 0; r < 6; r++) for (let c = 0; c <= r; c++) spots.push([3.2 - r / 2 + c, r + 1]); spots.push([2.7, 7], [3.7, 7]);
  const box = spots.map((_, i) => [.7 + i % 6, 3.7 + Math.floor(i / 6)]), mix = box.map((_, i) => i).sort((a, b) => (a * 7 + 3) % 24 - (b * 7 + 3) % 24);
  $('#tiles').innerHTML = spots.map(([x, y], i) => { const [a, b] = box[mix[i]], d = deco[i], c = i === 0 ? 'transparent' : i > 21 ? '#a9743f' : d ? d[0] : green[i % 3]; return `<span class="t${i ? '' : ' star'}" style="--x0:${a};--y0:${b};--x1:${x};--y1:${y};--i:${i};--r:0deg;--c0:${red[(a + b * 2 | 0) % 3]};--c1:${c}">${i === 0 ? `<svg viewBox="0 0 24 24" style="width:135%;color:#f6cf65"><path d="${star}"/></svg>` : d ? d[1] : ''}</span>`; }).join('');
  // Noche de paz: coro sintetizado para esta tarjeta. Parte con el toque, como exigen los celulares
  const song = new Audio('noche.mp3'), mu = $('#mu'); song.preload = 'auto';
  const label = () => { mu.textContent = song.paused ? 'Escuchar música' : 'Silenciar música'; };
  const play = () => { if (song.ended) song.currentTime = 0; song.play().catch(label); };
  for (const e of ['play', 'pause', 'ended']) song.addEventListener(e, label);
  mu.onclick = () => song.paused ? play() : song.pause();
  document.addEventListener('visibilitychange', () => { if (document.hidden) song.pause(); });
  const g = $('#gift');
  g.onclick = () => {
    document.body.className = 'open'; g.disabled = true; g.setAttribute('aria-label', 'Árbol de Navidad hecho con fichas de los juegos'); burst = 1;
    play();
    setTimeout(() => $('#feliz').focus({ preventScroll: true }), 1400);
  };
  // Distancia entre el lugar final del regalo y el centro de la pantalla
  const place = () => { if (document.body.className === 'open') return; g.style.transition = 'none'; g.style.setProperty('--dx', '0px'); g.style.setProperty('--dy', '0px'); const m = $('main').getBoundingClientRect(), b = { x: g.offsetLeft + g.offsetWidth / 2, y: g.offsetTop + g.offsetHeight / 2 }; g.style.setProperty('--dx', m.width / 2 - b.x + 'px'); g.style.setProperty('--dy', m.height / 2 - b.y + g.offsetHeight * .012 + 'px'); void g.offsetWidth; g.style.transition = ''; };
  place(); addEventListener('resize', place); document.fonts?.ready.then(place);
  // Nieve de cuadraditos
  let burst = 0; const cv = $('#snow'), x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let W, H, D, F = [];
  const fit = () => { D = Math.min(2, devicePixelRatio || 1); W = cv.width = innerWidth * D; H = cv.height = innerHeight * D; F = Array.from({ length: Math.min(90, innerWidth / 8) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: (1.5 + Math.random() * 3.5) * D, v: .012 + Math.random() * .03, p: Math.random() * 6 })); };
  addEventListener('resize', fit); fit(); let l = 0;
  (function f(t) { const dt = Math.min(50, t - l || 0); l = t; x.clearRect(0, 0, W, H); x.fillStyle = '#fbf6ea'; for (const q of F) { q.y += q.v * D * dt * (1 + burst * 2); q.x += Math.sin(t / 1400 + q.p) * .012 * dt * D; if (q.y > H) { q.y = -9; q.x = Math.random() * W; } x.globalAlpha = .12 + q.s / D / 11; x.fillRect(q.x, q.y, q.s, q.s); } burst *= .985; if (!still) requestAnimationFrame(f); })(0);
}
