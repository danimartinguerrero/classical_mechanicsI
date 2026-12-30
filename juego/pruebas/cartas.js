// Las 288 cartas, una a una, en ordenador y en móvil: la cara, la vuelta con las dos versiones y la fórmula, y cómo quedan en la mesa después de vistas.
//   node cartas.js [baraja …]
const { corre, reparte } = require('./comun.js');

const MIDE = async id => {
  const mal = [];
  // lo que ocupa lo escrito, no su caja. En una fórmula, solo lo que se ve: lleva otra copia oculta para los lectores de pantalla
  const ocupa = e => {
    const R = [...e.querySelectorAll('.katex-html .base')].map(x => x.getBoundingClientRect());
    if (!R.length) {
      const letra = document.createRange();
      letra.selectNodeContents(e);
      return letra.getBoundingClientRect();
    }
    return { left: Math.min(...R.map(r => r.left)), right: Math.max(...R.map(r => r.right)), top: Math.min(...R.map(r => r.top)), bottom: Math.max(...R.map(r => r.bottom)) };
  };
  const espera = ms => new Promise(ya => setTimeout(ya, ms));
  const $ = i => document.getElementById(i);
  location.hash = '#' + id;
  await espera(200);
  if (document.documentElement.scrollWidth > innerWidth) mal.push('la mesa se sale de ancho');
  for (const [i, c] of MAZOS[id].entries()) {
    location.hash = `#${id}-${i + 1}`;
    await espera(50);
    if (!$('carta').open) {
      mal.push(c.t + ': no se abre');
      continue;
    }
    const cara = $('grande').getBoundingClientRect();
    const t = $('palabra');
    const r = ocupa(t);
    if (r.left < cara.left + 14 || r.right > cara.right - 14) mal.push(`${c.t}: no cabe en la cara de la carta (${Math.round(r.left - cara.left)} y ${Math.round(cara.right - r.right)} px a los lados)`);
    if (parseFloat(getComputedStyle(t).fontSize) < 15) mal.push(`${c.t}: en la cara queda a ${getComputedStyle(t).fontSize}`);
    $('grande').click();
    await espera(70);
    for (const version of ['mDiv', 'mEsp']) {
      $(version).click();
      const x = document.querySelector('.texto') || $('cuerpo');
      if (x.scrollWidth > x.clientWidth + 1) mal.push(`${c.t}: el texto se sale de ancho`);
      if (x.textContent.trim().length < 40) mal.push(`${c.t}: casi no hay texto`);
    }
    if (document.querySelector('.katex-error, .katex [style*="#cc0000"]')) mal.push(c.t + ': fórmula mal escrita');
    const f = $('formula');
    if (f && f.scrollWidth > f.clientWidth + 2) mal.push(c.t + ': la fórmula se sale de ancho');
    location.hash = '#' + id;
    await espera(40);
  }
  // la mesa con todas vistas
  G.cartas[id] = Object.fromEntries(MAZOS[id].map((_, i) => [i, i % 3]));
  location.hash = '#baraja';
  await espera(60);
  location.hash = '#' + id;
  await espera(200);
  for (const q of document.querySelectorAll('#tablero .naipe')) {
    const { t } = MAZOS[id][q.dataset.i];
    const n = q.querySelector('.n');
    if (!n) {
      mal.push(t + ': en la mesa no enseña su nombre');
      continue;
    }
    const caja = q.getBoundingClientRect();
    const r = ocupa(n);
    if (r.left < caja.left + 4 || r.right > caja.right - 4 || r.top < caja.top + 4 || r.bottom > caja.bottom - 4) mal.push(`${t}: en la mesa se sale de su carta (${[r.left - caja.left, caja.right - r.right, r.top - caja.top, caja.bottom - r.bottom].map(Math.round)} px alrededor)`);
  }
  return [MAZOS[id].length, mal];
};

corre({ reducedMotion: 'reduce' }, async (W, ok) => {
  const p = await W.nueva(300, 300);
  await p.goto(W.u);
  const barajas = await p.evaluate(() => Object.keys(MAZOS));
  await p.context().close();
  const pedidas = process.argv.slice(2);
  const tareas = barajas.filter(b => !pedidas.length || pedidas.includes(b)).flatMap(b => [[b, 1280, 800], [b, 360, 640]]);
  let n = 0;
  await reparte(4, tareas, async ([id, ancho, alto]) => {
    const p = await W.nueva(ancho, alto);
    await p.goto(W.u);
    await p.waitForSelector('.lista-ya');
    const [cartas, mal] = await p.evaluate(MIDE, id);
    n += cartas;
    const todo = [...new Set([...p.er, ...mal])];
    ok(!todo.length, `${id}, ${cartas} cartas a ${ancho} × ${alto}`, todo.slice(0, 12).join('\n          '));
    await p.context().close();
  });
  console.log(n, 'cartas abiertas');
});
