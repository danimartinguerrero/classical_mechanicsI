// «El cielo de Salamanca»: las perseidas que se ganan jugando, los logros y la máquina de cápsulas de donde salen los personajes nuevos.
// El saldo no se guarda: es lo ganado menos lo gastado. Lo ganado sale de las cartas levantadas (G.cielo.m), de los logros (G.cielo.l) y de lo que ha dado cada partida, apuntado por aparato (G.cielo.t). Así, al juntar dos partidas, nada se cuenta dos veces.
const Perseida = (k = 2) => { const F = ['..........bb.', '........bBb..', '....o..BBb...', '....y.WBB....', '...oyoWB.....', 'ooyyWWyoo....', '.oyWWWyo.....', '..oyWyo......', '..yyyyy......', '.oyo.oyo.....', '.o.....o.....'], C = { b: '#5f78d0', B: '#a9c4ff', W: '#ffffff', y: '#ffe08a', o: '#f0a83c' }; return `<svg class="ico" viewBox="0 0 13 11" width="${13 * k}" height="${11 * k}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(C).map(([q, c]) => `<path fill="${c}" d="${F.flatMap((f, y) => [...f].map((z, x) => z === q ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/>`).join('')}</svg>`; };
const Cielo = (() => {
  const PRECIO = 50, LLEGAN = Object.keys(PISTAS), TOTAL_ = Object.values(MAZOS).reduce((s, m) => s + m.length, 0), por = (n, a = 'perseida', b = 'perseidas') => num_(n, a, b);
  const C = () => { const c = G.cielo ??= {}; c.t ??= {}; c.s ??= []; c.l ??= {}; c.c ??= {}; c.m ??= {}; return c; }, yo = () => G.yo ??= Math.random().toString(36).slice(2, 7);
  const ganado = () => { const c = C(); return PRECIO + [c.t, c.m].reduce((s, o) => s + Object.values(o).reduce((q, x) => q + x, 0), 0) + TODOS_.reduce((s, q) => s + (c.l[q[0]] ? q[3] : 0), 0); }, saldo = () => max(0, ganado() - PRECIO * C().s.length);      // la primera tirada la paga la rana
  const tiene = id => !PISTAS[id] || C().s.includes(id), faltan = () => LLEGAN.filter(id => !tiene(id));
  const suma = n => { const c = C(); c.t[yo()] = (c.t[yo()] || 0) + n; }, vistas = id => Object.keys(G.cartas[id] || {}).length, todas = () => BARAJAS.reduce((s, b) => s + vistas(b.id), 0);

  // ---- los logros: [id, nombre, qué hay que hacer, cuántas perseidas, cómo va: [lleva, de cuántas]]
  const si = x => [+!!x, 1], q_ = () => C().c, S_ = () => G.salto || {}, curso = c => { const L = CURSOS[c].L; return [L.filter(k => (G.notas?.[k] ?? 0) >= 5).length, L.length]; }, acertadas = b => Object.values(G.cartas[b.id] || {}).filter(r => r === 2).length;
  const LOGROS = [
    ['La baraja', [
      ['luz', 'Primera luz', 'Levanta tu primera carta.', 10, () => [todas(), 1]],
      ['cien', 'Cielo despejado', 'Levanta cien cartas.', 30, () => [todas(), 100]],
      ['tres', 'La Vía Láctea', 'Levanta trescientas cartas.', 60, () => [todas(), 300]],
      ['toda', 'Catálogo completo', `Levanta las ${TOTAL_} cartas.`, 100, () => [todas(), TOTAL_]],
      ['mazo', 'Constelación', 'Levanta todas las cartas de una baraja.', 30, () => si(BARAJAS.some(b => vistas(b.id) === MAZOS[b.id].length))],
      ['puro', 'Lente sin polvo', 'Acierta todas las cartas de una baraja.', 60, () => si(BARAJAS.some(b => acertadas(b) === MAZOS[b.id].length))],
      ['duro', 'No se ve a simple vista', `Acierta diez cartas de «${NIVELES[4]}».`, 30, () => [BARAJAS.reduce((s, b) => s + Object.entries(G.cartas[b.id] || {}).filter(([i, r]) => r === 2 && MAZOS[b.id][i].n === 5).length, 0), 10]],
    ]],
    ['El examen', [
      ['ex1', 'Se abre el turno', 'Termina un examen.', 10, () => si(q_().ex || Object.keys(G.notas || {}).length)],
      ['vitor', 'Te pintan el vítor', 'Saca un 9 o más, con diez preguntas o más.', 30, () => si(q_().no >= 9)],
      ['diez', 'Ni un borrón', 'Saca un 10, con diez preguntas o más.', 50, () => si(q_().no >= 10)],
      ['cuarenta', 'Se acaba la tinta', 'Aprueba un examen de cuarenta preguntas.', 40, () => si(q_().lar)],
      ['resta', 'Sin red', 'Aprueba uno en el que los fallos resten.', 30, () => si(q_().res)],
      ['duros', 'Convocatoria extraordinaria', 'Aprueba uno con la dificultad «De examen».', 40, () => si(q_().dif)],
      ['rana', 'La leyenda era verdad', 'Encuentra la rana en la fachada y aprueba.', 30, () => si(q_().ran)],
      ['primero', 'Primero, limpio', 'Aprueba un examen de cada asignatura de primero.', 50, () => curso('primero')],
      ['segundo', 'Segundo, limpio', 'Aprueba un examen de cada asignatura de segundo.', 50, () => curso('segundo')],
    ]],
    ['La ruleta', [
      ['ru1', 'La plaza es vuestra', 'Termina una partida.', 10, () => si(q_().ru)],
      ['hueso', 'Hueso duro', 'Ganadle a la calavera.', 30, () => si(q_().cal)],
      ['oscuras', 'A oscuras', 'Ganadle a la calavera sin que encienda ni una estrella.', 50, () => si(q_().osc)],
      ['siete', 'Los siete', 'Termina una partida a siete medallones.', 30, () => si(q_().sie)],
      ['corro', 'Corrillo en la plaza', 'Termina una partida de cinco jugadores o más.', 20, () => si(q_().cor)],
    ]],
    ['El gran salto', [
      ['sa1', 'Despegue', 'Completa un salto.', 10, () => si(q_().sa || S_().veces)],
      ['oro', 'De ahí sale el oro', 'Responde con una kilonova.', 20, () => si(q_().ki)],
      ['vuelo', 'Vuelo sin escalas', 'Completa un salto con las siete respuestas válidas.', 30, () => si(q_().val)],
      ['proxima', 'Próxima parada', 'Llega a Próxima Centauri (415 puntos).', 40, () => si(max(q_().mx || 0, S_().mejor || 0) >= 415)],
      ['andro', 'Vecinos de galaxia', 'Llega a Andrómeda (581 puntos).', 70, () => si(max(q_().mx || 0, S_().mejor || 0) >= 581)],
      ['r3', 'Tres noches seguidas', 'Haz el salto tres días seguidos.', 20, () => [max(q_().rac || 0, S_().racha || 0), 3]],
      ['r7', 'Una semana sin nubes', 'Haz el salto siete días seguidos.', 40, () => [max(q_().rac || 0, S_().racha || 0), 7]],
      ['r30', 'De guardia en el observatorio', 'Haz el salto treinta días seguidos.', 80, () => [max(q_().rac || 0, S_().racha || 0), 30]],
    ]],
    ['El duelo', [
      ['du1', 'En guardia', 'Juega tu parte de un duelo.', 10, () => si(q_().du)],
      ['dug', 'Cita al alba', 'Gana un duelo por enlace.', 30, () => si(q_().dua)],
      ['du5', 'Golpe de gracia', 'Da con una respuesta de 5 puntos.', 20, () => si(q_().duk)],
      ['dum', 'Sin tomar aire', 'Suma 30 puntos en un solo asalto.', 40, () => [q_().dum || 0, 30]],
      ['dup', 'El mozo del ciego', 'Pierde un duelo. El Lazarillo también aprendió aquí, de una calabazada contra el toro.', 10, () => si(q_().dup)],
      ['dud', 'Amo del puente', 'Gana diez duelos.', 50, () => [q_().dug || 0, 10]],
    ]],
    ['Los personajes', [
      ['deseo', 'Se cumple', 'Saca a tu primer personaje de la máquina.', 10, () => si(C().s.length)],
      ['ayuda', 'Con un poco de ayuda', 'Usa los poderes diez veces.', 20, () => [q_().pod || 0, 10]],
      ['reparto', 'Reparto coral', 'Juega con diez personajes distintos.', 30, () => [Object.keys(q_().con || {}).length, 10]],
    ]],
  ];
  const TODOS_ = LOGROS.flatMap(([, L]) => L);

  // ---- los avisos: caen de arriba, de uno en uno, y se van solos
  const cola = []; let hay = null;
  function avisa(t, n, d) { cola.push({ t, n, d }); if (!hay) setTimeout(saca, 300); }
  function saca() {
    if (hay || !cola.length || document.hidden && cola.length < 9) return; if (cola.length > 4) { const r = cola.splice(3); cola.push({ t: `Y ${r.length} más`, n: r.reduce((s, x) => s + (x.n || 0), 0) }); }
    const { t, n, d } = cola.shift(), e = hay = crea('div', 'caeAviso', `${Perseida(3)}<p><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</p>${n ? `<em>+${n}</em>` : ''}`); e.setAttribute('role', 'status'); (arriba() || document.body).append(e); Sonido.toca('fugaz', { vol: 1 });
    const fin = () => { e.remove(); hay = null; setTimeout(saca, 140); }; if (calma.matches) return void setTimeout(fin, 3200);
    e.animate([{ transform: 'translate(-50%, -130%)', opacity: 0 }, { transform: 'translate(-50%, 6px)', opacity: 1, offset: .11 }, { transform: 'translate(-50%, 0)', opacity: 1, offset: .16 }, { transform: 'translate(-50%, 0)', opacity: 1, offset: .9 }, { transform: 'translate(-50%, -130%)', opacity: 0 }], { duration: 3300, easing: 'ease-out', fill: 'both' }).finished.then(fin, fin);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) saca(); });

  // la perseida de una carta es tan poca cosa que no merece un aviso: sale del botón y se pierde hacia arriba
  function chispa(b, n) { if (!b || calma.matches) return; const r = b.getBoundingClientRect(), e = crea('i', 'chispa', `${Perseida(2)}+${n}`); e.style.left = r.left + r.width / 2 + 'px'; e.style.top = r.top + 'px'; document.body.append(e); try { e.popover = 'manual'; e.showPopover(); } catch { /* sin capa de arriba: se ve al cerrarse la carta */ } e.animate([{ transform: 'translate(-50%, 0)', opacity: 0 }, { transform: 'translate(-50%, -26px)', opacity: 1, offset: .2 }, { transform: 'translate(-50%, -44px)', opacity: 1, offset: .7 }, { transform: 'translate(-50%, -66px)', opacity: 0 }], { duration: 1150, easing: 'ease-out' }).finished.finally(() => e.remove()); }
  // ---- se cobra: lo que se acaba de ganar, los logros que se cumplan con ello y, si llega para un deseo, se dice
  function cobra(n = 0, t = '', d = '', antes = saldo()) {
    const c = C(); if (n > 0) { suma(n); if (t) avisa(t, n, d); }
    for (const [id, nom, , pre, f] of TODOS_) { if (c.l[id]) continue; const [a, b] = f(); if (a >= b) { c.l[id] = 1; avisa(nom, pre, 'Logro conseguido'); } }
    const s = saldo(); if (faltan().length && floor(s / PRECIO) > floor(antes / PRECIO) && antes < PRECIO && pag !== 'cielo') avisa('Ya puedes pedir un deseo', 0, 'La máquina te espera en «El cielo de Salamanca»'); graba(); marca();
  }
  const marca = () => { const da = saldo() >= PRECIO && faltan().length > 0; document.querySelectorAll('[data-saldo]').forEach(e => { e.classList.toggle('da', da); e.innerHTML = `${Perseida(e.dataset.saldo || 2)}<b>${saldo()}</b>`; e.setAttribute('aria-label', `${e.dataset.dice || 'Tienes'} ${por(saldo())}`); }); };
  // cartas levantadas por primera vez: una perseida cada una, y empezar de nuevo una baraja no vuelve a pagar
  const cuentaCartas = () => { const c = C(); let n = 0; for (const b of BARAJAS) { const v = vistas(b.id), m = c.m[b.id] || 0; if (v > m) { n += v - m; c.m[b.id] = v; } } return n; };
  const con = (id, pod) => { const c = q_(); if (id) (c.con ??= {})[id] = 1; c.pod = (c.pod || 0) + (pod || 0); };
  const Gana = {
    carta(b) { const antes = saldo(), n = cuentaCartas(); if (n) chispa(b, n); cobra(0, '', '', antes); },
    examen({ a, red, T, k, sab, pod, comodin }) { const c = q_(), ap = red >= 5, p = red >= 9 ? 10 : red >= 7 ? 5 : ap ? 3 : 0; c.ex = (c.ex || 0) + 1; if (T >= 10) c.no = max(c.no || 0, red); if (ap && T >= 40) c.lar = 1; if (ap && k.resta) c.res = 1; if (ap && k.niv === 3) c.dif = 1; if (ap && comodin) c.ran = 1; con(sab, pod?.usos); cobra(a + p, 'El examen', a || p ? `${num_(a, 'acierto', 'aciertos')}${p ? ` y ${p} de propina por la nota` : ''}` : ''); },
    ruleta(S) { const c = q_(), m = min(30, 2 * (S.modo === 'equipo' ? S.med.length : S.J.reduce((s, j) => s + j.med.length, 0))); c.ru = (c.ru || 0) + 1; if (S.modo === 'equipo' && S.fin) { c.cal = 1; if (!S.fallos) c.osc = 1; } if (S.meta >= 7) c.sie = 1; if (S.J.length >= 5) c.cor = 1; S.J.forEach(j => con(j.sab, j.pod?.usos)); cobra(m, 'La ruleta', 'Dos por cada medallón de la plaza'); },
    salto({ r, dia, sab, t }) { const c = q_(), n = floor(t / 50) + (dia ? 10 : 0); c.sa = (c.sa || 0) + 1; c.mx = max(c.mx || 0, t); c.rac = max(c.rac || 0, S_().racha || 0); if (r.some(x => x.i !== null && x.k === 4)) c.ki = 1; if (r.length >= 7 && r.every(x => x.i !== null)) c.val = 1; con(sab, r.filter(x => x.s).length); cobra(n, 'El gran salto', dia ? `Una por cada 50 puntos y 10 por el salto del día` : 'Una por cada 50 puntos'); },
    // la parte de cada uno se cobra al jugarla; ganar, al ver el combate
    duelo({ n, mejor, cinco, sab }) { const c = q_(), p = min(15, floor(n / 4)); c.du = (c.du || 0) + 1; c.dum = max(c.dum || 0, mejor); if (cinco) c.duk = 1; con(sab); cobra(p, 'El duelo', 'Una por cada cuatro puntos, hasta quince'); },
    dueloFin({ g, amigo }) { const c = q_(); if (g > 0) { c.dug = (c.dug || 0) + 1; if (amigo) c.dua = 1; } if (g < 0) c.dup = 1; cobra(g > 0 ? 5 : 0, 'Duelo ganado', 'El toro invita'); },
  };
  // al abrir el juego: lo que ya se hubiera jugado también cuenta
  function alDia() { const c = C(), nuevo = !c.v; c.s = [...new Set(c.s)].filter(id => PISTAS[id]); if (!tiene(G.sab)) G.sab = 'einstein'; const antes = ganado(); cuentaCartas(); if (nuevo) { for (const [id, , , , f] of TODOS_) { const [a, b] = f(); if (a >= b) c.l[id] = 1; } c.v = 1; const g = ganado() - antes; if (g) avisa('Por lo que ya habías jugado', g, 'Son perseidas. Con 50 se pide un deseo'); } graba(); marca(); }

  // ---- la máquina. Medidas en casillas, desde su esquina de arriba a la izquierda
  const MX = 62, MY = 60, MR = 45, CR = 7.4, SUELO = 87, st = { fase: 'quieta', t0: 0, B: [], id: null, col: 0 }; let caja = { x: 0, y: 0 };
  const llena = () => { const r = dado(19), n = faltan().length + (st.id && st.fase !== 'espera' && st.fase !== 'cae' ? 1 : 0); st.B = rango(n, i => ({ x: MX + (r() - .5) * 60, y: 30 + r() * 40, u: 0, v: 0, a: r() * TAU, c: i % 5 })); for (let i = 0; i < 420; i++) paso(1 / 60, 0); };
  function paso(dt, k) {
    const B = st.B; for (const b of B) { b.v += 260 * dt; if (k) { b.u += ((MY + 8 - b.y) * 9 + (Math.random() - .5) * 900) * dt * k; b.v += ((b.x - MX) * 9 - 420 * Math.random()) * dt * k; } b.x += b.u * dt; b.y += b.v * dt; b.a += b.u / CR * dt; b.u *= .992; b.v *= .996; }
    for (let q = 0; q < 5; q++) {
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], x = b.x - a.x, y = b.y - a.y, d = hypot(x, y) || .01, s = 2 * CR - d; if (s <= 0) continue; const m = x / d, n = y / d; a.x -= m * s / 2; a.y -= n * s / 2; b.x += m * s / 2; b.y += n * s / 2; const w = (b.u - a.u) * m + (b.v - a.v) * n; if (w < 0) { const e = w * .62; a.u += e * m; a.v += e * n; b.u -= e * m; b.v -= e * n; } }
      for (const b of B) { const L = MR - CR; if (b.y > SUELO - CR) { b.y = SUELO - CR; if (b.v > 0) b.v *= -.28; b.u *= .97; } if (b.y > MY) { if (abs(b.x - MX) > L) { b.x = MX + sign(b.x - MX) * L; b.u *= -.4; } } else { const x = b.x - MX, y = b.y - MY, d = hypot(x, y); if (d > L) { const m = x / d, n = y / d, w = b.u * m + b.v * n; b.x = MX + m * L; b.y = MY + n * L; if (w > 0) { b.u -= 1.4 * w * m; b.v -= 1.4 * w * n; } } } }
    }
  }
  const N35 = { 0: '####.##.##.####', 1: '.#..#..#..#..#.', 2: '###..#####..###', 3: '###..####..####', 4: '#.##.####..#..#', 5: '####..###..####', 6: '####..####.####', 7: '###..#..#..#..#', 8: '####.#####.####', 9: '####.####..####' };
  const capsula = (g, c, a, x, y) => { const p = PZ.capsulas, i = Arte.L.deseos, k = ((round(a / (PI / 4)) % 8) + 8) % 8; if (i) g.drawImage(i, p[1] + k * 16, p[2] + c * 16, 15, 15, round(x - 7.5), round(y - 7.5), 15, 15); };
  // tiempos de cada parte, en segundos: suben las perseidas, gira la manivela y cae la cápsula
  const T1 = 1.05, T2 = T1 + 1.45, T3 = T2 + 1.15;
  Vistas.V.deseos = { arte: ['deseos', 'espacio', 'cielo', 'sierra', 'ciudad', 'rana', 'elenco'], cada: 30, z: (w, h) => max(1, min(Pincel.px(), floor(min(h / 204, w / 170) * 2) / 2)), mide(K) { caja = { x: round((K.W - 124) / 2), y: K.H - 12 - 190 }; if (!st.B.length && faltan().length) llena(); }, f(K) {
    const { g, W, H, t } = K, y0 = H - 12, F = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(round(x), round(y), w, h); }, luz = (c, x, y, r, a) => { for (const [k, q] of [[1, .28], [.72, .4], [.46, .6]]) { g.fillStyle = al(c, a * q); const R = round(r * k); for (let j = -R; j <= R; j++) { const w = round(sqrt(R * R - j * j)); g.fillRect(round(x) - w, round(y) + j, 2 * w, 1); } } };
    K.fijo(() => {      // la noche de la portada, con Salamanca a lo lejos y a oscuras para que mande la máquina
      const k = K.g, x0 = lim(400 - round(W / 2), 0, max(0, 640 - W)), an = (n, y) => { Arte.pon(k, n, -x0, y); if (W + x0 > 640) { k.save(); k.translate(1280 - x0, 0); k.scale(-1, 1); Arte.pon(k, n, 0, y); k.restore(); } }; k.fillStyle = '#0a1030'; k.fillRect(0, 0, W, H); an('cielo', y0 - 392); an('sierra', y0 - 118); an('ciudad', y0 - 182); k.fillStyle = 'rgba(10,12,48,.62)'; k.fillRect(0, 0, W, y0); K.suelo(y0, ['#2b1f4e', '#33245a', '#3d2a62', '#231a44'], '#8f6f9a'); });
    K.titila(18, y0 - 90, 7); let e = t - st.t0, f = st.fase; const X = caja.x + (f === 'gira' && !calma.matches && floor(t * 22) % 3 === 0 ? (floor(t * 22) % 2 ? 1 : -1) : 0), Y = caja.y;
    if (f === 'pide' && e >= T1) f = fase('gira'); if (f === 'gira' && e >= T2) f = fase('cae'); if (f === 'cae' && e >= T3) f = fase('espera');
    // las cápsulas se mueven a su paso, vaya la pantalla como vaya
    if (!calma.matches) { const gira = f === 'gira' ? sin(lim((e - T1) / (T2 - T1), 0, 1) * PI) : 0; let q = min(.1, t - (st.tp ?? t)); while (q > 0) { paso(1 / 60, gira); q -= 1 / 60; } } st.tp = t;
    luz('#6a7be0', X + MX, Y + 56, 66 + 2 * sin(t * 1.3), .16); luz('#ffcf7a', X + MX, Y + 130, 60, .07); g.fillStyle = 'rgba(6,5,26,.5)'; g.fillRect(X - 4, y0 - 1, 132, 4); g.fillRect(X + 4, y0 + 3, 116, 2);
    Arte.pon(g, 'maquina', X, Y); for (const b of st.B) capsula(g, b.c, b.a, X + b.x, Y + b.y); Arte.pon(g, 'vidrio', X, Y);
    // la estrella de la cúpula, la ventanilla con las que quedan y la ranura, que late si hay para otra
    { const m = .5 + .5 * sin(t * 2.1); if (m > .8) { F('#ffffff', X + MX - 3, Y + 8, 7); F('#ffffff', X + MX, Y + 5, 1, 7); } } const n = String(faltan().length); [...n].forEach((c, j) => { for (let i = 0; i < 15; i++) if (N35[c][i] === '#') F(faltan().length ? '#8fe0ff' : '#ffd98c', X + 90 - n.length * 2 + j * 4 + i % 3, Y + 126 + floor(i / 3)); });
    if (saldo() >= PRECIO && f === 'quieta' && faltan().length) luz('#ffd98c', X + 34, Y + 129, 8 + 2 * sin(t * 3), .5);
    { const a = f === 'gira' ? suave((e - T1) / (T2 - T1)) * TAU * 2 : 0, k = round(a / (PI / 8)) % 16, p = PZ.manivela; if (Arte.L.deseos) g.drawImage(Arte.L.deseos, p[1] + k % 8 * 36, p[2] + floor(k / 8) * 36, 35, 35, X + MX - 18, Y + 129 - 18, 35, 35); }
    // las perseidas que pagan el deseo caen del cielo a la ranura
    if (f === 'pide') for (let i = 0; i < 16; i++) { const u = (e - i * .045) / .34, d = hash_(i) * 1.6 - .8, x1 = X + 34, y1 = Y + 129, x0 = x1 + d * W * .55 + 20, a0 = -10 - hash_(i + 40) * 30; if (u > 0 && u < 1) for (let j = 0; j < 13; j++) { const v = u * u - j * .022; if (v < 0) break; F(j < 1 ? '#ffffff' : j < 5 ? '#ffe9a8' : j < 9 ? '#a9c4ff' : '#5f78d0', mez(x0, x1, v), mez(a0, y1, v), j < 4 ? 2 : 1, j < 4 ? 2 : 1); } if (u >= 1 && u < 1.5) luz('#ffe9a8', x1, y1, 11 * (1.5 - u) * 2, .7); }
    // la que sale: asoma por la boca, bota en los escalones y se queda delante
    if (st.id && (f === 'cae' || f === 'espera')) {
      const u = f === 'espera' ? 9 : e - T2, S = [[0, MX, 158], [.26, MX, 171.5], [.52, MX + 13, 171.5], [.78, MX + 25, 178.5], [.96, MX + 33, 189], [1.1, MX + 37, 189]], A = [0, 5, 9, 5, 0]; let x = S[5][1], y = S[5][2]; for (let i = 0; i < 5; i++) if (u < S[i + 1][0]) { const v = (u - S[i][0]) / (S[i + 1][0] - S[i][0]); x = mez(S[i][1], S[i + 1][1], v); y = mez(S[i][2], S[i + 1][2], v * v) - A[i] * 4 * v * (1 - v); break; }
      const tb = f === 'espera' && t % 1.5 < .4 ? round(sin(t * 46) * 1.2) : 0; if (f === 'espera') { luz('#fff0b8', X + x, Y + y - 1, 15 + 3 * sin(t * 4), .5); for (let i = 0; i < 4; i++) { const v = (t * .8 + i / 4) % 1; F(i % 2 ? '#ffffff' : '#ffe08a', X + x + sin(i * 2.4 + t) * 13, Y + y - 4 - v * 22); } }
      g.save(); if (u < .26) { g.beginPath(); g.rect(X + MX - 14, Y + 153, 28, 20); g.clip(); } capsula(g, st.col, x / CR * 1.2, X + x + tb, Y + y); g.restore();
    }
    Arte.sabio(g, G.sab, Arte.cuadro(f === 'espera' ? 'celebra' : f === 'gira' ? 'numero' : '', t), max(-9, X - 38), y0 - 29); K.rana(min(W - 27, X + 126), y0 - 39, 3);
  }, toca(x, y) { if (st.fase === 'espera') { abre(); return true; } return false; } };
  const hash_ = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - floor(x); };
  function fase(f) { st.fase = f; if (f === 'gira') Sonido.toca('manivela'); if (f === 'cae') { Sonido.toca('rueda', { en: .1 }); st.B.splice(max(0, st.B.findIndex(b => b.c === st.col)), 1); } pinta(); if (f === 'espera') $('ciPide').focus({ preventScroll: true }); return f; }
  // un deseo: se decide y se guarda antes de que gire nada, así que cerrar a medias no hace perder ni ganar
  function pide() {
    if (st.fase === 'espera') return abre(); if (st.fase !== 'quieta' || saldo() < PRECIO || !faltan().length) return; const L = faltan(), id = L[floor(Math.random() * L.length)], c = C(); st.id = id; st.col = SABIOS[id].i % 5; if (!st.B.some(b => b.c === st.col) && st.B.length) st.col = st.B[floor(Math.random() * st.B.length)].c;
    c.s.push(id); c.p = id; graba(); marca(); if (calma.matches) { st.B.pop(); fase('espera'); return; } Sonido.toca('pide'); st.fase = 'pide'; st.t0 = st.tp ?? 1; pinta();
  }
  function pinta() {
    const b = $('ciPide'), n = faltan().length, s = saldo(), f = st.fase, q = $('ciDice'), ya = n === 0 && f === 'quieta'; b.disabled = f === 'quieta' ? s < PRECIO || !n : f !== 'espera'; b.hidden = ya; b.innerHTML = f === 'espera' ? 'Abrir la cápsula' : f === 'quieta' ? `Pedir un deseo ${Perseida(2)} ${PRECIO}` : 'Piensa en alguien…'; Pincel.pinta(b, b.disabled ? 'losa:apagada' : 'losa:elegida'); if (calma.matches && pag === 'cielo') Vistas.pon($('vCielo'), 'deseos', {});      // sin animaciones, la escena se pinta una vez por cambio
    q.textContent = f !== 'quieta' ? '' : ya ? 'Ya están todos fuera. La rana se ha quedado con la máquina para guardar moscas.' : s < PRECIO ? `Te ${PRECIO - s === 1 ? 'falta una perseida' : `faltan ${PRECIO - s} perseidas`} para el próximo deseo.` : `${n === 1 ? 'Queda uno' : `Quedan ${n}`} dentro. Todos salen con la misma probabilidad y ninguno se repite.`;
  }
  // ---- la cápsula se abre
  function abre() { const id = st.id || C().p; if (!id) return; const c = C(); delete c.p; graba(); revela(id, st.col); st.id = null; st.fase = 'quieta'; pinta(); gradas(); setTimeout(() => cobra(), calma.matches ? 0 : 3400); }
  let re = 0; const luzDe = id => Elenco.claro(PODERES[id].c);
  function revela(id, col, ya) {
    const d = $('revela'), s = SABIOS[id], q = PODERES[id], cv = $('reLuz'), z = Pincel.px(); cancelAnimationFrame(re); d.style.setProperty('--c', luzDe(id)); $('reNombre').textContent = s.n; $('reFechas').textContent = s.f; $('reDon').textContent = q.n; $('reHace').textContent = q.p; $('reFrase').textContent = DICEN[id]; $('reJuega').textContent = G.sab === id ? `Ya juegas con ${s.corto}` : `Jugar con ${s.corto}`; $('reJuega').disabled = G.sab === id;
    $('reJuega').onclick = () => { G.sab = id; graba(); miSabio(); d.close(); }; $('rePoder').onclick = () => Ensayo.abre(id); const T = $('reTexto'); if (!d.open) d.showModal(); Sonido.baja(false); Pincel.todo(d); $('rePapel').scrollTop = 0; const W = cv.width = ceil(innerWidth / z), H = cv.height = ceil(innerHeight / z), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; cv.style.width = cv.style.height = '100%';
    const sit = () => { const r = $('reHueco').getBoundingClientRect(); return [round((r.left + r.width / 2) / z), round((r.top + r.height) / z), max(2, min(floor(r.height / z / 32), floor((r.width + 40) / z / 42)))]; }, P = rango(70, i => ({ a: hash_(i) * TAU, v: 40 + hash_(i + 99) * 150, c: i % 4 })), [c1, c2] = [q.c, luzDe(id)], som = document.createElement('canvas'); som.width = 41; som.height = 32; let t0 = 0, son = 0;
    const AB = ya ? -9 : .75, dibuja = t => {
      const [X, Y, k] = sit(), cy = Y - 15 * k; g.fillStyle = '#080c2a'; g.fillRect(0, 0, W, H); const u = t - AB, L = u < 0 ? 0 : min(1, u / .3);
      // el resplandor, a rayos de casillas que giran despacio
      if (L) for (let y = 0; y < H; y++) for (let x = -(y % 2); x < W; x += 2) { const dx = x - X, dy = (y - cy) * 1.05, r = hypot(dx, dy); if (r > max(W, H) * 1.1 * L) continue; const a = atan2(dy, dx) + t * .12, s = sin(a * 9) + .35 * sin(a * 17 + 2), v = (s > .25 ? .34 : .13) * (1 - r / (max(W, H) * .8)) + .5 * exp(-r / (17 * k)); if (v < .012) continue; g.fillStyle = al(r < 13 * k ? '#ffffff' : c1, min(.9, v)); g.fillRect(x, y, 2, 1); }
      for (let i = 0; i < 46; i++) { const m = .5 + .5 * sin(t * (1 + hash_(i)) + i); if (m < .4) continue; g.fillStyle = al(i % 3 ? '#ffffff' : c2, m * .8); g.fillRect(floor(hash_(i + 7) * W), floor(hash_(i + 31) * H), 1, 1); }
      const p = PZ.mitades, img = Arte.L.deseos; if (img && u < .8 && !ya) { const w = u < 0 ? (t > .2 ? round(sin(t * 60) * (1 + t * 2)) : 0) : 0, ab = max(0, u), arr = ab * 150 + ab * ab * 240, S = k >= 3 ? 2 : 1, x = X - 31 * S + w, yo = cy + 4 * S; g.globalAlpha = 1 - lim((u - .4) / .35, 0, 1); g.drawImage(img, p[1] + col * 64, p[2] + 43, 63, 42, x, yo - 10 * S + arr, 63 * S, 42 * S); g.drawImage(img, p[1] + col * 64, p[2], 63, 42, x - ab * 30, yo - 32 * S - arr, 63 * S, 42 * S); g.globalAlpha = 1; }
      if (u > 0) { const s = min(1, u / .34), e = max(1, round(k * (1 - (1 - s) ** 3))), f = Arte.cuadro(u < 2.2 ? 'celebra' : 'numero', u), i = Arte.L.elenco, sy = SABIOS[id].i * 32; if (i) { const x = X - round(20.5 * e), y = round(mez(cy + 14 * e, Y, s)) - 31 * e, q = som.getContext('2d'); q.clearRect(0, 0, 41, 32); q.globalCompositeOperation = 'source-over'; q.drawImage(i, f * 41, sy, 41, 32, 0, 0, 41, 32); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, 41, 32); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(som, x + a, y + b, 41 * e, 32 * e); g.drawImage(i, f * 41, sy, 41, 32, x, y, 41 * e, 32 * e); if (u < .55) { g.globalAlpha = 1 - lim((u - .25) / .3, 0, 1); g.drawImage(som, x, y, 41 * e, 32 * e); g.globalAlpha = 1; } }
        if (u < 1.6) for (const o of P) { const r = o.v * (1 - exp(-u * 2.6)), x = X + cos(o.a) * r, y = cy + sin(o.a) * r * .9 + 34 * u * u; g.globalAlpha = 1 - u / 1.6; g.fillStyle = ['#ffffff', '#ffe08a', c1, c2][o.c]; g.fillRect(round(x), round(y), o.c ? 1 : 2, o.c ? 1 : 2); } g.globalAlpha = 1; }
    };
    const muestra = () => { T.style.opacity = 1; }; if (calma.matches || ya) { muestra(); Sonido.toca(id, { espera: 900 }); dibuja(AB + 2.4); if (calma.matches) return; } else { T.style.opacity = 0; Sonido.toca('tic', { tono: .8 }); }
    const anda = ms => { if (!d.open) return; re = requestAnimationFrame(anda); t0 ||= ms; const t = (ms - t0) / 1000 + (ya ? AB + 2.4 : 0); if (!ya) { if (son === 0 && t > AB - .06) { son = 1; Sonido.toca('desvela'); } if (son === 1 && t > AB + .55) { son = 2; T.style.opacity = 1; T.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); } if (son === 2 && t > AB + 1.5) { son = 3; Sonido.toca(id); } } if (ms - (anda.p || 0) < 33) return; anda.p = ms; dibuja(t); }; re = requestAnimationFrame(anda);
  }
  $('reCierra').onclick = () => $('revela').close(); $('revela').addEventListener('close', () => { cancelAnimationFrame(re); if (pag === 'cielo') { pinta(); if (!$('ciPide').disabled) $('ciPide').focus({ preventScroll: true }); } });

  // ---- la página
  const pista = id => tiene(id) ? '' : `«${PISTAS[id].slice(0, -1)}» (${SABIOS[id].f}).`;
  const gradas = () => { Elenco.gradas($('ciGradas'), id => { if (tiene(id)) return revela(id, 0, true); Sonido.toca('madera', { vol: .6 }); const p = $('ciPista'); p.textContent = pista(id); p.hidden = false; Elenco.marca($('ciGradas'), id); }, [['Los dieciséis que faltaban', LLEGAN]]); Elenco.marca($('ciGradas'), null); const n = LLEGAN.length - faltan().length; $('ciVan').textContent = n === LLEGAN.length ? 'Los tienes a todos.' : `Llevas ${n} de ${LLEGAN.length}. Toca una silueta y te doy una pista.`; };
  function logros(Z) {                                                            // la lista, con lo que lleva cada uno
    const c = C(); Z.innerHTML = LOGROS.map(([t, L]) => `<section><h3>${t}</h3><ul>${L.map(([id, n, d, p, f]) => { const [a, b] = f(), ok = c.l[id]; return `<li class="${ok ? 'hecho' : ''}"><i>${Icono(ok ? 'si' : 'candado', 2)}</i><div><b>${n}</b><span>${d}</span>${!ok && b > 1 ? `<span class="barra" role="img" aria-label="${min(a, b)} de ${b}"><i style="width:${min(100, a / b * 100)}%"></i></span><small>${min(a, b)} de ${b}</small>` : ''}</div><em>${Perseida(1.5)}${p}</em></li>`; }).join('')}</ul></section>`).join('');
  }
  const van = () => [Object.keys(C().l).length, TODOS_.length];
  function entra() { const c = C(); if (st.fase !== 'espera') { st.fase = 'quieta'; st.id = null; } if (c.p && PISTAS[c.p]) { st.id = c.p; st.col = SABIOS[c.p].i % 5; st.fase = 'espera'; } if (st.B.length !== faltan().length) llena(); $('ciPide').onclick = pide; pinta(); gradas(); marca(); const [a, b] = van(); $('ciLogros').textContent = `Ver los logros (${a} de ${b})`; Vistas.pon($('vCielo'), 'deseos', {}); Pincel.todo($('cielo')); }
  $('vCielo').onclick = e => { if (!Vistas.toca(e, $('vCielo')) && st.fase === 'quieta' && !$('ciPide').disabled) { const [x, y] = Vistas.lugar(e, $('vCielo')); if (abs(x - caja.x - MX) < 20 && abs(y - caja.y - 129) < 20) pide(); } };
  addEventListener('resize', () => { if (!$('cielo').hidden) gradas(); });
  function sale() { Vistas.para(); if ($('revela').open) $('revela').close(); if (st.fase !== 'espera') { st.fase = 'quieta'; st.id = null; } st.tp = undefined; Ensayo.cierra(); }

  // ---- juntar dos partidas sin contar nada dos veces
  function junta(a, b) {
    const c = { t: { ...a.t }, s: [...new Set([...a.s || [], ...b.s || []])], l: { ...a.l, ...b.l }, c: { ...a.c }, m: { ...a.m }, v: 1 }; for (const k in b.t) c.t[k] = max(c.t[k] || 0, b.t[k]); for (const k in b.m) c.m[k] = max(c.m[k] || 0, b.m[k]); for (const k in b.c) c.c[k] = typeof b.c[k] === 'object' ? { ...c.c[k], ...b.c[k] } : max(c.c[k] || 0, b.c[k]); if (a.p || b.p) c.p = a.p || b.p; return c;
  }
  return { entra, sale, tiene, faltan, saldo, ganado, gana: Gana, cobra, alDia, marca, logros, van, junta, pista, PRECIO, LLEGAN, get _() { return { st, C, TODOS_, avisa, revela, T3 }; } };
})();
