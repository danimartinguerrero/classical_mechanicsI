// Graba «Eppur si croa» fotograma a fotograma, con un reloj propio, y deja PNG numerados.
//   KATEX=<carpeta dist de katex 0.16.9> node graba.js <toma> <carpeta> [parte partes] [paso]
// parte/partes reparte el trabajo entre varios procesos (TOTALES='{"toma": fotogramas}'); con paso > 1 se saltan fotogramas, para revisar.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const J = path.resolve(__dirname, '../../../juego'), K = process.env.KATEX, [, , toma, dir, parte = 0, partes = 1, salto = 1] = process.argv, FPS = 60;
const ANCHA = toma === 'portada', CERCA = +process.env.CERCA || (toma === 'elenco' ? 432 : 540), W = ANCHA ? 1280 : CERCA, H = ANCHA ? 720 : CERCA * 1.25, Z = ANCHA ? 1.5 : 1080 / CERCA;   // el elenco, más de cerca

const reloj = () => {                                                            // el tiempo de la página avanza solo cuando lo pide el grabador
  let s = 20260 >>> 0, fijos = []; window.__azar = (L = [], k) => { fijos = [...L]; if (k !== undefined) s = k >>> 0; };
  Math.random = () => { if (fijos.length) return fijos.shift(); s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const raf = window.requestAnimationFrame.bind(window), DR = Date; let T = 0, id = 1, R = [], Q = [], D0 = new DR(2026, 11, 28, 20, 0, 0).getTime(); const A = new Map(), hechas = new Set();
  window.__fecha = (a, m, d) => { D0 = new DR(a, m, d, 20, 0, 0).getTime() - T; };
  window.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(D0 + T); } static now() { return D0 + T; } }; performance.now = () => T;
  window.requestAnimationFrame = f => { R.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { R = R.filter(r => r[0] !== i); };
  window.setTimeout = (f, d, ...a) => { Q.push([++id, T + (+d || 0), () => f(...a), 0]); return id; }; window.setInterval = (f, d, ...a) => { Q.push([++id, T + (+d || 1), () => f(...a), +d || 1]); return id; }; window.clearTimeout = window.clearInterval = i => { Q = Q.filter(q => q[0] !== i); };
  const an = Element.prototype.animate; Element.prototype.animate = function (...a) { const x = an.apply(this, a); x.pause(); x.currentTime = 0; A.set(x, 0); hechas.add(x); return x; };
  // el desplazamiento suave del navegador va con su propio reloj: aquí lo lleva este
  let des = null; const st = window.scrollTo.bind(window), suave = y => { const z = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, y)); if (Math.abs(z - scrollY) > 1) des = { a: scrollY, b: z, t: 0, T: 420 + Math.abs(z - scrollY) * .28 }; };
  window.scrollTo = (a, b) => { if (typeof a === 'object') { if (a.behavior === 'smooth') return suave(a.top ?? scrollY); des = null; return st({ ...a, behavior: 'instant' }); } des = null; st(a, b); };
  window.scrollBy = (a, b) => typeof a === 'object' ? window.scrollTo({ top: scrollY + (a.top || 0), behavior: a.behavior }) : st(scrollX + a, scrollY + b);
  const iv = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (o) { if (o && o.behavior === 'smooth') suave(scrollY + this.getBoundingClientRect().top - (parseFloat(getComputedStyle(this).scrollMarginTop) || 0)); else iv.call(this, o); };
  // el cursor de escribir también parpadea por su cuenta: se pinta uno
  const med = document.createElement('canvas').getContext('2d'); let ult = -9e9, ante = '';
  const cursor = () => { let c = document.getElementById('__cursor'); const e = document.activeElement; if (!e || !e.matches('input[type="text"]') || !e.offsetParent) { if (c) c.style.opacity = 0; return; } if (!c) { c = document.createElement('div'); c.id = '__cursor'; c.style.cssText = 'position:fixed;width:3px;background:#ffd678;pointer-events:none;z-index:99'; document.body.append(c); } if (e.value !== ante) { ante = e.value; ult = T; } const q = getComputedStyle(e), r = e.getBoundingClientRect(), k = parseFloat(q.fontSize); med.font = `${q.fontStyle} ${q.fontWeight} ${q.fontSize} ${q.fontFamily}`; med.letterSpacing = q.letterSpacing === 'normal' ? '0px' : q.letterSpacing; c.style.left = r.left + parseFloat(q.paddingLeft) + med.measureText(e.value).width + 2 + 'px'; c.style.top = r.top + (parseFloat(q.paddingTop) + r.height - parseFloat(q.paddingBottom)) / 2 - k * .46 + 'px'; c.style.height = k * .92 + 'px'; c.style.opacity = (T - ult) % 1060 < 560 ? 1 : 0; };
  window.__pinta = () => new Promise(r => raf(() => raf(r)));
  const vivas = () => { const V = new Set(document.getAnimations()); for (const a of hechas) if (a.playState === 'idle') hechas.delete(a); else V.add(a); return [...V].filter(a => a.playState !== 'finished' && a.playState !== 'idle'); };
  window.__paso = async dt => {
    T += dt; for (const q of Q.filter(q => q[1] <= T)) { if (!Q.includes(q)) continue; if (q[3]) q[1] += q[3]; else Q = Q.filter(x => x !== q); q[2](); } const L = R; R = []; L.forEach(r => r[1](T));
    if (des) { des.t += dt; const u = Math.min(1, des.t / des.T), e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; st(0, des.a + (des.b - des.a) * e); if (u === 1) des = null; }
    for (const a of vivas()) { if (!A.has(a)) { a.pause(); A.set(a, 0); } const t = A.get(a) + dt, fin = a.effect.getComputedTiming().endTime; A.set(a, t); if (t >= fin) a.finish(); else a.currentTime = t; }
    cursor(); await window.__pinta(); for (let i = 0; i < 3; i++) { const N = vivas().filter(a => !A.has(a)); if (!N.length) break; N.forEach(a => { a.pause(); a.currentTime = 0; A.set(a, 0); }); await window.__pinta(); }   // las que nacen al pintar empiezan en cero
    return scrollY;
  };
  window.__dedo = (x, y, o, k) => { let d = document.getElementById('__dedo'); if (!d) { d = document.createElement('div'); d.id = '__dedo'; d.popover = 'manual'; d.style.cssText = 'position:fixed;inset:auto;margin:0;padding:0;width:46px;height:46px;box-sizing:border-box;border-radius:50%;border:2px solid rgb(255 255 255/.95);background:rgb(120 126 150/.42);box-shadow:0 1px 7px rgb(0 0 0/.42);pointer-events:none;transition:none;animation:none'; document.body.append(d); } if (o <= 0) { if (d.matches(':popover-open')) d.hidePopover(); return; } if (!d.matches(':popover-open')) d.showPopover(); d.style.left = x - 23 + 'px'; d.style.top = y - 23 + 'px'; d.style.opacity = o; d.style.transform = `scale(${k})`; };
};

(async () => {
  const TIPO = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png' };
  const S = http.createServer((q, r) => { const f = J + (q.url === '/' ? '/index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); await new Promise(z => S.listen(0, z));
  const b = await chromium.launch({ args: ['--disable-frame-rate-limit', '--disable-gpu-vsync'] }), c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Z, isMobile: !ANCHA, hasTouch: !ANCHA, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
  await c.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: path.join(K, r.request().url().split('0.16.9/')[1]) })); await c.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); await p.addInitScript(reloj); const cdp = await c.newCDPSession(p); fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(path.join(__dirname, 'sucesos'), { recursive: true }); let n = 0, graba = false, total = 1e9; const TOT = JSON.parse(process.env.TOTALES || '{}'); if (TOT[toma]) total = TOT[toma]; const lo = partes > 1 ? Math.floor(total * parte / partes) : 0, hi = partes > 1 && +parte < partes - 1 ? Math.floor(total * (+parte + 1) / partes) : 1e9, MARCAS = {};
  let espia = null, visto; const REG = [], suceso = (k, v) => { if (graba) REG.push([+(n / FPS).toFixed(4), k, v]); };
  const cuadro = async () => { const y = await p.evaluate(d => __paso(d), 1000 / FPS); if (!graba) return; if (espia) { const v = await p.evaluate(espia); if (v !== visto) { visto = v; suceso('espia', v); } } if (n >= lo && n < hi && n % salto === 0) { const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y, width: W, height: H, scale: Z } }); fs.writeFileSync(path.join(dir, String(n).padStart(5, '0') + '.png'), Buffer.from(data, 'base64')); } n++; };
  const real = (ms = 45) => p.waitForTimeout(ms), marca = k => { MARCAS[k] = +(n / FPS).toFixed(2); suceso(k); };
  const suave = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, sale = x => 1 - (1 - x) ** 3;
  const durante = async (s, f) => { const N = Math.round(s * FPS); for (let i = 1; i <= N; i++) { if (f) await f(i / N); await cuadro(); } }, espera = s => durante(s), dedo = (...a) => p.evaluate(a => __dedo(...a), a);
  const centro = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, (Math.max(r.top, 50) + Math.min(r.bottom, innerHeight)) / 2]; }, s);
  const toca = async (s, { dx = 0, dy = 0, azar } = {}) => { let [x, y] = Array.isArray(s) ? s : await centro(s); x += dx; y += dy; await durante(.2, u => dedo(x, y, sale(u), 1.25 - .25 * u)); await durante(.1, u => dedo(x, y, 1, 1 - .2 * u)); if (azar) await p.evaluate(L => __azar(L), azar); suceso('toca'); await p.touchscreen.tap(x, y); await real(); if (azar) await p.evaluate(() => __azar([])); await durante(.24, u => dedo(x, y, 1 - u, .8 + .35 * u)); await dedo(0, 0, 0, 1); };
  const desliza = async (sel, meta, s) => { const y0 = await p.evaluate(q => q ? document.querySelector(q).scrollTop : scrollY, sel), d = meta - y0, Y = H * (d > 0 ? .7 : .3); await durante(s, async u => { const e = suave(u); await p.evaluate(([q, y]) => { if (q) document.querySelector(q).scrollTop = y; else scrollTo(0, y); }, [sel, y0 + d * e]); const m = Math.max(-300, Math.min(300, d * e)), o = Math.min(1, u * 7, Math.max(0, (.62 - u) * 6)); await dedo(W * .82, Y - m, o, 1); }); await dedo(0, 0, 0, 1); };
  const mando = async (k, a, s) => { const q = `#mandos .mando:nth-of-type(${k}) input`, [v0, X, Y, w, lo, z] = await p.evaluate(q => { const r = document.querySelector(q), c = r.getBoundingClientRect(); return [+r.value, c.left, c.top + c.height / 2, c.width, +r.min, +r.max]; }, q), x = v => X + 12 + (w - 24) * (v - lo) / (z - lo); await durante(.22, u => dedo(x(v0), Y, sale(u), 1.2 - .2 * u)); await durante(s, async u => { const v = v0 + (a - v0) * suave(u); await p.evaluate(([q, v]) => { const r = document.querySelector(q); r.value = v; r.dispatchEvent(new Event('input')); }, [q, v]); await dedo(x(v), Y, 1, 1); }); await durante(.25, u => dedo(x(a), Y, 1 - u, 1 + .2 * u)); await dedo(0, 0, 0, 1); };
  const escribe = async (sel, t) => { let k = 7; const az = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 1; i <= t.length; i++) { await p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input')); }, [sel, t.slice(0, i)]); suceso('letra', t[i - 1]); await espera(.075 + az() * .065 + (t[i - 1] === ' ' ? .07 : 0)); } };
  const va = async (h, s = 1.2) => { await p.evaluate(h => { location.hash = h; }, h); await real(120); for (let i = 0; i < s * FPS; i++) await cuadro(); };
  const modelo = () => p.evaluate(() => { const P = document.getElementById('panel'), h = P.querySelector('.tope').getBoundingClientRect().height, l = document.getElementById('lienzo').getBoundingClientRect(), m = P.scrollTop + l.top - h, b = document.querySelector('#mandos .control').getBoundingClientRect().top - P.querySelector('.juicio').getBoundingClientRect().top + P.scrollTop - 6; return Math.min(P.scrollHeight - P.clientHeight, Math.max(m, Math.min(b, m + 34))); });
  const altura = (i, y = 318) => p.evaluate(([i, y]) => Math.max(0, Math.round(scrollY + document.querySelector(`#tablero [data-i="${i - 1}"]`).getBoundingClientRect().top - y)), [i, y]), carta = i => `#tablero [data-i="${i - 1}"]`;
  const estado = o => p.evaluate(o => { Object.assign(G, o); graba(); miSabio(); }, o);

  await p.goto('http://localhost:' + S.address().port + '/'); await p.addStyleTag({ content: ':focus-visible { outline: none !important; } input { caret-color: transparent !important; }' });
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); await Arte.carga(...new Set(Object.values(PZ).map(q => q[0])), 'elenco', 'rotulo', 'conchas', 'vitor', 'emblemas'); await Promise.all([...document.querySelectorAll('img')].map(i => i.decode?.().catch(() => 0))); });
  for (let i = 0; i < 8; i++) await cuadro();

  const TOMAS = {
    // 2. la portada, como se ve en un ordenador
    async portada() { for (let i = 0; i < 27; i++) await cuadro(); graba = true; await espera(14); },
    // la portada en vertical, para el principio y el final del tráiler
    async movil() { for (let i = 0; i < 27; i++) await cuadro(); graba = true; await espera(7); },
    // 3. una carta: elegirla, pensar, leer, trastear y puntuar
    async baraja() {
      await estado({ sab: 'faraday' }); await va('electromagnetismo', 1.6); const y = await altura(8); await p.evaluate(y => scrollTo(0, y), y); await real(); for (let i = 0; i < 40; i++) await cuadro(); graba = true;
      await espera(.8); await toca(carta(8)); await espera(2.7); marca('explica'); await toca('#grande'); await espera(5.6); await toca('#mEsp'); await espera(3); await desliza('#panel', await modelo(), 1.3); marca('modelo'); await espera(3.6); await mando(1, .42, .8); await espera(1.7); await mando(1, 1, .9); await espera(3.4); marca('puntua'); await toca('.juicio button[data-r="2"]'); await espera(1.7);
    },
    // 4. el examen: los ajustes, dos preguntas y la rana
    async examen1() {
      await estado({ sab: 'galileo', examen: { tema: 'azar', n: 10, op: 4, niv: 1, resta: false } }); await va('examen', 1.4); graba = true; const s = 22379;
      await espera(1.5); await desliza(null, await p.evaluate(() => Math.round(scrollY + document.getElementById('exEmpieza').getBoundingClientRect().bottom - innerHeight + 40)), 1.5); await espera(.35); await toca('#exEmpieza', { azar: [(s + .5) / 131072] }); await espera(2.3); await toca('.opcion[data-k="0"]'); await espera(3.1); await toca('#exPie button'); marca('duda'); await espera(2.5);
      const [x, y] = await p.evaluate(() => { const r = document.getElementById('vFriso').getBoundingClientRect(); return [r.left + (Vistas.E.rana - Vistas.E.paso) * 37 * Vistas.z + 23 * Vistas.z, r.top + 24 * Vistas.z]; }); await toca([x, y]); await espera(2.4); await toca('.opcion[data-k="0"]'); await espera(3);
    },
    async examen2() {                                                             // la última y la nota
      await estado({ sab: 'galileo', examen: { tema: 'azar', n: 10, op: 4, niv: 1, resta: false } }); await va('examen', 1); await p.evaluate(() => { G.medio = { cod: Examen.cifra({ tema: 'azar', n: 10, op: 4, niv: 1, resta: false }, 22379), R: Array.from({ length: 9 }, () => ({ bien: true, e: 0 })), com: true, b: Examen.banco('azar', 1).flat().length }; }); await va('', .6); await va('examen', 1); await p.evaluate(() => document.getElementById('exSigue').click()); for (let i = 0; i < 90; i++) await cuadro(); graba = true;
      await espera(.8); await toca('.opcion[data-k="0"]'); await espera(1.6); await toca('#exPie button'); marca('nota'); await espera(4.6);
    },
    // 5. la ruleta: girar, contestar y llevarse el medallón
    async ruleta1() {
      const J_ = [['curie', ['mecanica', 'termodinamica']], ['einstein', ['electromagnetismo']], ['tesla', ['electronica', 'ecuaciones']]].map(([sab, med]) => ({ sab, nom: '', med })); await estado({ sab: 'curie', ruAjustes: { modo: 'contra', J: J_.map(j => ({ sab: j.sab, nom: '' })), meta: 4, niv: 0 }, ruleta: { modo: 'contra', meta: 4, niv: 0, J: J_, i: 0, racha: 0, med: [], fallos: 0, cola: { laboratorio: [17] } } });
      await va('ruleta', 1); await p.evaluate(() => { document.getElementById('ruSigue').click(); }); await real(); for (let i = 0; i < 70; i++) await cuadro(); await p.evaluate(k => { Ruleta._.W.a = .2 + k * Math.PI / 4; }, +(process.env.SECTOR || 6)); graba = true;
      await espera(1.2); marca('gira'); espia = () => Ruleta._.W.gira ? Math.floor(Ruleta._.W.a * 24 / (2 * Math.PI)) : 'quieta'; await toca('#ruGira', { azar: [.62, .5] }); let i = 0; while (i++ < 900 && !await p.evaluate(() => document.getElementById('ruPanel').open)) await cuadro(); marca('pregunta'); console.log('ha tocado', await p.textContent('#ruDentro .de span')); espia = null; await espera(3.6); await toca('.opcion[data-k="0"]'); await espera(3.4); await toca('#ruPie button'); marca('plaza'); await espera(1.8);
    },
    async ruleta2() {                                                             // el último medallón y los fuegos
      const J_ = [['curie', ['mecanica', 'termodinamica', 'laboratorio']], ['einstein', ['electromagnetismo', 'mecanica']], ['tesla', ['electronica', 'ecuaciones']]].map(([sab, med]) => ({ sab, nom: '', med })); await estado({ sab: 'curie', ruAjustes: { modo: 'contra', J: J_.map(j => ({ sab: j.sab, nom: '' })), meta: 4, niv: 0 }, ruleta: { modo: 'contra', meta: 4, niv: 0, J: J_, i: 0, racha: 0, med: [], fallos: 0, cola: { ecuaciones: [15] } } });
      await va('ruleta', 1); await p.evaluate(() => { document.getElementById('ruSigue').click(); }); await real(); for (let i = 0; i < 40; i++) await cuadro(); await p.evaluate(() => Ruleta._.cae('ecuaciones')); await real(); for (let i = 0; i < 40; i++) await cuadro(); graba = true;
      await espera(1.6); await toca('.opcion[data-k="0"]'); await espera(1.9); await toca('#ruPie button'); marca('gana'); await espera(5);
    },
    // 6. El gran salto: una respuesta mal escrita y otra muy rara
    async salto() {
      await p.evaluate(() => __fecha(2028, 9, 9)); await estado({ sab: 'newton', salto: { ult: 651, racha: 4, mejor: 400, veces: 9, en: { n: 652, t0: 0, r: [{ id: 'lunas', i: 0, k: 3 }, { id: 'nosi', i: 0, k: 0 }] } } }); await va('salto', 1.4); await p.waitForFunction(() => typeof SALTO !== 'undefined'); await p.evaluate(() => { document.getElementById('saEmpieza').click(); }); await real(200); for (let i = 0; i < 60; i++) await cuadro(); graba = true;
      await espera(1.7); marca('escribe'); await escribe('#saTexto', 'ecuacion de chebis'); await espera(1.1); await toca('#saPista button'); marca('salta1'); await espera(3.6); marca('cuenta1'); await espera(3); await toca('#saPie .losa'); marca('segunda'); await espera(1.6); await escribe('#saTexto', 'torres villaroel'); await espera(1); await toca('#saPista button'); marca('salta2'); await espera(7.4);
    },
    // 8. el ascenso entero: siete kilonovas seguidas
    async subida() {
      await estado({ sab: 'galileo' }); await va('salto', 1.2); await p.addStyleTag({ content: '#saEntrada, #saJuego, #saFin { display: none !important; }' });
      const cuenta = j => p.evaluate(j => { const b = document.getElementById.bind(document); b('saTitulo').hidden = true; b('saLleva').hidden = false; b('saNum').textContent = `${j} de 7`; Subida.marco(document.querySelector('#salto .alto').offsetHeight, innerHeight); }, j);
      await cuenta(1); for (let i = 0; i < 690; i++) await p.evaluate(() => __paso(50)); for (let i = 0; i < 60; i++) await cuadro(); await cuenta(1); graba = true; await espera(1.5);
      for (let j = 1; j <= 7; j++) { await cuenta(j); marca('s' + j); await p.evaluate(j => { window.__ya = false; Subida.E.modo = 'celebra'; Subida.salta(j * 100).then(() => { window.__ya = true; Subida.E.modo = ''; }); }, j); let i = 0; while (i++ < 400 && !await p.evaluate(() => window.__ya)) await cuadro(); marca('llega' + j); await espera(j < 7 ? .55 : 4.2); }
    },
    // 7. la imagen con la escala de rareza (un solo fotograma)
    async escala() {
      await estado({ sab: 'galileo' }); await va('salto', 1.2); await p.addStyleTag({ content: '#salto .alto, #saPrimera, #saReposo, #saRotulos { display: none !important; } #saEntrada { padding: 0 !important; margin: 0 auto !important; display: grid !important; align-content: center; min-height: 675px; width: 508px; } #saReglas { margin: 0 !important; padding: 26px 24px 22px !important; } #saEscala li { padding: 12px 0 !important; }' });
      await p.evaluate(() => { scrollTo(0, 0); dispatchEvent(new Event('resize')); Pincel.todo(document.getElementById('saReglas')); }); await real(200); for (let i = 0; i < 30; i++) await cuadro(); graba = true; await cuadro();
    },
    // 9. el elenco
    async elenco() {
      await estado({ sab: 'einstein' }); await va('elenco', 1.4); graba = true; await espera(1.6);
      const elige = async id => { const r = await p.evaluate(q => { const z = document.querySelector(q).getBoundingClientRect(); return [(z.top + z.bottom) / 2, innerHeight]; }, `#gradas .pose[data-id="${id}"]`); if (r[0] < 80 || r[0] > r[1] - 24) throw Error(id + ' no se ve: ' + r); await toca(`#gradas .pose[data-id="${id}"]`); marca(id); };
      await elige('tesla'); await espera(2.9); await elige('curie'); await espera(1.85);
      await desliza(null, await p.evaluate(() => Math.round(scrollY + document.querySelector('#gradas .pose[data-id="schrodinger"]').getBoundingClientRect().bottom - innerHeight + 10)), .7); await espera(.35); await elige('schrodinger'); await espera(.25); await desliza(null, 0, .75); await espera(2.2);
      await desliza(null, await p.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight)), 1.5); await espera(.7); await elige('kovalevskaya'); await espera(1.6); await desliza(null, 0, 1.3); await espera(2.2);
    },
  };
  await TOMAS[toma](); console.log(toma, n, JSON.stringify(MARCAS)); if (+parte === 0) fs.writeFileSync(path.join(__dirname, 'sucesos', toma + '.json'), JSON.stringify({ n, REG })); await b.close(); S.close();
})().catch(e => { console.log('FALLO', toma, e.message.split('\n')[0]); process.exit(1); });
