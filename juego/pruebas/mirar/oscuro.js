// Una pantalla tal como la dejan los móviles que oscurecen las webs por su cuenta: el navegador fuerza su modo oscuro y se le quita al juego el «color-scheme», que algunos no miran.
//   node mirar/oscuro.js duelo            deja oscuro-duelo.png en la carpeta donde se ejecuta
//   node mirar/oscuro.js examen 390x844   otro tamaño
//   node mirar/oscuro.js duelo 390x844 peor   el que aclara toda la letra, hasta la que pasa por un filtro
const { abre, CON_TODOS, PEOR } = require('../comun.js');

const [hash = '', tamano = '390x844', peor = '', haz = ''] = process.argv.slice(2);
const [width, height] = tamano.split('x').map(Number);

(async () => {
  const W = await abre({ colorScheme: 'dark', reducedMotion: 'reduce', serviceWorkers: 'block' });
  const p = await W.nueva(width, height, { isMobile: true, hasTouch: true });
  await p.addInitScript(c => localStorage.setItem('eppur-1', JSON.stringify({ cielo: c })), CON_TODOS);
  await p.route(/localhost:\d+\/($|[^/]*\.(css|html)$)/, async r => {
    const q = await r.fetch();
    const texto = (await q.text()).replace(/color-scheme: dark;?/g, '').replace(/<meta name="color-scheme"[^>]*>/g, '');
    await r.fulfill({ response: q, body: texto });
  });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setAutoDarkModeOverride', { enabled: true });
  await p.goto(`${W.u}#${hash}`);
  if (peor) await p.addStyleTag({ content: PEOR });
  await p.waitForTimeout(1500);
  if (haz) await p.evaluate(haz);
  if (haz) await p.waitForTimeout(1500);
  await p.screenshot({ path: `oscuro-${hash || 'portada'}${peor && '-peor'}.png` });
  await W.fin();
})();
