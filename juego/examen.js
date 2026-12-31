// El examen: tipo test a medida, con la rana escondida en la fachada.
const Examen = (() => {
  const LET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', TEMAS = ['azar', ...BARAJAS.map(b => b.id), ...Object.keys(CURSOS)], NIV = ['Mezcla', 'Para todos', 'De clase', 'De examen'], MIN = 5, MAX = 40;
  let c = { tema: 'azar', n: 10, op: 4, niv: 0, resta: false }, X = null, fase = '';
  const banco = (tema, niv) => (tema === 'azar' ? BARAJAS.map(b => b.id) : CURSOS[tema]?.L || [tema]).map(id => PREGUNTAS[id].map((p, i) => ({ id, i, p })).filter(q => !niv || q.p.n === niv));
  const hay = (k = c) => min(MAX, banco(k.tema, k.niv).flat().length), nombre = t => t === 'azar' ? 'Todo mezclado' : CURSOS[t]?.n || de(t).corto;
  // el código lleva dentro los ajustes y la semilla: quien lo escriba hace el mismo examen. Son seis letras, y a partir del octavo tema, una más delante
  const cifra = (k, s) => { const T = TEMAS.indexOf(k.tema); let v = BigInt(T & 7); for (const [x, b] of [[k.n, 6], [k.op - 4, 1], [k.niv, 2], [+k.resta, 1], [s, 17]]) v = v << BigInt(b) | BigInt(x); let o = ''; for (let i = 0; i < 6; i++) { o = LET[Number(v & 31n)] + o; v >>= 5n; } return (T > 7 ? LET[T >> 3] : '') + o; };
  const descifra = w => { w = w.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (!/^.{6,7}$/.test(w) || [...w].some(x => !LET.includes(x))) return null; const alto = w.length === 7 ? LET.indexOf(w[0]) : 0; if (w.length === 7 && !alto) return null; w = w.slice(-6); let v = 0n; for (const x of w) v = v << 5n | BigInt(LET.indexOf(x)); const q = b => { const r = Number(v & (1n << BigInt(b)) - 1n); v >>= BigInt(b); return r; }; const s = q(17), resta = !!q(1), niv = q(2), op = 4 + q(1), n = q(6), k = { tema: TEMAS[alto * 8 + q(3)], n, op, niv, resta }; return k.tema && n >= MIN && n <= hay(k) ? { k, s } : null; };

  // ---- ajustes
  function pintaAjustes() {
    const m = hay(); c.n = lim(c.n, MIN, m); document.querySelectorAll('#exTemas button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.t === c.tema); const v = (G.notas || {})[b.dataset.t]; b.querySelector('em').textContent = v === undefined ? '' : coma(v); b.querySelector('em').hidden = v === undefined; });
    const s = $('exN'); s.max = m; s.value = c.n; s.style.setProperty('--v', (c.n - MIN) / (m - MIN)); $('exNum').textContent = c.n; $('exTope').textContent = `De ${MIN} a ${m}`; $('exMenos').disabled = c.n <= MIN; $('exMas').disabled = c.n >= m; for (const b of [$('exMenos'), $('exMas')]) Pincel.pinta(b, b.disabled ? 'losa:apagada' : 'losa');
    for (const [id, k] of [['exOp', 'op'], ['exNiv', 'niv']]) [...$(id).children].forEach(b => { const on = +b.dataset.v === c[k]; b.setAttribute('aria-pressed', on); Pincel.pinta(b, on ? 'losa:elegida' : 'losa:noche'); });
    $('exResta').setAttribute('aria-checked', c.resta); $('exRestaDice').textContent = `Cada fallo quita ${c.op === 4 ? 'un tercio' : 'un cuarto'} de punto. Pasar no resta.`; G.examen = { ...c }; graba();
  }
  function ajustes() {
    if ($('exTemas').children.length) return; if (G.examen && TEMAS.includes(G.examen.tema)) c = { ...c, ...G.examen };
    const TEMA = t => { if (t[0] === '#') return $('exTemas').append(crea('h3', '', t.slice(1))); const b = crea('button', t === 'azar' ? 'ancho' : '', `<img src="arte/naipe-${t}.png" alt="" width="62" height="86"><em hidden></em><span>${nombre(t).replace('Electromagnetismo', 'Electro&shy;magnetismo').replace('Termodinámica', 'Termo&shy;dinámica').replace('Laboratorio', 'Labora&shy;torio').replace('Electrónica', 'Electró&shy;nica').replace('Ecuaciones y símbolos', 'Símbolos').replace('Ecuaciones Diferenciales', 'Ecuaciones Dif.')}${t === 'azar' ? '<small>Las catorce barajas</small>' : ''}</span>`); b.dataset.t = t; b.setAttribute('aria-label', nombre(t)); b.onclick = () => { c.tema = t; pintaAjustes(); }; $('exTemas').append(b); }; ['azar', ...Object.entries(CURSOS).flatMap(([k, q]) => ['#' + q.d, ...q.L, k]), ...Object.keys(APARTE).length ? ['#Colaboraciones', ...Object.keys(APARTE)] : []].forEach(TEMA);
    [4, 5].forEach(v => { const b = crea('button', 'losa', v); b.dataset.v = v; b.setAttribute('aria-label', v + ' opciones'); b.onclick = () => { c.op = v; pintaAjustes(); }; $('exOp').append(b); }); NIV.forEach((n, v) => { const b = crea('button', 'losa', n); b.dataset.v = v; b.onclick = () => { c.niv = v; pintaAjustes(); }; $('exNiv').append(b); });
    $('exN').oninput = e => { c.n = +e.target.value; pintaAjustes(); }; $('exMenos').onclick = () => { c.n--; pintaAjustes(); }; $('exMas').onclick = () => { c.n++; pintaAjustes(); }; $('exResta').onclick = () => { c.resta = !c.resta; pintaAjustes(); };
    $('exEmpieza').onclick = () => empieza({ ...c }, floor(Math.random() * 131072));
    $('exCodigo').onsubmit = e => { e.preventDefault(); const d = descifra($('exClave').value); $('exFallo').textContent = d ? '' : $('exClave').value.trim() ? 'Ese código no existe. Son seis o siete letras y números, tal como salen al terminar un examen.' : 'Escribe el código que te hayan pasado.'; if (d) { $('exClave').value = ''; empieza(d.k, d.s); } };
  }
  const pasa = f => { fase = f; for (const [k, id] of [['ajustes', 'exAjustes'], ['curso', 'exCurso'], ['nota', 'exNota']]) $(id).hidden = k !== f; $('exTitulo').textContent = { ajustes: 'El examen', curso: '', nota: 'Tu nota' }[f]; $('exLleva').hidden = f !== 'curso'; scrollTo(0, 0); if (!calma.matches) $({ ajustes: 'exAjustes', curso: 'exCurso', nota: 'exNota' }[f]).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); };

  // ---- en marcha
  function empieza(k, s, m) {
    const r = dado(s * 31 + 7), g = banco(k.tema, k.niv).map(l => baraja(l, r)), L = []; for (let i = 0; L.length < k.n; i++) for (const x of baraja(g, r)) if (x[i] && L.length < k.n) L.push(x[i]);
    L.sort((a, b) => a.p.n - b.p.n); const sab = m?.sab || G.sab; X = { k, s, L: m?.L ? m.L.map(([id, i, e]) => ({ id, i, p: PREGUNTAS[id][i], ...e })) : L, i: m ? m.R.length : 0, R: m ? [...m.R] : [], comodin: !!m?.com, sab, pod: m?.pod || Poder.nuevo(sab, 'examen') }; juega(sab); if (X.i >= X.L.length) return nota(); pasa('curso'); Vistas.pon($('vFriso'), 'friso', { sem: s % 997 + 1, rana: 4 + floor(r() * (k.n + 1)), paso: X.i }); pregunta();
  }
  // un examen a medias se guarda en cada respuesta: su código, lo contestado, si la rana ya ha ayudado, el personaje con su energía y las preguntas, que un poder puede haber cambiado
  const total_ = k => banco(k.tema, k.niv).flat().length, extra = ({ v, quita, regalo, mitad }) => v === undefined && !quita && !regalo ? 0 : { v, quita, regalo, mitad };
  const aparta = () => { G.medio = { cod: cifra(X.k, X.s), R: X.R, com: X.comodin, b: total_(X.k), sab: X.sab, pod: X.pod, L: X.L.map(q => [q.id, q.i, extra(q)]) }; graba(); };
  const medio = () => { const m = G.medio, d = m && Array.isArray(m.R) && m.R.length ? descifra(String(m.cod)) : null; return d && m.R.every(Boolean) && (m.sab ? SABIOS[m.sab] && m.pod && Array.isArray(m.L) && m.L.every(q => PREGUNTAS[q[0]]?.[q[1]]) : total_(d.k) === m.b) ? { ...d, m } : null; };
  // lo que un poder puede hacerle al examen
  const vale = x => x.v === undefined ? +x.bien : x.v, otra = ({ id, n }) => { const T = banco(id, 0)[0], U = T.filter(x => !X.L.some(y => y.id === id && y.i === x.i)), V = U.filter(x => x.p.n === n), L = V.length ? V : U.length ? U : T; return { ...L[floor(Math.random() * L.length)] }; };
  const fallo = () => { const R = X.R; for (const f of [x => x.e !== null, () => true]) for (let i = min(X.i, R.length) - 1; i >= 0; i--) if (!R[i].bien && !R[i].nada && !R[i].g && vale(R[i]) !== null && vale(R[i]) <= 0 && f(R[i])) return R[i]; return null; };
  const mesa = q => ({
    modo: 'examen', sab: X.sab, pod: X.pod, otra,
    cambia(x, e) { X.L[X.i] = { ...x, regalo: q.regalo, ...e }; pregunta(); },
    repone() { X.L.splice(X.i + 1, 0, { ...otra({ id: q.id, n: q.p.n }), regalo: q.regalo }); },
    vuelve() { X.L.push({ ...q, quita: 0 }); },
    viento() { const [x] = X.L.splice(X.i, 1); X.L.push({ ...x, quita: (x.quita || 0) + 1 }); pregunta(); },
    traga() { X.R[X.i] = { bien: false, e: null, v: null, nada: true }; aparta(); avanza(); },
    mas() { X.L.splice(X.i + 1, 0, { ...otra({ id: q.id, n: q.p.n }), regalo: true }); lleva(); },
    parte() { const x = { ...otra({ id: q.id, n: 1 }), v: .5, regalo: q.regalo, mitad: 1 }; X.L[X.i] = x; X.L.splice(X.i + 1, 0, { ...otra({ id: q.id, n: 1 }), v: .5, regalo: true, mitad: 2 }); pregunta(); },
    frio: () => fallo() ? '' : 'Todavía no has fallado ninguna. Guárdalo.', calienta() { const x = fallo(); if (!x) return ''; x.v = .5; return 'Y tu último fallo cuenta ya medio acierto.'; },
    puesta: () => floor(X.R.reduce((a, x) => a + (vale(x) || 0), 0)),
  });
  const avanza = () => { if (++X.i < X.L.length) pregunta(); else nota(); };
  function pregunta() {
    const { k, L, i, s } = X, q = L[i]; Vistas.E.modo = ''; Vistas.E.paso = i; lleva(); $('exPasar').hidden = !k.resta; scrollTo({ top: 0, behavior: 'auto' });
    if (q.mitad) aviso(q.mitad === 1 ? 'La primera mitad. Cuenta medio acierto.' : 'Y la otra mitad. Cuenta medio acierto.'); else if (q.regalo) aviso('Esta es de regalo: solo cuenta si la aciertas.');
    Pregunta.pon($('exPregunta'), { id: q.id, p: q.p, n: k.op, r: dado(s * 101 + i * 13 + 5), v: q.v, quita: q.quita, H: mesa(q), pie: $('exPie'), get sigue() { return X.i + 1 < X.L.length ? 'Siguiente' : 'Ver la nota'; }, avanza, fin(bien, e, v) { X.R[i] = { bien, e, v: q.regalo && !bien ? null : v, ...(q.regalo ? { g: 1 } : {}) }; aparta(); Vistas.E.modo = bien ? 'celebra' : 'chasco'; $('exPasar').hidden = true; lleva(); } });
  }
  function lleva() { const { L, i, R } = X; $('exLleva').innerHTML = `<b>${i + 1}</b> de ${L.length}<span class="solo">, ${num_(R.filter(x => x && x.bien).length, 'acierto', 'aciertos')}</span><i style="--v:${R.filter(Boolean).length / L.length}"></i>`; }
  function rana() { if (!X || fase !== 'curso') return; const croa = t => { Sonido.toca('croa', { dura: .95, vol: .7 }); aviso(t); }; if (X.comodin) return croa('La rana ya te ha ayudado una vez.'); if (!Pregunta.viva || Pregunta.viva.hecha) return croa('La has visto. Guárdatela para cuando la necesites.'); if (Pregunta.viva.ocupada) return; if (!Pregunta.mitad()) croa('Ya solo quedan dos. A partir de aquí, tú.'); else { Sonido.toca('rana'); X.comodin = true; aparta(); Vistas.E.modo = 'celebra'; aviso('Has encontrado la rana. Te deja solo dos opciones.'); setTimeout(() => { if (Vistas.E.modo === 'celebra' && Pregunta.viva && !Pregunta.viva.hecha) Vistas.E.modo = ''; }, 1800); } }
  let tAviso = 0; const aviso = m => { const a = $('exAviso'); a.textContent = m; a.classList.add('ve'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ve'), 3400); };

  // ---- la nota
  const DICHO = [[10, 'Matrícula de honor', 'Ni un fallo. A los doctores de Salamanca les pintaban un vítor en la pared, y este es el tuyo.'], [9, 'Sobresaliente', 'Con notas así, en Salamanca te pintaban el nombre en la pared.'], [7, 'Notable', 'Esta se cuenta en casa sin que pregunten.'], [5, 'Aprobado', 'Aprobado es aprobado.'], [0, 'Suspenso', 'Dice la leyenda que quien encuentra la rana aprueba. Habrá que volver a mirar la fachada.']];
  function nota() {
    const { k, L, R, s, sab, pod } = X, a = R.filter(x => x.bien).length, p = R.filter(x => x.e === null && !x.nada && vale(x) !== null).length, z = R.filter(x => !x.bien && !x.nada && !x.g && vale(x) === null).length, T = R.filter(x => !x.nada).length, f = T - a - p - z - R.filter(x => x.g && !x.bien).length, N = max(1, R.filter(x => !x.g && vale(x) !== null).length), suma = R.reduce((q, x) => q + (vale(x) || 0), 0), quita = k.resta ? R.filter(x => !x.bien && x.e !== null && vale(x) === 0).length / (k.op - 1) : 0, n = lim((suma - quita) / N * 10, 0, 10), red = round(n * 10) / 10, d = DICHO.find(x => red >= x[0]); G.notas ??= {}; G.notas[k.tema] = max(G.notas[k.tema] ?? 0, red); G.medio = null; graba(); pasa('nota'); Sonido.toca(red >= 9 ? 'vitor' : red >= 5 ? 'aprueba' : 'suspende');
    { let s = 0, seg = 0; for (const x of R) { s = x.bien ? s + 1 : x.nada ? s : 0; seg = max(seg, s); } Cielo.gana.examen({ a, red, T, k, sab, pod, comodin: X.comodin, seg }); }
    $('exCifra').textContent = coma(red); $('exCifra').hidden = red >= 9; $('exLetra').textContent = red >= 9 ? `${d[1]}: ${coma(red)}` : d[1]; $('exDice').textContent = d[2]; { const C = [num_(a, 'acierto', 'aciertos'), num_(f, 'fallo', 'fallos'), p && num_(p, 'pasada', 'pasadas'), z && `${z} sin contar`].filter(Boolean), q = deQuien(sab); $('exCuenta').textContent = `${C.slice(0, -1).join(', ')} y ${C[C.length - 1]} en ${num_(T, 'pregunta', 'preguntas')} de ${k.tema === 'azar' ? 'todas las asignaturas' : CURSOS[k.tema] ? nombre(k.tema).toLowerCase() : nombre(k.tema)}.${quita ? ` Los fallos han restado ${coma(quita, 2)}.` : ''}${pod.usos ? abs(suma - a) > .01 ? ` Con el poder ${q}, tus aciertos cuentan como ${coma(suma, 2)}.` : ` Has usado ${pod.usos === 1 ? 'una vez' : `${pod.usos} veces`} el poder ${q}.` : ''}`; }
    const cod = cifra(k, s); $('exCod').textContent = cod; $('exReta').onclick = () => copia(`He sacado un ${coma(red)} en El examen de «Eppur si croa» (${nombre(k.tema)}, ${k.n} preguntas) con ${conQuien(sab)}. ¿Me ganas? Entra, elige El examen y escribe este código: ${cod}\n${ENLACE}`, $('exReta'), $('exTexto')); $('exTexto').hidden = true;
    $('exOtra').onclick = () => empieza(k, floor(Math.random() * 131072)); $('exCambia').onclick = () => entraAjustes();
    const m = L.map((q, i) => ({ q, r: R[i], i })).filter(x => !x.r.bien && !x.r.nada), Z = $('exRepaso'); Z.innerHTML = m.length ? `<h2>${m.length === 1 ? 'La que se escapó' : 'Las que se escaparon'}</h2>` + m.map(({ q, r }) => `<article><p class="de">${emblema(q.id)}<span>${de(q.id).corto}</span></p><h3>${prosa(q.p.q)}</h3>${r.e === null ? '' : `<p class="fue mal">${Icono('no', 1.6)}<span>${prosa(q.p.o[r.e])}</span></p>`}<p class="fue bien">${Icono('si', 1.6)}<span>${prosa(q.p.o[0])}</span></p><p>${prosa(q.p.x)}</p></article>`).join('') : '';
    Pincel.todo($('exNota')); Vistas.pon($('vNota'), 'muro', { modo: red >= 5 ? 'celebra' : 'chasco', vitor: red >= 9 });
  }
  function entraAjustes() { Pregunta.suelta(); X = null; juega(); pasa('ajustes'); pintaAjustes(); const d = medio(); $('exSigue').hidden = !d; if (d) { $('exSigue').textContent = `Seguir el examen que dejaste${d.m.sab && d.m.sab !== G.sab ? ` con ${conQuien(d.m.sab)}` : ''} (${d.m.R.length} de ${d.k.n})`; $('exSigue').onclick = () => empieza(d.k, d.s, d.m); } Pincel.todo($('exAjustes')); Vistas.pon($('vExamen'), 'fachada', { sem: 5, rana: floor(Math.random() * 5) }); }
  $('exAtras').onclick = () => { if (fase === 'ajustes') ve('#'); else entraAjustes(); };
  $('exPasar').onclick = () => Pregunta.responde(null);
  $('vFriso').onclick = e => { if (Vistas.toca(e, $('vFriso'))) rana(); }; $('exRana').onclick = rana; $('vExamen').onclick = e => { if (Vistas.toca(e, $('vExamen'))) $('exPista').textContent = 'Esa es. Durante el examen estará en otro sitio.'; };
  return { entra() { ajustes(); entraAjustes(); }, sale() { Pregunta.suelta(); Vistas.para(); X = null; fase = ''; }, cifra, descifra, banco, suma(t) { TEMAS.push(t); }, elige(t) { c.tema = t; G.examen = { ...G.examen || c, tema: t }; } };
})();
