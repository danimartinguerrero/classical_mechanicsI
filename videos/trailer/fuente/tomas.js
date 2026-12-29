// Las tomas del tráiler que salen del propio juego. Se graban con ../../hilo-poderes/fuente/graba.js (TOMAS=esta carpeta), a 360 × 640 y triple densidad.
const m = 'mecanica', d = 'ecuaciones-diferenciales', e = 'electromagnetismo', l = 'laboratorio', t = 'termodinamica', q = 'ecuaciones', i = 'electronica';
// [baraja, número, segundos que lleva ya andando, ajustes]
const CARTAS = [
  [[m, 41, 5], [e, 34, 3], [d, 42, 2], [t, 7, 4], [m, 29, 6], [l, 3, 3], [q, 1, 5], [d, 52, 7], [e, 7, 3], [m, 28, 4], [l, 16, 6], [i, 1, 3]],
  [[l, 4, 5], [m, 49, 14], [e, 2, 3], [d, 39, 2], [q, 41, 5], [m, 33, 5], [t, 10, 4], [e, 14, 4], [m, 6, 6], [d, 1, 4], [l, 0, 5], [q, 27, 4]],
  [[d, 15, 12], [e, 10, 3], [m, 2, 7], [l, 19, 3], [m, 46, 9], [d, 36, 4], [e, 35, 3], [q, 21, 4], [m, 36, 3], [t, 13, 4], [d, 41, 4], [i, 24, 3]],
];
const HONDO = { pdoble: [m + ':13', 330, 4.4, { a: 128 }], kam: [m + ':49', 760, .1, {}, 3], laurent: [d + ':42', 300, 1] };
// deja el examen abierto en una pregunta: [asignatura, número, en qué opción cae la buena]
async function abreExamen({ p, estado, va, cuadros }, sab, [id, i, puesto], bien = 2) {
  await estado({ sab }); await p.evaluate(([sab, id, i, puesto, bien]) => {
    const n = bien, sale = s => { const r = dado(s * 101 + n * 13 + 5), m = baraja([1, 2, 3, 4], r).slice(0, 3); return baraja([0, ...m], r).indexOf(0); }; let s = 40; while (sale(s) !== puesto) s++;
    const k = { tema: 'azar', n: 10, op: 4, niv: 0, resta: false }, R = Array.from({ length: bien }, () => ({ bien: true, e: 0, v: 1 })), L = [...R.map((_, j) => ['mecanica', 11 + j, 0]), [id, i, 0]]; while (L.length < 10) L.push(['laboratorio', 20 + L.length, 0]);
    G.medio = { cod: Examen.cifra(k, s), R, com: false, b: Examen.banco('azar', 0).flat().length, sab, pod: { c: 4 }, L };
  }, [sab, id, i, puesto, bien]); await va('examen', .6); await p.evaluate(() => document.getElementById('exSigue').click()); await cuadros(80);
}
module.exports = {
  // 48 cuadros de más por delante (es la página que hay al fondo del zoom) y 30 por detrás
  examen: { ancho: 360, async f(x) {
    const { p } = x; await abreExamen(x, 'curie', ['termodinamica', 13, 0]); await x.escena(); await x.estilo('#examen header { display: none !important; } .vista.baja { height: 262px !important; } .fuerza, #exAviso { display: none !important; } .enunciado { padding: 11px 18px 17px !important; } .opcion { min-height: 50px !important; font-size: 20px !important; } .opciones { gap: 7px !important; margin-top: 9px !important; } #exCurso { padding-top: 0 !important; }');
    await p.evaluate(async () => { window.FA = FachadaAlta(); await FA.pon(); scrollTo(0, 0); }); await x.real(150); await x.cuadros(20); await x.empieza(); await x.cuadros(48 + 84 - 18); await x.toca(await p.evaluate(() => FA.rana())); x.marca('rana'); while (x.ahora() * 60 < 48 + 140 - 18) await x.cuadro();
    await x.toca(await p.evaluate(() => { const r = document.querySelector('.opcion[data-k="0"]').getBoundingClientRect(); return [r.left + r.width * .62, r.top + r.height / 2]; })); await p.evaluate(() => FA.pide('celebra')); x.marca('bien'); while (x.ahora() * 60 < 48 + 224 + 30) await x.cuadro();
  } },
  // seis jugadores; la rueda llega ya girando y se para, con su rozamiento de siempre, en la rana. Antes se buscan el ángulo y el momento
  ruleta: { ancho: 360, px: 1620, async f(x) {
    const { p } = x, J = ['einstein', 'hawking', 'curie', 'noether', 'tesla', 'feynman'].map((sab, i) => ({ sab, nom: '', med: [['mecanica', 'termodinamica'], ['mecanica', 'ecuaciones'], ['electromagnetismo', 'laboratorio', 'termodinamica'], ['ecuaciones-diferenciales'], ['electronica', 'electromagnetismo'], ['laboratorio']][i], pod: { c: 4 } }));
    await x.estilo('#ruleta header, #ruMando, #ruDice { display: none !important; } #ruMesa { height: calc(100vh + 58px) !important; } html, body { overflow: hidden !important; }'); await x.estado({ sab: 'einstein', ruAjustes: { modo: 'contra', J: J.map(j => ({ sab: j.sab, nom: '' })), meta: 4, niv: 0 }, ruleta: { modo: 'contra', meta: 4, niv: 0, J, i: 4, racha: 0, med: [], fallos: 0, cola: {} } }); await x.va('ruleta', .5);
    await p.evaluate(() => { const f = window.setTimeout; window.setTimeout = (g, ms, ...a) => ms === 900 ? 0 : f(g, ms, ...a); document.getElementById('ruSigue').click(); }); await x.real(); await x.cuadros(30); const T = 2 * Math.PI, gira = async (a, n) => { await p.evaluate(a => { const R = Ruleta._; R.W.a = a; R.W.dir = 1; R.W.def = 0; R.W.pasa = false; R.W.quieta = 0; R.lanza(12.5); R.W.w = 12.2; }, a); let k = 0; while (k < n && await p.evaluate(() => Ruleta._.W.gira)) { await x.cuadro(); k++; } return k; };
    const cual = () => p.evaluate(() => document.getElementById('ruDice').textContent), PARA = 30 + 154; let a = .31, N = 0; N = await gira(a, 3000); for (let j = 0; j < 8 && !(await cual()).includes('rana'); j++) { a += T / 8; N = await gira(a, 3000); }
    await p.evaluate(() => { Ruleta._.W.lamp = 0; }); await gira(a, N - PARA); await x.empieza(); await p.evaluate(() => { Ruleta._.W.t = undefined; }); x.espia(() => Math.floor(Ruleta._.W.a * 24 / (2 * Math.PI))); while (await p.evaluate(() => Ruleta._.W.gira)) await x.cuadro(); x.marca('para'); if (!(await cual()).includes('rana')) throw Error('se ha parado en ' + await cual()); while (x.ahora() * 60 < 30 + 224 + 40) await x.cuadro();
  } },
  // «ecuacion de Chebis», con la errata, y el corrector
  salto: { ancho: 360, async f(x) {
    const { p } = x; await x.estado({ sab: 'kovalevskaya', salto: { ult: 1, racha: 1, mejor: 310, veces: 1, en: { n: 2, t0: 0, sab: 'kovalevskaya', L: ['edo', 'nosi', 'edo', 'curvas', 'efectos', 'edo', 'optica'], r: [] } } }); await x.estilo('#salto header { display: none !important; } #saFuerza, #saDon { display: none !important; } #saJuego { padding-top: 104px !important; } .aun #saTarjeta { visibility: hidden; }'); await x.va('salto', 1.4); await p.waitForFunction(() => typeof SALTO !== 'undefined');
    await p.evaluate(() => { const d = CanvasRenderingContext2D.prototype.drawImage, o = Arte.pon; window.SINRANA = true; CanvasRenderingContext2D.prototype.drawImage = function (...a) { if (window.SINRANA && a.length === 9 && a[3] === 42 && a[4] === 64) return; return d.apply(this, a); }; window.Y_ = {}; Arte.pon = (g, k, x, y, ...r) => { if (k === 'azotea' || k === 'cielo') Y_[k] = [x, y]; return o(g, k, x, y, ...r); }; document.body.classList.add('aun'); document.getElementById('saEmpieza').click(); }); await x.real(200); await x.cuadros(60);
    x.espia(() => { const d = Y_.azotea[1] - Y_.cielo[1], c = (d - 334) / .32; return [c, Y_.cielo[1] + 409 - .8 * c].map(v => v.toFixed(3)).join(); }); await x.empieza(); await x.cuadros(30 + 8); await p.evaluate(() => { document.body.classList.remove('aun'); document.getElementById('saTarjeta').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); }); await x.cuadros(8); await p.evaluate(() => { window.SINRANA = false; });
    await x.escribe('#saTexto', 'ecuacion de Chebis', .52); x.marca('escrito'); while (x.ahora() * 60 < 30 + 112 - 18) await x.cuadro(); await x.toca('#saPista button'); x.marca('salta'); while (x.ahora() * 60 < 30 + 112 + 56) await x.cuadro();
  } },
  // no es una toma: saca del juego las casillas del muro (6 × 8, ordenadas por color) y la banda del rótulo, que luego anima elenco.py
  piezas: { async f(x) {
    const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'piezas'); fs.mkdirSync(D, { recursive: true }); await x.p.addScriptTag({ path: path.join(__dirname, '../../hilo-poderes/fuente/escena.js') });
    const R = await x.p.evaluate(() => {
      const w = 36, h = 48, IDS = Object.keys(SABIOS), hsl = c => { const [r, a, b] = rgb(c).map(v => v / 255), M = max(r, a, b), m = min(r, a, b), d = M - m; return d ? (M === r ? ((a - b) / d + 6) % 6 : M === a ? (b - r) / d + 2 : (r - a) / d + 4) / 6 : 0; };
      const orden = [...IDS].sort((p, q) => (hsl(PODERES[p].c) + .06) % 1 - (hsl(PODERES[q].c) + .06) % 1), sitios = rango(48, i => [i % 6, floor(i / 6)]).sort((p, q) => (p[1] / 7 * 1.25 + p[0] / 5) - (q[1] / 7 * 1.25 + q[0] / 5) || p[0] - q[0]);
      const c = document.createElement('canvas'); c.width = 216; c.height = 384; const g = c.getContext('2d'); orden.forEach((id, i) => g.drawImage(Escena.casilla(id, w, h, SABIOS[id].i), sitios[i][0] * w, sitios[i][1] * h));
      const k = '#3347b8', p = Escena.pano(k, 400, 74, 5), q = p.getContext('2d'), r = dado(4), T = Escena.tono; q.fillStyle = T(k, -.72); q.fillRect(0, 0, 400, 2); q.fillRect(0, 72, 400, 2); Pincel.canto(q, r, 0, 1, 400, false, T(k, .75), .92, 26); Pincel.canto(q, r, 0, 72, 400, false, T(k, .55), .92, 26);
      return { muro: c.toDataURL(), banda: p.toDataURL(), L: orden.map((id, i) => ({ id, i: SABIOS[id].i, x: sitios[i][0], y: sitios[i][1], c: PODERES[id].c })) };
    }); for (const k of ['muro', 'banda']) fs.writeFileSync(path.join(D, k + '.png'), Buffer.from(R[k].split(',')[1], 'base64')); fs.writeFileSync(path.join(D, 'muro.json'), JSON.stringify(R.L)); console.log('piezas:', R.L.length, 'personajes');
  } },
  // la portada sin botones ni título: solo Salamanca y la rana
  portada: { ancho: 540, async f(x) { await x.estado({ sab: 'einstein' }); await x.va('', .2); await x.estilo('#portada > *:not(canvas):not(.marco) { visibility: hidden !important; }'); await x.cuadros(+x.arg[1] || 30); await x.empieza(); await x.cuadros(+x.arg[0] || 200); } },
  // un poder a pantalla completa, desde que el personaje cruza la pantalla
  fx: { ancho: 360, async f(x) {
    const id = x.arg[0], P = require('../../hilo-poderes/fuente/tomas.js'), [a, b] = x.arg.length > 1 ? x.arg.slice(1).map(q => q / 60) : P.TROZO[id]; await x.estilo('#examen header { display: none !important; } #exAviso, .fuerza { visibility: hidden !important; } #examen .marco { display: none !important; } #exCurso { padding-top: 158px !important; }'); await P.abre(x, id, P.PREG[id]); if (a < 0) { await x.empieza(); await x.cuadros(Math.round(-a * 60)); }
    await P.lanza(x.p, id); if (a > 0) { await x.cuadros(Math.round(a * 60)); await x.empieza(); } await x.cuadros(Math.round((b - Math.max(0, a)) * 60));
  } },
  naipes: { ancho: 360, async f(x) { await x.estado({ sab: 'einstein' }); await x.escena(); await x.p.evaluate(L => Naipes.atlas(L), CARTAS[+x.arg[0]]); await x.real(200); await x.empieza(); await x.cuadros(+x.arg[1] || 226); } },
  hondo: { ancho: 280, razon: 62 / 56, px: 1736, async f(x) { await x.estado({ sab: 'einstein' }); await x.escena(); await x.p.evaluate(L => Naipes.hondo(...L), HONDO[x.arg[0]]); await x.empieza(); await x.cuadros(+x.arg[1] || 226); } },
};
module.exports.RAZON = 16 / 9;
