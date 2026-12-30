// Hoja con los modelos de una baraja, uno al lado de otro, para verlos todos de un vistazo.
//   node mirar/modelos.js mecanica                  deja modelos-mecanica.png en la carpeta donde se ejecuta
//   node mirar/modelos.js mecanica 390x340 5        tamaño de cada uno y segundos que llevan en marcha
const { abre } = require('../comun.js');

const [id = 'mecanica', tamano = '440x340', segundos = '3'] = process.argv.slice(2);
const [ancho, alto] = tamano.split('x').map(Number);

(async () => {
  const W = await abre();
  const p = await W.nueva(ancho * 6, 900);
  await p.goto(W.u);
  await p.waitForTimeout(600);
  await p.evaluate(([id, ancho, alto, segundos]) => {
    const b = de(id);
    document.body.innerHTML = '';
    document.body.style.cssText = `margin:0;display:grid;grid-template-columns:repeat(6,${ancho}px);background:#000`;
    for (const c of MAZOS[id]) {
      const f = document.createElement('div');
      f.style.cssText = `position:relative;height:${alto}px;outline:1px solid #777`;
      const cv = document.createElement('canvas');
      cv.style.cssText = 'width:100%;height:100%;display:block';
      f.append(cv);
      f.insertAdjacentHTML('beforeend', `<i style="position:absolute;right:3px;bottom:0;font:11px sans-serif;color:#fffb;background:#0008">${c.t} · ${c.s}</i>`);
      document.body.append(f);
      const L = new Lienzo(cv, b);
      const dibuja = SIM[c.s].f(L, Object.fromEntries(SIM[c.s].c.map(k => [k[0], c.v[k[0]] ?? k[4]])), c.p);
      L.fondo();
      for (let i = 1; i <= segundos * 60; i++) {
        if (!dibuja.acumula) L.fondo();
        dibuja(1 / 60, i / 60);
        L.m.clic = false;
      }
    }
  }, [id, ancho, alto, +segundos]);
  if (p.er.length) console.log(p.er.join('\n'));
  await p.screenshot({ path: `modelos-${id}.png`, fullPage: true });
  console.log(`modelos-${id}.png`);
  await W.fin();
})();
