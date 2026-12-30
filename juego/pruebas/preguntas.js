// Todas las preguntas de test con cinco opciones, en móvil y en ordenador: fórmulas mal escritas, cosas que se salen y letra pequeña.
//   node preguntas.js
const { corre, reparte } = require('./comun.js');

const MIDE = async tema => {
  const caja = document.getElementById('exPregunta');
  const pie = document.getElementById('exPie');
  document.getElementById('exAjustes').hidden = true;
  document.getElementById('exCurso').hidden = false;
  const mal = [];
  for (const [i, p] of PREGUNTAS[tema].entries()) {
    const di = x => mal.push(`${i + 1}. ${x} · ${p.q.slice(0, 70)}`);
    Pregunta.pon(caja, { id: tema, p, n: 5, r: dado(i + 1), pie, sigue: 'Siguiente', fin() {}, avanza() {} });
    if (caja.querySelector('.katex-error, .katex [style*="#cc0000"]')) di('fórmula mal escrita');
    for (const e of caja.querySelectorAll('.opcion, .enunciado, .opcion > span, .enunciado h2')) if (e.scrollWidth > e.clientWidth + 3) di(`se sale de ancho (${e.scrollWidth} en ${e.clientWidth})`);
    for (const e of caja.querySelectorAll('.opcion')) {
      const x = e.getBoundingClientRect();
      for (const k of e.querySelectorAll('.katex')) {
        const y = k.getBoundingClientRect();
        if (y.right > x.right - 4 || y.top < x.top + 2 || y.bottom > x.bottom - 2) di('una fórmula se sale de su opción');
      }
    }
    if (Math.min(...[...caja.querySelectorAll('.opcion > span')].map(e => parseFloat(getComputedStyle(e).fontSize))) < 15) di('letra de menos de 15 px');
    Pregunta.responde(1);
    await 0;
    if (pie.querySelector('.katex-error, .katex [style*="#cc0000"]')) di('fórmula mal escrita en la explicación');
    if (pie.scrollWidth > pie.clientWidth + 1) di('la explicación se sale de ancho');
  }
  return [PREGUNTAS[tema].length, mal];
};

corre({ reducedMotion: 'reduce' }, async (W, ok) => {
  const q = await W.nueva(360, 740);
  await q.goto(W.u);
  const temas = await q.evaluate(() => BARAJAS.map(b => b.id));
  await q.context().close();
  let n = 0;
  await reparte(4, temas.flatMap(t => [[t, 360, 740], [t, 1280, 800]]), async ([t, ancho, alto]) => {
    const p = await W.nueva(ancho, alto, { hasTouch: ancho < 800, isMobile: ancho < 800 });
    await p.goto(W.u + '#examen');
    await p.waitForFunction(() => typeof PREGUNTAS !== 'undefined' && typeof katex !== 'undefined');
    await p.evaluate(() => Promise.all(['24px "Jersey 25"', '20px "Alegreya Sans"', '20px KaTeX_Main', 'italic 20px KaTeX_Math'].map(f => document.fonts.load(f, 'aΣ'))));
    const [cuantas, mal] = await p.evaluate(MIDE, t);
    n += cuantas;
    ok(!mal.length && !p.er.length, `${t}, ${cuantas} preguntas a ${ancho} × ${alto}`, [...p.er, ...mal].slice(0, 12).join('\n          '));
    await p.context().close();
  });
  console.log(n / 2, 'preguntas');
});
