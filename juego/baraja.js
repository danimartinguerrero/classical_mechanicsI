// La baraja: elegir mazo, el tablero, la carta en la mano y la explicación con su modelo.
const Baraja = (() => {
  let sec = null, abierta = null, M = null;
  const est = id => G.cartas[id];
  const cuenta = id => { const v = Object.entries(est(id)); return { vistas: v.length, puntos: v.reduce((s, [i, r]) => s + MAZOS[id][i].n * r / 2, 0) }; };
  const conGuion = t => esc(t).replace('Desigualdad', 'Desigual&shy;dad');        // el guion automático no deja sílabas de tres letras, y entera no cabe en el móvil
  const pts = x => String(x).replace('.', ',') + (x === 1 ? ' punto' : ' puntos');

  // ---- los mazos, por cursos
  function montaMazos() {
    const Z = $('mazos'), M_ = {}; if (!Z.children.length) [[CURSOS.primero.d, CURSOS.primero.L], [CURSOS.segundo.d, CURSOS.segundo.L.filter(k => k !== 'ecuaciones')], ['De los dos', ['ecuaciones']]].forEach(([t, I]) => { const L = crea('div', 'fila'); Z.append(crea('h2', '', t), L); I.map(de).forEach(b => { const a = crea('a', 'mazo', `<span class="monton"><i></i><i></i><img src="arte/naipe-${b.id}.png" alt="" width="62" height="86"></span><b>${b.corto === 'Electromagnetismo' ? 'Electro&shy;magnetismo' : b.corto}</b><small></small>`); a.href = '#' + b.id; a.setAttribute('aria-label', b.n); a.dataset.b = b.id; L.append(a); }); }); Z.querySelectorAll('.mazo').forEach(a => { M_[a.dataset.b] = a; });
    let v = 0, p = 0, T = 0; BARAJAS.forEach(b => { const c = cuenta(b.id), N = MAZOS[b.id].length; v += c.vistas; p += c.puntos; T += N; M_[b.id].querySelector('small').textContent = c.vistas ? `${c.vistas} de ${N} abiertas` : N + ' cartas'; });
    $('total').textContent = v ? `Lleváis ${v} de ${T} cartas y ${pts(p)}.` : 'Una carta acertada vale tantos puntos como su nivel. Si se queda a medias, la mitad.';
  }

  // ---- tablero
  const viste = b => { const s = document.documentElement.style; s.setProperty('--mesa', b.mesa); s.setProperty('--tono', b.tono); s.setProperty('--hondo', b.N); s.setProperty('--naipe', `url("arte/naipe-${b.id}.png")`); s.setProperty('--luz', b.C); Tinta({ honda: b.N, tono: b.tono }); };
  const encoge = (e, caja) => { const k = e.firstElementChild; if (!k) return; k.style.display = 'inline-block'; k.style.transform = e.style.width = e.style.height = ''; const w = k.offsetWidth, h = k.offsetHeight, z = min(1, caja[0] / w, caja[1] / h); if (z < 1) { k.style.transform = `scale(${z})`; e.style.width = w * z + 'px'; e.style.height = h * z + 'px'; k.style.transformOrigin = '0 0'; } return z; };
  const entalla = () => { const e = $('titulo'); e.style.fontSize = ''; let k = parseFloat(getComputedStyle(e).fontSize); while (k > 26 && e.scrollWidth > e.clientWidth) e.style.fontSize = --k + 'px'; };
  function pintaNaipe(b, i, nuevo) {
    const c = MAZOS[sec][i], r = est(sec)[i]; b.className = 'naipe' + (r === undefined ? '' : ' vista'); if (!nuevo) b.style.animation = 'none';
    if (r === undefined) { b.innerHTML = ''; delete b.dataset.p; delete b.dataset.r; b.setAttribute('aria-label', `Carta boca abajo ${MAZOS[sec].slice(0, i + 1).filter(x => x.n === c.n).length}, nivel ${c.n}`); return; }
    b.dataset.r = r; b.setAttribute('aria-label', `${c.t}. ${RES[r]}`); b.innerHTML = `<span class="n${c.c ? ' eq' : ''}">${c.c ? tex(c.c) : conGuion(c.t)}</span><span class="r">${Icono(['no', 'menos', 'si'][r], 1.5)}<span class="solo">${RES[r]}</span></span>`; Pincel.pinta(b, 'frente:' + de(sec).tono);
    if (c.c && encoge(b.querySelector('.n'), [b.clientWidth - 24, b.clientHeight - 58]) < .5) b.querySelector('.n').outerHTML = `<span class="n">${conGuion(c.t)}</span>`;
    if (!c.c && c.t.length > 22) { const n = b.querySelector('.n'), h = b.clientHeight - 30 - b.querySelector('.r').offsetHeight; let k = parseFloat(getComputedStyle(n).fontSize); while (k > 14 && n.offsetHeight > h) n.style.setProperty('font-size', --k + 'px', 'important'); }
  }
  function marcador() { const c = cuenta(sec), N = MAZOS[sec].length; $('marca').textContent = c.vistas ? `${c.vistas} de ${N} cartas, ${pts(c.puntos)}` : N + ' cartas por descubrir'; $('limpia').hidden = !c.vistas; $('azar').hidden = c.vistas === N; seguro(false); }
  function montaSeccion(id) {
    const b = de(id); sec = id; viste(b); $('titulo').textContent = b.n; $('emblema').innerHTML = `<img src="arte/naipe-${id}.png" alt="" width="62" height="86">`; $('resumen').textContent = b.d; const T = $('tablero'); T.textContent = ''; $('tapete').style.backgroundImage = Pincel.pano(b.mesa, 1.5);
    for (let n = 1; n <= 5; n++) {
      const f = crea('section', 'nivelfila'), z = crea('div', 'cartas'); f.append(crea('div', 'rotulo', `<h2>Nivel ${n}</h2><p>${NIVELES[n - 1]}</p>`), z); T.append(f); let k = 0;
      MAZOS[id].forEach((c, i) => { if (c.n !== n) return; const q = crea('button', 'naipe'); q.style.setProperty('--i', n < 3 ? k++ : 0); q.dataset.i = i; z.append(q); pintaNaipe(q, i, true); q.addEventListener('click', () => ve(`#${id}-${i + 1}`)); });
    }
    const O = $('otras'); O.textContent = ''; [...CURSOS.primero.L, ...CURSOS.segundo.L].map(de).forEach(x => { if (x.id !== id) { const a = crea('a', '', `${emblema(x.id)}<span>${x.corto}</span>`); a.href = '#' + x.id; O.append(a); } }); marcador(); entalla(); dondeva();
  }
  const naipe = i => $('tablero').querySelector(`[data-i="${i}"]`);
  let armado = false; const seguro = x => { armado = x; $('limpia').textContent = x ? 'Pulsa otra vez para borrar' : 'Empezar de nuevo'; };
  $('limpia').onclick = () => { if (!armado) return seguro(true); G.cartas[sec] = {}; graba(); montaSeccion(sec); $('titulo').focus(); }; $('limpia').onblur = () => seguro(false);
  $('azar').onclick = () => { const L = MAZOS[sec].map((_, i) => i).filter(i => est(sec)[i] === undefined); if (L.length) ve(`#${sec}-${L[floor(azar(L.length))] + 1}`); };
  for (let n = 1; n <= 5; n++) { const q = crea('button', '', n); q.setAttribute('aria-label', 'Nivel ' + n); q.onclick = () => $('tablero').children[n - 1].scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth' }); $('saltos').append(q); }
  const dondeva = () => { if (!sec || $('seccion').hidden) return; const F = [...$('tablero').children], fin = innerHeight + scrollY > document.documentElement.scrollHeight - 180; let n = F.filter(f => f.getBoundingClientRect().top < innerHeight * .42).length; if (fin && n === 4) n = 5; [...$('saltos').children].forEach((q, i) => q.setAttribute('aria-pressed', String(i + 1 === max(n, 1)))); };
  let toca = 0; addEventListener('scroll', () => { if (!toca) toca = requestAnimationFrame(() => { toca = 0; dondeva(); }); }, { passive: true });

  // ---- la carta en la mano
  const D = $('carta'), mueve = (e, k, o) => calma.matches ? { finished: Promise.resolve() } : e.animate(k, { easing: 'cubic-bezier(.3, .75, .25, 1)', fill: 'both', ...o });
  const telon = (a, b, d = 380) => { if (!calma.matches) try { D.animate([{ opacity: a }, { opacity: b }], { duration: d, easing: 'ease', fill: 'both', pseudoElement: '::backdrop' }); } catch { /* sin animación del fondo */ } };
  function abre(i) {
    const c = MAZOS[sec][i], q = naipe(i), vista = est(sec)[i] !== undefined; para(); abierta = i; viste(de(sec)); if (!D.open) { D.showModal(); telon(0, 1); } Sonido.baja(true);
    $('palabra').className = 'palabra' + (c.c ? ' eq' : ''); $('palabra').style.width = $('palabra').style.height = '';
    if (vista) return explica(true); Sonido.toca('carta', { desde: .1 });
    $('panel').hidden = true; $('escena').hidden = false; $('rango').innerHTML = `<b>${c.n}</b>${'<i></i>'.repeat(c.n)}`; $('sello').innerHTML = emblema(sec); $('palabra').innerHTML = c.c ? tex(c.c) : esc(c.t); $('pregunta').innerHTML = `<b>¿Qué crees que ${c.c ? 'significa' : 'es'}?</b><span>Toca para comprobarlo</span>`; $('grande').setAttribute('aria-label', `${c.t}. Nivel ${c.n}. Pulsa para ver la explicación.`);
    Pincel.pinta($('frente'), 'frente:' + de(sec).tono); cabe(); if (c.c) cabeEc(); $('deja').classList.remove('sale'); Pincel.pinta($('deja'));
    const a = q.getBoundingClientRect(), z = $('grande').getBoundingClientRect(), k = a.width / z.width; q.classList.add('fuera');
    mueve($('grande'), [{ transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${k})` }, { transform: 'none' }], { duration: 640 });
    $('gira').getAnimations().forEach(x => x.cancel()); $('gira').style.transform = 'rotateY(180deg)'; mueve($('gira'), [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }], { duration: 760, delay: 170 });
    setTimeout(() => $('deja').classList.add('sale'), calma.matches ? 0 : 900); $('grande').focus({ preventScroll: true });
  }
  // el hueco entre el palo y la pregunta: la palabra se parte por sus espacios y encoge hasta caber; la fórmula, igual
  const hueco = () => { const f = $('frente'), e = getComputedStyle(f); return [f.clientWidth - 2 * parseFloat(e.paddingLeft), $('pregunta').offsetTop - parseFloat(e.paddingTop) - 16]; };
  const junta = t => t.replace(/(^|\s)(de los|de la|sobre un|en el|del|de|y|e) /g, (_, a, b) => a + b.replace(/ /g, '\u00a0') + '\u00a0'), guion = t => t.replace(/–/g, '\u2060–\u2060');   // que no queden «de» ni «y» solos en un renglón
  function cabe() {
    const p = $('palabra'); p.style.fontSize = ''; if (p.classList.contains('eq') || abierta === null) return; const t = MAZOS[sec][abierta].t, [, h] = hueco(), k0 = parseFloat(getComputedStyle(p).fontSize);
    const prueba = x => { let k = k0; p.textContent = x; p.style.fontSize = k + 'px'; while (k > 18 && (p.scrollWidth > p.clientWidth + 1 || p.offsetHeight > h)) p.style.fontSize = --k + 'px'; return k; };
    let mejor = '', m = 0; for (const x of new Set([junta(guion(t)), junta(t), t])) { const k = prueba(x); if (k > m * 1.15) { mejor = x; m = k; } if (m >= k0 * .62) break; } if (p.textContent !== mejor) prueba(mejor);
  }
  const cabeEc = () => { $('palabra').classList.toggle('sola', $('palabra').firstElementChild.offsetWidth < 74); encoge($('palabra'), hueco()); };
  ['KaTeX_Main', 'italic 1em KaTeX_Math', 'italic 700 1em KaTeX_Math', 'KaTeX_Size1', 'KaTeX_Size2', 'KaTeX_Size3', 'KaTeX_Size4', 'KaTeX_AMS', '500 1em "Alegreya Sans"', 'italic 600 1em Alegreya', '500 1em "Source Sans 3"', 'italic 600 1em "Source Serif 4"', ...document.documentElement.classList.contains('tinta') ? ['"KaTeX_Main Tinta"', '700 1em "KaTeX_Main Tinta"', 'italic 1em "KaTeX_Math Tinta"', 'italic 700 1em "KaTeX_Math Tinta"', '"KaTeX_Cal Tinta"', '"KaTeX_Size1 Tinta"', '"KaTeX_Size2 Tinta"', '"KaTeX_Size3 Tinta"', '"KaTeX_Size4 Tinta"', '"KaTeX_AMS Tinta"', '"Jersey 25 Tinta"', '"Alegreya Sans Tinta"', '500 1em "Alegreya Sans Tinta"', '700 1em "Alegreya Sans Tinta"', '"Croa Tinta"'] : []].forEach(f => document.fonts?.load(/^(italic|\d)/.test(f) ? f : '1em ' + f, 'a0').catch(() => {}));   // las letras de las fórmulas y de los modelos, antes de que hagan falta
  document.fonts?.addEventListener('loadingdone', () => { if (sec && !$('seccion').hidden) entalla(); if (abierta === null) return; if ($('panel').hidden) { cabe(); if (MAZOS[sec][abierta].c) cabeEc(); } else { ajusta(MAZOS[sec][abierta].f); if (M && !M.on) nace(); } });
  function explica(directo) {
    const c = MAZOS[sec][abierta], P = $('panel'); Sonido.toca('abre'); $('escena').hidden = true; P.hidden = false; P.scrollTop = 0; P.querySelector('.texto').scrollTop = 0; P.style.backgroundImage = Pincel.pano(de(sec).N, .8);
    $('nivel').innerHTML = `${emblema(sec)}<span>Nivel ${c.n}</span>`; $('termino').textContent = c.t; $('simbolo').hidden = !c.c; $('simbolo').innerHTML = c.c ? tex(c.c) : ''; Pincel.todo(P); ajusta(c.f); modo(false); juicio();
    mueve(P, [{ opacity: 0, transform: directo ? 'translateY(18px)' : 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420 }); arranca(c); $('cierra').focus({ preventScroll: true });
  }
  // la fórmula cabe entera: si es ancha, se parte en líneas o se reduce; solo si ni así, se desplaza
  function parte(f, s) { const L = ['']; let n = 0; for (let i = 0; i < f.length; i++) { if (f[i] === '{' || f.startsWith('\\begin', i) || f.startsWith('\\left', i)) n++; if (f[i] === '}' || f.startsWith('\\end', i) || f.startsWith('\\right', i) && !f.startsWith('\\rightarrow', i)) n--; if (!n && f.startsWith(s, i)) { L.push(''); i += s.length - 1; } else L[L.length - 1] += f[i]; } return L; }
  function ajusta(f) {
    const F = $('formula'), pon = x => { F.innerHTML = tex(x, true); return F.scrollWidth <= F.clientWidth; }, fila = L => '\\begin{gathered}' + L.map(x => x.trim()).join('\\\\[9pt]') + '\\end{gathered}'; F.style.fontSize = ''; F.removeAttribute('tabindex');
    if (!pon(f)) { let L = [f]; for (const [s, q] of [['\\qquad', ''], ['\\quad', ''], ['\\;\\Rightarrow\\;', '\\Rightarrow\\;']]) { const K = L.flatMap(x => parte(x, s).map((y, i) => i ? q + y : y)); if (K.length > L.length && pon(fila(L = K))) break; } }
    for (let k = 18, i = 0; i < 4 && k > 10.8 && F.scrollWidth > F.clientWidth; i++) F.style.fontSize = (k = max(10.8, k * F.clientWidth / (F.scrollWidth + 6))) + 'px'; if (F.scrollWidth > F.clientWidth + 1) F.tabIndex = 0;
  }
  const modo = e => { const c = MAZOS[sec][abierta]; for (const [b, on] of [[$('mDiv'), !e], [$('mEsp'), e]]) { b.setAttribute('aria-pressed', on); Pincel.pinta(b, on ? 'losa:elegida' : 'losa:noche'); } $('cuerpo').className = 'cuerpo' + (e ? ' esp' : ''); $('cuerpo').innerHTML = prosa(e ? c.e : c.d); };
  $('mDiv').onclick = () => modo(false); $('mEsp').onclick = () => modo(true);
  const J = [...document.querySelectorAll('.juicio button')];
  const juicio = () => { const r = est(sec)[abierta], n = MAZOS[sec][abierta].n; $('jLabel').textContent = r === undefined ? `¿Se ha acertado? Vale ${pts(n)}.` : 'Resultado (puedes cambiarlo)'; J.forEach(b => { const k = +b.dataset.r; b.setAttribute('aria-pressed', String(k === r)); Pincel.pinta(b, 'losa:' + (r === undefined || k === r ? ['mal', '', 'ok'][k] : 'noche')); }); };
  J.forEach(b => b.onclick = () => { Sonido.toca(['mal', 'medias', 'bien'][b.dataset.r]); est(sec)[abierta] = +b.dataset.r; Cielo.gana.carta(b, sec, b.dataset.r === '2'); marcador(); juicio(); cierra(); });
  $('grande').onclick = () => explica(false); $('deja').onclick = () => cierra(); $('cierra').onclick = () => cierra();
  D.addEventListener('cancel', e => { e.preventDefault(); cierra(); }); D.addEventListener('click', e => { if (e.target === D || e.target === $('escena')) cierra(); });
  const cierra = () => ve('#' + sec);
  async function recoge() {
    if (abierta === null) return; const i = abierta, q = naipe(i); abierta = null; para(); telon(1, 0, 420); Sonido.baja(false);
    if (!$('escena').hidden && q && !calma.matches) { Sonido.toca('carta', { dura: .42, vol: .7 }); const a = q.getBoundingClientRect(), z = $('grande').getBoundingClientRect(); $('deja').classList.remove('sale'); mueve($('gira'), [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)' }], { duration: 420 }); await mueve($('grande'), [{ transform: 'none' }, { transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${a.width / z.width})` }], { duration: 460 }).finished; $('grande').getAnimations().forEach(x => x.cancel()); }
    else if (!$('panel').hidden) { await mueve($('panel'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 240, easing: 'ease-in' }).finished; $('panel').getAnimations().forEach(x => x.cancel()); }
    if (abierta !== null) return; D.close(); if (q) { pintaNaipe(q, i); q.focus({ preventScroll: true }); }
  }

  // ---- el modelo de la carta
  function arranca(c) {
    para(); const S = SIM[c.s], b = de(sec), cv = $('lienzo'), L = new Lienzo(cv, { A: b.A, B: b.B, C: b.C, T: b.T, N: b.N }), v = {}; S.c.forEach(k => v[k[0]] = c.v[k[0]] ?? k[4]);
    M = { L, S, v, c, t: 0, prev: 0, on: !calma.matches, id: 0 }; $('pista').textContent = c.p.pista || S.h; cv.style.touchAction = S.arrastra ? 'none' : 'pan-y'; cv.style.cursor = S.arrastra ? 'grab' : 'default'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Modelo animado: ' + (c.p.pista || S.h));
    const Z = $('mandos'); Z.textContent = ''; M.ent = {};
    S.c.forEach(k => { const [n, l, a, z, , p, rein] = k, e = crea('label', 'mando', `<span>${esc(l)} <output></output></span><input type="range" min="${a}" max="${z}" step="${p}">`), r = e.querySelector('input'), o = e.querySelector('output'), dec = max(0, (String(p).split('.')[1] || '').length); r.setAttribute('aria-label', l); r.value = v[n]; const di = () => { o.textContent = num(v[n], dec); r.style.setProperty('--v', (v[n] - a) / (z - a)); }; di(); r.oninput = () => { v[n] = +r.value; di(); if (rein) nace(); else if (!M.on) paso(1 / 60); }; M.ent[n] = { r, di }; Z.append(e); });
    const z = crea('div', 'control'), p = crea('button', 'losa', `${Icono(M.on ? 'pausa' : 'play')}<span>${M.on ? 'Pausar' : 'Poner en marcha'}</span>`), q = crea('button', 'losa', `${Icono('repite')}<span>Repetir</span>`); p.dataset.p = q.dataset.p = 'losa:noche'; p.onclick = () => { M.on = !M.on; p.innerHTML = `${Icono(M.on ? 'pausa' : 'play')}<span>${M.on ? 'Pausar' : 'Seguir'}</span>`; Pincel.pinta(p); M.prev = 0; if (M.on) sigue(); }; q.onclick = () => { S.c.forEach(k => { v[k[0]] = c.v[k[0]] ?? k[4]; M.ent[k[0]].r.value = v[k[0]]; M.ent[k[0]].di(); }); nace(); }; z.append(p, q); Z.append(z); Pincel.pinta(p); Pincel.pinta(q);
    L.mide(); nace(); if (M.on) sigue(); else for (let i = 0; i < 90; i++) paso(1 / 60);
  }
  function nace() { const { L, S, v, c } = M; L.capas = {}; L.az = .7; L.el = .42; L.cog = -1; M.t = 0; M.v0 = { ...v }; M.d = S.f(L, v, c.p); L.fondo(); if (!M.on) paso(1 / 60); }
  function paso(dt) { const { L, v, d } = M; M.t += dt; if (!d.acumula) L.fondo(); d(dt, M.t); L.m.clic = false; L.m.dx = L.m.dy = 0; for (const n in M.ent) { const e = M.ent[n]; if (document.activeElement !== e.r && +e.r.value !== v[n] && abs(+e.r.value - v[n]) > 1e-3) { e.r.value = v[n]; e.di(); } } }
  function sigue() { const m = M, f = ms => { if (M !== m || !m.on) return; m.id = requestAnimationFrame(f); const dt = m.prev ? min((ms - m.prev) / 1000, .04) : 1 / 60; m.prev = ms; paso(dt); }; m.id = requestAnimationFrame(f); }
  function para() { if (M) cancelAnimationFrame(M.id); M = null; }
  {
    const cv = $('lienzo'), pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { if (!M) return; const m = M.L.m; [m.x, m.y] = pos(e); m.on = m.clic = m.dentro = true; m.dx = m.dy = 0; try { cv.setPointerCapture(e.pointerId); } catch { /* puntero ya suelto */ } if (M.S.arrastra) cv.style.cursor = 'grabbing'; if (!M.on) paso(1 / 60); });
    cv.addEventListener('pointermove', e => { if (!M) return; const m = M.L.m, [x, y] = pos(e); if (m.on) { m.dx += x - m.x; m.dy += y - m.y; } m.x = x; m.y = y; m.dentro = true; if (!M.on && m.on) paso(1 / 60); });
    const suelta = () => { if (!M) return; M.L.m.on = false; if (M.S.arrastra) cv.style.cursor = 'grab'; }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta); cv.addEventListener('pointerleave', () => { if (M && !M.L.m.on) M.L.m.dentro = false; });
    let w = 0; new ResizeObserver(() => { if (!M) return; const r = cv.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return; if (abierta !== null) ajusta(M.c.f); if (abs(r.width - M.L.W) < 1 && abs(r.height - M.L.H) < 1) return; M.L.mide(); nace(); }).observe(cv);
  }
  let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; if (sec && !$('seccion').hidden) { entalla(); $('tablero').querySelectorAll('.naipe.vista').forEach(q => pintaNaipe(q, +q.dataset.i)); } });
  document.fonts?.ready.then(() => { if (sec && !$('seccion').hidden && abierta === null) montaSeccion(sec); });
  return {
    mazos: { entra() { montaMazos(); Vistas.pon($('vBaraja'), 'conchas'); }, sale() { Vistas.para(); } },
    tablero: { entra(id) { if (sec !== id) montaSeccion(id); else { viste(de(id)); marcador(); } }, sale() { if (D.open) { para(); abierta = null; D.close(); Sonido.baja(false); } sec = null; } },
    carta: i => { if (i === null || !MAZOS[sec]?.[i]) recoge(); else if (abierta !== i) abre(i); }, get sec() { return sec; },
  };
})();
