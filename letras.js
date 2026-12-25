/* 2048, Palabra y Nonograma. Las palabras secretas, una lista por dificultad */
const PAL = {
  0: 'calle mirar baile queso bolso ritmo débil araña fecha oreja fuego pecho junio calor señal torta nueve audio subir manta reloj vista nivel danza creer clima feliz tanto valor carga ruido reina disco lento pasto tabla fácil grado ciclo ganar pollo clave ducha banco honor siglo marca cifra rumor mosca sacar fibra siete verde silla clavo cable polvo libre letra punto pluma noche carta llano amigo venta coche rumbo lunar serio madre costa lindo enero dueño local pagar valle conde gente plano norte limón curso magia mundo bicho doble extra avena coral hielo torre poner fruta arroz vuelo autor lleno leche corto fondo flaco campo texto plata cabra bolsa globo vocal etapa comer girar lunes rezar panel litro julio tarde drama',
  1: 'fresa trece largo causa mitad firma claro hogar villa gusto carro perro nieve salto breve banda plaga tarta metal patio carne huevo razón verso cinco cerca turno novio ángel paseo plaza hueco motor robot jabón monte cielo museo chico bajar firme socio falda orden radio barro crear sueño golpe humor pausa metro pedir playa pista grano tocar lejos techo ratón perla ayuda traje poeta árbol hotel lucha sabor trigo aviso vivir viaje solar actor deseo barco apoyo arena abril aroma suelo joven andar salir color lápiz móvil atlas regla radar menta copia broma jugar marzo traer mango libro votar brazo tomar viejo dejar tarea dulce lista juego menor labor pasar pared novia salud pieza trozo clase padre feria abrir papel reino',
  2: 'tiempo cuenta ciudad nombre manera hombre pueblo equipo semana mañana dinero hablar centro cambio frente cuatro seguro llegar grande tierra cuerpo seguir cabeza puesto camino pensar suerte fuerza futuro volver imagen vuelta precio llevar comida agosto prueba blanco medida buscar puerta estilo entrar puerto ayudar fuente evitar espera modelo perder diario sangre fiesta normal efecto unidad simple premio origen prensa juicio verano marcha humano asunto visita cuarto señora lengua pareja doctor hambre sentir riesgo motivo salida gratis contar dormir triste parque barrio diseño debate teatro inicio escena empleo planta evento tamaño lograr enorme compra altura objeto figura elegir correo piedra cadena tienda idioma basura perfil pedido puente novela jueves cocina minuto madera formar regalo cuento animal viento martes bonito sonido oferta luchar probar gracia escala viajar vender examen famoso cuello cerrar lluvia abuela moneda correr cariño mezcla rostro bosque amplio taller abrazo oscuro abuelo saludo hierro veinte corona aceite templo cantar portal sombra espejo dibujo cuidar relato ensayo alerta pelota cortar lector espada tesoro limpio amable ahorro alegre visual vidrio pierna anillo fresco rutina receta helado escudo camisa cuerda jardín camión pasión fútbol máximo rápido último número música página',
  3: 'trabajo momento general acuerdo partido sistema persona familia ejemplo derecho primero posible segundo sentido proceso empresa mundial escuela capital cultura control octubre palabra estudio mercado consejo febrero espacio conocer iglesia central calidad hermano cambiar popular mensaje carrera campaña pequeño muestra oficina natural esperar comprar empezar domingo llamada entrada colegio respeto noticia escrito negocio informe cuidado viernes revista especie destino reforma memoria ciencia aumento miembro usuario hermana mejorar similar recibir materia maestro extraño cumplir peligro intento directo jugador consumo antiguo abogado privado digital planeta actitud belleza terreno artista regreso permiso aspecto aceptar secreto entrega deporte celular bandera palacio llegada navidad guardia tarjeta hermoso espalda cerebro turismo titular resumen lectura archivo alcance mostrar cliente amistad volumen reducir vestido jornada caballo pintura orgullo musical montaña caminar ventana triunfo ofrecer estadio cercano cabello ganador detalle visitar talento cerveza ventaja entorno sonrisa riqueza formato decidir columna anuncio moderno horario gigante testigo paquete leyenda avenida soldado urgente medalla chileno curioso rescate asiento fortuna botella cultivo promesa guardar paisaje refugio naranja estreno cristal milagro humilde esencia vistazo avanzar camarón corazón canción público',
  5: 'tribu talla ficha tramo rollo buque cobro prado plomo celda naval marea viral pulso flora tropa calvo delta ruego mutuo riego sutil rigor farsa tumor colmo apodo sismo gorra optar rubro senda jaula tapar torpe tacto lapso prosa zorro rodar chapa brisa agudo tenor icono hondo yerba sordo oveja licor lecho guiar velar milla brote podio pauta gozar abono morro molde lente veloz rasgo denso tinto hacha audaz busto oasis lucir cauce borda apuro acera rodeo ligar adobe cloro limbo cerco bulto blusa traza mudar atroz chivo cesta pizca jaque dotar tecla dique ébano nácar bizco duelo himno casco lanza noble fluir vigor tenue osado trama ancla balsa nogal cutis furor gruta hiena lince mirto pulpo rugir savia tigre yegua zanja aleta bruma cisne dogma erizo hurto ídolo',
  6: 'laguna eterno harina bronce tabaco colega acento ligero huella esfera tomate orilla empate arroyo tarifa granja filtro divino ritual pastel rancho hierba alivio muñeca franja cuadra brillo casino pirata matriz docena colina brecha payaso paloma boleto abrigo niebla cabina molino tronco récord collar caudal celoso carril umbral flecha aurora toalla timbre bodega atleta amargo trofeo tregua tierno dragón siesta maleta dilema espuma decano abismo fluido calmar empeño corral bigote recreo cabaña rencor masaje pureza cuervo cohete reposo lienzo asedio espina chorro canela barril flauta ceniza tambor facial cresta nevera fatiga cosmos pulgar huerto sirena blando anhelo adorno hocico gusano gancho pereza parche antojo sabana enigma jirafa zafiro rebaño húmedo quieto evadir animar tejado',
  7: 'sincero encargo certeza aliento teclado reflejo estatua sobrino rebelde factura capilla lateral honesto desfile carbono recinto envidia romance mochila disparo agujero tributo portero mineral mascota billete cosecha exitoso brindar socorro rodilla montaje madurez potable higiene fachada cordero relieve cebolla volante extenso cintura cemento aprecio gallina campana validez profeta pasillo celeste ajedrez vegetal mediano equidad dibujar consola semilla monarca juguete crucero sendero perfume navegar inmenso tablero armario viajero ternura tatuaje litoral cortina terraza siembra pañuelo furioso tribuna redondo galaxia carpeta tortuga burbuja padrino muralla aplauso balanza corteza abdomen granito disfraz altitud bandeja apetito respiro escolta canasta espiral diploma modesto firmeza vampiro eclipse acierto suspiro recital energía mejilla intriga gradual dulzura brújula lámpara piragua zapallo hormiga lagarto quijada relente'
};

/* 2048: el tablero cambia al instante y la animación lo acompaña */
const TINTS = ['#ffeecb', '#ffe092', '#ffcd57', '#ffb057', '#ff9a72', '#ff8a86', '#ff94c6', '#dba0ff', '#b0a4ff', '#8cbcff', '#66e0c4', '#b9ec6e'];
const SIDES = [['up', 'arriba', '<path d="M5 15l7-7 7 7"/>'], ['right', 'la derecha', '<path d="M9 5l7 7-7 7"/>'], ['down', 'abajo', '<path d="M5 9l7 7 7-7"/>'], ['left', 'la izquierda', '<path d="M15 5l-7 7 7 7"/>']];
const toward = i => i % 2 ? `a ${SIDES[i][1]}` : `hacia ${SIDES[i][1]}`;
Object.assign(GAMES, { dosmil: {
  name: '2048', color: '#ff9a5c', desc: 'Desliza, junta números iguales y llega a la ficha meta.', fresh: true,
  subs: ['Llega a 256', 'Llega a 512', 'Llega a 1024', 'Llega a 2048', 'Por puntaje, hasta donde llegues', 'Llega a 4096'], extra: 'Sin fin', goal: [256, 512, 1024, 2048, 0, 4096],
  how: ['Desliza en cualquier dirección y todas las fichas se mueven juntas.', 'Dos fichas iguales que chocan se suman. Después de cada jugada aparece una nueva.', 'Un buen truco es dejar la ficha más alta en una esquina.', 'También puedes usar las flechas del teclado o los botones.'],
  make: (r, d) => ({ seed: E.ri(r, 1e9), goal: GAMES.dosmil.goal[d] }),
  init: p => { const v = { b: Array(16).fill(0), s: 0, k: 0 }; E.spawn(v, p.seed); E.spawn(v, p.seed); return v; },
  mount(ctx) {
    const { p } = ctx, b = ctx.board, V = () => ctx.v; let tk = [], wait = null, timer = 0, dead = false, done = false, x0 = 0, y0 = 0, on = false;
    b.className = 'board fresh dos drag'; b.style.setProperty('--w', 4); b.style.setProperty('--h', 4); b.tabIndex = 0; b.setAttribute('role', 'img');
    E.range(16).forEach(i => { const c = $h('div', 'c'); c.style.setProperty('--x', i % 4); c.style.setProperty('--y', i >> 2); b.append(c); });
    setTimeout(() => b.classList.remove('fresh'), 900);
    const pos = (e, i) => { e.style.setProperty('--x', i % 4); e.style.setProperty('--y', i >> 2); };
    const face = (e, n) => { const k = e.firstChild; k.textContent = n; k.style.background = TINTS[Math.min(TINTS.length, Math.log2(n)) - 1]; k.style.fontSize = n > 9999 ? '.62em' : n > 999 ? '.76em' : n > 99 ? '.92em' : ''; };
    const tile = i => { const e = $h('div', 'tk'); e.append($h('div')); pos(e, i); face(e, V().b[i]); b.append(e); return e; };
    const top = () => Math.max(...V().b);
    function info() {
      const v = V(); b.setAttribute('aria-label', 'Tablero de 2048. ' + E.range(4).map(y => `Fila ${y + 1}: ${v.b.slice(y * 4, y * 4 + 4).map(n => n || 'vacía').join(', ')}`).join('. '));
      ctx.say(p.goal ? `Meta ${p.goal}. Tu ficha más alta es ${top()}.` : `${v.s} puntos. Tu ficha más alta es ${top()}.`, true);
    }
    function flush() { clearTimeout(timer); const f = wait; wait = null; f?.(); }
    function draw() { clearTimeout(timer); wait = null; b.querySelectorAll('.tk').forEach(e => e.remove()); tk = V().b.map((n, i) => n ? tile(i) : null); info(); }
    const lost = () => p.goal ? ctx.lose({ m: top(), text: `Tu ficha más alta, con meta ${p.goal}` }) : ctx.win(b, { score: V().s });
    function check() {
      if (dead || done) return; const v = V();
      if (p.goal && top() >= p.goal) { done = true; const i = v.b.indexOf(top()); return setTimeout(() => ctx.win(tk[i]), calm() ? 0 : 420); }
      if (!E.slideMoves(v.b).length) ctx.ask('No quedan jugadas.', [['Deshacer una', () => [...document.querySelectorAll('.tool')].find(t => t.textContent === 'Deshacer')?.click()], ['Terminar', () => { done = true; lost(); }]]);
    }
    function go(d) {
      if (ctx.locked() || done) return; flush(); const v = V(), r = E.slide(v.b, d);
      if (!r.moves) { snd(-3, .03); return replay(b, 'nudge'); }
      ctx.push(); v.b = r.b; v.s += r.gain; const at = E.spawn(v, p.seed), next = Array(16).fill(null), gone = [], grew = [];
      for (const [f, t] of r.moves) { const e = tk[f]; pos(e, t); if (next[t]) { gone.push(e); grew.push(t); } else next[t] = e; } tk = next;
      wait = () => { gone.forEach(e => e.remove()); grew.forEach(i => { face(tk[i], v.b[i]); replay(tk[i], 'pp'); }); tk[at] = tile(at); tk[at].classList.add('new'); check(); };
      timer = setTimeout(flush, calm() ? 0 : 115);
      if (grew.length) snd(Math.min(13, Math.log2(Math.max(...grew.map(i => v.b[i]))) + 1), .1); else snd(1, .03);
      info(); ctx.save();
    }
    const ks = $h('div', 'keys four'); [3, 0, 2, 1].forEach(i => { const k = $h('button'); k.type = 'button'; k.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIDES[i][2]}</svg>`; k.setAttribute('aria-label', 'Deslizar ' + toward(i)); k.onclick = () => go(i); ks.append(k); }); ctx.controls.append(ks);
    b.addEventListener('pointerdown', e => { if (e.button) return; on = true; x0 = e.clientX; y0 = e.clientY; try { b.setPointerCapture(e.pointerId); } catch {} });
    b.addEventListener('pointermove', e => { if (!on) return; const x = e.clientX - x0, y = e.clientY - y0; if (Math.max(Math.abs(x), Math.abs(y)) < 26) return; on = false; go(Math.abs(x) > Math.abs(y) ? x > 0 ? 1 : 3 : y > 0 ? 2 : 0); });
    for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { on = false; });
    draw(); setTimeout(check, 700);
    return { draw, destroy() { dead = true; clearTimeout(timer); }, hint() { if (done) return; flush(); const d = E.slideBest(V().b); if (d < 0) return; go(d); ctx.say(`Conviene ${toward(d)}.`); },
      key(e) { const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 }[e.key]; if (d == null) return false; go(d); return true; } };
  }
},

/* Palabra: verde y cuadrado, en su lugar; amarillo y redondo, en otro lugar */
palabra: {
  name: 'Palabra', color: '#b9d3ff', desc: 'Adivina la palabra secreta en pocos intentos.', fresh: true,
  subs: ['5 letras, 8 intentos', '5 letras, 6 intentos', '6 letras, 6 intentos', '7 letras, 6 intentos', , '5 letras, palabras menos comunes', '6 letras, menos comunes', '7 letras, menos comunes'],
  how: ['Escribe una palabra y envíala. Cada letra te da una pista.', 'Toca cualquier casilla de tu fila para escribir ahí.', '<b class="pk h2">A</b><span>Verde y cuadrada: está en su lugar.</span>', '<b class="pk h1">A</b><span>Amarilla y redonda: va en otro lugar.</span>', '<b class="pk h0">A</b><span>Gris: no está en la palabra.</span>', 'Toca una letra verde para fijarla, y de nuevo para soltarla.', 'Teclado: flechas para moverte y números para fijar.', 'Las tildes no importan, y la Ñ es una letra aparte.'],
  make: (r, d, lv) => { const l = PAL[d].split(' '), k = E.shuffle(E.rng('palabra' + d), E.range(l.length)), s = l[k[lv % l.length]]; return { s, w: E.plain(s), t: d ? 6 : 8 }; },
  init: () => ({ g: [], c: '', h: [], k: [] }), // g intentos, c lo que escribes (con espacios), h pistas, k posiciones fijadas
  mount(ctx) {
    const { p } = ctx, L = p.w.length, b = ctx.board, V = () => ctx.v, K = {}; let busy = false, dead = false, at = 0; // at: casilla donde se escribe, o -1 si la fila está completa
    b.className = 'board fresh pal'; b.style.setProperty('--w', L); b.style.setProperty('--h', p.t); b.tabIndex = 0; b.setAttribute('role', 'group'); b.setAttribute('aria-label', `Palabra de ${L} letras, ${p.t} intentos`); b.parentElement.style.setProperty('--mh', p.t * 27 + 'px');
    const cells = E.range(L * p.t).map(i => { const c = $h('div', 'c'); c.setAttribute('role', 'img'); c.style.setProperty('--x', i % L); c.style.setProperty('--y', (i / L) | 0); c.append($h('span')); b.append(c); return c; });
    setTimeout(() => b.classList.remove('fresh'), 1200);
    const SAY = ['no está', 'en otro lugar', 'en su lugar'];
    const put = (c, ch, s, i) => { c.firstChild.textContent = ch.toUpperCase(); c.className = 'c' + (s >= 0 ? ' h' + s : ch ? ' on' : ''); c.setAttribute('aria-label', `Intento ${((i / L) | 0) + 1}, letra ${i % L + 1}: ${ch ? ch.toUpperCase() + (s >= 0 ? ', ' + SAY[s] : '') : 'vacía'}`); };
    const pad = $h('div', 'abc');
    ['qwertyuiop', 'asdfghjklñ', '>zxcvbnm<'].forEach(r => { const row = $h('div'); for (const ch of r) { const k = $h('button', ch === '>' || ch === '<' ? 'wide' : '', ch === '>' ? 'Enviar' : ch === '<' ? 'Borrar' : ch.toUpperCase()); k.type = 'button'; k.onclick = e => { if (ctx.locked()) return; ch === '>' ? send() : ch === '<' ? back() : type(ch); if (e.detail) b.focus({ preventScroll: true }); }; K[ch] = k; row.append(k); } pad.append(row); }); ctx.controls.append(pad);
    function keys() { const best = {}; for (const g of V().g) E.wordMark(g, p.w).forEach((s, i) => best[g[i]] = Math.max(best[g[i]] ?? -1, s)); for (const ch in K) if (ch !== '>' && ch !== '<') { const s = best[ch] ?? -1; K[ch].className = s >= 0 ? 'h' + s : ''; K[ch].setAttribute('aria-label', ch.toUpperCase() + (s >= 0 ? ', ' + SAY[s] : '')); } }
    // Lo que ya se sabe: letras verdes y pistas. Solo esas se pueden fijar
    const known = i => V().h.includes(i) || V().g.some(g => g[i] === p.w[i]), pins = () => V().k ??= [];
    const slots = () => { const a = [...V().c.padEnd(L)]; pins().forEach(i => a[i] = p.w[i]); return a; }, keep = a => { V().c = a.join('').trimEnd(); };
    const gap = (a, i) => { for (let k = 0; k < L; k++) { const j = (i + k) % L; if (a[j] === ' ') return j; } return -1; }, go = i => { at = i; row(); };
    const walk = s => { let i = at < 0 ? (s < 0 ? L : -1) : at; do i += s; while (i >= 0 && i < L && pins().includes(i)); if (i >= 0 && i < L) go(i); };
    function row() {
      const v = V(), y = v.g.length, a = slots(); if (y >= p.t) return; if (at >= 0 && pins().includes(at)) at = gap(a, at);
      for (let i = 0; i < L; i++) {
        const j = y * L + i, c = cells[j], ch = a[i].trim(), up = p.w[i].toUpperCase(), k = known(i), pin = pins().includes(i); put(c, ch, -1, j); c.classList.toggle('cur', i === at); c.classList.add('now'); if (i === at) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); if (k) c.classList.add('can');
        if (k && !ch) { c.firstChild.textContent = up; c.classList.add('tip'); } if (pin) c.classList.add('pin');
        c.setAttribute('role', 'button'); if (k) { c.setAttribute('aria-pressed', pin); c.setAttribute('aria-label', `Letra ${i + 1}: ${ch && !pin ? ch.toUpperCase() + ' escrita. ' : ''}${up} va aquí, ${pin ? 'fijada' : 'toca para fijarla'}`); } else { c.removeAttribute('aria-pressed'); c.setAttribute('aria-label', `Letra ${i + 1}: ${ch ? ch.toUpperCase() : 'vacía'}, toca para escribir aquí`); }
      }
    }
    function hold(i) {
      if (busy || ctx.locked()) return; if (!known(i)) { snd(1, .03); return go(i); } const a = slots(), k = pins(), was = k.indexOf(i), up = p.w[i].toUpperCase();
      if (was >= 0) { k.splice(was, 1); a[i] = ' '; at = i; } else { k.push(i); a[i] = p.w[i]; if (at === i || at < 0) at = gap(a, i); } keep(a); row(); replay(cells[V().g.length * L + i], 'tap'); snd(was >= 0 ? 0 : 6, .06); left(); ctx.say(was >= 0 ? `Soltaste la ${up}.` : `${up} queda fija.`); ctx.save();
    }
    b.addEventListener('click', e => { const n = cells.indexOf(e.target.closest('.c')), v = V(); if (n < 0) return; const y = (n / L) | 0, i = n % L; if (y === v.g.length || v.g[y]?.[i] === p.w[i]) hold(i); });
    const left = () => { const n = p.t - V().g.length; const tip = V().g.length && !pins().length && E.range(L).some(known) ? '. Toca una verde para fijarla' : ''; ctx.say((n === 1 ? 'Te queda un intento' : `Te quedan ${n} intentos`) + tip, true); };
    function draw() { const v = V(); cells.forEach((c, i) => put(c, '', -1, i)); v.g.forEach((g, y) => E.wordMark(g, p.w).forEach((s, i) => put(cells[y * L + i], g[i], s, y * L + i))); at = gap(slots(), 0); row(); keys(); left(); }
    function type(ch) { const a = slots(), i = at; if (busy || i < 0) return; a[i] = ch; keep(a); at = gap(a, i); row(); replay(cells[V().g.length * L + i], 'tap'); snd(2, .03); ctx.say(''); }
    function back() { const a = slots(); let i = at < 0 ? L - 1 : at; if (busy) return; if (at < 0 || a[i] === ' ' || pins().includes(i)) { if (at >= 0) i--; while (i >= 0 && pins().includes(i)) i--; } if (i < 0) return; a[i] = ' '; keep(a); at = i; row(); snd(0, .03); }
    function no(t) { ctx.say(t); snd(-3, .05); const y = V().g.length; for (let i = 0; i < L; i++) replay(cells[y * L + i], 'shake'); }
    function send() {
      const v = V(), w = slots().join(''); if (busy) return; if (w.includes(' ')) return no(`Faltan letras: la palabra tiene ${L}.`);
      if (v.g.includes(w)) return no('Esa ya la probaste.'); if (w !== p.w && !lexicon(L).has(w)) return no('No encontré esa palabra. Prueba otra.');
      const y = v.g.length, g = w, m = E.wordMark(g, p.w), win = g === p.w; v.g.push(g); v.c = ''; busy = true; ctx.save();
      const step = calm() ? 0 : 170;
      m.forEach((s, i) => setTimeout(() => { if (dead) return; const c = cells[y * L + i]; put(c, g[i], s, y * L + i); c.setAttribute('role', 'img'); c.removeAttribute('aria-pressed'); c.removeAttribute('aria-current'); replay(c, 'flip'); snd(s === 2 ? 5 + i : s ? 3 : 0, .07); }, i * step));
      setTimeout(() => {
        if (dead) return; busy = false; keys(); say(`${g.toUpperCase()}. ` + m.map((s, i) => `${g[i].toUpperCase()} ${SAY[s]}`).join(', '));
        if (win) { for (let i = 0; i < L; i++) { cells[y * L + i].style.setProperty('--k', i); replay(cells[y * L + i], 'hop'); } return ctx.win(cells[y * L + (L >> 1)], { note: `La palabra era ${p.s}. ` }); }
        if (v.g.length >= p.t) { const n = Math.max(...v.g.map(q => E.wordMark(q, p.w).filter(s => s === 2).length)); return ctx.lose({ big: p.s, text: 'Esa era la palabra', sub: n ? `Llegaste a tener ${n} ${n === 1 ? 'letra' : 'letras'} en su lugar. La próxima será otra palabra.` : 'La próxima será otra palabra.' }); }
        at = gap(slots(), 0); row(); left();
      }, L * step + (calm() ? 0 : 260));
    }
    draw();
    return { draw, noUndo: true, noRestart: true, destroy() { dead = true; }, hint() {
      const v = V(); if (busy) return; const seen = new Set(v.h); v.g.forEach(g => E.wordMark(g, p.w).forEach((s, i) => { if (s === 2) seen.add(i); }));
      const o = E.range(L).filter(i => !seen.has(i)); if (!o.length) return ctx.say('Ya conoces todas las letras. Escríbela completa.');
      const i = o[(p.w.charCodeAt(0) + v.h.length * 3) % o.length]; v.h.push(i); row(); ctx.say(`La letra ${i + 1} es ${p.w[i].toUpperCase()}.`); b.focus({ preventScroll: true });
    }, key(e) {
      if (e.key === 'Enter') { send(); return true; } if (e.key === 'Backspace') { back(); return true; } if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (!busy) walk(e.key === 'ArrowLeft' ? -1 : 1); return true; }
      const ch = e.key.length === 1 ? E.plain(e.key.toLowerCase()) : ''; if (/^[a-zñ]$/.test(ch)) { type(ch); return true; } if (+e.key >= 1 && +e.key <= L) { hold(e.key - 1); return true; } return false;
    } };
  }
} });
/* Nonograma: 0 vacía, 1 pintada, 2 marcada con X */
Object.assign(GAMES, { nono: {
  name: 'Nonograma', color: '#bdeed6', desc: 'Pinta las casillas que dicen los números y descubre el dibujo.',
  subs: ['5 por 5', '8 por 8', '10 por 10', '12 por 12', , '15 por 15'], size: [5, 8, 10, 12, , 15],
  how: ['Los números dicen cuántas casillas seguidas van pintadas en esa fila o columna.', 'Cada cuadrito es un número aparte. Si ves <b class="nx">1</b><b class="nx">1</b>, son dos casillas sueltas, con al menos una libre entre ellas.', 'Toca o arrastra para pintar. Con Marcar X anotas las que van vacías.', 'Teclado: flechas para moverte, Enter pinta y X marca.'],
  make: (r, d, lv) => { const l = DRAW[d].split('|'), k = E.shuffle(E.rng('nono' + d), E.range(l.length)), [name, h] = l[k[lv % l.length]].split(':'), n = GAMES.nono.size[d], w = Math.ceil(n / 4); return { n, name, s: E.range(n).flatMap(y => [...parseInt(h.slice(y * w, y * w + w), 16).toString(2).padStart(n, 0)].map(Number)) }; },
  init: p => ({ c: p.s.map(() => 0) }),
  mount(ctx) {
    const { p } = ctx, n = p.n, b = ctx.board, V = () => ctx.v, line = (c, d, i) => E.range(n).map(k => c[d ? k * n + i : i * n + k]);
    const rows = E.range(n).map(i => E.runs(line(p.s, 0, i))), cols = E.range(n).map(i => E.runs(line(p.s, 1, i)));
    let mark = false, val = 0, on = -1, last = -1, axis = '', before = null, changed = false, done = false;
    const G = grid(ctx, n, n, 'nono', { tap: i => { begin(i); stop(); }, min: 19, start: begin,
      move: i => { if (i < 0 || i === last || on < 0) return; const [x0, y0] = xy(on, n); let [x, y] = xy(i, n); if (!axis) axis = Math.abs(x - x0) >= Math.abs(y - y0) ? 'x' : 'y'; if (axis === 'x') y = y0; else x = x0; const [a, c] = xy(last, n), k = Math.max(Math.abs(x - a), Math.abs(y - c)); for (let j = 1; j <= k; j++) set((c + Math.sign(y - c) * j) * n + a + Math.sign(x - a) * j); last = y * n + x; }, end: stop });
    b.style.setProperty('--gx', Math.max(...rows.map(r => r.length + r.filter(v => v > 9).length * .4)) * .64 + .24); b.style.setProperty('--gy', Math.max(...cols.map(r => r.length)) * .8 + .25); b.setAttribute('aria-label', `Nonograma de ${n} por ${n}`);
    const lab = (r, d) => { const e = $h('div', d ? 'cl col' : 'cl row'); e.setAttribute('aria-hidden', 'true'); (r.length ? r : [0]).forEach(v => e.append($h("span", "", v))); return e; };
    const RL = rows.map((r, i) => { const e = lab(r, 0); e.style.setProperty('--y', i); b.append(e); return e; }), CL = cols.map((r, i) => { const e = lab(r, 1); e.style.setProperty('--x', i); b.append(e); return e; });
    G.cells.forEach((c, i) => { const [x, y] = xy(i, n); if (x % 5 === 4 && x < n - 1) c.classList.add('br'); if (y % 5 === 4 && y < n - 1) c.classList.add('bb'); });
    const same = (a, z) => a.length === z.length && a.every((v, i) => v === z[i]);
    function paint(i) { const [x, y] = xy(i, n), s = V().c[i], c = G.cells[i]; c.classList.toggle('f', s === 1); c.classList.toggle('x', s === 2); c.setAttribute('aria-label', `${where(i, n)}, ${['vacía', 'pintada', 'marcada con X'][s]}. Fila: ${rows[y].join(" ") || 0}. Columna: ${cols[x].join(" ") || 0}`); }
    function clues() { const c = V().c.map(s => s === 1 ? 1 : 0); RL.forEach((e, i) => e.classList.toggle('ok', same(E.runs(line(c, 0, i)), rows[i]))); CL.forEach((e, i) => e.classList.toggle('ok', same(E.runs(line(c, 1, i)), cols[i]))); }
    function info() { const k = V().c.filter(s => s === 1).length, t = p.s.filter(Boolean).length; ctx.say(`${k} de ${t} casillas pintadas`, true); }
    function set(i) { const v = V(); if (v.c[i] === val || val && v.c[i]) return; v.c[i] = val; changed = true; paint(i); replay(G.cells[i], 'tap'); snd(val === 1 ? 3 + i % 4 : 0, .04); }
    function begin(i, e, m = mark) { if (done) return; const s = V().c[i], w = m ? 2 : 1; before = JSON.stringify(V()); changed = false; val = s === w ? 0 : w; on = last = i; axis = ''; if (s && s !== w) V().c[i] = 0; set(i); }
    function stop() { if (on < 0) return; on = -1; if (!changed) return; ctx.push(before); after(); }
    function after() {
      clues(); info(); ctx.save(); const c = V().c; if (done || !c.every((s, i) => (s === 1) === !!p.s[i])) return;
      done = true; b.classList.add('won'); say(`Apareció: ${p.name}`); setTimeout(() => ctx.win(b, { note: `Apareció: ${p.name}. ` }), calm() ? 0 : 1100);
    }
    function draw() { V().c.forEach((_, i) => paint(i)); clues(); info(); }
    b.addEventListener('contextmenu', e => { const i = G.cells.indexOf(e.target.closest('.c')); if (i >= 0 && on < 0 && !ctx.locked()) { G.focus(i); begin(i, e, true); stop(); } });
    const seg = $h('div', 'seg nm'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Qué hace el toque');
    const B = [['Pintar', false], ['Marcar X', true]].map(([t, m]) => { const k = $h('button', '', t); k.type = 'button'; k.onclick = () => { mark = m; B.forEach((q, i) => q.setAttribute('aria-pressed', !!i === mark)); snd(m ? 1 : 3, .04); }; k.setAttribute('aria-pressed', m === mark); seg.append(k); return k; }); ctx.controls.append(seg);
    draw(); if (V().c.every((s, i) => (s === 1) === !!p.s[i])) after();
    return { draw, hint() {
      if (done) return; const v = V(), bad = v.c.findIndex((s, i) => s === 1 && !p.s[i] || s === 2 && p.s[i]);
      if (bad >= 0) { ctx.push(); v.c[bad] = 0; paint(bad); G.flash(bad); ctx.say(`${where(bad, n)} no iba así. La dejé vacía.`); clues(); return ctx.save(); }
      const m = E.nonoStep(v.c, rows, cols, n); if (!m) return; ctx.push(); m.cells.forEach(([i, s]) => { v.c[i] = s; paint(i); G.flash(i); }); ctx.say(`Mira la ${m.d ? 'columna' : 'fila'} ${m.i + 1}: esto ya es seguro.`); after();
    }, key(e) { if (e.key.toLowerCase() !== 'x') return false; const i = G.cells.indexOf(document.activeElement); if (i < 0) return false; begin(i, e, true); stop(); return true; } };
  }
} });
/* El diccionario llega aparte; mientras carga se acepta cualquier palabra */
const LEXI = {};
function lexicon(L) {
  if (LEXI[L]) return LEXI[L]; if (typeof LEX === 'undefined') return { has: () => true };
  return LEXI[L] = unpack(LEX[L], L);
}
function unpack(s, L) {
  const o = new Set(); let p = ''; for (let i = 0; i < s.length;) { const c = +s[i++]; p = p.slice(0, c) + s.slice(i, i += L - c); o.add(p); }
  return o;
}
