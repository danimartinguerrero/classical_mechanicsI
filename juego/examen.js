// El examen: tipo test a medida, con la rana escondida en la fachada.
const Examen = (() => {
  const LET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', TEMAS = ['azar', ...BARAJAS.map(b => b.id)], NIV = ['Mezcla', 'Para todos', 'De clase', 'De examen'], MIN = 5, MAX = 40;
  let c = { tema: 'azar', n: 10, op: 4, niv: 0, resta: false }, X = null, fase = '';
  const banco = (tema, niv) => (tema === 'azar' ? TEMAS.slice(1) : [tema]).map(id => PREGUNTAS[id].map((p, i) => ({ id, i, p })).filter(q => !niv || q.p.n === niv));
  const hay = (k = c) => min(MAX, banco(k.tema, k.niv).flat().length), nombre = t => t === 'azar' ? 'Todo mezclado' : de(t).corto;
  // el código de seis letras lleva dentro los ajustes y la semilla: quien lo escriba hace el mismo examen
  const cifra = (k, s) => { let v = BigInt(TEMAS.indexOf(k.tema)); for (const [x, b] of [[k.n, 6], [k.op - 4, 1], [k.niv, 2], [+k.resta, 1], [s, 17]]) v = v << BigInt(b) | BigInt(x); let o = ''; for (let i = 0; i < 6; i++) { o = LET[Number(v & 31n)] + o; v >>= 5n; } return o; };
  const descifra = w => { w = w.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (w.length !== 6 || [...w].some(x => !LET.includes(x))) return null; let v = 0n; for (const x of w) v = v << 5n | BigInt(LET.indexOf(x)); const q = b => { const r = Number(v & (1n << BigInt(b)) - 1n); v >>= BigInt(b); return r; }; const s = q(17), resta = !!q(1), niv = q(2), op = 4 + q(1), n = q(6), k = { tema: TEMAS[q(3)], n, op, niv, resta }; return n >= MIN && n <= hay(k) ? { k, s } : null; };

  // ---- ajustes
  function pintaAjustes() {
    const m = hay(); c.n = lim(c.n, MIN, m); document.querySelectorAll('#exTemas button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.t === c.tema); const v = (G.notas || {})[b.dataset.t]; b.querySelector('em').textContent = v === undefined ? '' : coma(v); b.querySelector('em').hidden = v === undefined; });
    const s = $('exN'); s.max = m; s.value = c.n; s.style.setProperty('--v', (c.n - MIN) / (m - MIN)); $('exNum').textContent = c.n; $('exTope').textContent = `De ${MIN} a ${m}`; $('exMenos').disabled = c.n <= MIN; $('exMas').disabled = c.n >= m; for (const b of [$('exMenos'), $('exMas')]) Pincel.pinta(b, b.disabled ? 'losa:apagada' : 'losa');
    for (const [id, k] of [['exOp', 'op'], ['exNiv', 'niv']]) [...$(id).children].forEach(b => { const on = +b.dataset.v === c[k]; b.setAttribute('aria-pressed', on); Pincel.pinta(b, on ? 'losa:elegida' : 'losa:noche'); });
    $('exResta').setAttribute('aria-checked', c.resta); $('exRestaDice').textContent = `Cada fallo quita ${c.op === 4 ? 'un tercio' : 'un cuarto'} de punto. Pasar no resta.`; G.examen = { ...c }; graba();
  }
  function ajustes() {
    if ($('exTemas').children.length) return; if (G.examen && TEMAS.includes(G.examen.tema)) c = { ...c, ...G.examen };
    TEMAS.forEach(t => { const b = crea('button', '', `<img src="arte/naipe-${t}.png" alt="" width="62" height="86"><em hidden></em><span>${t === 'azar' ? 'Todo mezclado' : de(t).corto.replace('Electromagnetismo', 'Electro&shy;magnetismo').replace('Termodinámica', 'Termo&shy;dinámica').replace('Laboratorio', 'Labora&shy;torio').replace('Electrónica', 'Electró&shy;nica').replace('Ecuaciones y símbolos', 'Símbolos').replace('Ecuaciones Diferenciales', 'Ecuaciones Dif.')}</span>`); b.dataset.t = t; b.setAttribute('aria-label', nombre(t)); b.onclick = () => { c.tema = t; pintaAjustes(); }; $('exTemas').append(b); });
    [4, 5].forEach(v => { const b = crea('button', 'losa', v); b.dataset.v = v; b.setAttribute('aria-label', v + ' opciones'); b.onclick = () => { c.op = v; pintaAjustes(); }; $('exOp').append(b); }); NIV.forEach((n, v) => { const b = crea('button', 'losa', n); b.dataset.v = v; b.onclick = () => { c.niv = v; pintaAjustes(); }; $('exNiv').append(b); });
    $('exN').oninput = e => { c.n = +e.target.value; pintaAjustes(); }; $('exMenos').onclick = () => { c.n--; pintaAjustes(); }; $('exMas').onclick = () => { c.n++; pintaAjustes(); }; $('exResta').onclick = () => { c.resta = !c.resta; pintaAjustes(); };
    $('exEmpieza').onclick = () => empieza({ ...c }, floor(Math.random() * 131072));
    $('exCodigo').onsubmit = e => { e.preventDefault(); const d = descifra($('exClave').value); $('exFallo').textContent = d ? '' : $('exClave').value.trim() ? 'Ese código no existe. Son seis letras y números, tal como salen al terminar un examen.' : 'Escribe el código que te hayan pasado.'; if (d) { $('exClave').value = ''; empieza(d.k, d.s); } };
  }
  const pasa = f => { fase = f; for (const [k, id] of [['ajustes', 'exAjustes'], ['curso', 'exCurso'], ['nota', 'exNota']]) $(id).hidden = k !== f; $('exTitulo').textContent = { ajustes: 'El examen', curso: '', nota: 'Tu nota' }[f]; $('exLleva').hidden = f !== 'curso'; scrollTo(0, 0); if (!calma.matches) $({ ajustes: 'exAjustes', curso: 'exCurso', nota: 'exNota' }[f]).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); };

  // ---- en marcha
  function empieza(k, s, m) {
    const r = dado(s * 31 + 7), g = banco(k.tema, k.niv).map(l => baraja(l, r)), L = []; for (let i = 0; L.length < k.n; i++) for (const x of baraja(g, r)) if (x[i] && L.length < k.n) L.push(x[i]);
    L.sort((a, b) => a.p.n - b.p.n); X = { k, s, L, i: m ? m.R.length : 0, R: m ? [...m.R] : [], comodin: !!m?.com }; if (X.i >= L.length) return nota(); pasa('curso'); Vistas.pon($('vFriso'), 'friso', { sem: s % 997 + 1, rana: 4 + floor(r() * (k.n + 1)), paso: X.i }); pregunta();
  }
  // un examen a medias se guarda en cada respuesta: su código, lo contestado y si la rana ya ha ayudado
  const total_ = k => banco(k.tema, k.niv).flat().length, aparta = () => { G.medio = { cod: cifra(X.k, X.s), R: X.R, com: X.comodin, b: total_(X.k) }; graba(); };
  const medio = () => { const m = G.medio, d = m && Array.isArray(m.R) && m.R.length ? descifra(String(m.cod)) : null; return d && m.R.every(Boolean) && total_(d.k) === m.b ? { ...d, m } : null; };
  function pregunta() {
    const { k, L, i, s } = X, q = L[i]; Vistas.E.modo = ''; Vistas.E.paso = i; lleva(); $('exPasar').hidden = !k.resta; scrollTo({ top: 0, behavior: 'auto' });
    Pregunta.pon($('exPregunta'), { id: q.id, p: q.p, n: k.op, r: dado(s * 101 + i * 13 + 5), pie: $('exPie'), sigue: i + 1 < L.length ? 'Siguiente' : 'Ver la nota', fin(bien, e) { X.R[i] = { bien, e }; aparta(); Vistas.E.modo = bien ? 'celebra' : 'chasco'; $('exPasar').hidden = true; lleva(); }, avanza() { if (++X.i < L.length) pregunta(); else nota(); } });
  }
  function lleva() { const { L, i, R } = X; $('exLleva').innerHTML = `<b>${i + 1}</b> de ${L.length}<span class="solo">, ${num_(R.filter(x => x && x.bien).length, 'acierto', 'aciertos')}</span><i style="--v:${R.filter(Boolean).length / L.length}"></i>`; }
  function rana() { if (!X || fase !== 'curso') return; const croa = t => { Sonido.toca('croa', { dura: .95, vol: .7 }); aviso(t); }; if (X.comodin) return croa('La rana ya te ha ayudado una vez.'); if (!Pregunta.viva || Pregunta.viva.hecha) return croa('La has visto. Guárdatela para cuando la necesites.'); if (Pregunta.mitad()) { Sonido.toca('rana'); X.comodin = true; aparta(); Vistas.E.modo = 'celebra'; aviso('Has encontrado la rana. Te deja solo dos opciones.'); setTimeout(() => { if (Vistas.E.modo === 'celebra' && Pregunta.viva && !Pregunta.viva.hecha) Vistas.E.modo = ''; }, 1800); } }
  let tAviso = 0; const aviso = m => { const a = $('exAviso'); a.textContent = m; a.classList.add('ve'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ve'), 3400); };

  // ---- la nota
  const DICHO = [[10, 'Matrícula de honor', 'Ni un fallo. A los doctores de Salamanca les pintaban un vítor en la pared, y este es el tuyo.'], [9, 'Sobresaliente', 'Con notas así, en Salamanca te pintaban el nombre en la pared.'], [7, 'Notable', 'Esta se cuenta en casa sin que pregunten.'], [5, 'Aprobado', 'Aprobado es aprobado.'], [0, 'Suspenso', 'Dice la leyenda que quien encuentra la rana aprueba. Habrá que volver a mirar la fachada.']];
  function nota() {
    const { k, L, R, s } = X, a = R.filter(x => x.bien).length, p = R.filter(x => x.e === null).length, f = L.length - a - p, n = max(0, (a - (k.resta ? f / (k.op - 1) : 0)) / L.length * 10), red = round(n * 10) / 10, d = DICHO.find(x => red >= x[0]); G.notas ??= {}; G.notas[k.tema] = max(G.notas[k.tema] ?? 0, red); G.medio = null; graba(); pasa('nota'); Sonido.toca(red >= 9 ? 'vitor' : red >= 5 ? 'aprueba' : 'suspende');
    $('exCifra').textContent = coma(red); $('exCifra').hidden = red >= 9; $('exLetra').textContent = red >= 9 ? `${d[1]}: ${coma(red)}` : d[1]; $('exDice').textContent = d[2]; $('exCuenta').textContent = `${num_(a, 'acierto', 'aciertos')} y ${num_(f, 'fallo', 'fallos')}${p ? ` y ${num_(p, 'pasada', 'pasadas')}` : ''} en ${L.length} preguntas de ${k.tema === 'azar' ? 'todas las asignaturas' : nombre(k.tema)}.`.replace(/ y (\d+ fallos?) y/, ', $1 y') + (k.resta && f ? ` Los fallos han restado ${coma(f / (k.op - 1), 2)}.` : '');
    const cod = cifra(k, s); $('exCod').textContent = cod; $('exReta').onclick = () => copia(`He sacado un ${coma(red)} en El examen de «Eppur si croa» (${nombre(k.tema)}, ${L.length} preguntas). ¿Me ganas? Entra, elige El examen y escribe este código: ${cod}\n${ENLACE}`, $('exReta'), $('exTexto')); $('exTexto').hidden = true;
    $('exOtra').onclick = () => empieza(k, floor(Math.random() * 131072)); $('exCambia').onclick = () => entraAjustes();
    const m = L.map((q, i) => ({ q, r: R[i], i })).filter(x => !x.r.bien), Z = $('exRepaso'); Z.innerHTML = m.length ? `<h2>${m.length === 1 ? 'La que se escapó' : 'Las que se escaparon'}</h2>` + m.map(({ q, r }) => `<article><p class="de">${emblema(q.id)}<span>${de(q.id).corto}</span></p><h3>${prosa(q.p.q)}</h3>${r.e === null ? '' : `<p class="fue mal">${Icono('no', 1.6)}<span>${prosa(q.p.o[r.e])}</span></p>`}<p class="fue bien">${Icono('si', 1.6)}<span>${prosa(q.p.o[0])}</span></p><p>${prosa(q.p.x)}</p></article>`).join('') : '';
    Pincel.todo($('exNota')); Vistas.pon($('vNota'), 'muro', { modo: red >= 5 ? 'celebra' : 'chasco', vitor: red >= 9 });
  }
  function entraAjustes() { Pregunta.suelta(); X = null; pasa('ajustes'); pintaAjustes(); const d = medio(); $('exSigue').hidden = !d; if (d) { $('exSigue').textContent = `Seguir el examen que dejaste (${d.m.R.length} de ${d.k.n})`; $('exSigue').onclick = () => empieza(d.k, d.s, d.m); } Pincel.todo($('exAjustes')); Vistas.pon($('vExamen'), 'fachada', { sem: 5, rana: floor(Math.random() * 5) }); }
  $('exAtras').onclick = () => { if (fase === 'ajustes') ve('#'); else entraAjustes(); };
  $('exPasar').onclick = () => Pregunta.responde(null);
  $('vFriso').onclick = e => { if (Vistas.toca(e, $('vFriso'))) rana(); }; $('exRana').onclick = rana; $('vExamen').onclick = e => { if (Vistas.toca(e, $('vExamen'))) $('exPista').textContent = 'Esa es. Durante el examen estará en otro sitio.'; };
  return { entra() { ajustes(); entraAjustes(); }, sale() { Pregunta.suelta(); Vistas.para(); X = null; fase = ''; }, cifra, descifra, banco };
})();
