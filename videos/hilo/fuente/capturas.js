// Las tres capturas del hilo:  KATEX=… node capturas.js <carpeta>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), J = path.resolve(__dirname, '../../../juego'), K = process.env.KATEX, sal = process.argv[2];
(async () => {
  const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }, S = http.createServer((q, r) => { const f = J + (q.url === '/' ? '/index.html' : q.url); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); await new Promise(z => S.listen(0, z));
  const b = await chromium.launch(), u = 'http://localhost:' + S.address().port + '/', abre = async (w, h, k, m) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: k, isMobile: m, hasTouch: m }); await c.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: path.join(K, r.request().url().split('0.16.9/')[1]) })); const p = await c.newPage(); await p.goto(u); await p.waitForTimeout(1200); return p; };
  fs.mkdirSync(sal, { recursive: true });
  const p = await abre(540, 675, 3, true); await p.evaluate(() => { location.hash = 'mecanica'; }); await p.waitForTimeout(900); await p.tap('[data-i="29"]'); await p.waitForTimeout(1200); await p.tap('#grande'); await p.waitForTimeout(6500); await p.screenshot({ path: path.join(sal, '3a. Para todos.png') }); await p.tap('#mEsp'); await p.waitForTimeout(500); await p.screenshot({ path: path.join(sal, '3b. Para especialistas.png') });
  const q = await abre(1360, 765, 2, false); await q.waitForTimeout(800); await q.screenshot({ path: path.join(sal, '8. Las siete barajas.png') });
  await b.close(); S.close();
})();
