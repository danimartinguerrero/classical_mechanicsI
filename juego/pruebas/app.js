// La web con dirección propia, montada con ../app/monta.py: que funcione sin conexión, que se pueda instalar y que una versión nueva no corte una partida.
//   node app.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { JUEGO, ANDROID, IPHONE, sirve, pagina, navegador, cuenta, aLaVez } = require('./comun.js');

const { ok, cierra } = cuenta();
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'croa-app-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));

// Dos versiones: la de ahora y otra igual con una línea de más
const A = path.join(T, 'a');
const B = path.join(T, 'b');
execFileSync('python3', [path.join(JUEGO, 'app/monta.py'), A]);
fs.cpSync(JUEGO, path.join(T, 'juego'), { recursive: true, filter: f => !/^(fuente-|pruebas)|__pycache__/.test(path.relative(JUEGO, f)) });
fs.appendFileSync(path.join(T, 'juego/nucleo.js'), '\nglobalThis.VERSION_B = 1;\n');
execFileSync('python3', [path.join(T, 'juego/app/monta.py'), B]);

const PAGES = 'max-age=600'; // lo que manda GitHub Pages
const huella = d => fs.readFileSync(path.join(d, 'sw.js'), 'utf8').match(/V = '(\w+)'/)[1];
const controlada = p => p.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated', null, { timeout: 30000 });
const hasta = async (f, n = 60) => {
  for (let i = 0; i < n; i++) {
    if (await f()) return true;
    await new Promise(ya => setTimeout(ya, 150));
  }
  return false;
};
const guardados = p =>
  p.evaluate(async () => {
    const cajas = (await caches.keys()).filter(x => x.startsWith('croa-'));
    const c = await caches.open(cajas[0]);
    return { cajas, n: (await c.keys()).map(r => new URL(r.url).pathname.slice(1) || 'index.html') };
  });

(async () => {
  const b = await navegador();
  const abre = async (s, o = {}, prepara) => {
    const c = await b.newContext({ viewport: { width: 390, height: 664 }, userAgent: ANDROID, hasTouch: true, isMobile: true, ...o });
    const p = await pagina(c);
    p.setDefaultTimeout(15000);
    if (prepara) await p.addInitScript(prepara);
    await p.goto(s.u);
    await p.waitForSelector('.lista-ya');
    return p;
  };
  const casos = {
    // ---- sin conexión
    async sinConexion() {
      const s = await sirve(A, PAGES);
      const p = await abre(s);
      const fallos = [];
      p.on('requestfailed', r => fallos.push(r.url().replace(s.u, '')));
      await controlada(p);
      const base = JSON.parse(fs.readFileSync(path.join(A, 'sw.js'), 'utf8').match(/BASE = (\{.*?\})/)[1]);
      const g = await guardados(p);
      ok(Object.keys(base).every(f => g.n.includes(f)), `la primera visita guarda el juego (${Object.keys(base).length} archivos)`);
      ok(!p.fuera.length, 'no pide nada a otras webs', p.fuera);
      s.caida = true;
      fallos.length = p.er.length = 0;
      let formulas = false;
      for (const r of ['', '#mecanica-14', '#examen', '#ruleta', '#salto', '#elenco', '#biblioteca-caos', '#ecuaciones-3', '#laboratorio']) {
        await p.goto('about:blank');
        await p.goto(s.u + r);
        await p.waitForTimeout(1300);
        formulas ||= await p.evaluate(() => !!document.querySelector('.katex'));
      }
      const faltan = [...new Set(fallos)].filter(f => !f.startsWith('sonido/'));
      ok(formulas && !faltan.length && !p.er.some(x => /PÁGINA/.test(x)), 'sin conexión se abren todas las pantallas; solo falta la música que no se había oído', [...faltan, ...p.er]);
      await p.goto('about:blank');
      await p.goto(s.u + '#salto');
      await p.waitForTimeout(900);
      await p.click('#saEmpieza');
      await p.waitForSelector('#saPaso', { state: 'visible' });
      ok(true, 'sin conexión se juega el salto del día');
      await s.fin();
    },
    async instaladaSinConexion() {
      const s = await sirve(A, PAGES);
      const p = await abre(s, { userAgent: IPHONE }, () => Object.defineProperty(navigator, 'standalone', { value: true }));
      await controlada(p);
      const cuantos = fs.readdirSync(path.join(A, 'sonido')).length;
      const suenan = async () => (await guardados(p)).n.filter(f => f.startsWith('sonido/')).length;
      ok(await hasta(async () => (await suenan()) === cuantos, 80), `instalada guarda también toda la música (${cuantos} archivos)`, await suenan());
      ok(await p.evaluate(() => document.getElementById('maquinita').hidden), 'instalada no enseña la maquinita de instalar');
      s.caida = true;
      p.er.length = 0;
      const calladas = [];
      for (const r of ['', '#baraja', '#examen', '#ruleta', '#salto', '#elenco']) {
        await p.goto('about:blank');
        await p.goto(s.u + r);
        await p.waitForTimeout(900);
        await p.touchscreen.tap(5, 60);
        if (!(await hasta(() => p.evaluate(() => Sonido.suena), 14))) calladas.push(r || 'portada');
      }
      ok(!calladas.length && !p.er.length, 'y suena entera sin conexión', [...calladas, ...p.er]);
      await s.fin();
    },
    // ---- instalarla
    async instalable() {
      const s = await sirve(A, PAGES);
      const p = await abre(s, { viewport: { width: 1280, height: 800 }, userAgent: undefined, hasTouch: false, isMobile: false });
      await controlada(p);
      const d = await p.context().newCDPSession(p);
      const ficha = await d.send('Page.getAppManifest');
      const pegas = (await d.send('Page.getInstallabilityErrors')).installabilityErrors.filter(x => x.errorId !== 'in-incognito');
      ok(ficha.url && !ficha.errors.length && !pegas.length, 'el navegador la da por instalable', [ficha.errors, pegas]);
      const M = JSON.parse(ficha.data);
      const imagenes = [...M.icons, ...M.shortcuts.flatMap(x => x.icons), ...M.screenshots];
      const mal = [];
      for (const i of imagenes) {
        const mide = await p
          .evaluate(async u => {
            const i = new Image();
            i.src = u;
            await i.decode();
            return i.naturalWidth + 'x' + i.naturalHeight;
          }, new URL(i.src, ficha.url).href)
          .catch(e => e.message);
        if (mide !== i.sizes) mal.push(`${i.src}: ${mide}, y dice ${i.sizes}`);
      }
      ok(!mal.length, `sus ${imagenes.length} iconos y capturas miden lo que dicen`, mal);
      const escondida = () => p.evaluate(() => document.getElementById('maquinita').hidden);
      const ofrece = async respuesta => {
        await p.evaluate(r => {
          const e = new Event('beforeinstallprompt', { cancelable: true });
          e.prompt = () => { globalThis.PEDIDA = (globalThis.PEDIDA || 0) + 1; };
          e.userChoice = Promise.resolve({ outcome: r });
          dispatchEvent(e);
        }, respuesta);
        await p.waitForTimeout(300);
      };
      ok(await escondida(), 'en el ordenador, la maquinita no sale si no se puede instalar');
      await ofrece('dismissed');
      ok(!(await escondida()), 'y sale en cuanto se puede');
      await p.click('#maquinita');
      await p.waitForTimeout(300);
      ok((await p.evaluate(() => PEDIDA)) === 1 && (await escondida()), 'al tocarla pregunta el navegador, y si dices que no se guarda');
      const er = p.er.length;
      const r = await p.goto(s.u + 'no/existe');
      ok(r.status() === 404 && (await p.evaluate(() => document.getElementById('casa').textContent)) === 'Volver al juego', 'una dirección que no existe lo dice y devuelve al juego');
      ok(!er, 'sin errores', p.er);
      await s.fin();
    },
    async maquinita() {
      for (const [nombre, userAgent, dice] of [['iPhone', IPHONE, /inicio/i], ['Android', ANDROID, /inicio|Instalar/i]]) {
        const s = await sirve(A, PAGES);
        const p = await abre(s, { userAgent });
        await p.click('#maquinita');
        await p.waitForTimeout(400);
        const t = await p.evaluate(() => (document.getElementById('instala').open ? document.getElementById('instala').innerText.replace(/\s+/g, ' ') : ''));
        ok(dice.test(t) && !p.er.length, `en ${nombre}, la maquinita explica los pasos`, [t, ...p.er]);
        await s.fin();
      }
    },
  };

  // ---- cambiar de versión
  const a = huella(A) + ' A';
  const z = huella(B) + ' B';
  const version = p => p.evaluate(() => document.querySelector('meta[name=version]').content + (globalThis.VERSION_B ? ' B' : ' A')).catch(() => '');
  const esconde = (p, si) =>
    p.evaluate(si => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => si });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (si ? 'hidden' : 'visible') });
      document.dispatchEvent(new Event('visibilitychange'));
    }, si);
  const busca = async p => {
    await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
    return hasta(() => p.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting));
  };
  const vuelve = async (p, u) => {
    await p.goto('about:blank');
    await p.goto(u);
    await p.waitForTimeout(900);
  };
  Object.assign(casos, {
    async versionEnLaPortada() {
      const s = await sirve(A, PAGES);
      const p = await abre(s);
      await controlada(p);
      await vuelve(p, s.u);
      s.dir = B;
      s.pide.length = 0;
      ok((await busca(p)) && (await version(p)) === a, 'una versión nueva se baja por detrás y espera');
      const baja = s.pide.filter(x => x && !x.startsWith('sonido'));
      ok(baja.length <= 8, 'solo se baja lo que ha cambiado', baja);
      await p.waitForTimeout(1200);
      await esconde(p, true);
      ok(await hasta(async () => (await version(p)) === z), 'al salir de la portada, cambia sola', await version(p));
      const cajas = await p.evaluate(() => caches.keys());
      ok(cajas.length === 1, 'y no deja restos de la anterior', cajas);
      await s.fin();
    },
    async versionEnPartida() {
      const s = await sirve(A, PAGES);
      const p = await abre(s);
      await controlada(p);
      await vuelve(p, s.u + '#ruleta');
      s.dir = B;
      await busca(p);
      await esconde(p, true);
      await p.waitForTimeout(1200);
      ok((await version(p)) === a, 'en plena partida no se toca nada');
      await esconde(p, false);
      ok(!(await p.evaluate(async () => (await (await fetch('nucleo.js')).text()).includes('VERSION_B'))), 'y los archivos siguen siendo los de su versión');
      await p.goto('about:blank');
      await p.waitForTimeout(500);
      await p.goto(s.u);
      ok(await hasta(async () => (await version(p)) === z), 'al volver a abrirla ya es la nueva', await version(p));
      await s.fin();
    },
    async versionConDosPestanas() {
      const s = await sirve(A, PAGES);
      const p = await abre(s);
      await controlada(p);
      const q = await pagina(p.context());
      await q.goto(s.u + '#examen');
      await q.waitForTimeout(900);
      await vuelve(p, s.u);
      s.dir = B;
      await busca(p);
      await esconde(p, true);
      await p.waitForTimeout(1200);
      ok((await version(p)) === a && (await version(q)) === a, 'con otra pestaña jugando, espera');
      await q.close();
      await esconde(p, false);
      await esconde(p, true);
      ok(await hasta(async () => (await version(p)) === z), 'y cuando se cierra la otra, cambia', await version(p));
      await s.fin();
    },
  });
  await aLaVez(ok, casos);
  await b.close();
  cierra();
})();
