// Partidas con el sonido puesto: qué suena y en qué orden en una carta, un examen, la ruleta, el salto, la ruptura dieléctrica, la portada, la máquina de cápsulas y el duelo.
//   node sonido-partidas.js [caso …]              mide tiempos: mejor sin nada más a la vez
//   GRABA=/tmp/sonido node sonido-partidas.js     además, un .wav de cada caso
const { corre, aLaVez, CON_TODOS } = require('./comun.js');
const { espia, graba } = require('./espia.js');

corre({ isMobile: true, hasTouch: true }, async (W, ok) => {
  const prepara = async p => {
    p.setDefaultTimeout(12000);
    await p.addInitScript(espia);
    await p.addInitScript(g => { ESPIA.graba = g; }, !!process.env.GRABA);
    return p;
  };
  const abre = async h => {
    const p = await prepara(await W.nueva(390, 844));
    await p.goto(W.u + h);
    await p.waitForTimeout(1900);
    // un toque en la cabecera enciende el sonido sin pulsar nada
    await p.evaluate(() => document.querySelector('main:not([hidden]) .alto').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
    await p.keyboard.press('Shift');
    await p.waitForFunction(() => Sonido.suena);
    await p.waitForTimeout(1500);
    return p;
  };
  const suena = p => p.evaluate(() => ESPIA.L.filter(x => x[0] === 'toca').map(x => [x[1], x[3]]));
  const nombres = async p => (await suena(p)).map(x => x[0]);
  const cuantos = (L, n) => L.filter(x => x === n).length;
  const casos = {
    async carta() {
      const p = await abre('#mecanica');
      await p.locator('.naipe').nth(16).click();
      await p.waitForTimeout(1700);
      await p.locator('#grande').click();
      await p.waitForTimeout(2600);
      await p.locator('[data-r="2"]').click();
      await p.waitForTimeout(2600);
      await p.locator('.naipe').nth(17).click();
      await p.waitForTimeout(1500);
      await p.locator('#deja').click();
      await p.waitForTimeout(1200);
      const L = await nombres(p);
      ok(L.filter(x => x !== 'fugaz').join() === 'carta,abre,bien,carta,carta' && L.indexOf('fugaz') > 2, 'carta: cogerla, girarla, acertar (y la perseida del primer logro), coger otra y devolverla', L);
      return p;
    },
    async examen() {
      const p = await abre('#examen');
      await p.evaluate(() => document.getElementById('exEmpieza').click());
      await p.waitForSelector('#exPregunta .opcion');
      const N = await p.evaluate(() => +document.getElementById('exLleva').textContent.match(/de (\d+)/)[1]);
      for (let i = 0; i < N; i++) {
        await p.waitForSelector('#exPregunta .opcion:not([disabled])');
        await p.evaluate(bien => [...document.querySelectorAll('#exPregunta .opcion')].find(b => (b.dataset.k === '0') === bien).click(), i !== 1);
        await p.waitForSelector('#exPie:not([hidden]) button');
        await p.waitForTimeout(250);
        await p.evaluate(() => document.querySelector('#exPie button').click());
        await p.waitForTimeout(200);
      }
      await p.waitForTimeout(2500);
      const L = await nombres(p);
      ok(cuantos(L, 'bien') === N - 1 && cuantos(L, 'mal') === 1 && L.filter(x => x !== 'fugaz').at(-1) === 'vitor' && L.at(-1) === 'fugaz', `examen: ${N - 1} bien, una mal, sobresaliente y las perseidas`, L);
      return p;
    },
    async ruleta() {
      const p = await abre('#ruleta');
      await p.evaluate(() => {
        G.ruAjustes = { modo: 'contra', J: [{ sab: 'curie', nom: '' }, { sab: 'tesla', nom: '' }], meta: 4, niv: 0 };
        G.ruleta = null;
        document.getElementById('ruEmpieza').click();
      });
      await p.waitForTimeout(700);
      await p.click('#ruGira');
      await p.evaluate(() => {
        let antes = Ruleta._.W.a;
        window.CAMINO = 0;
        const mide = () => {
          const w = Ruleta._.W;
          const d = Math.abs(w.a - antes);
          if (d < 3) CAMINO += d;
          antes = w.a;
          if (w.gira) requestAnimationFrame(mide);
        };
        mide();
      });
      await p.waitForFunction(() => !Ruleta._.W.gira);
      const clavos = await p.evaluate(() => CAMINO / (Math.PI / 12));
      await p.waitForFunction(() => document.getElementById('ruPanel').open);
      const L = await nombres(p);
      ok(Math.abs(cuantos(L, 'taco') - clavos) <= 2.5, 'ruleta: un golpe por cada clavo que pasa', [cuantos(L, 'taco'), clavos]);
      ok(L[0] === 'lanza' && L.at(-1) === 'para', 'ruleta: empieza al lanzarla y acaba al frenar', L.slice(-3));
      if (await p.$('#ruDentro.elige [data-k]')) await p.click('#ruDentro.elige [data-k]');
      await p.waitForSelector('.opcion[data-k="0"]');
      await p.waitForTimeout(700);
      await p.click('.opcion[data-k="0"]');
      await p.waitForSelector('#ruPie:not([hidden]) button');
      await p.waitForTimeout(900);
      await p.click('#ruPie button');
      await p.waitForTimeout(900);
      await p.evaluate(() => {
        const S = Ruleta._.S;
        S.J[S.i].med = S.rueda.slice(0, 3);
        Ruleta._.cae(S.rueda[3]);
      });
      await p.waitForSelector('.opcion[data-k="0"]');
      await p.waitForTimeout(700);
      await p.click('.opcion[data-k="0"]');
      await p.waitForSelector('#ruPie:not([hidden]) button');
      await p.waitForTimeout(900);
      await p.click('#ruPie button');
      await p.waitForTimeout(7000);
      const M = await nombres(p);
      ok(M.includes('victoria') && cuantos(M, 'silba') >= 6 && cuantos(M, 'estalla') >= 5, 'ruleta: la victoria, con sus cohetes', M.slice(-20));
      return p;
    },
    async salto() {
      const p = await abre('#salto');
      await p.evaluate(() => document.getElementById('saLibre').click());
      const rarezas = [];
      let letras = 0;
      for (const k of [0, 2, 4]) {
        await p.waitForSelector('#saTarjeta:not([hidden])');
        await p.waitForTimeout(500);
        const [nombre, rareza] = await p.evaluate(k => {
          document.getElementById('saTexto').focus();
          const x = Salto.X.c.r.find(x => x.k === k) || Salto.X.c.r[0];
          return [x.n, x.k];
        }, k);
        rarezas.push(rareza);
        const escrito = nombre.slice(0, 14);
        letras += escrito.length;
        await p.type('#saTexto', escrito, { delay: 95 });
        await p.fill('#saTexto', nombre);
        await p.waitForTimeout(120);
        await p.press('#saTexto', 'Enter');
        await p.waitForSelector('#saPie:not([hidden])');
        await p.waitForTimeout(1200);
        await p.evaluate(() => document.querySelector('#saPie .losa').click());
      }
      await p.waitForSelector('#saTarjeta:not([hidden])');
      await p.evaluate(() => { Salto.X.q = 5.6; });
      await p.waitForSelector('#saPie:not([hidden])');
      await p.waitForTimeout(900);
      const L = await nombres(p);
      const S = L.filter(x => /^(salta|cae\d|nada|tic)$/.test(x));
      const debe = [...rarezas.flatMap(k => ['salta', 'cae' + k]), 'tic', 'tic', 'tic', 'tic', 'tic', 'nada'];
      ok(S.join() === debe.join(), 'salto: la carrera, llegar a cada astro, los cinco últimos segundos y nada', [S, debe]);
      ok(cuantos(L, 'tecla') >= letras && cuantos(L, 'tecla') <= letras + 3, 'salto: cada letra suena', [cuantos(L, 'tecla'), letras]);
      await p.evaluate(() => {
        while (Salto.X.r.length < 7) Salto.X.r.push({ ...Salto.X.r[1] });
        document.querySelector('#saPie .losa').click();
      });
      await p.waitForTimeout(300);
      await p.evaluate(() => [...document.querySelectorAll('#saPie .losa')].find(b => b.offsetParent)?.click());
      await p.waitForTimeout(2500);
      const M = await nombres(p);
      ok(M.filter(x => x !== 'fugaz').at(-1) === 'cumbre' && M.at(-1) === 'fugaz', 'salto: la cumbre al acabar, y las perseidas', M.slice(-4));
      return p;
    },
    async rayo() {
      const p = await abre('#electromagnetismo');
      await p.locator('.naipe').nth(await p.evaluate(() => MAZOS.electromagnetismo.findIndex(c => c.s === 'ruptura'))).click();
      await p.waitForTimeout(900);
      await p.locator('#grande').click();
      await p.waitForFunction(() => ESPIA.L.filter(x => x[0] === 'toca' && x[1] === 'rayo').length >= 2, null, { timeout: 40000 });
      const L = (await suena(p)).filter(x => x[0] === 'rayo');
      ok(L[0][1].vol === 1 && L[1][1].vol < 1, 'ruptura dieléctrica: truena con cada rayo, y el primero más fuerte', L);
      return p;
    },
    async portada() {
      const p = await prepara(await W.nueva(390, 844));
      await p.addInitScript(cielo => localStorage.setItem('eppur-1', JSON.stringify({ cielo })), CON_TODOS);
      await p.goto(W.u);
      await p.waitForTimeout(1900);
      await p.locator('#gramola').click();
      await p.waitForFunction(() => Sonido.suena);
      await p.waitForTimeout(3500);
      const r = await p.locator('#gramola').boundingBox();
      await p.touchscreen.tap(65, r.y + 5);
      await p.waitForTimeout(1500);
      await p.evaluate(() => { location.hash = 'elenco'; });
      await p.waitForTimeout(2600);
      const quienes = ['tesla', 'schrodinger', 'einstein', 'chatelet'];
      for (const s of quienes) {
        await p.evaluate(s => document.querySelector(`#gradas .pose [data-sab="${s}"]`).closest('.pose').click(), s);
        await p.waitForTimeout(1300);
      }
      const L = await nombres(p);
      ok(L.includes('croa') && quienes.every(s => L.includes(s)), 'portada: la rana croa y cada personaje se presenta con lo suyo', L);
      return p;
    },
    async maquina() {
      const p = await abre('#cielo');
      await p.click('#ciPide');
      await p.waitForFunction(() => /Abrir/.test(document.getElementById('ciPide').textContent));
      await p.waitForTimeout(300);
      await p.click('#ciPide');
      await p.waitForTimeout(5600);
      // cada llamada, con su efecto detrás: que no se quede ninguno sin cargar
      const L = await p.evaluate(() => ESPIA.L.flatMap((x, i, L) => (x[0] === 'toca' ? [[x[1], L[i + 1]?.[0] === 'efecto']] : [])));
      const [id, b] = await p.evaluate(() => [G.cielo.s[0], BANDA[G.cielo.s[0]]]); // un tic por cada banda que sube la onda
      ok(L.filter(x => x[0] !== 'fugaz').map(x => x[0]).join() === `pide,manivela,rueda,${'tic,'.repeat(b)}desvela,${b >= 4 ? 'brote,' : ''}${id}` && L.every(x => x[1]), `máquina: las perseidas, la manivela, la cápsula y ${id}`, L);
      return p;
    },
    async duelo() {
      const p = await abre('#duelo');
      await p.evaluate(() => { G.duelo.aj = { como: 'solo', n: 1, L: ['particulas'], otro: { sab: 'newton', nom: '' } }; $('duEmpieza').click(); });
      await p.waitForFunction(() => Duelo._.fase === 'juego');
      await p.click('#duYa');
      await p.evaluate(() => { for (const k of [0, 1, 2, 3, 4]) { $('duTexto').value = Duelo._.X.c.r.find(x => x.k === k).n; $('duForma').requestSubmit(); } });
      await p.waitForTimeout(500);
      await p.evaluate(() => { Duelo._.X.t0 -= 55400; });
      await p.waitForFunction(() => Duelo._.fase === 'combate', null, { timeout: 15000 });
      await p.waitForFunction(() => Duelo._.fase === 'fin', null, { timeout: 60000 });
      await p.waitForTimeout(400);
      const L = await p.evaluate(() => ESPIA.L.flatMap((x, i, L) => (x[0] === 'toca' ? [[x[1], L[i + 1]?.[0] === 'efecto']] : [])));
      const N = L.map(x => x[0]);
const jugando = N.slice(0, N.indexOf('poder')).filter(x => /^(campana|suma\d|tic)$/.test(x)).join(); // el poder de Einstein también lleva relojes
      ok(/^campana,suma0,suma1,suma2,suma3,suma4,(tic,){4,5}campana,campana$/.test(jugando), 'duelo: la campana, cada acierto con su rareza, los últimos segundos y la campana', jugando);
      const golpes = [0, 1, 2, 3, 4].map(k => cuantos(N, 'golpe' + k) + cuantos(N, 'choca'));
      ok(golpes.every(n => n) && ['carga', 'funde', 'poder', 'vuela', 'chapuzon'].every(x => N.includes(x)) && N.indexOf('poder') < N.indexOf('vuela') && N.indexOf('vuela') < N.indexOf('chapuzon') && /victoria|suspende|medias/.test(N[N.indexOf('chapuzon') + 1]), 'duelo: suena cada golpe, el poder, el vuelo, el chapuzón y el final', N.slice(N.lastIndexOf('campana')));
      ok(L.every(x => x[1] || x[0] === 'fugaz'), 'duelo: ninguno se queda sin cargar', L.filter(x => !x[1]));
      return p;
    },
  };
  const pedidos = process.argv.slice(2);
  await aLaVez(
    ok,
    Object.fromEntries(
      Object.entries(casos)
        .filter(([k]) => !pedidos.length || pedidos.includes(k))
        .map(([k, f]) => [k, async () => {
          const p = await f();
          await graba(p, k);
          if (p.er.length) ok(false, k + ': errores en la página', p.er);
          await p.context().close();
        }]),
    ),
  );
});
