// Qué se ve en cada toma de la felicitación y de los clips de la biblioteca. Se graban con ../../hilo-poderes/fuente/graba.js (TOMAS=esta carpeta).
const G1 = require('./guion.js'), path = require('path');
const SIN = 1014 / 1080, HECHOS = Object.fromEntries('luz cien tres ex1 vitor diez cuarenta ru1 hueso siete corro sa1 oro vuelo proxima andro r3 deseo ayuda reparto mazo duro resta duros rana primero oscuras r7 du1 dug du5 dum dup dud'.split(' ').map(k => [k, 1]));
// una de las escenas de escena.js, desde su segundo cero. `usa`: las láminas que salen, para cargar antes sus dibujos
const pinta = (alfa, dura, llama, usa = []) => ({ alfa, async f(x) { await x.p.addScriptTag({ path: path.join(__dirname, '../../hilo-poderes/fuente/escena.js') }); await x.escena(); await x.p.evaluate(u => Arte.carga('cartas', 'biblioteca', 'lugares', 'cielo', 'espacio', 'rana', 'elenco', ...Libreria.hojas(u)), usa); await x.p.evaluate(llama[0], llama[1]); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(Math.round(dura * 60)); } });
const MURO = [['astros', 7], ['formulas', 21], ['caos', 12], ['efemerides', 58], ['particulas', 16], ['efemerides', 1], ['efemerides', 45]], pares = T => Object.entries(T).flatMap(([l, L]) => L.map(i => [l, i]));

// ---- el juego de verdad, con una partida de ejemplo
const CIELO = { v: 2, s: [], l: HECHOS, a: {}, dp: 9999, t: { toma: 9999 }, tp: { toma: 0 }, te: { toma: 0 }, m: {}, c: {} }, BIB = (q = 0, mas = {}) => ({ q: { x: q }, so: {}, la: {}, g: {}, gl: { y26: 1, y27: 1 }, c: {}, z: {}, v: 1, ...mas });
// una colección a medias: `k`, cuántas de cada cien hay, y siempre las que se pidan
const llena = (x, k, L = []) => x.p.evaluate(([k, L]) => { let s = 7; const al = () => (s = s * 16807 % 2147483647) / 2147483647; for (const l of LIBROS) l.C.forEach((c, i) => { const q = L.find(z => z[0] === l.id && z[1] === i); if (q ? q[2] : al() * 100 < k) Biblioteca._.pone(l, i, q ? q[2] : al() < .17 ? 2 : 1); }); graba(); Biblioteca.marca(); }, [k, L]);
const quieto = p => p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }), baja = (x, a, b, s) => x.durante(s, u => x.p.evaluate(y => { scrollTo(0, y); }, Math.round(a + (b - a) * u * u * (3 - 2 * u)))), hasta = (x, s) => x.espera(Math.max(0, s - x.ahora()));
// el dedo apoyado en la lámina, que se inclina hacia donde va. P: [segundo, x, y], de −1 a 1 desde el centro
async function inclina(x, P) {
  const { p } = x, r = await p.evaluate(() => { const r = document.getElementById('laCromo').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }), en = ([, a, b]) => [r[0] + r[2] * (.5 + a * .42), r[1] + r[3] * (.5 + b * .42)], ev = (t, [a, b]) => p.evaluate(([t, a, b]) => { document.getElementById('laCromo').dispatchEvent(new PointerEvent(t, { clientX: a, clientY: b, pointerType: 'touch', pointerId: 7, bubbles: true })); }, [t, a, b]);
  await hasta(x, P[0][0] - .25); await x.durante(.25, u => x.dedo(...en(P[0]), u, 1.25 - .35 * u)); await ev('pointerdown', en(P[0]));
  for (let i = 1; i < P.length; i++) { const A = en(P[i - 1]), B = en(P[i]), s = P[i][0] - x.ahora(); await x.durante(s, async u => { const k = u * u * (3 - 2 * u), q = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; await x.dedo(...q, 1, .9); await ev('pointermove', q); }); }
  const F = en(P[P.length - 1]); await ev('pointerup', F); await x.durante(.25, u => x.dedo(...F, 1 - u, .9 + .3 * u)); await x.dedo(0, 0, 0, 1);
}
const visor = async (x, [l, i, v]) => { const { p } = x; await x.estilo('#lamina { --k: 2.8 !important; }'); await x.estado({ sab: 'hipatia', cielo: CIELO, bib: BIB() }); await llena(x, 60, [[l, i, v]]); await x.va('biblioteca-' + l, 1.2); await p.evaluate(i => { document.querySelectorAll('#liHojas .mini')[i].click(); }, i); await x.real(300); await x.cuadros(50); };
// el azar que hace falta para que de un sobre salgan justo esas láminas: por cada una, el periodo, el puesto y si va iluminada
const AZAR = ([t, L]) => { const W = { c: { d: .60, l: .29, a: .11 }, l: { l: .62, a: .33, s: .05 } }[t], F = { d: [], l: [], a: [], s: [] }, R = []; for (const l of LIBROS) l.C.forEach((c, i) => { if (!Biblioteca._.val(l, i)) F[c.p].push(l.id + i); }); const O = t === 'l' ? [L[2], L[0], L[1]] : L;
  O.forEach(([l, i, v], j) => { const w = t === 'l' && j === 0 ? { s: .62, a: .38 } : W, p = Biblioteca.libro(l).C[i].p, K = Object.keys(w).filter(q => F[q].length), T = K.reduce((s, q) => s + w[q], 0); let a = 0; for (const q of K) { if (q === p) break; a += w[q]; } R.push((a + w[p] / 2) / T, (F[p].indexOf(l + i) + .5) / F[p].length, v === 2 ? .01 : .9); F[p] = F[p].filter(q => q !== l + i); }); return R; };
const hastaAviso = async (x, t, mas) => { for (let i = 0; i < 1500 && !await x.p.evaluate(t => document.querySelector('.caeAviso')?.textContent.includes(t), t); i++) await x.cuadro(); x.marca('aviso'); await x.espera(mas); };

module.exports = {
  // ---- la felicitación
  plaza: pinta(false, G1.FIN0 + .1, [o => { Libreria.plaza(o); }, { cuartos: G1.CUARTOS0, lanza: G1.LANZA0, no: G1.NO0, camp: G1.CAMP0, titulo: G1.TITULO0, primo: G1.PRIMO0, firma: G1.FIRMA0, quien: G1.LANZAN0 }]),

  // ---- clip 1
  sala: pinta(false, G1.PAGINA1 + .2, [a => { Libreria.sala(...a); }, [G1.VELA1, G1.TITULO1, G1.TITULO1 + .75, 'entra', ['La biblioteca', 'Ocho libros en blanco. De momento']]]),
  pagina: { ancho: 432, razon: SIN, async f(x) {
    const { p } = x, globo = () => p.evaluate(() => { const c = document.getElementById('vBiblio'), r = c.getBoundingClientRect(), k = r.width / c.width, [a, b] = Biblioteca._.E.G[0]; return [r.left + (a + 24) * k, r.top + (b + 18) * k]; }); await x.estado({ sab: 'galileo', cielo: CIELO, bib: BIB(13) }); await llena(x, 46); await x.va('biblioteca', 1.8); await quieto(p); await x.empieza();
    await hasta(x, .45); await x.toca(await globo()); x.marca('gira'); await hasta(x, 1.2); await x.toca(await globo(), { dy: 3 }); await hasta(x, G1.LOMOS1 - G1.PAGINA1 - .75); const y1 = await p.evaluate(() => Math.round(document.getElementById('biLibros').getBoundingClientRect().top + scrollY - 74)); await baja(x, 0, y1, 1.1); await baja(x, y1, y1 + 120, 3); await hasta(x, G1.LIBROS1 - G1.PAGINA1 + .2);
  } },
  libros: pinta(false, G1.C1 * 8 + .2, [([d, t]) => { Libreria.libros(d, t); }, [G1.C1, G1.TRES1]], pares(G1.TRES1)),
  album: { ancho: 432, razon: SIN, async f(x) {
    const { p } = x; await x.estado({ sab: 'galileo', cielo: CIELO, bib: BIB(13) }); await llena(x, 64, [['cielo', 1, 0], ['cielo', 59, 2], ['cielo', 82, 2], ['cielo', 30, 2], ['cielo', 72, 1], ['cielo', 77, 1], ['cielo', 24, 0]]); await x.va('biblioteca-cielo', 1.6); await quieto(p); const y = i => p.evaluate(i => Math.round(document.querySelectorAll('#liHojas .mini')[i].getBoundingClientRect().top + scrollY - 90), i), ya = await y(54), yb = await y(24);
    for (const q of [0, 300, 600, 900, 1200, 1600, 2000, 2400]) { await p.evaluate(q => { scrollTo(0, q); }, q); await x.real(120); await x.cuadros(12); } await p.evaluate(() => { scrollTo(0, 0); }); await x.cuadros(20); await x.empieza(); await hasta(x, .35); await baja(x, 0, yb, 2.35); await hasta(x, G1.FALTAN1 - G1.ALBUM1 - .3); await x.toca('#liHojas .mini:nth-child(25)'); x.marca('falta'); await hasta(x, G1.ESTANTE1 - G1.ALBUM1 + .2);
  } },
  estante: pinta(false, G1.FIN1 - G1.ESTANTE1 + .1, [a => { Libreria.estante(...a); }, [Array.from({ length: 8 }, (_, i) => +(i * .1875).toFixed(4)), 1.5, 3]]),
  banda1: pinta(true, G1.LIBROS1 - G1.PAGINA1 + .4, [a => { Libreria.banda(...a); }, [G1.BANDA1.slice(0, 2), G1.PAGINA1, G1.LIBROS1]]),
  banda1b: pinta(true, G1.ESTANTE1 - G1.ALBUM1 + .4, [a => { Libreria.banda(...a); }, [G1.BANDA1.slice(2), G1.ALBUM1, G1.ESTANTE1]]),

  // ---- clip 2
  muro: pinta(false, G1.VISOR2[0] + .2, [([a, b]) => { Libreria.muro(a, b); }, [G1.TITULO2, G1.TITULO2 + .75]], MURO),
  ve: { ancho: 432, async f(x) { const k = +x.arg[0]; await visor(x, G1.VE2[k]); await x.empieza(); await inclina(x, [[[.45, -.1, .2], [1.0, -.95, -.5], [1.75, .95, .1], [2.45, .1, .9], [2.75, -.3, .3]], [[.4, .2, .1], [1.0, .95, .3], [1.8, -.95, -.2], [2.5, .4, -.8], [2.75, .3, -.3]], [[.4, 0, -.2], [1.0, -.9, .6], [1.75, .9, .7], [2.45, .6, -.9], [2.75, 0, 0]]][k]); await hasta(x, 3.2); } },
  periodos: pinta(false, G1.C2 * 4 + .2, [([a, b]) => { Libreria.periodos(a, b); }, [G1.C2, G1.TRES2]], Object.values(G1.TRES2).flat()),
  ilumina: { ancho: 432, razon: SIN, async f(x) { await visor(x, G1.ILUMINA2); await x.empieza(); await inclina(x, [[G1.BRILLA2 - G1.ILU2 - .4, 0, 0], [2.1, -.95, -.5], [3.0, .95, .2], [3.9, -.9, .5], [4.8, .9, -.7], [5.6, 0, .2]]); await hasta(x, 6.2); } },
  enero: pinta(false, G1.FIN2 - G1.DIA2 + .1, [a => { Libreria.enero(...a); }, [G1.MARCA2.map(s => s - G1.DIA2), 0, 3]], [['efemerides', 0], ['efemerides', 1], ['efemerides', 2]]),
  banda2: pinta(true, 6.4, [a => { Libreria.banda(...a); }, [G1.BANDA2, G1.ILU2, G1.DIA2]]),

  // ---- clip 3
  monedas: pinta(false, G1.GANA3[0] + .2, [a => { Libreria.monedas(...a); }, [G1.CAEN3, G1.TITULO3, G1.TITULO3 + .75]]),
  // un examen aprobado, un duelo ganado y la tercera carta de la baraja: en cada uno cae su cuarto
  gexamen: { razon: SIN, async f(x) {
    const { p } = x; await x.estado({ sab: 'faraday', cielo: CIELO, bib: BIB(1) }); await p.evaluate(() => { const k = { tema: 'electromagnetismo', n: 10, op: 4, niv: 0, resta: false }, R = Array.from({ length: 9 }, (_, i) => ({ bien: i < 5, e: i < 5 ? 0 : 1, v: i < 5 ? 1 : 0 })); G.medio = { cod: Examen.cifra(k, 41), R, com: false, b: Examen.banco('electromagnetismo', 0).flat().length, sab: 'faraday', pod: { c: 4 }, L: Array.from({ length: 10 }, (_, j) => ['electromagnetismo', 3 * j + 2, 0]) }; });
    await x.va('examen', .6); await p.evaluate(() => { document.getElementById('exSigue').click(); }); await x.cuadros(80); await p.evaluate(() => { document.querySelector('.opcion[data-k="0"]').click(); }); await x.real(); await x.cuadros(40); await p.evaluate(() => { document.querySelector('#exPie button').click(); }); await x.real(); await x.cuadros(12); await x.empieza(); await hastaAviso(x, 'cuarto de luna', 2.4);
  } },
  gduelo: { razon: SIN, async f(x) {
    const { p } = x; await x.estado({ sab: 'galileo', nombre: 'Croac', cielo: CIELO, bib: BIB(2) }); await x.va('duelo', 1); await p.evaluate(() => Salto.datos()); await x.cuadros(6); await p.evaluate(() => { G.bib.z = { h: Salto.hoy(), b: 1 << 8, c: 0, a: 0 }; graba(); });
    const d = await p.evaluate(() => { const L = ['planetas'].filter(k => SALTO[k])[0] || 'tormenta', r = (k, q) => q.map(t => Busca.juzga(SALTO[k], t).vale).filter(x => x !== undefined && x !== null); return { i: 'croac9', L: ['tormenta'], A: { n: 'Croac', s: 'galileo', r: [r('tormenta', ['carrington', 'corona', 'fotosfera', 'aurora boreal', 'magnetosfera', 'satelites', 'brujula'])] }, B: { n: 'Bufo', s: 'joule', r: [r('tormenta', ['sol', 'luz'])] } }; });
    await p.evaluate(d => { document.getElementById('duEntrada').hidden = true; Duelo._.combate(d, 'A', { como: 'amigo' }); }, d); for (let i = 0; i < 3600 && !await p.evaluate(() => !!document.querySelector('.caeAviso')); i++) await x.cuadro(); await x.empieza(); await hastaAviso(x, 'cuarto de luna', 2.4);
  } },
  gcarta: { ancho: 432, razon: SIN, async f(x) { const { p } = x; await x.estado({ sab: 'newton', cielo: { ...CIELO, m: {} }, bib: BIB(3) }); await p.evaluate(() => { G.bib.z = { h: Salto.hoy(), b: 0, c: 2, a: 0 }; graba(); }); await x.va('mecanica-3', 1.4); await p.evaluate(() => { document.getElementById('grande').click(); }); await x.cuadros(80); await x.empieza(); await x.espera(.6); await x.toca('.juicio [data-r="2"]'); x.marca('toca'); await hastaAviso(x, 'Luna llena', 2.4); } },
  junta: pinta(false, G1.ABRE3 - G1.JUNTA3 + .2, [a => { Libreria.junta(...a); }, [G1.CUARTO3.map(s => s - G1.JUNTA3), G1.LLENA3 - G1.JUNTA3, G1.CARTA3 - G1.JUNTA3]]),
  // un sobre, entero: cae, se rompe el lacre y se les da la vuelta a las láminas
  sobre: { ancho: 432, razon: SIN, async f(x) {
    const { p } = x, n = x.arg[0], t = n === 'lacrado' ? 'l' : 'c', S = G1.SOBRE3[n], L = G1.SALEN3[n]; await x.estado({ sab: 'galileo', cielo: CIELO, bib: BIB(13) }); await llena(x, n === 'lacrado' ? 52 : 34, L.map(([l, i]) => [l, i, 0])); await x.va('biblioteca', 1.6); await p.evaluate(L => Promise.all(L.map(([l, i]) => { const h = Laminas.hojas[l], k = Biblioteca.libro(l).C[i].k; return Arte.carga('cartas', ...(typeof h === 'function' ? h(k) : h || [])); })), L);
    const az = await p.evaluate(AZAR, [t, L]); await x.empieza(); await p.evaluate(([az, t]) => { __azar(az); Biblioteca._.abre(t); __azar([]); document.getElementById('sobre').style.setProperty('--k', 1.7); }, [az, t]); const sale = await p.evaluate(() => Biblioteca._.st.L.map(x => [x.l.id, x.i, x.v])); if (JSON.stringify(sale) !== JSON.stringify(L)) throw Error('no ha salido lo pedido: ' + JSON.stringify(sale));
    const medio = [216, 190]; await hasta(x, S.lacre - .3); await x.toca(medio, { dy: 20 }); x.marca('lacre'); for (let j = 0; j < L.length; j++) { await hasta(x, S.gira[j] - .3); await x.toca(medio, { dx: 40 }); x.marca('gira' + j); if (S.pasa[j]) { await hasta(x, S.pasa[j] - .3); await x.toca(medio, { dx: 60, dy: 50 }); } } await hasta(x, S.dura + .2);
  } },
  cierre: pinta(false, G1.FIN3 - G1.CIERRE3 + .1, [a => { Libreria.sala(...a); }, [-9, 1.5, 3, 'cierre', ['eppursicroa.github.io', 'Vuestro sobre está en la mesa']]]),
  banda3: pinta(true, G1.JUNTA3 - G1.GANA3[0] + .4, [a => { Libreria.banda(...a); }, [G1.BANDA3, G1.GANA3[0], G1.JUNTA3]]),
  banda3b: pinta(true, G1.CIERRE3 - G1.ABRE3 + .4, [a => { Libreria.banda(...a); }, [G1.BANDA3B, G1.ABRE3, G1.CIERRE3]]),
};
