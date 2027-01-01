// «El cielo de Salamanca»: las tres monedas que se ganan jugando, los logros y la máquina de cápsulas de donde sale casi todo el elenco.
// Los saldos no se guardan: son lo ganado menos lo gastado. Lo ganado sale de las cartas levantadas (G.cielo.m), de los logros (G.cielo.l) y de lo que ha dado cada partida, apuntado por aparato (t, tp y te). Lo gastado, de quién ha salido con cada moneda (s, pr y ec). Así, al juntar dos partidas, nada se cuenta dos veces.
const Cielo = (() => {
  const TOTAL_ = Object.values(MAZOS).reduce((s, m) => s + m.length, 0), por = (n, a = 'perseida', b = 'perseidas') => num_(n, a, b);
  // cada moneda pide un deseo distinto. lista: quién ha salido con ella; cuenta: lo que han dado las partidas; T: lo que dura su escena en la máquina
  const MONEDAS = {
    perseida: { n: 'Perseidas', uno: 'perseida', precio: 50, lista: 's', cuenta: 't', icono: Perseida, T: 1.05 },
    prisma: { n: 'Prismas', uno: 'prisma', precio: 1, lista: 'pr', cuenta: 'tp', icono: Prisma, T: 2.3 },
    eclipse: { n: 'Eclipses', uno: 'eclipse', precio: 1, lista: 'ec', cuenta: 'te', icono: Eclipse, T: 3.4 },
  }, PRECIO = MONEDAS.perseida.precio, ALTAS = 3;                                  // de la banda 3 para arriba, lo que enseña un eclipse
  const C = () => { const c = G.cielo ??= {}; for (const k of ['t', 'l', 'c', 'm', 'tp', 'te', 'a']) c[k] ??= {}; for (const k of ['s', 'pr', 'ec', 'k']) c[k] ??= []; return c; }, yo = () => G.yo ??= Math.random().toString(36).slice(2, 7), total = o => Object.values(o).reduce((s, x) => s + x, 0);
  const ganado = (m = 'perseida') => { const c = C(), M = MONEDAS[m]; return m === 'perseida' ? PRECIO + total(c.t) + total(c.m) + TODOS_.reduce((s, q) => s + (c.l[q[0]] ? q[3] : 0), 0) : total(c[M.cuenta]) + TODOS_.reduce((s, q) => s + (c.l[q[0]] && q[5]?.[m] || 0), 0); };      // el primer deseo lo paga la rana
  const saldo = (m = 'perseida') => max(0, ganado(m) - MONEDAS[m].precio * C()[MONEDAS[m].lista].length);
  // tenido: ya es suyo. cerrada: es suyo, pero su cápsula aún no se ha abierto. k: con quién se jugaba cuando estaban casi todos abiertos
  const sacado = id => { const c = C(); return c.s.includes(id) || c.pr.includes(id) || c.ec.includes(id) || c.k.includes(id); };
  const tenido = id => SABIOS[id].ev ? Eventos.tiene(id) : !PISTAS[id] || sacado(id) || !!(TRAE[id] && C().l[TRAE[id][0]]), cerrada = id => C().p === id || !!TRAE[id] && !sacado(id) && !!C().l[TRAE[id][0]] && !C().a[id], tiene = id => tenido(id) && !cerrada(id);
  const faltan = () => LLEGAN.filter(id => !tenido(id)), cuantos = () => ELENCO.filter(tiene).length, espera = () => C().p || Object.keys(TRAE).find(cerrada) || null;
  const suma = (n, m = 'perseida') => { const c = C()[MONEDAS[m].cuenta]; c[yo()] = (c[yo()] || 0) + n; }, vistas = id => Object.keys(G.cartas[id] || {}).length, todas = () => BARAJAS.reduce((s, b) => s + vistas(b.id), 0);

  // ---- los logros: [id, nombre, qué hay que hacer, cuántas perseidas, cómo va: [lleva, de cuántas], lo que dé además: un prisma, un eclipse o un personaje]
  const si = x => [+!!x, 1], q_ = () => C().c, S_ = () => G.salto || {}, curso = c => { const L = CURSOS[c].L; return [L.filter(k => (G.notas?.[k] ?? 0) >= 5).length, L.length]; }, juntos = l => { const L = l.split(' '); return [L.filter(tiene).length, L.length]; }, acertadas = b => Object.values(G.cartas[b.id] || {}).filter(r => r === 2).length;
  const LOGROS = [
    ['La baraja', [
      ['luz', 'Primera luz', 'Levanta tu primera carta.', 10, () => [todas(), 1]],
      ['cien', 'Cielo despejado', 'Levanta cien cartas.', 30, () => [todas(), 100], { prisma: 1 }],
      ['tres', 'La Vía Láctea', 'Levanta trescientas cartas.', 60, () => [todas(), 300], { eclipse: 1 }],
      ['toda', 'Catálogo completo', `Levanta las ${TOTAL_} cartas.`, 100, () => [todas(), TOTAL_], { trae: 'hilbert' }],
      ['mazo', 'Constelación', 'Levanta todas las cartas de una baraja.', 30, () => si(BARAJAS.some(b => vistas(b.id) === MAZOS[b.id].length)), { prisma: 1 }],
      ['puro', 'Lente sin polvo', 'Acierta todas las cartas de una baraja.', 60, () => si(BARAJAS.some(b => acertadas(b) === MAZOS[b.id].length)), { eclipse: 1 }],
      ['duro', 'No se ve a simple vista', `Acierta diez cartas de «${NIVELES[4]}».`, 30, () => [BARAJAS.reduce((s, b) => s + Object.entries(G.cartas[b.id] || {}).filter(([i, r]) => r === 2 && MAZOS[b.id][i].n === 5).length, 0), 10], { trae: 'pauli' }],
    ]],
    ['El examen', [
      ['ex1', 'Se abre el turno', 'Termina un examen.', 10, () => si(q_().ex || Object.keys(G.notas || {}).length)],
      ['vitor', 'Te pintan el vítor', 'Saca un 9 o más, con diez preguntas o más.', 30, () => si(q_().no >= 9), { prisma: 1 }],
      ['diez', 'Ni un borrón', 'Saca un 10, con diez preguntas o más.', 50, () => si(q_().no >= 10), { trae: 'gauss' }],
      ['cuarenta', 'Se acaba la tinta', 'Aprueba un examen de cuarenta preguntas.', 40, () => si(q_().lar), { trae: 'cauchy' }],
      ['resta', 'Sin red', 'Aprueba uno en el que los fallos resten.', 30, () => si(q_().res), { prisma: 1 }],
      ['duros', 'Convocatoria extraordinaria', 'Aprueba uno con la dificultad «De examen».', 40, () => si(q_().dif), { eclipse: 1 }],
      ['rana', 'La leyenda era verdad', 'Encuentra la rana en la fachada y aprueba.', 30, () => si(q_().ran), { trae: 'higgs' }],
      ['primero', 'Primero, limpio', 'Aprueba un examen de cada asignatura de primero.', 50, () => curso('primero'), { trae: 'agnesi' }],
      ['segundo', 'Segundo, limpio', 'Aprueba un examen de cada asignatura de segundo.', 50, () => curso('segundo'), { trae: 'feynman' }],
    ]],
    ['La ruleta', [
      ['ru1', 'La plaza es vuestra', 'Termina una partida.', 10, () => si(q_().ru)],
      ['hueso', 'Hueso duro', 'Ganadle a la calavera.', 30, () => si(q_().cal), { trae: 'boltzmann' }],
      ['oscuras', 'A oscuras', 'Ganadle a la calavera sin que encienda ni una estrella.', 50, () => si(q_().osc), { trae: 'oppenheimer' }],
      ['siete', 'Los siete', 'Termina una partida a siete medallones.', 30, () => si(q_().sie), { prisma: 1 }],
      ['corro', 'Corrillo en la plaza', 'Termina una partida de cinco jugadores o más.', 20, () => si(q_().cor), { trae: 'fermi' }],
    ]],
    ['El gran salto', [
      ['sa1', 'Despegue', 'Completa un salto.', 10, () => si(q_().sa || S_().veces)],
      ['oro', 'De ahí sale el oro', 'Responde con una kilonova.', 20, () => si(q_().ki), { trae: 'rutherford' }],
      ['vuelo', 'Vuelo sin escalas', 'Completa un salto con las siete respuestas válidas.', 30, () => si(q_().val), { prisma: 1 }],
      ['proxima', 'Próxima parada', 'Llega a Próxima Centauri (415 puntos).', 40, () => si(max(q_().mx || 0, S_().mejor || 0) >= 415), { eclipse: 1 }],
      ['andro', 'Vecinos de galaxia', 'Llega a Andrómeda (581 puntos).', 70, () => si(max(q_().mx || 0, S_().mejor || 0) >= 581), { trae: 'rubin' }],
      ['r3', 'Tres noches seguidas', 'Haz el salto tres días seguidos.', 20, () => [max(q_().rac || 0, S_().racha || 0), 3], { prisma: 1 }],
      ['r7', 'Una semana sin nubes', 'Haz el salto siete días seguidos.', 40, () => [max(q_().rac || 0, S_().racha || 0), 7], { eclipse: 1 }],
      ['r30', 'De guardia en el observatorio', 'Haz el salto treinta días seguidos.', 80, () => [max(q_().rac || 0, S_().racha || 0), 30], { trae: 'kepler' }],
    ]],
    ['El duelo', [
      ['du1', 'En guardia', 'Juega tu parte de un duelo.', 10, () => si(q_().du)],
      ['dug', 'Cita al alba', 'Gana un duelo por enlace.', 30, () => si(q_().dua), { trae: 'galois' }],
      ['du5', 'Golpe de gracia', 'Da con una respuesta de 5 puntos.', 20, () => si(q_().duk), { prisma: 1 }],
      ['dum', 'Sin tomar aire', 'Suma 30 puntos en un solo asalto.', 40, () => [q_().dum || 0, 30]],
      ['dup', 'El mozo del ciego', 'Pierde un duelo. El Lazarillo también aprendió aquí, de una calabazada contra el toro.', 10, () => si(q_().dup)],
      ['dud', 'Amo del puente', 'Gana diez duelos.', 50, () => [q_().dug || 0, 10], { eclipse: 1 }],
    ]],
    ['Los personajes', [
      ['deseo', 'Se cumple', 'Saca a tu primer personaje de la máquina.', 10, () => si(C().s.length + C().pr.length + C().ec.length)],
      ['ayuda', 'Con un poco de ayuda', 'Usa los poderes diez veces.', 20, () => [q_().pod || 0, 10], { prisma: 1 }],
      ['reparto', 'Reparto coral', 'Juega con diez personajes distintos.', 30, () => [Object.keys(q_().con || {}).length, 10]],
      ['espectro', 'De radio a gamma', 'Reúne a alguien de cada banda.', 40, () => [BANDAS.filter(b => b.q.some(tiene)).length, BANDAS.length], { prisma: 1 }],
      ['depar', 'Departamento completo', 'Reúne a todos los de una disciplina.', 50, () => si(GREMIOS.some(([, L]) => L.every(tiene))), { eclipse: 1 }],
      ['solvay', 'Solvay, 1927', 'Reúne a los diez de aquí que salen en la foto de aquel congreso: Bohr, Born, Curie, Dirac, Einstein, Heisenberg, Lorentz, Pauli, Planck y Schrödinger.', 80, () => juntos('bohr born curie dirac einstein heisenberg lorentz pauli planck schrodinger'), { eclipse: 1 }],
      ['ellas', 'Las once', 'Reúne a las once científicas.', 80, () => juntos('hipatia chatelet agnesi germain kovalevskaya curie meitner noether payne wu rubin'), { eclipse: 1 }],
      ['lleno', 'No cabe nadie más', 'Reúne a los sesenta y cuatro.', 100, () => [cuantos(), ELENCO.length]],
    ]],
    ['La biblioteca', [
      ['bi1', 'Con lacre y todo', 'Abre tu primer sobre.', 10, () => si(Biblioteca.sobres)],
      ['bi100', 'Cien láminas', 'Reúne cien láminas.', 30, () => [Biblioteca.cuantas(), 100]],
      ['biil', 'Iluminador', 'Reúne veinte láminas iluminadas.', 30, () => [Biblioteca.iluminadas(), 20]],
      ['bili', 'Encuadernado', 'Completa un libro.', 50, () => si(Biblioteca.llenos())],
      ['bica', 'Otra vuelta de la Tierra', `Completa «${LIBROS[0].n}».`, 60, () => [[...G.bib?.c?.[LIBROS[0].id] || ''].filter(v => +v).length, LIBROS[0].C.length]],
      ['bito', 'Ni un hueco en la estantería', 'Completa los ocho libros.', 100, () => [Biblioteca.llenos(), LIBROS.length]],
    ]],
  ];
  const TODOS_ = LOGROS.flatMap(([, L]) => L), TRAE = Object.fromEntries(TODOS_.filter(q => q[5]?.trae).map(q => [q[5].trae, q])), LLEGAN = Object.keys(PISTAS).filter(id => !TRAE[id]);        // quién viene con cada logro, y quién sale de la máquina

  // ---- los avisos: caen de arriba, de uno en uno, y se van solos
  const cola = []; let hay = null, quieto = 0;
  function avisa(t, n, d, x) { cola.push({ t, n, d, x }); if (!hay) setTimeout(saca, 300); }
  const calla = ms => { quieto = performance.now() + ms; setTimeout(saca, ms + 20); };   // mientras se enseña a alguien no cae ninguno: lo ganado ya está pagado
  function saca() {
    if (hay || !cola.length || performance.now() < quieto || document.hidden && cola.length < 9) return; if (cola.length > 4) { const r = cola.splice(3); cola.push({ t: `Y ${r.length} más`, n: r.reduce((s, x) => s + (x.n || 0), 0) }); }
    const { t, n, d, x } = cola.shift(), e = hay = crea('div', 'caeAviso', `${x?.l === 0 ? Onda(x.i, 2) : (x?.icono || !n && MONEDAS[x]?.icono || Perseida)(3)}<p><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</p>${n ? `<em>+${n}${(x?.icono || MONEDAS[x]?.icono || (() => ''))(2)}</em>` : ''}`); e.setAttribute('role', 'status'); (arriba() || document.body).append(e); Sonido.toca('fugaz', { vol: 1 });
    const fin = () => { e.remove(); hay = null; setTimeout(saca, 140); }; if (calma.matches) return void setTimeout(fin, 3200);
    e.animate([{ transform: 'translate(-50%, -130%)', opacity: 0 }, { transform: 'translate(-50%, 6px)', opacity: 1, offset: .11 }, { transform: 'translate(-50%, 0)', opacity: 1, offset: .16 }, { transform: 'translate(-50%, 0)', opacity: 1, offset: .9 }, { transform: 'translate(-50%, -130%)', opacity: 0 }], { duration: 3300, easing: 'ease-out', fill: 'both' }).finished.then(fin, fin);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) saca(); });

  // la perseida de una carta es tan poca cosa que no merece un aviso: sale del botón y se pierde hacia arriba
  function chispa(b, n) { if (!b || calma.matches) return; const r = b.getBoundingClientRect(), e = crea('i', 'chispa', `${Perseida(2)}+${n}`); e.style.left = r.left + r.width / 2 + 'px'; e.style.top = r.top + 'px'; document.body.append(e); try { e.popover = 'manual'; e.showPopover(); } catch { /* sin capa de arriba: se ve al cerrarse la carta */ } e.animate([{ transform: 'translate(-50%, 0)', opacity: 0 }, { transform: 'translate(-50%, -26px)', opacity: 1, offset: .2 }, { transform: 'translate(-50%, -44px)', opacity: 1, offset: .7 }, { transform: 'translate(-50%, -66px)', opacity: 0 }], { duration: 1150, easing: 'ease-out' }).finished.finally(() => e.remove()); }
  // ---- se cobra: lo que se acaba de ganar, los logros que se cumplan con ello y, si llega para un deseo, se dice
  function cobra(n = 0, t = '', d = '', antes = saldo()) {
    const c = C(); if (n > 0) { suma(n); if (t) avisa(t, n, d); } while (luego.length) avisa(...luego.shift());
    for (const [id, nom, , pre, f, x = {}] of TODOS_) { if (c.l[id]) continue; const [a, b] = f(); if (a >= b) { c.l[id] = 1; avisa(nom, pre, x.trae && !sacado(x.trae) ? 'Logro conseguido. Hay una cápsula para ti en la máquina' : `Logro conseguido${x.prisma ? ', y con un prisma' : x.eclipse ? ', y con un eclipse' : ''}`, x.prisma ? 'prisma' : x.eclipse ? 'eclipse' : ''); } }
    const s = saldo(); if (faltan().length && floor(s / PRECIO) > floor(antes / PRECIO) && antes < PRECIO && pag !== 'cielo') avisa('Ya puedes pedir un deseo', 0, 'La máquina te espera en «El cielo de Salamanca»'); graba(); marca();
  }
  const puede = m => saldo(m) >= MONEDAS[m].precio && faltan().length > 0;
  const marca = () => { const da = !!espera() || Object.keys(MONEDAS).some(puede); document.querySelectorAll('[data-saldo]').forEach(e => { e.classList.toggle('da', da); e.innerHTML = `${Perseida(e.dataset.saldo || 2)}<b>${saldo()}</b>`; e.setAttribute('aria-label', `${e.dataset.dice || 'Tienes'} ${por(saldo())}${espera() ? '. Hay una cápsula esperándote' : ''}`); }); };
  // las monedas difíciles también caen jugando: un prisma cada tres días como mucho, por una partida redonda, y un eclipse por cada siete días seguidos de salto
  const luego = [];                                                               // su aviso va detrás del de la partida
  function hazana(d) { const c = C(), h = Salto.hoy(); if (h - (c.dp ?? -9) < 3 || !faltan().length) return; c.dp = h; suma(1, 'prisma'); luego.push(['Un prisma', 0, d, 'prisma']); }
  function semana() { const c = C(), h = Salto.hoy(), r = S_().racha || 0; if (!r || r % 7 || c.de === h || !faltan().length) return; c.de = h; suma(1, 'eclipse'); luego.push([`${r} días seguidos`, 0, 'Cada siete, un eclipse', 'eclipse']); }
  // cartas levantadas por primera vez: una perseida cada una, y empezar de nuevo una baraja no vuelve a pagar
  const cuentaCartas = () => { const c = C(); let n = 0; for (const b of BARAJAS) { const v = vistas(b.id), m = c.m[b.id] || 0; if (v > m) { n += v - m; c.m[b.id] = v; } } return n; };
  // un prisma o un eclipse que no viene de una partida, sino de una colaboración
  const premia = (m, t, d) => { suma(1, m); graba(); marca(); avisa(t, 0, d, m); };
  const con = (id, pod) => { const c = q_(); if (id) (c.con ??= {})[id] = 1; c.pod = (c.pod || 0) + (pod || 0); };
  const pasa = (q, d) => { Eventos.pasa(q, d); Biblioteca.pasa(q, d); };                 // las colaboraciones y la biblioteca también llevan su cuenta
  const Gana = {
    carta(b, id, bien) { pasa('carta', { id, bien }); const antes = saldo(), n = cuentaCartas(); if (n) chispa(b, n); cobra(0, '', '', antes); },
    examen({ a, red, T, k, sab, pod, comodin, seg }) { pasa('examen', { a, red, T, tema: k.tema, seg, usos: pod?.usos || 0 }); const c = q_(), ap = red >= 5, p = red >= 9 ? 10 : red >= 7 ? 5 : ap ? 3 : 0; c.ex = (c.ex || 0) + 1; if (T >= 10) c.no = max(c.no || 0, red); if (ap && T >= 40) c.lar = 1; if (ap && k.resta) c.res = 1; if (ap && k.niv === 3) c.dif = 1; if (ap && comodin) c.ran = 1; con(sab, pod?.usos); if (T >= 10 && red >= 9) hazana('Por un 9 o más en el examen'); cobra(a + p, 'El examen', a || p ? `${num_(a, 'acierto', 'aciertos')}${p ? ` y ${p} de propina por la nota` : ''}` : ''); },
    ruleta(S) { pasa('ruleta', { med: S.modo === 'equipo' ? S.med.length : S.J.reduce((s, j) => s + j.med.length, 0), usos: S.J.reduce((s, j) => s + (j.pod?.usos || 0), 0), bien: S.modo === 'equipo' ? S.fin || S.med.length >= 3 : S.J.some(j => j.med.length >= 3) }); const c = q_(), m = min(30, 2 * (S.modo === 'equipo' ? S.med.length : S.J.reduce((s, j) => s + j.med.length, 0))); c.ru = (c.ru || 0) + 1; if (S.modo === 'equipo' && S.fin) { c.cal = 1; if (!S.fallos) c.osc = 1; } if (S.meta >= 7) c.sie = 1; if (S.J.length >= 5) c.cor = 1; if (S.modo === 'equipo' && S.fin) hazana('Por ganarle a la calavera'); S.J.forEach(j => con(j.sab, j.pod?.usos)); cobra(m, 'La ruleta', 'Dos por cada medallón de la plaza'); },
    salto({ r, dia, sab, t, ev }) { pasa('salto', { r, dia, t, ev, usos: r.filter(x => x.s).length }); const c = q_(), n = floor(t / 50) + (dia ? 10 : 0); c.sa = (c.sa || 0) + 1; c.mx = max(c.mx || 0, t); c.rac = max(c.rac || 0, S_().racha || 0); if (r.some(x => x.i !== null && x.k === 4)) c.ki = 1; if (r.length >= 7 && r.every(x => x.i !== null)) c.val = 1; con(sab, r.filter(x => x.s).length); if (dia && r.length >= 7 && r.every(x => x.i !== null)) hazana('Por las siete del salto del día'); if (dia) semana(); cobra(n, 'El gran salto', dia ? `Una por cada 50 puntos y 10 por el salto del día` : 'Una por cada 50 puntos'); },
    // la parte de cada uno se cobra al jugarla; ganar, al ver el combate
    duelo({ n, mejor, cinco, sab, L, r }) { pasa('duelo', { n, mejor, L, r }); const c = q_(), p = min(15, floor(n / 4)); c.du = (c.du || 0) + 1; c.dum = max(c.dum || 0, mejor); if (cinco) c.duk = 1; con(sab); cobra(p, 'El duelo', 'Una por cada cuatro puntos, hasta quince'); },
    dueloFin({ g, amigo }) { pasa('gana', { g }); const c = q_(); if (g > 0) { c.dug = (c.dug || 0) + 1; if (amigo) c.dua = 1; hazana('Por ganar un duelo'); } if (g < 0) c.dup = 1; cobra(g > 0 ? 5 : 0, 'Duelo ganado', 'El toro invita'); },
  };
  // antes, 48 personajes estaban abiertos y otros dieciséis salían de la máquina. Quien ya jugaba conserva a los que había usado, además de a los que había sacado
  const ANTES = 'leibniz cauchy riemann cantor fourier taylor agnesi green stokes euclides hipatia grassmann galois hooke germain avogadro'.split(' ');
  function migra(c, sab) { if (c.v >= 2) return c; c.k = [...new Set([...c.k || [], sab, ...Object.keys(c.c?.con || {})])].filter(id => PISTAS[id] && !c.s?.includes(id) && !(c.v === 1 && ANTES.includes(id))); return c; }
  // cada uno, en una sola lista
  function ordena(c) { const ya = new Set(); for (const k of ['s', 'pr', 'ec', 'k']) c[k] = (c[k] || []).filter(id => PISTAS[id] && !ya.has(id) && ya.add(id)); return c; }
  // al abrir el juego: lo que ya se hubiera jugado también cuenta
  function alDia() {
    const c = C(), v = c.v || 0; if (v < 2 && !estrena) migra(c, G.sab); ordena(c); if (v < 2) c.v = 2; if (!tiene(G.sab)) G.sab = 'galileo'; const antes = ganado(); cuentaCartas();
    if (!v) { for (const [id, , , , f] of TODOS_) { const [a, b] = f(); if (a >= b) c.l[id] = 1; } const g = ganado() - antes; if (g) avisa('Por lo que ya habías jugado', g, 'Son perseidas. Con 50 se pide un deseo'); }
    if (v < 2 && !estrena) avisa('El cielo tiene seis bandas', 0, `Conservas a ${por(cuantos(), 'personaje', 'personajes')}. Los demás, en la máquina`); graba(); marca();
  }

  // ---- la máquina. Medidas en casillas, desde su esquina de arriba a la izquierda
  const MX = 62, MY = 60, MR = 45, CR = 7.4, SUELO = 87, CABEN = 18, st = { fase: 'quieta', t0: 0, B: [], id: null, col: 0, m: 'perseida', gr: 0, T: [1.05, 2.5, 3.65] }; let caja = { x: 0, y: 0 };
  // en la cúpula caben dieciocho cápsulas, cada una del color de su banda: si faltan más, una de cada banda que quede y el resto en proporción
  const caben = () => { const F = faltan(), L = BANDAS.map(b => F.filter(id => BANDA[id] === b.i).length), n = min(CABEN, F.length), S = L.map(x => x ? 1 : 0); while (total(S) < n) { let k = -1, m = -1; L.forEach((x, i) => { const u = x > S[i] ? x / (S[i] + .5) : -1; if (u > m) { m = u; k = i; } }); S[k]++; } return S.flatMap((x, i) => Array(x).fill(i - 1)); };
  const llena = () => { const r = dado(19), L = baraja(caben()); st.B = L.map((c, i) => ({ x: MX + (r() - .5) * 60, y: 28 + r() * 42, u: 0, v: 0, a: r() * TAU, c })); for (let i = 0; i < 420; i++) paso(1 / 60, 0); };
  function paso(dt, k) {
    const B = st.B; for (const b of B) { b.v += 260 * dt; if (k) { b.u += ((MY + 8 - b.y) * 9 + (Math.random() - .5) * 900) * dt * k; b.v += ((b.x - MX) * 9 - 420 * Math.random()) * dt * k; } b.x += b.u * dt; b.y += b.v * dt; b.a += b.u / CR * dt; b.u *= .992; b.v *= .996; }
    for (let q = 0; q < 5; q++) {
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], x = b.x - a.x, y = b.y - a.y, d = hypot(x, y) || .01, s = 2 * CR - d; if (s <= 0) continue; const m = x / d, n = y / d; a.x -= m * s / 2; a.y -= n * s / 2; b.x += m * s / 2; b.y += n * s / 2; const w = (b.u - a.u) * m + (b.v - a.v) * n; if (w < 0) { const e = w * .62; a.u += e * m; a.v += e * n; b.u -= e * m; b.v -= e * n; } }
      for (const b of B) { const L = MR - CR; if (b.y > SUELO - CR) { b.y = SUELO - CR; if (b.v > 0) b.v *= -.28; b.u *= .97; } if (b.y > MY) { if (abs(b.x - MX) > L) { b.x = MX + sign(b.x - MX) * L; b.u *= -.4; } } else { const x = b.x - MX, y = b.y - MY, d = hypot(x, y); if (d > L) { const m = x / d, n = y / d, w = b.u * m + b.v * n; b.x = MX + m * L; b.y = MY + n * L; if (w > 0) { b.u -= 1.4 * w * m; b.v -= 1.4 * w * n; } } } }
    }
  }
  const N35 = { 0: '####.##.##.####', 1: '.#..#..#..#..#.', 2: '###..#####..###', 3: '###..####..####', 4: '#.##.####..#..#', 5: '####..###..####', 6: '####..####.####', 7: '###..#..#..#..#', 8: '####.#####.####', 9: '####.####..####' };
  const capsula = (g, c, a, x, y) => { const p = PZ.capsulas, i = Arte.L.deseos, k = ((round(a / (PI / 4)) % 8) + 8) % 8; if (i) g.drawImage(i, p[1] + k * 16, p[2] + c * 16, 15, 15, round(x - 7.5), round(y - 7.5), 15, 15); };
  // tiempos de cada parte, en segundos: la escena de la moneda, el giro de la manivela y la caída de la cápsula. La que trae un logro solo cae
  const tiempos = T => { st.T = [T, T + 1.45, T + 2.6]; };
  Vistas.V.deseos = { arte: ['deseos', 'cielo', 'sierra', 'ciudad', 'rana', 'elenco'], cada: 30, z: (w, h) => max(1, min(Pincel.px(), floor(min(h / 204, w / 170) * 2) / 2)), mide(K) { caja = { x: round((K.W - 124) / 2), y: K.H - 12 - 190 }; if (!st.B.length && faltan().length) llena(); }, f(K) {
    const { g, W, H, t } = K, y0 = H - 12, F = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(round(x), round(y), w, h); }, luz = (c, x, y, r, a) => { for (const [k, q] of [[1, .28], [.72, .4], [.46, .6]]) { g.fillStyle = al(c, a * q); const R = round(r * k); for (let j = -R; j <= R; j++) { const w = round(sqrt(R * R - j * j)); g.fillRect(round(x) - w, round(y) + j, 2 * w, 1); } } };
    K.fijo(() => {      // la noche de la portada, con Salamanca a lo lejos y a oscuras para que mande la máquina
      const k = K.g, x0 = lim(400 - round(W / 2), 0, max(0, 640 - W)), an = (n, y) => { Arte.pon(k, n, -x0, y); if (W + x0 > 640) { k.save(); k.translate(1280 - x0, 0); k.scale(-1, 1); Arte.pon(k, n, 0, y); k.restore(); } }; k.fillStyle = '#0a1030'; k.fillRect(0, 0, W, H); an('cielo', y0 - 392); an('sierra', y0 - 118); an('ciudad', y0 - 182); k.fillStyle = 'rgba(10,12,48,.62)'; k.fillRect(0, 0, W, y0); K.suelo(y0, ['#2b1f4e', '#33245a', '#3d2a62', '#231a44'], '#8f6f9a'); });
    K.titila(18, y0 - 90, 7); let e = t - st.t0, f = st.fase; const [T1, T2, T3] = st.T, X = caja.x + (f === 'gira' && !calma.matches && floor(t * 22) % 3 === 0 ? (floor(t * 22) % 2 ? 1 : -1) : 0), Y = caja.y;
    if (f === 'pide' && e >= T1) f = fase('gira'); if (f === 'gira' && e >= T2) f = fase('cae'); if (f === 'cae' && e >= T3) f = fase('espera');
    // las cápsulas se mueven a su paso, vaya la pantalla como vaya
    if (!calma.matches) { const gira = f === 'gira' ? sin(lim((e - T1) / (T2 - T1), 0, 1) * PI) : 0; let q = min(.1, t - (st.tp ?? t)); while (q > 0) { paso(1 / 60, gira); q -= 1 / 60; } } st.tp = t;
    if (st.m === 'eclipse' && st.id && f !== 'espera' && f !== 'quieta') tapa(K, F, luz, X, Y, e, f, y0);
    luz('#6a7be0', X + MX, Y + 56, 66 + 2 * sin(t * 1.3), .16); luz('#ffcf7a', X + MX, Y + 130, 60, .07); g.fillStyle = 'rgba(6,5,26,.5)'; g.fillRect(X - 4, y0 - 1, 132, 4); g.fillRect(X + 4, y0 + 3, 116, 2);
    Arte.pon(g, 'maquina', X, Y); for (const b of st.B) capsula(g, b.c, b.a, X + b.x, Y + b.y); Arte.pon(g, 'vidrio', X, Y);
    // la estrella de la cúpula, la ventanilla con las que quedan y la ranura, que late si hay para otra
    { const m = .5 + .5 * sin(t * 2.1); if (m > .8) { F('#ffffff', X + MX - 3, Y + 8, 7); F('#ffffff', X + MX, Y + 5, 1, 7); } } const n = String(faltan().length); [...n].forEach((c, j) => { for (let i = 0; i < 15; i++) if (N35[c][i] === '#') F(faltan().length ? '#8fe0ff' : '#ffd98c', X + 90 - n.length * 2 + j * 4 + i % 3, Y + 126 + floor(i / 3)); });
    if (puede(st.m) && f === 'quieta') luz('#ffd98c', X + 34, Y + 129, 8 + 2 * sin(t * 3), .5);
    { const a = f === 'gira' ? suave((e - T1) / (T2 - T1)) * TAU * 2 : 0, k = round(a / (PI / 8)) % 16, p = PZ.manivela; if (Arte.L.deseos) g.drawImage(Arte.L.deseos, p[1] + k % 8 * 36, p[2] + floor(k / 8) * 36, 35, 35, X + MX - 18, Y + 129 - 18, 35, 35); }
    // las perseidas que pagan el deseo caen del cielo a la ranura
    if (f === 'pide' && st.m === 'prisma') separa(K, F, luz, X, Y, e);
    if (f === 'pide' && st.m === 'perseida') for (let i = 0; i < 16; i++) { const u = (e - i * .045) / .34, d = hash_(i) * 1.6 - .8, x1 = X + 34, y1 = Y + 129, x0 = x1 + d * W * .55 + 20, a0 = -10 - hash_(i + 40) * 30; if (u > 0 && u < 1) for (let j = 0; j < 13; j++) { const v = u * u - j * .022; if (v < 0) break; F(j < 1 ? '#ffffff' : j < 5 ? '#ffe9a8' : j < 9 ? '#a9c4ff' : '#5f78d0', mez(x0, x1, v), mez(a0, y1, v), j < 4 ? 2 : 1, j < 4 ? 2 : 1); } if (u >= 1 && u < 1.5) luz('#ffe9a8', x1, y1, 11 * (1.5 - u) * 2, .7); }
    // la que sale: asoma por la boca, bota en los escalones y se queda delante
    if (st.id && (f === 'cae' || f === 'espera')) {
      const u = f === 'espera' ? 9 : e - T2, S = [[0, MX, 158], [.26, MX, 171.5], [.52, MX + 13, 171.5], [.78, MX + 25, 178.5], [.96, MX + 33, 189], [1.1, MX + 37, 189]], A = [0, 5, 9, 5, 0]; let x = S[5][1], y = S[5][2]; for (let i = 0; i < 5; i++) if (u < S[i + 1][0]) { const v = (u - S[i][0]) / (S[i + 1][0] - S[i][0]); x = mez(S[i][1], S[i + 1][1], v); y = mez(S[i][2], S[i + 1][2], v * v) - A[i] * 4 * v * (1 - v); break; }
      const tb = f === 'espera' && t % 1.5 < .4 ? round(sin(t * 46) * 1.2) : 0; if (f === 'espera') { luz('#fff0b8', X + x, Y + y - 1, 15 + 3 * sin(t * 4), .5); for (let i = 0; i < 4; i++) { const v = (t * .8 + i / 4) % 1; F(i % 2 ? '#ffffff' : '#ffe08a', X + x + sin(i * 2.4 + t) * 13, Y + y - 4 - v * 22); } }
      g.save(); if (u < .26) { g.beginPath(); g.rect(X + MX - 14, Y + 153, 28, 20); g.clip(); } capsula(g, st.col, x / CR * 1.2, X + x + tb, Y + y); g.restore();
    }
    Arte.sabio(g, G.sab, Arte.cuadro(f === 'espera' ? 'celebra' : f === 'gira' ? 'numero' : '', t), max(-9, X - 38), y0 - 29); K.rana(min(W - 27, X + 126), y0 - 39, 3);
  }, toca(x, y) { if (st.fase === 'espera') { abre(); return true; } return false; } };
  const hash_ = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - floor(x); }, entre = (u, a, b) => lim((u - a) / (b - a), 0, 1);
  // el prisma: entra un rayo blanco, sale el arcoíris y, al final, solo queda el color de la disciplina que se ha elegido
  const COLOR = ['#ff6a5e', '#ff944a', '#ffbe4a', '#ffe85a', '#7fe07a', '#4fd0e8', '#6f8dff', '#b07bff'];
  function separa(K, F, luz, X, Y, e) {
    const g = K.g, px = X - 17, py = Y - 9 + round(1.5 * sin(e * 3)) - round(26 * (1 - suave(entre(e, 0, .45)))), ix = px + 12, iy = py + 20, ox = px + 27, oy = py + 19, en = entre(e, .45, .72), sa = entre(e, .72, 1.2), solo = entre(e, 1.45, 1.8);
    g.globalAlpha = entre(e, 0, .2) * (1 - entre(e, 2.12, 2.3)); const raya = (x0, y0, x1, y1, w, c, u0, u1, a) => { const n = ceil(hypot(x1 - x0, y1 - y0)); g.fillStyle = al(c, a); for (let i = floor(n * u0); i < n * u1; i++) g.fillRect(round(mez(x0, x1, i / n)), round(mez(y0, y1, i / n) - w / 2), 2, max(1, round(w))); };
    if (en) { const lx = -6, ly = iy + 34; raya(lx, ly, ix, iy, 5, '#cfe0ff', 0, en, .28); raya(lx, ly, ix, iy, 2, '#ffffff', 0, en, 1); luz('#ffffff', mez(lx, ix, en), mez(ly, iy, en), 7, .6); }
    if (sa) COLOR.forEach((c, i) => { const mio = i === st.gr, a = mio ? 1 : 1 - solo, x1 = X + MX + 30 - i * 9, y1 = Y + 82 - abs(i - 3) * 2; if (a <= 0) return; raya(ox - 6 + i * .4, oy - 5 + i * 1.4, x1, y1, mio ? 3 + 2 * solo : 3, c, 0, sa, .8 * a); if (sa === 1) luz(c, x1, y1, (mio ? 9 + 7 * solo : 7) + sin(e * 20 + i), .55 * a); });
    Arte.pon(g, 'prisma', px, py); if (en === 1) luz('#ffffff', ix + 7, iy - 1, 8 + sin(e * 24), .35); g.globalAlpha = 1;
    if (sa === 1) for (let i = 0; i < 12; i++) { const v = (e * .9 + hash_(i)) % 1, c = solo > .5 ? COLOR[st.gr] : COLOR[i % 8]; F(c, X + MX - 36 + hash_(i + 20) * 72, Y + 84 - v * 46 - hash_(i + 50) * 14); }
  }
  // el eclipse: se hace de día, la Luna tapa el Sol, se apaga el cielo y aparece la corona. Al caer la cápsula, vuelve la noche de siempre
  function tapa(K, F, luz, X, Y, e, f, y0) {
    const g = K.g, { W, H } = K, x = min(W - 30, X + 118), y = 32, fuera = f === 'cae' ? entre(e, st.T[1], st.T[1] + .8) : 0, dia = suave(entre(e, 0, .5)) * (1 - suave(entre(e, 1.1, 1.75))), noche = suave(entre(e, 1.1, 1.75)) * (1 - fuera), L = suave(entre(e, .45, 1.75)), sol = entre(e, 0, .35) * (1 - fuera);
    if (dia) { g.fillStyle = al('#8cc4ff', .50 * dia); g.fillRect(0, 0, W, H); g.fillStyle = al('#ffe6b0', .16 * dia); g.fillRect(0, y0 - 60, W, H); } if (noche) { g.fillStyle = al('#050416', .66 * noche); g.fillRect(0, 0, W, H); for (const [k, c] of [[0, '#ff9a5a'], [5, '#c8587a'], [11, '#5a3a86']]) { g.fillStyle = al(c, .20 * noche); g.fillRect(0, y0 - 16 - k * 2, W, 6 + k * 2); } for (let i = 0; i < 40; i++) { const m = .5 + .5 * sin(e * 3 + i); if (m > .35) F(al('#ffffff', noche * m), hash_(i) * W, hash_(i + 60) * (y0 - 60)); } }
    g.globalAlpha = sol; if (L < 1) { luz('#fff0b8', x, y, 34 * (1 - .6 * L), .5 * (1 - L)); g.fillStyle = '#fff6d0'; for (let j = -13; j <= 13; j++) { const w = round(sqrt(13.4 ** 2 - j * j)); g.fillRect(x - w, y + j, 2 * w, 1); }
      const d = round(mez(30, 0, L)); g.save(); g.beginPath(); for (let j = -13; j <= 13; j++) { const w = round(sqrt(13.4 ** 2 - j * j)); g.rect(x - w, y + j, 2 * w, 1); } g.clip(); g.fillStyle = mix_('#3a5a9a', '#070618', L); for (let j = -13; j <= 13; j++) { const w = round(sqrt(13.6 ** 2 - j * j)); g.fillRect(x + d - w, y - round(d * .3) + j, 2 * w, 1); } g.restore(); }
    // el anillo de diamante, un instante antes y otro después de la totalidad
    const an = f === 'cae' ? 0 : max(1 - abs(e - 1.78) / .2, 0); if (L === 1) { const v = 1 + .04 * sin(e * 7); g.globalAlpha = sol * entre(e, 1.75, 2.1); Arte.pon(g, 'corona', x - 42, y - 42); if (v > 1.02) Arte.pon(g, 'corona', x - 42, y - 42, true); }
    if (an > 0) { g.globalAlpha = 1; luz('#ffffff', x - 10, y - 8, 16 * an, .95); for (let i = -20; i <= 20; i++) { F(al('#ffffff', an), x - 10 + i, y - 8); if (abs(i) < 14) F(al('#ffffff', an), x - 10, y - 8 + i); } } g.globalAlpha = 1;
    if (e > 2.1) { const u = entre(e, 2.1, 2.7) * (1 - fuera); luz('#b9b2ff', X + MX, Y + 8, 16 * u + 2 * sin(e * 9), .5 * u); luz('#a884ff', X + MX, Y + 62, 44 * u, .20 * u); }
  }
  const mix_ = (a, b, u) => css(mixc(rgb(a), rgb(b), u));
  function fase(f) { st.fase = f; if (f === 'gira') Sonido.toca('manivela'); if (f === 'cae') { Sonido.toca('rueda', { en: .1 }); if (!st.logro) st.B.splice(max(0, st.B.findIndex(b => b.c === st.col)), 1); } pinta(); if (f === 'espera') $('ciPide').focus({ preventScroll: true }); return f; }

  // ---- quién puede salir con cada moneda. Con perseidas, primero la banda y luego cualquiera de ella; con prisma y con eclipse, todos por igual
  const de_ = (L, i) => L.filter(id => BANDA[id] === i), opciones = (m, gr = st.gr) => { const F = faltan(); if (m === 'prisma') return F.filter(id => GREMIOS[gr][1].includes(id)); if (m !== 'eclipse') return F; const A = F.filter(id => BANDA[id] >= ALTAS); return A.length ? A : de_(F, max(...F.map(id => BANDA[id]))); };
  const parte = () => { const F = faltan(), L = BANDAS.map(b => de_(F, b.i).length ? b.p : 0), T = total(L); return L.map(x => T ? x / T : 0); };
  function sortea(m) { let L = opciones(m); if (m === 'perseida') { const P = parte(); let u = Math.random(), k = P.findLastIndex(x => x > 0); for (let i = 0; i < P.length; i++) { if ((u -= P[i]) < 0 && P[i]) { k = i; break; } } L = de_(L, k); } return L[floor(Math.random() * L.length)]; }
  const colDe = id => max(0, BANDA[id] - 1);
  // un deseo: se decide y se guarda antes de que gire nada, así que cerrar a medias no hace perder ni ganar
  function pide() {
    if (st.fase === 'espera') return abre(); if (st.fase !== 'quieta' || !puede(st.m) || !opciones(st.m).length) return; const id = sortea(st.m), c = C(), M = MONEDAS[st.m]; st.id = id; st.logro = false; st.col = colDe(id); Sonido.prepara(id); if (!st.B.some(b => b.c === st.col) && st.B.length) st.B[0].c = st.col;
    c[M.lista].push(id); c.p = id; graba(); marca(); if (calma.matches) { st.B.pop(); fase('espera'); return; } Sonido.toca(st.m === 'perseida' ? 'pide' : st.m); st.fase = 'pide'; tiempos(M.T); st.t0 = st.tp ?? 1; pinta();
  }
  const pc = x => { x *= 100; return `${x >= 10 || abs(x - round(x)) < .05 ? round(x) : coma(round(x * 10) / 10)} %`; }, banda_ = i => BANDAS[i].n.toLowerCase();
  function dice() {
    const n = faltan().length, m = st.m, s = saldo(m), hay = s >= MONEDAS[m].precio; if (!n) return espera() ? '' : cuantos() === ELENCO.length ? 'Ya están todos fuera. La rana se ha quedado con la máquina para guardar moscas.' : 'Aquí dentro ya no queda nadie. Los que faltan vienen con un logro.';
    if (m === 'perseida') return hay ? `${n === 1 ? 'Queda uno' : `Quedan ${n}`} dentro y ninguno se repite. A más frecuencia, menos frecuentes.` : `Te ${PRECIO - s === 1 ? 'falta una perseida' : `faltan ${PRECIO - s} perseidas`} para el próximo deseo.`;
    if (m === 'prisma') { const k = opciones(m).length, d = GREMIOS[st.gr][0]; return !hay ? 'Un prisma separa la luz: con él eliges de qué disciplina sale alguien. Aún no tienes ninguno.' : k ? `Sale alguien de ${d}. ${k === 1 ? 'Queda uno' : `Quedan ${k}, todos con la misma probabilidad`}.` : `De ${d} ya no queda nadie dentro.`; }
    const L = opciones(m), B = [...new Set(L.map(id => BANDA[id]))].sort(), T = B.map(banda_); return !hay ? 'Con el Sol tapado se ve lo que nunca se ve. Un eclipse solo saca a los de ultravioleta, rayos X y gamma. Aún no tienes ninguno.' : `Con el Sol tapado se ve lo que nunca se ve: sale alguien de ${T.length > 1 ? `${T.slice(0, -1).join(', ')} o ${T.at(-1)}` : T[0]}. ${L.length === 1 ? 'Queda uno' : `Quedan ${L.length}, todos con la misma probabilidad`}.`;
  }
  function pinta() {
    const b = $('ciPide'), n = faltan().length, f = st.fase, M = MONEDAS[st.m], quieta = f === 'quieta', puedo = quieta && puede(st.m) && opciones(st.m).length > 0;
    b.disabled = quieta ? !puedo : f !== 'espera'; b.hidden = quieta && !n; b.innerHTML = f === 'espera' ? 'Abrir la cápsula' : quieta ? `${{ perseida: 'Pedir un deseo', prisma: 'Pedir con prisma', eclipse: 'Pedir con eclipse' }[st.m]} ${M.icono(2)} ${M.precio}` : f === 'pide' && st.m === 'eclipse' ? 'No mires al Sol…' : 'Piensa en alguien…'; Pincel.pinta(b, b.disabled ? 'losa:apagada' : 'losa:elegida'); if (calma.matches && pag === 'cielo') Vistas.pon($('vCielo'), 'deseos', {});      // sin animaciones, la escena se pinta una vez por cambio
    const Z = $('ciMonedas'); Z.hidden = !n && quieta; for (const x of Z.children) { const k = x.dataset.v, on = k === st.m, s = saldo(k), N = MONEDAS[k]; x.setAttribute('aria-pressed', on); x.disabled = !quieta; x.innerHTML = `<b>${N.icono(2)}${s}</b><small>${N.n}</small>`; x.setAttribute('aria-label', `Pedir con ${N.n.toLowerCase()}. Tienes ${por(s, N.uno, N.n.toLowerCase())}`); Pincel.pinta(x, on ? 'losa:elegida' : 'losa:noche'); }
    const Y = $('ciDisciplina'); Y.hidden = st.m !== 'prisma' || !n || !quieta; if (!Y.hidden) { if (!Y.children.length) GREMIOS.forEach(([t], i) => { const x = crea('button', '', `<i style="background:${COLOR[i]}"></i><span>${t}</span><em></em>`); x.onclick = () => { st.gr = i; Sonido.toca('tecla'); pinta(); }; Y.append(x); }); [...Y.children].forEach((x, i) => { const k = opciones('prisma', i).length; x.setAttribute('aria-pressed', i === st.gr); x.classList.toggle('nadie', !k); x.lastElementChild.textContent = k; x.setAttribute('aria-label', `${GREMIOS[i][0]}: ${k ? `quedan ${k}` : 'no queda nadie'}`); }); }
    $('ciDice').textContent = f === 'espera' && st.logro ? `La trae un logro: «${TRAE[st.id][1]}».` : quieta ? dice() : '';
  }
  const moneda = m => { if (st.fase !== 'quieta') return; st.m = m; if (m === 'prisma' && !opciones(m).length) st.gr = max(0, GREMIOS.findIndex((g, i) => opciones(m, i).length)); Sonido.toca('tecla'); pinta(); };
  // si hay una cápsula de un logro, llega sola a la bandeja
  function llega() { const id = espera(); if (!id || st.fase !== 'quieta') return; st.id = id; st.col = colDe(id); Sonido.prepara(id); st.logro = id !== C().p; if (!st.logro || calma.matches) { st.fase = 'espera'; return; } tiempos(-1.45); st.t0 = st.tp ?? 1; st.fase = 'cae'; Sonido.toca('rueda', { en: .1 }); }
  // ---- la cápsula se abre
  function abre() {
    const id = st.id || espera(); if (!id) return; const c = C(); if (c.p === id) delete c.p; else c.a[id] = 1; graba(); marca(); revela(id, st.col); st.id = null; st.logro = false; st.fase = 'quieta'; if (st.B.length < min(CABEN, faltan().length)) { const L = caben(); for (const b of st.B) { const k = L.indexOf(b.c); if (k >= 0) L.splice(k, 1); } L.forEach((x, i) => st.B.push({ x: MX + (i % 3 - 1) * 9, y: 24, u: 0, v: 0, a: 0, c: x })); }
    pinta(); gradas(); setTimeout(() => cobra(), calma.matches ? 0 : 3400 + 1000 * ESPERA[BANDA[id]]);
  }
  // mientras tiembla, una onda la cruza y va subiendo de frecuencia hasta la banda de quien hay dentro. Cuanto más arriba, más tarda
  const ESPERA = [0, 0, .3, .65, 1.1, 1.7], LARGO = [0, 46, 30, 19, 11, 6];
  // y al salir, cada banda lo enseña como lo vería ella: la cámara térmica, la luz separada en colores, la luz negra, la radiografía y el fogonazo
  const TINTAS = [null, ['#05021f', '#2a0a5e', '#7a1190', '#c8285a', '#f4632a', '#ffb52e', '#fff3b0'], null, ['#0b0230', '#26107a', '#4526d0', '#7a55ff', '#b58cff', '#7ff5ff', '#f0ffff'], ['#f4fdff', '#c4ecff', '#84c8ec', '#4690c8', '#22568e', '#102e58', '#081630'], ['#0a4a30', '#1f9a5c', '#5cf09a', '#b8ffce', '#f0fff4', '#ffffff', '#ffffff']].map(L => L && L.map(rgb)), vistas_ = {};
  function vista(id, f, b, d = 0) {
    const z = [id, f, b, d].join(); if (z in vistas_) return vistas_[z]; if (Object.keys(vistas_).length > 60) for (const k in vistas_) delete vistas_[k]; const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 53; c.height = 32; Arte.sabio(g, id, f, 6, 0);
    try {
      const A = g.getImageData(0, 0, 53, 32), S = A.data, O = new Uint8ClampedArray(S), T = TINTAS[b]; for (let y = 0; y < 32; y++) for (let x = 0; x < 53; x++) {
        const k = 4 * (y * 53 + x); if (T) { if (!S[k + 3]) continue; const l = lim((.3 * S[k] + .59 * S[k + 1] + .11 * S[k + 2]) / 255 * 1.15, 0, 1) * (T.length - 1), p = T[floor(l)], q = T[min(T.length - 1, floor(l) + 1)], u = (l % 1) > ((x + y) % 2 ? .35 : .65); O.set(u ? q : p, k); continue; }
        let a = 0; for (let i = 0; i < 3; i++) { const X = x + (i - 1) * d, m = 4 * (y * 53 + X), si = X >= 0 && X < 53 && S[m + 3]; O[k + i] = si ? S[m + i] : 0; if (si) a = 255; } O[k + 3] = a;
      } A.data.set(O); g.putImageData(A, 0, 0);
    } catch { /* si el navegador no deja leer el dibujo, sale tal cual */ } return vistas_[z] = c;
  }
  let re = 0; const luzDe = id => Elenco.claro(PODERES[id].c);
  function revela(id, col, ya) {
    const d = $('revela'), s = SABIOS[id], q = PODERES[id], cv = $('reLuz'), z = Pincel.px(), b = BANDA[id], B = banda(b), ev = s.ev && !ya, deLogro = TRAE[id] && !sacado(id) && C().l[TRAE[id][0]]; cancelAnimationFrame(re); d.style.setProperty('--c', luzDe(id)); $('reBanda').innerHTML = `${rotuloBanda(b, 1.5)}<small>${B.hz}</small>`; $('reNombre').textContent = s.n; $('reFechas').textContent = s.f + (deLogro ? `. Viene con «${TRAE[id][1]}»` : ''); $('reDon').textContent = q.n; $('reHace').textContent = q.p; $('reFrase').textContent = DICEN[id]; $('reJuega').textContent = G.sab === id ? `Ya juegas con ${conQuien(id)}` : `Jugar con ${conQuien(id)}`; $('reJuega').disabled = G.sab === id; $('reCierra').textContent = pag === 'evento' ? 'Volver al apagón' : 'Volver a la máquina';
    $('reJuega').onclick = () => { G.sab = id; graba(); miSabio(); d.close(); }; $('rePoder').onclick = () => Ensayo.abre(id); const T = $('reTexto'); if (!d.open) d.showModal(); Sonido.baja(false); Pincel.todo(d); $('rePapel').scrollTop = 0; const W = cv.width = ceil(innerWidth / z), H = cv.height = ceil(innerHeight / z), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; cv.style.width = cv.style.height = '100%';
    const sit = () => { const r = $('reHueco').getBoundingClientRect(); return [round((r.left + r.width / 2) / z), round((r.top + r.height) / z), max(2, min(floor(r.height / z / 32), floor((r.width + 40) / z / 42)))]; }, P = rango(50 + 14 * b, i => ({ a: hash_(i) * TAU, v: 40 + hash_(i + 99) * (120 + 30 * b), c: i % 4 })), c1 = B.c, c2 = luzDe(id), som = document.createElement('canvas'); som.width = 41; som.height = 32; let t0 = 0, son = 0, sube = 0;
    const AB = ya ? -9 : ev ? Eventos.ROMPE : .75 + ESPERA[b], VE = ev ? .1 : b ? 1.25 : 0, BA = .32, raro = max(0, b - 2), color = (i, n) => b === 2 ? ARCOIRIS[((floor(i / n * 7) % 7) + 7) % 7] : c1, R_ = max(W, H);
    const dibuja = t => {
      const [X, Y, k] = sit(), cy = Y - 15 * k; g.globalAlpha = 1; g.fillStyle = '#080c2a'; g.fillRect(0, 0, W, H); const u = t - AB, L = u < 0 ? 0 : min(1, u / .3);
      // el resplandor, a rayos de casillas que giran despacio. En la luz visible, cada rayo de un color
      if (L) for (let y = 0; y < H; y++) for (let x = -(y % 2); x < W; x += 2) { const dx = x - X, dy = (y - cy) * 1.05, r = hypot(dx, dy); if (r > R_ * 1.1 * L) continue; const a = atan2(dy, dx) + t * .12, s = sin(a * 9) + .35 * sin(a * 17 + 2), v = (s > .25 ? .30 + .03 * b : .12) * (1 - r / (R_ * .8)) + .5 * exp(-r / (17 * k)); if (v < .012) continue; g.fillStyle = al(r < 13 * k ? '#ffffff' : color(a + 9, TAU / 2), min(.9, v)); g.fillRect(x, y, 2, 1); }
      for (let i = 0; i < 46; i++) { const m = .5 + .5 * sin(t * (1 + hash_(i)) + i); if (m < .4) continue; g.fillStyle = al(i % 3 ? '#ffffff' : c2, m * .8); g.fillRect(floor(hash_(i + 7) * W), floor(hash_(i + 31) * H), 1, 1); }
      // antes de abrirse, la onda
      const w = lim((t - .12) / (AB - .24), 0, 1); if (ev) Eventos.encender(g, id, t, u, X, Y, k, W, H); if (u < 0 && !ya && !ev && t > .06) { const j = 1 + min(b - 1, floor(w * b)), A = (5 + 13 * w) * (1 + .15 * j) * lim((t - .06) / .15, 0, 1), y = x => cy - 3 * k + round(A * sin(TAU * (x - t * 70) / LARGO[j])); if (j !== sube) { sube = j; Sonido.toca('tic', { tono: .62 + .17 * j, vol: .8 }); } for (let x = 0; x < W; x++) { const p = y(x), n = y(x + 1); g.fillStyle = al(j === 2 ? ARCOIRIS[floor(x / 9 + t * 8) % 7] : BANDAS[j].c, .9); g.fillRect(x, min(p, n), 1, abs(p - n) + 2); } }
      // el fogonazo de los gamma: dos chorros opuestos, como en un brote de los de verdad
      if (b === 5 && u > 0 && u < 1.9 && !ya) { const l = min(1, u / .16) * R_ * 1.2, f = 1 - lim((u - .9) / 1, 0, 1), ax = -1.12 + .05 * sin(t * 3), cx = cos(ax), sx = sin(ax); for (let i = 6; i < l; i++) for (const m of [1, -1]) { const x = X + cx * i * m, yy = cy + sx * i * m, an = (3 + i * .11) * (1 + .12 * sin(i * .35 - t * 40)) * f; if (yy < -2 || yy > H + 2) continue; g.fillStyle = al(c1, .34 * f); g.fillRect(round(x - an), round(yy), round(2 * an), 1); g.fillStyle = al('#ffffff', .8 * f); g.fillRect(round(x - an * .38), round(yy), max(1, round(an * .76)), 1); } }
      // de ultravioleta para arriba, además, ondas de choque
      if (raro && u > 0 && u < 2 && !ya) for (let i = 0; i < raro + 1; i++) { const r = (u - i * .15) * 230, a = .75 * (1 - r / 260); if (r < 4 || a <= 0) continue; g.fillStyle = al(i % 2 ? '#ffffff' : c1, a); const n = ceil(r * 3); for (let j = 0; j < n; j++) g.fillRect(round(X + cos(j / n * TAU) * r), round(cy + sin(j / n * TAU) * r * .92), 2, 1); }
      const p = PZ.mitades, img = Arte.L.deseos; if (img && u < .8 && !ya && !ev) { const m = u < 0 ? (t > .2 ? round(sin(t * 60) * (1 + t * 2 + w * b * .5)) : 0) : 0, ab = max(0, u), arr = ab * 150 + ab * ab * 240, S = k >= 3 ? 2 : 1, x = X - 31 * S + m, yo_ = cy + 4 * S; g.globalAlpha = 1 - lim((u - .4) / .35, 0, 1); g.drawImage(img, p[1] + col * 64, p[2] + 43, 63, 42, x, yo_ - 10 * S + arr, 63 * S, 42 * S); g.drawImage(img, p[1] + col * 64, p[2], 63, 42, x - ab * 30, yo_ - 32 * S - arr, 63 * S, 42 * S); g.globalAlpha = 1; }
      if (u > 0) {
        const s = min(1, u / .34), e = max(1, round(k * (1 - (1 - s) ** 3))), f = Arte.cuadro(u < VE + 2 ? 'celebra' : 'numero', u), i = Arte.L.elenco, sy = SABIOS[id].i * 32; if (i) {
          const x = X - round(20.5 * e), y = round(mez(cy + 14 * e, Y, s)) - 31 * e, q = som.getContext('2d'), corte = ya || !b || ev ? 32 : round(32 * lim((u - VE) / BA, 0, 1)), tinta = c => { q.clearRect(0, 0, 41, 32); q.globalCompositeOperation = 'source-over'; q.drawImage(i, f * 41, sy, 41, 32, 0, 0, 41, 32); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, 41, 32); };
          tinta(corte < 32 ? c1 : '#ffffff'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(som, x + a, y + b, 41 * e, 32 * e);
          if (corte < 32) { const v = vista(id, f, b, b === 2 ? ceil(5 * (1 - lim(u / VE, 0, 1))) : 0); g.drawImage(v, 0, corte, 53, 32 - corte, x - 6 * e, y + corte * e, 53 * e, (32 - corte) * e); if (b !== 2) for (let j = 0; j < 32; j += 2) { const yy = y + j * e + floor(t * 20) % (2 * e); g.fillStyle = 'rgba(8,12,42,.16)'; if (yy > y + corte * e) g.fillRect(x, yy, 41 * e, 1); } }
          if (corte) g.drawImage(i, f * 41, sy, 41, corte, x, y, 41 * e, corte * e); if (corte && corte < 32) { g.fillStyle = al('#ffffff', .9); g.fillRect(x - 6, y + corte * e, 41 * e + 12, 1); g.fillStyle = al(c1, .5); g.fillRect(x - 12, y + corte * e - 1, 41 * e + 24, 3); }
          if (u < .55) { tinta('#ffffff'); g.globalAlpha = 1 - lim((u - .25) / .3, 0, 1); g.drawImage(som, x, y, 41 * e, 32 * e); g.globalAlpha = 1; }
        }
        if (u < 1.6) for (const o of P) { const r = o.v * (1 - exp(-u * 2.6)), x = X + cos(o.a) * r, y = cy + sin(o.a) * r * .9 + 34 * u * u; g.globalAlpha = 1 - u / 1.6; g.fillStyle = ['#ffffff', '#ffe08a', color(o.a, TAU), c2][o.c]; g.fillRect(round(x), round(y), o.c ? 1 : 2, o.c ? 1 : 2); } g.globalAlpha = 1;
        if (raro && u < .24 && !ya) { g.fillStyle = al('#ffffff', .22 * raro * (1 - u / .24)); g.fillRect(0, 0, W, H); }
      }
    };
    const muestra = () => { T.style.opacity = 1; }, FIN = AB + VE + 1.6; if (calma.matches || ya) { muestra(); Sonido.toca(id, { espera: 900 }); dibuja(FIN); if (calma.matches) return; } else T.style.opacity = 0;
    // un toque antes de que se vea quién es se salta la espera
    const antes = { t: 0 }; $('reHueco').onclick = () => { if (!ya && son < 2) antes.t += max(0, AB + VE - (performance.now() - t0) / 1000 - antes.t); };
    const anda = ms => { if (!d.open) return; re = requestAnimationFrame(anda); t0 ||= ms; const t = (ms - t0) / 1000 + antes.t + (ya ? FIN : 0); if (!ya) { if (son === 0 && t > AB - .06) { son = 1; Sonido.toca(ev ? 'dinamo' : 'desvela'); if (b >= 4 && !ev) Sonido.toca('brote', { vol: b === 5 ? 1 : .6 }); } if (son === 1 && t > AB + max(.55, VE)) { son = 2; T.style.opacity = 1; T.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); } if (son === 2 && t > AB + VE + .5) { son = 3; Sonido.toca(id); } } if (ms - (anda.p || 0) < 33) return; anda.p = ms; dibuja(t); }; re = requestAnimationFrame(anda);
  }
  $('reCierra').onclick = () => $('revela').close(); $('revela').addEventListener('close', () => { cancelAnimationFrame(re); if (pag === 'cielo') { llega(); pinta(); if (!$('ciPide').disabled) $('ciPide').focus({ preventScroll: true }); } });

  // ---- la página
  // de dónde sale cada uno: lo dicen su silueta en la máquina y su ficha en el elenco
  const pista = id => tiene(id) ? '' : SABIOS[id].ev ? Eventos.pista(id) : `«${PISTAS[id].replace(/\.$/, '')}» (${SABIOS[id].f}).`, via = id => tiene(id) ? '' : SABIOS[id].ev ? Eventos.via(id) : cerrada(id) ? 'Su cápsula ya está en la máquina. Solo falta abrirla.' : TRAE[id] ? `Viene con el logro «${TRAE[id][1]}»: ${minus(TRAE[id][2])}` : `Sale de la máquina: ${GREMIOS.find(g => g[1].includes(id))[0]}.`, minus = t => t[0].toLowerCase() + t.slice(1);
  const TRAMOS = BANDAS.slice(1).map(b => [`<span class="banda" style="--b:${b.c}">${Onda(b.i, 1.5)}${b.n}</span><em></em><small>${b.d}</small>`, b.q]);
  function gradas() {
    Elenco.gradas($('ciGradas'), id => { const p = $('ciPista'); if (tiene(id)) { p.hidden = true; return revela(id, 0, true); } Sonido.toca('madera', { vol: .6 }); p.innerHTML = `<i class="fp"></i>${rotuloBanda(BANDA[id], 1.5)}<b>${pista(id)}</b><span>${esc(via(id))}</span>`; p.hidden = false; Pincel.todo(p.parentElement); Elenco.marca($('ciGradas'), id); }, TRAMOS); Elenco.marca($('ciGradas'), null);
    const P = parte(); $('ciGradas').querySelectorAll('.gremio').forEach((z, i) => { const L = BANDAS[i + 1].q; z.querySelector('em').textContent = `${L.filter(tiene).length} de ${L.length}`; }); $('ciParte').innerHTML = BANDAS.slice(1).map(b => `<li style="--b:${b.c}"><span>${Onda(b.i, 1.5)}${b.n}</span><b>${P[b.i] ? pc(P[b.i]) : '–'}</b></li>`).join('');
    const n = cuantos(), T = ELENCO.length; $('ciVan').textContent = n === T ? 'Los tienes a todos.' : `Tienes ${n} de ${T}. Toca una silueta y te digo cómo llegar a ella.`;
  }
  function logros(Z) {                                                            // la lista, con lo que lleva cada uno
    const c = C(); Z.innerHTML = LOGROS.map(([t, L]) => `<section><h3>${t}</h3><ul>${L.map(([id, n, d, p, f, x = {}]) => { const [a, b] = f(), ok = c.l[id], s = x.trae, no = s && !tiene(s); return `<li class="${ok ? 'hecho' : ''}"><i>${Icono(ok ? 'si' : 'candado', 2)}</i><div><b>${n}</b><span>${d}</span>${s ? `<span class="trae">${Arte.ficha(s)}<span><span>${ok ? 'Trajo a' : 'Trae a'} <b>${no ? '¿?' : SABIOS[s].corto}</b></span>${rotuloBanda(BANDA[s])}</span></span>` : ''}${!ok && b > 1 ? `<span class="barra" role="img" aria-label="${min(a, b)} de ${b}"><i style="width:${min(100, a / b * 100)}%"></i></span><small>${min(a, b)} de ${b}</small>` : ''}</div><em>${Perseida(1.5)}${p}${x.prisma ? `<span role="img" aria-label="y un prisma">${Prisma(2)}</span>` : x.eclipse ? `<span role="img" aria-label="y un eclipse">${Eclipse(2)}</span>` : ''}</em></li>`; }).join('')}</ul></section>`).join('');
    Z.querySelectorAll('.trae .sab').forEach(e => e.toggleAttribute('data-oculto', !tiene(e.dataset.sab)));
  }
  const bolsa = () => Object.entries(MONEDAS).map(([k, M]) => { const s = saldo(k); return `<li>${M.icono(2)}<b>${s}</b><span>${s === 1 ? M.uno : M.n.toLowerCase()}</span></li>`; }).join('');
  const van = () => [Object.keys(C().l).length, TODOS_.length];
  function entra() {
    if (st.fase !== 'espera') { st.fase = 'quieta'; st.id = null; st.logro = false; } if (st.B.length !== min(CABEN, faltan().length)) llena(); if (!$('ciMonedas').children.length) for (const k in MONEDAS) { const b = crea('button', 'losa'); b.dataset.v = k; b.dataset.p = 'losa:noche'; b.onclick = () => moneda(k); $('ciMonedas').append(b); }
    if (!puede(st.m)) st.m = 'perseida'; $('ciPide').onclick = pide; $('ciPista').hidden = true; llega(); pinta(); gradas(); marca(); const [a, b] = van(); $('ciLogros').textContent = `Ver los logros (${a} de ${b})`; document.querySelectorAll('#cielo [data-m]').forEach(e => { e.innerHTML = MONEDAS[e.dataset.m].icono(2); }); Vistas.pon($('vCielo'), 'deseos', {}); Pincel.todo($('cielo'));
  }
  $('vCielo').onclick = e => { if (!Vistas.toca(e, $('vCielo')) && st.fase === 'quieta' && !$('ciPide').disabled) { const [x, y] = Vistas.lugar(e, $('vCielo')); if (abs(x - caja.x - MX) < 20 && abs(y - caja.y - 129) < 20) pide(); } };
  addEventListener('resize', () => { if (!$('cielo').hidden) gradas(); });
  function sale() { Vistas.para(); if (st.fase !== 'espera') { st.fase = 'quieta'; st.id = null; st.logro = false; } if ($('revela').open) $('revela').close(); st.tp = undefined; Ensayo.cierra(); }

  // ---- juntar dos partidas sin contar nada dos veces
  function junta(a, b) {
    const mas = (p, q) => { const o = { ...p }; for (const k in q) o[k] = typeof q[k] === 'object' ? { ...o[k], ...q[k] } : max(o[k] || 0, q[k]); return o; }, c = { v: 2 }; for (const k of ['t', 'tp', 'te', 'm', 'c', 'l', 'a']) c[k] = mas(a[k] || {}, b[k] || {}); for (const k of ['s', 'pr', 'ec', 'k']) c[k] = [...a[k] || [], ...b[k] || []]; ordena(c); for (const k of ['dp', 'de']) if (a[k] || b[k]) c[k] = max(a[k] || 0, b[k] || 0); if (a.p || b.p) c.p = a.p || b.p; return c;
  }
  // lo que se haya gastado de más al juntar dos partidas se perdona
  const perdona = () => { for (const m in MONEDAS) { const d = MONEDAS[m].precio * C()[MONEDAS[m].lista].length - ganado(m); if (d > 0) suma(d, m); } };
  return { entra, sale, tiene, cerrada, faltan, cuantos, saldo, ganado, gana: Gana, cobra, alDia, marca, logros, van, junta, migra, ordena, perdona, bolsa, pista, via, LLEGAN, get _() { return { st, C, TODOS_, TRAE, MONEDAS, avisa, calla, revela, premia, sortea, opciones, parte, espera, pinta }; } };
})();
