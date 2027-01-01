// La letra oscura sobre botones, papel y cartas se queda oscura aunque el navegador aclare toda la letra de la página y se salte los filtros.
// Lo mide en la foto de la pantalla, no en los estilos.
const { corre, CON_TODOS, PEOR } = require('./comun.js');

const ms = t => new Promise(ya => setTimeout(ya, t));
// Dónde hay letra sobre algo pintado y claro
const DONDE = () => {
  const raiz = [...document.querySelectorAll('dialog[open]')].pop() || document.querySelector('.pag:not([hidden])');
  const L = [];
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const e = w.currentNode.parentElement;
    const s = e.closest('[data-p]');
    if (!w.currentNode.data.trim() || !s || !/^(losa|papel|frente)/.test(s.dataset.p) || /noche|apagada/.test(s.dataset.p) || e.closest('.solo, .katex-mathml, :disabled') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = document.createRange();
    r.selectNodeContents(w.currentNode);
    for (const q of r.getClientRects()) if (q.width > 6 && q.top > 70 && q.bottom < innerHeight && q.left >= 0 && q.right <= innerWidth) L.push({ t: w.currentNode.data.trim().slice(0, 30), x: q.left, y: q.top, w: q.width, h: q.height });
  }
  return L;
};
// La parte más oscura de cada trozo de la foto: si la letra se ha aclarado, ahí solo queda el botón
const OSCURO = async ([foto, L]) => {
  const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + foto)).blob());
  const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height });
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  const k = im.width / innerWidth;
  return L.map(q => {
    const d = g.getImageData(q.x * k, q.y * k, Math.ceil(q.w * k), Math.ceil(q.h * k)).data;
    const v = [];
    for (let i = 0; i < d.length; i += 4) v.push((d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722) / 255);
    return { t: q.t, v: v.sort((a, b) => a - b)[Math.floor(v.length * 0.04)] };
  }).filter(q => q.v > 0.45);
};

corre({ colorScheme: 'dark', reducedMotion: 'reduce' }, async (W, ok) => {
  const casos = [
    ['El duelo', 'duelo', null],
    ['La carta', 'mecanica-1', () => document.querySelectorAll('.naipe')[3].click()],
    ['La carta con una ecuación', 'ecuaciones-1', () => document.querySelectorAll('.naipe')[2].click()],
    ['El examen', 'examen', () => document.getElementById('exEmpieza').click()],
    ['El gran salto', 'salto', () => document.getElementById('saLibre').click()],
    ['La ruleta', 'ruleta', null],
  ];
  for (const [nombre, hash, haz] of casos) {
    const p = await W.nueva(390, 844);
    await p.addInitScript(c => localStorage.setItem('eppur-1', JSON.stringify({ cielo: c })), CON_TODOS);
    await p.goto(`${W.u}#${hash}`);
    await p.addStyleTag({ content: PEOR });
    await ms(1200);
    if (haz) await p.evaluate(haz);
    await ms(1500);
    const L = await p.evaluate(DONDE);
    const mal = await p.evaluate(OSCURO, [(await p.screenshot()).toString('base64'), L]);
    ok(L.length > 0 && !mal.length, `${nombre}: la letra sobre lo claro sigue oscura (${L.length} trozos)`, mal);
    await p.context().close();
  }
});
