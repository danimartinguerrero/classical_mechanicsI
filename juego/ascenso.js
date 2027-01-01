// El gran salto: siete preguntas al día. Cuanto más rara es la respuesta, más alto salta la rana.
const Salto = (() => {
  const PTS = [10, 30, 60, 85, 100, 0], ASTRO = ['Enana roja', 'Gigante roja', 'Púlsar', 'Magnetar', 'Kilonova', 'Materia oscura'], BOLA = ['🔴', '🟠', '🔵', '🟣', '🟡', '⚫'], TOPE = 25, DIA1 = Date.UTC(2026, 11, 28), CADA = [0, 0, 1, 0, 1, 0, 1];
  const PRIMEROS = ['si lunas optica instrumentos metodos particulas em', 'griegas nobel funciones constantes coordenadas misiones componentes', 'cientificos ondas termo mujeres teoremas nosi operadores', 'cuerpos naturaleza cineticas maquinas experimentos aparatos electronica'];   // los días de la mezcla que ya habían salido, o casi, cuando entraron categorías nuevas
  // los tres niveles, aquí y en el duelo: de qué grupos salen, cuántas de cada uno al día y con qué orden se barajan
  const NIVELES = [['todos', 'Para todos', 'Planetas, imanes, inventos, películas: la Física y las Matemáticas que le suenan a todo el mundo.', [['g', 7, 3]]], ['esp', 'Para especialistas', 'Teoremas, ecuaciones, circuitos: las Matemáticas y la Física de la carrera.', [['t', 7, 4]]], ['mezcla', 'Mezcla', 'Cuatro para todos y tres para especialistas.', [['g', 4, 1], ['t', 3, 2]]]];
  const nivel = v => NIVELES.find(x => x[0] === v) || NIVELES[2], del = v => Object.keys(SALTO).filter(k => nivel(v)[3].some(q => q[0] === SALTO[k].g));
  const DE = { diagramas: 'Diagrama', distribuciones: 'Distribución', polinomios: 'Polinomio', desigualdades: 'Desigualdad', algoritmos: 'Método', circuitos: 'Circuito',  edo: 'Ecuación', matrices: 'Matriz', ondas: 'Onda', energias: 'Energía', fuerzas: 'Fuerza', coordenadas: 'Coordenadas', funciones: 'Función', teoremas: 'Teorema', curvas: 'Curva', metodos: 'Método', efectos: 'Efecto', procesos: 'Proceso', ramas: 'Física', paradojas: 'Paradoja', experimentos: 'Experimento', operadores: 'Operador', simbolos: 'Símbolo', numeros: 'Números', integrales: 'Integral', movimientos: 'Movimiento', transformaciones: 'Transformación', espacios: 'Espacio' };
  const lindo = (c, n) => DE[c.id] && /^(De|Del|A|Al|En|Con|Por|Sin) /.test(n) ? `${DE[c.id]} ${n[0].toLowerCase()}${n.slice(1)}` : n;
  const punto = s => esc(s.trim()).replace(/([^.!?…])$/, '$1.');
  const LADO = matchMedia('(min-width: 960px), (min-width: 640px) and (max-height: 520px)');
  let X = null, fase = '', cargado = null, vuelo = null, tic = 0, dudas = null, obs = null, cuenta = 0;
  // si se retira una categoría, lo guardado con ella se olvida: sin su lista, las respuestas son números sueltos
  const hay = L => L.every(k => String(k).split('+').every(q => Object.hasOwn(SALTO, q)));
  const limpia = () => { const S = G.salto, D = G.duelo; for (const h of S ? [S, S.todos, S.esp] : []) { if (h?.fin && !hay(h.fin.r.map(x => x.id))) delete h.fin; if (h?.en && !hay([...h.en.L, ...h.en.r.map(x => x.id)])) delete h.en; } for (const q of ['m', 'h', 'l', 'o']) if (D?.[q]) D[q] = D[q].filter(d => hay(d.L)); };
  const datos = () => cargado ??= typeof SALTO !== 'undefined' ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'datos/salto.js'; s.onload = () => { limpia(); ok(); }; s.onerror = () => { cargado = null; no(new Error('sin preguntas')); }; document.head.append(s); });
  const hoy = () => { const d = new Date(); return max(1, round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DIA1) / 864e5) + 1); };
  const total = r => min(700, r.reduce((a, x) => a + (x.p ?? PTS[x.k]), 0)), S_ = () => G.salto ??= {}, E_ = v => v === 'mezcla' ? S_() : S_()[v] ??= {}, niv_ = () => nivel(S_().niv)[0];   // la racha y el mejor salto son de todos los niveles; lo de hoy, de cada uno

  // las siete del día, unas para cada nivel. Cada grupo da la vuelta entera antes de repetir, y va por mitades para que pasen unos días entre dos veces de la misma
  function delDia(n, v = 'mezcla') {
    const mez = v === 'mezcla'; if (mez && n <= PRIMEROS.length) return PRIMEROS[n - 1].split(' ');
    const d = n - 1 - (mez ? PRIMEROS.length : 0), D = nivel(v)[3].map(([g, m, s]) => { const B = Object.keys(SALTO).filter(k => SALTO[k].g === g), h = B.length / 2, u = floor(h / m), c = floor(d / u); return baraja(c % 2 ? B.slice(0, h) : B.slice(h), dado(c * 197 + s * 13)).slice(d % u * m, d % u * m + m); });
    return mez ? CADA.map(k => D[k].shift()) : D[0];
  }
  const sueltas = v => baraja(nivel(v)[3].flatMap(([g, m]) => baraja(Object.keys(SALTO).filter(k => SALTO[k].g === g)).slice(0, m)));

  // ---- qué se ve en cada momento, y en qué hueco cabe la rana
  const pasa = f => { fase = f; for (const [k, id] of [['entrada', 'saEntrada'], ['juego', 'saJuego'], ['fin', 'saFin']]) $(id).hidden = k !== f; $('salto').dataset.fase = f; $('saTitulo').hidden = f === 'juego'; $('saLleva').hidden = f !== 'juego'; scrollTo(0, 0); if (!calma.matches) $({ entrada: 'saEntrada', juego: 'saJuego', fin: 'saFin' }[f]).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); encuadra(); };
  function encuadra() {
    if (!fase) return; const vv = window.visualViewport, alto = vv ? min(innerHeight, vv.height + vv.offsetTop) : innerHeight, cab = document.querySelector('#salto .alto').offsetHeight, b = i => $(i).getBoundingClientRect(); $('saJuego').style.maxHeight = fase === 'juego' ? alto - cab + 'px' : '';
    if (LADO.matches) { const z = b({ entrada: 'saPrimera', juego: 'saMarco', fin: 'saNota' }[fase]); return Subida.marco(cab, innerHeight, (z.right + innerWidth) / 2); }
    if (fase === 'entrada') return Subida.marco(cab + 10 + $('saPresenta').offsetHeight, innerHeight - 44); if (fase === 'fin') return Subida.marco(cab, cab + $('saHueco').offsetHeight);
    const arriba = cab + 10 + ($('saTarjeta').hidden ? $('saCartel').offsetHeight : $('saTarjeta').offsetHeight), abajo = $('saPie').hidden ? alto : innerHeight - $('saPie').offsetHeight; Subida.marco(arriba, abajo - arriba < 150 && alto < innerHeight ? innerHeight : abajo);
  }
  const falta = () => { const d = new Date(), m = ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4), h = floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };

  // ---- la entrada
  const entrada = () => { para(); X = null; juega(); pasa('entrada'); cara(); };
  function cara() {
    const s = S_(), v = niv_(), h = E_(v), n = hoy(), hecho = h.fin && h.fin.n === n, medio = !hecho && h.en && h.en.n === n && (h.en.r.length < 7 || h.en.cola?.length), d = new Date(); Subida.E.modo = ''; Subida.ve(hecho ? total(h.fin.r) : medio ? total(h.en.r) : 0); [...$('saNivel').children].forEach(b => { const on = b.dataset.v === v; b.setAttribute('aria-pressed', on); Pincel.pinta(b, on ? 'losa:elegida' : 'losa:noche'); }); $('saNivelD').textContent = nivel(v)[2];
    $('saDia').textContent = `Salto ${n}, ${d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')}`;
    const racha = s.ult >= n - 1 ? s.racha : 0; $('saRacha').textContent = [racha > 1 ? `Llevas ${racha} días seguidos.` : '', s.mejor ? `Tu mejor salto: ${s.mejor} puntos, hasta ${Subida.tras(s.mejor)?.a || 'la torre'}.` : ''].filter(Boolean).join(' '); $('saRacha').hidden = !$('saRacha').textContent;
    $('saDice').textContent = hecho ? `Este ya lo has saltado hoy: ${num_(total(h.fin.r), 'punto', 'puntos')}, hasta ${Subida.tras(total(h.fin.r))?.a || 'la torre de la catedral'}. ${quedan(n) || 'Mañana hay otro.'}` : 'Siete preguntas al día. Cuanto más rara sea tu respuesta, más alto salta la rana.';
    $('saEmpieza').textContent = hecho ? 'Ver mi salto' : medio ? `Seguir${h.en.r.length < 7 ? ` por la ${h.en.r.length + 1}` : ''}${h.en.sab && h.en.sab !== G.sab && SABIOS[h.en.sab] ? ` con ${conQuien(h.en.sab)}` : ''}` : 'Saltar'; $('saEmpieza').onclick = () => hecho ? conDatos(() => h.fin ? fin({ ...h.fin, dia: true, niv: v }) : cara()) : conDatos(() => empieza('dia', n, medio ? h.en : null, v));
    $('saReposo').setAttribute('aria-checked', !!s.calma); $('saProximo').hidden = !hecho; reloja();
    Pincel.todo($('saEntrada')); encuadra();
  }
  // los niveles de hoy que aún no se han saltado
  const quedan = n => { const L = NIVELES.filter(x => E_(x[0]).fin?.n !== n).map(x => `«${x[1]}»`); return L.length ? `Hoy te ${L.length > 1 ? 'quedan' : 'queda'} ${L.join(' y ')}.` : ''; };
  const reloja = () => { clearInterval(cuenta); const f = () => document.querySelectorAll('.saFalta').forEach(e => { e.textContent = falta(); }); f(); cuenta = setInterval(f, 15000); };
  async function conDatos(f) { try { await datos(); } catch { const a = $('saRacha'); a.hidden = false; a.textContent = 'No se han podido cargar las preguntas. Comprueba la conexión y vuelve a pulsar.'; return; } f(); }

  // ---- en marcha. X es el vuelo: { modo, n, L: categorías, r: saltos hechos, cola: las que se repiten, par, sab y pod: personaje y energía }, y X.y lo que un poder ha cambiado en este salto
  const fundidas = {}, cat = id => SALTO[id] || (fundidas[id] ??= (() => { const [a, b] = id.split('+').map(k => SALTO[k]), une = c => c.r.map((x, i) => ({ ...x, _c: c.id, _i: i })); return { id, dos: [a, b], g: a.g, t: `${a.t}. O también: ${b.t[0].toLowerCase()}${b.t.slice(1)}`, d: 'Valen las respuestas de las dos.', q: [...new Set([...a.q, ...b.q])], r: [...une(a), ...une(b)], no: [...a.no, ...b.no].filter(x => ![a, b].some(c => c.r.some(y => y.a.some(z => [].concat(x.a).includes(z))))) }; })());
  const bien_ = (c, x) => lindo(x._c ? SALTO[x._c] : c, x.n), pts = x => x.p ?? PTS[x.k];
  function empieza(modo, n, en, niv = niv_()) {
    clearInterval(cuenta); const sab = en?.sab && SABIOS[en.sab] ? en.sab : G.sab; X = { modo, n, niv, ev: en?.ev, L: en?.L || (modo === 'dia' ? delDia(n, niv) : sueltas(niv)), r: en ? [...en.r] : [], cola: en?.cola || [], par: en?.par, reloj: modo === 'dia' || !S_().calma, sab, pod: en?.pod || Poder.nuevo(sab, 'salto'), y: {} }; juega(sab); if (modo === 'libre') Subida.ve(0); pasa('juego');
    let queda = TOPE; if (en && en.t0) { queda = min(60, TOPE - (Date.now() - en.t0) / 1000); if (queda < 2) { queda = TOPE; if (en.rep !== undefined) X.cola.shift(); else X.r.push({ id: X.L[X.r.length].split('+')[0], i: null, k: 5 }); guarda(0); } } sigue(queda);
  }
  // el salto de una colaboración: siete de sus categorías, sin que cuente para el del día
  let trae = null; const colabora = ev => empieza('libre', 0, { ev, r: [], L: baraja(Eventos.temas(ev)).slice(0, 7) });
  const guarda = t0 => { if (X.modo !== 'dia') return; E_(X.niv).en = { n: X.n, r: X.r, t0, L: X.L, cola: X.cola, par: X.par, sab: X.sab, pod: X.pod, rep: X.rep }; graba(); };
  // qué toca: una repetida que va ahora, la siguiente, o las que se dejaron para el final
  const luego = () => X.cola.find(q => q.ya) || (X.r.length >= 7 ? X.cola[0] : null), sigue = queda => { const q = luego(); if (q) return pregunta(queda, q.j, q); if (X.r.length < 7) return pregunta(queda); acaba(); };
  function pregunta(queda = TOPE, rep, cual) {
    const j = rep ?? X.r.length, c = cat(X.L[j]); X.c = c; X.j = j; X.rep = rep; X.cual = cual; X.hecha = false; X.quieto = false; X.y = {}; dudas = null; Subida.E.modo = ''; lleva(); $('saCartel').hidden = $('saPie').hidden = true; const z = $('saTarjeta'); z.hidden = false; z.classList.toggle('doble', !!c.dos); $('saPide').textContent = c.t; $('saVale').textContent = c.d; $('saTexto').value = ''; $('saJuego').scrollTop = 0; $('saForma').hidden = false; don(); pista(); fuerza(); $('saReloj').hidden = !X.reloj; $('saReloj').className = ''; $('saReloj').firstElementChild.style.transform = ''; if (!calma.matches) z.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); Pincel.todo(z); $('saTexto').focus({ preventScroll: true }); scrollTo(0, 0);
    if (rep !== undefined) pista(cual.ya ? 'Has vuelto a tu peor salto. Solo cambia si lo mejoras.' : 'Ha vuelto el cometa: aquí tienes otra oportunidad.'); X.q = queda + (X.pod.cuerda || 0); X.pod.cuerda = 0; X.ta = performance.now(); X.qe = -1; guarda(Date.now() - (TOPE - queda) * 1000); clearInterval(tic); late(); tic = setInterval(late, 100); encuadra(); $('saVoz').textContent = `Pregunta ${j + 1} de 7: ${c.t}`;
  }
  // el reloj: cuenta hacia atrás al ritmo que le deje el poder
  function late() {
    const a = performance.now(), dt = (a - X.ta) / 1000, y = X.y; X.ta = a; if (X.hecha) return; if (!X.quieto || y.siempre) y.late?.(dt); if (!X.reloj) return; if (!X.quieto) { if (y.hielo > 0) { y.hielo -= dt; if (y.hielo <= 0) { $('saReloj').classList.remove('hielo'); don(); } } else X.q -= dt * (y.ritmo ? y.ritmo() : 1); }
    const q = max(0, ceil(X.q)); if (q === X.qe) return; X.qe = q; [...$('saReloj').firstElementChild.children].forEach((e, i) => { e.className = i < q ? '' : 'no'; }); $('saReloj').lastElementChild.textContent = q; $('saReloj').classList.toggle('poco', q <= 5); if (q && q <= 5) Sonido.toca('tic', { vol: 1 - .1 * q }); if (q === 10 || q === 5) $('saVoz').textContent = `Quedan ${q} segundos`; if (X.modo === 'dia') E_(X.niv).en.t0 = Date.now() - (TOPE - X.q) * 1000; if (!q) { const z = Busca.juzga(X.c, $('saTexto').value); acepta(z.vale ?? null, 'tiempo'); }
  }
  addEventListener('visibilitychange', () => { if (X && fase === 'juego' && document.hidden) graba(); });
  const lleva = () => { $('saNum').textContent = X.rep !== undefined ? 'Repites' : `${min(7, X.r.length + (X.hecha ? 0 : 1))} de 7`; };
  // debajo de la casilla: propuestas del corrector y avisos
  function pista(t = '', L = [], puntos) {
    const z = $('saPista'); z.innerHTML = ''; if (t) z.append(crea('p', '', esc(t))); L.forEach((i, j) => { const x = X.c.r[i], b = crea('button', 'losa', esc(bien_(X.c, x)) + (puntos ? `<em>${PTS[x.k]}</em>` : '')); Pincel.pinta(b, j ? 'losa' : 'losa:elegida'); b.onclick = () => acepta(i); z.append(b); }); z.hidden = !z.children.length; Pincel.todo(z);
  }
  // lo que dice o pregunta el poder se queda a la vista mientras se escribe. Con el teclado abierto, si las opciones quedan debajo, se sube lo justo para verlas sin perder la casilla
  const asoma = e => { const vv = window.visualViewport, al = vv ? vv.offsetTop + vv.height : innerHeight, d = min(e.getBoundingClientRect().bottom + 10 - al, $('saForma').getBoundingClientRect().top - document.querySelector('#salto .alto').offsetHeight - 8); if (d > 4) $('saJuego').scrollBy({ top: d, behavior: calma.matches ? 'auto' : 'smooth' }); };
  function don(t = '', botones = []) {
    const z = $('saDon'); z.innerHTML = t ? /^</.test(t) ? t : `<p>${esc(t)}</p>` : ''; if (botones.length) { const g = crea('div', 'elige-uno'); botones.forEach(b => { const q = crea('button', 'losa', `<span>${esc(b.t)}${b.d ? `<small>${esc(b.d)}</small>` : ''}</span>`); q.dataset.p = b.p || 'losa:elegida'; q.onpointerdown = e => e.preventDefault(); q.onclick = () => b.f(); g.append(q); }); z.append(g); } z.hidden = !z.children.length; Pincel.todo(z); Pincel.cajas(z); encuadra(); if (botones.length) asoma(z); return z;
  }
  function fuerza() {
    const b = $('saPoder'), ok = Poder.listo(X.sab, 'salto', X.pod); $('saFuerza').classList.toggle('usado', !!X.y.usado); Poder.boton(b, X.sab, 'salto', X.pod, { no: !!X.y.usado });
    b.onclick = async () => {
      if (X.hecha || X.quieto || X.y.usado) return; if (!ok) { Sonido.toca('nada', { dura: .5, vol: .4 }); return pista(Poder.falta(X.sab, 'salto', X.pod)); }
      const V = X, y = X.y, pod = X.pod; let s = X.sab; if (s === 'poincare') s = Poder.otro('salto'); pod.c = 0; pod.usos = (pod.usos || 0) + 1; y.usado = s; fuerza(); pista(); const M = mano(V); X.quieto = true; if (X.sab === 'poincare') await M.fx({ otro: s }, 'poincare');
      if (X !== V || X.y !== y) return; if (!X.reloj && Poder.DE_RELOJ.includes(s)) { await M.fx({}, s); if (X !== V || X.y !== y) return; y.mas = 20; don('Aquí no hay reloj, así que te da 20 puntos más.'); } else await Poder.S[s](M); if (X === V && X.y === y && !X.hecha) { X.quieto = false; X.ta = performance.now(); late(); guarda(Date.now() - (TOPE - X.q) * 1000); }
    };
  }
  // lo que un poder puede tocar en un salto
  const mano = V => ({
    X: V, y: V.y, pod: V.pod, TOPE, PTS, don, pista, get c() { return V.c; }, nombre: i => bien_(V.c, V.c.r[i]), acepta: i => { V.quieto = false; acepta(i, 'poder'); }, deja: r => { V.quieto = false; cierra({ id: V.c.id.split('+')[0], i: null, ...r }, 'poder'); }, nada: t => { V.quieto = false; acepta(null, t); },
    fx: (o = {}, s = V.y.usado) => Efecto.lanza(s, { Q: $('saTarjeta'), C: $('saReloj'), I: $('saForma'), O: [], T: [], raiz: $('saJuego'), salto: true, ...o }), suelta: () => { V.quieto = false; V.ta = performance.now(); $('saTexto').focus({ preventScroll: true }); }, coge: () => { V.quieto = true; }, borra: () => { $('saTexto').value = ''; dudas = null; pista(); $('saTexto').focus({ preventScroll: true }); },
    suma: s => { V.q += s; V.ta = performance.now(); late(); }, media: () => V.r.length ? round(V.r.reduce((a, x) => a + pts(x), 0) / V.r.length) : 50, reloj: $('saReloj'),
    categoria(...ids) { V.L[V.j] = ids.join('+'); const c = V.c = cat(V.L[V.j]); $('saTarjeta').classList.toggle('doble', !!c.dos); $('saPide').textContent = c.t; $('saVale').textContent = c.d; $('saTexto').value = ''; dudas = null; pista(); encuadra(); $('saTexto').focus({ preventScroll: true }); $('saVoz').textContent = c.t; }, libres: () => baraja(del(V.niv).filter(k => !V.L.some(x => x.split('+').includes(k)))), valor: i => registro(i).p,
  });
  // cada letra tiene su nota, así que cada respuesta tiene su melodía
  const tecla = e => { const c = (e.data || '').slice(-1).toLowerCase(), b = /^delete/.test(e.inputType || ''); Sonido.toca('tecla', { tono: b ? .749 : !c || c === ' ' ? .5 : [1, 1.189, 1.335, 1.498, 1.782][c.charCodeAt(0) % 5] }); if (!b && c && c !== ' ') X?.y.tecla?.(); };
  const escribe = () => { if (!X || X.hecha) return; const t = $('saTexto').value, p = X.y.propone; if (p) return pista('', p(t), true); const L = Busca.sugiere(X.c, t).map(x => x.i), q = L.join(); if (q === (dudas ?? '')) { if (!L.length && $('saPista').querySelector('p')) pista(); return; } dudas = q; pista('', L); };
  function lanza() {
    const t = $('saTexto').value.trim(); if (!X || X.hecha || X.quieto || !t) return; const z = Busca.juzga(X.c, t); if (z.vale !== undefined) return acepta(z.vale); $('saTexto').select(); if (!z.duda && X.y.falla?.(t)) return;
    if (z.no !== undefined && X.y.absurdo) return X.y.absurdo(X.c.no[z.no]); if (z.no !== undefined) pista(X.c.no[z.no].e.trim().replace(/([^.!?…])$/, '$1.')); else if (z.duda) { pista(z.duda.length > 1 ? '¿Cuál de estas?' : '¿Querías decir esta?', z.duda); dudas = z.duda.join(); } else pista(z.corta ? 'Te has quedado a medias. Escríbela entera.' : 'No me suena esa respuesta. Prueba con otra.'); if (!z.duda) dudas = '';
  }
  // cuánto vale una respuesta, con lo que haya puesto el poder
  function registro(i) {
    const c = X.c, a = i === null ? null : c.r[i], y = X.y, pod = X.pod; let k = a ? a.k : 5, p = 0;
    if (a) { if (y.reves) k = 4 - k; k = min(4, k + (y.sube || 0)); p = max(PTS[k], y.minimo || 0); p = round(p * (y.por ? y.por(i, p) : 1)); p += (typeof y.mas === 'function' ? y.mas(i) : y.mas || 0) + (y.masa ? min(60, 2 * a.n.replace(/[^\p{L}]/gu, '').length) : 0) + (y.prisa ? 2 * floor(X.q) : 0) + (y.lento ? min(50, 2 * floor(TOPE - X.q)) : 0) + (pod.kep > 0 ? 15 : 0) + (pod.vel ? 5 * pod.vel ** 2 : 0) + (pod.eco || 0) + (X.j === 6 && X.rep === undefined ? pod.tesoro || 0 : 0); if (pod.mol === 2 && p >= 60) p += 60; }
    return { id: a?._c || c.id.split('+')[0], i: a ? a._i ?? i : null, k, p: max(p, y.suelo || 0), de: PTS[a ? a.k : 5] };
  }
  function acepta(i, por) { if (!X || X.hecha || X.quieto) return; if (X.y.antes?.(i, por)) return; cierra(registro(i), por); }
  function cierra(x, por) {
    const V = X, y = V.y, c = V.c, a = x.i === null ? null : SALTO[x.id].r[x.i], de0 = x.de ?? PTS[x.k]; delete x.de; x.p ??= PTS[x.k]; V.hecha = true; clearInterval(tic); V.antes = y.deshace ? { r: V.r.map(q => ({ ...q })), pod: { ...V.pod }, cola: [...V.cola], par: V.par } : null; if (y.usado) x.s = V.sab;
    // energía, órbitas y velocidad
    if (V.pod.kep > 0) V.pod.kep--; if (V.pod.vel) V.pod.vel = V.pod.vel < 3 ? V.pod.vel + 1 : 0; if (V.pod.mol) V.pod.mol = V.pod.mol < 2 && x.p >= 60 ? 2 : 0; V.pod.eco = y.eco ? round(x.p / 2) : 0; if (y.tesoro) V.pod.tesoro = (V.pod.tesoro || 0) + round(x.p / 2); if (y.cuerda && V.reloj) V.pod.cuerda = max(0, floor(V.q)); if (x.k < 5) Poder.carga(V.sab, 'salto', V.pod);
    const antes = total(V.r); if (V.rep !== undefined) { V.cola = V.cola.filter(q => q !== V.cual); if (x.p > pts(V.r[V.j])) V.r[V.j] = x; else x.igual = true; } else V.r.push(x);
    // parejas de Noether, el cometa de Clairaut y el viaje de Hawking
    const iguala = i => { const p = V.r[i], q = V.r[i + 1]; if (!p || !q) return; p.p = q.p = max(pts(p), pts(q)); simetria = `Por simetría, este salto y el anterior valen lo mismo: ${q.p}.`; }; let simetria = '';
    if (V.par !== undefined && V.r[V.par + 1] && V.rep === undefined) { iguala(V.par); V.par = undefined; } if (y.par) { if (V.j === 6) iguala(5); else V.par = V.j; }
    if (y.cometa && x.k === 5) V.cola.push({ j: V.j }); if (y.pasado) { let w = 0; V.r.forEach((q, i) => { if (pts(q) < pts(V.r[w])) w = i; }); V.cola.unshift({ j: w, ya: true }); }
    if (V.modo === 'dia') { if (V.r.length === 7 && !V.cola.length && !V.antes) apunta(); guarda(0); } $('saTexto').blur(); lleva(); const p = x.p, k = x.k, sube = total(V.r) - antes;
    const z = $('saCartel'); z.querySelector('.d').innerHTML = `${astro(k)}<div><p class="rot">${ASTRO[k]}${p ? ` <b>+${p}</b>` : ''}</p><h2>${a ? esc(x.n || lindo(SALTO[x.id], a.n)) : x.n || { tiempo: 'Se acabó el tiempo', podrida: 'Estaba podrida' }[por] || 'Has pasado'}</h2></div>`; $('saTarjeta').hidden = true; z.hidden = false; Pincel.pinta(z, 'noche:viva'); if (!calma.matches) z.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    const poder = y.usado && SABIOS[y.usado].corto; V.dicho = [y.dicho?.(x), x.igual ? 'Te quedas con el de antes, que subía más.' : '', simetria || (!y.dicho && a && p !== de0 ? poder ? `Con el poder de ${poder}, ${de0} pasan a ser ${p}.` : `Sigue el poder ${deQuien(V.sab)}: ${de0} pasan a ser ${p}.` : ''), !a && p && !x.n ? `El poder de ${poder} te sujeta en ${p}.` : ''].filter(Boolean).join(' ');
    Subida.E.modo = !sube ? 'chasco' : p > 60 ? 'celebra' : p > 30 ? 'numero' : ''; if (p) Subida.E.croa = -9; encuadra(); $('saVoz').textContent = p ? `${a ? lindo(SALTO[x.id], a.n) : x.n || ''}: ${ASTRO[k]}, ${p} puntos.` : 'Cero puntos.'; if (!sube) Sonido.toca('nada'); vuelo = !sube || calma.matches ? null : Sonido.toca('salta'); Subida.salta(total(V.r)).then(() => { if (sube) { vuelo?.para(.25); vuelo = null; Sonido.toca('cae' + min(4, k)); } if (X === V && fase === 'juego') cuentalo(a, x); });
  }
  function cuentalo(a, x) {
    const V = X, c = SALTO[x.id], z = $('saPie'), k = x.k, deshacer = V.antes, raras = baraja(c.r.filter(q => q.k === 4 && q.e && q !== a)).slice(0, 2), facil = !a && !x.p ? c.r.find(q => q.k === 0) : null, fila = q => `<li><b>${esc(lindo(c, q.n))}:</b> ${punto(q.e)}</li>`, q = luego();
    z.querySelector('.d').innerHTML = `<div class="saCuenta">${V.dicho ? `<p class="porque don">${esc(V.dicho)}</p>` : ''}${a && a.e ? `<p class="porque">${punto(a.e.trim().replace(/^./, m => m.toUpperCase()))}</p>` : ''}${facil ? `<p class="porque">Con ${esc(lindo(c, facil.n))} ya subías 10.</p>` : ''}${deshacer ? '<p class="porque">El ciclo es reversible: puedes deshacerlo y contestar otra vez.</p>' : V.cola.some(q => q.j === V.j) ? '' : `<h3>${a && a.k === 4 ? 'Otras kilonovas que valían' : !a ? 'Y estas eran kilonovas' : 'Te habría subido más'}</h3><ul>${raras.map(fila).join('')}</ul>`}</div><div class="acciones">${deshacer ? '<button type="button" class="losa" data-p="losa:noche" data-d>Deshacer el salto</button>' : ''}<button type="button" class="losa" data-p="losa:elegida">${deshacer ? 'Me vale' : q ? q.ya ? 'Volver al peor' : 'Vuelve el cometa' : V.r.length < 7 ? 'Siguiente' : 'Ver mi salto'}</button></div>`;
    z.hidden = false; z.scrollTop = 0; Pincel.pinta(z, 'noche:viva'); Pincel.todo(z); const b = z.querySelector('.losa:not([data-d])'), d = z.querySelector('[data-d]'); b.onclick = () => { if (V.antes) { V.antes = null; if (V.modo === 'dia' && V.r.length === 7 && !V.cola.length) { apunta(); graba(); } } sigue(); }; if (d) d.onclick = () => { const o = V.antes; V.antes = null; V.r = o.r; V.pod = o.pod; V.cola = o.cola; V.par = o.par; Subida.ve(total(V.r)); pregunta(TOPE, V.rep, V.cual); V.y.usado = 'carnot'; fuerza(); }; if (!calma.matches) z.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); b.focus({ preventScroll: true }); encuadra(); if (x.p) Subida.E.croa = 1e9;
  }
  function apunta() { const s = S_(), n = X.n, t = total(X.r); s.racha = s.ult === n ? s.racha : s.ult === n - 1 ? (s.racha || 0) + 1 : 1; if (s.ult !== n) s.veces = (s.veces || 0) + 1; s.ult = n; s.mejor = max(s.mejor || 0, t); E_(X.niv).fin = { n, r: X.r.map(x => ({ ...x })), sab: X.sab }; }
  const acaba = () => { if (X.modo === 'dia' && E_(X.niv).fin?.n !== X.n) { apunta(); graba(); } fin({ n: X.n, r: X.r, dia: X.modo === 'dia', sab: X.sab, niv: X.niv, ev: X.ev }); };
  const para = () => { if (X && fase === 'juego' && X.modo === 'dia') graba(); clearInterval(tic); clearInterval(cuenta); vuelo?.para(.3); vuelo = null; Efecto.corta?.(); };

  // ---- hasta dónde has llegado
  function fin(d) {
    if (X) Sonido.toca(total(d.r) ? 'cumbre' : 'nada'); para(); X = null; juega(SABIOS[d.sab] ? d.sab : null); const t = total(d.r), h = Subida.tras(t), q = Subida.sigue(t), s = S_(), v = nivel(d.niv)[0], donde = h ? h.a : 'la torre de la catedral'; if (Subida.p !== t) Subida.ve(t); pasa('fin'); Subida.E.modo = t >= 187 ? 'celebra' : ''; setTimeout(() => { if (fase === 'fin') Subida.E.modo = ''; }, 3200);
    if (!d.dia || E_(v).cob !== d.n) { const otro = d.dia && NIVELES.some(x => E_(x[0]).cob === d.n); if (d.dia) E_(v).cob = d.n; Cielo.gana.salto({ ...d, dia: d.dia && !otro, t }); }   // el salto del día se puede volver a mirar, pero se cobra una vez. Y lo de saltar cada día, solo con el primero de los tres
    $('saPuntos').innerHTML = `<b>${t}</b> ${t === 1 ? 'punto' : 'puntos'}`; $('saDonde').textContent = h ? `Has llegado hasta ${donde}` : 'La rana no se ha movido de la torre'; $('saFrase').textContent = h ? h.t : 'Hay días así. Otro vuelo y se arregla.'; $('saAlto').textContent = q ? `Estás a ${Subida.altura(t)} de casa. A ${num_(q.p - t, 'punto', 'puntos')} más tenías ${q.a.replace(/^donde .*/, 'el punto azul')}.` : `Estás a ${Subida.altura(t)} de casa. Más arriba no hay nada que ver.`;
    $('saLista').innerHTML = d.r.map(x => { const c = SALTO[x.id], a = x.i === null ? null : c.r[x.i]; return `<li>${astro(x.k)}<div><span>${esc(c.t)}</span><b>${x.n ? esc(x.n) : a ? esc(lindo(c, a.n)) : 'Sin respuesta'}</b>${x.s ? `<small>${esc(PODERES[x.s].n)}</small>` : ''}</div><em>${x.p ?? PTS[x.k]}</em></li>`; }).join('');
    const tx = `El gran salto${d.dia ? ` ${d.n}` : d.ev ? `, con ${Eventos.de(d.ev).n}` : ', en vuelo libre'}${v === 'mezcla' || d.ev ? '' : `, ${nivel(v)[1].toLowerCase()}`} · Eppur si croa\n${d.r.map(x => BOLA[x.k]).join('')} ${t} puntos${d.sab ? ` con ${conQuien(d.sab)}` : ''}\nHe llegado hasta ${donde}. ¿Y tú?\n${ENLACE}`; $('saComparte').onclick = () => copia(tx, $('saComparte'), $('saCopia')); $('saCopia').hidden = true;
    $('saSigue').hidden = !d.dia; $('saSigue').innerHTML = `${s.racha > 1 ? `Llevas ${s.racha} días seguidos. ` : ''}${quedan(d.n) ? quedan(d.n) + ' Los' : 'Los'} próximos, en <b class="saFalta"></b>.`; if (typeof Instala !== 'undefined') Instala.invita($('saSigue')); reloja(); $('saOtro').onclick = () => conDatos(() => d.ev ? colabora(d.ev) : empieza('libre', 0, null, v)); Pincel.todo($('saFin')); encuadra(); $('saDonde').focus({ preventScroll: true });
  }

  $('saReloj').innerHTML = `<span>${'<i></i>'.repeat(TOPE)}</span><b></b>`; $('saEscala').innerHTML = [['La más común del cielo. Lo que dice todo el mundo.', 0], ['Se ve a simple vista, si te fijas.', 1], ['Para dar con uno hay que saber escuchar.', 2], ['Se conocen unos treinta.', 3], ['Dos estrellas de neutrones que chocan. De ahí sale buena parte del oro.', 4]].reverse().map(([t, k]) => `<li>${astro(k)}<div><b>${ASTRO[k]}</b><span>${t}</span></div><em>${PTS[k]}</em></li>`).join('');
  NIVELES.forEach(([v, n]) => { const b = crea('button', 'losa', n); b.type = 'button'; b.dataset.v = v; b.onclick = () => { if (niv_() === v) return; S_().niv = v; graba(); Sonido.toca('tecla'); cara(); }; $('saNivel').append(b); });
  $('saPoder').onpointerdown = e => e.preventDefault(); $('saPaso').onclick = () => acepta(null, 'paso');
  { let r = 0; $('saTexto').oninput = e => { tecla(e); cancelAnimationFrame(r); r = requestAnimationFrame(escribe); }; $('saForma').onsubmit = e => { e.preventDefault(); cancelAnimationFrame(r); escribe(); lanza(); }; }   // las propuestas de la última letra, antes de contestar: si llegan después, borran el aviso
  $('saLibre').onclick = () => conDatos(() => empieza('libre')); $('saReposo').onclick = () => { const s = S_(); s.calma = !s.calma; graba(); $('saReposo').setAttribute('aria-checked', s.calma); };
  $('saAtras').onclick = () => fase === 'entrada' ? ve('#') : entrada(); $('saCielo').onclick = e => { if (Subida.toca(e)) Sonido.toca('croa', { dura: .95 }); if (Subida.salta_) Subida.corta(); }; Subida.E.alSubir = p => { $('saAlt').textContent = p > 0 ? Subida.altura(p) : ''; };
  window.visualViewport?.addEventListener('resize', encuadra); addEventListener('resize', () => encuadra());
  return { entra() { Busca; datos().catch(() => {}); obs ??= new ResizeObserver(() => encuadra()); for (const i of ['saPresenta', 'saTarjeta', 'saCartel', 'saPie']) obs.observe($(i)); Subida.pon($('saCielo'), $('saRotulos')).then(encuadra); entrada(); if (trae) { const e = trae; trae = null; conDatos(() => pag === 'salto' && colabora(e)); } }, sale() { para(); obs?.disconnect(); Subida.para(); X = null; fase = ''; }, evento(e) { trae = e; }, datos, delDia, lindo, hoy, NIVELES, nivel, del, get X() { return X; }, _: { mano: () => mano(X), registro, late, total } };
})();
