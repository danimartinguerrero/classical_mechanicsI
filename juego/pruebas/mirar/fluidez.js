// Lo que tarda en pintarse cada cuadro de la animación de cada poder, con el procesador frenado para parecerse a un móvil. No cuenta la tarjeta gráfica.
//   node mirar/fluidez.js                      los 64, con el procesador cuatro veces más lento
//   node mirar/fluidez.js einstein,wu 6        solo esos, seis veces más lento. Mejor sin nada más a la vez
const { abre, reparte, CON_TODOS } = require('../comun.js');

const [quienes = '', freno = '4', tamano = '390x844'] = process.argv.slice(2);
const [ancho, alto] = tamano.split('x').map(Number);

(async () => {
  const W = await abre({ deviceScaleFactor: 2 });
  const p0 = await W.nueva(300, 300);
  await p0.goto(W.u);
  const todos = quienes ? quienes.split(',') : await p0.evaluate(() => Object.keys(SABIOS));
  await p0.context().close();
  const R = [];
  await reparte(2, [0, 1], async q => {
    const p = await W.nueva(ancho, alto);
    await p.addInitScript(cielo => localStorage.setItem('eppur-1', JSON.stringify({ sab: 'einstein', sonido: false, cielo })), CON_TODOS);
    await p.goto(W.u + '#examen');
    await p.waitForTimeout(700);
    await p.evaluate(() => document.getElementById('exEmpieza').click());
    await p.waitForTimeout(900);
    const d = await p.context().newCDPSession(p);
    await d.send('Emulation.setCPUThrottlingRate', { rate: +freno });
    for (const sab of todos.filter((_, i) => i % 2 === q)) {
      const r = await p.evaluate(async sab => {
        const P = Pregunta.viva;
        const buena = P.B.find(x => x.dataset.k === '0');
        const malas = P.B.filter(x => x !== buena);
        const varias = ['born', 'boltzmann', 'payne', 'higgs'].includes(sab);
        Efecto.lanza(sab, { corte: true, Q: P.caja.querySelector('.enunciado'), O: P.B, T: malas.slice(0, 2), E: varias ? P.B : [buena, malas[2]], si: true, a: P.B[0], d: 2, peso: 1, p: P.B.map((q, i) => ({ q, v: [0.56, 0.24, 0.13, 0.07][i] })), n: [58, 22, 13, 7], L: [0.1, 0.2, 0.33, 0.47, 0.62, 0.74, 0.9], sube: true, da() {} });
        const e = [...Efecto.vivos][0];
        const paso = e.paso;
        const T = [];
        const t0 = performance.now();
        e.paso = () => {
          const a = performance.now();
          paso();
          T.push(performance.now() - a);
        };
        while (Efecto.vivos.has(e) && performance.now() - t0 < 9000) await new Promise(ya => setTimeout(ya, 30));
        const s = (performance.now() - t0) / 1000;
        Efecto.corta();
        T.sort((a, b) => a - b);
        return { fps: T.length / s, media: T[T.length >> 1], peor: T[Math.floor(T.length * 0.95)] };
      }, sab);
      R.push([sab, r]);
    }
    if (p.er.length) console.log([...new Set(p.er)].join('\n'));
  });
  R.sort((a, b) => b[1].peor - a[1].peor);
  for (const [sab, r] of R) console.log(`${r.peor > 16 ? '!! ' : '   '}${sab.padEnd(13)} ${r.fps.toFixed(0)} cuadros por segundo · lo normal, ${r.media.toFixed(1)} ms · de lo peor, ${r.peor.toFixed(1)} ms`);
  await W.fin();
})();
