// La mesa de juego: portada, tableros, carta en la mano y explicación con su modelo.
const BARAJAS = [
  { id: 'mecanica', n: 'Mecánica', corto: 'Mecánica', d: 'Órbitas, péndulos y peonzas, y el orden que se esconde dentro del caos.', mesa: '#182c6b', tono: '#1f3a8a', N: '#0e1740', A: '#7cc4ff', B: '#ff7d6e', C: '#ffd98a', T: '#eef3ff' },
  { id: 'ecuaciones-diferenciales', n: 'Ecuaciones Diferenciales', corto: 'Ecuaciones Diferenciales', d: 'El idioma en el que está escrito todo lo que cambia: epidemias, muelles, olas y cafés que se enfrían.', mesa: '#4e1a4d', tono: '#6a2268', N: '#260f2b', A: '#8fcbff', B: '#ff7f9c', C: '#ffe08a', T: '#fbeefa' },
  { id: 'electromagnetismo', n: 'Electromagnetismo\u00a0I', corto: 'Electromagnetismo', d: 'Cargas quietas y lo que provocan a su alrededor: campos, chispas, jaulas y espejos.', mesa: '#07474d', tono: '#0a5f66', N: '#052a30', A: '#76d4ff', B: '#ff7b72', C: '#ffd070', T: '#e8fbfb' },
  { id: 'laboratorio', n: 'Laboratorio de Mecánica y Ondas', corto: 'Laboratorio', d: 'Lo que pasa cuando la teoría se mide de verdad, con ruido, con dudas y con aparatos.', mesa: '#74350f', tono: '#9a4a1c', N: '#2d140b', A: '#93d0ff', B: '#ff8363', C: '#ffdf96', T: '#fff3ea' },
  { id: 'termodinamica', n: 'Termodinámica', corto: 'Termodinámica', d: 'Calor, trabajo y desorden, desde una taza de café hasta un horno lleno de luz.', mesa: '#671124', tono: '#8a1a30', N: '#2b0913', A: '#82bbff', B: '#ff7f63', C: '#ffd27a', T: '#fff0ef' },
  { id: 'electronica', n: 'Instrumentación Electrónica', corto: 'Electrónica', d: 'Cómo se ve, se filtra y se amplía una señal con cuatro piezas y un osciloscopio.', mesa: '#0d4933', tono: '#136044', N: '#07281c', A: '#7fd6f5', B: '#ff8a70', C: '#ffe08a', T: '#ecfbf2' },
  { id: 'ecuaciones', n: 'Ecuaciones y símbolos', corto: 'Ecuaciones y símbolos', d: 'Las fórmulas y los garabatos de las pizarras. Aquí la carta enseña el símbolo y hay que decir qué es.', mesa: '#2b2f38', tono: '#3d4350', N: '#15171d', A: '#8fc2ff', B: '#ff8674', C: '#f8dc93', T: '#f3f2ee' },
];
const NIVELES = ['Para romper el hielo', 'Te sonará', 'Hay que pensar', 'Cosa de físicos', 'Suerte con estas'], RES = ['No la sabía', 'A medias', 'Acertada'];
const $ = i => document.getElementById(i), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const crea = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const calma = matchMedia('(prefers-reduced-motion: reduce)');
const de = id => BARAJAS.find(b => b.id === id);

// ---- fórmulas
const tex = (f, display = false) => { try { return katex.renderToString(f, { displayMode: display, throwOnError: false, macros: { '\\v': '\\bm{#1}' } }); } catch { return `<code>${esc(f)}</code>`; } };
const prosa = s => s.split('$').map((p, i) => i % 2 ? tex(p) : esc(p)).join('');

// ---- partida guardada: resultado de cada carta (0, 1 o 2)
let est = {};
const CLAVE = 'baraja-fisica-2';
const lee = d => { est = {}; for (const b of BARAJAS) { est[b.id] = {}; const o = d && d[b.id]; if (o) for (const i in o) if (MAZOS[b.id][i] && [0, 1, 2].includes(o[i])) est[b.id][i] = o[i]; } };
const graba = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch { /* sin almacenamiento, la partida dura lo que la visita */ } };
const cuenta = id => { const v = Object.entries(est[id]); return { vistas: v.length, puntos: v.reduce((s, [i, r]) => s + MAZOS[id][i].n * r / 2, 0) }; };
const pts = x => String(x).replace('.', ',') + (x === 1 ? ' punto' : ' puntos');

// ---- portada
const lienzos = [];
function montaPortada() {
  BARAJAS.forEach((b, i) => {
    const a = crea('a', 'baraja'); a.href = '#' + b.id; const k = i - 3; a.style.setProperty('--r', k * 2.6 + 'deg'); a.style.setProperty('--y', k * k * 4.2 + 'px'); a.style.setProperty('--hondo', b.N);
    const m = crea('span', 'mazo'), z = crea('span', 'arte'), c = document.createElement('canvas'); z.append(c); m.append(z, crea('span', 'rotulo', `<b${b.id === 'electromagnetismo' ? ' class="justo"' : ''}>${b.n}</b><small></small>`)); a.append(m); $('barajas').append(a); lienzos.push({ c, b, a });
    for (const L of ['lista', 'otras']) { const l = crea('a', '', b.corto); l.href = '#' + b.id; l.dataset.id = b.id; $(L).append(l); }
  });
  for (let n = 1; n <= 5; n++) { const q = crea('button', '', n); q.type = 'button'; q.setAttribute('aria-label', 'Nivel ' + n); q.onclick = () => $('tablero').children[n - 1].scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth' }); $('saltos').append(q); }
  let toca = 0; addEventListener('scroll', () => { if (!toca) toca = requestAnimationFrame(() => { toca = 0; dondeva(); }); }, { passive: true });
}
function portadaDatos() {
  let v = 0, p = 0; lienzos.forEach(({ b, a }) => { const c = cuenta(b.id); v += c.vistas; p += c.puntos; a.querySelector('small').textContent = c.vistas ? `${c.vistas} de ${MAZOS[b.id].length} abiertas` : MAZOS[b.id].length + ' cartas'; });
  $('total').hidden = !v; $('total').textContent = `Lleváis ${v} de ${BARAJAS.reduce((s, b) => s + MAZOS[b.id].length, 0)} cartas y ${pts(p)}.`;
}
// el nivel que se está viendo, marcado en la barra del móvil
const dondeva = () => { if (!sec) return; const F = [...$('tablero').children], fin = innerHeight + scrollY > document.documentElement.scrollHeight - 180; let n = F.filter(f => f.getBoundingClientRect().top < innerHeight * .42).length; if (fin && n === 4) n = 5; [...$('saltos').children].forEach((q, i) => q.setAttribute('aria-pressed', String(i + 1 === max(n, 1)))); };
let hojeo = 0;
function animaPortada() {
  cancelAnimationFrame(hojeo); const d = min(devicePixelRatio || 1, 2); let prev = 0;
  const pinta = t => lienzos.forEach(({ c, b }) => { const r = c.parentElement, w = round(r.clientWidth * d), h = round(r.clientHeight * d); if (!w) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } pintaDorso(c, b.id, b.tono, t); });
  if (calma.matches) return pinta(3.3);
  const f = ms => { if ($('portada').hidden) return; hojeo = requestAnimationFrame(f); if (ms - prev < 40) return; prev = ms; pinta(ms / 1000 + 3); }; hojeo = requestAnimationFrame(f); pinta(3);
}

// ---- tablero
const dorsos = {};
const dorso = id => dorsos[id] ??= (() => { const c = document.createElement('canvas'); c.width = 400; c.height = 560; pintaDorso(c, id, de(id).tono, 3.3); return `url(${c.toDataURL('image/png')})`; })();
let sec = null, abierta = null;
const viste = b => { const s = document.documentElement.style; s.setProperty('--mesa', b ? b.mesa : '#232127'); if (b) { s.setProperty('--tono', b.tono); s.setProperty('--hondo', b.N); } };
const encoge = (e, caja) => { const k = e.firstElementChild; if (!k) return; k.style.display = 'inline-block'; k.style.transform = e.style.width = e.style.height = ''; const w = k.offsetWidth, h = k.offsetHeight, z = min(1, caja[0] / w, caja[1] / h); if (z < 1) { k.style.transform = `scale(${z})`; e.style.width = w * z + 'px'; e.style.height = h * z + 'px'; k.style.transformOrigin = '0 0'; } return z; };
// el título baja de cuerpo si una palabra no cabe
const entalla = () => { const e = $('titulo'); e.style.fontSize = ''; let k = parseFloat(getComputedStyle(e).fontSize); while (k > 24 && e.scrollWidth > e.clientWidth) e.style.fontSize = --k + 'px'; };
function pintaNaipe(b, i, nuevo) {
  const c = MAZOS[sec][i], r = est[sec][i]; b.className = 'naipe' + (r === undefined ? '' : ' vista'); if (!nuevo) b.style.animation = 'none';
  if (r === undefined) { b.innerHTML = ''; b.style.backgroundImage = dorso(sec); delete b.dataset.r; b.setAttribute('aria-label', `Carta boca abajo ${i - MAZOS[sec].findIndex(x => x.n === c.n) + 1}, nivel ${c.n}`); }
  else {
    b.style.backgroundImage = 'none'; b.dataset.r = r; b.setAttribute('aria-label', `${c.t}. ${RES[r]}`); const eq = c.c && b.clientWidth > 130;
    b.innerHTML = `<span class="n${eq ? ' eq' : ''}">${eq ? tex(c.c) : esc(c.t)}</span><span class="r">${RES[r]}</span>`; if (eq && encoge(b.querySelector('.n'), [b.clientWidth - 18, b.clientHeight - 62]) < .58) b.querySelector('.n').outerHTML = `<span class="n">${esc(c.t)}</span>`;
  }
}
function marcador() { const c = cuenta(sec), N = MAZOS[sec].length; $('marca').textContent = c.vistas ? `${c.vistas} de ${N} cartas, ${pts(c.puntos)}` : N + ' cartas por descubrir'; $('limpia').hidden = !c.vistas; $('azar').hidden = c.vistas === N; seguro(false); }
function montaSeccion(id) {
  const b = de(id); sec = id; viste(b); $('titulo').textContent = b.n; entalla(); $('resumen').textContent = b.d; const T = $('tablero'); T.textContent = '';
  for (let n = 1; n <= 5; n++) {
    const f = crea('section', 'nivelfila'), z = crea('div', 'cartas'); f.append(crea('div', '', `<h2>Nivel ${n}</h2><p>${NIVELES[n - 1]}</p>`), z); T.append(f);
    MAZOS[id].forEach((c, i) => { if (c.n !== n) return; const q = crea('button', 'naipe'); q.type = 'button'; q.style.setProperty('--i', min(i, 14)); q.dataset.i = i; z.append(q); pintaNaipe(q, i, true); q.addEventListener('click', () => ve(`#${id}-${i + 1}`)); });
  }
  document.querySelectorAll('a[data-id]').forEach(a => { if (a.dataset.id === id) { a.setAttribute('aria-current', 'page'); if (a.parentElement.id === 'lista') $('lista').scrollLeft = a.offsetLeft - $('lista').offsetLeft - 40; } else a.removeAttribute('aria-current'); }); marcador(); dondeva();
}
const naipe = i => $('tablero').querySelector(`[data-i="${i}"]`);
let armado = false; const seguro = x => { armado = x; $('limpia').textContent = x ? 'Pulsa otra vez para borrar' : 'Empezar de nuevo'; };
$('limpia').onclick = () => { if (!armado) return seguro(true); est[sec] = {}; graba(); montaSeccion(sec); $('titulo').focus(); };
$('limpia').onblur = () => seguro(false);
$('azar').onclick = () => { const L = MAZOS[sec].map((_, i) => i).filter(i => est[sec][i] === undefined); if (L.length) ve(`#${sec}-${L[floor(azar(L.length))] + 1}`); };

// ---- carta en la mano
const D = $('carta'), mueve = (e, k, o) => calma.matches ? { finished: Promise.resolve() } : e.animate(k, { easing: 'cubic-bezier(.3, .75, .25, 1)', fill: 'both', ...o });
function abre(i) {
  const c = MAZOS[sec][i], q = naipe(i), vista = est[sec][i] !== undefined; para(); abierta = i; viste(de(sec)); if (!D.open) D.showModal();
  $('palabra').className = 'palabra' + (c.c ? ' eq' : ''); $('palabra').style.width = $('palabra').style.height = '';
  if (vista) return explica(true);
  $('panel').hidden = true; $('escena').hidden = false; $('rango').innerHTML = $('rango2').innerHTML = `<b>${c.n}</b>${'<i></i>'.repeat(c.n)}`; $('dorso').style.backgroundImage = dorso(sec); $('palabra').innerHTML = c.c ? tex(c.c) : esc(c.t); $('pregunta').innerHTML = `<b>¿Qué crees que ${c.c ? 'significa' : 'es'}?</b><i>Toca para comprobarlo</i>`; $('grande').setAttribute('aria-label', `${c.t}. Nivel ${c.n}. Pulsa para ver la explicación.`);
  cabe(); if (c.c) cabeEc(); $('deja').classList.remove('sale');
  const a = q.getBoundingClientRect(), z = $('grande').getBoundingClientRect(), k = a.width / z.width; q.classList.add('fuera');
  mueve($('grande'), [{ transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${k})` }, { transform: 'none' }], { duration: 620 });
  $('gira').getAnimations().forEach(x => x.cancel()); $('gira').style.transform = 'rotateY(180deg)'; mueve($('gira'), [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }], { duration: 760, delay: 160 });
  setTimeout(() => $('deja').classList.add('sale'), calma.matches ? 0 : 900); $('grande').focus({ preventScroll: true });
}
// una palabra larga baja de cuerpo antes que partirse
function cabe() { const p = $('palabra'); p.style.fontSize = ''; if (p.classList.contains('eq')) return; let k = parseFloat(getComputedStyle(p).fontSize); const alto = p.parentElement.clientHeight, tope = alto < 400 ? alto * .42 : alto - 190; while (k > 18 && (p.scrollWidth > p.parentElement.clientWidth - 51 || p.offsetHeight > tope)) p.style.fontSize = --k + 'px'; }
const cabeEc = () => { $('palabra').classList.toggle('sola', $('palabra').firstElementChild.offsetWidth < 74); encoge($('palabra'), [$('grande').offsetWidth - 60, $('grande').offsetHeight < 400 ? $('grande').offsetHeight * .4 : $('grande').offsetHeight - 190]); };
['KaTeX_Main', 'italic 1em KaTeX_Math', 'italic 700 1em KaTeX_Math', 'KaTeX_Size1', 'KaTeX_Size2', 'KaTeX_Size3', 'KaTeX_Size4', 'KaTeX_AMS'].forEach(f => document.fonts?.load(f.includes(' ') ? f : '1em ' + f).catch(() => {}));   // las letras de las fórmulas, antes de que hagan falta
document.fonts?.addEventListener('loadingdone', () => { if (sec) entalla(); if (abierta === null) return; if ($('panel').hidden) { cabe(); if (MAZOS[sec][abierta].c) cabeEc(); } else ajusta(MAZOS[sec][abierta].f); });
function explica(directo) {
  const c = MAZOS[sec][abierta], P = $('panel'); $('escena').hidden = true; P.hidden = false; P.scrollTop = 0; P.querySelector('.texto').scrollTop = 0;
  $('nivel').textContent = `${de(sec).corto}, nivel ${c.n}`; $('termino').textContent = c.t; $('simbolo').hidden = !c.c; $('simbolo').innerHTML = c.c ? tex(c.c) : ''; ajusta(c.f); modo(false); juicio();
  mueve(P, [{ opacity: 0, transform: directo ? 'translateY(24px)' : 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); arranca(c); $('cierra').focus({ preventScroll: true });
}
// la fórmula cabe entera: si es ancha, se reduce; solo si ni así, se desplaza
function parte(f, s) {                                                           // corta en líneas por s, solo fuera de llaves y entornos
  const L = ['']; let n = 0; for (let i = 0; i < f.length; i++) { if (f[i] === '{' || f.startsWith('\\begin', i) || f.startsWith('\\left', i)) n++; if (f[i] === '}' || f.startsWith('\\end', i) || f.startsWith('\\right', i) && !f.startsWith('\\rightarrow', i)) n--; if (!n && f.startsWith(s, i)) { L.push(''); i += s.length - 1; } else L[L.length - 1] += f[i]; }
  return L;
}
function ajusta(f) {
  const F = $('formula'), pon = x => { F.innerHTML = tex(x, true); return F.scrollWidth <= F.clientWidth; }, fila = L => '\\begin{gathered}' + L.map(x => x.trim()).join('\\\\[9pt]') + '\\end{gathered}'; F.style.fontSize = ''; F.removeAttribute('tabindex');
  if (!pon(f)) { let L = parte(f, '\\qquad'); if (L.length === 1 || !pon(fila(L))) { const K = L.flatMap(x => parte(x, '\\;\\Rightarrow\\;').map((y, i) => i ? '\\Rightarrow\\;' + y : y)); if (K.length > L.length) pon(fila(K)); } }
  const w = F.scrollWidth, d = F.clientWidth;
  if (w > d) { F.style.fontSize = max(.6, d / (w + 8)) * 17.5 + 'px'; if (F.scrollWidth > F.clientWidth + 1) F.tabIndex = 0; }
}
const modo = e => { const c = MAZOS[sec][abierta]; $('mDiv').setAttribute('aria-pressed', !e); $('mEsp').setAttribute('aria-pressed', e); $('cuerpo').className = 'cuerpo' + (e ? ' esp' : ''); $('cuerpo').innerHTML = prosa(e ? c.e : c.d); };
$('mDiv').onclick = () => modo(false); $('mEsp').onclick = () => modo(true);
const juicio = () => { const r = est[sec][abierta], n = MAZOS[sec][abierta].n; $('jLabel').textContent = r === undefined ? `¿La ha acertado? Vale ${pts(n)}.` : 'Resultado (puedes cambiarlo)'; document.querySelectorAll('.juicio button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.r === r))); };
document.querySelectorAll('.juicio button').forEach(b => b.onclick = () => { est[sec][abierta] = +b.dataset.r; graba(); marcador(); juicio(); cierra(); });
$('grande').onclick = () => explica(false); $('deja').onclick = () => cierra(); $('cierra').onclick = () => cierra();
D.addEventListener('cancel', e => { e.preventDefault(); cierra(); }); D.addEventListener('click', e => { if (e.target === D || e.target === $('escena')) cierra(); });
const cierra = () => ve('#' + sec);
async function recoge() {                                                       // la carta vuelve a su sitio
  if (abierta === null) return; const i = abierta, q = naipe(i); abierta = null; para(); if (!$('escena').hidden && q && !calma.matches) { const a = q.getBoundingClientRect(), z = $('grande').getBoundingClientRect(); mueve($('gira'), [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)' }], { duration: 420 }); await mueve($('grande'), [{ transform: 'none' }, { transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${a.width / z.width})` }], { duration: 460 }).finished; $('grande').getAnimations().forEach(x => x.cancel()); }
  if (abierta !== null) return; D.close(); if (q) { pintaNaipe(q, i); q.focus({ preventScroll: true }); }
}

// ---- el modelo de la carta
let M = null;
function arranca(c) {
  para(); const S = SIM[c.s], b = de(sec), cv = $('lienzo'), L = new Lienzo(cv, { A: b.A, B: b.B, C: b.C, T: b.T, N: b.N }), v = {}; S.c.forEach(k => v[k[0]] = c.v[k[0]] ?? k[4]);
  M = { L, S, v, c, t: 0, prev: 0, on: !calma.matches, id: 0 }; $('pista').textContent = c.p.pista || S.h; cv.style.touchAction = S.arrastra ? 'none' : 'pan-y'; cv.style.cursor = S.arrastra ? 'grab' : 'default'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Modelo animado: ' + (c.p.pista || S.h));
  const Z = $('mandos'); Z.textContent = ''; M.ent = {};
  S.c.forEach(k => { const [n, l, a, z, , p, rein] = k, e = crea('label', 'mando', `<span>${esc(l)} <output></output></span><input type="range" min="${a}" max="${z}" step="${p}">`), r = e.querySelector('input'), o = e.querySelector('output'), dec = max(0, (String(p).split('.')[1] || '').length); r.value = v[n]; const di = () => { o.textContent = num(v[n], dec); }; di(); r.oninput = () => { v[n] = +r.value; di(); if (rein) nace(); else if (!M.on) paso(1 / 60); }; M.ent[n] = { r, di }; Z.append(e); });
  const z = crea('div', 'control'), p = crea('button', 'boton', M.on ? 'Pausar' : 'Poner en marcha'), q = crea('button', 'boton', 'Repetir'); p.type = q.type = 'button'; p.onclick = () => { M.on = !M.on; p.textContent = M.on ? 'Pausar' : 'Seguir'; M.prev = 0; if (M.on) sigue(); }; q.onclick = () => { S.c.forEach(k => { v[k[0]] = c.v[k[0]] ?? k[4]; M.ent[k[0]].r.value = v[k[0]]; M.ent[k[0]].di(); }); nace(); }; z.append(p, q); Z.append(z);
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
  let w = 0, h = 0; new ResizeObserver(() => { if (!M) return; const r = cv.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return; if (abierta !== null) ajusta(M.c.f); if (abs(r.width - M.L.W) < 1 && abs(r.height - M.L.H) < 1) return; M.L.mide(); nace(); }).observe(cv);
}

// ---- rutas: #mecanica es un tablero y #mecanica-14, una carta
const ve = h => { if (location.hash === h) ruta(); else location.hash = h; };
function ruta() {
  const h = location.hash.slice(1), b = BARAJAS.find(b => h === b.id || (h.startsWith(b.id + '-') && /^\d+$/.test(h.slice(b.id.length + 1)))), i = b && h !== b.id ? +h.slice(b.id.length + 1) - 1 : null;
  if (!b) { recoge(); sec = null; viste(null); $('seccion').hidden = true; $('portada').hidden = false; document.title = 'La baraja de Física'; portadaDatos(); animaPortada(); return; }
  if (sec !== b.id) { if (D.open) { para(); abierta = null; D.close(); } $('portada').hidden = true; $('seccion').hidden = false; montaSeccion(b.id); scrollTo(0, 0); }
  if (i === null || !MAZOS[b.id][i]) recoge(); else if (abierta !== i) abre(i);
}
function empieza(d) {
  let g = null; try { g = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin almacenamiento */ } lee(d && d.est || g); montaPortada(); addEventListener('hashchange', ruta); addEventListener('resize', () => { if (!$('portada').hidden && calma.matches) animaPortada(); }); ruta();
  document.fonts?.ready.then(() => { for (const k in dorsos) delete dorsos[k]; if (sec && abierta === null) montaSeccion(sec); else if (!sec) animaPortada(); }); let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; if (sec) { entalla(); $('tablero').querySelectorAll('.naipe').forEach(q => pintaNaipe(q, +q.dataset.i)); } });
}
window.claude?.hot?.snapshot?.(() => ({ est }));
if (window.claude?.hot?.ready) window.claude.hot.ready(empieza); else empieza(window.claude?.hot?.data);
