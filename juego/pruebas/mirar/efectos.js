// La animación de cada poder, congelada en varios momentos y puesta en una hoja: para verla sin tener que cazarla en marcha.
//   node mirar/efectos.js examen einstein,wu               deja efectos-examen.png en la carpeta donde se ejecuta
//   node mirar/efectos.js salto wu 8 390x844               cuántos momentos y tamaño de la pantalla
//   node mirar/efectos.js examen hawking 6 390x844 breve   la animación corta, la que sale cuando el poder sigue activo
const { abre, CON_TODOS } = require('../comun.js');

const [modo = 'examen', quienes = 'einstein', n = '6', tamano = '390x844', extra = ''] = process.argv.slice(2);
const [ancho, alto] = tamano.split('x').map(Number);

// Dentro de la página: pone el modo en marcha y deja __lanza(personaje) y __va(segundo), con el reloj de los efectos parado
const PREPARA = async ([modo, extra]) => {
  const ms = t => new Promise(ya => setTimeout(ya, t));
  const $ = i => document.getElementById(i);
  Math.random = dado(11);
  if (modo === 'examen') $('exEmpieza').click();
  if (modo === 'salto') $('saLibre').click();
  if (modo === 'ruleta') {
    G.ruAjustes = { modo: 'contra', J: [{ sab: 'einstein', nom: 'Ana' }, { sab: 'newton', nom: 'Bea' }], meta: 7, niv: 0 };
    Ruleta.entra();
    await ms(80);
    $('ruEmpieza').click();
  }
  await ms(modo === 'salto' ? 1500 : 900);
  window.__T = 0;
  const reloj = () => window.__T;
  reloj.falso = true;
  Efecto.ahora = reloj;
  const breve = /breve/.test(extra);
  window.__lanza = sab => {
    Efecto.corta();
    window.__T = 0;
    const o = { corte: !/sincorte/.test(extra), breve };
    if (modo === 'examen') {
      const P = Pregunta.viva;
      for (const q of P.B) {
        q.disabled = false;
        q.classList.remove('fuera');
        Pincel.pinta(q, 'losa');
      }
      const buena = P.B.find(q => q.dataset.k === '0');
      const malas = P.B.filter(q => q !== buena);
      const deUna = breve ? 1 : 0;
      // cuántas respuestas falsas se lleva cada cual
      const quita = { newton: 1, kepler: 1, noether: 1, joule: 1, fermi: 1, rutherford: 1, planck: deUna, hawking: deUna, einstein: deUna, carnot: deUna, curie: 2, tesla: 2, lorentz: 2, maxwell: 2, gibbs: 2, faraday: 2, wu: 2, heisenberg: 2, gauss: 2, arquimedes: 2, dirac: 3, frankenstein: 3, jekyll: 1, rappaccini: 2, nemo: 2, micromegas: 2, viajero: 2, sara: 1 }[sab] || 0;
      const todas = ['bernoulli', 'oppenheimer'].includes(sab);
      Object.assign(o, {
        Q: P.caja.querySelector('.enunciado'),
        O: P.B,
        T: todas ? P.B : malas.slice(0, quita),
        E: { faraday: [buena, malas[2]], dirac: [buena], kovalevskaya: [buena], gauss: [buena, malas[2]], coulomb: [P.B[0], P.B[2]], arquimedes: [malas[2], buena], born: P.B, boltzmann: P.B, payne: P.B, higgs: P.B }[sab] || [],
        si: true,
        a: P.B[0],
        d: 2,
        peso: 1,
        p: P.B.map((q, i) => ({ q, v: [0.56, 0.24, 0.13, 0.07][i] })),
        n: [58, 22, 13, 7],
        L: [0.1, 0.2, 0.33, 0.47, 0.62, 0.74, 0.9],
        sube: !/baja/.test(extra),
      });
      o.da = i => { if (!todas) Pregunta.fuera(o.T[i]); };
    }
    if (modo === 'salto')
      Object.assign(o, { Q: $('saTarjeta'), C: $('saReloj'), I: $('saForma'), O: [], T: [], salto: true, nombres: ['Efecto Zeeman', 'Rotacional', 'Momento angular', 'Número de Reynolds', 'Entropía', 'Efecto Casimir'], manzanas: 3, letra: 'M', traga: true, sube: true });
    if (modo === 'ruleta') {
      const r = $('plaza').getBoundingClientRect();
      Object.assign(o, { O: [], T: [], rueda: { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, R: r.width * 0.4 } });
    }
    Efecto.lanza(sab, o);
  };
  // avanza de cuarenta en cuarenta cuadros por segundo, como en marcha
  window.__va = t => {
    while (window.__T < t - 1e-6 && Efecto.vivos.size) {
      window.__T = Math.min(t, window.__T + 1 / 40);
      for (const s of [...Efecto.vivos]) s.paso();
    }
  };
  window.__dura = () => [...Efecto.vivos].map(s => s.d)[0] ?? 2;
};

(async () => {
  const W = await abre();
  const p = await W.nueva(ancho, alto);
  await p.addInitScript(cielo => localStorage.setItem('eppur-1', JSON.stringify({ sab: 'einstein', sonido: false, cielo })), CON_TODOS);
  await p.goto(`${W.u}#${modo}`);
  await p.waitForTimeout(700);
  await p.evaluate(PREPARA, [modo, extra]);
  const filas = [];
  const corte = /sincorte/.test(extra) ? 0 : 1.02; // lo que dura la presentación del personaje
  for (const sab of quienes.split(',')) {
    await p.evaluate(s => __lanza(s), sab);
    await p.evaluate(t => __va(t), corte + 0.05);
    const dura = await p.evaluate(() => __dura());
    const momentos = [...(corte ? [0.62] : []), ...Array.from({ length: +n }, (_, i) => corte + (dura * (i + 0.75)) / +n)];
    await p.evaluate(s => __lanza(s), sab);
    const fila = [];
    for (const t of momentos) {
      await p.evaluate(t => __va(t), t);
      fila.push([`${sab} ${t.toFixed(2)} s`, (await p.screenshot()).toString('base64')]);
    }
    filas.push(fila);
  }
  if (p.er.length) console.log([...new Set(p.er)].slice(0, 12).join('\n'));
  const h = await W.nueva(filas[0].length * (ancho + 6), 600);
  await h.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${filas[0].length},${ancho}px);gap:6px;font:14px sans-serif;color:#fff">${filas.flat().map(([t, f]) => `<div>${t}<img style="display:block" src="data:image/png;base64,${f}"></div>`).join('')}`);
  await h.screenshot({ path: `efectos-${modo}.png`, fullPage: true });
  console.log(`efectos-${modo}.png`);
  await W.fin();
})();
