// Las colaboraciones: que cada semana toque la que toca, que los pasos se cuenten, que encender a alguien no se pierda ni se cobre dos veces, y que el examen, el salto y el duelo de fuera no se mezclen con los de casa.
//   node eventos.js
const { corre, reparte, CON_TODOS, EVENTOS } = require('./comun.js');

corre({}, async (W, ok) => {
  const abre = async (h, guardado, { calma = true, ancho = 390, alto = 844, dia, zona } = {}) => {
    const p = await W.nueva(ancho, alto, { hasTouch: ancho < 1000, isMobile: ancho < 1000, reducedMotion: calma ? 'reduce' : 'no-preference', ...(zona ? { timezoneId: zona } : {}) });
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message));
    if (dia) await p.clock.setFixedTime(new Date(dia));
    await p.addInitScript(g => { if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify(g)); }, { sonido: false, ...guardado });
    await p.goto(W.u + h);
    await p.waitForTimeout(900);
    return p;
  };
  const texto = (p, s) => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim());
  const toca = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
  const guardada = p => p.evaluate(() => JSON.parse(localStorage.getItem('eppur-1')));
  // una partida con los tres pasos dados por alguien
  const listo = id => ({ apagon: { s: [], p: { [id + 0]: 9999, [id + 1]: 9999, [id + 2]: 15 } } });
  const T = EVENTOS.apagon;

  const casos = {
    async calendario() {
      const p = await abre('#evento', {}, { dia: '2026-12-31T12:00:00' });
      const R = {};
      for (const d of ['2026-12-28T00:01', '2027-01-03T23:59', '2027-01-04T00:01', '2027-01-11T09:00', '2027-01-18T09:00', '2027-01-24T23:00', '2027-01-25T00:01', '2027-03-28T12:00', '2027-10-31T12:00', '2028-02-29T12:00']) {
        await p.clock.setFixedTime(new Date(d));
        R[d] = await p.evaluate(() => {
          Eventos._.pinta();
          return [Eventos.ahora().q[0], $('evDice').querySelector('b').textContent, new Date().getDay()];
        });
      }
      const son = Object.values(R).slice(0, 7).map(x => x[0]).join();
      ok(son === [T[0], T[0], T[4], T[8], T[12], T[12], T[0]].join(), 'los cuatro cambian cada lunes a medianoche, y a las cuatro semanas vuelven a empezar', R);
      ok(Object.values(R).every(([, t, d]) => t === (d === 0 ? 'Hoy es el último día.' : `Quedan ${8 - d} días.`)), 'y se dice cuántos días quedan, también con el cambio de hora', R);
    },
    async husos() {
      const R = [];
      for (const zona of ['America/Los_Angeles', 'Pacific/Auckland']) {
        const p = await abre('#evento', {}, { dia: '2027-01-04T10:30:00Z', zona });
        R.push(await p.evaluate(() => [new Date().getDay(), Eventos.ahora().q[0], $('evDice').querySelector('b').textContent]));
        await p.context().close();
      }
      ok(R.every(([d, q, t]) => d === 1 && q === T[4] && t === 'Quedan 7 días.'), 'la semana va con la hora de cada uno', R);
    },
    // cada uno de los pasos de cada personaje: lo que no vale no cuenta, y jugando se llega
    async pasos() {
      const p = await abre('#salto', {}, { dia: '2027-01-04T12:00:00' });
      await p.waitForFunction(() => typeof SALTO !== 'undefined');
      const R = await p.evaluate(async () => {
        const mal = [], E = Eventos._, e = E.L.apagon;
        const DE = Object.keys(SALTO), r = (id, k) => ({ id, i: SALTO[id].r.findIndex(q => q.k === k), k, p: [0, 40, 60, 80, 100][k] });
        const NADA = {
          examen: [{ a: 0, red: 0, T: 10, tema: 'apagon', seg: 0, usos: 0 }],
          ruleta: [{ med: 0, usos: 0 }],
          salto: [{ r: Array(7).fill({ id: DE[0], i: null, k: null, p: 0 }), dia: 0, t: 0, ev: null, usos: 0 }],
          gana: [{ g: -1 }],
        };
        const TODO = {
          examen: { a: 10, red: 10, T: 10, tema: 'apagon', seg: 10, usos: 1 },
          ruleta: { med: 6, usos: 1 },
          salto: { r: Array(7).fill(r('tormenta', 4)), dia: 1, t: 700, ev: 'apagon', usos: 1 },
          duelo: { n: 9, mejor: 5, L: ['tormenta'], r: [[1, 2, 3, 4, 5]] },
          gana: { g: 1 },
          carta: { id: 'mecanica' },
          dia: {},
        };
        for (const [k, t] of e.tandas.entries()) {
          // se pasa a la semana de cada tanda moviendo el reloj del juego
          const D = Date;
          let falta = (k - 1) * 7 * 864e5;
          window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [D.now() + falta])); } static now() { return D.now() + falta; } };
          if (Eventos.ahora().k !== k) mal.push(`no se llega a la tanda ${k}`);
          for (const id of t.q) {
            // jugar mal, como mucho, cuenta como haber jugado
            G.ev = {};
            for (const [m, L] of Object.entries(NADA)) for (const d of L) Eventos.pasa(m, d);
            E.pasos(id).forEach(([q, , en, f], j) => { if (E.lleva(id, j) && !/Termina|Juega/.test(q)) mal.push(`${id}: «${q}» ha contado con una partida en blanco`); });
            // cada paso se completa, y no antes de tiempo
            E.pasos(id).forEach(([q, n, en], j) => {
              G.ev = {};
              const M = [].concat(en);
              if (/^Haz el salto/.test(q)) {
                // el del día cuenta una vez al día
                for (let v = 0; v < n; v++, falta += 864e5) {
                  Eventos.pasa('salto', TODO.salto);
                  Eventos.pasa('salto', TODO.salto);
                  if (E.lleva(id, j) !== v + 1) mal.push(`${id}: «${q}» lleva ${E.lleva(id, j)} el día ${v + 1}`);
                }
                falta -= n * 864e5;
                return;
              }
              let v = 0;
              for (; v < 80 && E.lleva(id, j) < n; v++) Eventos.pasa(M[v % M.length], TODO[M[v % M.length]]);
              if (E.lleva(id, j) < n) mal.push(`${id}: «${q}» no se completa`);
              if (v > n) mal.push(`${id}: «${q}» pide ${n} y ha hecho falta jugar ${v}`);
            });
            // y los de otra semana no suman
            G.ev = {};
            for (const [m, d] of Object.entries(TODO)) Eventos.pasa(m, d);
            for (const x of Object.keys(e.sabios).filter(x => !t.q.includes(x))) if ([0, 1, 2].some(j => E.lleva(x, j))) mal.push(`${x} suma sin ser su semana`);
          }
          window.Date = D;
        }
        return { mal, n: Object.keys(e.sabios).length * 3 };
      });
      ok(!R.mal.length, `los ${R.n} pasos se pueden dar, cuentan lo que dicen y solo en su semana`, R.mal);
    },
    async enciende() {
      const id = T[0];
      const p = await abre('#evento', { ev: listo(id), cielo: { v: 2 } }, { dia: '2026-12-31T12:00:00' });
      const antes = await p.evaluate(() => Cielo.saldo());
      ok((await p.$$('#evCarnet .pasos .hecho')).length === 3 && !(await p.$eval('#evCarnet .botones .losa', b => b.disabled)), 'con los tres pasos dados, se puede encender', await texto(p, '#evCarnet'));
      await toca(p, '#evCarnet .botones .losa');
      let g = await guardada(p);
      ok(g.ev.apagon.s.join() === id, 'se guarda antes de enseñarlo', g.ev);
      await p.waitForTimeout(700);
      ok((await p.evaluate(() => $('revela').open && $('reNombre').textContent)) === (await p.evaluate(id => SABIOS[id].n, id)), 'y se enseña');
      await p.reload();
      await p.waitForTimeout(900);
      g = await guardada(p);
      ok(g.ev.apagon.s.join() === id && (await p.evaluate(() => Cielo.saldo())) === antes + 20, 'da veinte perseidas, y al volver a entrar no da más', [antes, await p.evaluate(() => Cielo.saldo())]);
      await p.evaluate(id => Eventos._.despierta(id), id);
      ok((await guardada(p)).ev.apagon.s.length === 1 && (await p.evaluate(() => Cielo.saldo())) === antes + 20, 'no se enciende dos veces');
      await p.evaluate(id => Eventos._.elige(id), id);
      ok(/^Jugar con/.test(await texto(p, '#evCarnet .botones .losa')), 'y ya se puede jugar con él', await texto(p, '#evCarnet .botones'));
      await toca(p, '#evCarnet .botones .losa');
      ok((await guardada(p)).sab === id, 'jugar con él');
      await p.evaluate(id => Eventos._.despierta(id), T[1]);
      ok((await guardada(p)).ev.apagon.s.length === 1, 'a quien le faltan pasos no se le enciende');
    },
    async premios() {
      const ev = { apagon: { s: T.slice(0, 3).concat(T.slice(4)), p: listo(T[3]).apagon.p } };
      const p = await abre('#evento', { ev, cielo: { v: 2 } }, { dia: '2026-12-31T12:00:00' });
      const S = () => p.evaluate(() => ['perseida', 'prisma', 'eclipse'].map(m => Cielo.saldo(m === 'perseida' ? undefined : m)));
      const a = await S();
      const b = await p.evaluate(id => (Eventos._.despierta(id), ['perseida', 'prisma', 'eclipse'].map(m => Cielo.saldo(m === 'perseida' ? undefined : m))), T[3]);
      ok(b[0] - a[0] >= 20 && b[1] - a[1] === 1 && b[2] - a[2] === 1, 'la tanda completa da un prisma, y tenerlos a todos, un eclipse, y se paga en el momento', [a, b]);
      ok((await p.evaluate(() => Cielo.cuantos())) === 8, 'pero no cuentan para reunir a los sesenta y cuatro');
    },
    async animada() {
      const id = T[1];
      const p = await abre('#evento', { ev: listo(id), cielo: CON_TODOS }, { calma: false });
      await p.evaluate(id => { G.ev.apagon.p = { [id + 0]: 9999, [id + 1]: 9999, [id + 2]: 15 }; Eventos._.elige(id); }, id);
      await p.evaluate(id => Eventos._.despierta(id), id);
      await p.waitForTimeout(1500);
      ok(await p.evaluate(() => $('revela').open && $('reNombre').closest('[hidden], .solo, dialog') !== null), 'la dinamo gira antes de enseñar a nadie');
      await p.waitForTimeout(4300);
      ok((await p.evaluate(() => $('reNombre').textContent)) === (await p.evaluate(id => SABIOS[id].n, id)) && (await p.evaluate(() => $('reNombre').getBoundingClientRect().height > 0 && getComputedStyle($('reNombre').parentElement).opacity !== '0')), 'y con la bombilla encendida, sale el nombre');
      ok(!p.er.length, 'sin errores al encender', p.er);
    },
    async examen() {
      const p = await abre('#evento', {}, { dia: '2026-12-31T12:00:00' });
      await toca(p, '#evModos button');
      await p.waitForTimeout(500);
      ok(await p.evaluate(() => pag === 'examen' && document.querySelector('#exTemas [aria-pressed="true"]').dataset.t === 'apagon'), 'el cartel del examen lleva al del apagón');
      const R = await p.evaluate(() => {
        const mal = [], k = { tema: 'apagon', n: 10, op: 5, niv: 0, resta: true };
        for (let s = 0; s < 131072; s += 4099) { const d = Examen.descifra ? Examen.descifra(Examen.cifra(k, s)) : null; if (d && (d.s !== s || JSON.stringify(d.k) !== JSON.stringify(k))) mal.push(d); }
        return { mal, cod: Examen.cifra(k, 77) };
      });
      await p.fill('#exClave', R.cod);
      await toca(p, '#exCodigo button');
      await p.waitForTimeout(400);
      ok(!R.mal.length && (await p.evaluate(() => Pregunta.viva && document.querySelector('#exPregunta .de').textContent.includes('El gran apagón'))), 'su código se puede pasar a otro', R);
      await p.evaluate(() => { G.medio = null; Examen.entra(); $('exClave').value = Examen.cifra({ tema: 'azar', n: 40, op: 4, niv: 0, resta: false }, 5); $('exCodigo').requestSubmit(); });
      await p.waitForTimeout(300);
      await p.evaluate(() => Pregunta.viva.B.find(b => b.dataset.k === '0').click());
      ok((await guardada(p)).medio.L.every(([id]) => id !== 'apagon'), 'y sus preguntas no se cuelan en el examen de casa');
      ok(!p.er.length, 'sin errores en el examen', p.er);
    },
    async salto() {
      const p = await abre('#evento', {}, { dia: '2026-12-31T12:00:00' });
      await p.evaluate(() => document.querySelectorAll('#evModos button')[1].click());
      await p.waitForTimeout(700);
      await p.evaluate(() => { const b = $('saEmpieza'); if (!$('saEntrada').hidden) b.click(); });
      await p.waitForTimeout(300);
      const L = await p.evaluate(() => Salto.X && [Salto.X.c.t, Eventos.temas('apagon').map(k => SALTO[k].t)]);
      ok(L && L[1].includes(L[0]), 'el salto del apagón pregunta por sus categorías', L);
      ok(!p.er.length, 'sin errores en el salto', p.er);
    },
    async duelo() {
      const p = await abre('#evento', {}, { dia: '2026-12-31T12:00:00' });
      await p.evaluate(() => document.querySelectorAll('#evModos button')[2].click());
      await p.waitForTimeout(700);
      const R = await p.evaluate(() => ({ pag, L: G.duelo?.aj?.L, T: Eventos.temas('apagon') }));
      ok(R.pag === 'duelo' && (R.L || []).every(k => R.T.includes(k)) && R.L?.length, 'el duelo se abre con un tema del apagón', R);
      ok(!p.er.length, 'sin errores en el duelo', p.er);
    },
    async viaja() {
      const p = await abre('#perfil', { ev: { apagon: { s: [T[2]], p: { [T[0] + 0]: 1, [T[0] + 1]: 6 } } }, cielo: { v: 2 }, sab: T[2], nombre: 'Croac' });
      const s = await p.evaluate(() => Perfil._.empaqueta());
      const q = await abre('#', { ev: { apagon: { s: [T[5]], p: { [T[0] + 1]: 9 } } }, cielo: { v: 2 } });
      const R = await q.evaluate(async s => {
        const P = await Perfil._.lee(s);
        Perfil._.junta(P);
        return { s: G.ev.apagon.s, p: G.ev.apagon.p, sab: G.sab };
      }, s);
      ok([...R.s].sort().join() === [T[2], T[5]].sort().join() && R.p[T[0] + 0] === 1 && R.p[T[0] + 1] === 9, 'los encendidos y sus piezas viajan con la partida, y se junta lo mejor de las dos', R);
      const malo = await q.evaluate(() => Eventos.lee({ apagon: { s: ['newton', 'nadie', 7], p: { nadie0: 5, __proto__: 3 }, d: 1e12 }, otra: { s: ['x'] } }));
      ok(malo.apagon.s.length === 0 && !Object.keys(malo.apagon.p).length && !malo.otra, 'y de una partida manipulada no entra nada raro', malo);
    },
    async pantallas() {
      const mal = [];
      for (const [ancho, alto] of [[320, 568], [390, 844], [740, 360], [1280, 800]]) {
        const p = await abre('#evento', { ev: { apagon: { s: [T[1]], p: {} } } }, { ancho, alto, dia: '2026-12-31T12:00:00' });
        for (const id of T) {
          const R = await p.evaluate(id => {
            Eventos._.elige(id);
            const W = document.documentElement.clientWidth, M = [];
            if (document.documentElement.scrollWidth > W) M.push('la página se sale a lo ancho');
            for (const e of document.querySelectorAll('#evento :is(button, h1, h2, h3, p, b, span, small)')) {
              if (!e.offsetParent || e.closest('.solo') || e.classList.contains('solo') || e.classList.contains('barra')) continue;
              const r = e.getBoundingClientRect();
              if (r.right > W + 1 || r.left < -1) M.push(`«${e.textContent.slice(0, 30)}» se sale`);
              if (e.tagName === 'BUTTON' && !e.classList.contains('pose') && e.scrollWidth > e.clientWidth + 1) M.push(`no cabe «${e.textContent.slice(0, 30)}»`);
            }
            return [...new Set(M)];
          }, id);
          if (R.length) mal.push([ancho, id, ...R]);
        }
        await W.foto(p, `evento-${ancho}`, { fullPage: true });
        if (p.er.length) mal.push([ancho, p.er]);
        await p.context().close();
      }
      ok(!mal.length, 'la página de la semana cabe en cuatro pantallas, con cualquiera de los dieciséis', mal);
    },
  };
  await reparte(4, Object.entries(casos), ([k, f]) => f().catch(e => ok(false, k + ': se ha cortado', e.message)));
});
