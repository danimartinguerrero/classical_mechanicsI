// Lo que se ve dentro del teléfono es la web de verdad, grabada a 360 de ancho y doble densidad. Se graba con ../../hilo-poderes/fuente/graba.js:
//   SITIO=<carpeta de juego/app/monta.py> TOMAS=. node ../../hilo-poderes/fuente/graba.js <carpeta> iphone android appiphone appandroid
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const G = require('./guion.json'), Q = G.PULSO, abre = b => Math.round(b * Q);
// la portada desde que se abre; en el pulso convenido se toca la maquinita
const web = (so, ua, hasta) => ({ ancho: 360, px: 720, razon: 672 / 360, ua, async f(x) {
  const { p } = x, S = G[so]; if (so === 'android') await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => {}; e.userChoice = new Promise(() => {}); dispatchEvent(e); });
  await x.cuadros(20); await x.empieza(); const T = abre(S.maquinita) - abre(S.pagina); await x.cuadros(T); const [a, b] = await x.centro('#maquinita'); x.suceso('maquinita', [a, b]); x.marca('maquinita ' + [a, b]); await p.touchscreen.tap(a, b); await x.real(150); await x.cuadros(abre(hasta(S)) - abre(S.maquinita)); } });
// y ya instalada, a pantalla completa: la rana croa al final
const app = { ancho: 360, px: 720, get razon() { return this.alto / 360; } };
const suelta = (so, ua, alto) => ({ ancho: 360, px: 720, razon: alto / 360, ua, antes: () => { Object.defineProperty(navigator, 'standalone', { get: () => true }); }, async f(x) {
  const { p } = x, S = G[so]; await x.cuadros(24); await x.empieza(); const T = abre(S.croa) - abre(S.app); await x.cuadros(T - 2); const [a, b] = await p.evaluate(() => { const r = document.getElementById('cuadro').getBoundingClientRect(); return [r.left + r.width * .2, r.top + r.height * .82]; });
  await p.evaluate(() => { const c = document.getElementById('cuadro').getBoundingClientRect(); for (let y = c.top + 200; y < c.bottom; y += 8) Portada.toca({ clientX: c.left + 60, clientY: y }); }); await x.cuadros(abre(S.fin) - abre(S.croa) + 12); } });
module.exports = { iphone: web('iphone', IPHONE, S => S.lista), android: web('android', ANDROID, S => S.lista), appiphone: suelta('iphone', IPHONE, 736), appandroid: suelta('android', ANDROID, 728) };
