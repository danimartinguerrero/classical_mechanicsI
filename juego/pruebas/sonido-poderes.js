// Los 80 poderes en el examen, a su velocidad y con el sonido puesto: que cada uno suene, y que suene todo lo que lanza.
//   node sonido-poderes.js [parte de 0 a 3]           sin parte, los 80 (cuatro minutos y pico). Mide tiempos: mejor sin nada más a la vez
//   GRABA=/tmp/sonido node sonido-poderes.js wu       además, un .wav de los que se nombren
const { corre, reparte, CON_TODOS, EV_TODOS } = require('./comun.js');
const { espia, graba } = require('./espia.js');

corre({ isMobile: true, hasTouch: true }, async (W, ok) => {
  const p0 = await W.nueva(300, 300);
  await p0.goto(W.u);
  const todos = await p0.evaluate(() => Object.keys(SABIOS));
  await p0.context().close();
  const pedidos = process.argv.slice(2);
  const parte = /^\d$/.test(pedidos[0]) ? +pedidos.shift() : null;
  const quienes = todos.filter((k, i) => (pedidos.length ? pedidos.includes(k) : parte === null || i % 4 === parte));
  await reparte(4, quienes, async sab => {
    const p = await W.nueva(390, 844);
    p.setDefaultTimeout(12000);
    try {
      await p.addInitScript(espia);
      await p.addInitScript(([sab, g, cielo, ev]) => {
        ESPIA.graba = g;
        localStorage.setItem('eppur-1', JSON.stringify({ sab, cielo, ev }));
      }, [sab, !!process.env.GRABA, CON_TODOS, EV_TODOS]);
      await p.goto(W.u + '#examen');
      await p.waitForTimeout(700);
      await p.evaluate(() => document.querySelector('main:not([hidden]) .alto').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
      await p.keyboard.press('Shift');
      await p.waitForFunction(() => Sonido.suena);
      await p.evaluate(() => {
        document.getElementById('exClave').value = Examen.cifra({ tema: 'mecanica', n: 8, op: 4, niv: 0, resta: false }, 777);
        document.getElementById('exCodigo').requestSubmit();
      });
      await p.waitForTimeout(1500);
      // Lagrange necesita un acierto que apostar; Leibniz, uno que sumar, y Clausius, un fallo que calentar: primero contestan una
      const antes = { lagrange: true, leibniz: true, clausius: false }[sab];
      if (antes !== undefined) {
        await p.evaluate(bien => [...document.querySelectorAll('#exPregunta .opcion')].find(x => (x.dataset.k === '0') === bien).click(), antes);
        await p.waitForSelector('#exPie:not([hidden]) .losa');
        await p.waitForTimeout(500);
        await p.evaluate(() => document.querySelector('#exPie .losa').click());
        await p.waitForTimeout(700);
      }
      const desde = await p.evaluate(() => ESPIA.L.length);
      await p.evaluate(() => Pregunta.viva.boton.click());
      await p.waitForTimeout(700);
      for (let i = 0; i < 3; i++) {
        // si el poder pregunta algo, se contesta
        await p.evaluate(() => {
          const b = document.querySelector('#exPregunta .lema :is(.elige-uno, .descarga) button:not(:disabled)');
          if (b && Pregunta.viva?.caja.classList.contains('decide')) b.click();
          else if (Pregunta.viva?.sonda) Pregunta.viva.B.find(x => !x.disabled).click();
        });
        await p.waitForTimeout(1500);
      }
      // detrás de cada llamada a Sonido.toca tiene que ir su efecto
      const R = await p.evaluate(desde => ESPIA.L.slice(desde).flatMap((x, i, L) => (x[0] === 'toca' ? [[x[1], L[i + 1]?.[0] === 'efecto']] : [])), desde);
      const mudos = R.filter(([n, si]) => !si && !['tecla', 'madera'].includes(n)).map(x => x[0]); // esos dos se saltan a propósito si van muy seguidos
      const nada = R.some(x => x[0] === 'poder') ? [] : ['el poder no se ha llegado a usar'];
      ok(!nada.length && !mudos.length && !p.er.length, `${sab}: ${R.map(x => x[0]).join(' ')}`, [...nada, ...mudos.map(n => n + ' no suena'), ...p.er]);
      await graba(p, 'poder-' + sab);
    } catch (e) {
      ok(false, sab + ': se ha cortado', e.message);
    }
    await p.context().close();
  });
});
