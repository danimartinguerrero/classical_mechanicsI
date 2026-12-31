// Una pantalla tal como la dejan los móviles que oscurecen las webs por su cuenta: el navegador fuerza su modo oscuro y se le quita al juego el «color-scheme», que algunos no miran.
//   node mirar/oscuro.js duelo            deja oscuro-duelo.png en la carpeta donde se ejecuta
//   node mirar/oscuro.js examen 390x844   otro tamaño
const { abre } = require('../comun.js');

const [hash = '', tamano = '390x844'] = process.argv.slice(2);
const [width, height] = tamano.split('x').map(Number);

(async () => {
  const W = await abre({ colorScheme: 'dark', reducedMotion: 'reduce', serviceWorkers: 'block' });
  const p = await W.nueva(width, height, { isMobile: true, hasTouch: true });
  await p.route(/localhost:\d+\/($|[^/]*\.(css|html)$)/, async r => {
    const q = await r.fetch();
    const texto = (await q.text()).replace(/color-scheme: dark;?/g, '').replace(/<meta name="color-scheme"[^>]*>/g, '');
    await r.fulfill({ response: q, body: texto });
  });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setAutoDarkModeOverride', { enabled: true });
  await p.goto(`${W.u}#${hash}`);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `oscuro-${hash || 'portada'}.png` });
  await W.fin();
})();
