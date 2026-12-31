// Las imágenes que enseña Chrome al instalar: siete pantallas en vertical y cuatro en ancho, sacadas del sitio ya montado.
//   python3 monta.py && node capturas.js && python3 monta.py
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const S = path.resolve(process.argv[2] || path.join(__dirname, 'sitio')), D = path.join(__dirname, 'capturas'), SOLO = (process.argv[3] || '').split(',').filter(Boolean);
const TIPO = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const JUEGAN = [['curie', ['mecanica', 'termodinamica']], ['einstein', ['electromagnetismo']], ['tesla', ['electronica', 'ecuaciones']]].map(([sab, med]) => ({ sab, nom: '', med })), espera = (p, ms) => p.waitForTimeout(ms);
const pon = (p, o) => p.evaluate(o => { Object.assign(G, { cielo: { v: 2, k: Object.keys(PISTAS) } }, o); graba(); miSabio(); }, o), va = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await espera(p, 1200); };
const TOMAS = {
  async portada(p) { await pon(p, { sab: 'einstein' }); await espera(p, 1500); },
  async salto(p) {
    await pon(p, { sab: 'newton', salto: { ult: 651, racha: 4, mejor: 400, veces: 9, en: { n: 652, t0: 0, r: [{ id: 'lunas', i: 0, k: 3 }, { id: 'nosi', i: 0, k: 0 }] } } }); await va(p, 'salto'); await p.waitForFunction(() => typeof SALTO !== 'undefined'); await p.click('#saEmpieza'); await espera(p, 1800);
    await p.fill('#saTexto', 'ecuacion de chebis'); await espera(p, 700); await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await espera(p, 500);
  },
  async examen(p) { await pon(p, { sab: 'tesla', examen: { tema: 'mecanica', n: 10, op: 4, niv: 1, resta: false } }); await va(p, 'examen'); await p.evaluate(() => { Math.random = () => .4137; document.getElementById('exEmpieza').click(); }); await espera(p, 2200); await p.evaluate(() => scrollTo(0, 0)); await espera(p, 300); },
  async ruleta(p) { await pon(p, { sab: 'curie', ruAjustes: { modo: 'contra', J: JUEGAN.map(j => ({ sab: j.sab, nom: '' })), meta: 4, niv: 0 }, ruleta: { modo: 'contra', meta: 4, niv: 0, J: JUEGAN, i: 0, racha: 0, med: [], fallos: 0, cola: {} } }); await va(p, 'ruleta'); await p.evaluate(() => document.getElementById('ruSigue').click()); await espera(p, 1900); },
  async carta(p, ancha) { await pon(p, { sab: 'poincare' }); const h = await p.evaluate(() => { const i = MAZOS.mecanica.findIndex(c => /Péndulo doble/.test(c.t)); return i < 0 ? '' : 'mecanica-' + (i + 1); }); if (!h) throw Error('no está la carta del péndulo doble'); await va(p, h); await p.click('#grande'); await espera(p, 9000); if (!ancha) await p.evaluate(() => { const P = document.getElementById('panel'), l = document.getElementById('lienzo').getBoundingClientRect(); P.scrollTop += l.top - P.querySelector('.tope').getBoundingClientRect().bottom - 118; }); await espera(p, 400); },
  async duelo(p) {                                                             // justo cuando llega la última kilonova
    await pon(p, { sab: 'curie' }); await va(p, 'duelo'); await p.waitForFunction(() => typeof SALTO !== 'undefined'); await p.evaluate(() => { const c = SALTO.particulas, k = (q, s) => c.r.findIndex((x, i) => x.k === q && c.r.filter((y, j) => y.k === q && j < i).length === s); Duelo._.combate({ i: 'captura', L: ['particulas'], A: { n: 'Ana', s: 'curie', r: [[k(0, 0), k(1, 0), k(2, 0), k(3, 0), k(4, 0)]] }, B: { n: 'Leo', s: 'einstein', r: [[k(0, 1), k(1, 1), k(2, 1), k(3, 1)]] } }, 'A', { como: 'amigo', visto: true }); });
    await p.waitForFunction(() => Puente.P?.L.some(o => o.k === 4 && o.sale && Puente.P.T - o.t0 > .8), null, { timeout: 30000, polling: 'raf' }); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  },
  async elenco(p) { await pon(p, { sab: 'hawking' }); await va(p, 'elenco'); await p.evaluate(() => scrollTo(0, 0)); await espera(p, 1500); },
};
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(S, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!f.startsWith(S) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); await new Promise(z => s.listen(0, z));
  const b = await chromium.launch(); fs.mkdirSync(D, { recursive: true }); const L = [...Object.keys(TOMAS).map(k => [k, 360, 720, 2]), ...['portada', 'salto', 'duelo', 'carta'].map(k => [k, 1280, 800, 1])].filter(([k]) => !SOLO.length || SOLO.includes(k));
  await Promise.all(Array.from({ length: 3 }, async () => { while (L.length) { const [k, w, h, z] = L.shift(), ancha = w > 900, f = path.join(D, `${k}${ancha ? '-ancha' : ''}.png`), c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: z, isMobile: !ancha, hasTouch: !ancha, locale: 'es-ES', timezoneId: 'Europe/Madrid' }), p = await c.newPage(); await p.clock.setFixedTime(new Date('2028-10-09T20:00:00')); await p.goto(`http://localhost:${s.address().port}/`); await p.waitForSelector('.lista-ya'); await TOMAS[k](p, ancha); await p.screenshot({ path: f }); await c.close();
    execFileSync('python3', ['-c', 'import sys; from PIL import Image; i = Image.open(sys.argv[1]).convert("RGB"); i.quantize(256, method=0, dither=0).save(sys.argv[1], optimize=True)', f]); console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024), 'KB'); } }));
  await b.close(); s.close();
})().catch(e => { console.log('FALLO', e.message); process.exit(1); });
