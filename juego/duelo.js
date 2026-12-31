// El duelo: un tema, un minuto y todas las respuestas que salgan. Cuanto más rara es cada una, más fuerte pega.
// El reto viaja entero en su enlace, con lo que ha dicho quien reta. La parte de quien lo acepta vuelve sola por el buzón (buzon.js) y, si no puede, en otro enlace. Lo que llega se revisa antes de usarlo.
// d = { i: quién es este duelo, L: [temas], A: { n: nombre, s: personaje, r: [[respuestas por su número en la lista], una por asalto] }, B: lo mismo o null }. A es quien reta.
const Duelo = (() => {
  const TIEMPO = 60, VALE = ['Lo dice todo el mundo.', 'Conocida, pero hay que acordarse.', 'Rara. Alguien ha estudiado.', 'Muy rara. Hay que rebuscar.', 'Casi única. No te la discute nadie.'], ESTRELLA = ['Enana roja', 'Gigante roja', 'Púlsar', 'Magnetar', 'Kilonova'], CORTAS = ['si', 'griegas'], CUANTOS = { todos: 88, esp: 48, mezcla: 136 };
  const COMO = [['amigo', 'Por enlace', 'Juegas tu parte y le mandas el reto. No hace falta coincidir.'], ['aqui', 'En este móvil', 'Primero uno y luego el otro. Quien espera, que no mire.'], ['solo', 'Contra la ciencia', 'Te sale al paso un científico. Cuanto más ganes, más habrá estudiado el siguiente.']];
  const D_ = () => { const s = G.duelo ??= {}; s.aj ??= {}; s.aj.como ??= 'amigo'; s.aj.n ??= 1; s.aj.L ??= []; s.aj.niv = Salto.nivel(s.aj.niv)[0]; s.aj.otro ??= { sab: '', nom: '' }; s.m ??= []; s.h ??= []; s.u ??= []; s.l ??= []; s.o ??= []; return s; };   // m: mis retos; l: respuestas que han llegado y no he visto; h: duelos vistos; o: respuestas mías por entregar
  let fase = '', X = null, reto = null, tic = 0, url = '', turno_ = 0;
  const otro = l => l === 'A' ? 'B' : 'A', vale = (c, i) => c.r[i].k + 1, suma = (c, r) => r.reduce((s, i) => s + vale(c, i), 0), puntos = (d, l) => d[l].r.reduce((s, r, k) => s + suma(SALTO[d.L[k]], r), 0), nombre = (j, yo) => j.n || (yo ? 'Tú' : SABIOS[j.s].corto), y_ = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1] : L[0], pts_ = n => num_(n, 'punto', 'puntos');
  const conDatos = async f => { try { await Salto.datos(); } catch { $('duAviso').hidden = false; $('duAviso').textContent = 'No se han podido cargar los temas. Comprueba la conexión y vuelve a pulsar.'; return; } return f(); };

  // ---- el enlace
  const mete = d => Paquete.mete({ v: 1, i: d.i, l: d.L, a: [d.A.n, d.A.s, d.A.r], ...(d.B ? { b: [d.B.n, d.B.s, d.B.r] } : {}) });
  function revisa(x) {
    if (x?.v !== 1 || !/^[a-z0-9]{4,10}$/.test(x.i) || !Array.isArray(x.l) || ![1, 3].includes(x.l.length) || new Set(x.l).size !== x.l.length || !x.l.every(k => typeof k === 'string' && Object.hasOwn(SALTO, k))) return null;
    const uno = q => { if (!Array.isArray(q) || !Array.isArray(q[2]) || q[2].length !== x.l.length) return null; const r = q[2].map((L, k) => Array.isArray(L) ? [...new Set(L.filter(i => Number.isInteger(i) && i >= 0 && i < SALTO[x.l[k]].r.length))].slice(0, 99) : []); return { n: typeof q[0] === 'string' ? q[0].trim().slice(0, 20) : '', s: Object.hasOwn(SABIOS, q[1]) ? q[1] : 'einstein', r }; };
    const A = uno(x.a), B = x.b === undefined ? null : uno(x.b); return A && (B || x.b === undefined) ? { i: x.i, L: x.l, A, B } : null;
  }
  const lee = async s => { const x = await Paquete.saca(String(s).trim().replace(/^.*#duelo=/s, ''), 9000); if (!x) return null; await Salto.datos(); return revisa(x); };
  const enlace = async d => ENLACE.replace(/\/$/, '') + '/#duelo=' + await mete(d);
  // ha llegado algo: un reto nuevo, el resultado de uno mío o un duelo de otros
  async function llega(s) {
    let d = null, t = 'Ese enlace no lleva ningún duelo, o se ha cortado al copiarlo.'; try { d = await lee(s); } catch { t = 'No se han podido cargar los temas. Comprueba la conexión y vuelve a abrir el enlace.'; } if (pag !== 'duelo') return; if (!d) { entrada(); return avisa(t); } const S = D_(), mio = S.m.find(m => m.i === d.i), hecho = S.h.find(h => h.i === d.i && (!d.B || mismo(h.B, d.B) || h.de !== 'A'));
    if (hecho) { reto = null; return combate(hecho, hecho.de, { como: 'amigo', visto: true }); }
    const yo = mio || S.h.find(h => h.i === d.i && h.de === 'A'); if (d.B) { reto = null; if (!yo) return combate(d, null, { como: 'ajeno' }); d.A = yo.A; return combate(d, 'A', { como: 'amigo' }); }
    if (mio) { entrada(); return avisa('Este reto es tuyo: mándaselo a alguien, que contra ti no vale.'); }
    if (S.en?.d.i === d.i) return sigue(); reto = d; S.r = s; graba(); entrada();
  }
  // ---- el buzón: recoge lo que han contestado a mis retos y entrega lo que haya quedado por entregar
  const mismo = (p, q) => JSON.stringify([p.n, p.s, p.r]) === JSON.stringify([q.n, q.s, q.r]), DIAS = 864e5; let ultima = 0, mirando = false;
  async function recoge(ya) {
    if (!Buzon.hay() || mirando || !navigator.onLine || !ya && Date.now() - ultima < 25000) return; const S = D_(), M = S.m.filter(m => Date.now() - m.t < (m.v ? 7 : 30) * DIAS); if (!M.length && !S.o.length) return; ultima = Date.now(); mirando = true;
    try {
      for (const d of [...S.o]) if (await Buzon.deja(d, d.x)) { S.o = S.o.filter(o => o.x !== d.x); graba(); }
      for (const m of M) for (const { x, b } of await Buzon.mira(m)) {
        await Salto.datos(); const d = revisa({ v: 1, i: m.i, l: m.L, a: [m.A.n, m.A.s, m.A.r], b }); if (d && ![...S.l, ...S.h].some(q => q.i === d.i && mismo(q.B, d.B))) { m.v = (m.v || 0) + 1; S.l = [{ ...d, A: m.A }, ...S.l].slice(0, 12); graba(); Sonido.toca('campana', { vol: .7 }); cartel(); if (pag === 'duelo' && fase === 'entrada') entrada(); else if (pag === 'duelo' && fase === 'fin' && $('duCorreo').dataset.i === d.i) correo(`${nombre(d.B)} ya ha contestado.`, d.i, [['Ver el combate', () => ver(S.l[0])]]); }
        graba(); Buzon.borra(m, x);
      }
    } catch { /* sin conexión o sin sitio: ya se mirará */ } mirando = false;
  }
  const ver = d => { reto = null; combate(d, 'A', { como: 'amigo' }); };
  // se mira al abrir el juego, al volver a él y, mientras haya un reto reciente en el aire, cada medio minuto
  const cartel = () => { const n = D_().l.length, e = document.querySelector('#letrero a[href="#duelo"] span'); e._t ??= e.textContent; e.textContent = n ? n > 1 ? `Te han contestado ${n}` : `Te ha contestado ${nombre(D_().l[0].B).slice(0, 12)}` : e._t; e.parentElement.classList.toggle('llama', !!n); };
  const correo = (t, i = '', L = []) => { const e = $('duCorreo'); e.hidden = !t; e.dataset.i = i; e.textContent = t; for (const [n, f] of L) { const b = crea('button', 'losa', n); b.type = 'button'; b.onclick = f; Pincel.pinta(b, 'losa:elegida'); e.append(b); } };
  addEventListener('visibilitychange', () => document.hidden || recoge()); addEventListener('online', () => recoge()); setInterval(() => document.hidden || !D_().m.some(m => !m.v && Date.now() - m.t < DIAS / 12) || recoge(), 30000);
  const alEmpezar = () => { cartel(); setTimeout(recoge, 1500); };
  const olvida = () => { reto = null; delete D_().r; graba(); };
  const avisa = t => { $('duAviso').textContent = t; $('duAviso').hidden = !t; };

  // ---- las fases. En cada una, el puente se ve en un sitio distinto
  const pasa = f => { fase = f; for (const [k, i] of [['entrada', 'duEntrada'], ['juego', 'duJuego'], ['combate', 'duCombate'], ['fin', 'duFin']]) $(i).hidden = k !== f; $('duelo').dataset.fase = f; $('duTitulo').hidden = f === 'juego'; $('duLleva').hidden = f !== 'juego'; clearInterval(tic); scrollTo(0, 0); encuadra(true); if (!calma.matches && f !== 'combate') $({ entrada: 'duEntrada', juego: 'duJuego', fin: 'duFin' }[f]).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); };
  function encuadra() { const h = innerHeight, cab = document.querySelector('#duelo .alto').offsetHeight, hueco = q => { const r = $(q).getBoundingClientRect(); return cab + r.height; }; if (!fase) return; Puente.marco({ entrada: () => hueco('duHueco') - 4 * Puente.z, juego: () => h * .9, combate: () => h * (h < 480 ? .66 : .62), fin: () => hueco('duHueco2') - 70 * Puente.z }[fase]()); }

  // ---- la entrada: contra quién, cuántos asaltos y de qué
  let pide = null; const temas_ = L => { pide = L; };                            // los de una colaboración: uno al azar, ya elegido
  function entrada() {
    if (pide) { const L = baraja(pide); pide = null; const a = D_().aj; a.L = L.slice(0, a.n); graba(); }
    X = null; juega(); pasa('entrada'); const S = D_(), a = S.aj, r = reto, en = S.en && !r; $('duReto').hidden = !r; $('duAjustes').hidden = !!r; $('duSigue').hidden = !en; $('duReglas').hidden = false; avisa('');
    if (r) { $('duQuien').textContent = `${nombre(r.A)} te reta`; $('duPide').textContent = `${r.L.length > 1 ? 'Tres asaltos de un minuto' : 'Un asalto de un minuto'}. ${r.A.n ? 'Ya ha jugado su parte' : 'Su parte ya está jugada'}: los temas salen al empezar y su puntuación, en el combate.`; }
    if (en) $('duSigue').textContent = `Seguir el duelo a medias`;
    if (!a.otro.sab || !Cielo.tiene(a.otro.sab)) a.otro.sab = G.sab === 'curie' ? 'galileo' : 'curie'; Puente.quienes(G.sab, r ? r.A.s : a.como === 'aqui' ? a.otro.sab : null); ajustes(); llegan(); viejos(); $('duCerrada').hidden = !Buzon.hay(); recoge();
  }
  // quién ha contestado a mis retos, lo primero de todo
  function llegan() { const S = D_(), C = $('duLlegan'); C.hidden = !S.l.length || !!reto; if (C.hidden) return; C.innerHTML = `<h2>${S.l.length > 1 ? 'Te han contestado' : `${esc(nombre(S.l[0].B))} ha contestado`}</h2><ul></ul>`; for (const d of S.l) { const li = crea('li', '', `${Arte.ficha(d.B.s)}<div><b>${esc(nombre(d.B))}</b><span>${d.L.length > 1 ? 'Tres asaltos' : 'Un asalto'}. El resultado, en el puente</span></div>`), b = crea('button', 'losa', 'Ver el combate'); b.dataset.p = 'losa:elegida'; b.onclick = () => conDatos(() => ver(d)); li.append(b); C.lastElementChild.append(li); } Pincel.todo(C); if (C._p) Pincel.pinta(C); }
  const cabe = (a, k) => SALTO[k]?.g === 'ev' || Salto.nivel(a.niv)[3].some(q => q[0] === SALTO[k]?.g), temas = a => a.L.filter(k => typeof SALTO === 'undefined' || cabe(a, k)).slice(0, a.n), corto = k => typeof SALTO === 'undefined' ? '' : SALTO[k].t;
  function ajustes() {
    const S = D_(), a = S.aj; for (const [i, v] of [['duComo', a.como], ['duAsaltos', String(a.n)], ['duNivel', Salto.nivel(a.niv)[0]]]) [...$(i).children].forEach(b => { const on = b.dataset.v === v; b.setAttribute('aria-pressed', on); Pincel.pinta(b, on ? 'losa:elegida' : 'losa:noche'); }); $('duRegla').textContent = COMO.find(c => c[0] === a.como)[2]; $('duOtro').hidden = a.como !== 'aqui'; $('duNivelD').textContent = a.niv === 'mezcla' ? 'De los dos. Con tres asaltos, dos para todos y uno para especialistas.' : Salto.nivel(a.niv)[2];
    for (const i of ['duYo', 'duYoReto']) $(i).value = G.nombre || ''; if (a.como === 'aqui') { $('duOtroCara').innerHTML = Arte.ficha(a.otro.sab); $('duOtroNom').value = a.otro.nom; $('duOtroNom').placeholder = SABIOS[a.otro.sab].corto; $('duOtroCara').setAttribute('aria-label', `Cambiar su personaje: ${SABIOS[a.otro.sab].n}`); }
    const L = temas(a); $('duTema').classList.toggle('varios', L.length > 1); $('duTema').innerHTML = `<span><b>${L.length ? esc(L.map(corto).filter(Boolean).join(' · ') || 'Los que elegiste') : 'Lo elige el toro'}</b><small>${L.length && L.length < a.n ? `${a.n - L.length === 1 ? 'El que falta lo pone' : 'Los otros dos los pone'} el toro` : L.length ? 'Cambiar' : `O elígelo tú, de ${CUANTOS[a.niv]}`}</small></span>${Icono('cambia', 2)}`; Pincel.todo($('duEntrada'));
  }
  function viejos() {
    const S = D_(), C = $('duViejos'), L = []; C.textContent = ''; for (const m of S.m) if (!m.v) L.push([m, null]); for (const h of S.h) L.push([h, h.de]); C.hidden = $('hViejos').hidden = $('duCuenta').hidden = !L.length && !S.g && !S.p; $('duCuenta').textContent = S.g || S.p || S.e ? `Llevas ${num_(S.g || 0, 'duelo ganado', 'duelos ganados')} y ${num_(S.p || 0, 'perdido', 'perdidos')}${S.e ? `, con ${num_(S.e, 'empate', 'empates')}` : ''}.` : ''; if (!L.length) return;
    if (typeof SALTO === 'undefined') { Salto.datos().then(() => fase === 'entrada' && ajustes_()).catch(() => {}); return; }
    for (const [d, de] of L) { const li = crea('li', '', de ? `${Arte.ficha(d[otro(de)].s)}<div><b>${esc(nombre(d[otro(de)]))}</b><span>${puntos(d, de)} a ${puntos(d, otro(de))}. ${['Perdiste', 'Empate', 'Ganaste'][sign(puntos(d, de) - puntos(d, otro(de))) + 1]}</span></div>` : `${Arte.ficha(d.A.s)}<div><b>Sin respuesta aún</b><span>${pts_(puntos(d, 'A'))} en ${d.L.length > 1 ? 'tres asaltos' : esc(SALTO[d.L[0]].t.toLowerCase())}</span></div>`), b = crea('button', 'losa', de ? 'Ver' : '<span class="tx">Copiar</span>'); b.dataset.p = 'losa:noche'; b.setAttribute('aria-label', de ? `Ver el duelo con ${nombre(d[otro(de)])}` : 'Copiar otra vez el reto'); b.onclick = de ? () => combate(d, de, { como: 'amigo', visto: true }) : async () => copia(carta(d, 'reto') + await enlace(d), b, $('duCopia0')); li.append(b); C.append(li); } Pincel.todo(C);
  }
  const ajustes_ = () => { ajustes(); viejos(); };
  // elegir los temas a mano: uno por asalto, y los que falten los pone el toro
  function escoge() { conDatos(() => { const d = $('duTemas'); d.showModal(); d.firstElementChild.scrollTop = 0; lista(); Pincel.todo(d); }); }
  function lista() { const a = D_().aj; a.L = temas(a); $('duTemasQ').textContent = a.n > 1 ? `Hasta tres. ${a.L.length ? `Llevas ${a.L.length}.` : 'Los que falten los pone el toro.'}` : 'Con uno basta.'; for (const [i, g, t] of [['duGen', 'g', 'hGen'], ['duCar', 't', 'hCar'], ['duEv', 'ev', 'hEv']]) { const C = $(i), sale = g === 'ev' ? Object.keys(APARTE).length : Salto.nivel(a.niv)[3].some(q => q[0] === g); C.textContent = ''; C.hidden = $(t).hidden = !sale; if (!sale) continue; for (const c of Object.values(SALTO).filter(c => c.g === g).sort((p, q) => p.t.localeCompare(q.t, 'es'))) { const on = a.L.includes(c.id), b = crea('button', '', `<span>${esc(c.t)}</span><em>${c.r.length}</em>`); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${c.t}, ${c.r.length} respuestas`); b.onclick = () => { a.L = on ? a.L.filter(k => k !== c.id) : a.n === 1 ? [c.id] : [...a.L, c.id].slice(-a.n); graba(); Sonido.toca('tecla'); if (a.n === 1 && !on) { $('duTemas').close(); return; } const y = $('duTemas').firstElementChild.scrollTop; lista(); $('duTemas').firstElementChild.scrollTop = y; }; C.append(b); } } }
  // los del toro: ninguno de los últimos, y con tres de la mezcla, uno para especialistas y los demás para todos
  function sortea(a) { const S = D_(), L = temas(a), T = baraja(Salto.del(a.niv).filter(k => !CORTAS.includes(k) && !S.u.includes(k) && !L.includes(k))); if (a.n > 1 && a.niv === 'mezcla') T.sort((p, q) => (SALTO[p].g === 't') - (SALTO[q].g === 't')), L.some(k => SALTO[k].g === 't') || T.unshift(T.find(k => SALTO[k].g === 't')); while (L.length < a.n) { const k = T.shift(); if (!L.includes(k)) L.push(k); } S.u = [...L, ...S.u.filter(k => !L.includes(k))].slice(0, 24); return a.L.length ? L : baraja(L); }

  // ---- en marcha. X = { d, de: quién juega ahora, como, k: asalto, L: lo dicho, t0: cuándo empezó }
  function empieza(d, de, como) { olvida(); X = { d, de, como, k: d[de].r.length, L: [], t0: 0 }; guarda(); juega(d[de].s); pasa('juego'); previa(); }
  const guarda = () => { const S = D_(); if (X) S.en = { d: X.d, de: X.de, como: X.como, L: X.L, t0: X.t0 }; else delete S.en; graba(); };
  function nuevo() { const S = D_(), a = S.aj, yo = { n: (G.nombre || '').trim(), s: G.sab, r: [] }, d = { i: rango(6, () => 'abcdefghijkmnpqrstuvwxyz23456789'[floor(Math.random() * 32)]).join(''), L: sortea(a), A: yo, B: null }; if (a.como === 'aqui') d.B = { n: a.otro.nom.trim(), s: a.otro.sab, r: [] }; empieza(d, 'A', a.como); }
  function sigue() { const e = D_().en, vive = e && e.d.L.every(k => Object.hasOwn(SALTO, k)); if (!vive) { delete D_().en; graba(); return entrada(); } X = { ...e, k: e.d[e.de].r.length }; reto = null; juega(X.d[X.de].s); pasa('juego'); if (!X.t0) return previa(); if (Date.now() - X.t0 > TIEMPO * 1000 - 1500) return cierra(true); corre(); }
  const lleva = () => { const s = suma(SALTO[X.d.L[X.k]], X.L); $('duNum').textContent = s; $('duCual').textContent = X.d.L.length > 1 ? `Asalto ${X.k + 1} de 3` : s === 1 ? 'punto' : 'puntos'; };
  // antes de cada asalto: el tema no sale hasta que se pulsa, y entonces ya corre el reloj
  function previa(t = '') {
    const j = X.d[X.de], n = X.d.L.length, aqui = X.como === 'aqui'; Puente.quienes(j.s, null); $('duPrevia').hidden = false; $('duAsalto').hidden = true; $('duDichas').textContent = ''; $('duNum').textContent = '0'; $('duCual').textContent = n > 1 ? `Asalto ${X.k + 1} de 3` : 'puntos'; $('duAntes').textContent = t; $('duAntes').hidden = !t; $('duPrT').textContent = aqui && !X.k ? `Le toca a ${nombre(j)}` : n > 1 ? ['Primer asalto', 'Segundo asalto', 'Último asalto'][X.k] : 'En guardia'; $('duPrD').textContent = `Al pulsar sale el tema y empieza a correr el minuto.${X.k ? '' : ' Escribe todo lo que se te ocurra: las faltas se corrigen solas y equivocarse no resta.'}`; Pincel.todo($('duJuego')); $('duYa').focus({ preventScroll: true });
  }
  function corre() {
    const c = X.c = SALTO[X.d.L[X.k]]; X.hecha = false; X.dudas = null; X.qe = -1; $('duPrevia').hidden = true; $('duAsalto').hidden = false; $('duTemaT').textContent = c.t; $('duTemaD').textContent = c.d; $('duTexto').value = ''; $('duDichas').textContent = ''; X.L.forEach(i => ficha(i)); lleva(); dice(''); Pincel.todo($('duJuego')); $('duTexto').focus({ preventScroll: true }); scrollTo(0, 0); clearInterval(tic); late(); tic = setInterval(late, 100); $('duVoz').textContent = `${c.t}. Un minuto.`;
  }
  function ya_() { X.t0 = Date.now(); X.L = []; guarda(); Sonido.toca('campana'); corre(); }
  function late() {
    if (!X || X.hecha || fase !== 'juego') return; const q = max(0, TIEMPO - (Date.now() - X.t0) / 1000), e = ceil(q); $('duBarra').style.transform = `scaleX(${(q / TIEMPO).toFixed(4)})`; if (e === X.qe) return; X.qe = e; $('duSeg').textContent = e; $('duReloj').classList.toggle('poco', e <= 10); if (e && e <= 10) Sonido.toca('tic', { vol: 1 - .07 * e }); if ([30, 10].includes(e)) $('duVoz').textContent = `Quedan ${e} segundos`; if (!e) { const z = Busca.juzga(X.c, $('duTexto').value); if (z.vale !== undefined && !X.L.includes(z.vale)) apunta(z.vale); cierra(); }
  }
  const dice = (t, cl = '', L = []) => { const z = $('duPista'); z.className = cl; z.innerHTML = t ? `<p>${esc(t)}</p>` : ''; L.forEach(i => { const b = crea('button', 'losa', esc(Salto.lindo(X.c, X.c.r[i].n))); b.onpointerdown = e => e.preventDefault(); b.onclick = () => { $('duTexto').value = ''; apunta(i); $('duTexto').focus({ preventScroll: true }); }; Pincel.pinta(b, 'losa'); z.append(b); }); Pincel.todo(z); };
  const tiembla = () => { if (!calma.matches) $('duForma').animate([0, -5, 5, -3, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 220 }); };
  function responde() {
    const e = $('duTexto'), v = e.value.trim(); if (!v || !X || X.hecha) return; const z = Busca.juzga(X.c, v); e.focus({ preventScroll: true }); if (z.vale !== undefined) { e.value = ''; return apunta(z.vale); }
    if (z.duda) { const L = z.duda.filter(i => !X.L.includes(i)); if (L.length) { e.select(); return dice(L.length > 1 ? '¿Cuál de estas?' : '¿Querías decir esta?', '', L); } e.value = ''; tiembla(); return dice('Esa ya la has dicho.', 'no'); }
    e.select(); tiembla(); Sonido.toca('mal', { vol: .45, dura: .3 }); const no = z.no !== undefined && X.c.no[z.no].e; dice(no ? /[.!?…]$/.test(no) ? no : no + '.' : z.corta ? 'Te has quedado a medias. Escríbela entera.' : 'No está en la lista. Prueba con otra.', 'no');
  }
  function apunta(i) { if (X.L.includes(i)) { tiembla(); return dice('Esa ya la has dicho.', 'no'); } const k = X.c.r[i].k; X.L.push(i); guarda(); ficha(i, true); lleva(); dice(`${Salto.lindo(X.c, X.c.r[i].n)}: ${ESTRELLA[k].toLowerCase()}, +${k + 1}`, 'si k' + k); Sonido.toca('suma' + k); if (!calma.matches) $('duNum').animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); $('duVoz').textContent = `${X.c.r[i].n}, ${pts_(k + 1)}`; }
  function ficha(i, sale) { const x = X.c.r[i], li = crea('li', 'k' + x.k, `${astro(x.k)}<span>${esc(Salto.lindo(X.c, x.n))}</span><b>+${x.k + 1}</b>`); $('duDichas').prepend(li); if (sale && !calma.matches) li.animate([{ transform: 'translateY(-14px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' }); }
  function cierra(solo) {
    if (!X || X.hecha) return; X.hecha = true; clearInterval(tic); const c = SALTO[X.d.L[X.k]], n = suma(c, X.L), d = X.d, j = d[X.de]; $('duTexto').blur(); if (!solo) Sonido.toca('campana'); j.r.push(X.L); X.L = []; X.t0 = 0; X.k++; guarda(); const t = `${solo ? 'El tiempo ha corrido sin ti. ' : ''}${n ? `${pts_(n)} en «${c.t}».` : `Nada en «${c.t}». El toro tampoco sabía ninguna.`}`;
    if (X.k < d.L.length) return previa(t); acaba();
  }
  // ha jugado todos sus asaltos
  function acaba() {
    const { d, de, como } = X, j = d[de], cobra = () => Cielo.gana.duelo({ n: puntos(d, de), mejor: max(...j.r.map((r, k) => suma(SALTO[d.L[k]], r))), cinco: j.r.some((r, k) => r.some(i => SALTO[d.L[k]].r[i].k === 4)), sab: j.s, L: d.L, r: j.r });
    if (como === 'aqui' && de === 'A') { cobra(); X = { ...X, de: 'B', k: 0, L: [], t0: 0 }; guarda(); juega(d.B.s); pasa('juego'); return previa(`${nombre(d.A)} ha terminado. Su puntuación, en el combate.`); }
    if (como !== 'aqui') cobra(); const S = D_(); X = null; guarda(); if (como === 'amigo' && de === 'A') { S.m = [{ ...d, t: Date.now() }, ...S.m.sort((p, q) => (p.v ? 1 : 0) - (q.v ? 1 : 0))].slice(0, 8); graba(); return manda(d); }
    if (como === 'solo') d.B = rival(d); if (como === 'amigo' && Buzon.hay()) entrega(d); combate(d, como === 'aqui' ? null : de, { como });
  }
  // al acabar quien acepta, su parte sale hacia quien le retó. Si no puede salir, se queda apuntada y sale en cuanto se pueda
  let correo_ = {};
  async function entrega(d) { const S = D_(), o = { i: d.i, L: d.L, A: d.A, B: d.B, x: Buzon.letras(16) }, c = correo_ = { i: d.i, va: 'sale' }; S.o = [o, ...S.o].slice(0, 6); graba(); c.va = await Buzon.deja(d, o.x) ? 'llega' : 'no'; if (c.va === 'llega') { S.o = S.o.filter(q => q.x !== o.x); graba(); } if (fase === 'fin' && $('duCorreo').dataset.i === d.i) cuenta_(d); }
  const cuenta_ = d => { const n = d.A.n || 'quien te retó'; correo({ sale: `La cigüeña va a llevarle el resultado a ${n}…`, llega: `La cigüeña ya le ha llevado el resultado a ${n}. Lo verá al abrir el juego.`, no: `El resultado no ha podido salir. Se lo llevará la cigüeña cuando vuelva la conexión, o mándaselo tú.` }[correo_.va], d.i); };
  // un científico que también ha estudiado: apunta a unos puntos que suben con cada duelo ganado y tira más de las raras
  function rival(d) { const v = D_().niv || 0, s = baraja([...ELENCO, ...Eventos.ahora()?.q || []].filter(k => k !== d.A.s))[0], w = [5, 6, 4, 2, 1].map((x, k) => x * (1 + v * .22 * k)); return { n: '', s, r: d.L.map(q => { const c = SALTO[q], a = min(70, 9 + 3.4 * v) * azar(.75, 1.25), P = [0, 1, 2, 3, 4].map(k => baraja(c.r.map((x, i) => i).filter(i => c.r[i].k === k))), L = []; let n = 0; while (n < a && L.length < min(28, c.r.length)) { let u = Math.random() * w.reduce((p, x, k) => p + (P[k].length ? x : 0), 0), k = 0; for (; k < 4; k++) { if (!P[k].length) continue; u -= w[k]; if (u < 0) break; } if (!P[k].length) k = [0, 1, 2, 3, 4].find(k => P[k].length); L.push(P[k].pop()); n += k + 1; } return L; }) }; }

  // ---- los mensajes que se mandan
  const carta = (d, q, de) => { const a = d.L.length > 1 ? 'tres asaltos de un minuto' : 'un minuto'; if (q === 'reto') return `Te reto a un duelo de Física en el Puente Romano: ${a} para escribir todo lo que sepas. Trae padrino.\n`; const m = puntos(d, de), s = puntos(d, otro(de)); return `${m > s ? `Duelo resuelto: ${m} a ${s}. Uno de los dos está en el río y no soy yo.` : m < s ? `Duelo resuelto: ${s} a ${m} para ti. Escribo esto desde el río.` : `Empate a ${m}. Estamos los dos en el río.`}\n`; };
  const comparte = async (t, b, caja) => { if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; } copia(t, b, caja); };
  // el reto, listo para mandar
  async function manda(d) {
    pasa('fin'); const n = ++turno_, m = puntos(d, 'A'); Puente.quienes(d.A.s, null); $('duRes').textContent = `${pts_(m)}`; $('duGana').textContent = 'Ahora, a quién se lo mandas'; $('duFrase').textContent = `Va en un enlace, con tu parte jugada y tapada hasta el final. ${Buzon.hay() ? 'Cuando juegue, una cigüeña te traerá aquí su respuesta. Vale para uno o para todo un grupo.' : 'Cuando juegue, te devolverá otro para que veáis el mismo combate.'}`; correo('', d.i); $('duCaras').hidden = true; $('duRes').hidden = false; botones([['Mandar el reto', async b => comparte(url, b, $('duCopia'))], ['Volver', () => entrada()]]); listas(d, 'A'); url = ''; $('duBotones').firstElementChild.disabled = true; url = carta(d, 'reto') + await enlace(d); if (n === turno_) $('duBotones').firstElementChild.disabled = false; Pincel.todo($('duFin')); $('duGana').focus({ preventScroll: true });
  }

  // ---- el combate. de: qué lado soy yo, que va siempre a la izquierda; null si lo miro desde fuera
  async function combate(d, de, o) {
    pasa('combate'); X = null; const iz = de || 'A', LADO = { A: iz, B: otro(iz) }, sale = q => LADO[q], n = [0, 0], S = { A: 0, B: 0 }, turno = ++turno_; if (!o.visto && de && o.como !== 'aqui') archiva(d, de, o.como); Sonido.prepara(d.A.s, d.B.s); $('duCombate').classList.remove('acaba');
    for (const q of ['A', 'B']) { $('duN' + q).textContent = nombre(d[sale(q)], de && q === 'A'); $('duP' + q).textContent = '0'; $('duL' + q).textContent = ''; } Puente.quienes(d[sale('A')].s, d[sale('B')].s, calma.matches); if (calma.matches) return cae();
    // cada asalto, de menos a más: lo que han dicho los dos choca y lo demás sale de dos en dos, con los mejores golpes al final
    const T = d.L.map((id, k) => { const c = SALTO[id], [p, q] = ['A', 'B'].map(l => [...d[sale(l)].r[k]].sort((i, j) => c.r[i].k - c.r[j].k)), igual = p.filter(i => q.includes(i)), a = p.filter(i => !igual.includes(i)), b = q.filter(i => !igual.includes(i)), m = max(a.length, b.length), L = igual.map(i => ({ A: c.r[i].k, B: c.r[i].k, choca: true, i: { A: i, B: i } })); for (let j = 0; j < m; j++) { const x = a[j - m + a.length], y = b[j - m + b.length], e = { i: { A: x, B: y } }; if (x !== undefined) e.A = c.r[x].k; if (y !== undefined) e.B = c.r[y].k; L.push(e); } return L.sort((x, y) => max(x.A ?? 0, x.B ?? 0) - max(y.A ?? 0, y.B ?? 0)); });
    const pon = q => { const e = $('duP' + q); e.textContent = S[q]; e.animate([{ transform: 'scale(1.45)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); Puente.ventaja(lim((S.A - S.B) / 12, -1, 1)); }, que = o => { const c = SALTO[d.L[o.n]], i = T[o.n][o.j].i[o.de]; return Salto.lindo(c, c.r[i].n); };
    await Puente.combate(T, {
      guardia: () => { rotula('En guardia', ''); Sonido.toca('campana'); },
      asalto: k => { rotula(d.L.length > 1 ? `Asalto ${k + 1}` : '¡Ya!', SALTO[d.L[k]].t); for (const q of ['A', 'B']) $('duL' + q).textContent = ''; },
      lanza: o => { const li = crea('li', 'k' + o.k + (o.choca ? ' par' : ''), `<span>${esc(que(o))}</span><b>+${o.k + 1}</b>`), C = $('duL' + o.de); C.append(li); while (C.children.length > 6) C.firstElementChild.remove(); li.animate([{ transform: `translateX(${o.de === 'A' ? -30 : 30}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' }); if (!o.choca || o.de === 'A') Sonido.toca(o.k === 4 ? 'carga' : 'tiro', { tono: 1.25 - o.k * .13, pan: o.de === 'A' ? -.5 : .5 }); },
      da: o => { S[o.de] += o.k + 1; pon(o.de); Sonido.toca('golpe' + o.k, { pan: o.de === 'A' ? .45 : -.45 }); }, choca: o => { for (const q of ['A', 'B']) { S[q] += o.k + 1; pon(q); } Sonido.toca('choca'); },
    });
    if (turno !== turno_ || fase !== 'combate') return; for (const q of ['A', 'B']) { S[q] = puntos(d, sale(q)); $('duP' + q).textContent = S[q]; } await espera(420); if (turno !== turno_ || fase !== 'combate') return; await cae();
    async function cae() { const a = puntos(d, sale('A')), b = puntos(d, sale('B')); $('duCombate').classList.add('acaba'); const g = a > b ? 'A' : b > a ? 'B' : null; await Puente.remate(g, () => Sonido.toca(g === 'A' || !de && g ? 'victoria' : g ? 'suspende' : 'medias')); if (!calma.matches) await espera(1500); if (turno !== turno_ || fase !== 'combate') return; fin(d, de, o); }
  }
  // el resultado se apunta al empezar el combate: si se cierra a la mitad, ya está
  function archiva(d, de, como) { const S = D_(), g = sign(puntos(d, de) - puntos(d, otro(de))), k = g > 0 ? 'g' : g < 0 ? 'p' : 'e'; S[k] = (S[k] || 0) + 1; if (como === 'solo') S.niv = lim((S.niv || 0) + g, 0, 16); else { S.h = [{ i: d.i, L: d.L, A: d.A, B: d.B, de }, ...S.h.filter(h => h.i !== d.i || !mismo(h.B, d.B))].slice(0, 8); S.l = S.l.filter(q => q.i !== d.i || !mismo(q.B, d.B)); const m = S.m.find(q => q.i === d.i); if (m) m.v ||= 1; } graba(); cartel(); }
  const espera = ms => new Promise(s => setTimeout(s, ms));
  function rotula(t, s) { const e = $('duGrito'); e.innerHTML = `<b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}`; e.getAnimations().forEach(a => a.cancel()); e.animate([{ opacity: 0, transform: 'translateX(-50%) scale(1.5)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: .12 }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: .86 }, { opacity: 0, transform: 'translateX(-50%) scale(.98)' }], { duration: s ? 1500 : 850, easing: 'ease-out', fill: 'both' }); }

  // ---- el resultado
  const FRASE = { gana: ['El toro te da la razón. No puede asentir, pero se le nota.', 'Limpio, rápido y sin manchar el puente.', 'Has dejado el pretil como estaba. Al rival, no.'], pierde: ['El Tormes baja frío. Ahora ya lo sabes.', '«El mozo del ciego un punto ha de saber más que el diablo». Te ha faltado ese punto.', 'El toro no dice nada. Lo está pensando.'], empata: ['Ni para ti ni para nadie. Al río los dos.'] };
  function botones(L) { const C = $('duBotones'); C.textContent = ''; $('duCopia').hidden = true; L.forEach(([t, f], j) => { const b = crea('button', 'losa', `<span class="tx">${t}</span>`); b.onclick = () => f(b); Pincel.pinta(b, j ? 'losa:noche' : 'losa:elegida'); C.append(b); }); }
  async function fin(d, de, o) {
    const turno = ++turno_, iz = de || 'A', a = puntos(d, iz), b = puntos(d, otro(iz)), g = sign(a - b), yo = d[iz], el = d[otro(iz)]; pasa('fin');
    if (!o.visto && de && o.como !== 'aqui') Cielo.gana.dueloFin({ g, amigo: o.como === 'amigo' });
    $('duRes').textContent = `${a} a ${b}`; $('duGana').textContent = !g ? 'Empate' : de ? (g > 0 ? 'Has ganado el duelo' : `Gana ${nombre(el)}`) : `Gana ${nombre(g > 0 ? yo : el)}`; const F_ = FRASE[!g ? 'empata' : !de ? 'gana' : g > 0 ? 'gana' : 'pierde']; $('duFrase').textContent = !de && g ? `${nombre(g > 0 ? el : yo)} ya está en el río, por si alguien quiere preguntarle.` : F_[(a * 7 + b) % F_.length];
    $('duCaras').hidden = false; $('duRes').hidden = true; $('duCaras').innerHTML = [[yo, a, de], [el, b]].map(([j, n, t]) => `<div><b>${esc(nombre(j, t))}</b><em>${n}</em></div>`).join('');
    const otra = como => () => { D_().aj.como = como; D_().aj.n = d.L.length; if (como !== 'aqui') D_().aj.L = []; conDatos(nuevo); }, vuelve = ['Volver', () => entrada()], manda_ = o.como === 'amigo' && de === 'B', solo = manda_ && correo_.i === d.i && correo_.va !== 'no'; url = ''; if (solo || manda_ && correo_.i === d.i) cuenta_(d); else correo('');
    const suyo = ['Mandar el resultado', async q => { comparte(url ||= carta(d, 'fin', 'B') + await enlace(d), q, $('duCopia')); }], deVuelta = ['Pedir la revancha', otra('amigo')];
    botones(manda_ ? solo ? [deVuelta, suyo] : [suyo, deVuelta] : o.como === 'amigo' ? [['Pedir la revancha', otra('amigo')], vuelve] : o.como === 'aqui' ? [['Revancha', otra('aqui')], vuelve] : o.como === 'solo' ? [['Otro duelo', otra('solo')], vuelve] : [['Hacer el tuyo', () => entrada()]]);
    listas(d, iz, true, de); Pincel.todo($('duFin')); $('duGana').focus({ preventScroll: true }); if (manda_) { const u = carta(d, 'fin', 'B') + await enlace(d); if (turno === turno_) url = u; }
  }
  // qué ha dicho cada uno, asalto por asalto, y alguna de las que nadie ha dicho
  function listas(d, iz, dos, yo) {
    $('duLista').innerHTML = d.L.map((id, k) => { const c = SALTO[id], [P, Q] = [iz, otro(iz)].map(l => [...(d[l]?.r[k] || [])].sort((i, j) => c.r[j].k - c.r[i].k)), li = (L, M) => L.length ? `<ul>${L.map(i => `<li class="k${c.r[i].k}${dos && M.includes(i) ? ' par' : ''}"><span>${esc(Salto.lindo(c, c.r[i].n))}</span><b>${c.r[i].k + 1}</b></li>`).join('')}</ul>` : '<p class="nota">Ni una.</p>', r = dado([...d.i].reduce((s, x) => s * 31 + x.charCodeAt(0) | 0, k)), F_ = baraja(c.r.map((x, i) => i).filter(i => c.r[i].k > 2 && c.r[i].e && !P.includes(i) && !Q.includes(i)), r).slice(0, 3);
      return `<section><h3>${esc(c.t)}</h3><div class="${dos ? 'dos' : ''}"><div>${dos ? `<h4>${esc(nombre(d[iz], yo))} <b>${suma(c, P)}</b></h4>` : ''}${li(P, Q)}</div>${dos ? `<div><h4>${esc(nombre(d[otro(iz)]))} <b>${suma(c, Q)}</b></h4>${li(Q, P)}</div>` : ''}</div>${dos && F_.length ? `<div class="nadie"><h4>Se han quedado sin decir</h4>${F_.map(i => `<p><b>${esc(Salto.lindo(c, c.r[i].n))}:</b> ${esc(c.r[i].e.replace(/([^.!?…])$/, '$1.'))}</p>`).join('')}</div>` : ''}</section>`; }).join('');
  }

  // ---- los mandos
  COMO.forEach(([v, n]) => { const b = crea('button', 'losa', n); b.dataset.v = v; b.onclick = () => { D_().aj.como = v; graba(); Puente.quienes(G.sab, v === 'aqui' ? D_().aj.otro.sab : null); ajustes(); }; $('duComo').append(b); }); for (const [v, n] of [[1, 'Un asalto'], [3, 'Tres asaltos']]) { const b = crea('button', 'losa', n); b.dataset.v = v; b.onclick = () => { D_().aj.n = v; graba(); ajustes(); }; $('duAsaltos').append(b); } Salto.NIVELES.forEach(([v, n]) => { const b = crea('button', 'losa', n); b.dataset.v = v; b.onclick = () => { D_().aj.niv = v; graba(); ajustes(); }; $('duNivel').append(b); });
  $('duEscala').innerHTML = VALE.map((t, k) => `<li>${astro(k)}<div><b>${ESTRELLA[k]}</b><span>${t}</span></div><em>+${k + 1}</em></li>`).reverse().join('');
  for (const i of ['duYo', 'duYoReto']) $(i).oninput = e => { G.nombre = e.target.value.slice(0, 20); graba(); }; $('duOtroNom').oninput = e => { D_().aj.otro.nom = e.target.value.slice(0, 12); graba(); }; $('duOtroCara').onclick = () => Ruleta.escoge(D_().aj.otro.sab, 'Personaje para tu rival', s => { D_().aj.otro.sab = s; graba(); Puente.quienes(G.sab, s); ajustes(); });
  $('duTema').onclick = escoge; $('duToro').onclick = () => { D_().aj.L = []; graba(); $('duTemas').close(); }; $('duTemasYa').onclick = () => $('duTemas').close(); $('duTemas').addEventListener('close', () => fase === 'entrada' && ajustes()); $('duTemas').addEventListener('click', e => { if (e.target === $('duTemas')) $('duTemas').close(); });
  $('duEmpieza').onclick = () => conDatos(nuevo); $('duSigue').onclick = () => conDatos(sigue); $('duAcepta').onclick = () => conDatos(() => { const d = reto; d.B = { n: (G.nombre || '').trim(), s: G.sab, r: [] }; empieza(d, 'B', 'amigo'); }); $('duOtroDia').onclick = () => { olvida(); entrada(); };
  $('duYa').onclick = ya_; $('duForma').onsubmit = e => { e.preventDefault(); responde(); }; $('duForma').querySelector('button').onpointerdown = e => e.preventDefault(); $('duAcabar').onclick = () => cierra(); $('duTexto').oninput = e => { if (e.inputType !== 'deleteContentBackward') Sonido.toca('tecla', { vol: .5 }); if ($('duPista').querySelector('button')) dice(''); };
  $('duSalta').onclick = () => { Efecto.corta(); Puente.salta(); }; $('duAtras').onclick = () => fase === 'entrada' && !reto ? ve('#') : (turno_++, Efecto.corta(), fase === 'entrada' && olvida(), entrada());
  addEventListener('resize', () => { if (fase) encuadra(); });
  return { async entra() { Salto.datos().catch(() => {}); entrada(); if (!reto && D_().r) lee(D_().r).then(d => { if (d && fase === 'entrada' && !reto && D_().r) { reto = d; entrada(); } }).catch(() => {}); await Puente.pon($('duPuente')); encuadra(); }, sale() { clearInterval(tic); turno_++; if ($('duTemas').open) $('duTemas').close(); Efecto.corta(); Puente.para(); X = null; fase = ''; }, temas: temas_, llega, alEmpezar, _: { recoge, mete, lee, revisa, rival, puntos, combate, fin, sortea, late, get X() { return X; }, get fase() { return fase; } } };
})();
