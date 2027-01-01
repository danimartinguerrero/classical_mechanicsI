// La web publicada de verdad, https://eppursicroa.github.io: que sea la de este repositorio, que funcione, que se pueda instalar y que se juegue sin conexión.
//   node vivo.js     después de publicar tarda un par de minutos en llegar la versión nueva
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { JUEGO, IPHONE, ANDROID, navegador, pagina, cuenta, aLaVez } = require('./comun.js');

const U = 'https://eppursicroa.github.io/';
const { ok, cierra } = cuenta();

(async () => {
  const b = await navegador();
  const abre = async (o, h = '') => {
    const p = await pagina(await b.newContext({ locale: 'es-ES', timezoneId: 'Europe/Madrid', ...o }));
    p.setDefaultTimeout(30000);
    await p.goto(U + h);
    return p;
  };
  const ajenas = p => p.fuera.filter(u => !u.startsWith(U));
  const movil = { viewport: { width: 390, height: 800 }, userAgent: IPHONE, hasTouch: true, isMobile: true };
  await aLaVez(ok, {
    async version() {
      const T = fs.mkdtempSync(path.join(os.tmpdir(), 'croa-vivo-'));
      execFileSync('python3', [path.join(JUEGO, 'app/monta.py'), T]);
      const aqui = fs.readFileSync(path.join(T, 'index.html'), 'utf8').match(/name="version" content="(\w+)"/)[1];
      fs.rmSync(T, { recursive: true, force: true });
      const p = await abre(movil);
      const alli = await p.evaluate(() => document.querySelector('meta[name=version]').content);
      ok(aqui === alli, 'está publicada la versión de este repositorio', `aquí ${aqui}, publicada ${alli}`);
    },
    async movil() {
      const p = await abre(movil);
      await p.waitForSelector('.lista-ya');
      await p.waitForTimeout(3000);
      ok(!(await p.evaluate(() => document.getElementById('maquinita').hidden)), 'en el móvil sale la maquinita de instalar');
      for (const r of ['baraja', 'mecanica-14', 'examen', 'ruleta', 'salto', 'duelo', 'elenco', 'cielo', 'evento', 'biblioteca', 'biblioteca-cielo', 'perfil', 'electronica-3']) {
        await p.evaluate(h => { location.hash = h; }, r);
        await p.waitForTimeout(900);
      }
      ok(!p.er.length, 'todas las pantallas, sin errores', p.er);
      ok(!ajenas(p).length, 'no pide nada a otras webs', ajenas(p));
      ok((await p.evaluate(() => ENLACE)) === U, 'el enlace que se comparte es el suyo');
      await p.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated', null, { timeout: 60000 });
      await p.context().setOffline(true);
      p.er.length = 0;
      const gente = {};
      for (const r of ['', '#mecanica-14', '#examen', '#ruleta', '#salto', '#duelo', '#elenco', '#evento', '#biblioteca-formulas']) {
        await p.goto('about:blank');
        await p.goto(U + r);
        await p.waitForTimeout(1100);
        const donde = { '#elenco': 'gradas', '#evento': 'evFila', '#biblioteca-formulas': 'liHojas' }[r];
        if (donde) gente[r] = await p.evaluate(d => document.getElementById(d).children.length, donde);
      }
      const rotas = p.er.filter(e => /PÁGINA/.test(e));
      ok(!rotas.length && gente['#elenco'] > 0 && gente['#evento'] === 4 && gente['#biblioteca-formulas'] === 40, 'y sin conexión se abre entera', [rotas, gente]);
    },
    async ordenador() {
      const p = await abre({ viewport: { width: 1280, height: 800 } });
      await p.waitForSelector('.lista-ya');
      await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 60000 });
      const d = await p.context().newCDPSession(p);
      const ficha = await d.send('Page.getAppManifest');
      const pegas = (await d.send('Page.getInstallabilityErrors')).installabilityErrors.filter(x => x.errorId !== 'in-incognito');
      ok(!ficha.errors.length && !pegas.length, 'el navegador la da por instalable', [ficha.errors, pegas]);
      await p.mouse.click(640, 60);
      await p.waitForFunction(() => Sonido.suena);
      ok(!p.er.length, 'suena, y sin errores', p.er);
      await p.goto(U + 'una/direccion/mal');
      await p.click('#casa');
      await p.waitForSelector('.lista-ya');
      ok(p.url() === U, 'una dirección que no existe devuelve al juego', p.url());
    },
    async salto() {
      const p = await abre({ viewport: { width: 360, height: 640 }, userAgent: ANDROID, hasTouch: true, isMobile: true }, '#salto');
      await p.waitForSelector('#saEmpieza');
      await p.waitForTimeout(900);
      await p.click('#saEmpieza');
      await p.waitForSelector('#saPaso', { state: 'visible' });
      await p.fill('#saTexto', 'a');
      await p.waitForTimeout(500);
      ok(!p.er.length, 'se puede jugar el salto de hoy', p.er);
    },
    async duelo() {
      const o = { ...movil, permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' };
      const juega = async (p, k) => {
        await p.waitForFunction(() => Duelo._.fase === 'juego');
        await p.click('#duYa');
        await p.fill('#duTexto', await p.evaluate(k => Duelo._.X.c.r.find(x => x.k === k).n, k));
        await p.press('#duTexto', 'Enter');
        await p.evaluate(() => document.getElementById('duAcabar').click());
        await p.waitForFunction(() => Duelo._.fase === 'fin');
        await p.waitForSelector('#duBotones .losa:not([disabled])');
      };
      const copia = async p => {
        await p.evaluate(() => { navigator.share = undefined; });
        await p.click('#duBotones .losa');
        await p.waitForTimeout(400);
        return (await p.evaluate(() => navigator.clipboard.readText())).match(/https:\S+#duelo=[\w-]+/)?.[0] || '';
      };
      const a = await abre(o, '#duelo');
      await a.waitForFunction(() => typeof SALTO !== 'undefined' && Duelo._.fase);
      await a.click('#duEmpieza');
      await juega(a, 1);
      const reto = await copia(a);
      ok(reto.startsWith(U), 'el reto lleva a la web publicada', reto);
      const c = await abre(o, reto.slice(U.length));
      await c.waitForSelector('#duReto:not([hidden])');
      await c.evaluate(() => document.getElementById('duAcepta').click());
      await juega(c, 4);
      const gana = await c.$eval('#duGana', e => e.textContent);
      const vuelve = await copia(c);
      await a.goto('about:blank');
      await a.goto(vuelve);
      await a.waitForFunction(() => typeof Duelo !== 'undefined' && Duelo._.fase === 'fin');
      const pierde = await a.$eval('#duGana', e => e.textContent);
      ok(/ganado/.test(gana) && !/ganado/.test(pierde) && !a.er.length && !c.er.length, 'un duelo va y vuelve por enlace y cada uno ve su resultado', [gana, pierde, a.er, c.er]);
    },
  });
  await b.close();
  cierra();
})();
