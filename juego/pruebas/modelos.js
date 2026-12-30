// El modelo de cada carta, con los mandos como vienen, todos al mínimo y todos al máximo: que no se rompa, que no se quede en blanco y que no vaya lento.
//   node modelos.js [baraja …]
const { corre, reparte } = require('./comun.js');

const CUADROS = 90;
const MIDE = ([id, desde, hasta, cuadros]) => {
  const mal = [];
  const lentos = [];
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:320px;z-index:9';
  document.body.append(cv);
  for (const c of MAZOS[id].slice(desde, hasta)) {
    const S = SIM[c.s];
    if (!S) {
      mal.push(`${c.t}: no existe el modelo «${c.s}»`);
      continue;
    }
    // cada mando es [clave, etiqueta, mínimo, máximo, valor, …]
    for (const [caso, valor] of [['tal cual', k => c.v[k[0]] ?? k[4]], ['al mínimo', k => k[2]], ['al máximo', k => k[3]]]) {
      if (caso !== 'tal cual' && !S.c.length) continue;
      try {
        const L = new Lienzo(cv, de(id));
        const dibuja = S.f(L, Object.fromEntries(S.c.map(k => [k[0], valor(k)])), c.p);
        L.fondo();
        const t0 = performance.now();
        for (let i = 1; i <= cuadros; i++) {
          if (!dibuja.acumula) L.fondo();
          dibuja(1 / 60, i / 60);
          L.m.clic = false;
        }
        const ms = (performance.now() - t0) / cuadros;
        if (ms > 9) lentos.push(`${c.t} ${caso}: ${ms.toFixed(1)} ms`);
        const d = L.g.getImageData(0, 0, cv.width, cv.height).data;
        let pintado = 0;
        for (let i = 0; i < d.length; i += 52) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 40) pintado++;
        if (pintado < 12) mal.push(`${c.t} ${caso}: el lienzo sale vacío`);
      } catch (e) {
        mal.push(`${c.t} ${caso}: ${e.message}`);
      }
    }
  }
  return [mal, lentos];
};

corre({}, async (W, ok) => {
  const p = await W.nueva(300, 300);
  await p.goto(W.u);
  const barajas = await p.evaluate(() => Object.entries(MAZOS).map(([k, m]) => [k, m.length]));
  await p.context().close();
  const pedidas = process.argv.slice(2);
  const tareas = barajas.filter(([b]) => !pedidas.length || pedidas.includes(b)).flatMap(([b, n]) => Array.from({ length: Math.ceil(n / 14) }, (_, i) => [b, i * 14, Math.min(n, i * 14 + 14), CUADROS]));
  const R = {};
  await reparte(4, tareas, async t => {
    const p = await W.nueva(700, 600);
    await p.goto(W.u);
    const [mal, lentos] = await p.evaluate(MIDE, t);
    const r = (R[t[0]] ??= { n: 0, mal: [], lentos: [] });
    r.n += t[2] - t[1];
    r.mal.push(...mal, ...p.er.filter(e => !/willReadFrequently/.test(e))); // ese aviso lo provoca esta prueba, al leer el lienzo
    r.lentos.push(...lentos);
    await p.context().close();
  });
  for (const [b, r] of Object.entries(R)) {
    ok(!r.mal.length, `${b}, ${r.n} modelos`, r.mal.slice(0, 12).join('\n          '));
    if (r.lentos.length) console.log('      para mirar, van justos:', r.lentos.join(' · '));
  }
});
