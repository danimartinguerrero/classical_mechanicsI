// Lo que comparten las pruebas: sirve el juego, abre el navegador, lleva la cuenta de lo que sale bien y guarda capturas si se le piden.
//   SITIO=carpeta   prueba la web ya montada con juego/app/monta.py, en vez de juego/
//   FOTOS=carpeta   guarda una captura de cada paso
const fs = require('fs');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const { chromium } = require('playwright');

const JUEGO = path.join(__dirname, '..');
const { SITIO, FOTOS } = process.env;
const TIPO = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
};

exports.JUEGO = JUEGO;
// Los que hay que conseguir, salgan de la máquina o vengan con un logro, y una partida que ya los tiene a todos
exports.LLEGAN = [...fs.readFileSync(path.join(JUEGO, 'bandas.js'), 'utf8').match(/const PISTAS = \{([^}]*)\}/)[1].matchAll(/^ {2}(\w+):/gm)].map(x => x[1]);
exports.CON_TODOS = { v: 2, k: exports.LLEGAN };
// Los de las colaboraciones se guardan aparte, en `ev`
exports.EVENTOS = Object.fromEntries(fs.readdirSync(path.join(JUEGO, 'eventos')).filter(f => !f.includes('-')).map(f => [f.slice(0, -3), [...fs.readFileSync(path.join(JUEGO, 'eventos', f), 'utf8').matchAll(/q: \[([^\]]*)\]/g)].flatMap(x => x[1].match(/\w+/g))]));
exports.EV_TODOS = Object.fromEntries(Object.entries(exports.EVENTOS).map(([k, s]) => [k, { s, p: {} }]));
exports.IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
exports.ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36';
exports.navegador = () => chromium.launch();

// Sirve una carpeta como lo haría una web. En marcha se pueden cambiar `dir` (sale una versión nueva) y `caida` (se va la conexión)
exports.sirve = async (dir, cache = 'no-store') => {
  const s = { dir, caida: false, pide: [] };
  const servidor = http.createServer((q, r) => {
    const ruta = decodeURIComponent(q.url.split('?')[0]);
    s.pide.push(ruta.slice(1));
    if (s.caida) return r.destroy();
    const f = path.join(s.dir, ruta.endsWith('/') ? ruta + 'index.html' : ruta);
    if (!f.startsWith(path.resolve(s.dir)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      const e = path.join(s.dir, '404.html');
      r.writeHead(404, { 'content-type': TIPO['.html'] });
      return r.end(fs.existsSync(e) ? fs.readFileSync(e) : '');
    }
    const tipo = TIPO[path.extname(f)] || 'application/octet-stream';
    const comprime = /javascript|css|html|json/.test(tipo);
    r.writeHead(200, { 'content-type': tipo, 'cache-control': cache, ...(comprime ? { 'content-encoding': 'gzip' } : {}) });
    r.end(comprime ? zlib.gzipSync(fs.readFileSync(f), { level: 1 }) : fs.readFileSync(f));
  });
  await new Promise(ya => servidor.listen(0, ya));
  s.u = `http://localhost:${servidor.address().port}/`;
  s.fin = () =>
    new Promise(ya => {
      servidor.closeAllConnections();
      servidor.close(ya);
    });
  return s;
};

// Una página que apunta sus errores en `er` y lo que pide a otras webs en `fuera`
exports.pagina = async contexto => {
  const p = await contexto.newPage();
  p.er = [];
  p.fuera = [];
  p.on('pageerror', e => p.er.push('PÁGINA ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  p.on('console', m => {
    if (['error', 'warning'].includes(m.type())) p.er.push(m.text());
  });
  p.on('request', q => {
    if (!/^(http:\/\/localhost|data:|blob:)/.test(q.url())) p.fuera.push(q.url());
  });
  return p;
};

exports.abre = async (opciones = {}) => {
  const s = await exports.sirve(SITIO ? path.resolve(SITIO) : JUEGO);
  const b = await chromium.launch();
  const nueva = async (ancho, alto, mas = {}) => {
    const c = await b.newContext({ viewport: { width: ancho, height: alto }, ...opciones, ...mas });
    // La versión de Claude pide KaTeX a cdnjs, que aquí puede estar cerrado: se le da la copia de app/libre/
    await c.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: path.join(JUEGO, 'app/libre/katex', r.request().url().split(/KaTeX\/[\d.]+\//)[1]) }));
    return exports.pagina(c);
  };
  const foto = async (p, nombre, o = {}) => {
    if (!FOTOS) return;
    fs.mkdirSync(FOTOS, { recursive: true });
    await p.screenshot({ path: path.join(FOTOS, nombre + '.png'), ...o });
  };
  const fin = async () => {
    await b.close();
    await s.fin();
  };
  return { u: s.u, s, b, nueva, foto, fin };
};

// El navegador más bruto: toda la letra y todo lo que se dibuja con ella sale clara, y los filtros no cuentan. Lo que lleva la tinta dentro no se entera
exports.PEOR = '*, *::before, *::after { color: #e8f4d4 !important; fill: #e8f4d4 !important; filter: none !important; }';

// Corre dentro de la página: la letra que va sobre algo pintado y claro (botones, papel, cartas) tiene que llevar la tinta dentro, y verse bien.
// Los móviles que oscurecen las webs por su cuenta aclaran la letra oscura y no ven que debajo hay un botón dorado. Lo explica estilo.css
exports.LETRAS = () => {
  const mal = new Set();
  const raiz = [...document.querySelectorAll('dialog[open]')].pop() || document.querySelector('.pag:not([hidden])');
  const luz = c => c.map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const num = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
  const tintas = {};
  for (const h of document.styleSheets) {
    try {
      for (const r of h.cssRules) if (r.overrideColors) tintas[`${r.name} ${r.fontFamily.replace(/"/g, '')}`] = num(r.overrideColors.replace(/^0 /, ''));
    } catch { /* la hoja de otra web no se deja leer */ }
  }
  const media = e => {
    const c = Object.assign(document.createElement('canvas'), { width: e._p.width, height: e._p.height });
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(e._p, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const m = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) for (let j = (n++, 0); j < 3; j++) m[j] += d[i + j];
    return m.map(v => v / n);
  };
  const medias = new Map();
  const mira = (e, texto, s = getComputedStyle(e)) => {
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.solo, .katex-mathml')) return;
    const fam = s.fontFamily.split(',')[0].replace(/"/g, '');
    const tinta = / Tinta$/.test(fam);
    for (let x = e; x && x !== raiz.parentElement; x = x.parentElement) {
      if (!x._p && +(getComputedStyle(x).backgroundColor.match(/[\d.]+/g)[3] ?? 1) > 0.5) {
        if (tinta) mal.add(`letra con tinta sobre un fondo de CSS: «${texto}»`);
        break; // con fondo de CSS no hay peligro: el navegador cambia las dos cosas
      }
      if (!x._p) continue;
      if (!x._p.width || !x.dataset.p) break;
      const que = `«${texto}» sobre ${x.dataset.p}`;
      if (!medias.has(x)) medias.set(x, media(x));
      const f = medias.get(x);
      if (tinta !== luz(f) > 0.2) mal.add(tinta ? `letra con tinta sobre algo oscuro: ${que}` : `letra sin tinta, que un móvil en modo oscuro aclararía: ${que}`);
      if (!tinta && texto.startsWith('icono ')) break; // una vida gastada o un candado van apagados a propósito
      const a = tinta ? 1 : +(s.color.match(/[\d.]+/g)[3] ?? 1);
      const c = tinta ? (s.fontPalette === 'normal' ? [29, 18, 51] : tintas[`${s.fontPalette} ${fam}`] || [29, 18, 51]) : num(s.color);
      const [m, n] = [luz(c.map((v, i) => v * a + f[i] * (1 - a))), luz(f)].sort((p, q) => q - p);
      if ((m + 0.05) / (n + 0.05) < 3) mal.add(`letra que no se lee (contraste ${((m + 0.05) / (n + 0.05)).toFixed(1)}): ${que}`);
      break;
    }
  };
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) if (w.currentNode.data.trim()) mira(w.currentNode.parentElement, w.currentNode.data.trim().slice(0, 24));
  for (const e of raiz.querySelectorAll('.ico.let')) mira(e, 'icono ' + (e.dataset.g.charCodeAt(0) - 0xE000));
  return [...mal];
};

// Lleva la cuenta: ok(bien, qué, detalle). El programa acaba con código 1 si algo sale mal
exports.cuenta = () => {
  let n = 0;
  let mal = 0;
  const ok = (bien, que, detalle = '') => {
    n++;
    if (!bien) mal++;
    console.log((bien ? 'bien  ' : 'MAL   ') + que + (bien || detalle === '' ? '' : '\n        → ' + (typeof detalle === 'string' ? detalle : JSON.stringify(detalle)).slice(0, 1200)));
  };
  const cierra = () => {
    console.log(mal ? `${mal} de ${n} mal` : `${n} de ${n} bien`);
    process.exitCode = mal ? 1 : 0;
  };
  return { ok, cierra };
};

// Una prueba entera: abre, comprueba y cierra aunque algo se corte a la mitad
exports.corre = async (opciones, prueba) => {
  const W = await exports.abre(opciones);
  const { ok, cierra } = exports.cuenta();
  try {
    await prueba(W, ok);
  } catch (e) {
    ok(false, 'se ha cortado', e.message);
  }
  await W.fin();
  cierra();
};

// Varias a la vez, y si una se corta las demás siguen
exports.aLaVez = (ok, casos) => Promise.all(Object.entries(casos).map(([k, f]) => f().catch(e => ok(false, k + ': se ha cortado', e.message))));

// Reparte una lista de tareas entre unas cuantas páginas
exports.reparte = (n, tareas, haz) => {
  const cola = [...tareas];
  return Promise.all(
    Array.from({ length: n }, async () => {
      while (cola.length) await haz(cola.shift());
    }),
  );
};
