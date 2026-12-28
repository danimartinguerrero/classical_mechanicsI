// El gran salto: siete preguntas al día. Cuanto más rara es la respuesta, más alto salta la rana.
const Salto = (() => {
  const PTS = [10, 30, 60, 85, 100, 0], ASTRO = ['Enana roja', 'Gigante roja', 'Púlsar', 'Magnetar', 'Kilonova', 'Materia oscura'], BOLA = ['🔴', '🟠', '🔵', '🟣', '🟡', '⚫'], TOPE = 25, DIA1 = Date.UTC(2026, 11, 28), CADA = [0, 0, 1, 0, 1, 0, 1];
  const DE = { edo: 'Ecuación', matrices: 'Matriz', ondas: 'Onda', energias: 'Energía', fuerzas: 'Fuerza', coordenadas: 'Coordenadas', funciones: 'Función', teoremas: 'Teorema', curvas: 'Curva', metodos: 'Método', efectos: 'Efecto', procesos: 'Proceso', ramas: 'Física', paradojas: 'Paradoja', experimentos: 'Experimento', operadores: 'Operador', simbolos: 'Símbolo' };
  const lindo = (c, n) => DE[c.id] && /^(De|Del|A|Al|En|Con|Por|Sin) /.test(n) ? `${DE[c.id]} ${n[0].toLowerCase()}${n.slice(1)}` : n;
  const punto = s => esc(s.trim()).replace(/([^.!?…])$/, '$1.');
  const LADO = matchMedia('(min-width: 960px), (min-width: 640px) and (max-height: 520px)');
  let X = null, fase = '', cargado = null, vuelo = null, tic = 0, dudas = null, obs = null, cuenta = 0;
  const datos = () => cargado ??= typeof SALTO !== 'undefined' ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'datos/salto.js'; s.onload = ok; s.onerror = () => { cargado = null; no(new Error('sin preguntas')); }; document.head.append(s); });
  const hoy = () => { const d = new Date(); return max(1, round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DIA1) / 864e5) + 1); };
  const total = r => r.reduce((a, x) => a + PTS[x.k], 0), S_ = () => G.salto ??= {};

  // las siete del día: ciclos de ocho días sin repetir, y al menos cinco días entre dos veces de la misma
  function delDia(n) {
    const c = floor((n - 1) / 8), j = (n - 1) % 8, D = [];
    for (const [g, m, s] of [['g', 4, 1], ['t', 3, 2]]) { const B = Object.keys(SALTO).filter(k => SALTO[k].g === g), h = B.length / 2, q = j < 4 ? B.slice(0, h) : B.slice(h); D.push(baraja(q, dado(c * 197 + s * 13 + (j < 4 ? 1 : 2))).slice(j % 4 * m, j % 4 * m + m)); }
    return CADA.map(k => D[k].shift());
  }

  // ---- qué se ve en cada momento, y en qué hueco cabe la rana
  const pasa = f => { fase = f; for (const [k, id] of [['entrada', 'saEntrada'], ['juego', 'saJuego'], ['fin', 'saFin']]) $(id).hidden = k !== f; $('salto').dataset.fase = f; $('saTitulo').hidden = f === 'juego'; $('saLleva').hidden = f !== 'juego'; scrollTo(0, 0); if (!calma.matches) $({ entrada: 'saEntrada', juego: 'saJuego', fin: 'saFin' }[f]).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); encuadra(); };
  function encuadra() {
    if (!fase) return; const vv = window.visualViewport, alto = vv ? min(innerHeight, vv.height + vv.offsetTop) : innerHeight, cab = document.querySelector('#salto .alto').offsetHeight, b = i => $(i).getBoundingClientRect();
    if (LADO.matches) { const z = b({ entrada: 'saPrimera', juego: 'saMarco', fin: 'saNota' }[fase]); return Subida.marco(cab, innerHeight, (z.right + innerWidth) / 2); }
    if (fase === 'entrada') return Subida.marco(cab + 10 + $('saPresenta').offsetHeight, innerHeight - 44); if (fase === 'fin') return Subida.marco(cab, cab + $('saHueco').offsetHeight);
    const arriba = cab + 10 + ($('saTarjeta').hidden ? $('saCartel').offsetHeight : $('saTarjeta').offsetHeight), abajo = $('saPie').hidden ? alto : innerHeight - $('saPie').offsetHeight; Subida.marco(arriba, abajo - arriba < 150 && alto < innerHeight ? innerHeight : abajo);
  }
  const falta = () => { const d = new Date(), m = ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4), h = floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };

  // ---- la entrada
  function entrada() {
    para(); X = null; pasa('entrada'); const s = S_(), n = hoy(), hecho = s.fin && s.fin.n === n, medio = s.en && s.en.n === n && s.en.r.length < 7, d = new Date(); Subida.E.modo = ''; Subida.ve(hecho ? total(s.fin.r) : medio ? total(s.en.r) : 0);
    $('saDia').textContent = `Salto ${n}, ${d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')}`;
    const racha = s.ult >= n - 1 ? s.racha : 0; $('saRacha').textContent = [racha > 1 ? `Llevas ${racha} días seguidos.` : '', s.mejor ? `Tu mejor salto: ${s.mejor} puntos, hasta ${Subida.tras(s.mejor)?.a || 'la torre'}.` : ''].filter(Boolean).join(' '); $('saRacha').hidden = !$('saRacha').textContent;
    $('saDice').textContent = hecho ? `Hoy ya has saltado: ${total(s.fin.r)} puntos, hasta ${Subida.tras(total(s.fin.r))?.a || 'la torre de la catedral'}. Mañana hay otro.` : 'Siete preguntas al día. Cuanto más rara sea tu respuesta, más alto salta la rana.';
    $('saEmpieza').textContent = hecho ? 'Ver mi salto' : medio ? `Seguir por la ${s.en.r.length + 1}` : 'Saltar'; $('saEmpieza').onclick = () => hecho ? conDatos(() => fin({ ...s.fin, dia: true })) : conDatos(() => empieza('dia', n, medio ? s.en : null));
    $('saReposo').setAttribute('aria-checked', !!s.calma); $('saProximo').hidden = !hecho; reloja();
    Pincel.todo($('saEntrada'));
  }
  const reloja = () => { clearInterval(cuenta); const f = () => document.querySelectorAll('.saFalta').forEach(e => { e.textContent = falta(); }); f(); cuenta = setInterval(f, 15000); };
  async function conDatos(f) { try { await datos(); } catch { const a = $('saRacha'); a.hidden = false; a.textContent = 'No se han podido cargar las preguntas. Comprueba la conexión y vuelve a pulsar.'; return; } f(); }

  // ---- en marcha
  function empieza(modo, n, en) {
    clearInterval(cuenta); X = { modo, n, L: modo === 'dia' ? delDia(n) : baraja(Object.keys(SALTO)).slice(0, 7), r: en ? [...en.r] : [], reloj: modo === 'dia' || !S_().calma }; if (modo === 'libre') Subida.ve(0); pasa('juego');
    let queda = TOPE; if (en && en.t0) { queda = TOPE - (Date.now() - en.t0) / 1000; if (queda < 2) { X.r.push({ id: X.L[X.r.length], i: null, k: 5 }); en.r = X.r; en.t0 = 0; graba(); queda = TOPE; if (X.r.length === 7) return acaba(); } } pregunta(queda);
  }
  function pregunta(queda = TOPE) {
    const j = X.r.length, c = SALTO[X.L[j]]; X.c = c; X.hecha = false; dudas = null; Subida.E.modo = ''; lleva(); $('saCartel').hidden = $('saPie').hidden = true; const z = $('saTarjeta'); z.hidden = false; $('saPide').textContent = c.t; $('saVale').textContent = c.d; $('saTexto').value = ''; pista(); $('saReloj').hidden = !X.reloj; if (!calma.matches) z.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); Pincel.todo(z); $('saTexto').focus({ preventScroll: true }); scrollTo(0, 0);
    X.t1 = performance.now() + queda * 1000; if (X.modo === 'dia') { S_().en = { n: X.n, r: X.r, t0: Date.now() - (TOPE - queda) * 1000 }; graba(); } clearInterval(tic); X.q = -1; if (X.reloj) { late(); tic = setInterval(late, 120); } encuadra(); $('saVoz').textContent = `Pregunta ${j + 1} de 7: ${c.t}`;
  }
  function late() { const q = max(0, ceil((X.t1 - performance.now()) / 1000)); if (q === X.q) return; X.q = q; [...$('saReloj').firstElementChild.children].forEach((e, i) => { e.className = i < q ? '' : 'no'; }); $('saReloj').lastElementChild.textContent = q; $('saReloj').classList.toggle('poco', q <= 5); if (q && q <= 5) Sonido.toca('tic', { vol: 1 - .1 * q }); if (q === 10 || q === 5) $('saVoz').textContent = `Quedan ${q} segundos`; if (!q) { const z = Busca.juzga(X.c, $('saTexto').value); acepta(z.vale ?? null, 'tiempo'); } }
  const lleva = () => { $('saNum').textContent = `${min(7, X.r.length + (X.hecha ? 0 : 1))} de 7`; };
  // debajo de la casilla: propuestas del corrector, avisos o la salida para quien no sabe
  function pista(t = '', L = []) {
    const z = $('saPista'); z.innerHTML = ''; if (t) z.append(crea('p', '', esc(t))); L.forEach((i, j) => { const b = crea('button', 'losa', esc(lindo(X.c, X.c.r[i].n))); Pincel.pinta(b, j ? 'losa' : 'losa:elegida'); b.onclick = () => acepta(i); z.append(b); });
    if (!L.length) { const b = crea('button', 'plano', 'Paso'); b.onclick = () => acepta(null, 'paso'); z.append(b); } Pincel.todo(z);
  }
  // cada letra tiene su nota, así que cada respuesta tiene su melodía
  const tecla = e => { const c = (e.data || '').slice(-1).toLowerCase(); Sonido.toca('tecla', { tono: /^delete/.test(e.inputType || '') ? .749 : !c || c === ' ' ? .5 : [1, 1.189, 1.335, 1.498, 1.782][c.charCodeAt(0) % 5] }); };
  const escribe = () => { if (!X || X.hecha) return; const L = Busca.sugiere(X.c, $('saTexto').value).map(x => x.i), q = L.join(); if (q === (dudas ?? '')) { if (!L.length && $('saPista').querySelector('p')) pista(); return; } dudas = q; pista('', L); };
  function lanza() {
    const t = $('saTexto').value.trim(); if (!X || X.hecha || !t) return; const z = Busca.juzga(X.c, t); if (z.vale !== undefined) return acepta(z.vale); $('saTexto').select();
    if (z.no !== undefined) pista(X.c.no[z.no].e.trim().replace(/([^.!?…])$/, '$1.')); else if (z.duda) { pista(z.duda.length > 1 ? '¿Cuál de estas?' : '¿Querías decir esta?', z.duda); dudas = z.duda.join(); } else pista('No me suena esa respuesta. Prueba con otra.'); if (!z.duda) dudas = '';
  }
  function acepta(i, por) {
    if (!X || X.hecha) return; X.hecha = true; clearInterval(tic); const c = X.c, a = i === null ? null : c.r[i], k = a ? a.k : 5; X.r.push({ id: c.id, i, k }); if (X.modo === 'dia') { S_().en = { n: X.n, r: X.r, t0: 0 }; if (X.r.length === 7) apunta(); graba(); } $('saTexto').blur(); lleva();
    const z = $('saCartel'); z.querySelector('.d').innerHTML = `${astro(k)}<div><p class="rot">${ASTRO[k]}${k < 5 ? ` <b>+${PTS[k]}</b>` : ''}</p><h2>${a ? esc(lindo(c, a.n)) : por === 'tiempo' ? 'Se acabó el tiempo' : 'Has pasado'}</h2></div>`; $('saTarjeta').hidden = true; z.hidden = false; Pincel.pinta(z, 'noche:viva'); if (!calma.matches) z.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    Subida.E.modo = k === 5 ? 'chasco' : k > 2 ? 'celebra' : k > 1 ? 'numero' : ''; if (k < 5) Subida.E.croa = -9; encuadra(); $('saVoz').textContent = a ? `${lindo(c, a.n)}: ${ASTRO[k]}, ${PTS[k]} puntos.` : 'Cero puntos.'; const X0 = X; if (k === 5) Sonido.toca('nada'); vuelo = k === 5 || calma.matches ? null : Sonido.toca('salta'); Subida.salta(total(X.r)).then(() => { if (k < 5) { vuelo?.para(.25); vuelo = null; Sonido.toca('cae' + k); } if (X === X0 && fase === 'juego') cuentalo(a, k); });
  }
  function cuentalo(a, k) {
    const c = X.c, z = $('saPie'), raras = baraja(c.r.filter(x => x.k === 4 && x.e && x !== a)).slice(0, 2), facil = k === 5 ? c.r.find(x => x.k === 0) : null, fila = x => `<li><b>${esc(lindo(c, x.n))}:</b> ${punto(x.e)}</li>`;
    z.querySelector('.d').innerHTML = `<div class="saCuenta">${a && a.e ? `<p class="porque">${punto(a.e.trim().replace(/^./, m => m.toUpperCase()))}</p>` : ''}${facil ? `<p class="porque">Con ${esc(lindo(c, facil.n))} ya subías 10.</p>` : ''}<h3>${k === 4 ? 'Otras kilonovas que valían' : k === 5 ? 'Y estas eran kilonovas' : 'Te habría subido más'}</h3><ul>${raras.map(fila).join('')}</ul></div><button type="button" class="losa" data-p="losa:elegida">${X.r.length < 7 ? 'Siguiente' : 'Ver mi salto'}</button>`;
    z.hidden = false; z.scrollTop = 0; Pincel.pinta(z, 'noche:viva'); Pincel.todo(z); const b = z.querySelector('.losa'); b.onclick = () => X.r.length < 7 ? pregunta() : acaba(); if (!calma.matches) z.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); b.focus({ preventScroll: true }); encuadra(); if (k < 5) Subida.E.croa = 1e9;
  }
  function apunta() { const s = S_(), n = X.n, t = total(X.r); s.racha = s.ult === n ? s.racha : s.ult === n - 1 ? (s.racha || 0) + 1 : 1; s.ult = n; s.mejor = max(s.mejor || 0, t); s.veces = (s.veces || 0) + 1; s.fin = { n, r: X.r.map(x => ({ ...x })) }; }
  const acaba = () => { if (X.modo === 'dia' && S_().ult !== X.n) { apunta(); graba(); } fin({ n: X.n, r: X.r, dia: X.modo === 'dia' }); };
  const para = () => { clearInterval(tic); clearInterval(cuenta); vuelo?.para(.3); vuelo = null; };

  // ---- hasta dónde has llegado
  function fin(d) {
    if (X) Sonido.toca(total(d.r) ? 'cumbre' : 'nada'); para(); X = null; const t = total(d.r), h = Subida.tras(t), q = Subida.sigue(t), s = S_(), donde = h ? h.a : 'la torre de la catedral'; if (Subida.p !== t) Subida.ve(t); pasa('fin'); Subida.E.modo = t >= 187 ? 'celebra' : ''; setTimeout(() => { if (fase === 'fin') Subida.E.modo = ''; }, 3200);
    $('saPuntos').innerHTML = `<b>${t}</b> ${t === 1 ? 'punto' : 'puntos'}`; $('saDonde').textContent = h ? `Has llegado hasta ${donde}` : 'La rana no se ha movido de la torre'; $('saFrase').textContent = h ? h.t : 'Hay días así. Otro vuelo y se arregla.'; $('saAlto').textContent = q ? `Estás a ${Subida.altura(t)} de casa. A ${num_(q.p - t, 'punto', 'puntos')} más tenías ${q.a.replace(/^donde .*/, 'el punto azul')}.` : `Estás a ${Subida.altura(t)} de casa. Más arriba no hay nada que ver.`;
    $('saLista').innerHTML = d.r.map(x => { const c = SALTO[x.id], a = x.i === null ? null : c.r[x.i]; return `<li>${astro(x.k)}<div><span>${esc(c.t)}</span><b>${a ? esc(lindo(c, a.n)) : 'Sin respuesta'}</b></div><em>${PTS[x.k]}</em></li>`; }).join('');
    const tx = `El gran salto${d.dia ? ` ${d.n}` : ', en vuelo libre'} · Eppur si croa\n${d.r.map(x => BOLA[x.k]).join('')} ${t} puntos\nHe llegado hasta ${donde}. ¿Y tú?\n${ENLACE}`; $('saComparte').onclick = () => copia(tx, $('saComparte'), $('saCopia')); $('saCopia').hidden = true;
    $('saSigue').hidden = !d.dia; $('saSigue').innerHTML = `${s.racha > 1 ? `Llevas ${s.racha} días seguidos. ` : ''}El próximo salto, en <b class="saFalta"></b>.`; reloja(); $('saOtro').onclick = () => conDatos(() => empieza('libre')); Pincel.todo($('saFin')); encuadra(); $('saDonde').focus({ preventScroll: true });
  }

  $('saReloj').innerHTML = `<span>${'<i></i>'.repeat(TOPE)}</span><b></b>`; $('saEscala').innerHTML = [['La más común del cielo. Lo que dice todo el mundo.', 0], ['Se ve a simple vista, si te fijas.', 1], ['Para dar con uno hay que saber escuchar.', 2], ['Se conocen unos treinta.', 3], ['Dos estrellas de neutrones que chocan. De ahí sale buena parte del oro.', 4]].reverse().map(([t, k]) => `<li>${astro(k)}<div><b>${ASTRO[k]}</b><span>${t}</span></div><em>${PTS[k]}</em></li>`).join('');
  $('saForma').onsubmit = e => { e.preventDefault(); lanza(); }; { let r = 0; $('saTexto').oninput = e => { tecla(e); cancelAnimationFrame(r); r = requestAnimationFrame(escribe); }; }
  $('saLibre').onclick = () => conDatos(() => empieza('libre')); $('saReposo').onclick = () => { const s = S_(); s.calma = !s.calma; graba(); $('saReposo').setAttribute('aria-checked', s.calma); };
  $('saAtras').onclick = () => fase === 'entrada' ? ve('#') : entrada(); $('saCielo').onclick = e => { if (Subida.toca(e)) Sonido.toca('croa', { dura: .95 }); if (Subida.salta_) Subida.corta(); }; Subida.E.alSubir = p => { $('saAlt').textContent = p > 0 ? Subida.altura(p) : ''; };
  window.visualViewport?.addEventListener('resize', encuadra); addEventListener('resize', () => encuadra());
  return { entra() { Busca; datos().catch(() => {}); obs ??= new ResizeObserver(() => encuadra()); for (const i of ['saPresenta', 'saTarjeta', 'saCartel', 'saPie']) obs.observe($(i)); Subida.pon($('saCielo'), $('saRotulos')).then(encuadra); entrada(); }, sale() { para(); obs?.disconnect(); Subida.para(); X = null; fase = ''; }, delDia, lindo, hoy, get X() { return X; } };
})();
