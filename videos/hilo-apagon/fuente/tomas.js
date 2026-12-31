// Qué se ve en cada toma de los clips del apagón. Se graban con ../../hilo-poderes/fuente/graba.js (TOMAS=esta carpeta).
const { abre } = require('../../hilo-poderes/fuente/tomas.js'), G1 = require('./guion.js'), path = require('path');
const SIN = 1014 / 1080, HECHOS = Object.fromEntries('luz cien tres ex1 vitor diez cuarenta ru1 hueso siete corro sa1 oro vuelo proxima andro r3 deseo ayuda reparto mazo duro resta duros rana primero oscuras r7 du1 dug du5 dum dup dud'.split(' ').map(k => [k, 1]));
// una de las escenas de escena.js, desde su segundo cero
const pinta = (alfa, dura, llama) => ({ alfa, async f(x) { await x.p.addScriptTag({ path: path.join(__dirname, '../../hilo-poderes/fuente/escena.js') }); await x.escena(); await x.p.evaluate(() => Arte.carga('apagados', 'deseos', 'cielo', 'sierra', 'ciudad', 'espacio', 'rana')); await x.p.evaluate(llama[0], llama[1]); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(Math.round(dura * 60)); } });

// ---- el juego de verdad. La semana de las tomas es la primera del apagón (el reloj del grabador está en el 29 de diciembre)
const ABIERTAS = Object.fromEntries('hilbert pauli gauss cauchy higgs agnesi feynman boltzmann oppenheimer fermi rutherford rubin kepler galois'.split(' ').map(k => [k, 1]));   // las cápsulas que vienen con un logro, ya abiertas
const EV = (p = {}, s = []) => ({ apagon: { s, p, d: 9999 } }), CIELO = (s = [], mas = {}) => ({ v: 2, s, l: HECHOS, a: ABIERTAS, dp: 9999, t: { toma: 9999 }, tp: { toma: 0 }, te: { toma: 0 }, m: {}, c: {}, ...mas });
// a cada uno, una pregunta de lo suyo: [baraja, número en el banco, puesto de la buena]
const PREG = { frankenstein: ['apagon', 71, 1], griffin: ['apagon', 68, 2], jekyll: ['apagon', 73, 1], rappaccini: ['apagon', 75, 2], nemo: ['apagon', 61, 1], smith: ['apagon', 65, 2], lidenbrock: ['apagon', 77, 1], maston: ['apagon', 81, 2], fausto: ['apagon', 84, 1], emperatriz: ['apagon', 85, 2], lagado: ['apagon', 87, 1], micromegas: ['apagon', 89, 2], cavor: ['apagon', 92, 1], viajero: ['apagon', 93, 2], moriarty: ['apagon', 96, 1], sara: ['apagon', 98, 2] };
// desde qué segundo interesa cada poder, sin contar el paso del personaje por delante
const TROZO = { frankenstein: 1.35, griffin: 1.85, jekyll: 1.5, rappaccini: 1.3, nemo: 1.2, smith: 1.7, lidenbrock: 1.4, maston: 1.5, fausto: 1.9, emperatriz: 1.2, lagado: 1.9, micromegas: 1.25, cavor: 1.3, viajero: 1.6, moriarty: 1.15, sara: 1.3 };
// un examen del apagón, por la pregunta que se pida y con `bien` ya acertadas
async function examen(x, sab, [id, i, puesto], { bien = 6, ev = EV() } = {}) {
  const { p } = x; await x.estado({ sab, cielo: CIELO(), ev }); await p.evaluate(([sab, id, i, puesto, bien]) => {
    const n = bien, op = 4, sale = s => { const r = dado(s * 101 + n * 13 + 5), m = baraja([1, 2, 3, 4], r).slice(0, op - 1); return baraja([0, ...m], r).indexOf(0); }; let s = 40; while (sale(s) !== puesto) s++;
    const k = { tema: id, n: 10, op, niv: 0, resta: false }, R = Array.from({ length: bien }, () => ({ bien: true, e: 0, v: 1 })), L = Array.from({ length: 10 }, (_, j) => [id, j === bien ? i : (i + 3 * j + 2) % 60, 0]); G.medio = { cod: Examen.cifra(k, s), R, com: false, b: Examen.banco(id, 0).flat().length, sab, pod: { c: 4 }, L };
  }, [sab, id, i, puesto, bien]); await x.va('examen', .6); await p.evaluate(() => document.getElementById('exSigue').click()); await x.cuadros(80);
}
const lanza = (p, sab) => p.evaluate(sab => {
  const P = Pregunta.viva, b = P.B.find(q => q.dataset.k === '0'), M = P.B.filter(q => q !== b), n = { frankenstein: 3, jekyll: 1, rappaccini: 2, nemo: 2, micromegas: 2, viajero: 2, sara: 1 }[sab] || 0, o = { Q: P.caja.querySelector('.enunciado'), O: P.B, T: M.slice(0, n), E: [b], si: true, vive: true, hondo: 1, a: P.B[0], d: 2, n: 2, peso: 1, sube: true };
  o.da = i => { if (o.T[i]) Pregunta.fuera(o.T[i]); }; Efecto.lanza(sab, o);
}, sab);
// sigue grabando hasta que cae el aviso que diga eso, lo apunta y deja un poco más
const hastaAviso = async (x, t, mas) => { for (let i = 0; i < 900 && !await x.p.evaluate(t => document.querySelector('.caeAviso')?.textContent.includes(t), t); i++) await x.cuadro(); x.marca('aviso'); await x.espera(mas); };
// al salir alguien, la cámara se queda cerca hasta que llega su texto. En el juego sale del tamaño que tendrá después
const cerca = x => x.p.evaluate(() => { const H = document.getElementById('reHueco'), T = document.getElementById('reTexto'); let t0 = 0, n = 0, g = 0; const f = ms => { requestAnimationFrame(f); if (!document.getElementById('revela').open) return; if (!g) { n = H.getBoundingClientRect().height; g = Math.max(n, innerHeight * .64); } if (T.style.opacity === '1') t0 ||= ms; const u = t0 ? Math.min(1, (ms - t0) / 420) : 0, v = u * u * (3 - 2 * u); H.style.cssText = u < 1 ? `flex:0 0 ${g + (n - g) * v}px;max-height:none` : ''; }; requestAnimationFrame(f); });
// un deseo: con qué moneda, quién sale (el azar que hace falta para que salga), cuándo se pide y cuándo se abre
const deseo = async (x, m, id, { pide, abre: ab, dura, antes }) => {
  const { p } = x; await x.estado({ sab: 'galileo', cielo: CIELO(), ev: EV() }); await p.evaluate(m => { G.cielo.t.toma -= Cielo.saldo() - 50; G.cielo.tp.toma = 1; G.cielo.te.toma = 1; graba(); Cielo.marca(); }, m); await x.va('cielo', 2.2); if (m !== 'perseida') { await p.evaluate(m => { document.querySelector(`#ciMonedas [data-v="${m}"]`).click(); }, m); await x.cuadros(6); }
  await cerca(x); const baja = async (a, b, s) => x.durante(s, u => p.evaluate(y => { scrollTo(0, y); }, Math.round(a + (b - a) * u * u * (3 - 2 * u)))); let y1 = 0; await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  // con prisma hay que elegir disciplina, y los botones quedan más abajo
  if (m === 'prisma') { const n = await p.evaluate(id => GREMIOS.findIndex(g => g[1].includes(id)), id); y1 = await p.evaluate(() => Math.round(document.getElementById('ciPide').getBoundingClientRect().bottom + scrollY - innerHeight + 16)); await p.evaluate(y => { scrollTo(0, y); }, y1); await x.cuadros(4); await x.empieza(); await x.espera(antes - .3); await x.toca(`#ciDisciplina button:nth-child(${n + 1})`); } else await x.empieza();
  const az = await p.evaluate(([m, id]) => { const C = Cielo._, k = L => (L.indexOf(id) + .5) / L.length; if (m !== 'perseida') return [k(C.opciones(m))]; const P = C.parte(), b = BANDA[id]; return [P.slice(0, b).reduce((s, v) => s + v, 0) + P[b] / 2, k(C.opciones(m).filter(q => BANDA[q] === b))]; }, [m, id]);
  await x.espera(pide - .3 - x.ahora()); await x.toca('#ciPide', { azar: az }); x.marca('pide'); if (y1) await baja(await p.evaluate(() => scrollY), 0, .35); if (!await p.evaluate(id => Cielo._.C().p === id, id)) throw Error('no ha salido ' + id);
  await x.espera(ab - .3 - x.ahora()); await x.toca('#ciPide'); x.marca('abre'); await x.espera(dura - x.ahora());
};

module.exports = {
  // ---- clip 1
  sol: pinta(false, G1.CIUDAD1 + .2, [([a, b]) => { Apagon.sol(a, b); }, [G1.HIT1, G1.TITULO1]]),
  apaga: pinta(false, G1.LIBRO1 - .5 - G1.CIUDAD1 + .2, [([a, b]) => { Apagon.apaga(a, b); }, [G1.APAGA1 - G1.CIUDAD1, G1.NADA1 - G1.CIUDAD1]]),
  // la página de la colaboración: los cuatro de la semana, lo que pide uno y su poder
  pagina: { ancho: 432, razon: SIN, async f(x) {
    const { p } = x; await x.estado({ sab: 'galileo', cielo: CIELO(), ev: EV({ frankenstein0: 1, frankenstein1: 9, griffin0: 6, jekyll0: 5, rappaccini1: 2 }) }); await x.va('evento', 1.6); await x.empieza(); await x.espera(.7); await x.toca(await p.evaluate(() => { const r = document.getElementById('vEvento').getBoundingClientRect(); return [r.left + r.width * .865, r.bottom - 54]; })); await x.espera(.3); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); const y1 = await p.evaluate(() => Math.round(document.querySelector('#evCarnet .botones').getBoundingClientRect().bottom + scrollY - innerHeight + 14)); await x.durante(.8, u => p.evaluate(y => { scrollTo(0, y); }, Math.round(y1 * (u * u * (3 - 2 * u)))));
    await x.espera(Math.max(0, 2.75 - x.ahora())); await x.toca('#evCarnet .botones button:last-child'); x.marca('poder'); await x.espera(G1.EXAMEN1 - G1.PAGINA1 + .2 - x.ahora());
  } },
  examenap: { razon: SIN, async f(x) { await examen(x, 'jekyll', ['apagon', 4, 1], { bien: 5 }); await x.empieza(); await x.espera(.7); await x.toca('.opcion[data-k="0"]', { dx: 60 }); x.marca('bien'); await x.espera(G1.SALTO1 - G1.EXAMEN1 + .2 - x.ahora()); } },
  saltoap: { razon: SIN, async f(x) {
    const { p } = x; await x.estado({ sab: 'griffin', cielo: CIELO(), ev: EV({}, ['griffin']), salto: { ult: 1, racha: 1, mejor: 310, veces: 1 } }); await x.va('evento', .3); await p.evaluate(() => { Eventos.temas = () => Array(7).fill('tormenta'); [...document.querySelectorAll('#evModos button')].find(b => /salto/i.test(b.textContent)).click(); }); for (let i = 0; i < 40 && !await p.evaluate(() => !!Salto.X); i++) { await x.real(100); await x.cuadros(4); } await x.cuadros(80);
    await x.empieza(); await x.espera(.3); x.marca('escribe'); await x.escribe('#saTexto', G1.DICE1, .75); await x.espera(.12); await x.toca('#saForma button'); x.marca('salta'); await x.espera(G1.CIERRE1 - G1.SALTO1 + .2 - x.ahora());
  } },
  libro: pinta(false, G1.PAGINA1 - G1.LIBRO1 + .7, [([q, a, b, c]) => { Apagon.libro(q, a, b, c); }, [G1.TANDAS[0], .5, G1.SALTAN1.map(s => s - G1.LIBRO1 + .5), G1.NOMBRE1 - G1.LIBRO1 + .5]]),
  cierre1: pinta(false, G1.FIN1 - G1.CIERRE1 + .2, [([a, b]) => { Apagon.cierre1(a, b); }, [1, 3]]),
  banda1: pinta(true, G1.CIERRE1 + .4, [([a, b]) => { Apagon.banda(a, b); }, [G1.BANDA1, G1.CIERRE1]]),

  // ---- clip 2
  oscuras: pinta(false, G1.PIEZA2[0] + .2, [([a, b]) => { Apagon.oscuras(a, b); }, ['frankenstein', 1.5]]),
  pbobina: { razon: SIN, async f(x) { await examen(x, 'galileo', ['apagon', 22, 1], { bien: 9 }); await x.p.evaluate(() => { document.querySelector('.opcion[data-k="0"]').click(); }); await x.real(); await x.cuadros(40); await x.p.evaluate(() => { document.querySelector('#exPie button').click(); }); await x.real(); await x.cuadros(12); await x.empieza(); await hastaAviso(x, 'Frankenstein', 2.4); } },
  piman: { ancho: 432, razon: SIN, async f(x) { await x.estado({ sab: 'faraday', cielo: CIELO([], { m: { electromagnetismo: 14 } }), cartas: { electromagnetismo: Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => [i, 2])) }, ev: EV({ frankenstein0: 1, frankenstein1: 14 }) }); await x.va('electromagnetismo-15', 1.4); await x.p.evaluate(() => { document.getElementById('grande').click(); }); await x.cuadros(80); await x.empieza(); await x.espera(.6); await x.toca('.juicio [data-r="2"]'); x.marca('cae'); await hastaAviso(x, 'Frankenstein', 2.4); } },
  pmanivela: { razon: SIN, async f(x) {
    const { p } = x; await x.estado({ sab: 'galileo', nombre: 'Croac', cielo: CIELO(), ev: EV({ frankenstein0: 1, frankenstein1: 15 }) }); await x.va('duelo', 1); await p.evaluate(() => Salto.datos()); await x.cuadros(6); const d = await p.evaluate(() => { const L = ['tormenta'], r = q => q.map(t => Busca.juzga(SALTO.tormenta, t).vale); return { i: 'croac9', L, A: { n: 'Croac', s: 'galileo', r: [r(['carrington', 'corona', 'fotosfera', 'aurora boreal'])] }, B: { n: 'Bufo', s: 'joule', r: [r(['sol', 'luz'])] } }; });
    await p.evaluate(d => { document.getElementById('duEntrada').hidden = true; Duelo._.combate(d, 'A', { como: 'amigo' }); }, d); for (let i = 0; i < 3600 && !await p.evaluate(() => !!document.querySelector('.caeAviso')); i++) await x.cuadro(); await x.empieza(); await hastaAviso(x, 'Frankenstein', 2.4);
  } },
  // la escena de encender, entera y tal como es en el juego
  enciende: { ancho: 432, async f(x) {
    const { p } = x; await x.estado({ sab: 'galileo', cielo: CIELO(), ev: EV({ frankenstein0: 1, frankenstein1: 15, frankenstein2: 1 }) }); await x.va('evento', 1.2); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); const y1 = await p.evaluate(() => Math.round(document.querySelector('#evCarnet .botones').getBoundingClientRect().bottom + scrollY - innerHeight + 24)); await cerca(x);
    await x.empieza(); await x.espera(.7); await x.durante(.9, u => p.evaluate(y => { scrollTo(0, y); }, Math.round(y1 * (u * u * (3 - 2 * u))))); await x.espera(.45); await x.toca('#evCarnet .botones button'); x.marca('pide');
    // con la luz ya puesta, su poder: la palanca se baja cuando la carga pasa por el centro
    const ya = x.ahora(); await x.espera(G1.PODER2 - G1.PIDE2 - .75); await x.durante(.35, u => p.evaluate(u => { document.getElementById('rePapel').scrollTop = 46 * u; }, u)); await x.espera(ya + G1.PODER2 - G1.PIDE2 - .3 - x.ahora()); await x.toca('#rePoder'); x.marca('poder');
    for (let i = 0; i < 300 && !await p.evaluate(() => !!document.querySelector('#ensayo .carga b')); i++) await x.cuadro(); await p.evaluate(() => { document.querySelector('#ensayo .descarga').scrollIntoView({ block: 'center' }); }); await x.espera(.12); await x.toca('#ensayo .descarga button'); x.marca('palanca'); await x.espera(ya + G1.TODOS2 - G1.PIDE2 + .25 - x.ahora());
  } },
  cuatro: { ancho: 432, razon: SIN, async f(x) { await x.estado({ sab: 'frankenstein', cielo: CIELO(), ev: EV({}, G1.TANDAS[0]) }); await x.va('evento', 1.4); await x.empieza(); await x.espera(.3); await x.p.evaluate(() => { Cielo._.premia('prisma', 'La tanda completa', 'Un prisma, por encender a los cuatro'); }); await x.espera(G1.FIN2 - G1.TODOS2 + .2); } },
  banda2: pinta(true, G1.PAG2 + .4, [([a, b]) => { Apagon.banda(a, b); }, [G1.BANDA2, G1.PAG2]]),
  banda2b: pinta(true, G1.FIN2 - G1.TODOS2 + .1, [([a]) => { Apagon.banda(a, 99); }, [G1.BANDA2B.map(b => ({ ...b, s: b.s - G1.TODOS2 }))]]),

  // ---- clip 3
  estante: pinta(false, G1.POD3 + .2, [([a, b, c]) => { Apagon.estante(a, b, c); }, [G1.SALEN3, G1.ASOMAN3, G1.TITULO3]]),
  rotulo3: pinta(true, G1.VUELVE3 + .4, [([a, b]) => { Apagon.rotulo(a, b); }, [G1.SALEN3.map((id, i) => [id, G1.POD3 + i * G1.C3, G1.NOMBRE3[id], G1.OBRA3[id]]), G1.VUELVE3]]),
  // un poder, dejando sitio abajo para el rótulo. Con dos números detrás, el trozo que se quiera
  po: { async f(x) {
    const id = x.arg[0], a = x.arg[1] ? +x.arg[1] / 100 : TROZO[id], b = x.arg[2] ? +x.arg[2] / 100 : a + G1.C3 + .12; await examen(x, id, PREG[id]); await x.estilo('.efecto { bottom: 168px !important; } #examen { padding-bottom: 400px !important; }');
    await x.p.evaluate(() => { const q = document.querySelector('.enunciado').getBoundingClientRect(), r = [...document.querySelectorAll('.opcion')].pop().getBoundingClientRect(); scrollTo(0, Math.max(0, Math.round(scrollY + (q.top + r.bottom) / 2 - 262))); }); await x.cuadros(6); await lanza(x.p, id); await x.cuadros(Math.round(a * 60)); await x.empieza(); await x.cuadros(Math.round((b - a) * 60));
  } },
  vuelve: pinta(false, G1.FIN3 - G1.VUELVE3 + .1, [([a, b, c]) => { Apagon.vuelve(a, b, c); }, [G1.SALEN3, G1.ENCIENDE3 - G1.VUELVE3, 2.25]]),

  // ---- clip 4
  onda: pinta(false, G1.BANDAS4 + .2, [a => { Apagon.onda(a); }, G1.TITULO4]),
  bandas: pinta(false, G1.C4 * 6 + .2, [a => { Apagon.bandas(a); }, G1.C4]),
  rev: { async f(x) { const id = x.arg[0]; await x.estado({ sab: 'galileo', cielo: CIELO([id]), ev: EV() }); await x.va('cielo', 1); await cerca(x); await x.p.evaluate(id => { Cielo._.revela(id, BANDA[id] - 1); }, id); await x.real(); await x.empieza(); await x.espera(6.8); } },
  gravi: pinta(false, G1.FIN4 - G1.GRAVI4 + .1, [([a, b, c]) => { Apagon.gravi(a, b, c); }, [G1.SALEN3, G1.FUNDE4 - G1.GRAVI4, .3]]),

  // ---- clip 5
  tres: pinta(false, G1.PER5 + .2, [([a, b]) => { Apagon.tres(a, b); }, [G1.CAEN5, G1.TITULO5]]),
  deseo: { async f(x) { const m = x.arg[0]; await deseo(x, m, G1.SALE5[m], G1.PIDE5[m]); } },
  cierre5: pinta(false, G1.FIN5 - G1.CIERRE5 + .1, [([a, b]) => { Apagon.cierre5(a, b); }, [1.5, 3]]),
  banda5: pinta(true, G1.CIERRE5 + .4, [([a, b]) => { Apagon.banda(a, b); }, [G1.BANDA5, G1.CIERRE5]]),
};
