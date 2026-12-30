// Las 64 fichas, tal como se ven al elegir personaje, y lo que enseña cada poder en El gran salto: que nada se corte y que siempre se pueda escribir la respuesta.
//   node personajes.js
const { corre, reparte, CON_TODOS } = require('./comun.js');

const FICHAS = async () => {
  const mal = [];
  const F = document.getElementById('carnet');
  for (const b of document.querySelectorAll('#gradas .pose')) {
    const id = b.dataset.id;
    const di = x => mal.push(`${id}: ${x}`);
    b.click();
    await new Promise(ya => setTimeout(ya, 12));
    const caja = F.getBoundingClientRect();
    if (F.querySelector('h2').textContent.replace('\u2060', '') !== SABIOS[id].n) di('la ficha no es la suya');
    if (F.querySelector('.katex-error, .katex [style*="#cc0000"]')) di('fórmula mal escrita');
    const f = F.querySelector('.formu');
    if (f.offsetParent && f.scrollWidth > f.clientWidth + 1) di('la fórmula no cabe');
    if (f.offsetParent && parseFloat(getComputedStyle(f).fontSize) < 13) di('la fórmula queda en ' + getComputedStyle(f).fontSize);
    for (const e of F.querySelectorAll('h2, p, button')) {
      if (!e.offsetParent) continue; // en pantallas bajas, la ficha enseña menos
      const r = e.getBoundingClientRect();
      if (r.left < caja.left || r.right > caja.right + 0.5 || e.scrollWidth > e.clientWidth + 1) di(`se corta «${e.textContent.slice(0, 40)}»`);
    }
    const nombre = b.querySelector('span');
    if (nombre.scrollWidth > nombre.clientWidth + 1) di('su nombre no cabe en la grada');
  }
  return mal;
};

const DONES = async quienes => {
  const mal = [];
  const ms = t => new Promise(ya => setTimeout(ya, t));
  for (const id of quienes) {
    const di = x => mal.push(`${id}: ${x}`);
    G.sab = id;
    const azar = Math.random;
    Math.random = dado(11 + id.length);
    document.getElementById('saLibre').click();
    await ms(220);
    document.getElementById('saPoder').click();
    await ms(380);
    Math.random = azar;
    for (const e of document.querySelectorAll('#saTarjeta *')) {
      if (!e.offsetParent || e.closest('.katex, .sab') || (e.children.length && !e.matches('button'))) continue;
      const r = e.getBoundingClientRect();
      if (r.width && (r.right > innerWidth + 1 || r.left < -1)) di(`se sale «${e.textContent.slice(0, 30)}»`);
      if (e.tagName !== 'INPUT' && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') di(`se corta «${e.textContent.slice(0, 30)}»`);
    }
    const f = document.getElementById('saForma');
    const r = f.getBoundingClientRect();
    if (f.offsetParent && r.bottom > innerHeight + 1) di(`la casilla queda fuera de la pantalla (${Math.round(r.bottom)} de ${innerHeight})`);
  }
  return mal;
};

corre({ reducedMotion: 'reduce' }, async (W, ok) => {
  const movil = a => ({ hasTouch: a < 900, isMobile: a < 900 });
  const abre = async (h, a, b) => {
    const p = await W.nueva(a, b, movil(a));
    await p.addInitScript(cielo => localStorage.setItem('eppur-1', JSON.stringify({ sab: 'einstein', sonido: false, cielo })), CON_TODOS);
    await p.goto(W.u + h);
    await p.waitForTimeout(900);
    return p;
  };
  const tareas = [
    ...[[360, 640], [390, 844], [1280, 800]].map(t => ['fichas', ...t]),
    ...[[360, 640], [844, 390], [1280, 800]].flatMap(t => [0, 1].map(q => ['dones', ...t, q])),
  ];
  await reparte(4, tareas, async ([que, a, b, q]) => {
    const p = await abre(que === 'fichas' ? '#elenco' : '#salto', a, b);
    const todos = await p.evaluate(() => Object.keys(SABIOS));
    const mal = que === 'fichas' ? await p.evaluate(FICHAS) : await p.evaluate(DONES, todos.filter((_, i) => i % 2 === q));
    ok(!mal.length && !p.er.length, que === 'fichas' ? `las ${todos.length} fichas a ${a} × ${b}` : `lo que enseñan en el salto, a ${a} × ${b} (${q + 1} de 2)`, [...p.er, ...new Set(mal)].join('\n          '));
    await p.context().close();
  });
});
