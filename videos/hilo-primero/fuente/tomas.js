// Qué se ve en cada toma de los clips de primero. Se graban con ../../hilo-poderes/fuente/graba.js (TOMAS=esta carpeta).
const { abre } = require('../../hilo-poderes/fuente/tomas.js');

// a cada personaje, una pregunta de lo suyo: [baraja, número en el banco, puesto de la buena]
const PREG = {
  leibniz: ['calculo', 37, 1], cauchy: ['calculo', 9, 2], riemann: ['calculo', 29, 1], cantor: ['numeros', 2, 2], fourier: ['fisica2', 12, 1], taylor: ['calculo', 27, 2], agnesi: ['varias', 0, 1], green: ['varias', 1, 2],
  stokes: ['fisica2', 14, 1], euclides: ['geometria', 8, 2], hipatia: ['geometria', 15, 1], grassmann: ['algebra', 39, 1], galois: ['algebra', 48, 2], hooke: ['fisica2', 43, 1], germain: ['fisica2', 7, 1], avogadro: ['fisica2', 15, 1],
};
// lanza un poder sobre la pregunta que haya, sin pasar por lo que habría que elegir antes
const lanza = (p, sab) => p.evaluate(sab => {
  const P = Pregunta.viva, b = P.B.find(q => q.dataset.k === '0'), M = P.B.filter(q => q !== b), o = { Q: P.caja.querySelector('.enunciado'), O: P.B, T: M.slice(0, 2), E: [b], si: true, a: P.B[0], d: 2, n: 2, peso: 1, sube: true };
  o.da = () => {}; Efecto.lanza(sab, o);
}, sab);

// de qué segundo a qué segundo interesa cada poder: segundo y medio, sin contar el paso del personaje por delante
const T_ = 1.62, TROZO = Object.fromEntries(Object.entries({ leibniz: 1.55, cauchy: 1.45, riemann: 1.28, fourier: 1.3, taylor: 1.45, agnesi: 1.5, green: 1.6, stokes: 1.25, euclides: 1.6, hipatia: 1.6, grassmann: 1.28, germain: 1.3 }).map(([k, a]) => [k, [a, +(a + T_).toFixed(2)]]));
// la rueda de primero, en el orden en que la pone el juego
const PRIMERO = ['calculo', 'geometria', 'varias', 'fisica2', 'algebra', 'numeros', 'fisica1'];
const G1 = require('./guion.js'), path = require('path');
// lo que tiene quien juega en la toma: qué personajes le han salido
const CIELO = (s, l = HECHOS) => ({ v: 1, s, t: { toma: 9999 }, l, c: {}, m: {} });
// con los logros ya cobrados, para que solo caiga el aviso de la partida
const HECHOS = Object.fromEntries('luz cien tres ex1 vitor diez cuarenta ru1 hueso siete corro sa1 oro vuelo proxima andro r3 deseo ayuda reparto mazo duro resta duros rana primero oscuras r7'.split(' ').map(k => [k, 1]));
const LLENA = (n, r = 2) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i % 5 === 4 ? 1 : r]));
const PARTIDA = { sab: 'hipatia', nombre: '', cartas: { calculo: LLENA(33), algebra: LLENA(28), geometria: LLENA(29), mecanica: LLENA(24), numeros: LLENA(12) }, notas: { geometria: 9.5, mecanica: 7.5 }, salto: { ult: 1, racha: 3, mejor: 430, veces: 9 }, cielo: { v: 1, s: ['hipatia', 'fourier', 'euclides'], t: { toma: 72 }, l: Object.fromEntries('luz cien mazo ex1 vitor ru1 sa1 oro vuelo proxima r3 deseo ayuda'.split(' ').map(k => [k, 1])), c: {}, m: { calculo: 33, algebra: 28, geometria: 29, mecanica: 24, numeros: 12 } } };
// una de las escenas de escena.js, desde su segundo cero
const pinta = (alfa, dura, llama) => ({ alfa, async f(x) { await x.p.addScriptTag({ path: path.join(__dirname, '../../hilo-poderes/fuente/escena.js') }); await x.escena(); await x.p.evaluate(() => Primero.carga()); await x.p.evaluate(llama[0], llama[1]); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(Math.round(dura * 60)); } });

// las que van con la banda debajo se graban ya sin ese trozo, y el juego se coloca en lo que queda
const SIN = 1014 / 1080;
// la partida de la toma, con las perseidas justas en la hucha
const pon = async (x, e, saldo) => { await x.estado(e); await x.p.evaluate(n => { G.cielo.t.toma = 9999; G.cielo.t.toma -= Cielo.saldo() - n; graba(); Cielo.marca(); }, saldo); };

module.exports = {
  dorsos: pinta(false, G1.ABRE + .2, [([a, b, c]) => { Primero.dorsos(a, b, c); }, [G1.REPARTE, G1.TITULO1, G1.ABRE]]),
  modelos: pinta(false, G1.DURA * 7 + .2, [([a, b]) => { Primero.modelos(a, b); }, [G1.MAZO, G1.DURA]]),
  banda1: pinta(true, G1.SUMA1 + .4, [([a, b]) => { Primero.banda(a, b); }, [G1.BANDA1, G1.SUMA1]]),
  suma: pinta(false, G1.FIN1 - G1.SUMA1 + .2, [([a, b]) => { Primero.suma(a, b); }, [[[238, 'cartas nuevas'], [477, 'preguntas nuevas'], [20, 'categorías nuevas'], [4600, 'respuestas más']], 3]]),
  // una categoría nueva de El gran salto: se escribe una respuesta y se salta
  salto: { razon: SIN, async f(x) {
    const { p } = x; await x.estado({ sab: 'taylor', cielo: CIELO(['taylor']), salto: { ult: 1, racha: 1, mejor: 310, veces: 1, en: { n: 2, t0: 0, sab: 'taylor', L: ['lunas', 'nosi', 'seriesn', 'curvas', 'efectos', 'edo', 'optica'], r: [{ id: 'lunas', i: 0, k: 3 }, { id: 'nosi', i: 0, k: 2 }] } } }); await x.va('salto', 1.4); await p.waitForFunction(() => typeof SALTO !== 'undefined'); await p.evaluate(() => { document.getElementById('saEmpieza').click(); }); await x.real(200); await x.cuadros(60);
    await x.empieza(); await x.espera(.55); x.marca('escribe'); await x.escribe('#saTexto', 'thue-morse', .8); await x.espera(.2); await x.toca('#saPista button'); x.marca('salta'); await x.espera(3.4);
  } },
  // la ruleta, solo con las barajas de primero
  rueda: { async f(x) {
    const { p } = x, J = [['leibniz', ['calculo', 'numeros']], ['hipatia', ['geometria']], ['galileo', ['fisica1', 'algebra']]].map(([sab, med]) => ({ sab, nom: '', med })); await x.estado({ sab: 'leibniz', cielo: CIELO(['leibniz', 'hipatia']), ruAjustes: { modo: 'contra', rueda: 'primero', J: J.map(j => ({ sab: j.sab, nom: '' })), meta: 4, niv: 0 }, ruleta: { modo: 'contra', rueda: PRIMERO, meta: 4, niv: 0, J, i: 0, racha: 0, med: [], fallos: 0, cola: {} } });
    await x.va('ruleta', 1); await p.evaluate(() => { document.getElementById('ruSigue').click(); }); await x.real(); await x.cuadros(70); await x.empieza(); await x.espera(.2); await x.toca('#ruGira', { azar: [.42] }); x.marca('gira'); await x.espera(7);
  } },

  // ---- clip 2: las cuatro maneras de ganar perseidas, cada una con su aviso, que es el del juego
  gcarta: { ancho: 432, razon: SIN, async f(x) { await pon(x, { sab: 'hipatia', cielo: CIELO(['hipatia']), cartas: { calculo: { 0: 2, 1: 2 } } }, 23); await x.p.evaluate(() => { G.cielo.m.calculo = 2; }); await x.va('calculo-3', 1.4); await x.p.evaluate(() => { document.getElementById('grande').click(); }); await x.cuadros(80); await x.empieza(); await x.espera(.5); await x.toca('.juicio [data-r="2"]'); x.marca('cae'); await x.espera(2.2); } },
  gexamen: { razon: SIN, async f(x) { await pon(x, { cielo: CIELO(['hipatia']) }, 24); await abre(x, 'hipatia', ['geometria', 15, 1], { bien: 9 }); await x.empieza(); await x.espera(.3); await x.toca('.opcion[data-k="0"]', { dx: 60 }); x.marca('bien'); await x.espera(.5); await x.toca('#exPie button'); x.marca('nota'); await x.espera(4); } },
  gruleta: { async f(x) {
    const { p } = x, J = [['hipatia', ['geometria', 'fisica1', 'numeros']], ['galileo', ['fisica2']]].map(([sab, med]) => ({ sab, nom: '', med })); await x.estado({ sab: 'hipatia', cielo: CIELO(['hipatia']), ruleta: { modo: 'contra', rueda: PRIMERO, meta: 4, niv: 0, J, i: 0, racha: 0, med: [], fallos: 0, cola: {} } });
    await x.va('ruleta', 1); await p.evaluate(() => { document.getElementById('ruSigue').click(); }); await x.real(); await x.cuadros(50); await p.evaluate(() => { Ruleta._.cae('algebra'); }); await x.real(200); await x.cuadros(80); await x.empieza(); await x.espera(.3); await x.toca('#ruPreg .opcion[data-k="0"]', { dx: 60 }); x.marca('bien'); await x.espera(.5); await x.toca('#ruPie button'); x.marca('gana'); await x.espera(5);
  } },
  gsalto: { razon: SIN, async f(x) {
    const { p } = x, R = ['lunas', 'nosi', 'curvas', 'efectos', 'edo', 'optica'].map((id, i) => ({ id, i: 0, k: [3, 2, 4, 3, 4, 3][i] })); await x.estado({ sab: 'hipatia', cielo: CIELO(['hipatia']), salto: { ult: 1, racha: 1, mejor: 310, veces: 1, en: { n: 2, t0: 0, sab: 'hipatia', L: ['lunas', 'nosi', 'curvas', 'efectos', 'edo', 'optica', 'algebra'], r: R } } }); await x.va('salto', 1.4); await p.waitForFunction(() => typeof SALTO !== 'undefined'); await p.evaluate(() => { document.getElementById('saEmpieza').click(); }); await x.real(200); await x.cuadros(60);
    await p.evaluate(() => { const e = document.querySelector('#saTexto'); e.value = 'vandermonde'; e.dispatchEvent(new Event('input')); }); await x.cuadros(20); await x.empieza(); await x.toca('#saPista button'); x.marca('salta'); for (let i = 0; i < 700 && !await p.evaluate(() => [...document.querySelectorAll('#salto button')].some(b => /Ver mi salto/.test(b.textContent) && b.offsetParent)); i++) await x.cuadro(); x.marca('panel'); await x.espera(.5); await p.evaluate(() => { [...document.querySelectorAll('#salto button')].find(b => /Ver mi salto/.test(b.textContent)).id = '__ver'; }); await x.toca('#__ver'); x.marca('fin'); await x.espera(4);
  } },
  // el perfil: se entra desde la portada, se pone un nombre y se copia el enlace
  perfil: { ancho: 432, razon: SIN, async f(x) {
    const { p } = x; await pon(x, PARTIDA, 318); await x.va('', .8); await x.empieza(); await x.espera(.3); await x.toca('a[href="#perfil"]'); x.marca('entra'); await x.espera(.7); await x.toca('#peNombre'); await p.evaluate(() => document.activeElement.blur()); await x.escribe('#peNombre', 'Croac', 1); x.marca('nombre'); await x.espera(.35); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); const y1 = await p.evaluate(() => Math.round(document.querySelector('#peViaje').getBoundingClientRect().top + scrollY - 70)); await x.durante(.7, u => p.evaluate(y => { scrollTo(0, y); }, Math.round(y1 * (u * u * (3 - 2 * u))))); await x.espera(.35); await x.toca('#peLleva'); x.marca('copia'); await x.espera(2);
  } },
  // el mismo enlace, abierto en otro aparato donde nunca se ha jugado
  otro: { ancho: 600, razon: SIN, async f(x) {
    const { p } = x; await pon(x, PARTIDA, 318); const u = await p.evaluate(async () => { G.nombre = 'Croac'; return await Perfil._.empaqueta(); }); await pon(x, { nombre: '', cartas: {}, notas: {}, salto: {}, sab: 'einstein', cielo: { ...CIELO([], {}), t: {} } }, 50); await p.evaluate(() => { G.cielo.t = {}; graba(); }); await x.va('perfil', 1); await p.evaluate(u => Perfil.llega(u), u); await x.real(100); await x.cuadros(30); await x.empieza(); await x.espera(1.2); await x.toca('#peJunta'); x.marca('junta'); await x.espera(4.5);
  } },
  lluvia: pinta(false, G1.MODOS + .3, [([a, b]) => { Primero.lluvia(a, b, ['Perseidas', 84, 124], ['La moneda se gana jugando', 206, 42]); }, [G1.LLUEVE2, G1.TITULO2]]),
  rana2: pinta(false, G1.FIN2 - G1.RANA2 + .3, [([a]) => { Primero.lluvia(a, .15, ['El primer deseo', 84, 82], ['lo paga la rana', 166, 72], 1.9); }, [G1.LLUEVE2B]]),
  banda2: pinta(true, G1.RANA2 + .4, [([a, b]) => { Primero.banda(a, b); }, [G1.BANDA2, G1.RANA2]]),

  // ---- clip 3: los logros, la máquina con su primer deseo y los tres siguientes
  logros: pinta(false, G1.MAQ3 + .3, [([a, b]) => { Primero.logros(a, -.6, b); }, [G1.CAEN3, G1.VUELAN3]]),
  maquina: { async f(x) {
    const { p } = x; await pon(x, { sab: 'einstein', cielo: CIELO([]) }, 50); await x.va('cielo', 2.2); const k = await p.evaluate(id => (Object.keys(PISTAS).indexOf(id) + .5) / 16, G1.SALE3); await x.empieza(); await x.espera(.5); await x.toca('#ciPide', { azar: [k] }); x.marca('pide');
    for (let i = 0; i < 400 && await p.evaluate(() => document.getElementById('ciPide').textContent !== 'Abrir la cápsula'); i++) await x.cuadro(); x.marca('fuera'); await x.espera(.45); await x.toca('#ciPide'); x.marca('abre'); await x.espera(4);
  } },
  rev: { async f(x) { const id = x.arg[0]; await x.estado({ sab: 'einstein', cielo: CIELO(['hipatia']) }); await x.va('cielo', 1); await x.p.evaluate(id => { Cielo._.revela(...id); }, [id, { fourier: 1, euclides: 2, agnesi: 3 }[id]]); await x.real(); await x.cuadros(24); await x.empieza(); await x.espera(2.4); } },
  banda3: pinta(true, G1.FIN3 - G1.FINAL3 + .1, [([a]) => { Primero.banda(a, 99); }, [G1.BANDA3.map(b => ({ ...b, s: b.s - G1.FINAL3 }))]]),
  quieta: { async f(x) { await pon(x, { sab: 'hipatia', cielo: CIELO(['hipatia', 'fourier', 'euclides', 'agnesi']) }, 60); await x.va('cielo', 2.4); await x.empieza(); await x.espera(5.8); } },

  // ---- clip 4: el muro, los poderes y los cuatro que no se dicen
  muro: pinta(false, G1.POD4 + .3, [([a, b, c]) => { const L = [...a]; [0, 1, 2, 3].forEach(i => L.splice([2, 5, 11, 12][i], 0, b[i])); Primero.muro(L, b, Object.fromEntries(a.map((id, i) => [id, c + i * .1875])), -.6); }, [G1.SALEN, G1.SOMBRA, 1.5]]),
  adivina: pinta(false, G1.FIN4 - G1.ADIV4 + .2, [([a, b, c]) => { Primero.adivina(a, b, c); }, [G1.SOMBRA, G1.PISTA4.map(t => t - G1.ADIV4), G1.LOGO4 - G1.ADIV4]]),
  rotulo4: pinta(true, G1.ADIV4 + .4, [([a, b]) => { Escena.rotulo(a, b); }, [G1.SALEN.map((id, i) => [id, G1.POD4 + i * G1.C4]), G1.ADIV4]]),
  // un poder, dejando sitio abajo para el rótulo
  po: { async f(x) {
    const id = x.arg[0], [a, b] = TROZO[id]; await abre(x, id, PREG[id]);
    await x.estilo('.efecto { bottom: 168px !important; } #examen { padding-bottom: 400px !important; }');
    await x.p.evaluate(() => { const q = document.querySelector('.enunciado').getBoundingClientRect(), r = [...document.querySelectorAll('.opcion')].pop().getBoundingClientRect(); scrollTo(0, Math.max(0, Math.round(scrollY + (q.top + r.bottom) / 2 - 262))); }); await x.cuadros(6);
    await lanza(x.p, id); await x.cuadros(Math.round(a * 60)); await x.empieza(); await x.cuadros(Math.round((b - a) * 60));
  } },
};
