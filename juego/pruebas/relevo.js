// Quien ya jugaba, ¿lo conserva todo al cambiar de versión? Empieza un examen, una ruleta y el salto del día en la versión de antes y los termina en la de ahora.
//   node relevo.js [commit]     compara lo que hay en juego/ con ese commit; sin nada, con el último guardado (HEAD)
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { JUEGO, corre, aLaVez } = require('./comun.js');

const commit = process.argv[2] || 'HEAD';
const vieja = fs.mkdtempSync(path.join(os.tmpdir(), 'croa-vieja-'));
const raiz = execFileSync('git', ['-C', JUEGO, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const dentro = path.relative(raiz, fs.realpathSync(JUEGO));
execFileSync('tar', ['-x', '-C', vieja], { input: execFileSync('git', ['-C', raiz, 'archive', commit, dentro], { maxBuffer: 1 << 30 }) });
process.on('exit', () => fs.rmSync(vieja, { recursive: true, force: true }));

corre({ isMobile: true, hasTouch: true, reducedMotion: 'reduce' }, async (W, ok) => {
  const nueva = W.s.dir;
  W.s.dir = path.join(vieja, dentro);
  const c = (await W.nueva(390, 844)).context(); // un solo navegador para las dos versiones: lo guardado pasa de una a otra
  const abre = async h => {
    const p = await require('./comun.js').pagina(c);
    p.setDefaultTimeout(9000);
    await p.goto(W.u + h);
    await p.waitForTimeout(1000);
    return p;
  };
  const cierra = async (p, que) => {
    ok(!p.er.length, `${que}: sin errores en la página`, p.er);
    await p.close();
  };
  const toca = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
  const texto = (p, s) => p.evaluate(s => document.querySelector(s)?.innerText.replace(/\s+/g, ' ').trim() || '', s);
  // la buena siempre es la 0. Las falsas cambian: si una pregunta tiene de sobra, salen unas u otras
  const contesta = (p, caja, bien) => toca(p, `${caja} .opcion${bien ? '[data-k="0"]' : ':not([data-k="0"])'}`);
  const raro = t => /NaN|undefined|null|\[object/.test(t);
  const salta = async (p, k) => {
    await p.waitForSelector('#saTarjeta:not([hidden])');
    await p.fill('#saTexto', await p.evaluate(k => Salto.X.c.r.find(x => x.k === k).n, k));
    await p.press('#saTexto', 'Enter');
    await p.waitForTimeout(250);
    if ((await p.$('#saPista .losa')) && (await p.$eval('#saPie', e => e.hidden))) await toca(p, '#saPista .losa');
    await p.waitForSelector('#saPie:not([hidden]) .losa');
    await toca(p, '#saPie .losa');
    await p.waitForTimeout(150);
  };

  // ---- en la versión de antes
  let p = await abre('#elenco');
  await p.evaluate(() => {
    if (typeof Cielo !== 'undefined') Cielo._.C().s.push('tesla'); // desde que hay bandas, a Tesla hay que conseguirlo
    G.sab = 'tesla';
    G.cartas.mecanica[3] = 2;
    G.cartas.termodinamica[5] = 1;
    graba();
  });
  await cierra(p, 'antes, personaje y puntos');
  p = await abre('#examen');
  await p.$eval('#exN', e => { e.value = 10; e.dispatchEvent(new Event('input')); });
  await toca(p, '#exEmpieza');
  for (let i = 0; i < 3; i++) {
    await p.waitForSelector('#exPregunta .opcion:not([disabled])');
    await contesta(p, '#exPregunta', i !== 1);
    await p.waitForSelector('#exPie:not([hidden]) button');
    await toca(p, '#exPie button');
    await p.waitForTimeout(100);
  }
  const pregunta = await texto(p, '#exPregunta h2');
  await cierra(p, 'antes, examen');
  p = await abre('#ruleta');
  await toca(p, '#ruMas');
  await toca(p, '#ruEmpieza');
  await p.waitForTimeout(200);
  for (const [i, k] of ['termodinamica', 'laboratorio'].entries()) {
    await p.evaluate(k => Ruleta._.cae(k), k);
    await p.waitForSelector('#ruPreg .opcion');
    await contesta(p, '#ruPreg', i === 0);
    await p.waitForSelector('#ruPie:not([hidden]) .losa');
    await toca(p, '#ruPie .losa');
    await p.waitForTimeout(150);
  }
  await cierra(p, 'antes, ruleta');
  p = await abre('#salto');
  await toca(p, '#saEmpieza');
  for (let i = 0; i < 2; i++) await salta(p, 3);
  await cierra(p, 'antes, salto');

  // ---- en la de ahora
  W.s.dir = nueva;
  p = await abre('#');
  ok((await p.evaluate(() => G.sab)) === 'tesla', 'sigue con su personaje');
  ok(await p.evaluate(() => G.cartas.mecanica[3] === 2 && G.cartas.termodinamica[5] === 1), 'los puntos de la baraja siguen');
  await cierra(p, 'portada');
  await aLaVez(ok, {
    async examen() {
      const p = await abre('#examen');
      ok(/Seguir el examen/.test(await texto(p, '#exSigue')), 'el examen se puede seguir', await texto(p, '#exSigue'));
      await toca(p, '#exSigue');
      await p.waitForSelector('#exPregunta .opcion');
      await p.waitForTimeout(300);
      ok(pregunta === (await texto(p, '#exPregunta h2')), 'por la misma pregunta', [pregunta, await texto(p, '#exPregunta h2')]);
      for (let i = 3; i < 10; i++) {
        await p.waitForSelector('#exPregunta .opcion:not([disabled])');
        await contesta(p, '#exPregunta', true);
        await p.waitForSelector('#exPie:not([hidden]) button');
        await toca(p, '#exPie button');
        await p.waitForTimeout(80);
      }
      await p.waitForSelector('#exNota:not([hidden])');
      const nota = await texto(p, '#exNota');
      ok(!raro(nota) && /9 aciertos/.test(nota), 'y acaba con su nota', nota);
      await cierra(p, 'examen');
    },
    async ruleta() {
      const p = await abre('#ruleta');
      ok(await p.$eval('#ruSigue', e => !e.hidden), 'la ruleta se puede seguir', await texto(p, '#ruSigue'));
      await toca(p, '#ruSigue');
      await p.waitForTimeout(500);
      for (let i = 0; i < 6; i++) {
        await p.evaluate(() => {
          const S = Ruleta._.S;
          Ruleta._.cae(BARAJAS.map(b => b.id).find(k => !S.J[S.i].med.includes(k)));
        });
        await p.waitForSelector('#ruPreg .opcion');
        await contesta(p, '#ruPreg', true);
        await p.waitForSelector('#ruPie:not([hidden]) .losa');
        await toca(p, '#ruPie .losa');
        await p.waitForTimeout(120);
        if (await p.evaluate(() => !Ruleta._.S || Ruleta._.S.fin !== undefined)) break;
      }
      const mesa = (await texto(p, '#ruMesa')) + ' ' + (await texto(p, '#ruDice'));
      ok(!raro(mesa), 'y se sigue jugando', mesa);
      await cierra(p, 'ruleta');
    },
    async salto() {
      const p = await abre('#salto');
      ok(/Seguir por la 3/.test(await texto(p, '#saEmpieza')), 'el salto del día se puede seguir', await texto(p, '#saEmpieza'));
      await toca(p, '#saEmpieza');
      for (let i = 2; i < 7; i++) await salta(p, 2);
      await p.waitForSelector('#saFin:not([hidden])');
      const fin = await texto(p, '#saFin');
      ok(/\d+ puntos/.test(fin) && !raro(fin), 'y llega al final', fin);
      await cierra(p, 'salto');
    },
  });
});
