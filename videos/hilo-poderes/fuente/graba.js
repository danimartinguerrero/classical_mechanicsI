// Graba las tomas de los clips de los poderes, fotograma a fotograma y con un reloj propio.
//   KATEX=<carpeta dist de katex 0.16.9> node graba.js <carpeta> toma [toma …]        deja <toma>.mkv sin pérdidas y sus sucesos en sucesos/<toma>.json
//   PASO=20 KATEX=… node graba.js <carpeta> toma …                                    solo uno de cada 20 fotogramas, en PNG, para revisar
// Varias tomas a la vez (HILOS, 4 si no se dice nada). Qué hay en cada toma lo cuenta tomas.js.
// Con TOMAS=<carpeta> graba las de otra carpeta (su tomas.js, su escena.js y sus sucesos): así lo usa el tráiler, que va en vertical entero.
// Con SITIO=<carpeta> graba la web con dirección propia (la que monta juego/app/monta.py) en vez de la de juego/.
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const J = process.env.SITIO || path.resolve(__dirname, '../../../juego'), K = process.env.KATEX, [, , dir, ...PIDE] = process.argv, FPS = 60, PASO = +process.env.PASO || 0, HILOS = +process.env.HILOS || 4;
const AQUI = process.env.TOMAS ? path.resolve(process.env.TOMAS) : __dirname, reloj = require('./reloj.js'), TOMAS = require(path.join(AQUI, 'tomas.js')), RAZON = TOMAS.RAZON || 1.25;

async function graba(b, puerto, toma) {
  const [nom, ...arg] = toma.split('-'), D = TOMAS[nom]; if (!D) throw Error('no hay toma ' + toma); const alfa = !!D.alfa, h0 = Date.now(), W = D.ancho || 540, H = Math.round(W * (D.razon || RAZON)), Z = (D.px || 1080) / W;        // todo sale a 1080 de ancho, si la toma no pide otra cosa en px; con menos ancho de página, la letra se ve más grande
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Z, isMobile: true, hasTouch: true, locale: 'es-ES', timezoneId: 'Europe/Madrid', ...(D.ua && { userAgent: D.ua }), ...(process.env.SITIO && { serviceWorkers: 'block' }) });
  await c.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: path.join(K, r.request().url().split('0.16.9/')[1]) })); await c.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.addInitScript(reloj); if (D.antes) await p.addInitScript(D.antes); const cdp = await c.newCDPSession(p); if (alfa) await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  let n = 0, on = false, t0 = 0, ff = null, espia = null, visto; const REG = [], MARCAS = {}, F = path.join(dir, 'cuadros-' + toma); if (PASO) { fs.rmSync(F, { recursive: true, force: true }); fs.mkdirSync(F, { recursive: true }); }
  const manda = async d => { if (!ff) { ff = spawn('ffmpeg', ['-v', 'error', '-y', '-framerate', FPS, '-f', 'image2pipe', '-c:v', 'png', '-i', '-', ...(alfa ? ['-c:v', 'ffv1', '-pix_fmt', 'bgra'] : ['-c:v', 'libx264rgb', '-preset', 'veryfast', '-qp', '0']), path.join(dir, toma + '.mkv')], { stdio: ['pipe', 'inherit', 'inherit'] }); ff.fin = new Promise(ok => ff.on('close', ok)); } if (!ff.stdin.write(d)) await new Promise(ok => ff.stdin.once('drain', ok)); };
  const suceso = (k, v) => { if (on) REG.push([+(n / FPS).toFixed(4), k, v]); };
  const cuadro = async () => { const y = await p.evaluate(d => __paso(d), 1000 / FPS); if (!on) return; if (espia) { const v = await p.evaluate(espia); if (v !== visto) { visto = v; suceso('espia', v); } } if (!PASO || n % PASO === 0) { const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y, width: W, height: H, scale: PASO ? 1 : Z } }), d = Buffer.from(data, 'base64'); if (PASO) fs.writeFileSync(path.join(F, String(n).padStart(5, '0') + '.png'), d); else await manda(d); } n++; };
  const real = (ms = 45) => p.waitForTimeout(ms), sale = x => 1 - (1 - x) ** 3, dedo = (...a) => p.evaluate(a => __dedo(...a), a);
  const durante = async (s, f) => { const N = Math.round(s * FPS); for (let i = 1; i <= N; i++) { if (f) await f(i / N); await cuadro(); } }, espera = s => durante(s), cuadros = async k => { for (let i = 0; i < k; i++) await cuadro(); };
  const centro = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, (r.top + r.bottom) / 2]; }, s);
  // el dedo entra en .2 s, aprieta en .1 s, toca y se va: el toque cae siempre .3 s después de llamar
  const toca = async (s, { dx = 0, dy = 0, azar } = {}) => { let [x, y] = Array.isArray(s) ? s : await centro(s); x += dx; y += dy; await durante(.2, u => dedo(x, y, sale(u), 1.25 - .25 * u)); await durante(.1, u => dedo(x, y, 1, 1 - .2 * u)); if (azar) await p.evaluate(L => __azar(L), azar); suceso('toca'); await p.touchscreen.tap(x, y); await real(); if (azar) await p.evaluate(() => __azar([])); await durante(.24, u => dedo(x, y, 1 - u, .8 + .35 * u)); await dedo(0, 0, 0, 1); };
  const escribe = async (sel, t, v = 1) => { let k = 7; const az = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 1; i <= t.length; i++) { await p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input')); }, [sel, t.slice(0, i)]); suceso('letra', t[i - 1]); await espera((.07 + az() * .06 + (t[i - 1] === ' ' ? .06 : 0)) * v); } };
  const X = { p, arg, W, H, FPS, cuadro, cuadros, espera, durante, dedo, toca, escribe, real, suceso, centro, marca: k => { MARCAS[k] = +(n / FPS).toFixed(3); suceso(k); }, espia: f => { espia = f; visto = undefined; }, ahora: () => n / FPS,
    async empieza() { on = true; t0 = await p.evaluate(() => { __sones.length = 0; return __T() / 1000; }); },
    pausa(f) { const a = on; on = false; return Promise.resolve(f()).then(() => { on = a; }); }, captura: async () => 'data:image/png;base64,' + (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: await p.evaluate(() => scrollY), width: W, height: H, scale: Z } })).data,
    async va(h, s = 1.2) { await p.evaluate(h => { location.hash = h; }, h); await real(120); await cuadros(Math.round(s * FPS)); },
    estado: o => p.evaluate(o => { Object.assign(G, { sonido: false }, o); graba(); miSabio(); }, o),
    escena: () => p.addScriptTag({ path: path.join(AQUI, 'escena.js') }), estilo: s => p.addStyleTag({ content: s }) };
  await p.goto(`http://localhost:${puerto}/`); await X.estilo(':focus-visible { outline: none !important; } input { caret-color: transparent !important; }' + (D.alfa === true ? ' html, body { background: transparent !important; }' : ''));
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); await Arte.carga(...new Set(Object.values(PZ).map(q => q[0])), 'elenco', 'rotulo', 'conchas', 'vitor', 'emblemas'); await Promise.all([...document.querySelectorAll('img')].map(i => i.decode?.().catch(() => 0))); __espia(); document.querySelectorAll('[data-son] span').forEach(s => { s.innerHTML = Icono('son'); }); });
  await cuadros(8); await D.f(X); const sones = await p.evaluate(() => __sones); await c.close(); if (ff) { ff.stdin.end(); if (await ff.fin) err.push('ffmpeg'); }
  const S = sones.map(([t, k, o]) => [+(t - t0).toFixed(4), k, { ...o, ...(o.hasta ? { hasta: +(o.hasta - t0).toFixed(4) } : {}) }]).filter(x => x[0] >= -4 && x[0] <= n / FPS + 1);
  if (!PASO) fs.writeFileSync(path.join(AQUI, 'sucesos', toma + '.json'), JSON.stringify({ n, REG, sones: S })); console.log(`${toma}: ${n} fotogramas en ${((Date.now() - h0) / 1000).toFixed(0)} s ${JSON.stringify(MARCAS)}${err.length ? ' ERROR ' + [...new Set(err)].slice(0, 3).join(' | ') : ''}`);
  return err.length;
}

(async () => {
  const TIPO = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png' }; fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(path.join(AQUI, 'sucesos'), { recursive: true });
  const S = http.createServer((q, r) => { const f = J + (q.url === '/' ? '/index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); await new Promise(z => S.listen(0, z));
  const cola = PIDE.flatMap(t => t.includes('@') ? t.split('@')[1].split(',').map(x => t.split('@')[0] + '-' + x) : [t]); let mal = 0;
  await Promise.all(Array.from({ length: Math.min(HILOS, cola.length) }, async () => { const b = await chromium.launch({ args: ['--disable-frame-rate-limit', '--disable-gpu-vsync'] }); while (cola.length) { const t = cola.shift(); try { mal += await graba(b, S.address().port, t); } catch (e) { mal++; console.log('FALLO', t, e.message.split('\n').slice(0, 3).join(' ')); } } await b.close(); }));
  S.close(); console.log(mal ? `FIN con ${mal} fallos` : 'FIN'); process.exit(mal ? 1 : 0);
})();
