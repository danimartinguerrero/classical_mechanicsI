// Partidas enteras, jugando de verdad: la ruleta (unos contra otros y en equipo) y el examen (códigos, notas, retomar a medias).
//   node partidas.js [ruleta | examen]     sin nada, las dos
const { corre, aLaVez } = require('./comun.js');

corre({}, async (W, ok) => {
  const abre = async (h, ancho = 390, alto = 844) => {
    const tactil = ancho < 800;
    const p = await W.nueva(ancho, alto, { hasTouch: tactil, isMobile: tactil, permissions: ['clipboard-read', 'clipboard-write'] });
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message));
    await p.goto(W.u + h);
    await p.waitForTimeout(1100);
    return p;
  };
  const texto = (p, s) => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim());
  const oculto = (p, s) => p.$eval(s, e => e.hidden);
  const pon = (p, s, v) => p.$eval(s, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); }, v);

  // ---- ruleta
  const estado = p => p.evaluate(() => JSON.parse(JSON.stringify(Ruleta._.S)));
  const contesta = async (p, bien) => {
    await p.waitForSelector('#ruPreg .opcion');
    await p.waitForTimeout(420);
    await p.evaluate(b => [...document.querySelectorAll('#ruPreg .opcion')].find(x => (x.dataset.k === '0') === b).click(), bien);
    await p.waitForTimeout(380);
    await p.click('#ruPie button');
    await p.waitForTimeout(160);
  };
  const juega = async (p, cae, bien, elige) => {
    await p.evaluate(k => Ruleta._.cae(k), cae);
    if (elige) await p.click(`#ruDentro [data-k="${elige}"]`);
    await contesta(p, bien);
  };
  const ruleta = {
    async giro() {
      const p = await abre('#ruleta', 1280, 800);
      await p.click('#ruEmpieza');
      await p.waitForTimeout(500);
      const t = Date.now();
      await p.click('#ruGira');
      await p.waitForFunction(() => document.getElementById('ruPanel').open, null, { timeout: 16000 });
      const s = (Date.now() - t) / 1000;
      ok(s > 2 && s < 12, 'la rueda se para sola', s);
    },
    async unosContraOtros() {
      const p = await abre('#ruleta');
      await p.click('#ruRueda [data-v="segundo"]');
      await p.click('#ruEmpieza');
      await p.waitForTimeout(400);
      const nombres = (await estado(p)).J.map(j => j.sab);
      await juega(p, 'mecanica', true);
      let s = await estado(p);
      ok(s.i === 0 && s.racha === 1 && s.J[0].med.join() === 'mecanica', 'acierta: medallón y vuelve a girar', s);
      await juega(p, 'termodinamica', true);
      await juega(p, 'electronica', true);
      s = await estado(p);
      ok(s.i === 1 && s.racha === 0 && /Tres seguidas/.test(await texto(p, '#ruDice')), 'tres seguidas: pasa el turno', [s, await texto(p, '#ruDice')]);
      await p.evaluate(() => Ruleta._.cae('rana'));
      await p.waitForTimeout(350);
      ok(/La tiene/.test(await texto(p, '#ruDentro [data-k="mecanica"]')), 'la rana avisa de quién la tiene');
      await W.foto(p, 'ruleta-rana');
      await p.click('#ruDentro [data-k="mecanica"]');
      await contesta(p, true);
      s = await estado(p);
      ok(s.J[1].med.join() === 'mecanica' && !s.J[0].med.includes('mecanica'), 'robo del medallón', s);
      await juega(p, 'laboratorio', false);
      s = await estado(p);
      ok(s.i === 0 && s.racha === 0, 'fallo: cambia el turno', s);
      await p.reload();
      await p.waitForTimeout(1200);
      ok(!(await oculto(p, '#ruSigue')), 'al recargar se ofrece seguir la partida');
      await p.click('#ruSigue');
      await p.waitForTimeout(400);
      s = await estado(p);
      ok(s.i === 0 && s.J[0].med.length === 2 && s.J[1].med.length === 1, 'y sigue donde estaba', s);
      await p.evaluate(() => Ruleta._.cae('termodinamica'));
      await p.waitForTimeout(300);
      ok(/Ya tienes/.test(await texto(p, '#ruDentro')), 'si ya la tienes, eliges otra', await texto(p, '#ruDentro'));
      await p.click('#ruDentro [data-k="ecuaciones"]');
      await contesta(p, true);
      await juega(p, 'mecanica', true);
      await p.waitForTimeout(2600);
      ok(/^¡Gana /.test(await texto(p, '#ruDice')) && !(await oculto(p, '#ruOtra')) && (await oculto(p, '#ruGira')), 'final: gana quien llega a cuatro', await texto(p, '#ruDice'));
      await W.foto(p, 'ruleta-final');
      ok(await p.evaluate(() => G.ruleta === null), 'la partida acabada no se puede seguir');
      await p.click('#ruRevancha');
      await p.waitForTimeout(300);
      s = await estado(p);
      ok(s.J[0].sab === nombres[1] && s.J.every(j => !j.med.length) && s.fin === undefined, 'revancha: empieza el otro', s);
    },
    async enEquipo() {
      const p = await abre('#ruleta');
      await p.click('#ruRueda [data-v="segundo"]');
      await p.click('#ruModo [data-v="equipo"]');
      await p.click('#ruMas');
      await p.waitForTimeout(200);
      await p.click('#ruEmpieza');
      await p.waitForTimeout(500);
      await juega(p, 'mecanica', false);
      await juega(p, 'mecanica', false);
      let s = await estado(p);
      ok(s.fallos === 2 && s.i === 2, 'en equipo: dos fallos y turno del tercero', s);
      await juega(p, 'rana', true, 'electronica');
      s = await estado(p);
      ok(s.fallos === 1 && s.med.join() === 'electronica' && s.i === 0, 'la rana apaga una estrella', s);
      for (let i = 0; i < 4; i++) await juega(p, 'laboratorio', false);
      await p.waitForTimeout(900);
      s = await estado(p);
      ok(s.fin === false && /La calavera se queda/.test(await texto(p, '#ruDice')), 'cinco fallos: gana la calavera', await texto(p, '#ruDice'));
      await p.click('#ruRevancha');
      await p.waitForTimeout(300);
      for (const k of ['mecanica', 'ecuaciones', 'laboratorio', 'electronica']) await juega(p, k, true);
      await p.waitForTimeout(2600);
      ok(/Le habéis ganado/.test(await texto(p, '#ruDice')), 'cuatro medallones: gana el equipo', await texto(p, '#ruDice'));
      await W.foto(p, 'ruleta-equipo');
    },
    async cursos() {
      const p = await abre('#ruleta');
      const rueda = () => p.evaluate(() => [...document.querySelectorAll('#ruSiete span')].map(e => BARAJAS.find(b => b.corto === e.textContent)?.id));
      const curso = k => p.evaluate(k => CURSOS[k].L, k);
      const [uno, dos] = [await curso('primero'), await curso('segundo')];
      const igual = (a, b) => [...a].sort().join() === [...b].sort().join();
      const mezclas = [];
      for (let i = 0; i < 12; i++) {
        mezclas.push(await rueda());
        await p.click('#ruSortea');
      }
      const bien = L => new Set(L).size === 7 && [3, 4].includes(L.filter(k => uno.includes(k)).length) && L.every(k => uno.includes(k) || dos.includes(k));
      ok(mezclas.every(bien) && new Set(mezclas.map(String)).size > 6, 'la mezcla: siete distintas, tres o cuatro de cada curso, y al sortear cambian', mezclas.slice(0, 4));
      await p.click('#ruRueda [data-v="primero"]');
      ok(igual(await rueda(), uno) && (await p.isHidden('#ruSortea')), 'en Primero entran las siete de primero', await rueda());
      await p.click('#ruMeta [data-v="7"]');
      await p.click('#ruEmpieza');
      await p.waitForTimeout(400);
      let s = await estado(p);
      ok(igual(s.rueda, uno), 'y con ellas se juega', s.rueda);
      for (const k of uno) await juega(p, k, true);
      await p.waitForTimeout(400);
      s = await estado(p);
      ok(s.J.some(j => j.med.every(k => uno.includes(k)) && j.med.length > 2), 'los medallones son de esa rueda', s.J.map(j => j.med));
      // una partida de antes de que hubiera cursos
      await p.evaluate(() => {
        const S = Ruleta._.S;
        delete S.rueda;
        S.J.forEach(j => { j.med = ['mecanica']; });
        G.ruleta = JSON.parse(JSON.stringify(S));
        delete G.ruAjustes.rueda;
        delete G.ruAjustes.mezcla;
        Ruleta.sale();
        Ruleta.entra();
        document.getElementById('ruSigue').click();
      });
      s = await estado(p);
      ok(igual(s.rueda, dos), 'una partida de antes sigue con su rueda', s.rueda);
    },
  };

  // ---- examen
  const opcion = async (p, k = '0') => {
    await p.waitForSelector('#exPregunta .opcion:not([disabled])');
    await p.evaluate(k => document.querySelector(`#exPregunta .opcion[data-k="${k}"]`).click(), k);
  };
  const sigue = async p => {
    await p.waitForSelector('#exPie:not([hidden]) button');
    await p.evaluate(() => document.querySelector('#exPie button').click());
  };
  const examen = {
    async cuarenta() {
      const p = await abre('#examen');
      await p.click('#exTemas [data-t="azar"]');
      await p.click('#exOp [data-v="5"]');
      await p.click('#exResta');
      await pon(p, '#exN', 40);
      await p.click('#exEmpieza');
      const lee = async () => (await texto(p, '#exPregunta h2')) + '|' + (await p.$$eval('#exPregunta .opcion', e => e.map(x => x.textContent))).join('|');
      const V = [];
      const opciones = new Set();
      for (let i = 0; i < 40; i++) {
        await p.waitForSelector('#exPregunta .opcion');
        opciones.add(await p.$$eval('#exPregunta .opcion', e => e.length));
        V.push(await lee());
        await p.evaluate(j => {
          const B = [...document.querySelectorAll('#exPregunta .opcion')];
          if (j % 5 === 4) document.getElementById('exPasar').click();
          else B.find(b => (b.dataset.k === '0') === j % 5 < 3).click();
        }, i);
        await sigue(p);
      }
      await p.waitForTimeout(700);
      ok([...opciones].join() === '5', 'examen de cinco opciones', [...opciones]);
      ok(new Set(V.map(x => x.split('|')[0])).size === 40, 'cuarenta preguntas distintas');
      ok(/24 aciertos, 8 fallos y 8 pasadas en 40/.test(await texto(p, '#exCuenta')), 'el recuento', await texto(p, '#exCuenta'));
      ok((await texto(p, '#exCifra')) === '5,5', 'la nota: (24 − 8/4)/40 = 5,5', await texto(p, '#exCifra'));
      await W.foto(p, 'examen-nota');
      const codigo = await texto(p, '#exCod');
      await p.click('#exCambia');
      await p.waitForTimeout(300);
      await p.fill('#exClave', 'ZZZ');
      await p.press('#exClave', 'Enter');
      ok(/no existe/.test(await texto(p, '#exFallo')), 'un código falso lo dice', await texto(p, '#exFallo'));
      await p.fill('#exClave', codigo.toLowerCase());
      await p.press('#exClave', 'Enter');
      let iguales = 0;
      for (let i = 0; i < 40; i++) {
        await p.waitForSelector('#exPregunta .opcion');
        if ((await lee()) === V[i]) iguales++;
        await p.evaluate(() => document.getElementById('exPasar').click());
        await sigue(p);
      }
      ok(iguales === 40, 'con el código sale el mismo examen, con las opciones en el mismo orden', iguales);
    },
    async matricula() {
      const p = await abre('#examen');
      const cortas = await p.evaluate(() => ['azar', ...BARAJAS.map(b => b.id)].flatMap(t => [0, 1, 2, 3].map(n => [t, n, Examen.banco(t, n).flat().length])).filter(x => x[2] < 5));
      ok(!cortas.length, 'todas las combinaciones de tema y nivel llegan a cinco preguntas', cortas);
      await p.click('#exTemas [data-t="mecanica"]');
      await pon(p, '#exN', 5);
      await p.click('#exEmpieza');
      for (let i = 0; i < 5; i++) {
        await opcion(p);
        await sigue(p);
      }
      await p.waitForTimeout(1200);
      ok(/Matrícula de honor: 10/.test(await texto(p, '#exLetra')), 'matrícula de honor', await texto(p, '#exLetra'));
      await p.click('#exReta');
      const c = await p.evaluate(() => navigator.clipboard.readText());
      ok(/He sacado un 10 .*Mecánica, 5 preguntas/.test(c), 'el texto para retar a alguien', c);
    },
    async codigos() {
      const p = await abre('#examen');
      const r = await p.evaluate(() => {
        const mal = [];
        const temas = ['azar', ...BARAJAS.map(b => b.id), ...Object.keys(CURSOS)];
        for (const [i, tema] of temas.entries())
          for (const [n, op, niv, resta, semilla] of [[5, 4, 0, false, 1], [40, 5, 0, true, 131071], [12, 5, 2, false, 77777]]) {
            const c = Examen.cifra({ tema, n, op, niv, resta }, semilla);
            const d = Examen.descifra(c);
            if (c.length !== (i > 7 ? 7 : 6)) mal.push([tema, c, 'longitud']);
            if (!d || d.s !== semilla || d.k.tema !== tema || d.k.n !== n || d.k.op !== op || d.k.niv !== niv || d.k.resta !== resta) mal.push([tema, c, JSON.stringify(d)]);
          }
        return { mal, falsos: ['', 'ZZZ', '2ZZZZZZ', 'ABCDEFGH'].filter(c => Examen.descifra(c)) };
      });
      ok(!r.mal.length && !r.falsos.length, 'los códigos van y vuelven: seis letras los de siempre, siete los nuevos', r);
      for (const [t, dice] of [['primero', 'primero'], ['algebra', 'algebra']]) {
        await p.click(`#exTemas [data-t="${t}"]`);
        await pon(p, '#exN', 40);
        await p.click('#exEmpieza');
        await p.waitForSelector('#exPregunta .opcion');
        await opcion(p);
        await sigue(p);
        await p.evaluate(() => { ruta.sal = 1; location.hash = '#baraja'; });
        await p.waitForFunction(() => pag === 'casa');
        const ids = await p.evaluate(() => G.medio.L.map(x => x[0]));
        const L = await p.evaluate(t => CURSOS[t]?.L || [t], t);
        ok(ids.length === 40 && ids.every(k => L.includes(k)) && new Set(ids).size === L.length, `un examen de ${dice} solo lleva lo suyo`, ids);
        await p.evaluate(() => { location.hash = '#examen'; });
        await p.waitForFunction(() => pag === 'examen');
      }
    },
    async aMedias() {
      const p = await abre('#examen', 1280, 800);
      await p.click('#exEmpieza');
      for (const k of ['a', 'b']) {
        await p.waitForSelector('#exPregunta .opcion:not([disabled])');
        await p.keyboard.press(k);
        await p.waitForFunction(() => document.activeElement?.closest('#exPie')); // el foco salta solo a «Siguiente»
        await p.keyboard.press('Enter');
        await p.waitForFunction(() => document.getElementById('exPie').hidden);
      }
      await p.waitForSelector('#exPregunta .opcion:not([disabled])');
      ok(/^3 de/.test(await texto(p, '#exLleva')), 'se contesta con el teclado', await texto(p, '#exLleva'));
      await p.focus('#exRana');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(300);
      ok((await p.$$('#exPregunta .fuera')).length === 2, 'la rana escondida deja dos opciones');
      const antes = await texto(p, '#exPregunta h2');
      await p.click('#exAtras');
      await p.waitForTimeout(400);
      ok(/Seguir el examen que dejaste \(2 de 10\)/.test(await texto(p, '#exSigue')) && !(await oculto(p, '#exSigue')), 'al salir se guarda', await texto(p, '#exSigue'));
      await p.reload();
      await p.waitForTimeout(1200);
      await p.click('#exSigue');
      await p.waitForTimeout(600);
      ok(antes === (await texto(p, '#exPregunta h2')) && /^3 de/.test(await texto(p, '#exLleva')), 'tras recargar, sigue por la misma pregunta', await texto(p, '#exLleva'));
      await p.focus('#exRana');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(200);
      ok(/ya te ha ayudado/.test(await texto(p, '#exAviso')), 'y la rana no ayuda dos veces', await texto(p, '#exAviso'));
      for (let i = 2; i < 10; i++) {
        await opcion(p);
        await sigue(p);
      }
      await p.waitForTimeout(500);
      await p.click('#exCambia');
      await p.waitForTimeout(300);
      ok(await oculto(p, '#exSigue'), 'al terminarlo, desaparece el botón de seguir');
    },
  };
  const cual = process.argv[2];
  await aLaVez(ok, { ...(cual === 'examen' ? {} : ruleta), ...(cual === 'ruleta' ? {} : examen) });
});
