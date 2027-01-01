// Cómo se comporta el sonido: cuándo empieza, el botón de silenciar, qué se descarga en cada sitio y qué pasa sin red, sin permiso o sin altavoz.
//   node sonido.js [caso …]     mide tiempos: mejor sin nada más a la vez
const { corre, reparte, CON_TODOS, EV_TODOS, EVENTOS } = require('./comun.js');
const { espia } = require('./espia.js');

// Lo que mide el archivo de cada bucle: su duración y medio segundo de margen
const DURA = { portada: 64.5, baraja: 64.5, examen: 60.5, elenco: 48.5 };

corre({ isMobile: true, hasTouch: true }, async (W, ok) => {
  const abre = async (guardado, o = {}, prepara) => {
    const p = await W.nueva(390, 844, o);
    p.setDefaultTimeout(9000);
    p.baja = [];
    p.on('request', r => {
      if (r.url().includes('/sonido/')) p.baja.push(r.url().split('/').pop());
    });
    await p.addInitScript(espia);
    if (guardado) await p.addInitScript(g => { if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify(g)); }, guardado);
    if (prepara) await p.addInitScript(prepara);
    return p;
  };
  const estado = p =>
    p.evaluate(() => {
      const paradas = new Set(ESPIA.L.filter(x => x[0] === 'para').map(x => x[1]));
      const bucles = ESPIA.L.map((x, i) => [i, x]).filter(([, x]) => x[0] === 'bucle');
      return {
        altavoz: ESPIA.ctx?.state,
        suena: Sonido.suena,
        vivas: bucles.filter(([i]) => !paradas.has(i)).map(([, x]) => x[6]),
        todas: bucles.map(([, x]) => x[6]),
        efectos: ESPIA.L.filter(x => x[0] === 'efecto').length,
        quiere: G.sonido,
        guardado: JSON.parse(localStorage.getItem('eppur-1') || '{}').sonido,
        boton: document.querySelector('main:not([hidden]) [data-son]')?.getAttribute('aria-label'),
      };
    });
  // espera a que se cumpla algo en vez de confiar en el reloj
  const hasta = async (p, f, ms = 6000) => {
    const t = Date.now();
    let e = await estado(p);
    while (!f(e) && Date.now() - t < ms) {
      await p.waitForTimeout(120);
      e = await estado(p);
    }
    return e;
  };
  const va = async (p, h, ms = 900) => {
    await p.evaluate(h => { location.hash = h; }, h);
    await p.waitForTimeout(ms);
  };
  const boton = p => p.locator('main:not([hidden]) [data-son]').click();
  const entra = async (p, ms = 2200) => {
    await p.goto(W.u);
    await p.waitForTimeout(ms);
  };
  const orden = L => [...L].sort().join();
  const lanzado = p => p.evaluate(() => ESPIA.L.filter(x => x[0] === 'toca').map(x => x[1]));

  const casos = {
    async antesDeTocar() {
      const p = await abre();
      await entra(p, 3600);
      let e = await estado(p);
      ok(!e.altavoz && !e.suena && e.boton === 'Poner el sonido', 'sin tocar nada no suena nada', e);
      ok(orden(p.baja) === 'efectos.json,efectos.mp3,portada.mp3', 'se adelantan solo la portada y los efectos', p.baja);
      await p.locator('#cuadro').click({ position: { x: 200, y: 300 } });
      e = await hasta(p, e => e.suena && e.vivas.length);
      ok(e.altavoz === 'running' && e.vivas.join() === '' + DURA.portada && e.boton === 'Quitar el sonido', 'el primer toque enciende la portada', e);
      ok(e.quiere === undefined, 'y no se guarda ninguna preferencia', e);
      return p;
    },
    async laRana() {
      const p = await abre();
      await entra(p, 2600);
      const b = await p.locator('#gramola').boundingBox();
      await p.touchscreen.tap(65, b.y + 5);
      await hasta(p, e => e.efectos > 0);
      ok((await estado(p)).efectos > 0 && (await lanzado(p)).includes('croa'), 'si el primer toque es a la rana, ya croa', await lanzado(p));
      return p;
    },
    async elBoton() {
      const p = await abre();
      await entra(p);
      await boton(p);
      let e = await hasta(p, e => e.suena && e.efectos);
      ok(e.suena && e.quiere === true && e.efectos >= 1, 'si el primer toque es al gramófono, enciende', e);
      await boton(p);
      e = await hasta(p, e => !e.suena && e.altavoz === 'suspended');
      ok(!e.suena && e.altavoz === 'suspended' && e.guardado === false && e.boton === 'Poner el sonido', 'otro toque lo apaga del todo y se guarda', e);
      const antes = e.efectos;
      await p.touchscreen.tap(65, 500);
      await va(p, 'mecanica-3', 1500);
      await p.locator('#grande').click();
      await p.waitForTimeout(500);
      e = await estado(p);
      ok(e.efectos === antes && !e.suena && e.altavoz === 'suspended', 'apagado no suena ni la rana ni las cartas, y tocar otra cosa no lo enciende', e);
      await p.reload();
      p.baja.length = 0;
      await p.waitForTimeout(3200);
      for (const h of ['', 'baraja', 'examen', 'ruleta', 'salto', 'elenco']) await va(p, h, 420);
      await p.locator('.pose').nth(3).click();
      await p.waitForTimeout(300);
      e = await estado(p);
      ok(!p.baja.length && !e.altavoz && e.guardado === false, 'al volver sigue apagado y no se descarga ni un archivo de sonido', [p.baja, e]);
      await va(p, 'ruleta', 700);
      await boton(p);
      e = await hasta(p, e => e.suena && e.todas.length);
      await p.waitForTimeout(500);
      ok(e.suena && /^efectos.json,efectos.mp3,poderes.mp3,ruleta.mp3,sabios\d.mp3$/.test(orden(p.baja)) && e.todas.length === 1, 'encendido en la ruleta, trae solo lo suyo', [p.baja, e]);
      return p;
    },
    async cadaLugar() {
      const p = await abre({ cielo: CON_TODOS });
      await entra(p);
      await boton(p);
      await hasta(p, e => e.vivas.length);
      for (const h of ['baraja', 'mecanica', 'examen']) await va(p, h, 1300);
      let e = await hasta(p, e => e.vivas.length === 1 && e.todas.length === 3);
      ok(e.vivas.join() === '' + DURA.examen && e.todas.length === 3, 'cada lugar tiene su música y solo queda viva una', e);
      await va(p, 'elenco', 60);
      await va(p, 'salto', 60);
      await va(p, 'elenco', 1800);
      e = await hasta(p, e => e.vivas.length === 1 && e.vivas[0] === DURA.elenco);
      ok(e.vivas.join() === '' + DURA.elenco, 'con idas y vueltas rápidas acaba sonando la última', e);
      const cortes = await p.evaluate(() => ESPIA.L.filter(x => x[0] === 'bucle').map(x => x[5]));
      ok(cortes.every(([a, b]) => a === 0.1 && [64, 60, 48].includes(Math.round((b - a) * 1e6) / 1e6)), 'los bucles miden justo lo suyo', cortes);
      await p.locator('.pose').nth(5).click();
      await p.waitForTimeout(500);
      const q = await p.evaluate(() => ESPIA.L.filter(x => x[0] === 'efecto').at(-1));
      ok(q && q[6] > 26 && q[6] < 40, 'al elegir personaje suena el suyo', q);
      await va(p, '', 1300);
      await va(p, 'elenco', 1300);
      const v = await p.evaluate(() => ESPIA.L.filter(x => x[0] === 'bucle').at(-1));
      ok(v[1] > 0.6, 'al volver a un sitio sigue por donde iba', v);
      return p;
    },
    async apagarYEsconder() {
      const p = await abre();
      await entra(p);
      await boton(p);
      await hasta(p, e => e.suena);
      await boton(p);
      await hasta(p, e => !e.suena);
      await va(p, 'examen', 700);
      await boton(p);
      let e = await hasta(p, e => e.suena && e.vivas.length === 1);
      ok(e.suena && e.vivas.join() === '' + DURA.examen, 'apagar en un sitio y encender en otro no trae la música del primero', e);
      await p.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      e = await hasta(p, e => e.altavoz === 'suspended');
      ok(e.altavoz === 'suspended', 'al cambiar de pestaña se calla', e);
      await p.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      e = await hasta(p, e => e.altavoz === 'running');
      ok(e.altavoz === 'running' && e.suena, 'y al volver sigue', e);
      return p;
    },
    async sinRed() {
      const p = await abre();
      let corta = true;
      await p.route('**/sonido/**', r => (corta ? r.abort() : r.continue()));
      await entra(p, 1500);
      await boton(p);
      await p.waitForTimeout(900);
      let e = await estado(p);
      ok(!e.suena && e.boton === 'Poner el sonido', 'sin red no miente: el botón sigue diciendo que está apagado', e);
      await va(p, 'mecanica-2', 1200);
      await p.locator('#grande').click();
      await p.waitForTimeout(400);
      p.er = p.er.filter(x => !/Failed to load|ERR_FAILED/.test(x));
      ok(!p.er.length, 'y el juego va igual, sin errores', p.er);
      corta = false;
      await va(p, 'baraja', 700);
      await boton(p);
      e = await hasta(p, e => e.suena && e.vivas.length === 1);
      ok(e.suena && e.vivas.length === 1, 'con red otra vez, el botón lo arregla', e);
      return p;
    },
    async conElTeclado() {
      const p = await abre(null, { isMobile: false, hasTouch: false });
      await entra(p, 2000);
      await p.locator('#gramola').focus();
      await p.keyboard.press('Enter');
      let e = await hasta(p, e => e.suena);
      ok(e.suena, 'con el teclado también se enciende', e);
      await p.keyboard.press('Space');
      e = await hasta(p, e => !e.suena);
      ok(!e.suena && e.quiere === false, 'y se apaga', e);
      return p;
    },
    async sinAlmacen() {
      const p = await abre(null, {}, () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } }));
      await entra(p, 1800);
      await boton(p);
      await p.waitForTimeout(900);
      ok(await p.evaluate(() => Sonido.suena), 'en un navegador que no deja guardar nada, suena igual');
      return p;
    },
    async sinAltavoz() {
      const p = await abre(null, {}, () => { window.AudioContext = window.webkitAudioContext = undefined; });
      await entra(p, 1500);
      await boton(p);
      await p.waitForTimeout(300);
      await va(p, 'mecanica-2', 900);
      await p.locator('#grande').click();
      await p.waitForTimeout(400);
      ok(!p.er.length && (await p.evaluate(() => !Sonido.suena)), 'un navegador sin sonido juega igual', p.er);
      return p;
    },
    async sinAnimaciones() {
      const p = await abre(null, { reducedMotion: 'reduce' });
      await entra(p, 1800);
      const b = await p.locator('#gramola').boundingBox();
      const foto = () => p.screenshot({ clip: { x: b.x - 20, y: b.y - 6, width: 90, height: 80 } });
      const a = await foto();
      await boton(p);
      await hasta(p, e => e.suena);
      await p.waitForTimeout(300);
      ok(!a.equals(await foto()), 'sin animaciones, el gramófono cambia de dibujo al encender');
      await va(p, 'salto', 900);
      await p.evaluate(() => document.getElementById('saLibre').click());
      await p.waitForTimeout(700);
      await p.evaluate(() => {
        document.getElementById('saTexto').value = Salto.X.c.r.find(x => x.k === 2).n;
        document.getElementById('saForma').requestSubmit();
      });
      await p.waitForTimeout(600);
      const L = await lanzado(p);
      ok(L.includes('cae2') && !L.includes('salta'), 'y en el salto se oye llegar, sin la carrera', L);
      return p;
    },
    async lasTiras() {
      const p = await abre({ sab: 'born', cielo: CON_TODOS });
      const tiras = () => orden(p.baja.filter(x => /sabios|poderes/.test(x)));
      await entra(p);
      await boton(p);
      await p.waitForTimeout(900);
      ok(!tiras(), 'en la portada no se descargan personajes', p.baja);
      await va(p, 'examen', 1500);
      ok(tiras() === 'poderes.mp3,sabios4.mp3', 'en el examen, solo la tira de quien juega', p.baja);
      await va(p, 'elenco', 2800);
      ok(tiras() === 'poderes.mp3,sabios1.mp3,sabios2.mp3,sabios3.mp3,sabios4.mp3,sabios5.mp3,sabios6.mp3', 'al elegir personaje, todas, y ninguna dos veces', p.baja);
      return p;
    },
    async laColaboracion() {
      const id = Object.values(EVENTOS)[0][0];
      const p = await abre({ sab: 'born', cielo: CON_TODOS, ev: EV_TODOS });
      const tiras = () => orden(p.baja.filter(x => /sabios|poderes|cielo/.test(x)));
      await entra(p);
      await boton(p);
      await va(p, 'evento', 1800);
      ok(tiras() === 'cielo.mp3,poderes.mp3', 'en la colaboración, la dinamo y los poderes, y a los suyos no hasta que hacen falta', p.baja);
      ok(p.baja.some(x => /elenco/.test(x)), 'con la música de elegir personaje', p.baja);
      await p.evaluate(id => { G.sab = 'born'; Eventos._.elige(id); }, id);
      await p.evaluate(() => document.querySelector('#evCarnet .botones .losa').click());
      await p.waitForTimeout(1500);
      ok((await lanzado(p)).includes(id), 'y al elegirlo, suena lo suyo', await lanzado(p));
      return p;
    },
    async laBiblioteca() {
      const p = await abre({ sab: 'born', cielo: CON_TODOS, yo: 'a', bib: { v: 1, q: { a: 8 } } });
      await entra(p);
      await boton(p);
      await va(p, 'biblioteca', 1800);
      ok(p.baja.some(x => /biblioteca/.test(x)) && p.baja.some(x => /laminas/.test(x)) && !p.baja.some(x => /poderes|sabios|cielo/.test(x)), 'la biblioteca trae su música y sus papeles, y nada más', p.baja);
      const n = p.baja.length;
      await va(p, 'biblioteca-cielo', 900);
      ok(!p.baja.slice(n).some(x => /mp3/.test(x)), 'y al abrir un libro sigue la misma', p.baja.slice(n));
      await va(p, 'biblioteca', 700);
      await p.evaluate(() => document.getElementById('biCorriente').click());
      await p.waitForTimeout(700);
      await p.evaluate(() => document.getElementById('soSigue').click());
      await p.waitForTimeout(1200);
      const L = await lanzado(p);
      ok(['sobre', 'lacre', 'solapa'].every(x => L.includes(x)), 'el sobre cae, se rompe el lacre y salen las láminas', L);
      return p;
    },
    async laMesa() {
      const p = await abre({ sab: 'einstein', cielo: CON_TODOS, ruAjustes: { modo: 'contra', J: [{ sab: 'gauss', nom: '' }, { sab: 'bohr', nom: '' }], meta: 4, niv: 0 } });
      await p.goto(W.u + '#ruleta');
      await p.waitForTimeout(1900);
      await boton(p);
      await p.waitForTimeout(900);
      await p.evaluate(() => document.getElementById('ruEmpieza').click());
      await p.waitForTimeout(1700);
      ok(orden(p.baja.filter(x => /sabios/.test(x))) === 'sabios1.mp3,sabios2.mp3,sabios4.mp3', 'en la ruleta, las de quienes juegan', p.baja);
      return p;
    },
    async primeroUnPersonaje() {
      const p = await abre({ sab: 'wu', cielo: CON_TODOS });
      await p.goto(W.u + '#elenco');
      await p.waitForTimeout(1500);
      await p.locator('.pose:not(:has([data-oculto]))').nth(40).click();
      await hasta(p, e => e.efectos > 0);
      const L = await p.evaluate(() => ESPIA.L.filter(x => x[0] === 'efecto'));
      ok(L.length === 1 && L[0][6] < 40, 'si el primer toque es a un personaje, se presenta', L);
      return p;
    },
  };
  const pedidos = process.argv.slice(2);
  await reparte(5, Object.entries(casos).filter(([k]) => !pedidos.length || pedidos.includes(k)), async ([k, f]) => {
    try {
      const p = await f();
      if (p.er.length) ok(false, k + ': errores en la página', p.er);
      await p.context().close();
    } catch (e) {
      ok(false, k + ': se ha cortado', e.message);
    }
  });
});
