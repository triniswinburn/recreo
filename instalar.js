/* Guardar en mi dispositivo: instala Recreo o explica cómo crear el acceso directo. Usa panel() de app.js sin modificarlo */
const INST = (() => {
  // Detección. Recibe los datos del navegador para poder probarla por separado
  function detect(n, std) {
    const ua = n.userAgent || '', touch = n.maxTouchPoints || 0, num = re => +(ua.match(re)?.[1] || 0), plat = n.userAgentData?.platform || '';
    const os = /iPhone|iPod/.test(ua) ? 'ios' : /iPad/.test(ua) || /Macintosh/.test(ua) && touch > 1 ? 'ipados' : /Android/.test(ua) || plat === 'Android' ? 'android' : /Windows NT/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'macos' : /CrOS/.test(ua) ? 'chromeos' : /Linux|X11/.test(ua) && touch < 2 ? 'linux' : '';
    const type = os === 'ios' ? 'movil' : os === 'ipados' ? 'tablet' : os === 'android' ? /Mobile/.test(ua) || n.userAgentData?.mobile ? 'movil' : 'tablet' : os ? 'desktop' : '';
    const apple = os === 'ios' || os === 'ipados', known = ua.match(/Instagram|FBAN|FBAV|FB_IAB|Messenger|TikTok|musical_ly|BytedanceWebview|Twitter|Snapchat|Pinterest|LinkedInApp|WhatsApp|Telegram|Line\/|MicroMessenger|GSA\//)?.[0];
    const inapp = !std && !!(known || os === 'android' && /; wv\)/.test(ua) || apple && !/Safari\//.test(ua));
    const b = /EdgiOS|EdgA|Edg\//.test(ua) ? 'edge' : /OPiOS|OPT\/|OPR\//.test(ua) ? 'opera' : /SamsungBrowser/.test(ua) ? 'samsung' : /FxiOS|Firefox\//.test(ua) ? 'firefox' : /CriOS|Chrome\//.test(ua) ? 'chrome' : /Safari\//.test(ua) && /Version\//.test(ua) ? 'safari' : '';
    return { os, type, browser: b, app: known || '', inapp, ver: b === 'safari' ? num(/Version\/(\d+)/) : b === 'firefox' ? num(/(?:Firefox|FxiOS)\/(\d+)/) : 0 };
  }
  const SV = { share: '<path d="M12 15V3M8 6.500 12 3l4 3.500M8 10H6v11h12V10h-2"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>', vdots: '<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.500"/>', page: '<path d="M4 7h16M4 12h16M4 17h9"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8.500v7M8.500 12h7"/>', ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', star: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.8z"/>', down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>', open: '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>', file: '<path d="M4 6h16v13H4zM4 10h16"/>', dock: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 16.500h10" stroke-width="3"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', key: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M12 10h.01M17 10h.01M8 14h8"/>' };
  const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${SV[n]}</svg>`, q = t => `<strong>${t}</strong>`, HOME = `${q('Agregar a pantalla de inicio')} o ${q('Agregar a inicio')}`;
  // Cada caso: [título, pasos [ícono, texto]], máximo 4
  function guide(e) {
    const add = [['plus', `Baja en la lista y elige ${HOME}.`], ['ok', `Toca ${q('Agregar')}.`]], inst = ['ok', `Confirma con ${q('Instalar')} o ${q('Agregar')}.`];
    if (e.inapp) return ['Ábrelo en tu navegador', [['dots', 'Toca el menú de esta app. Suele estar en una esquina de la pantalla.'], ['open', `Elige ${q(e.os === 'android' ? 'Abrir en el navegador' : e.os ? 'Abrir en Safari' : 'Abrir en el navegador')} o una opción parecida.`], ['down', `Ya en el navegador, toca ${q('Guardar')} arriba.`]], `Si no ves esa opción, copia el enlace y pégalo en ${e.os === 'android' ? 'Chrome' : e.os ? 'Safari' : 'tu navegador'}.`];
    if (e.os === 'ios') {
      if (e.browser === 'chrome') return ['Guardar en tu iPhone', [['share', `Toca ${q('Compartir')}, a la derecha de la barra de direcciones.`], ...add]];
      if (e.browser && e.browser !== 'safari') return ['Guardar en tu iPhone', [['menu', 'Abre el menú del navegador.'], ['share', `Toca ${q('Compartir')}.`], ...add]];
      if (e.ver && e.ver < 26) return ['Guardar en tu iPhone', [['share', `Toca ${q('Compartir')}, en la barra de abajo.`], ...add]];
      const skip = 'Si ya ves Compartir, sáltate este paso.', more = ['plus', `Toca ${q('Ver más')} o baja en la lista, y elige ${HOME}.`]; add[0] = more;
      return ['Guardar en tu iPhone', [e.ver === 26 ? ['dots', `Toca los tres puntos, abajo a la derecha. ${skip}`] : e.ver ? ['page', `Toca las líneas a la izquierda de la dirección. ${skip}`] : ['page', `Toca las líneas junto a la dirección o los tres puntos. ${skip}`], ['share', `Toca ${q('Compartir')}.`], ...add]];
    }
    if (e.os === 'ipados') return ['Guardar en tu iPad', [...(!e.browser || e.browser === 'safari' || e.browser === 'chrome' ? [['share', `Toca ${q('Compartir')}, arriba a la derecha.`]] : [['menu', 'Abre el menú del navegador.'], ['share', `Toca ${q('Compartir')}.`]]), ...add]];
    if (e.os === 'android') {
      const t = e.type === 'tablet' ? 'Guardar en tu tablet' : 'Guardar en tu Android';
      if (e.browser === 'samsung') return [t, [['menu', 'Toca el menú de tres líneas.'], ['plus', `Elige ${q('Agregar página a')}.`], ['down', `Toca ${q('Pantalla de inicio')}.`], ['ok', `Confirma con ${q('Agregar')}.`]]];
      if (e.browser === 'edge' || e.browser === 'opera') return [t, [['menu', 'Abre el menú del navegador.'], ['plus', `Elige ${q('Agregar al teléfono')} o ${q('Pantalla de inicio')}.`], inst]];
      return [t, [['vdots', 'Toca los tres puntos del navegador.'], ['plus', `Elige ${q('Agregar a la pantalla principal')} o ${q('Instalar')}.`], inst]];
    }
    const mac = e.os === 'macos', fav = ['Guardar en favoritos', [['key', mac ? `Presiona ${q('Comando + D')}.` : e.os ? `Presiona ${q('Ctrl + D')}.` : `Presiona ${q('Ctrl + D')}, o ${q('Comando + D')} en Mac.`], ['star', `Elige ${q('Barra de favoritos')} o de marcadores.`], ['ok', `Toca ${q('Guardar')} o ${q('Listo')}.`]]];
    if (e.os === 'any') return ['Guardar en tu computador', [['menu', 'Abre el menú del navegador.'], ['down', `Busca ${q('Instalar')} o ${q('Agregar al Dock')}.`], ['star', `Si no aparece, guarda en favoritos con ${q('Ctrl + D')}, o ${q('Comando + D')} en Mac.`]]];
    if (mac && e.browser === 'safari' && e.ver >= 17) return ['Guardar en tu Mac', [['file', `Arriba en la pantalla, abre ${q('Archivo')}.`], ['dock', `Elige ${q('Agregar al Dock')}.`], ['ok', `Haz clic en ${q('Agregar')}.`]]];
    if (e.browser === 'chrome') return ['Guardar en tu computador', [['vdots', 'Abre el menú de tres puntos, arriba a la derecha.'], ['share', `Entra a ${q('Transmitir, guardar y compartir')}.`], ['down', `Elige ${q('Instalar página como app')}.`], ['ok', `Confirma con ${q('Instalar')}.`]]];
    if (e.browser === 'edge') return ['Guardar en tu computador', [['dots', 'Abre el menú de tres puntos, arriba a la derecha.'], ['plus', `Entra a ${q('Aplicaciones')} o ${q('Más herramientas')}.`], ['down', `Elige ${q('Instalar este sitio como una aplicación')}.`], ['ok', `Confirma con ${q('Instalar')}.`]]];
    if (e.browser === 'firefox' && e.os === 'windows' && e.ver >= 143) return ['Guardar en tu computador', [['down', 'En la barra de direcciones, toca el ícono de aplicación web.'], ['plus', `Elige ${q('Agregar a la barra de tareas')}.`], ['ok', `Si Windows pregunta, responde ${q('Sí')}.`]]];
    return fav;
  }
  return { detect, guide, ic };
})();

if (typeof document !== 'undefined' && typeof panel === 'function') (() => {
  const KEY = 'recreo-instalar', mem = { ...(() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })() }, keep = o => { Object.assign(mem, o); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} };
  const modes = matchMedia('(display-mode: standalone), (display-mode: minimal-ui)'), isApp = () => modes.matches || navigator.standalone === true, env = INST.detect(navigator, isApp()); let native = null, note = null, ended = false;
  const TITLE = 'Guardar en mi dispositivo', btn = $h('button', 'tx inst-b'); btn.type = 'button'; btn.id = 'inst'; btn.setAttribute('aria-label', TITLE); btn.title = TITLE; btn.innerHTML = `${INST.ic('down')}<span>Guardar<i> en mi dispositivo</i></span>`; $('#site nav').prepend(btn);
  const sync = () => { btn.hidden = isApp() || !!mem.ok && !native; if (btn.hidden) drop(); }, drop = () => { note?.remove(); note = null; };
  const PICK = [['ios', 'iPhone'], ['ipados', 'iPad'], ['android', 'Android'], ['any', 'Computador']];
  const choose = () => `<div class="inst-p" role="group" aria-label="Tipo de dispositivo">${PICK.map(([k, t]) => `<button type="button" data-os="${k}">${t}</button>`).join('')}</div>`;
  const hasProgress = () => { try { return Object.keys(S.g || {}).length > 0; } catch { return false; } };
  function open(e = env, moved = false) {
    const pick = !e || !e.os && !e.inapp, [t, steps, extra] = pick ? ['¿Qué dispositivo usas?', null, ''] : INST.guide(e), own = e === env && !pick, lose = !pick && !e.inapp && (e.os === 'ios' || e.os === 'ipados' || e.os === 'macos' && t.endsWith('Mac')) && hasProgress();
    const h = panel(t, `${pick ? `<p>Así te mostramos los pasos correctos.</p>${choose()}` : `<ol class="inst-s" role="list">${steps.map(([i, s], k) => `<li><span class="inst-i">${INST.ic(i)}</span><span><span class="sr">Paso ${k + 1}: </span>${s}</span></li>`).join('')}</ol>${extra ? `<p>${extra}</p>` : ''}${lose ? '<p class="inst-n">La app nueva parte de cero: el avance de este navegador se queda aquí.</p>' : ''}`}<div class="duo">${e?.inapp && !pick ? `<button type="button" id="instC" class="cta">Copiar enlace</button>` : ''}${pick ? '' : `<button type="button" id="instO">${own ? 'Otro dispositivo' : 'Cambiar dispositivo'}</button>`}</div><p class="sr" role="status" id="instR"></p>`);
    h.classList.add('inst'); h.classList.toggle('hoja', env.type === 'movil' || innerWidth < 600); h.scrollTop = 0;
    h.querySelectorAll('[data-os]').forEach(b => { b.onclick = () => { const os = b.dataset.os; open({ os, type: os === 'ipados' ? 'tablet' : os === 'any' ? 'desktop' : 'movil', browser: '', ver: 0, inapp: false }, true); }; });
    const o = h.querySelector('#instO'); if (o) o.onclick = () => open(null, true);
    const c = h.querySelector('#instC'); if (c) c.onclick = async () => { const ok = await copy(location.origin + location.pathname); c.textContent = ok ? 'Enlace copiado' : 'No se pudo copiar'; h.querySelector('#instR').textContent = ok ? 'Enlace copiado. Pégalo en tu navegador.' : `No se pudo copiar. El enlace es ${location.host + location.pathname}`; if (!ok && !h.querySelector('.inst-u')) { const u = $h('p', 'inst-u', location.origin + location.pathname); c.parentElement.before(u); } };
    if (moved) { const T = h.querySelector('#helpT'); T.tabIndex = -1; T.focus(); }
  }
  async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch {} const a = $h('textarea', 'sr'); a.value = t; a.readOnly = true; $('#help').append(a); a.select(); a.setSelectionRange(0, 999); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok; }
  async function go() {
    keep({ seen: 1 }); drop(); if (!native) return open();
    try { if (view === 'play' && P?.pause && !P.paused && !P.over) P.pause.click(); } catch {} const ev = native; native = null; try { await ev.prompt(); const r = await ev.userChoice; if (r?.outcome === 'accepted') done(); } catch { open(); }
  }
  const done = () => { native = null; const had = document.activeElement === btn; keep({ ok: 1, seen: 1 }); sync(); if (had) $('#logo').focus(); say('Listo. Recreo quedó en tu dispositivo.'); };
  btn.onclick = go; addEventListener('beforeinstallprompt', e => { e.preventDefault(); native = e; sync(); }); addEventListener('appinstalled', done); modes.addEventListener?.('change', sync);
  // Aviso único: al volver a la biblioteca después de terminar una partida
  function offer() {
    if (mem.seen || btn.hidden || note || view !== 'home' || $('#help').open) return; keep({ seen: 1 }); note = $h('section', 'inst-a'); note.setAttribute('aria-label', TITLE); note.innerHTML = `<span class="inst-i">${INST.ic('down')}</span><p><strong>Deja Recreo a mano</strong>Ábrelo con un ícono propio, como una app.</p><div><button type="button" class="si">Guardar</button><button type="button" class="no">Ahora no</button></div>`;
    note.querySelector('.si').onclick = () => { btn.focus({ preventScroll: true }); go(); }; note.querySelector('.no').onclick = () => { drop(); btn.focus({ preventScroll: true }); }; $('#tabs').before(note); say('Puedes guardar Recreo en tu dispositivo. El aviso está sobre la lista de juegos.');
  }
  new MutationObserver(() => { const v = document.body.dataset.v; if (v === 'done') ended = true; else if (v === 'home' && ended) setTimeout(offer, 900); if (v !== 'home') drop(); }).observe(document.body, { attributes: true, attributeFilter: ['data-v'] });
  sync();
})();
