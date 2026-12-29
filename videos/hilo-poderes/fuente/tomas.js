// Qué se ve en cada toma. f recibe los útiles del grabador (graba.js).
// Los segundos de un poder se cuentan desde que el personaje cruza la pantalla: el corte dura 1,2 s y el efecto empieza debajo.

// a cada personaje, una pregunta de lo suyo: [asignatura, número en el banco, puesto de la buena]
const PREG = {
  einstein: ['ecuaciones', 10, 2], tesla: ['electromagnetismo', 5, 1], schrodinger: ['ecuaciones', 14, 1], noether: ['mecanica', 1, 2], hamilton: ['mecanica', 54, 0], laplace: ['electronica', 48, 1], hilbert: ['ecuaciones', 1, 2], euler: ['ecuaciones', 5, 1], newton: ['ecuaciones', 4, 1], curie: ['termodinamica', 19, 2], heisenberg: ['ecuaciones', 0, 1], faraday: ['laboratorio', 15, 2],
  lorentz: ['ecuaciones-diferenciales', 11, 3], galileo: ['laboratorio', 10, 1], kepler: ['mecanica', 48, 1], maxwell: ['termodinamica', 11, 2], dirac: ['ecuaciones-diferenciales', 68, 2], lagrange: ['mecanica', 22, 1], gauss: ['electromagnetismo', 76, 1], bernoulli: ['mecanica', 8, 2], boltzmann: ['termodinamica', 5, 1], kovalevskaya: ['laboratorio', 46, 2], chatelet: ['mecanica', 45, 1], pauli: ['electronica', 27, 1],
  carnot: ['termodinamica', 39, 1], joule: ['electronica', 18, 2], clausius: ['termodinamica', 45, 1], kelvin: ['termodinamica', 6, 1], gibbs: ['termodinamica', 27, 2], planck: ['termodinamica', 29, 1], pascal: ['laboratorio', 60, 1], arquimedes: ['mecanica', 2, 2], copernico: ['mecanica', 26, 1], clairaut: ['mecanica', 26, 2], coulomb: ['electromagnetismo', 20, 2], rutherford: ['electronica', 4, 2],
  bohr: ['mecanica', 43, 1], born: ['laboratorio', 17, 1], wu: ['laboratorio', 82, 1], meitner: ['termodinamica', 19, 1], fermi: ['ecuaciones-diferenciales', 33, 2], higgs: ['ecuaciones', 23, 1], feynman: ['mecanica', 3, 1], payne: ['termodinamica', 15, 1], poincare: ['ecuaciones-diferenciales', 46, 2], rubin: ['mecanica', 60, 1], oppenheimer: ['mecanica', 47, 1], hawking: ['ecuaciones', 23, 2],
};
// de qué segundo a qué segundo interesa cada poder
const TROZO = {
  tesla: [-.1, 3.15], schrodinger: [-.1, 3.15], noether: [-.1, 3.35], hamilton: [1.3, 3.1], laplace: [1.6, 3.4], hilbert: [1.35, 3.05], euler: [1.65, 3.45],
  heisenberg: [1.6, 2.55], faraday: [1.85, 2.8], lorentz: [1.65, 2.6], galileo: [1.75, 2.7], curie: [1.5, 2.2], newton: [1.45, 2.15], kepler: [1.8, 2.5], dirac: [1.3, 2.15], maxwell: [2.05, 2.75], lagrange: [1.95, 2.65], bernoulli: [1.65, 2.35], boltzmann: [1.8, 2.5], gauss: [1.9, 2.6], kovalevskaya: [1.45, 2.15], chatelet: [1.65, 2.35],
  carnot: [1.6, 3.2], joule: [1.6, 3], clausius: [1.7, 3.2], kelvin: [1.4, 3], gibbs: [1.3, 2.9], planck: [1.6, 3.2], pascal: [1.2, 2.8], arquimedes: [1.1, 2.7], copernico: [1.7, 3.3], clairaut: [1.4, 3], coulomb: [1.2, 2.8], rutherford: [1.2, 2.6], bohr: [1.6, 3.2], born: [1.5, 3.1], wu: [1.7, 3.3], meitner: [1.4, 3], fermi: [1.3, 2.9], higgs: [1.2, 2.8], feynman: [1.2, 2.8], payne: [1.4, 3], poincare: [2, 3.6], rubin: [1.4, 3], oppenheimer: [1.1, 2.9], hawking: [1.05, 3.5],
};
// deja el examen abierto en la pregunta que se pida, con el poder cargado
async function examen({ p, estado, va, cuadros }, sab, [id, i, puesto], { op = 4, mas = [], bien = 1, pod = { c: 4 } } = {}) {
  await estado({ sab }); await p.evaluate(([sab, id, i, puesto, op, mas, bien, pod]) => {
    const n = bien, sale = s => { const r = dado(s * 101 + n * 13 + 5), m = baraja([1, 2, 3, 4], r).slice(0, op - 1); return baraja([0, ...m], r).indexOf(0); }; let s = 40; while (sale(s) !== puesto) s++;
    const k = { tema: 'azar', n: 10, op, niv: 0, resta: false }, R = Array.from({ length: bien }, () => ({ bien: true, e: 0, v: 1 })), L = [...R.map((_, j) => ['mecanica', 11 + j, 0]), [id, i, 0], ...mas.map(([a, b]) => [a, b, 0])]; while (L.length < 10) L.push(['laboratorio', 20 + L.length, 0]);
    G.medio = { cod: Examen.cifra(k, s), R, com: false, b: Examen.banco('azar', 0).flat().length, sab, pod, L };
  }, [sab, id, i, puesto, op, mas, bien, pod]); await va('examen', .6); await p.evaluate(() => document.getElementById('exSigue').click()); await cuadros(80);
}
// lanza un poder sobre la pregunta que haya, sin pasar por lo que habría que elegir antes
const lanza = (p, sab) => p.evaluate(sab => {
  const P = Pregunta.viva, b = P.B.find(q => q.dataset.k === '0'), M = P.B.filter(q => q !== b), n = { newton: 1, kepler: 1, noether: 1, joule: 1, fermi: 1, rutherford: 1, curie: 2, tesla: 2, lorentz: 2, maxwell: 2, gibbs: 2, faraday: 2, wu: 2, heisenberg: 2, gauss: 2, dirac: 3, arquimedes: 2 }[sab] || 0, todas = ['bernoulli', 'oppenheimer', 'pauli'].includes(sab);
  const o = { Q: P.caja.querySelector('.enunciado'), O: P.B, T: todas ? P.B : M.slice(0, n), E: { faraday: [b, M[2]], dirac: [b], kovalevskaya: [b], gauss: [b, M[2]], coulomb: [P.B[0], P.B[2]], arquimedes: [M[2], b], born: P.B, boltzmann: P.B, payne: P.B, higgs: P.B }[sab] || [], si: true, a: P.B[0], d: 2, peso: 1, p: P.B.map(q => ({ q, v: q === b ? .56 : [.24, .13, .07][M.indexOf(q)] })), n: P.B.map(q => q === b ? 58 : [22, 13, 7][M.indexOf(q)]), L: [.1, .2, .33, .47, .62, .74, .9], sube: true };
  o.da = i => { if (!todas) Pregunta.fuera(o.T[i]); }; Efecto.lanza(sab, o);
}, sab);

module.exports = {
  // el poder de alguien, a pantalla completa
  fx: { async f(x) {
    const id = x.arg[0], [a, b] = TROZO[id]; await examen(x, id, PREG[id]); if (a < 0) { await x.empieza(); await x.cuadros(Math.round(-a * 60)); }
    await lanza(x.p, id); if (a > 0) { await x.cuadros(Math.round(a * 60)); await x.empieza(); } await x.cuadros(Math.round((b - Math.max(0, a)) * 60));
  } },
  // lo mismo, dejando sitio abajo para el rótulo con el nombre
  nu: { async f(x) {
    const id = x.arg[0], [a, b] = TROZO[id]; await examen(x, id, PREG[id]); await x.estilo('.efecto { bottom: 168px !important; } #examen { padding-bottom: 400px !important; }'); await x.p.evaluate(() => { const q = document.querySelector('.enunciado').getBoundingClientRect(), r = [...document.querySelectorAll('.opcion')].pop().getBoundingClientRect(); scrollTo(0, Math.max(0, Math.round(scrollY + (q.top + r.bottom) / 2 - 262))); }); await x.cuadros(6);
    await lanza(x.p, id); await x.cuadros(Math.round(a * 60)); await x.empieza(); await x.cuadros(Math.round((b - a) * 60));
  } },
};
Object.assign(module.exports, { TROZO, PREG, lanza, abre: examen });   // los usa también el tráiler
// ---- lo que se pinta aparte (escena.js)
const muro = async x => { await x.escena(); await x.p.evaluate(() => { Escena.muro(); }); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); };
Object.assign(module.exports, {
  // los 48, el cursor que cae en Einstein y su poder encima
  muro: { async f(x) { await muro(x); await x.empieza(); await x.cuadros(225); await x.p.evaluate(() => { Efecto.lanza('einstein', { O: [], T: [] }); }); await x.cuadros(196); } },
  nuevos: { async f(x) { const { ORDEN } = require('./guion.js'); await x.escena(); await x.p.evaluate(L => { Escena.nuevos(L); }, ORDEN); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(80); } },
  rotulo: { alfa: true, async f(x) { const { NUEVOS, FIN } = require('./guion.js'); await x.escena(); await x.p.evaluate(([L, fin]) => { Escena.rotulo(L, fin); }, [NUEVOS, FIN]); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(Math.round((FIN + .5) * 60)); } },
  nombres: { alfa: true, async f(x) { const { NOMBRES1, LANZA } = require('./guion.js'); await x.escena(); await x.p.evaluate(L => { Escena.nombres(L); }, NOMBRES1); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(Math.round((LANZA + .2) * 60)); } },
  foto: { async f(x) { const { CROA, FLASH, VIVE } = require('./guion.js'); await x.escena(); await x.p.evaluate(L => { Escena.foto(...L); }, [CROA, FLASH, VIVE]); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(450); } },
});

// ---- en plena partida
Object.assign(module.exports, {
  // una pregunta imposible, el agujero negro de Oppenheimer y otra que se sabe cualquiera
  agujero: { ancho: 432, async f(x) {
    const { p } = x; await examen(x, 'oppenheimer', ['termodinamica', 75, 1], { bien: 4, mas: [['termodinamica', 13]] }); const baja = () => p.evaluate(() => { scrollTo(0, 124); }); await x.estilo('#examen { padding-bottom: 260px !important; }'); await baja(); await x.cuadros(2); await x.empieza(); await x.espera(1.5);
    // duda: el dedo va a una, se lo piensa y se va al poder
    const [ax, ay] = await x.centro('.opcion:nth-of-type(2)'), [bx, by] = await x.centro('.fuerza .poder'), s = u => u * u * (3 - 2 * u); await x.durante(.35, u => x.dedo(ax + 60 * (1 - s(u)), ay + 40 * (1 - s(u)), Math.min(1, u * 3), 1.1)); await x.espera(.25); await x.durante(.5, u => x.dedo(ax + (bx - ax) * s(u), ay + (by - ay) * s(u), 1, 1.1)); await x.durante(.1, u => x.dedo(bx, by, 1, 1.1 - .3 * u)); x.marca('poder'); await p.touchscreen.tap(bx, by); await x.real(); await x.durante(.2, u => x.dedo(bx, by, 1 - u, .8 + .3 * u)); await x.dedo(0, 0, 0, 1);
    for (let i = 0; i < 400 && !/globo/.test(await p.textContent('.enunciado')); i++) await x.cuadro(); await baja(); x.marca('otra'); await x.espera(1.5); x.marca('va'); await x.toca('.opcion[data-k="0"]', { dx: 60 }); x.marca('bien'); await x.espera(1.8);
  } },
  // Einstein gasta su poder antes de girar: la rueda va a cámara lenta y se para en la rana
  lenta: { async f(x) {
    const { p } = x, J = [['einstein', ['mecanica', 'ecuaciones']], ['hawking', ['termodinamica']], ['curie', ['electronica', 'laboratorio']]].map(([sab, med]) => ({ sab, nom: '', med })); await x.estado({ sab: 'einstein', ruAjustes: { modo: 'contra', J: J.map(j => ({ sab: j.sab, nom: '' })), meta: 4, niv: 0 }, ruleta: { modo: 'contra', meta: 4, niv: 0, J, i: 0, racha: 0, med: [], fallos: 0, cola: {} } });
    await x.va('ruleta', 1); await p.evaluate(() => { document.getElementById('ruSigue').click(); }); await x.real(); await x.cuadros(70); await p.evaluate(() => { Ruleta._.W.a = 2.99; }); await x.cuadros(6); await x.empieza(); await x.espera(.7); await x.toca('#ruFuerza'); x.marca('poder');
    for (let i = 0; i < 500 && !await p.evaluate(() => !!Ruleta._.W.lenta); i++) await x.cuadro(); x.marca('gira'); x.espia(() => Math.floor(Ruleta._.W.a * 24 / (2 * Math.PI)));
    // el dedo tarda .3 s en apretar: sale cuando a la rana le falta justo eso
    for (let i = 0; i < 600; i++) { await x.cuadro(); if (await p.evaluate(() => { const T = Math.PI * 2, al = (((-Math.PI / 2 - Ruleta._.W.a) % T) + T) % T - 7.5 * T / 8; return Ruleta._.W.lenta.t > 1.2 && al > 0 && al < .345; })) break; }
    await x.toca('#ruGira'); x.marca('para'); for (let i = 0; i < 400 && !await p.evaluate(() => document.getElementById('ruPanel').open); i++) await x.cuadro(); x.marca('rana'); await x.espera(1.9);
  } },
  // Wu enseña una respuesta rara, del revés y durante tres segundos
  espejo: { ancho: 432, async f(x) {
    const { p } = x; await x.estado({ sab: 'wu', salto: { ult: 1, racha: 1, mejor: 310, veces: 1, en: { n: 2, t0: 0, sab: 'wu', L: ['lunas', 'nosi', 'naturaleza', 'curvas', 'efectos', 'edo', 'optica'], r: [{ id: 'lunas', i: 0, k: 3 }, { id: 'nosi', i: 0, k: 0 }] } } }); await x.va('salto', 1.4); await p.waitForFunction(() => typeof SALTO !== 'undefined'); await p.evaluate(() => { document.getElementById('saEmpieza').click(); }); await x.real(200); await x.cuadros(60);
    await x.empieza(); await x.espera(.9); await x.toca('#saPoder', { azar: [.001] }); x.marca('poder'); for (let i = 0; i < 500 && !await p.evaluate(() => !!document.querySelector('.espejo')); i++) await x.cuadro(); x.marca('espejo'); await x.espera(1.15); x.marca('escribe'); await x.escribe('#saTexto', 'cencellada', .9); await x.espera(.3); await x.toca('#saPista button'); x.marca('salta'); await x.espera(4.6);
  } },
  // el efecto Pauli: primero se agrieta la pregunta, como en el juego, y luego la pantalla entera
  pauli: { alfa: 'luego', async f(x) {
    const { p } = x; await examen(x, 'pauli', PREG.pauli); await lanza(p, 'pauli'); await x.empieza(); await x.cuadros(100); x.marca('grieta');
    await x.pausa(async () => { const u = await x.captura(); await x.escena(); await p.evaluate(async u => { Efecto.corta(); await Escena.rompe(u, .75); }, u); await x.estilo('html, body { background: transparent !important; } .efecto { display: none !important; }'); await x.cuadros(4); await p.evaluate(() => Escena.desde()); }); await x.cuadros(45); x.marca('rompe'); await x.cuadros(110);
  } },
  // la portada, para cerrar
  portada: { async f(x) { await x.estado({ sab: 'einstein' }); await x.va('', .4); await x.empieza(); await x.espera(6); } },
});
