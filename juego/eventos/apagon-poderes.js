// Los dieciséis poderes de «El gran apagón»: P es la pregunta, H la mesa y Z la mano del salto, como en poderes-pregunta.js y poderes-salto.js.
(() => {
  const A = Poder.P, S = Poder.S, { obra, quita, brilla, buena, es, dato, cinta, senala, elige: elige_, di, falsas, libres, letra, fuera } = Poder.UP, { letra: esLetra, solo, pel, una, rara, casillas, dato: ficha } = Poder.US;
  const texto = q => (q.children[1] || q).textContent, ruleta = H => H.modo === 'ruleta', debajo = (P, h) => { const z = P.caja.querySelector('.lema'); z.append(crea('div', 'masLema', h)); return z.lastElementChild; };
  const llano = x => Busca.llano(x), raices = (...T) => new Set(T.flatMap(x => llano(x).split(' ')).filter(x => x.length > 3).map(x => x.slice(0, 5)));

  // ---- Frankenstein: la palanca, justo cuando cae el rayo. Da si has acertado con el momento
  const palanca = (z, cl) => new Promise(ok => {
    const e = crea('div', 'descarga', '<p>La carga sube y baja. Baja la palanca cuando pase por el centro.</p><div class="carga" aria-hidden="true"><i></i><b></b></div><button type="button" class="losa" data-p="losa:elegida">¡Ahora!</button>'), b = e.querySelector('button'), m = e.querySelector('b'); let t0 = 0, x = 0, ya = false; z.append(e); Pincel.todo(e); setTimeout(() => b.focus({ preventScroll: true }), 40); z.scrollIntoView({ block: 'nearest' });
    const f = ms => { if (ya) return; if (!e.isConnected) return ok(null); t0 ||= ms; x = .5 - .5 * cos((ms - t0) / 1000 * TAU / 1.9); m.style.left = x * 100 + '%'; requestAnimationFrame(f); }; if (calma.matches) { e.classList.add('quieta'); e.querySelector('p').textContent = 'Baja la palanca: el rayo cae cuando quiere. Aciertas seis de cada diez veces.'; } else requestAnimationFrame(f);
    b.onclick = () => { if (ya) return; ya = true; b.disabled = true; const si = calma.matches ? Math.random() < .6 : abs(x - .5) < .13; Sonido.toca(si ? 'estalla' : 'nada', { vol: .6, tono: 1.3 }); e.classList.add(si ? 'bien' : 'mal'); setTimeout(() => { e.remove(); ok(si); }, calma.matches ? 0 : 420); };
  });
  const quieto = (P, si) => { P.caja.classList.toggle('decide', si); P.B.forEach(q => { q.inert = si; }); };
  A.frankenstein = async P => { await Efecto.corte('frankenstein'); quieto(P, true); const si = await palanca(di(P, 'El rayo está a punto de caer.')); quieto(P, false); if (si === null || P.hecha) return; await quita(P, 'frankenstein', si ? 3 : 1, { corte: false, vive: si }); di(P, si ? '¡Late! El rayo se lleva tres falsas.' : 'Casi. El rayo ha caído a destiempo y solo se lleva una.'); };
  S.frankenstein = async Z => { await Efecto.corte('frankenstein'); const si = await palanca(Z.don('<p>El rayo está a punto de caer.</p>')); if (si === null) return; await Z.fx({ corte: false, vive: si }); Z.y.mas = si ? 50 : 15; Z.don(si ? '¡Late! 50 puntos más.' : 'Casi. El rayo ha caído a destiempo: 15 puntos más.'); Z.suelta(); };

  // ---- Griffin: las opciones se vuelven invisibles, y la buena es la última en irse
  A.griffin = async P => {
    const L = libres(P); if (calma.matches) { const E = baraja([buena(P), ...falsas(P, 1)]); E.forEach(brilla); return di(P, E.length > 1 ? 'Una de estas dos ha sido la última en desaparecer.' : 'Es la única que no ha desaparecido.'); }
    await obra(P, 'griffin'); di(P, 'Fíjate en cuál desaparece la última.'); const T = L.map(q => q.children[1]), n = L.length, F_ = baraja(rango(n - 1, i => 1.1 + i * 1.15 / max(1, n - 2))), M = L.map(q => es(q) ? 2.72 : F_.pop()), D_ = 3.9; Sonido.toca('silba', { tono: 1.3, vol: .35 });
    await new Promise(ok => { let t0 = 0; const f = ms => { t0 ||= ms; const t = (ms - t0) / 1000; if (P.hecha || !P.caja.isConnected || t >= D_) { T.forEach(e => { e.style.opacity = ''; }); return ok(); } T.forEach((e, i) => { e.style.opacity = max(1 - suave(t, M[i] - .8, M[i]), suave(t, D_ - .45, D_)).toFixed(3); }); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    di(P, '¿Cuál ha aguantado más?');
  };
  S.griffin = async Z => { const r = rara(Z, [3, 4], 5, 20); await Z.fx(); const e = Z.don(`<p>Aquí hay una respuesta rara. Se irá viendo.</p><p class="borrosa" role="img" aria-label="Una respuesta casi invisible: ${num_(solo(r.s).length, 'letra', 'letras')}, y empieza por ${esc(r.s[0])}">${esc(r.s)}</p>`).querySelector('.borrosa'); let t = 0; const pon = () => { e.style.opacity = (.035 + .3 * (1 - exp(-t / 9))).toFixed(3); }; pon(); Z.y.late = dt => { t += dt; if (t < 25) pon(); }; };

  // ---- Jekyll: cada trago es un riesgo
  const HYDE = [0, .25, .4, .5];
  A.jekyll = async (P, H) => {
    let n = 0; const v0 = P.v, trago = async c => { P.ocupada = true; const mal = Math.random() < HYDE[n]; if (!mal) await quita(P, 'jekyll', 1, { corte: c, breve: !c }); else Sonido.toca('cristal', { vol: .8 }); n++; P.ocupada = false; if (mal) { P.v = ruleta(H) ? .5 : v0 / 2; return di(P, ruleta(H) ? 'Ha salido Hyde. Si aciertas, te llevas el medallón, pero pasa el turno.' : 'Ha salido Hyde. Si aciertas, cuenta la mitad.'); } pide(); };
    const pide = () => { if (P.hecha) return; if (!falsas(P).length) return di(P, 'Copa vacía, y sigues siendo Jekyll. Solo queda la buena.'); di(P, n < 4 ? `Con otro trago sale Hyde ${['', 'una de cada cuatro', 'dos de cada cinco', 'una de cada dos'][n]} veces.` : '', n < 4 ? [{ t: 'Otro trago', d: 'O contesta ya', f: () => { if (!P.ocupada && !P.hecha) trago(false); } }] : []); };
    await trago(undefined);
  };
  S.jekyll = async Z => { const R = [0, .15, .25, .35, .45, .5]; let n = 0, hyde = false; await Z.fx(); const trago = () => { if (Math.random() < R[n]) { hyde = true; Z.y.mas = 0; Sonido.toca('cristal', { vol: .8 }); return Z.don('Ha salido Hyde y ha tirado la copa. El salto vale lo de siempre.'); } n++; Z.y.mas = 20 * n; Sonido.toca('burbuja', { tono: .9 + .08 * n }); pinta(); $('saTexto').focus({ preventScroll: true }); }, pinta = () => { if (!hyde) Z.don(`Llevas ${20 * n} puntos más.${n < 6 ? ` Con otro trago sale Hyde ${['', 'una de cada siete veces', 'una de cada cuatro', 'una de cada tres', 'casi la mitad de las veces', 'la mitad de las veces'][n]}.` : ''}`, n < 6 ? [{ t: 'Otro trago', d: 'O contesta ya', f: trago }] : []); }; trago(); };

  // ---- Beatrice: cada fallo inmuniza
  A.rappaccini = async (P, H) => { const n = 1 + (H.pod.f || 0); await quita(P, 'rappaccini', n); di(P, n === 1 ? 'Aún no has fallado ninguna, así que es la dosis mínima: una.' : n === 2 ? 'Una, y otra más por tu fallo.' : `Una, y ${n - 1} más por tus fallos.`); };
  S.rappaccini = async Z => { await Z.fx(); const D_ = new Set(); Z.don('Cada intento que no valga es una dosis: suma 10 puntos al que sí.'); Z.y.falla = t => { const k = llano(t); if (k.length < 3 || D_.has(k) || D_.size >= 5) return false; D_.add(k); Z.y.mas = 10 * D_.size; Z.don(D_.size < 5 ? `Eso no era, pero ya son ${10 * D_.size} puntos más.` : 'Cinco dosis: 50 puntos más, y ya eres inmune. Ahora, la buena.'); return false; }; };

  // ---- Nemo: cuanto más hondo, menos falsas y menos aire
  const HONDO = [['10 metros', 'Una falsa menos y 20 segundos de aire', 20], ['100 metros', 'Dos falsas menos y 12 segundos de aire', 12], ['1000 metros', 'Tres falsas menos y 6 segundos de aire', 6]];
  A.nemo = async P => {
    await Efecto.corte('nemo'); const n = falsas(P).length, v = await elige_(P, '¿Hasta dónde bajas?', HONDO.map(([t, d], i) => ({ t, d, v: i, no: i && n <= i }))); await quita(P, 'nemo', v + 1, { corte: false, hondo: v }); const s = HONDO[v][2]; di(P, `Estás a ${HONDO[v][0]}. El aire se acaba:`);
    const e = debajo(P, `<p class="cuenta" aria-hidden="true">${s}</p>`).firstElementChild; for (let i = 1; i <= s; i++) P.relojes.push(setTimeout(() => { if (P.hecha) return; e.textContent = s - i; if (s - i <= 5) Sonido.toca('tic', { vol: .6 }); if (i === s) { P.dicho = 'Te has quedado sin aire.'; Pregunta.responde(null); } }, i * 1000));
  };
  S.nemo = async Z => { await Efecto.corte('nemo'); const v = await Poder.US.elige(Z, '¿A qué profundidad pescas una respuesta?', [{ t: '10 metros', d: 'Vale poco y se ve casi entera', v: 0 }, { t: '100 metros', d: 'Vale más y se ve a medias', v: 1 }, { t: '1000 metros', d: 'De las de 100 puntos, casi a oscuras', v: 2 }]), r = rara(Z, [[1], [2, 3], [4]][v], 4, 20), N = [...r.s], I = baraja(N.map((x, i) => i).filter(i => esLetra(N[i]))), V = new Set(I.slice(0, max(1, round(I.length * [.66, .42, .2][v])))); await Z.fx({ corte: false, hondo: v }); ficha(Z, `Pescada a ${HONDO[v][0]}.`, casillas(r.s, i => V.has(i))); Z.suelta(); };

  // ---- Smith: los cristales de dos relojes hacen una lente, y dos preguntas, una
  A.smith = async (P, H) => { P.tras.push(b => { H.pod.engrana = b ? 2 : 1; if (!b) P.dicho = 'Aún la puede arreglar la siguiente.'; }); di(P, 'Esta y la siguiente van juntas: con una que aciertes, basta.'); await obra(P, 'smith'); };
  Poder.ARRASTRA.push((P, pod, F) => { const e = pod.engrana; if (!e) return; pod.engrana = 0; const R = P.o.H.modo === 'ruleta'; if (e === 2) { P.mal = 1; P.tras.push((b, k) => { if (!b && k !== null) P.dicho = 'La anterior la sujeta: cuenta igual.'; }); } else { P.v += 1; P.tras.push(b => { if (b) P.dicho = R ? 'Y recuperas el medallón de antes.' : 'Y arregla la anterior: cuentan las dos.'; }); } F.push(() => di(P, e === 2 ? 'Va junto a la anterior, que era buena. Aunque la falles, cuenta.' : R ? 'Va junto a la anterior. Si aciertas, dos medallones.' : 'Va junto a la anterior. Si aciertas, cuentan las dos.')); });
  Poder.DE_RELOJ.push('smith', 'viajero');
  S.smith = async Z => { await Z.fx(); Z.y.cuerda = true; Z.y.mas = () => max(0, floor(Z.X.q)); Z.don('Lo que te sobre pasa al salto siguiente, y cada segundo suma un punto.'); };

  // ---- Lidenbrock: una voz por opción, y a escuchar
  A.lidenbrock = async P => {
    const L = libres(P); if (calma.matches) { const E = baraja([buena(P), ...falsas(P, 1)]); E.forEach(brilla); return di(P, E.length > 1 ? 'Una de estas dos ha devuelto el eco dos veces.' : 'Es la única que ha devuelto el eco dos veces.'); }
    await obra(P, 'lidenbrock'); di(P, 'Escucha: solo una devuelve el eco dos veces.'); const T = L.map(q => cinta(P, q, 9)), O = baraja(L.map((_, i) => i)), PASO = .62, V = .85, F_ = L.map(() => azar(.5, .78)), S_ = new Set(), son = (k, o) => { if (!S_.has(k)) { S_.add(k); Sonido.toca('ping', o); } };
    await new Promise(ok => { let t0 = 0; const fin = PASO * L.length + 1.9, f = ms => {
      if (P.hecha || !P.caja.isConnected) return ok(); t0 ||= ms; const t = (ms - t0) / 1000; T.forEach(({ g, W: w, H: h }, i) => {
        const s = t - .3 - O.indexOf(i) * PASO, d = F_[i] * (w - 8), va = (u, c, atras, a) => { const x = atras ? d - u * w / V : u * w / V; if (u < 0 || x < 0 || x > d) return; g.globalAlpha = a; g.fillStyle = c; for (const [k, q] of [[0, 1], [-3, .55], [-6, .25]]) { g.globalAlpha = a * q; g.fillRect(round(4 + x + (atras ? -k : k)), 1, 1, h - 2); } g.globalAlpha = 1; };
        g.fillStyle = '#1c1016'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2028'; for (let x = 0; x < w; x += 8) g.fillRect(x, h - 1, 4, 1); for (let k = 0; k < 5; k++) g.fillRect((k * 41 + i * 17) % w, (k * 3 + i) % h, 5, 1); g.fillStyle = '#ff8a5a'; g.fillRect(0, 2, 3, h - 4); if (s > d / w * V) { g.fillStyle = s - d / w * V < .25 ? '#ffffff' : '#9a4a34'; g.fillRect(round(4 + d), 1, 3, h - 2); }
        va(s, '#fff0e0', false, 1); const r = s - d / w * V; va(r, '#ffc09a', true, .9); if (es(L[i])) va(r - .3, '#ffc09a', true, .9); if (s > 0) son('a' + i, { vol: .5 }); if (r > d / w * V) son('b' + i, { vol: .32, tono: .84 }); if (es(L[i]) && r - .3 > d / w * V) son('c' + i, { vol: .32, tono: .84 }); });
      if (t > fin) return ok(); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    di(P, '¿Cuál ha sonado dos veces?');
  };
  S.lidenbrock = async Z => { const D_ = new Set(), L = []; for (let i = 0; i < 40 && L.length < 3; i++) { const r = rara(Z, [2, 3, 4], 6, 20); if (r && !D_.has(r.i)) { D_.add(r.i); L.push(r); } } await Z.fx(); L.forEach((_, i) => setTimeout(() => Sonido.toca('ping', { vol: .4, tono: .84 }), calma.matches ? 0 : i * 260)); Z.don(`<p>Tres ecos. Solo llega el final.</p><ul class="ecos">${L.map(r => { const w = r.s.split(' ').pop(); return `<li>…${esc(w.slice(-max(3, ceil(w.length * .45))))}${r.s.includes(' ') ? `<small>${num_(r.s.split(' ').length, 'palabra', 'palabras')}</small>` : ''}</li>`; }).join('')}</ul>`); };

  // ---- Maston: diez segundos y fuego
  const cuenta = (P, n) => { const e = debajo(P, `<p class="cuenta" aria-hidden="true">${n}</p>`).firstElementChild; for (let i = 1; i <= n; i++) P.relojes.push(setTimeout(() => { if (P.hecha) return; e.textContent = n - i || '¡Fuego!'; Sonido.toca('tic', { vol: .4 + .05 * i }); }, i * 1000)); };
  A.maston = async (P, H) => { await obra(P, 'maston'); const v = P.v; P.v *= 2; di(P, ruleta(H) ? 'Antes del cero hay dos medallones.' : 'Antes del cero, cuenta doble.'); cuenta(P, 10); P.relojes.push(setTimeout(() => { if (P.hecha) return; P.v = v; di(P, 'La bala ya va camino de la Luna. Ahora cuenta como siempre.'); }, 10000)); };
  S.maston = async Z => { await Z.fx(); let t = 10, e = null; const z = Z.don('<p>Si saltas antes del cero, 50 puntos más.</p><p class="cuenta" aria-hidden="true">10</p>'); e = z.querySelector('.cuenta'); Z.y.mas = () => t > 0 ? 50 : 0; Z.y.late = dt => { const a = ceil(t); t -= dt; const b = ceil(t); if (b === a || t < -1) return; if (t <= 0) { Z.y.late = null; Z.don('La bala ha salido sin ti. El salto vale lo de siempre.'); return; } e.textContent = b; Sonido.toca('tic', { vol: .5 }); }; };

  // ---- Fausto: una vela pasa por delante de cada opción, y una de las sombras tiene cuernos
  A.fausto = async P => {
    const L = libres(P); if (calma.matches) { const E = baraja([buena(P), ...falsas(P, 1)]); E.forEach(brilla); return di(P, E.length > 1 ? 'Una de estas dos da una sombra con cuernos.' : 'Es la única que da una sombra con cuernos.'); }
    await obra(P, 'fausto'); di(P, 'Una de las sombras tiene cuernos. Esa es la buena.'); const T = L.map(q => cinta(P, q, 13)), O = baraja(L.map((_, i) => i)), PASO = .74, V = .95; T.forEach(({ g, W: w, H: h }) => { g.fillStyle = '#160a12'; g.fillRect(0, 0, w, h); }); let son = -1;
    await new Promise(ok => { let t0 = 0; const f = ms => {
      if (P.hecha || !P.caja.isConnected) return ok(); t0 ||= ms; const t = (ms - t0) / 1000 - .35; if (t > PASO * L.length + .4) return ok(); const n = floor(t / PASO); if (n > son && n < L.length) { son = n; Sonido.toca('brasa', { vol: .35, tono: 1.2 }); }
      T.forEach(({ g, W: w, H: h }, i) => { const s = (t - O.indexOf(i) * PASO) / V, on = s > 0 && s < 1, X = round(w * .5), x = -6 + (w + 12) * s, b = on ? sin(PI * s) ** .6 : 0; g.fillStyle = '#160a12'; g.fillRect(0, 0, w, h); if (!on) return; for (let k = 0; k < w; k += 2) { const a = b * exp(-abs(k - x) / (w * .3)); if (a < .04) continue; g.globalAlpha = min(1, a); g.fillStyle = '#e8a04a'; g.fillRect(k, 0, 2, h - 1); } g.globalAlpha = 1;
        // la sombra se va al otro lado de la vela, y crece cuanto más cerca está: s = h / tan α
        const d = X - x, sx = round(X + lim(d * .34, -w * .2, w * .2)), c = '#120610', k = es(L[i]); g.globalAlpha = min(1, b * 1.2); g.fillStyle = c; g.fillRect(sx - 3, 6, 7, h - 7); g.fillRect(sx - 2, 3, 5, 4); if (k) { g.fillRect(sx - 3, 1, 1, 3); g.fillRect(sx + 3, 1, 1, 3); } g.globalAlpha = 1;
        g.fillStyle = '#6a3a24'; g.fillRect(0, h - 1, w, 1); g.fillStyle = '#fff6d8'; g.fillRect(round(x), h - 5, 2, 4); g.fillStyle = '#ffd34a'; g.fillRect(round(x), h - 8 + floor(t * 14) % 2, 2, 2); });
      requestAnimationFrame(f); }; requestAnimationFrame(f); });
    di(P, '¿Cuál tenía cuernos?');
  };
  // la sombra de una respuesta: de cada letra solo se ve hasta dónde sube y hasta dónde baja
  S.fausto = async Z => { const r = rara(Z, [3, 4], 5, 20), alto = c => /[bdfhklt]/.test(c) ? 'alta' : /[gjpqy]/.test(c) ? 'baja' : 'media', ancho = c => /[mw]/.test(c) ? 3 : /[iljtfr]/.test(c) ? 1 : 2; await Z.fx(); ficha(Z, 'La sombra de una respuesta rara: se ve qué letras suben y cuáles bajan.', `<div class="sombras" role="img" aria-label="${r.s.split(' ').map(w => num_(solo(w).length, 'letra', 'letras')).join(' y ')}">${r.s.split(' ').map(w => `<span>${[...llano(w)].map(c => esLetra(c) ? `<i class="${alto(c)}" style="--n:${ancho(c)}"></i>` : '').join('')}</span>`).join('')}</div>`); };

  // ---- La Emperatriz: sus osos leen la explicación con el telescopio, y no lo pillan todo
  A.emperatriz = async P => {
    await obra(P, 'emperatriz'); const R = raices(texto(buena(P))), T = P.o.p.x.split(/(\$[^$]*\$)/).map((s, i) => i % 2 ? s : s.replace(/[\p{L}\d]+/gu, w => { const k = llano(w); return R.has(k.slice(0, 5)) || w.length > 4 && Math.random() < .42 ? '…' : w; })).join('').replace(/…(\s*…)+/g, '…'); const z = di(P, T); z.firstElementChild.classList.add('explica'); Pregunta.encaja();
  };
  S.emperatriz = async Z => { const C = {}; Z.c.r.filter(r => r.k === 4).forEach(r => { const l = llano(pel(r.n))[0]?.toUpperCase(); if (/[A-Z]/.test(l || '')) C[l] = (C[l] || 0) + 1; }); const L = Object.entries(C).sort(([a], [b]) => a < b ? -1 : 1); await Z.fx(); Z.don(`<p>Las de 100 puntos empiezan por estas letras.</p><p class="lejos">${L.map(([l, n]) => `<span><b>${l}</b>${n > 1 ? `<small>×${n}</small>` : ''}</span>`).join('')}</p>`); };

  // ---- Lagado: financia todos los proyectos a la vez
  A.lagado = async (P, H) => {
    await obra(P, 'lagado'); const M = [], VAL = ruleta(H) ? [2, 1, .5, .5, .5] : [1.5, 1, .5, .25, .25], dice = () => { const n = M.length; di(P, n ? ruleta(H) ? ['', 'Con una hay dos medallones.', 'Con dos, un medallón.'][n] || 'Con tantas, un medallón y pasa el turno.' : `Con ${['', 'una', 'dos', 'tres', 'cuatro', 'cinco'][n]} cuenta ${coma(P.v * VAL[n - 1], 2)}.` : 'Marca todas las que quieras.', n ? [{ t: 'Me las quedo', f: () => { P.sonda = null; P.v *= VAL[n - 1]; const k = M.map(q => +q.dataset.k); if (n === 1) return Pregunta.responde(k[0]); P.marca = n; P.M = k.slice(0, -1); Pregunta.responde(k.at(-1)); } }] : []); };
    P.sonda = q => { const i = M.indexOf(q); if (i < 0) M.push(q); else M.splice(i, 1); Pincel.pinta(q, i < 0 ? 'losa:elegida' : 'losa'); q.setAttribute('aria-pressed', i < 0); Sonido.toca('tecla', { tono: i < 0 ? 1 : .75 }); dice(); }; dice();
  };
  S.lagado = async Z => { const P_ = Z.X.r.map(x => x.p ?? Z.PTS[x.k]), n = P_.length ? round(max(...P_) / 2) : 20; await Z.fx(); Z.y.mas = n; Z.don(P_.length ? `Destilado: la mitad de tu mejor salto, ${n} puntos más.` : 'Todavía no hay pepino que destilar, así que son 20 puntos más.'); };

  // ---- Micromegas: cambia de tamaño, y con él, lo que vale la pregunta
  A.micromegas = async (P, H) => {
    await Efecto.corte('micromegas'); const R = ruleta(H), n = falsas(P).length, v = await elige_(P, '¿De qué tamaño la quieres?', [{ t: 'Gigante', d: R ? 'Si aciertas, dos medallones' : 'Cuenta doble', v: 1 }, { t: 'Diminuta', d: R ? 'Dos falsas menos, pero pasa el turno' : 'Dos falsas menos y cuenta la mitad', v: 0, no: n < 1 }]);
    if (v) { await obra(P, 'micromegas', { corte: false, crece: 1 }); P.v *= 2; } else { await quita(P, 'micromegas', 2, { corte: false, crece: 0 }); P.v = R ? .5 : P.v / 2; } P.caja.classList.add(v ? 'gigante' : 'diminuta'); Pregunta.encaja(); di(P, v ? R ? 'Ahora es gigante: dos medallones.' : 'Ahora es gigante: cuenta doble.' : R ? 'Ahora es diminuta: el medallón, y pasa el turno.' : 'Ahora es diminuta: cuenta la mitad.'); P.tras.push(() => P.caja.classList.remove('gigante', 'diminuta'));
  };
  S.micromegas = async Z => { await Efecto.corte('micromegas'); const v = await Poder.US.elige(Z, '¿De qué tamaño va a ser tu respuesta?', [{ t: 'Diminuta', d: 'Seis letras o menos: 45 puntos más', v: 0 }, { t: 'Gigante', d: 'Catorce letras o más: 45 puntos más', v: 1 }]), n = i => solo(Z.c.r[i].n).length; await Z.fx({ corte: false, crece: v }); Z.y.mas = i => (v ? n(i) >= 14 : n(i) <= 6) ? 45 : 0; Z.don(v ? 'Gigante: con catorce letras o más, 45 puntos más.' : 'Diminuta: con seis letras o menos, 45 puntos más.'); Z.suelta(); };

  // ---- Cavor: seis mensajes desde la Luna
  A.cavor = async P => { const L = libres(P), F = falsas(P), N = L.map(() => 0); for (let i = 0; i < 6; i++) N[L.indexOf(!F.length || Math.random() < 2 / 3 ? buena(P) : una(F))]++; await obra(P, 'cavor', { E: L, n: N }); L.forEach((q, i) => dato(q, num_(N[i], 'mensaje', 'mensajes'))); di(P, 'Han llegado los seis. Cada uno acierta dos de cada tres veces.'); };
  S.cavor = async Z => { await Z.fx(); if (Z.X.j === 6) { Z.y.mas = 30; return Z.don('Ya es el último salto: 30 puntos más, sin rebote.'); } Z.y.tesoro = true; Z.don('Señal enviada: la mitad de este salto vuelve a sumarse en el último.'); };
  // ---- El Viajero: antes o después
  A.viajero = async P => {
    await Efecto.corte('viajero'); let pasos = 0; for (; pasos < 2 && libres(P).length > 1; pasos++) { const [q] = await senala(P, 1, pasos ? 'Queda un viaje. ¿Adónde vas?' : 'Toca una opción y te digo si la buena va antes o después.'), a = P.B.indexOf(q), b = P.B.indexOf(buena(P)), F = libres(P).filter(x => { const i = P.B.indexOf(x); return a === b ? i !== b : b < a ? i >= a : i <= a; }); await obra(P, 'viajero', { T: F, E: [q], rumbo: sign(b - a), corte: false, breve: pasos > 0, da: i => F[i] && fuera(F[i]) }); F.forEach(fuera); if (a === b) { brilla(q); return di(P, `Es esa: la ${letra(q)}.`); } di(P, `Va ${b < a ? 'antes' : 'después'} de la ${letra(q)}.`); }
  };
  // cada viaje se come cinco segundos del reloj y los paga
  S.viajero = async Z => { let n = 0; await Z.fx(); const q = () => max(0, Z.X.q), viaja = () => { if (q() <= 5.5) return pinta(); n++; Z.y.mas = 12 * n; Z.suma(-5); Sonido.toca('silba', { tono: 1 + .12 * n, vol: .8 }); pinta(); $('saTexto').focus({ preventScroll: true }); }, pinta = () => { const si = q() > 5.5; Z.don(n ? `Vienes de ${num_(5 * n, 'segundo', 'segundos')} atrás: ${12 * n} puntos más.` : 'Cada viaje se salta cinco segundos del reloj y suma 12 puntos.', si ? [{ t: 'Cinco segundos al futuro', d: '12 puntos más', f: viaja }] : []); }; pinta(); };

  // ---- Moriarty: tres confidentes, y uno miente
  A.moriarty = async P => {
    const L = libres(P), b = buena(P), n = P.B.length, largo = q => texto(q).length, M = [...L].sort((p, q) => largo(p) - largo(q)), K = [
      [q => P.B.indexOf(q) < n / 2, 'Está en la mitad de arriba.', 'Está en la mitad de abajo.'], [q => P.B.indexOf(q) % 2 === 0, 'Su letra es la a, la c o la e.', 'Su letra es la b o la d.'], [q => largo(q) > largo(M[floor((M.length - 1) / 2)]), 'Es de las largas.', 'Es de las cortas.'],
      [q => /^[aeiou]/.test(llano(texto(q))), 'Empieza por vocal.', 'No empieza por vocal.'], [q => /\d/.test(texto(q)), 'Lleva algún número.', 'No lleva ningún número.'], [q => /\s/.test(texto(q).trim()), 'Tiene más de una palabra.', 'Es una sola palabra.']], V = baraja(K.filter(k => new Set(L.map(k[0])).size > 1)).slice(0, 3);
    if (V.length < 3) { await quita(P, 'moriarty', 2); return di(P, 'Aquí no hay confidentes que valgan: fuera dos falsas.'); } const m = floor(Math.random() * 3); await obra(P, 'moriarty'); di(P, 'Dos dicen la verdad y uno miente.'); debajo(P, `<ul class="dichos">${V.map((k, i) => `<li>«${k[k[0](b) !== (i === m) ? 1 : 2]}»</li>`).join('')}</ul>`);
  };
  S.moriarty = async Z => { await Z.fx(); Z.y.mas = 20; Z.don('Escribe lo que sea. Si no vale, te busca una coartada: 40 puntos.'); Z.y.falla = t => { if (llano(t).length < 3) return false; Z.y.dicho = () => 'No valía, pero Moriarty le ha buscado una coartada: 40 puntos.'; Z.deja({ k: 1, p: 40, n: t[0].toUpperCase() + t.slice(1, 60) }); return true; }; };

  // ---- Sara: un espejo más por cada acierto
  const otroEspejo = (P, pod) => P.tras.push(b => { pod.espejo = b ? 1 : 0; });
  A.sara = async (P, H) => { otroEspejo(P, H.pod); await quita(P, 'sara', 1); di(P, 'Si aciertas, otro espejo: una falsa menos en la próxima. Y así hasta que falles.'); };
  Poder.ARRASTRA.push((P, pod, F) => { if (!pod.espejo) return; otroEspejo(P, pod); F.push(() => quita(P, 'sara', 1, { corte: false, breve: true })); });
  S.sara = async Z => {
    const r = rara(Z, [3, 4], 5, 22), N = [...r.s], ini = i => !i || N[i - 1] === ' ', voc = i => /[aeiou]/i.test(llano(N[i])), PASOS = [['Con las iniciales', ini], ['Con las vocales', voc], ['Con la mitad de lo que falta', i => i % 2 === 0]]; let n = 0; await Z.fx();
    const V = new Set(), pinta = () => Z.don(`<p>${n ? `Llevas ${num_(n, 'espejo', 'espejos')}: ${10 * n} puntos menos.` : 'Una respuesta rara, a oscuras. Cada espejo la ilumina un poco más.'}</p>${casillas(r.s, i => V.has(i))}`, n < 3 ? [{ t: 'Otro espejo', d: `${PASOS[n][0]}, por diez puntos`, f: () => { N.forEach((x, i) => { if (esLetra(x) && PASOS[n][1](i)) V.add(i); }); n++; Z.y.mas = -10 * n; Sonido.toca('listo', { vol: .6, tono: .9 + n * .1 }); pinta(); $('saTexto').focus({ preventScroll: true }); } }] : []); pinta();
  };
})();
