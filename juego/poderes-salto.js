// Qué hace cada poder en El gran salto. Z es la mano que toca el salto (ascenso.js): su categoría, su reloj, sus puntos y la línea donde el poder dice o pregunta algo.
(() => {
  const S = Poder.S, letra = x => /\p{L}/u.test(x), solo = n => [...n].filter(letra), pel = n => n.replace(/^(De la|De las|De los|Del|De|A la|Al|En|Con|Por|Sin) /i, '').replace(/\s*\(.*\)$/, '');
  const una = L => L[floor(Math.random() * L.length)], elige = (Z, t, L) => new Promise(ok => { Z.don(t, L.map(x => ({ ...x, f: () => { Z.don(); ok(x.v); } }))); });
  // una respuesta que casi nadie da y que se pueda escribir con letras corrientes
  function rara(Z, k = [3, 4], de = 5, a = 17, si = () => true) { const L = Z.c.r.map((r, i) => ({ ...r, i, s: pel(r.n) })).filter(r => k.includes(r.k) && /^[\p{L} ’'-]+$/u.test(r.s) && si(r)), M = L.filter(r => solo(r.s).length >= de && solo(r.s).length <= a); return una(M.length ? M : L.length ? L : Z.c.r.map((r, i) => ({ ...r, i, s: pel(r.n) })).filter(r => r.k > 1)); }
  // el nombre en casillas, con las letras que se ven y las que no
  const casillas = (n, ve, cl = '') => `<div class="casillas ${cl}" aria-label="${[...n].map((x, i) => !letra(x) ? x : ve(i) ? x : '_').join(' ').replace(/"/g, '')}">${n.split(' ').reduce((a, w) => { const h = [...w].map((x, i) => { const j = a.i + i; return letra(x) ? `<i class="${ve(j) ? '' : 'no'}">${ve(j) ? esc(x.toUpperCase()) : ''}</i>` : `<b>${esc(x)}</b>`; }).join(''); return { i: a.i + [...w].length + 1, h: a.h + `<span>${h}</span>` }; }, { i: 0, h: '' }).h}</div>`;
  const dato = (Z, t, h) => Z.don(`<p>${esc(t)}</p>${h}`);
  const boton = (Z, i, d) => ({ t: Z.nombre(i), d, f: () => Z.acepta(i) });
  // guarda la primera que valga y espera a la segunda. cierra(a, b) decide
  const dos = (Z, t, fin) => { let a = null; Z.y.antes = (i, por) => { if (i === null) { if (a === null) return false; Z.y.antes = null; Z.acepta(a); return true; } if (a === null) { a = i; Z.don(t(Z.nombre(i))); Z.borra(); if (por === 'tiempo') { Z.y.antes = null; Z.acepta(a); } return true; } if (i === a) { Z.pista('Esa ya la has dicho. Prueba con otra.'); return true; } Z.y.antes = null; fin(a, i); return true; }; };

  // ---- el reloj
  S.einstein = async Z => { await Z.fx(); Z.y.ritmo = () => 1 / 3; Z.don('El reloj va tres veces más despacio.'); };
  S.lorentz = async Z => { await Z.fx(); let v = 0; Z.y.tecla = () => { v = min(.97, v + .3); }; Z.y.ritmo = () => sqrt(1 - v * v); Z.don('Escribe deprisa: cuanto más corras, más despacio irá tu reloj.'); const f = Z.reloj.firstElementChild; Z.y.late = dt => { v *= exp(-.8 * dt); f.style.transform = v > .03 ? `scaleX(${sqrt(1 - v * v).toFixed(3)})` : ''; }; };
  S.faraday = async Z => { await Z.fx(); let n = 0; Z.y.tecla = () => { if (n < 25) { n++; Z.suma(1); } }; Z.don('Cada letra que escribas es un segundo más.'); };
  S.pauli = async Z => { await Z.fx(); Z.y.ritmo = () => 0; Z.reloj.classList.add('roto'); Z.don('Se ha roto el reloj. Tienes todo el tiempo que quieras.'); };
  S.planck = async Z => { let n = 3; await Z.fx(); Z.don('Cuando se acabe el tiempo llegarán ocho segundos más. Tienes tres cuantos.'); Z.y.antes = (i, por) => { if (por !== 'tiempo' || i !== null || !n) return false; n--; Z.fx({ corte: false, breve: true, ligero: true }); Z.suma(8); Z.don(n ? `Ocho segundos más. Te ${n === 1 ? 'queda un cuanto' : 'quedan dos cuantos'}.` : 'Ocho segundos más. Era el último cuanto.'); return true; }; };
  S.kelvin = async Z => { await Z.fx(); Z.y.hielo = 20; Z.reloj.classList.add('hielo'); Z.don('El reloj está helado. Tardará veinte segundos en descongelarse.'); };
  S.joule = async Z => { await Z.fx(); Z.y.prisa = true; Z.don('Cada segundo que te sobre son dos puntos más.'); };
  S.clausius = async Z => { await Z.fx(); Z.y.lento = true; Z.don('Cada segundo que pase son dos puntos más. Pero no te duermas.'); };

  // ---- los puntos
  S.bernoulli = async Z => { await Z.fx(); Z.y.mas = 40; Z.don('El viento suma 40 puntos a tu salto.'); };
  S.kepler = async Z => { await Z.fx(); Z.pod.kep = 4; Z.don('Quince puntos más en este salto y en los tres siguientes.'); };
  S.chatelet = async Z => { await Z.fx(); Z.pod.vel = 1; Z.don('Este salto suma 5 más. El siguiente, 20. Y el otro, 45.'); };
  S.meitner = async Z => { await Z.fx(); Z.y.por = () => 1.5; Z.don('Tu salto se parte en dos y sube la mitad más.'); };
  S.pascal = async Z => { await Z.fx(); Z.y.por = (i, p) => p >= 60 ? 2 : 1; Z.don('Si tu respuesta vale 60 o más, cuenta doble.'); };
  S.arquimedes = async Z => { await Z.fx(); Z.y.minimo = 60; Z.don('Cualquier respuesta que valga sube al menos hasta 60.'); };
  S.bohr = async Z => { await Z.fx({ sube: true }); Z.y.sube = 1; Z.don('Tu respuesta subirá un nivel.'); };
  S.higgs = async Z => { await Z.fx(); Z.y.masa = true; Z.don('Cada letra de tu respuesta pesa dos puntos.'); };
  S.euler = async Z => { await Z.fx(); Z.y.reves = true; Z.don('Escala al revés: lo que diría cualquiera vale 100.'); };
  S.rubin = async Z => { await Z.fx(); Z.y.suelo = 50; Z.don('Pase lo que pase, este salto vale al menos 50.'); };
  S.dirac = async Z => { await Z.fx(); Z.deja({ k: 2, p: 60, n: 'Delta de Dirac' }); };
  S.oppenheimer = async Z => { const m = Z.media(); await Z.fx({ traga: true }); Z.deja({ k: m > 85 ? 4 : m > 60 ? 3 : m > 30 ? 2 : m > 10 ? 1 : 0, p: m, n: 'Colapso gravitatorio' }); };
  S.gibbs = async Z => { await Z.fx(); const x = Z.X.reloj ? await elige(Z, '¿En qué te la gastas?', [{ t: '15 segundos más', v: 's' }, { t: '25 puntos más', v: 'p' }]) : 'p'; if (x === 's') { Z.suma(15); Z.don('Quince segundos más.'); } else { Z.y.mas = 25; Z.don('Tu salto suma 25 puntos.'); } Z.suelta(); };
  S.lagrange = async Z => {
    const C = {}, ini = r => Busca.clave(r.a[0] || r.n, r._c ? SALTO[r._c].q : Z.c.q)[0]?.toUpperCase(); Z.c.r.forEach((r, i) => { const l = ini(r); if (/[A-Z]/.test(l || '')) (C[l] ??= []).push(i); }); const L = Object.entries(C).filter(([, v]) => v.length >= 8), [l, v] = una(L.length ? L : Object.entries(C)), D = new Set(v); await Z.fx({ letra: l });
    Z.y.por = i => D.has(i) ? 2 : 1; const q = Z.c.q[0], T = { funcion: 'función', ecuacion: 'ecuación', constelacion: 'constelación', energia: 'energía', fisica: 'física', simbolo: 'símbolo', pelicula: 'película', maquina: 'máquina', fenomeno: 'fenómeno', metodo: 'método', distribucion: 'distribución', conservacion: 'conservación', mision: 'misión', particula: 'partícula' }; dato(Z, `Vale el doble si empieza por esta letra${q ? `, sin contar «${T[q] || q}»` : ''}.`, casillas(l, () => true, 'una'));
  };
  S.noether = async Z => { await Z.fx(); Z.y.par = true; Z.don(Z.X.j === 6 ? 'Este salto y el anterior valdrán lo que el mejor de los dos.' : 'Este salto y el siguiente valdrán lo que el mejor de los dos.'); };

  // ---- letras de una respuesta rara
  S.curie = async Z => { const r = rara(Z, [3], 5, 15), N = [...r.s], L = baraja(N.map((x, i) => i).filter(i => letra(N[i]))), V = new Set(), pon = () => dato(Z, 'Se van encendiendo las letras de una respuesta rara.', casillas(r.s, i => V.has(i))); await Z.fx(); L.splice(0, 1).forEach(i => V.add(i)); pon(); let t = 0; Z.y.late = dt => { t += dt; if (t > 1.3 && V.size < solo(r.s).length * .72) { t = 0; V.add(L.shift()); pon(); Sonido.toca('tecla', { tono: 1.5, vol: .5 }); } }; };
  S.maxwell = async Z => { const r = rara(Z, [2, 3], 4, 9, r => !r.s.includes(' ')), L = solo(r.s.toUpperCase()).sort((a, b) => a.localeCompare(b, 'es')).join(''); await Z.fx(); dato(Z, 'El demonio ha ordenado las letras de una respuesta rara. Ahora desordénalas.', casillas(L, () => true)); };
  S.heisenberg = async Z => { const r = rara(Z, [3, 4], 6, 17), N = [...r.s], m = N.length / 2; await Z.fx(); const x = await elige(Z, 'Puedes medir medio nombre de una respuesta rara. ¿Cuál?', [{ t: 'El principio', v: 0 }, { t: 'El final', v: 1 }]); dato(Z, x ? 'El principio ya no se puede saber.' : 'El final ya no se puede saber.', casillas(r.s, i => x ? i >= m : i < m)); Z.suelta(); };
  S.rutherford = async Z => { const r = rara(Z, [3, 4], 5, 15), N = [...r.s], V = new Set(baraja(N.map((_, i) => i).filter(i => letra(N[i]))).slice(0, 3)); await Z.fx(); dato(Z, 'Tres rebotes, tres letras de una respuesta rara.', casillas(r.s, i => V.has(i))); };
  S.payne = async Z => { const r = rara(Z, [3, 4], 5, 17, r => solo(r.s).filter(x => !/[aeiouáéíóúü]/i.test(x)).length > 2); await Z.fx(); dato(Z, 'Una respuesta rara a la que le han absorbido las vocales.', casillas(r.s, i => !/[aeiouáéíóúüàèòâêôäö]/i.test([...r.s][i]), 'lineas')); };
  S.wu = async Z => { const r = rara(Z, [3], 5, 20); await Z.fx(); dato(Z, 'Mírala bien, que se va en tres segundos.', `<p class="espejo" lang="es">${esc(r.s)}</p>`); Z.X.quieto = false; let t = 0; Z.y.late = dt => { t += dt; if (t > 3) { Z.y.late = null; Z.don('Era una respuesta rara, del revés.'); } }; if (!Z.X.reloj) setTimeout(() => { if (Z.X.y === Z.y && !Z.X.hecha) Z.don('Era una respuesta rara, del revés.'); }, 3000); };
  S.feynman = async Z => { const L = Z.c.r.filter(r => r.e && r.k > 2 && r.e.length > 24), r = una(L.length ? L : Z.c.r.filter(r => r.e)), w = new Set(r.a.concat(r.n).flatMap(x => Busca.llano(x).split(' ')).filter(x => x.length > 3)), t = r.e.trim().replace(/[\p{L}\d]+/gu, x => [...w].some(y => Busca.llano(x).startsWith(y.slice(0, 5))) ? '…' : x).replace(/([^.!?…])$/, '$1.'); await Z.fx(); Z.don(`Piensa en esta: ${t[0].toLowerCase()}${t.slice(1)}`.replace(/: …/, ': …')); };

  // ---- respuestas a la vista
  S.tesla = async Z => { const D = k => baraja(Z.c.r.map((r, i) => ({ r, i })).filter(x => k.includes(x.r.k) && x.r.n.length < 30)), L = [...D([0, 1]).slice(0, 2), ...D([2]).slice(0, 1), ...D([3]).slice(0, 2), ...D([4]).slice(0, 1)]; await Z.fx({ nombres: baraja(L).map(x => Z.nombre(x.i)) }); Z.don('¿Cuántas te ha dado tiempo a leer?'); };
  S.newton = async Z => {
    const D = k => una(Z.c.r.map((r, i) => ({ r, i })).filter(x => k.includes(x.r.k) && x.r.n.length < 34)).i, a = D([1, 2]), b = D([3, 4]), F = Z.c.no.map(x => [].concat(x.a)[0]); let mala = una(F.filter(x => x.length < 34)); if (!mala) { const O = Object.values(SALTO).filter(c => c.g === (Z.c.g || 'g') && !Z.c.id.includes(c.id)); for (let i = 0; i < 40; i++) { const c = una(O), n = una(c.r.filter(r => r.k < 2)).n; if (Busca.juzga(Z.c, n).vale === undefined) { mala = lindoDe(c, n); break; } } }
    const L = baraja([{ t: Z.nombre(a), f: () => Z.acepta(a) }, { t: Z.nombre(b), f: () => Z.acepta(b) }, ...(mala ? [{ t: mala[0].toUpperCase() + mala.slice(1), f: () => Z.nada('podrida') }] : [])]); await Z.fx({ manzanas: 3 }); Z.don('Una está podrida. ¿Cuál coges?', L);
  };
  const lindoDe = (c, n) => Salto.lindo(c, n);
  S.coulomb = async Z => { const D = k => una(Z.c.r.map((r, i) => ({ r, i })).filter(x => k.includes(x.r.k) && x.r.n.length < 34)).i, L = baraja([D([0, 1]), D([4])]); await Z.fx(); Z.don('Las dos valen, pero una mucho más. ¿Con cuál saltas?', L.map(i => boton(Z, i))); };
  S.boltzmann = async Z => { let L = Z.c.r.map((r, i) => ({ r, i })).filter(x => x.r.k === 0); if (L.length < 5) L = L.concat(baraja(Z.c.r.map((r, i) => ({ r, i })).filter(x => x.r.k === 1)).slice(0, 5 - L.length)); L = L.slice(0, 6); const C = new Set(L.map(x => x.i)); await Z.fx(); Z.y.mas = i => C.has(i) ? 0 : 20; dato(Z, 'Esto es lo que dice todo el mundo. Con cualquier otra, 20 puntos más.', `<ul class="comunes">${L.map(x => `<li>${esc(Z.nombre(x.i))}</li>`).join('')}</ul>`); };
  S.kovalevskaya = async Z => {
    let n = 3; const tira = async () => { n--; const k = [0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4][floor(Math.random() * 15)], L = Z.c.r.map((r, i) => ({ r, i })).filter(x => x.r.k === k), i = una(L).i; Z.coge(); await Z.fx({ corte: n === 2, breve: n < 2 }); const p = Z.valor(i); Z.don(`Ha salido «${Z.nombre(i)}», que vale ${p}.`, [{ t: 'Me la quedo', f: () => Z.acepta(i) }, ...(n ? [{ t: 'Tirar otra vez', d: n === 2 ? 'Quedan dos tiradas' : 'Queda una tirada', p: 'losa:noche', f: tira }] : [])]); Z.suelta(); }; await tira();
  };
  // con dos letras ya propone, y dice lo que vale cada una
  S.born = async Z => { const L = Z.c.r.map((r, i) => ({ i, k: r.k, w: [...new Set([r.n, ...r.a].map(Busca.llano))] })); await Z.fx(); Z.y.propone = t => { const q = Busca.llano(t); if (q.length < 2) return []; const M = L.filter(x => x.w.some(w => w.startsWith(q) || w.includes(' ' + q))); return M.sort((a, b) => b.k - a.k || a.i - b.i).slice(0, 4).map(x => x.i); }; Z.don('Escribe dos letras y verás lo que hay, con su valor.'); $('saTexto').dispatchEvent(new Event('input')); };

  // ---- más de una respuesta
  S.schrodinger = async Z => { await Z.fx(); Z.don('Da dos respuestas. Se queda la que más valga.'); dos(Z, n => `En la caja ya hay una: ${n}. Escribe otra.`, (a, b) => { const x = Z.valor(b) > Z.valor(a) ? b : a, o = x === a ? b : a; Z.y.dicho = () => `Al abrir la caja, ganaba a «${Z.nombre(o)}», que valía ${Z.valor(o)}.`; Z.acepta(x); }); };
  S.gauss = async Z => { await Z.fx(); Z.don('Da dos respuestas. Se suman las dos.'); dos(Z, n => `Dentro ya está ${n}. Escribe otra y se suman.`, (a, b) => { const p = Z.valor(a), q = Z.valor(b), x = q > p ? b : a, r = Z.c.r[x]; Z.y.dicho = () => `${p} de «${Z.nombre(a)}» y ${q} de «${Z.nombre(b)}».`; Z.deja({ id: r._c || Z.c.id.split('+')[0], i: r._i ?? x, k: r.k, p: p + q }); }); };
  const varias = (Z, o) => { const L = []; let listo = false; const fin = () => { if (listo) return true; listo = true; Z.y.antes = null; o.fin(L); return true; }; Z.y.antes = (i, por) => { if (i !== null && !L.includes(i)) { L.push(i); Sonido.toca('listo', { vol: .6, tono: .9 + L.length * .06 }); } else if (i !== null && por !== 'tiempo') { Z.pista('Esa ya la has dicho. Prueba con otra.'); return true; } if (por === 'tiempo' || i === null) return L.length ? fin() : false; if (L.length >= o.max) return fin(); Z.borra(); Z.don(o.dice(L), [{ t: 'Ya está', f: () => { Z.X.quieto = false; fin(); } }]); return true; }; };
  S.hilbert = async Z => { await Z.fx(); Z.don('Da todas las que quieras. Cuenta la mejor.'); const mejor = L => L.reduce((a, b) => Z.valor(b) > Z.valor(a) ? b : a); varias(Z, { max: 99, dice: L => { const m = mejor(L); return `${L.length === 1 ? 'Va una' : `Van ${L.length}`}. La mejor, ${Z.nombre(m)}: ${Z.valor(m)} puntos.`; }, fin: L => { const m = mejor(L); if (L.length > 1) Z.y.dicho = () => `La mejor de las ${L.length} que has dado.`; Z.acepta(m); } }); };
  S.fermi = async Z => { await Z.fx(); Z.don('Contesta, y sigue: cada respuesta de más suma 15 puntos.'); varias(Z, { max: 6, dice: L => L.length === 1 ? `Saltas con ${Z.nombre(L[0])}. Ahora, cada otra que des suma 15.` : `Saltas con ${Z.nombre(L[0])} y ${num_(15 * (L.length - 1), 'punto', 'puntos')} más. ¿Otra?`, fin: L => { const n = L.length - 1, p = Z.valor(L[0]); Z.y.mas = 15 * n; if (n) Z.y.dicho = () => `La reacción ha seguido con ${num_(n, 'respuesta', 'respuestas')} más: ${p} y ${15 * n}.`; Z.acepta(L[0]); } }); };
  // el anteojo: antes de saltar se ve lo que vale
  S.galileo = async Z => { await Z.fx(); Z.don('Escribe una respuesta y verás cuánto vale antes de saltar.'); let v = null; Z.y.antes = (i, por) => { if (por === 'tiempo') { if (i === null && v === null) return false; Z.y.antes = null; Z.acepta(i ?? v); return true; } if (i === null) return false; v = i; Z.pista(); Z.don(`${Z.nombre(i)}: ${Z.valor(i)} puntos.`, [{ t: 'Saltar con esta', f: () => { Z.y.antes = null; Z.acepta(i); } }, { t: 'Cambiarla', p: 'losa:noche', f: () => { Z.borra(); Z.don('Escribe otra y verás cuánto vale.'); } }]); return true; }; };

  // ---- segundas oportunidades
  S.carnot = async Z => { await Z.fx(); Z.y.deshace = true; Z.don('Salta tranquilo: si no te convence, podrás deshacerlo.'); };
  S.clairaut = async Z => { await Z.fx(); Z.y.cometa = true; Z.don('Si fallas o pasas, esta categoría volverá al final.'); };
  S.hawking = async Z => { await Z.fx(); Z.y.pasado = true; Z.don('Después de este salto volverás al peor que lleves.'); };

  // ---- otras categorías
  const FACILES = ['cientificos', 'particulas', 'griegas', 'elementos', 'instrumentos', 'ramas', 'cuerpos', 'solar', 'pelis', 'musica', 'naturaleza', 'magnitudes', 'aparatos', 'energias', 'maquinas', 'materia'];
  S.laplace = async Z => { const L = Z.libres().filter(k => FACILES.includes(k)), id = L[0] || Z.libres('g')[0]; await Z.fx(); Z.categoria(id); Z.don('Transformada en una más fácil.'); };
  S.hamilton = async Z => { const id = Z.libres()[0]; await Z.fx(); Z.categoria(Z.c.id.split('+')[0], id); };
  S.copernico = async Z => { const L = Z.libres().slice(0, 3); await Z.fx(); const id = await elige(Z, '¿Qué ponemos en el centro?', L.map(k => ({ t: SALTO[k].t, v: k, p: 'losa:noche' }))); Z.categoria(id); Z.don(); Z.suelta(); };
})();
