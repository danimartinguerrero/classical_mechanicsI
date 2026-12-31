// Qué hace cada poder en una pregunta. P es la pregunta (pregunta.js) y H, la mesa donde se juega: el examen, la ruleta o el banco de pruebas.
// H = { modo, sab, pod: la energía y lo que quede pendiente, guarda(), otra({ id, n }): otra pregunta, cambia(q, extra): contestar esa en vez de esta, repone(): si falla, sale otra,
//       vuelve(): esta misma vuelve luego, viento(), traga(), mas(): una de regalo, calienta() y frio(): si no hay de dónde, puesta(): cuánto se puede apostar, centro(): elegir asignatura }
(() => {
  const { fuera, libres, falsas, di, letra } = Pregunta, A = Poder.P;
  const zona = P => ({ Q: P.caja.querySelector('.enunciado'), O: P.B, raiz: P.caja });
  const obra = (P, sab, o = {}) => Efecto.lanza(sab, { ...zona(P), T: [], ...o });
  const quita = (P, sab, n, o) => { const F = falsas(P, n); return obra(P, sab, { T: F, da: i => F[i] && fuera(F[i]), ...o }); };
  const brilla = q => Pincel.pinta(q, 'losa:elegida'), buena = P => P.B.find(q => q.dataset.k === '0'), es = q => q.dataset.k === '0';
  const dato = (q, t) => { q.querySelector('.dato')?.remove(); q.append(crea('em', 'dato', t)); };
  // una tira de casillas debajo del texto de la opción, para espectros, cuentas y nubes
  function cinta(P, q, alto = 9) { const s = q.matches('.opcion') ? q.children[2] || q.lastElementChild : q, c = crea('canvas', 'cinta'); c.setAttribute('aria-hidden', 'true'); s.append(c); const z = Pincel.px(); c.style.height = alto * z + 'px'; c.width = max(20, floor(c.clientWidth / z)); c.height = alto; return { c, g: c.getContext('2d'), W: c.width, H: alto }; }
  // señalar una o varias opciones antes de contestar
  const senala = (P, n, t) => new Promise(ok => { const M = []; di(P, t); P.caja.classList.add('apunta'); P.ocupada = false; P.sonda = q => { if (M.includes(q)) { M.splice(M.indexOf(q), 1); return Pincel.pinta(q, 'losa'); } M.push(q); brilla(q); Sonido.toca('tecla'); if (M.length < n) return; P.sonda = null; P.ocupada = true; P.caja.classList.remove('apunta'); setTimeout(() => { M.forEach(q => Pincel.pinta(q, 'losa')); ok(M); }, calma.matches ? 0 : 160); }; });
  const elige = (P, t, L) => new Promise(ok => { const z = di(P, t, L.map(x => ({ ...x, f: () => { z.querySelectorAll('button').forEach(b => { b.disabled = true; }); ok(x.v); } }))); P.caja.classList.add('decide'); P.B.forEach(q => { q.inert = true; }); z.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); z.scrollIntoView({ block: 'nearest' }); }).then(v => { P.caja.classList.remove('decide'); P.B.forEach(q => { q.inert = false; }); return v; });

  // ---- quitar opciones
  A.newton = async (P, H) => { H.pod.cola = { de: 'newton', n: [1, 1] }; await quita(P, 'newton', 1); di(P, 'Te quedan dos manzanas, para las dos preguntas siguientes.'); };
  A.curie = async (P, H) => { H.pod.cola = { de: 'curie', n: [1, '?'] }; await quita(P, 'curie', 2); di(P, 'Queda actividad para una en la siguiente. Y luego, a cara o cruz.'); };
  A.tesla = async (P, H) => { H.pod.cola = { de: 'tesla', n: [0, 2] }; await quita(P, 'tesla', 2); di(P, 'La siguiente pregunta descansa. En la otra, dos más.'); };
  A.kepler = async (P, H) => { H.pod.orbita = 3; await quita(P, 'kepler', 1); di(P, 'Volverá a pasar dentro de tres preguntas.'); };
  A.fermi = async (P, H) => { P.tras.push(b => { if (b) H.pod.cola = { de: 'fermi', n: [2] }; }); await quita(P, 'fermi', 1); di(P, 'Si aciertas, dos menos en la siguiente.'); };
  A.noether = async P => { P.conserva = true; await quita(P, 'noether', 1); di(P, 'Si aciertas, el poder se conserva.'); };
  A.joule = async P => { await quita(P, 'joule', 1); };
  A.lorentz = async P => { await quita(P, 'lorentz', 2); };
  A.faraday = async (P, H) => { const F = falsas(P).slice(1), E = P.B.filter(q => !q.disabled && !F.includes(q)); await obra(P, 'faraday', { T: F, E, da: i => F[i] && fuera(F[i]) }); E.forEach(brilla); H.pod.c++; P.pinta(); di(P, 'Una de las dos encendidas es la buena.'); };
  A.wu = async P => { const par = P.B.indexOf(buena(P)) % 2 === 1, F = libres(P).filter(q => P.B.indexOf(q) % 2 === 1 !== par); await obra(P, 'wu', { T: F, da: i => F[i] && fuera(F[i]) }); F.forEach(fuera); di(P, par ? 'La buena está en un puesto par.' : 'La buena está en un puesto impar.'); };
  A.heisenberg = async P => {
    await Efecto.corte('heisenberg'); const x = await elige(P, '¿Qué mides de la buena?', [{ t: 'Posición', d: '¿Arriba o abajo?', v: 'x' }, { t: 'Tamaño', d: '¿Larga o corta?', v: 'p' }]); const n = P.B.length, b = buena(P), largo = q => q.children[2].textContent.length; let F, t;
    if (x === 'x') { const alta = q => P.B.indexOf(q) < ceil(n / 2); F = libres(P).filter(q => alta(q) !== alta(b)); t = alta(b) ? 'La buena está arriba.' : 'La buena está abajo.'; } else { const L = [...P.B].sort((p, q) => largo(q) - largo(p)).slice(0, ceil(n / 2)), l = L.includes(b); F = libres(P).filter(q => L.includes(q) !== l); t = l ? 'La buena es de las largas.' : 'La buena es de las cortas.'; }
    di(P, t); await obra(P, 'heisenberg', { T: F, corte: false, da: i => F[i] && fuera(F[i]) }); F.forEach(fuera);
  };
  A.planck = async (P, H) => {
    let n = 3; await obra(P, 'planck'); const v0 = P.v, pide = () => di(P, H.modo === 'ruleta' ? `Te ${n === 1 ? 'queda un cuanto' : `quedan ${['', '', 'dos', 'tres'][n]} cuantos`}. Con más de uno, luego pasa el turno.` : `Te ${n === 1 ? 'queda un cuanto' : `quedan ${['', '', 'dos', 'tres'][n]} cuantos`}. Ahora la pregunta vale ${coma(P.v, 2)}.`, falsas(P).length ? [{ t: 'Gastar un cuanto', f: gasta }] : []);
    async function gasta() { if (P.ocupada || P.hecha || !falsas(P).length) return; n--; P.v = H.modo === 'ruleta' ? n < 2 ? min(v0, .5) : v0 : v0 * (n + 1) / 4; P.ocupada = true; await quita(P, 'planck', 1, { corte: false, breve: true }); P.ocupada = false; if (n) pide(); else di(P, H.modo === 'ruleta' ? 'Sin cuantos. Después pasa el turno.' : `Sin cuantos. La pregunta vale ${coma(P.v, 2)}.`); } pide();
  };
  A.hawking = async P => {
    di(P, 'Van a empezar a evaporarse. No esperes demasiado.'); await obra(P, 'hawking'); let s = 0; const F = falsas(P); [7, 5, 3.5, 2.5].slice(0, F.length).forEach((d, i) => { s += d; P.relojes.push(setTimeout(() => { if (P.hecha) return; Efecto.lanza('hawking', { ...zona(P), T: [F[i]], corte: false, breve: true, ligero: true, da: () => fuera(F[i]) }); if (i === F.length - 1) di(P, '¡Ya! Es la única que queda.'); }, s * 1000)); });
    P.relojes.push(setTimeout(() => { if (P.hecha) return; P.sonda = null; P.dicho = 'Se ha evaporado todo.'; Pregunta.responde(null); }, (s + 4) * 1000));
  };

  // ---- medir y comparar
  A.rutherford = async P => {
    await Efecto.corte('rutherford'); for (let i = 0; i < 2 && libres(P).length > 1; i++) { const [q] = await senala(P, 1, i ? 'Te queda una partícula. ¿A cuál?' : 'Toca la opción a la que quieres disparar.'); await obra(P, 'rutherford', { T: es(q) ? [] : [q], E: es(q) ? [q] : [], corte: false, da: () => { if (!es(q)) fuera(q); } }); if (es(q)) { brilla(q); return di(P, `¡Rebota! El núcleo está en la ${letra(q)}.`); } } di(P, 'Las han atravesado. Ahí no había nada.');
  };
  A.maxwell = async P => {
    await Efecto.corte('maxwell'); const [q] = await senala(P, 1, 'Toca la opción que quieres mandar a la puerta.'); if (es(q)) { await obra(P, 'maxwell', { E: [q], corte: false }); brilla(q); return di(P, `El demonio la deja pasar: es la ${letra(q)}.`); }
    const F = [q, ...falsas(P).filter(x => x !== q).slice(0, 1)]; await obra(P, 'maxwell', { T: F, corte: false, da: i => F[i] && fuera(F[i]) }); di(P, F.length > 1 ? 'No pasa. Y de paso echa a otra.' : 'No pasa.');
  };
  A.gauss = async P => {
    if (libres(P).length < 3) { const F = falsas(P); await obra(P, 'gauss', { T: F, E: [buena(P)], da: i => F[i] && fuera(F[i]) }); return; }
    await Efecto.corte('gauss'); const M = await senala(P, 2, 'Toca las dos opciones que quieres rodear.'), si = M.some(es), F = libres(P).filter(q => M.includes(q) !== si); await obra(P, 'gauss', { T: F, E: M, si, corte: false, da: i => F[i] && fuera(F[i]) }); F.forEach(fuera); di(P, si ? 'Sale flujo: la buena está dentro.' : 'Flujo cero: dentro no hay nada.');
  };
  A.coulomb = async P => {
    await Efecto.corte('coulomb'); const [q] = await senala(P, 1, 'Toca la opción desde la que quieres medir.'), d = abs(P.B.indexOf(q) - P.B.indexOf(buena(P))); await obra(P, 'coulomb', { E: [q, buena(P)], a: q, d, corte: false }); if (!d) brilla(q); dato(q, d ? `a ${num_(d, 'puesto', 'puestos')}` : 'aquí'); di(P, d ? `La buena está a ${num_(d, 'puesto', 'puestos')} de la ${letra(q)}.` : `Has dado con ella: es la ${letra(q)}.`);
    P.B.filter(x => !x.disabled && x !== q && abs(P.B.indexOf(x) - P.B.indexOf(q)) !== d).forEach(fuera); if (d) fuera(q);
  };
  A.arquimedes = async P => {
    if (libres(P).length < 3) { const F = falsas(P); await obra(P, 'arquimedes', { T: F, E: [buena(P), F[0]], da: i => F[i] && fuera(F[i]) }); return; }
    await Efecto.corte('arquimedes'); const M = await senala(P, 2, 'Toca las dos opciones que quieres colgar.'), b = M.find(es), F = b ? libres(P).filter(q => q !== b) : M; await obra(P, 'arquimedes', { E: M, T: F, peso: b ? M.indexOf(b) : -1, corte: false, da: i => F[i] && fuera(F[i]) }); F.forEach(fuera); if (b) brilla(b); di(P, b ? `Se inclina hacia la ${letra(b)}.` : 'Está en equilibrio: las dos eran falsas.');
  };
  A.kovalevskaya = async P => { const F = falsas(P), q = !F.length || Math.random() < .75 ? buena(P) : F[0]; await obra(P, 'kovalevskaya', { E: [q] }); brilla(q); di(P, `Se ha parado en la ${letra(q)}. Tres de cada cuatro veces acierta.`); };
  // probabilidades de verdad: se elige el reparto y luego, con esas mismas probabilidades, en qué puesto cae la buena
  A.born = async P => {
    const L = libres(P), n = L.length, W = { 1: [1], 2: [.7, .3], 3: [.6, .27, .13], 4: [.56, .24, .13, .07], 5: [.5, .22, .14, .09, .05] }[n].map(x => x * azar(.85, 1.15)), s = W.reduce((a, b) => a + b, 0), E = W.map(x => round(x / s * 100)); E[0] += 100 - E.reduce((a, b) => a + b, 0); let u = Math.random() * 100, j = 0; while (j < n - 1 && u >= E[j]) u -= E[j++];
    const O = baraja(L.filter(q => !es(q))); O.splice(j, 0, buena(P)); di(P, 'La probabilidad de que sea cada una.'); const T = O.map(q => cinta(P, q, 7)); await obra(P, 'born', { p: O.map((q, i) => ({ q, v: E[i] / 100 })), E: O });
    O.forEach((q, i) => { dato(q, `${E[i]} %`); const { g, W: a, H: h } = T[i], r = dado(i * 7 + 3); for (let k = 0; k < a * h * E[i] / 100 * 1.5; k++) { const x = floor(a * E[i] / 100 * (.5 + (r() + r() + r() - 1.5) * .62)), y = floor(r() * h); g.fillStyle = ['#2a4c9a', '#3f74d0', '#17357a', '#5fb0ff'][floor(r() * 4)]; g.fillRect(max(0, x), y, 1 + floor(r() * 2), 1); } });
  };
  A.boltzmann = async P => {
    const L = libres(P), n = L.length, fiable = [.85, .88, .78, .7][P.o.p.n || 1], O = baraja(L.filter(q => !es(q))); O.splice(Math.random() < fiable ? 0 : min(1, n - 1), 0, buena(P)); const e = O.map((_, i) => i ? azar(.45, .9) + i * .45 : 0), w = e.map(x => exp(-x)), s = w.reduce((a, b) => a + b, 0), N = O.map(() => 0); for (let i = 0; i < 100; i++) { let u = Math.random() * s, j = 0; while (j < n - 1 && u >= w[j]) u -= w[j++]; N[j]++; } for (let j = 1; j < n; j++) if (N[j] >= N[0]) { [N[0], N[j]] = [N[j], N[0]]; if (N[0] === N[j]) { N[0]++; N[j]--; } }
    di(P, 'Lo normal es que la más llena sea la buena.'); const T = O.map(q => cinta(P, q, 7)); await obra(P, 'boltzmann', { E: O, n: N });
    O.forEach((q, i) => { dato(q, N[i]); const { g, W: a } = T[i], f = max(12, floor(a / 3)); for (let k = 0; k < N[i]; k++) { const x = k % f * 3, y = 5 - floor(k / f) * 3; if (y < 0) break; g.fillStyle = '#5a1f2a'; g.fillRect(x, y, 2, 2); g.fillStyle = ['#c23a34', '#e0603a', '#a82c3c'][(k * 7 + i) % 3]; g.fillRect(x, y, 2, 1); } });
  };
  A.payne = async P => {
    const r = dado(floor(Math.random() * 1e6)), base = []; while (base.length < 7) { const x = .05 + r() * .9; if (base.every(y => abs(x - y) > .055)) base.push(x); } di(P, 'Busca la opción con las mismas líneas que la estrella.'); const z = P.caja.querySelector('.enunciado'), s = cinta(P, z, 9), T = P.B.map(q => q.disabled ? null : cinta(P, q, 9));
    const traza = ({ g, W: w, H: h }, L) => { const q = dado(5); for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const l = 1 + floor(q() * 4); g.fillStyle = Efecto.arco(lim(x / w + (q() - .5) * .03, 0, 1)); g.fillRect(x, y, l, 1); x += l; } for (const u of L) { g.fillStyle = '#0a0618'; g.fillRect(round(u * (w - 2)), 0, 2, h); } g.fillStyle = '#1a0f33'; g.fillRect(0, h - 1, w, 1); };
    const F = P.B.map(q => { if (es(q)) return base; const L = [...base]; for (const i of baraja(rango(7, i => i), r).slice(0, 3)) { let x, k = 0; do { x = lim(L[i] + (r() < .5 ? -1 : 1) * (.05 + r() * .07), .03, .96); } while (++k < 30 && L.some((y, j) => j !== i && abs(x - y) < .04)); L[i] = x; } return L; }); await obra(P, 'payne', { L: base, E: libres(P) }); traza(s, base); T.forEach((t, i) => t && traza(t, F[i]));
  };
  // la caza del bosón: fondo que cae, un pico que solo crece en la buena y una fluctuación que engaña al principio
  A.higgs = async P => {
    di(P, 'Espera a que se junten datos y busca el pico en 125.'); const L = libres(P), T = L.map(q => cinta(P, q, 14)); await obra(P, 'higgs', { E: L }); const falsa = floor(Math.random() * L.length), w = T[0].W, n = floor(w / 2), D = L.map(() => new Float32Array(n)), pico = .42; let t0 = 0, a = 0;
    const f = ms => {
      if (P.hecha || !P.caja.isConnected) return; t0 ||= ms; const t = (ms - t0) / 1000; if (ms - a > 90) { a = ms; L.forEach((q, i) => { const h = D[i]; for (let k = 0; k < n * .22; k++) { const u = Math.random(), x = -Math.log(1 - u * .75) / 1.39; h[min(n - 1, floor(x * n))]++; } if (es(q)) for (let k = 0; k < 2; k++) if (Math.random() < .85) h[floor(lim(pico + (Math.random() + Math.random() - 1) * .035, 0, .99) * n)]++; if (i === falsa && !es(q) && t < 3) h[floor(lim(.72 + (Math.random() - .5) * .04, 0, .99) * n)] += Math.random() < .5 ? 1 : 0; const m = max(6, ...h), { g, H: H_ } = T[i]; g.fillStyle = '#1a1038'; g.fillRect(0, 0, w, H_); for (let k = 0; k < n; k++) { const y = round(h[k] / m * (H_ - 3)); g.fillStyle = k % 2 ? '#ffb84a' : '#ffd27a'; g.fillRect(k * 2, H_ - 2 - y, 2, y); g.fillStyle = '#fff3c0'; if (y) g.fillRect(k * 2, H_ - 2 - y, 2, 1); } g.fillStyle = '#ff6f5e'; g.fillRect(floor(pico * n) * 2, H_ - 2, 2, 2); }); } requestAnimationFrame(f);
    }; requestAnimationFrame(f); L.forEach(q => q.querySelector('.cinta').insertAdjacentHTML('afterend', `<i class="escala" style="left:${pico * 100}%">125</i>`));
  };
  A.feynman = async P => { await obra(P, 'feynman'); const z = di(P, P.o.p.x); z.firstElementChild.classList.add('explica'); Pregunta.encaja(); };

  // ---- cambiar las reglas
  A.einstein = async P => { P.vidas = 1; P.otraVez = async q => { P.ocupada = true; di(P, 'Esa no. El tiempo se estira y te da para elegir otra.'); await obra(P, 'einstein', { T: [q], corte: false, breve: true, da: () => fuera(q) }); fuera(q); P.ocupada = false; }; di(P, 'Si fallas, podrás cambiar de respuesta.'); await obra(P, 'einstein'); };
  A.carnot = async (P, H) => { const v0 = P.v; P.vidas = 9; let n = 0; P.otraVez = async q => { n++; P.v = H.modo === 'ruleta' ? .5 : v0 * max(0, 1 - n / 3); P.ocupada = true; await obra(P, 'carnot', { T: [q], corte: false, breve: true, da: () => fuera(q) }); fuera(q); P.ocupada = false; di(P, H.modo === 'ruleta' ? 'Esa no. Prueba otra, pero después pasa el turno.' : P.v ? `Esa no. Si aciertas ahora, cuenta ${coma(P.v, 2)}.` : 'Esa no. Ya no queda rendimiento, pero termina el ciclo.'); }; di(P, 'Contesta hasta que aciertes. Cada intento rinde menos.'); await obra(P, 'carnot'); };
  A.schrodinger = async P => { P.marca = 2; di(P, 'Marca dos respuestas.'); await obra(P, 'schrodinger'); };
  A.euler = async P => { P.falsa = true; di(P, 'Esta vez aciertas si señalas una falsa.'); await obra(P, 'euler'); };
  A.dirac = async P => { P.v *= .5; const F = falsas(P); await obra(P, 'dirac', { T: F, E: [buena(P)], da: i => F[i] && fuera(F[i]) }); F.forEach(fuera); brilla(buena(P)); di(P, 'Toda la probabilidad, en un punto.'); };
  A.galileo = async (P, H) => { P.mal = null; P.tras.push(b => { if (!b) { H.repone(); P.dicho = 'Sale otra.'; } }); di(P, 'Si fallas, te retractas y sale otra.'); await obra(P, 'galileo'); };
  A.clairaut = async (P, H) => { P.mal = H.modo === 'ruleta' ? 0 : null; P.tras.push(b => { if (!b) { H.vuelve(); P.dicho = H.modo === 'ruleta' ? 'Volverá en tu próximo turno.' : 'Volverá al final.'; } }); di(P, H.modo === 'ruleta' ? 'Si la fallas, volverá en tu próximo turno.' : 'Si la fallas, volverá al final.'); await obra(P, 'clairaut'); };
  A.rubin = async (P, H) => { P.mal = .5; di(P, H.modo === 'ruleta' ? 'Si fallas, no pierdes el turno.' : 'Si fallas, cuenta medio acierto.'); await obra(P, 'rubin'); };
  A.kelvin = async (P, H) => { P.mal = null; H.pod.hielo = 1; di(P, H.modo === 'ruleta' ? 'En esta y en tu siguiente pregunta, si fallas no pierdes el turno.' : 'En esta y en la siguiente, los fallos no cuentan.'); await obra(P, 'kelvin'); };
  A.meitner = async (P, H) => { P.v *= 2; P.tras.push(b => { if (b) H.pod.c += ceil(Poder.tope(H.sab, H.modo) / 2); }); di(P, H.modo === 'ruleta' ? 'Se juegan dos medallones.' : 'Si aciertas, cuenta doble.'); await obra(P, 'meitner'); };
  A.pascal = async (P, H) => { P.v *= 2; P.mal = null; di(P, H.modo === 'ruleta' ? 'Dos medallones, o seguir como estabas.' : 'Doble si aciertas. Si fallas, no cuenta.'); await obra(P, 'pascal'); };
  A.chatelet = async (P, H) => { P.tras.push(b => { if (b) H.pod.vel = 2; }); di(P, H.modo === 'ruleta' ? 'Si aciertas, en tu siguiente pregunta habrá dos medallones.' : 'Si aciertas, la siguiente contará doble.'); await obra(P, 'chatelet'); };
  A.lagrange = async (P, H) => { await Efecto.corte('lagrange'); const m = H.puesta(), R = H.modo === 'ruleta', x = await elige(P, '¿Cuánto vale λ?', [{ t: '×2', d: R ? 'Dos medallones, o pierdes uno' : 'Cuenta doble, o resta uno', v: 2 }, { t: '×3', d: R ? 'Tres medallones, o pierdes dos' : 'Cuenta triple, o resta dos', v: 3, no: m < 2 }]); P.v *= x; P.mal = 1 - x; di(P, R ? `${x === 2 ? 'Dos' : 'Tres'} medallones si aciertas. Si fallas, pierdes ${x === 2 ? 'uno' : 'dos'}.` : `Cuenta ${x === 2 ? 'doble' : 'triple'}. Si fallas, resta ${x === 2 ? 'uno' : 'dos'}.`); await obra(P, 'lagrange', { corte: false }); };
  A.lagrange.no = (P, H) => H.puesta() ? '' : H.modo === 'ruleta' ? 'Necesitas al menos un medallón que apostar.' : 'Necesitas al menos un acierto que apostar.';
  A.gibbs = async (P, H) => { await Efecto.corte('gibbs'); const R = H.modo === 'ruleta', x = await elige(P, '¿En qué te la gastas?', [{ t: 'Orden', d: 'Quitar dos falsas', v: 'h' }, { t: 'Desorden', d: R ? 'Jugar por dos medallones' : 'Que cuente doble', v: 's' }]); if (x === 'h') { di(P); return quita(P, 'gibbs', 2, { corte: false }); } P.v *= 2; di(P, R ? 'Se juegan dos medallones.' : 'Si aciertas, cuenta doble.'); await obra(P, 'gibbs', { corte: false }); };
  A.clausius = async (P, H) => { P.tras.push(b => { if (b) P.dicho = H.calienta(); }); di(P, H.modo === 'ruleta' ? 'Si aciertas, el calor de otro pasa a ti.' : 'Si aciertas, tu último fallo cuenta medio acierto.'); await obra(P, 'clausius'); };
  A.clausius.no = (P, H) => H.frio();
  A.hilbert = async (P, H) => { H.mas(); di(P, 'Cabe una más: después de esta sale otra de regalo.'); await obra(P, 'hilbert'); };

  // ---- los de primero: mirar, seguir con la vista y arriesgar
  A.leibniz = async (P, H) => { const n = H.puesta(), R = H.modo === 'ruleta'; P.v *= R ? 2 : min(2, 1 + n / 5); di(P, R ? 'Se juegan dos medallones.' : `Con ${num_(n, 'acierto', 'aciertos')}, esta cuenta ${coma(P.v, 2)}.`); await obra(P, 'leibniz', { n }); };
  A.leibniz.no = (P, H) => H.modo === 'ruleta' ? H.puesta() < 2 ? 'Necesitas al menos dos medallones. Guárdalo.' : '' : H.puesta() ? '' : 'Aún no llevas ningún acierto que sumar. Guárdalo.';
  A.cauchy = async P => {
    await obra(P, 'cauchy'); di(P, 'Contesta. Si está mal, levantará la ceja. Si está bien, a veces también.'); P.sonda = (q, k) => {
      P.sonda = null; if (es(q) && Math.random() > 1 / 3) return Pregunta.responde(k); Sonido.toca('madera', { tono: .8 }); brilla(q); const otra = () => Pincel.pinta(q, 'losa'); P.sonda = (x, j) => { P.sonda = null; otra(); Pregunta.responde(j); };
      di(P, `Ha levantado la ceja. ¿Seguro que es la ${letra(q)}? Si no, toca otra.`, [{ t: `Sí, la ${letra(q)}`, f: () => { P.sonda = null; Pregunta.responde(k); } }]);
    };
  };
  A.riemann = async (P, H) => { await obra(P, 'riemann'); H.parte(); };
  A.cantor = async P => { const L = libres(P), F = baraja(L).slice(0, L.length > 3 ? 2 : 1), hay = !F.some(es); await obra(P, 'cantor', { T: F, da: i => F[i] && fuera(F[i]) }); F.forEach(fuera); if (hay) return di(P, `La buena sigue en la lista. Ya ${libres(P).length > 1 ? `solo son ${libres(P).length}` : 'solo queda ella'}.`); P.dicho = 'No estaba en la lista: la has encontrado tú.'; P.ocupada = false; Pregunta.responde(0); };
  // cada falsa lleva la onda contraria de otra. Si son impares, una sobra y se va
  A.fourier = async P => {
    let F = falsas(P); if (F.length % 2) { const x = F.pop(); await obra(P, 'fourier', { T: [x], da: () => fuera(x) }); } else await obra(P, 'fourier'); if (!F.length) return di(P, 'Se ha anulado la que quedaba.'); di(P, 'Busca las parejas que se anulan: donde una sube, la otra baja. La buena no tiene pareja.');
    const r = dado(floor(Math.random() * 1e6)), onda = () => { const A_ = rango(4, i => [(.45 + r() * .55) / (1 + i * .35), r() * TAU]); return u => A_.reduce((a, [m, f], i) => a + m * sin((i + 1) * u * TAU + f), 0) / 2.1; }, W = rango(F.length / 2, onda), pinta = (q, f) => { const { g, W: w, H: h } = cinta(P, q, 15), m = (h - 1) / 2; g.fillStyle = '#1a0f33'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a3a78'; for (let x = 0; x < w; x += 5) g.fillRect(x, m, 3, 1); let a; for (let x = 0; x < w; x++) { const y = round(m - lim(f(x / w), -1, 1) * (m - 1)), y0 = min(y, a ?? y), y1 = max(y, a ?? y); g.fillStyle = '#b0482a'; g.fillRect(x, y0 + 1, 1, y1 - y0 + 1); g.fillStyle = y < m ? '#ffd08a' : '#ff8f5a'; g.fillRect(x, y0, 1, max(1, y1 - y0)); a = y; } };
    F.forEach((q, i) => { const f = W[i >> 1]; pinta(q, i % 2 ? u => -f(u) : f); }); pinta(buena(P), onda());
  };
  A.taylor = async (P, H) => { P.cerca = H.modo === 'ruleta' ? .5 : .75; di(P, H.modo === 'ruleta' ? 'Si te quedas a un puesto de la buena, medallón. Pero luego pasa el turno.' : 'Si te quedas a un puesto de la buena, cuenta tres cuartos.'); await obra(P, 'taylor'); };
  A.agnesi = async (P, H) => {
    await Efecto.corte('agnesi'); const R = H.modo === 'ruleta', B_ = baraja(['quita', 'doble', 'rana']), x = await elige(P, 'Tres frascos. ¿Cuál destapas?', ['El verde', 'El violeta', 'El dorado'].map((t, v) => ({ t, v }))), que = B_[x], F = que === 'quita' ? falsas(P).slice(1) : [], dentro = { quita: 'uno que deja solo una falsa', doble: R ? 'uno de dos medallones' : 'uno que cuenta doble', rana: 'una rana' };
    await obra(P, 'agnesi', { T: F, frasco: x, que, corte: false, da: i => F[i] && fuera(F[i]) }); if (que === 'doble') P.v *= 2; if (que === 'rana') { H.pod.c++; Sonido.toca('croa', { dura: .95 }); P.pinta(); }
    di(P, `${{ quita: 'Solo queda una falsa.', doble: R ? 'Se juegan dos medallones.' : 'Si aciertas, cuenta doble.', rana: 'Croac. Era una rana, y te recarga un poco.' }[que]} En los otros había ${B_.filter(b => b !== que).map(b => dentro[b]).join(' y ')}.`);
  };
  A.green = async (P, H) => { H.pod.molino = 1; await quita(P, 'green', 1); di(P, 'El molino sigue girando: ahora también se recarga si fallas.'); };
  // la carrera de bolas: la de la buena llega antes, y no por mucho
  A.stokes = async P => {
    const L = libres(P); if (calma.matches) { const E = baraja([buena(P), ...falsas(P, 1)]); E.forEach(brilla); return di(P, E.length > 1 ? 'Estas dos han llegado las primeras. Una es la buena.' : 'Ha llegado la primera.'); }
    await obra(P, 'stokes'); di(P, 'Preparadas… Mira bien cuál llega primero.'); const T = L.map(q => cinta(P, q, 9)), v = baraja([.93, .89, .85, .8]), V = L.map(q => es(q) ? 1 : v.pop()), C = ['#ff8a6a', '#ffd06a', '#8fe08a', '#7fc8ff', '#d8a0ff'], D_ = 2.5; await new Promise(ok => {
      let t0 = 0; const f = ms => {
        if (P.hecha || !P.caja.isConnected) return ok(); t0 ||= ms; const t = (ms - t0) / 1000 - .9; T.forEach(({ g, W: w, H: h }, i) => { const x = lim(t * V[i] / D_, 0, 1) * (w - 10) + 4; g.fillStyle = '#123a58'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c5274'; for (let k = 0; k < 7; k++) g.fillRect((k * 37 + i * 11) % w, 1 + (k * 5 + i) % (h - 2), 7, 1); g.fillStyle = '#ffe9a0'; for (let y = 0; y < h; y += 2) g.fillRect(w - 5, y, 1, 1); if (x >= w - 6) return; g.fillStyle = 'rgba(190,235,255,.35)'; if (t > 0) g.fillRect(max(0, x - 14), h / 2, 11, 1); g.fillStyle = '#071a2c'; g.fillRect(x - 3, 2, 6, 6); g.fillStyle = C[i % 5]; g.fillRect(x - 2, 1, 4, 6); g.fillRect(x - 3, 2, 6, 4); g.fillStyle = '#ffffff'; g.fillRect(x - 1, 2, 1, 1); });
        if (t > 0 && !f.ya) { f.ya = 1; Sonido.toca('listo', { vol: .5 }); } if (t > D_ / min(...V) + .2) return ok(); requestAnimationFrame(f);
      }; requestAnimationFrame(f);
    }); T.forEach(x => x.c.remove()); if (!P.hecha) di(P, 'Ya han llegado todas. ¿Cuál ha sido la primera?');
  };
  // apretar la suerte: cada falsa que se descarta suma, y descartar la buena lo acaba todo
  A.euclides = async (P, H) => {
    await obra(P, 'euclides'); const R = H.modo === 'ruleta', v0 = P.v, para = t => { P.sonda = null; P.caja.classList.remove('apunta'); di(P, t); }, cuanto = () => R ? '' : ` Ahora cuenta ${coma(P.v, 2)}.`, pide = t => di(P, t, P.v > v0 || R && P._d ? [{ t: 'Ya está, contesto', f: () => para(R ? 'Contesta entre las que quedan.' : `Contesta entre las que quedan.${cuanto()}`) }] : []);
    P.caja.classList.add('apunta'); P._d = 0; P.tras.push(() => P.caja.classList.remove('apunta')); P.sonda = q => { if (es(q)) { P.sonda = null; P.dicho = 'Has descartado la buena, y de ahí sale el absurdo.'; return Pregunta.responde(null); } fuera(q); P._d++; Sonido.toca('taco', { tono: .9 + P._d * .1 }); if (!R) P.v += .25; if (libres(P).length > 1) return pide(`Fuera.${cuanto()} ¿Alguna más?`); if (R) P.v = max(P.v, 2); para(`Solo queda una: queda demostrado.${R ? ' Y se juegan dos medallones.' : cuanto()}`); }; pide('Toca una que sepas que es falsa.');
  };
  A.hipatia = async (P, H) => { const n = min(4, H.pod.usos || 1); await quita(P, 'hipatia', n, { n }); di(P, ['Corte recto: sale un círculo. La próxima vez quitará dos.', 'Más inclinado: sale una elipse. La próxima vez quitará tres.', 'Como la generatriz: sale una parábola.', 'Casi vertical: sale una hipérbola.'][n - 1]); };
  A.grassmann = async P => {
    const M = ['numeros', 'calculo', 'varias', 'algebra', 'geometria', 'ecuaciones-diferenciales', 'ecuaciones'], K = BARAJAS.map(b => b.id).filter(k => PREGUNTAS[k] && k !== P.o.id && M.includes(k) !== M.includes(P.o.id) && k !== 'ecuaciones'), F = falsas(P, 2), T = []; for (let i = 0; T.length < F.length && i < 200; i++) { const L = PREGUNTAS[K[floor(Math.random() * K.length)]], t = L[floor(Math.random() * L.length)].o[0]; if (t.length < 70 && !T.includes(t)) T.push(t); }
    await obra(P, 'grassmann', { T: F, da: i => { const e = F[i]?.querySelector(':scope > span'); if (e && T[i]) { e.innerHTML = prosa(T[i]); Pregunta.encaja(); } } }); di(P, F.length > 1 ? 'Dos falsas vienen ahora de otra asignatura.' : 'La falsa viene ahora de otra asignatura.');
  };
  // los trileros: la buena se ve un momento, se tapan todas y se cambian de sitio
  A.galois = async P => {
    const L = libres(P), b = buena(P), h = max(...L.map(q => q.offsetHeight)), dia = calma.matches; await obra(P, 'galois', { E: [b] }); brilla(b); di(P, 'Es esta. No la pierdas de vista.'); await new Promise(ok => setTimeout(ok, dia ? 0 : 900)); if (P.hecha) return; L.forEach(q => { q.style.height = h + 'px'; q.classList.add('tapada'); Pincel.pinta(q, 'losa'); });
    const era = letra(b), C = await Poder.trile(L, 4); if (Pregunta.viva !== P || P.hecha) return; const Z = P.caja.querySelector('.opciones'); P.B = [...Z.querySelectorAll('.opcion')]; P.L = P.B.map(q => +q.dataset.k); P.B.forEach((q, i) => { q.querySelector('b').textContent = 'abcde'[i]; q.setAttribute('aria-label', `Opción ${'abcde'[i]}, tapada`); }); const pos = L.map(q => letra(q));
    P.tras.push(() => L.forEach(q => { q.classList.remove('tapada'); q.style.height = ''; q.removeAttribute('aria-label'); })); di(P, dia ? `La buena era la ${era}. Luego se han cambiado: ${C.map(([i, j]) => `${pos[i]} con ${pos[j]}`).join(', ')}.` : '¿Dónde está?');
  };
  A.hooke = async (P, H) => { P.tras.push((b, k) => { if (!b && k !== null) { H.pod.muelle = 1; P.dicho = 'Pero el muelle se queda estirado.'; } }); di(P, H.modo === 'ruleta' ? 'Si fallas, en la siguiente que aciertes habrá dos medallones.' : 'Si fallas, la siguiente que aciertes contará doble.'); await obra(P, 'hooke'); };
  // la arena se junta donde la placa no se mueve. La figura de la buena es igual por los dos lados
  A.germain = async P => {
    di(P, 'Busca la figura simétrica: igual por la izquierda que por la derecha.'); const L = libres(P), T = L.map(q => cinta(P, q, 19)), r = dado(floor(Math.random() * 1e6)), M = baraja([[1, 4], [2, 5], [3, 5], [2, 3], [1, 6], [4, 6], [3, 6]], r); await obra(P, 'germain');
    L.forEach((q, i) => { const { g, W: w, H: h } = T[i], [n, m] = M[i], a = min(w, 57), x0 = floor((w - a) / 2), s = r() < .5 ? 1 : -1, d = es(q) ? 0 : (.16 + r() * .12) * (r() < .5 ? 1 : -1), f = (x, y) => cos(n * PI * x / 2) * cos(m * PI * y / 2) + s * cos(m * PI * x / 2) * cos(n * PI * y / 2); g.fillStyle = '#2a1a3e'; g.fillRect(x0, 0, a, h); g.fillStyle = '#3a2756'; for (let k = 0; k < 26; k++) g.fillRect(x0 + floor(r() * (a - 6)), floor(r() * h), 6, 1); for (let y = 0; y < h; y++) for (let x = 0; x < a; x++) { let u = (x - (a - 1) / 2) / (a / 2); const v = (y - (h - 1) / 2) / (h / 2) * .8; if (u > .04) u += d; const z = abs(f(u, v)); if (z < .2) { g.fillStyle = z < .1 ? '#ffe6a8' : '#d8a05a'; g.fillRect(x0 + x, y, 1, 1); } } });
  };
  A.avogadro = async (P, H) => { P.tras.push(b => { H.pod.mol = b ? 1 : 0; if (b) P.dicho = 'Llevas una de tres para el mol.'; }); await quita(P, 'avogadro', 1); di(P, H.modo === 'ruleta' ? 'Acierta esta y las dos siguientes, y habrá un medallón de regalo.' : 'Acierta esta y las dos siguientes, y tendrás un acierto de regalo.'); };

  // ---- cambiar de pregunta
  const nivel = P => P.o.p.n || 1;
  A.pauli = async (P, H) => { await obra(P, 'pauli'); H.cambia(H.otra({ id: P.o.id, n: nivel(P) })); };
  A.laplace = async (P, H) => { await obra(P, 'laplace'); H.cambia(H.otra({ id: P.o.id, n: 1 }), nivel(P) === 1 ? { quita: 1 } : {}); };
  A.oppenheimer = async (P, H) => { await obra(P, 'oppenheimer', { T: P.B }); H.traga(); };
  A.bernoulli = async (P, H) => { await obra(P, 'bernoulli', { T: P.B }); H.viento(); };
  A.bohr = async (P, H) => { await Efecto.corte('bohr'); const n = nivel(P), R = H.modo === 'ruleta', x = await elige(P, '¿A qué nivel saltas?', [{ t: 'Bajar', d: 'Una más fácil', v: -1 }, { t: 'Subir', d: R ? 'Una más difícil, por dos medallones' : 'Una más difícil, que cuenta doble', v: 1 }]); await obra(P, 'bohr', { corte: false, sube: x > 0 }); H.cambia(H.otra({ id: P.o.id, n: lim(n + x, 1, 3) }), x > 0 ? { v: 2 } : n === 1 ? { quita: 1 } : {}); };
  A.hamilton = async (P, H) => { const q = H.otra({ id: P.o.id, n: nivel(P) }); await obra(P, 'hamilton'); P.caja.classList.add('duda'); const x = await elige(P, '¿Cuál contestas?', [{ t: P.o.p.q, p: 'papel', v: 0 }, { t: q.p.q, p: 'papel', v: 1 }]); P.caja.classList.remove('duda'); if (x) H.cambia(q); else di(P); };
  A.copernico = async (P, H) => { if (H.centro) { await obra(P, 'copernico'); return H.centro(); } await Efecto.corte('copernico'); const id = await elige(P, '¿Qué ponemos en el centro?', BARAJAS.filter(b => b.id !== P.o.id).map(b => ({ t: b.corto, v: b.id, p: 'losa:noche' }))); await obra(P, 'copernico', { corte: false }); H.cambia(H.otra({ id, n: nivel(P) })); };

  // ---- gastarlo, lo que arrastra a las preguntas siguientes y la recarga
  async function usa(P) {
    const H = P.o.H, { sab, pod, modo } = H; if (P.hecha || P.ocupada || P.sonda || Pregunta.viva !== P) return; if (!Poder.listo(sab, modo, pod)) { Sonido.toca('nada', { dura: .5, vol: .4 }); return di(P, Poder.falta(sab, modo, pod)); }
    let s = sab; if (s === 'poincare') { do s = Poder.otro(modo); while (A[s].no?.(P, H)); } const no = A[s].no?.(P, H); if (no) return di(P, no); pod.c = 0; pod.usos = (pod.usos || 0) + 1; P.usado = s; P.ocupada = true; P.pinta(); H.guarda?.();
    P.boton.scrollIntoView({ block: 'nearest' }); { const a = P.caja.querySelector('.opciones').getBoundingClientRect(), d = P.caja.closest('.hoja') || window, t = P.caja.querySelector('.enunciado').getBoundingClientRect().top; if (t < 0) d.scrollBy({ top: max(t - 12, a.bottom - innerHeight + 90) }); }
    if (sab === 'poincare') { await obra(P, 'poincare', { otro: s }); if (Pregunta.viva !== P) return; } await A[s](P, H); if (Pregunta.viva === P) { P.ocupada = false; P.pinta(); }
  }
  // lo que quedó pendiente de otras preguntas
  function arrastra(P, { pod }) {
    const F = []; for (const f of Poder.ARRASTRA) f(P, pod, F); if (pod.hielo) { pod.hielo--; P.mal = null; F.push(() => di(P, 'El marcador sigue congelado.')); }
    if (pod.vel) { const v = pod.vel; pod.vel = 0; P.v *= v; P.tras.push(b => { if (b && v < 3) pod.vel = v + 1; }); F.push(() => di(P, P.o.H.modo === 'ruleta' ? `Con la velocidad que llevas, hay ${v === 2 ? 'dos' : 'tres'} medallones.` : `Con la velocidad que llevas, esta cuenta ${v === 2 ? 'doble' : 'triple'}.`)); }
    if (pod.muelle) { P.v *= 2; P.tras.push(b => { if (b) pod.muelle = 0; }); F.push(() => di(P, P.o.H.modo === 'ruleta' ? 'El muelle sigue estirado: hay dos medallones.' : 'El muelle sigue estirado: esta cuenta doble.')); }
    if (pod.mol) { const n = pod.mol, R = P.o.H.modo === 'ruleta'; if (n === 2) P.v += 1; P.tras.push(b => { pod.mol = b && n < 2 ? n + 1 : 0; if (b) P.dicho = n < 2 ? 'Llevas dos de tres para el mol.' : '¡Un mol!'; }); F.push(() => di(P, n < 2 ? 'Llevas una de tres para el mol.' : R ? 'Si aciertas esta, se junta el mol: un medallón más.' : 'Si aciertas esta, se junta el mol: un acierto más.')); }
    if (pod.orbita !== undefined && --pod.orbita <= 0) { pod.orbita = 3; F.push(() => quita(P, 'kepler', 1, { corte: false, breve: true })); }
    const c = pod.cola; if (c) { let n = c.n.shift(); if (!c.n.length) delete pod.cola; if (n === '?') { n = Math.random() < .5 ? 1 : 0; if (!n) F.push(() => di(P, 'Ha salido cruz: ya no queda actividad.')); } if (c.de === 'fermi') P.tras.push(b => { if (b && n === 2) pod.cola = { de: 'fermi', n: [3] }; }); if (n) F.push(() => quita(P, c.de, n, { corte: false, breve: true })); }
    return F;
  }
  Poder.enPregunta = P => {
    const H = P.o.H, b = crea('button', 'losa poder'); P.caja.querySelector('.fuerza').append(b); P.boton = b; P.pinta = () => Poder.boton(b, H.sab, H.modo, H.pod, { no: P.hecha || !!P.usado }); P.pinta(); b.onclick = () => usa(P);
    const F = arrastra(P, H); if (F.length) { P.ocupada = true; setTimeout(async () => { for (const f of F) if (Pregunta.viva === P && !P.hecha) await f(); P.ocupada = false; }, calma.matches ? 0 : 480); }
  };
  Poder.trasPregunta = (P, bien) => { const { sab, modo, pod } = P.o.H, a = pod.c; if (bien) { if (P.conserva) pod.c = Poder.tope(sab, modo); else pod.c = min(Poder.tope(sab, modo), pod.c + 1); } else { pod.f = (pod.f || 0) + 1; if (pod.molino) pod.c++; } if (pod.c >= Poder.tope(sab, modo)) pod.molino = 0; pod.c = min(pod.c, Poder.tope(sab, modo)); P.pinta(); if (pod.c > a && Poder.listo(sab, modo, pod)) { P.boton.classList.add('recien'); Sonido.toca('listo', { en: .7 }); } };
  Poder.usa = usa; Poder.UP = { zona, obra, quita, brilla, buena, es, dato, cinta, senala, elige, di, falsas, libres, letra, fuera };
})();
