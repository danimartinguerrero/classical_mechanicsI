// Qué se ve en cada toma de los clips del duelo. Se graban con ../../hilo-poderes/fuente/graba.js (TOMAS=esta carpeta).
const G1 = require('./guion.js'), path = require('path'), fs = require('fs');
const SIN = 1014 / 1080, CIELO = s => ({ v: 1, s, t: { toma: 9999 }, l: Object.fromEntries('du1 dug du5 dum dup dud'.split(' ').map(k => [k, 1])), c: {}, m: {} });
// las que van con la banda debajo se graban ya sin ese trozo
const pinta = (alfa, dura, llama) => ({ alfa, async f(x) { await x.p.addScriptTag({ path: path.join(__dirname, '../../hilo-poderes/fuente/escena.js') }); await x.escena(); await x.p.evaluate(llama[0], llama[1]); await x.real(150); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); await x.empieza(); await x.cuadros(Math.round(dura * 60)); } });
const hasta = (x, s) => x.cuadros(Math.max(0, Math.round((s - x.ahora()) * 60))), LIMPIO = '#duelo > :not(canvas) { visibility: hidden !important; } #duCombate * { visibility: hidden !important; }';
// se entra en el duelo con los datos cargados; el reloj del juego se mira en cada fotograma, para que los segundos caigan en su sitio
const entra = async (x, e) => { await x.estado({ cielo: CIELO(['hipatia', 'leibniz', 'galois', 'fourier']), ...e }); await x.va('duelo', .8); await x.p.waitForFunction(() => typeof SALTO !== 'undefined'); await x.real(200); await x.cuadros(4); };
const letras = async (x, t, s) => { await hasta(x, s - .25 - t.length * .1); await x.escribe('#duTexto', t, 1); await hasta(x, s); await x.p.evaluate(() => { document.getElementById('duForma').requestSubmit(); }); };
// los títulos, encima del puente de verdad
const titulos = async (x, f, a) => { await x.p.addScriptTag({ path: path.join(__dirname, '../../hilo-poderes/fuente/escena.js') }); await x.escena(); await x.p.evaluate(f, a); await x.cuadros(4); await x.p.evaluate(() => Escena.desde()); };
// cada golpe, a su segundo: se cuenta lo que tarda en cargarse, lo que vuela y lo que se para el tiempo con los de antes. H = [[quién, segundo], …], en el orden en que dan
const COMPAS = ([H, g, a, f]) => {
  const { ESTRELLA } = Puente._, PARA = [0, .03, .05, .07, .17], cu = s => Math.ceil(s * 60 - 1e-6) / 60, P = Puente.P, L = [...P.L].filter(o => !(o.choca && o.de === 'B')); let q = 0;
  H.forEach(([de, s]) => { const o = L.splice(L.findIndex(o => o.choca || o.de === de), 1)[0], e = ESTRELLA[o.k], t = s - q - e.pre - e.d * (o.choca ? .62 : 1); o.t0 = t; if (o.choca) P.L.find(p => p !== o && p.par === o.par).t0 = t; q += cu(o.choca ? .05 : PARA[o.k]); });
  P.Q.forEach((o, i) => { o[0] = [g, a, f - q][i]; });
};

module.exports = {
  // ---- clip 1
  abre: { async f(x) {
    const { p } = x; await entra(x, { sab: G1.CROAC.s }); await x.estilo(LIMPIO); await titulos(x, ([a, b, c]) => { Alba.titulo(a, b, c); }, [G1.HIT1, G1.TITULO1, 99]); await p.evaluate(([a, b]) => { Puente.marco(innerHeight * .70, true); Puente.quienes(a, b); }, [G1.CROAC.s, G1.BUFO.s]); await x.cuadros(30); await p.evaluate(() => Escena.desde()); await x.empieza();
    await p.evaluate(([h, f]) => { const s = n => () => Sonido.toca(n); Puente.combate([[{ A: 4 }]], { asalto() {}, lanza: s('carga'), da: s('golpe4'), choca() {} }); Puente.P.Q.forEach(q => { q[0] = 99; }); const e = Puente._.ESTRELLA[4]; Puente.P.L[0].t0 = h - e.pre - e.d; }, [G1.HIT1]); await x.cuadros(Math.round((G1.JUEGA1 + .2) * 60));
  } },
  juega: { razon: SIN, async f(x) {
    const { p } = x; await entra(x, { sab: G1.CROAC.s, nombre: G1.CROAC.n, duelo: { aj: { como: 'amigo', n: 1, L: [G1.TEMA] } } }); await p.evaluate(() => { document.getElementById('duEmpieza').click(); }); await x.real(150); await x.cuadros(60); await x.empieza();
    const t0 = G1.JUEGA1; await hasta(x, G1.YA1 - t0 - .3); await x.toca('#duYa'); x.marca('ya'); for (const [t, s] of G1.ESCRIBE1.slice(0, 5)) await letras(x, t, s - t0); await hasta(x, G1.PRISA1 - t0 + .2);
  } },
  prisa: { razon: SIN, async f(x) {
    const { p } = x; await entra(x, { sab: G1.CROAC.s, nombre: G1.CROAC.n, duelo: { aj: { como: 'amigo', n: 1, L: [G1.TEMA] } } }); await p.evaluate(() => { document.getElementById('duEmpieza').click(); }); await x.real(150); await x.cuadros(20); await p.evaluate(() => { document.getElementById('duYa').click(); }); await x.cuadros(4);
    for (const [t] of G1.ESCRIBE1.slice(0, 5)) { await p.evaluate(t => { document.getElementById('duTexto').value = t; document.getElementById('duForma').requestSubmit(); }, t); await x.cuadros(18); } await x.cuadros(30);
    await p.evaluate(() => { Duelo._.X.t0 = Date.now() - 57000 + 9; const f = () => { if (Duelo._.fase !== 'juego') return; Duelo._.late(); requestAnimationFrame(f); }; requestAnimationFrame(f); }); await x.empieza(); const t0 = G1.PRISA1; await letras(x, G1.ESCRIBE1[5][0], G1.ESCRIBE1[5][1] - t0);
    await hasta(x, G1.SUENA1 - t0 + .05); await x.pausa(() => x.real(400)); await hasta(x, G1.SUENA1 - t0 + 1); const y = await p.evaluate(() => { const r = document.querySelector('#duBotones').getBoundingClientRect(); return Math.max(0, Math.round(r.bottom + 12 - innerHeight)); }); await x.durante(.45, u => p.evaluate(y => { scrollTo(0, y); }, y * u * u * (3 - 2 * u))); await hasta(x, G1.MANDA1 - t0 - .3); await x.toca('#duBotones .losa'); x.marca('manda'); await hasta(x, G1.VUELA1 - t0 + .2);
  } },
  vuela: pinta(false, G1.LLEGA1 - G1.VUELA1 + .2, [([a, b, c]) => { Alba.vuela(a, b, c); }, ['data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'ciguena.png')).toString('base64'), .5, G1.LLEGA1 - G1.VUELA1]]),
  llega: { ancho: 600, razon: SIN, async f(x) {
    const { p } = x; await entra(x, { sab: G1.BUFO.s, nombre: G1.BUFO.n }); await p.evaluate(async ([l, a, r]) => { const u = await Duelo._.mete({ i: 'croac1', L: [l], A: { ...a, r: [r] }, B: null }); await Duelo.llega('#duelo=' + u); }, [G1.TEMA, G1.CROAC, G1.DICHAS]); await x.real(200); await x.cuadros(40); const y = await p.evaluate(() => { const r = document.getElementById('duReto').getBoundingClientRect(); return Math.max(0, Math.round(r.bottom + scrollY - innerHeight + 14)); }); await p.evaluate(y => { scrollTo(0, y); }, y); await x.cuadros(4);
    await x.empieza(); await hasta(x, G1.ACEPTA1 - G1.LLEGA1 - .3); await x.toca('#duAcepta'); x.marca('acepta'); await hasta(x, G1.CITA1 - G1.LLEGA1 + .2);
  } },
  cita: { async f(x) {
    const { p } = x, tg = G1.GUARDIA1 - G1.CITA1; await entra(x, { sab: G1.CROAC.s }); await x.estilo(LIMPIO); await titulos(x, t => { Alba.cita(t); }, tg); await p.evaluate(() => { Puente.marco(innerHeight * .70, true); Puente.quienes(null, null); }); await x.cuadros(20); await p.evaluate(() => Escena.desde()); await x.empieza(); await p.evaluate(([a, b]) => { Puente.quienes(a, b, false); }, [G1.CROAC.s, G1.BUFO.s]);
    await hasta(x, tg); await p.evaluate(() => { Sonido.toca('campana'); const { F } = Puente._; for (const l of 'AB') { F[l].modo = 'numero'; F[l].t0 = Puente._.t ?? 0; F[l].hasta = 1e9; } }); await hasta(x, G1.FIN1 - G1.CITA1 + .1);
  } },
  banda1: pinta(true, G1.VUELA1 + .4, [([a, b]) => { Alba.banda(a, b); }, [G1.BANDA1, G1.VUELA1]]),
  banda1b: pinta(true, G1.CITA1 - G1.LLEGA1 + .4, [([a, b]) => { Alba.banda(a, b); }, [G1.BANDA1B.map(b => ({ ...b, s: b.s - G1.LLEGA1 })), G1.CITA1 - G1.LLEGA1]]),

  // ---- clip 2: el combate entero, tal cual sale en el juego
  combate: { async f(x) {
    const { p } = x; await entra(x, { sab: G1.CROAC.s, nombre: G1.CROAC.n }); await x.estilo('#duSalta { visibility: hidden; }'); const d = { i: 'croac1', L: [G1.TEMA], A: { ...G1.CROAC, r: [G1.DICHAS] }, B: { ...G1.BUFO, r: [G1.LAS_DE_BUFO] } }; await p.evaluate(([a, b]) => { document.getElementById('duEntrada').hidden = true; Puente.marco(innerHeight * .62, true); Puente.quienes(a, b); }, [G1.CROAC.s, G1.BUFO.s]); await x.cuadros(30);
    await x.empieza(); await p.evaluate(d => { Duelo._.combate(d, 'A', { como: 'amigo', visto: true }); }, d); await p.evaluate(COMPAS, [G1.GOLPES2, G1.GRITO2, G1.ASALTO2, G1.CAE2 - 4.18]); await hasta(x, G1.PEND2 + .2);
  } },
  // el poder de uno y el otro al agua, dejando sitio para la banda. El puente se mide como en un móvil, que se ve más de cerca
  cae: { razon: SIN, async f(x) {
    const { p } = x, id = x.arg[0], q = G1.PENDIENTES.find(z => z[0] === id)[1]; await entra(x, { sab: 'tesla' }); await x.estilo(LIMPIO); await p.evaluate(([a, b]) => { const h = innerHeight; window.innerHeight = 675; dispatchEvent(new Event('resize')); Puente.marco(246, true); window.innerHeight = h; Puente.quienes(a, b); }, [id, q]); await x.cuadros(30); await x.empieza(); await p.evaluate(() => { Puente.remate('A', () => {}); });
    let n = 0; for (let i = 0; i < 420; i++) { await x.cuadro(); if (await p.evaluate(() => !!Puente._.F.B?.dentro)) { if (!n) x.marca('agua'); if (++n > 58) break; } }
  } },
  banda2: pinta(true, G1.FINAL2 - G1.PEND2 + .4, [([a, b]) => { Alba.banda(a, b); }, [G1.BANDA2.map(b => ({ ...b, s: b.s - G1.PEND2 })), G1.FINAL2 - G1.PEND2]]),
  rio: { ancho: 600, async f(x) {
    const { p } = x; await entra(x, { sab: G1.CROAC.s }); await x.estilo(LIMPIO + ' .efecto { visibility: hidden !important; }'); await p.evaluate(([a, b]) => { Puente.marco(innerHeight * .60, true); Puente.quienes(a, b); }, [G1.CROAC.s, G1.BUFO.s]); await x.cuadros(4); await p.evaluate(() => { window.ya_ = 0; Puente.remate('A', () => { window.ya_ = 1; }); }); for (let i = 0; i < 600 && !await p.evaluate(() => window.ya_); i++) await x.cuadro(); await x.cuadros(100); await p.evaluate(() => { Puente._.F.B.x = 32; });
    await titulos(x, ([m, a, b]) => { Alba.rio(m, a, b); }, [[['newton', -82, 0], ['einstein', -46, 2], ['schrodinger', -10, 4], ['fourier', 72, 1]], .1, G1.CROA2]); await x.empieza(); await hasta(x, G1.FIN2 - G1.FINAL2 + .1);
  } },
};
