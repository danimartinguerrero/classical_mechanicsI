// Las perseidas, los logros, la máquina de cápsulas y el perfil: que se gane lo que toca y una sola vez, que salgan los dieciséis sin repetirse y que la partida viaje entera en su enlace.
//   node cielo.js
const { corre, aLaVez, LLEGAN } = require('./comun.js');

corre({}, async (W, ok) => {
  // guardado: la partida que se encuentra al llegar. Solo se pone la primera vez, para poder recargar
  const abre = async (h, guardado, { calma = true, ancho = 390, alto = 844 } = {}) => {
    const p = await W.nueva(ancho, alto, { hasTouch: true, isMobile: true, reducedMotion: calma ? 'reduce' : 'no-preference', permissions: ['clipboard-read', 'clipboard-write'] });
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message));
    if (guardado) await p.addInitScript(g => { if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify(g)); }, guardado);
    await p.goto(W.u + h);
    await p.waitForTimeout(1000);
    return p;
  };
  const va = async (p, h) => {
    await p.evaluate(h => { location.hash = h; }, h);
    await p.waitForTimeout(500);
  };
  const texto = (p, s) => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim());
  const saldo = p => p.evaluate(() => Cielo.saldo());
  const toca = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
  const guardada = p => p.evaluate(() => JSON.parse(localStorage.getItem('eppur-1')));

  const casos = {
    async primerDeseo() {
      const p = await abre('#', null, { calma: false });
      ok((await texto(p, '#fugaces .monedas')) === '50', 'se empieza con un deseo pagado', await texto(p, '#fugaces .monedas'));
      await va(p, '#cielo');
      await p.waitForTimeout(700);
      await p.click('#ciPide');
      let g = await guardada(p);
      ok(g.cielo.s.length === 1 && g.cielo.p === g.cielo.s[0] && (await saldo(p)) === 0, 'el deseo se decide y se guarda al pedirlo', g.cielo);
      await p.waitForTimeout(400);
      await p.reload(); // se va la página con la máquina girando
      await p.waitForTimeout(1500);
      ok((await texto(p, '#ciPide')) === 'Abrir la cápsula' && (await saldo(p)) === 0, 'si se corta a medias, la cápsula espera en la bandeja', await texto(p, '#ciPide'));
      await p.click('#ciPide');
      await p.waitForTimeout(2600);
      const id = g.cielo.s[0];
      ok((await p.evaluate(() => $('revela').open && $('reNombre').textContent)) === (await p.evaluate(id => SABIOS[id].n, id)), 'sale el que tocaba', id);
      await p.click('#reJuega');
      g = await guardada(p);
      ok(g.sab === id && !g.cielo.p, 'y ya se puede jugar con él', g.sab);
      await p.waitForTimeout(3600);
      ok((await saldo(p)) === 10 && (await p.$eval('#ciPide', b => b.disabled)), 'el logro del primer deseo da 10, y con 10 no se pide otro', await saldo(p));
      ok(!p.er.length, 'sin errores en la consola', p.er);
    },
    async todos() {
      const p = await abre('#cielo', { cielo: { v: 1, t: { a: 750 } } });
      const salen = [];
      for (let i = 0; i < 16; i++) {
        await p.click('#ciPide');
        salen.push(await p.evaluate(() => G.cielo.p));
        await p.waitForTimeout(60);
        await p.click('#ciPide');
        await p.click('#reCierra');
        await p.waitForTimeout(60);
      }
      ok(new Set(salen).size === 16 && [...salen].sort().join() === [...LLEGAN].sort().join(), 'dieciséis deseos, dieciséis personajes', salen);
      ok((await p.$eval('#ciPide', b => b.hidden)) && /Ya están todos/.test(await texto(p, '#ciDice')) && (await texto(p, '#ciVan')) === 'Los tienes a todos.', 'y la máquina se cierra', await texto(p, '#ciDice'));
      ok((await p.$$('#ciGradas [data-oculto]')).length === 0, 'ninguno queda en sombra');
    },
    async enSombra() {
      const p = await abre('#elenco', { sab: 'fourier', cielo: { v: 1, s: ['cauchy', 'nadie', 'cauchy'] } });
      ok((await p.evaluate(() => G.sab)) === 'einstein', 'quien no ha salido no juega, aunque lo diga la partida', await p.evaluate(() => G.sab));
      ok((await p.evaluate(() => G.cielo.s.join())) === 'cauchy', 'y de lo guardado solo vale lo que existe');
      await toca(p, '#gradas [data-id="fourier"]');
      await p.waitForTimeout(200);
      ok((await p.evaluate(() => G.sab)) === 'einstein' && (await texto(p, '#carnet h2')) === '¿?' && !/Fourier/.test(await texto(p, '#carnet')), 'su ficha da una pista, no el nombre', await texto(p, '#carnet'));
      await p.click('#carnet .botones a');
      await p.waitForTimeout(500);
      ok(await p.evaluate(() => pag === 'cielo'), 'y lleva a la máquina');
      await va(p, '#elenco');
      await toca(p, '#gradas [data-id="cauchy"]');
      await p.waitForTimeout(200);
      ok((await p.evaluate(() => G.sab)) === 'cauchy' && /Cauchy/.test(await texto(p, '#carnet h2')), 'el que sí ha salido se elige como los demás');
      await va(p, '#ruleta');
      for (let i = 0; i < 4; i++) await toca(p, '#ruMas');
      ok(await p.evaluate(() => G.ruAjustes.J.every(j => Cielo.tiene(j.sab))), 'en la ruleta, al azar solo salen los que se tienen', await p.evaluate(() => G.ruAjustes.J));
      await toca(p, '#ruJugadores .quien');
      await toca(p, '#ruElenco [data-id="galois"]');
      await p.waitForTimeout(150);
      ok(await p.$eval('#ruCarnet', f => [...f.querySelectorAll('.botones button')].every(b => !b.offsetParent)), 'y los demás no se pueden elegir');
    },
    async cartas() {
      const p = await abre('#mecanica-1', { cielo: { v: 1 } });
      const levanta = async i => {
        await va(p, '#mecanica-' + i);
        await toca(p, '.juicio [data-r="2"]');
        await p.waitForTimeout(250);
      };
      await levanta(1);
      ok((await saldo(p)) === 61, 'la primera carta da una, y 10 por el logro', await saldo(p));
      await levanta(2);
      await levanta(2);
      ok((await saldo(p)) === 62, 'cambiar de opinión en una carta no vuelve a pagar', await saldo(p));
      await p.evaluate(() => { G.cartas.mecanica = {}; graba(); });
      await levanta(1);
      ok((await saldo(p)) === 62, 'ni empezar de nuevo la baraja', await saldo(p));
    },
    async examen() {
      const p = await abre('#examen', { cielo: { v: 1 } });
      await p.evaluate(() => { $('exN').value = 10; $('exN').dispatchEvent(new Event('input')); $('exEmpieza').click(); });
      for (let i = 0; i < 10; i++) {
        await p.waitForSelector('#exPregunta .opcion:not([disabled])');
        await p.evaluate(() => [...document.querySelectorAll('#exPregunta .opcion')].find(x => x.dataset.k === '0').click());
        await p.waitForSelector('#exPie:not([hidden]) button');
        await toca(p, '#exPie button');
        await p.waitForTimeout(100);
      }
      await p.waitForSelector('#exNota:not([hidden])');
      // 50 de salida, 10 aciertos, 10 por la nota y los logros del primer examen (10), del 9 (30) y del 10 (50)
      ok((await saldo(p)) === 160, 'un diez con diez preguntas', await saldo(p));
      await p.waitForSelector('.caeAviso');
      ok(/El examen/.test(await texto(p, '.caeAviso')) && /\+20/.test(await texto(p, '.caeAviso')), 'y se avisa de lo ganado', await texto(p, '.caeAviso'));
    },
    async ruleta() {
      const p = await abre('#ruleta', { cielo: { v: 1 } });
      await toca(p, '#ruModo [data-v="equipo"]');
      await toca(p, '#ruRueda [data-v="segundo"]');
      await toca(p, '#ruEmpieza');
      await p.waitForTimeout(400);
      for (const k of ['mecanica', 'termodinamica', 'electronica', 'electromagnetismo']) {
        await p.evaluate(k => Ruleta._.cae(k), k);
        await p.waitForSelector('#ruPreg .opcion');
        await p.waitForTimeout(150);
        await p.evaluate(() => [...document.querySelectorAll('#ruPreg .opcion')].find(x => x.dataset.k === '0').click());
        await p.waitForTimeout(250);
        await toca(p, '#ruPie button');
        await p.waitForTimeout(200);
      }
      // 50, dos por cada uno de los cuatro medallones, terminar (10), ganarle a la calavera (30) y hacerlo a oscuras (50)
      ok((await saldo(p)) === 148, 'cuatro medallones y la calavera vencida', [await saldo(p), await texto(p, '#ruDice')]);
    },
    async salto() {
      const p = await abre('#salto', { cielo: { v: 1 } });
      await p.waitForFunction(() => typeof SALTO !== 'undefined');
      const [a, b] = await p.evaluate(() => {
        const r = Array(7).fill({ i: 0, k: 4, id: Object.keys(SALTO)[0] });
        const uno = () => { Cielo.gana.salto({ r, dia: true, sab: 'einstein', t: 700 }); return Cielo.saldo(); };
        return [uno(), uno()];
      });
      // 700 / 50 = 14, 10 del día y los logros de completarlo (10), kilonova (20), siete válidas (30), Próxima (40) y Andrómeda (70)
      ok(a === 50 + 24 + 170 && b === a + 24, 'un salto perfecto', [a, b]);
    },
    async loDeAntes() {
      const cartas = { mecanica: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i, 2])) };
      const p = await abre('#', { cartas, notas: { mecanica: 7 }, salto: { veces: 4, racha: 3, ult: 2, mejor: 430 } });
      // 30 cartas y los logros de la primera carta, el primer examen, el primer salto, Próxima Centauri y los tres días
      const s = await saldo(p);
      ok(s === 50 + 30 + 10 + 10 + 10 + 40 + 20 + ((await p.evaluate(() => MAZOS.mecanica.length)) === 30 ? 90 : 0), 'lo jugado antes de que existieran también cuenta', s);
      ok(/ya habías jugado/.test(await texto(p, '.caeAviso')), 'y se dice', await p.$eval('.caeAviso', e => e.textContent).catch(() => 'sin aviso'));
      await p.reload();
      await p.waitForTimeout(1000);
      ok((await saldo(p)) === s, 'pero una sola vez', await saldo(p));
    },
    async viaje() {
      const cartas = { mecanica: { 0: 2, 3: 1, 5: 0 }, algebra: { 1: 2 } };
      const p = await abre('#perfil', { sab: 'curie', cartas, notas: { mecanica: 8.5 }, salto: { veces: 2, racha: 2, ult: 3, mejor: 300, cob: 2, todos: { cob: 3 } }, cielo: { v: 1, t: { a: 120 }, s: ['galois', 'hooke'], l: { luz: 1 }, c: { no: 8.5, con: { curie: 1 } }, m: { mecanica: 3, algebra: 1 } } });
      await p.evaluate(() => Cielo.cobra());
      await p.fill('#peNombre', 'Ada <b>');
      ok((await guardada(p)).nombre === 'Ada <b>', 'el nombre se guarda al escribirlo');
      await p.click('#peLleva');
      await p.waitForTimeout(300);
      const enlace = await p.evaluate(() => navigator.clipboard.readText());
      ok(/^https:\/\/eppursicroa\.github\.io\/#partida=1[\w-]+$/.test(enlace) || /^http:\/\/localhost:\d+\/#partida=1[\w-]+$/.test(enlace), 'el enlace se copia', enlace);
      const h = '#partida=' + enlace.split('#partida=')[1];
      const suyo = await saldo(p);

      const q = await abre(h);
      ok((await q.evaluate(() => $('peTrae').open && $('peTraeT').textContent)) === 'La partida de Ada <b>' && (await q.evaluate(() => location.hash)) === '#perfil', 'al abrirlo en otro sitio, pregunta', await q.evaluate(() => location.hash));
      ok((await q.evaluate(() => Object.keys(G.cartas.mecanica).length)) === 0, 'y hasta que no se dice que sí no toca nada');
      await q.click('#peJunta');
      await q.waitForTimeout(300);
      const G2 = await guardada(q);
      const igual = JSON.stringify([G2.cartas.mecanica, G2.cartas.algebra, G2.notas, G2.sab, G2.nombre, [...G2.cielo.s].sort(), G2.salto.mejor, G2.salto.racha]);
      ok(igual === JSON.stringify([cartas.mecanica, cartas.algebra, { mecanica: 8.5 }, 'curie', 'Ada <b>', ['galois', 'hooke'], 300, 2]) && (await saldo(q)) === suyo, 'llega entera', [igual, await saldo(q), suyo]);
      ok(G2.salto.cob === 2 && G2.salto.todos?.cob === 3 && !G2.salto.esp?.cob, 'y con qué niveles del salto ya están pagados', G2.salto);
      ok((await texto(q, '#peDatos')).includes('8,5') && !(await q.$('#peDatos b b')), 'y el perfil la enseña', await texto(q, '#peDatos'));
      // se juega aquí y se vuelve a juntar: nada se cuenta dos veces
      await q.evaluate(() => { G.cartas.mecanica[9] = 2; Cielo.gana.carta(); });
      await q.fill('#pePega', enlace);
      await q.click('#peForma button');
      await q.click('#peJunta');
      await q.waitForTimeout(200);
      ok((await saldo(q)) === suyo + 1 && (await q.evaluate(() => G.cartas.mecanica[9])) === 2, 'juntarla dos veces no regala nada ni borra lo de aquí', [await saldo(q), suyo]);
      ok(!p.er.length && !q.er.length, 'sin errores en la consola', [...p.er, ...q.er]);
    },
    async enlacesMalos() {
      const p = await abre('#partida=1noesunapartida');
      ok(/no lleva ninguna partida/.test(await texto(p, '#peAviso')) && !(await p.evaluate(() => $('peTrae').open)), 'un enlace roto se dice', await texto(p, '#peAviso'));
      const R = await p.evaluate(async () => {
        const de = o => '0' + btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        const x = await Perfil._.lee(de({ v: 1, n: 'x'.repeat(99), s: 'constructor', c: { mecanica: '22x9' + '2'.repeat(500), __proto__: '222' }, no: { mecanica: 99, otra: 3 }, sa: { ult: 'hoy', racha: 50, mejor: 1e9, veces: 2 }, ci: { t: { a: -5, 'b c': 9, d: 1e12 }, s: ['fourier', 'einstein', 'x'], l: { luz: 1, trampa: 1 }, c: { pod: 'NaN', con: { curie: 1, x: 1 } }, m: { mecanica: 1e9 } } }));
        return { x, otra: await Perfil._.lee(de({ v: 2 })), nada: await Perfil._.lee('0' + 'A'.repeat(30000)), n: MAZOS.mecanica.length };
      });
      const { x, n } = R;
      ok(R.otra === null && R.nada === null, 'lo que no es una partida, ni se mira');
      ok(x.nombre.length === 20 && x.sab === 'einstein' && x.cartas.mecanica[0] === 2 && !(2 in x.cartas.mecanica) && Object.keys(x.cartas.mecanica).length === n - 2 && x.notas.mecanica === 10 && !('otra' in x.notas) && x.salto.racha === 2 && x.salto.mejor === 700 && JSON.stringify(x.cielo.t) === '{"a":0,"d":20000}' && x.cielo.s.join() === 'fourier' && Object.keys(x.cielo.l).join() === 'luz' && x.cielo.c.pod === 0 && Object.keys(x.cielo.c.con).join() === 'curie' && x.cielo.m.mecanica === n, 'y de una manipulada solo entra lo que tiene sentido', x);
    },
    async logros() {
      const p = await abre('#perfil', { cielo: { v: 1, l: { luz: 1, ex1: 1 } } });
      const [n, h] = await p.evaluate(() => [document.querySelectorAll('#peLogros li').length, document.querySelectorAll('#peLogros .hecho').length]);
      const T = await p.evaluate(() => ({ L: Cielo._.TODOS_.map(q => q[0]), n: Cielo._.TODOS_.map(q => q[1]), suma: Cielo._.TODOS_.reduce((s, q) => s + q[3], 0) }));
      ok(n === T.L.length && h === 2 && new Set(T.L).size === n && new Set(T.n).size === n, `${n} logros, sin repetir, por ${T.suma} perseidas`, [n, h]);
      ok((await texto(p, '#peVan')) === `2 de ${n}`, 'y el perfil lleva la cuenta', await texto(p, '#peVan'));
    },
  };
  await aLaVez(ok, casos);
});
