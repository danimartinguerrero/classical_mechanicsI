// Las tres monedas, los logros, la máquina de cápsulas y el perfil: que se gane lo que toca y una sola vez, que cada deseo saque a quien puede sacar sin repetir a nadie, que las partidas de antes conserven a los suyos y que la partida viaje entera en su enlace.
//   node cielo.js
const { corre, reparte, LLEGAN, CON_TODOS, EVENTOS } = require('./comun.js');

corre({}, async (W, ok) => {
  // guardado: la partida que se encuentra al llegar. Solo se pone la primera vez, para poder recargar
  const abre = async (h, guardado, { calma = true, ancho = 390, alto = 844 } = {}) => {
    const p = await W.nueva(ancho, alto, { hasTouch: true, isMobile: true, reducedMotion: calma ? 'reduce' : 'no-preference', permissions: ['clipboard-read', 'clipboard-write'] });
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message));
    if (guardado) await p.addInitScript(g => { if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify(g)); }, { bib: { v: 1, gl: { ['y' + new Date().getFullYear() % 100]: 1 } }, ...guardado }); // con la biblioteca ya estrenada, para que sus avisos no se cuelen
    await p.goto(W.u + h);
    await p.waitForTimeout(1000);
    return p;
  };
  const va = async (p, h) => {
    await p.evaluate(h => { location.hash = h; }, h);
    await p.waitForTimeout(500);
  };
  const texto = (p, s) => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim());
  const saldo = (p, m) => p.evaluate(m => Cielo.saldo(m), m);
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
      ok(g.sab === 'galileo' && g.cielo.s.length === 1 && g.cielo.p === g.cielo.s[0] && (await saldo(p)) === 0, 'el deseo se decide y se guarda al pedirlo', g.cielo);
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
      await p.waitForTimeout(5400);
      ok((await saldo(p)) === 10 && (await p.$eval('#ciPide', b => b.disabled)), 'el logro del primer deseo da 10, y con 10 no se pide otro', await saldo(p));
      ok(!p.er.length, 'sin errores en la consola', p.er);
    },
    async todos() {
      const p = await abre('#cielo', { sab: 'curie', cielo: { v: 2, t: { a: 2100 } } });
      const dentro = await p.evaluate(() => Cielo.LLEGAN);
      const trae = await p.evaluate(() => Object.keys(Cielo._.TRAE));
      ok(dentro.length === 42 && trae.length === 14 && [...dentro, ...trae].sort().join() === [...LLEGAN].sort().join(), 'de los 56 que hay que conseguir, 42 están en la máquina y 14 vienen con un logro', [dentro.length, trae.length]);
      ok((await p.evaluate(() => Object.keys(SABIOS).filter(Cielo.tiene).join())) === (await p.evaluate(() => Object.keys(SABIOS).filter(id => BANDA[id] === 0).join())) && (await p.evaluate(() => Cielo.cuantos())) === 8, 'de salida, solo los ocho de radio');
      const salen = [];
      for (let i = 0; i < 42; i++) {
        await toca(p, '#ciPide');
        salen.push(await p.evaluate(() => G.cielo.p));
        await toca(p, '#ciPide');
        await toca(p, '#reCierra');
        await p.waitForTimeout(25);
      }
      ok(new Set(salen).size === 42 && [...salen].sort().join() === [...dentro].sort().join(), '42 deseos, 42 personajes', salen);
      ok((await p.$eval('#ciPide', b => b.hidden)) && /vienen con un logro/.test(await texto(p, '#ciDice')) && /^Tienes 50 de 64/.test(await texto(p, '#ciVan')), 'y la máquina se cierra', [await texto(p, '#ciDice'), await texto(p, '#ciVan')]);
      ok((await p.$$('#ciGradas [data-oculto]')).length === 14, 'en sombra quedan los de los logros');
      ok(await p.evaluate(() => G.cielo.l.espectro && G.cielo.l.depar && !G.cielo.l.lleno), 'y se cumplen los logros de reunirlos');
      const q = await abre('#cielo', { sab: 'einstein', cielo: CON_TODOS });
      ok(/Ya están todos/.test(await texto(q, '#ciDice')) && (await texto(q, '#ciVan')) === 'Los tienes a todos.' && !(await q.$('#ciGradas [data-oculto]')) && (await q.$eval('#ciMonedas', e => e.hidden)), 'con los 64, la máquina descansa', await texto(q, '#ciDice'));
    },
    async sorteo() {
      const p = await abre('#cielo', { cielo: { v: 2 } });
      const R = await p.evaluate(() => {
        const { sortea, opciones, parte, C, st } = Cielo._;
        const cuenta = (m, n) => { const o = {}; for (let i = 0; i < n; i++) { const id = sortea(m); o[id] = (o[id] || 0) + 1; } return o; };
        const bandas = o => Object.entries(o).reduce((L, [id, n]) => { L[BANDA[id]] += n; return L; }, [0, 0, 0, 0, 0, 0]);
        const N = 20000, r = { suma: BANDAS.reduce((s, b) => s + b.p, 0), P: parte(), per: bandas(cuenta('perseida', N)).map(x => x / N) };
        st.gr = 6; const pr = cuenta('prisma', 4000); r.prisma = Object.keys(pr).sort().join() === [...opciones('prisma')].sort().join() && Object.keys(pr).every(id => GREMIOS[6][1].includes(id)); r.igual = Math.max(...Object.values(pr)) / Math.min(...Object.values(pr));
        const ec = cuenta('eclipse', 4000); r.eclipse = Object.keys(ec).every(id => BANDA[id] >= 3) && Object.keys(ec).length === Cielo.LLEGAN.filter(id => BANDA[id] >= 3).length;
        C().s = Cielo.LLEGAN.filter(id => BANDA[id] !== 1 && id !== 'arquimedes'); r.quedan = parte(); r.baja = Object.keys(cuenta('eclipse', 50)).join();
        return r;
      });
      ok(R.suma === 100 && R.P.every((x, i) => Math.abs(x - R.per[i]) < 0.02) && R.P[0] === 0 && R.P.every((x, i) => i < 2 || x < R.P[i - 1]), 'con perseidas, cada banda sale lo que dice la tabla', [R.P, R.per]);
      ok(R.prisma && R.igual < 1.5, 'con un prisma, solo los de la disciplina elegida y todos por igual', R.igual);
      ok(R.eclipse, 'con un eclipse, solo de ultravioleta para arriba');
      ok(Math.abs(R.quedan.reduce((a, b) => a + b) - 1) < 1e-9 && R.quedan.filter(x => x).length === 2 && R.baja === 'arquimedes', 'y si una banda se vacía, el reparto se rehace', [R.quedan, R.baja]);
    },
    async conPrisma() {
      const p = await abre('#cielo', { cielo: { v: 2, tp: { a: 1 }, te: { a: 1 } } });
      await toca(p, '#ciMonedas [data-v="prisma"]');
      const D = await p.$$eval('#ciDisciplina button', L => L.map(b => b.textContent));
      ok(D.length === 8 && !(await p.$eval('#ciDisciplina', e => e.hidden)), 'con el prisma se elige entre ocho disciplinas', D);
      await toca(p, '#ciDisciplina button:nth-child(4)');
      await p.click('#ciPide');
      let g = await guardada(p);
      ok(g.cielo.pr.length === 1 && !g.cielo.s.length && (await p.evaluate(id => GREMIOS[3][1].includes(id), g.cielo.pr[0])) && (await saldo(p, 'prisma')) === 0 && (await saldo(p)) === 50, 'sale uno de la elegida y se gasta el prisma, no las perseidas', g.cielo);
      await p.click('#ciPide');
      await p.click('#reCierra');
      ok(await p.$eval('#ciPide', b => b.disabled), 'sin prismas no se pide otro');
      await toca(p, '#ciMonedas [data-v="eclipse"]');
      await p.click('#ciPide');
      g = await guardada(p);
      ok(g.cielo.ec.length === 1 && (await p.evaluate(id => BANDA[id], g.cielo.ec[0])) >= 3 && (await saldo(p, 'eclipse')) === 0, 'y con el eclipse, alguien de arriba', g.cielo);
      ok(!p.er.length, 'sin errores en la consola', p.er);
    },
    async animados() {
      // las escenas de verdad, con sus tiempos
      const p = await abre('#cielo', { cielo: { v: 2, tp: { a: 1 }, te: { a: 1 } } }, { calma: false });
      for (const [m, T] of [['prisma', 6500], ['eclipse', 7500]]) {
        await toca(p, `#ciMonedas [data-v="${m}"]`);
        await p.click('#ciPide');
        await p.waitForFunction(() => $('ciPide').textContent === 'Abrir la cápsula' && !$('ciPide').disabled, null, { timeout: T * 2 });
        await p.click('#ciPide');
        await p.waitForFunction(() => $('reTexto').style.opacity === '1', null, { timeout: 8000 });
        ok((await p.evaluate(() => $('reNombre').textContent.length)) > 3 && /Hz/.test(await texto(p, '#reBanda')), `${m}: la cápsula cae, se abre y dice de qué banda es`, await texto(p, '#reBanda'));
        await p.click('#reCierra');
        await p.waitForTimeout(150);
      }
      ok(!p.er.length, 'sin errores en la consola', p.er);
    },
    async conLogro() {
      const p = await abre('#', { cielo: { v: 2 } });
      await p.evaluate(() => Cielo.gana.ruleta({ modo: 'contra', med: [], meta: 4, J: ['galileo', 'curie', 'joule', 'taylor', 'bohr'].map(sab => ({ sab, med: [1] })) }));
      ok((await p.evaluate(() => [!!G.cielo.l.corro, Cielo.tiene('fermi'), Cielo.cerrada('fermi')].join())) === 'true,false,true', 'un logro trae a alguien, en su cápsula');
      const s = await saldo(p);
      await va(p, '#elenco');
      await toca(p, '#gradas [data-id="fermi"]');
      ok((await texto(p, '#carnet .botones a')) === 'Abrir su cápsula', 'su ficha avisa de que está esperando', await texto(p, '#carnet'));
      await p.click('#carnet .botones a');
      await p.waitForTimeout(600);
      ok((await texto(p, '#ciPide')) === 'Abrir la cápsula' && /Corrillo/.test(await texto(p, '#ciDice')), 'la cápsula está en la bandeja', await texto(p, '#ciDice'));
      await p.click('#ciPide');
      ok((await texto(p, '#reNombre')) === 'Enrico Fermi' && (await p.evaluate(() => Cielo.tiene('fermi'))) && (await saldo(p)) === s, 'se abre sin pagar', await texto(p, '#reNombre'));
      await p.click('#reCierra');
      await p.reload();
      await p.waitForTimeout(800);
      ok((await p.evaluate(() => Cielo.tiene('fermi') && !Cielo.cerrada('fermi'))) && !/Abrir/.test(await texto(p, '#ciPide')), 'y no vuelve a salir', await texto(p, '#ciPide'));
      await va(p, '#elenco');
      await toca(p, '#gradas [data-id="kepler"]');
      ok(/Viene con el logro «De guardia en el observatorio»/.test(await texto(p, '#carnet')) && (await p.$eval('#carnet .botones a', a => a.getAttribute('href'))) === '#perfil', 'de los demás, se dice qué hay que hacer', await texto(p, '#carnet'));
    },
    async dificiles() {
      const p = await abre('#', { cielo: { v: 2 } });
      const R = await p.evaluate(() => {
        const hoy = Salto.hoy, L = [], di = () => L.push(Cielo.saldo('prisma') + '/' + Cielo.saldo('eclipse')); let d = 1000; Salto.hoy = () => d;
        const ex = red => Cielo.gana.examen({ a: 9, red, T: 10, k: {}, sab: 'galileo' }); G.cielo.l.vitor = 0; 
        ex(8); di(); ex(9); di(); ex(9); di(); d = 1002; ex(9); di(); d = 1003; ex(9); di();
        const dia = racha => { G.salto = { racha, ult: d }; Cielo.gana.salto({ r: [{ i: null, k: 0 }], dia: true, sab: 'galileo', t: 0 }); }; G.cielo.l.r7 = 1; G.cielo.l.r3 = 1; const e0 = Cielo.saldo('eclipse'), p0 = Cielo.saldo('prisma');
        const E = []; for (const [k, r] of [[1010, 6], [1011, 7], [1011, 7], [1012, 8], [1018, 14]]) { d = k; dia(r); E.push(Cielo.saldo('eclipse') - e0); }
        Salto.hoy = hoy; return { L, E };
      });
      // el primer 9 da el prisma de jugar bien y el del logro
      ok(R.L.join(' ') === '0/0 2/0 2/0 2/0 3/0', 'un prisma por un 9, y no hay otro hasta los tres días', R.L);
      ok(R.E.join() === '0,1,1,1,2', 'un eclipse cada siete días seguidos, y una sola vez por día', R.E);
    },
    async mudanza() {
      // una partida de cuando había 48 abiertos y dieciséis en la máquina
      const p = await abre('#', { sab: 'dirac', cielo: { v: 1, t: { a: 100 }, s: ['cauchy', 'taylor'], l: { corro: 1, oro: 1 }, c: { con: { einstein: 1, newton: 1, dirac: 1, fermi: 1, fourier: 1 } }, m: {} } });
      const r = await p.evaluate(() => ({ L: Object.keys(SABIOS).filter(id => Cielo.tiene(id) && PISTAS[id]).sort().join(), sab: G.sab, s: Cielo.saldo(), v: G.cielo.v, e: Cielo._.espera(), x: G.cielo.s.join() }));
      ok(r.L === 'cauchy,dirac,einstein,fermi,newton' && r.sab === 'dirac' && r.v === 2, 'quien ya jugaba conserva a los que usó y a los que sacó', r);
      // 50 de salida, 100 ganadas y 40 de los dos logros, menos la de Cauchy: Taylor ahora es de todos y se devuelve
      ok(r.s === 140 && r.x === 'cauchy' && r.e === 'rutherford', 'lo que se pagó por uno que ahora es de todos se devuelve, y lo que ya se había logrado trae su cápsula', r);
      ok(/seis bandas/.test(await texto(p, '.caeAviso')), 'y se le explica', await texto(p, '.caeAviso'));
      await p.reload();
      await p.waitForTimeout(700);
      ok((await p.evaluate(() => Object.keys(SABIOS).filter(id => Cielo.tiene(id) && PISTAS[id]).length)) === 5 && !(await p.$('.caeAviso')), 'una sola vez');
      const q = await abre('#', { cartas: { mecanica: { 1: 2 } }, sab: 'hawking' });
      ok((await q.evaluate(() => G.sab + Cielo.cuantos())) === 'hawking9', 'y quien no llegó a ver la máquina, al que llevaba', await q.evaluate(() => G.sab + Cielo.cuantos()));
      const n = await abre('#');
      ok((await n.evaluate(() => G.sab + Cielo.cuantos())) === 'galileo8' && !(await n.$('.caeAviso')), 'un jugador nuevo empieza con Galileo y los otros siete');
    },
    async enSombra() {
      const p = await abre('#elenco', { sab: 'fourier', cielo: { v: 2, s: ['cauchy', 'nadie', 'cauchy'], pr: ['cauchy', 'galileo'] } });
      ok((await p.evaluate(() => G.sab)) === 'galileo', 'quien no ha salido no juega, aunque lo diga la partida', await p.evaluate(() => G.sab));
      ok((await p.evaluate(() => G.cielo.s.join() + '|' + G.cielo.pr.join())) === 'cauchy|', 'y de lo guardado solo vale lo que existe, una vez');
      await toca(p, '#gradas [data-id="fourier"]');
      await p.waitForTimeout(200);
      ok((await p.evaluate(() => G.sab)) === 'galileo' && (await texto(p, '#carnet h2')) === '¿?' && !/Fourier/.test(await texto(p, '#carnet')) && /Sale de la máquina: Análisis/.test(await texto(p, '#carnet')), 'su ficha da una pista, no el nombre', await texto(p, '#carnet'));
      await p.click('#carnet .botones a');
      await p.waitForTimeout(500);
      ok(await p.evaluate(() => pag === 'cielo'), 'y lleva a la máquina');
      await toca(p, '#ciGradas [data-id="fourier"]');
      ok(!/Fourier/.test(await texto(p, '#ciPista')) && /máquina/.test(await texto(p, '#ciPista')), 'que da la misma pista', await texto(p, '#ciPista'));
      await va(p, '#elenco');
      await toca(p, '#elOrden [data-v="banda"]');
      const B = await p.evaluate(() => [...document.querySelectorAll('#gradas .gremio')].map(z => z.querySelectorAll('.pose').length));
      ok(B.join() === '8,18,14,12,8,4,' + Object.values(EVENTOS).map(x => x.length).join(), 'por rareza, seis bandas y cada vez menos, y aparte los de las colaboraciones', B);
      await toca(p, '#gradas [data-id="cauchy"]');
      await p.waitForTimeout(200);
      ok((await p.evaluate(() => G.sab)) === 'cauchy' && /Cauchy/.test(await texto(p, '#carnet h2')) && (await texto(p, '#carnet .rareza')) === (await p.evaluate(() => BANDAS[BANDA.cauchy].n)), 'el que sí ha salido se elige como los demás', await texto(p, '#carnet'));
      await va(p, '#ruleta');
      for (let i = 0; i < 4; i++) await toca(p, '#ruMas');
      ok(await p.evaluate(() => G.ruAjustes.J.every(j => Cielo.tiene(j.sab))), 'en la ruleta, al azar solo salen los que se tienen', await p.evaluate(() => G.ruAjustes.J));
      await toca(p, '#ruJugadores .quien');
      await toca(p, '#ruElenco [data-id="galois"]');
      await p.waitForTimeout(150);
      ok(await p.$eval('#ruCarnet', f => [...f.querySelectorAll('.botones button')].every(b => !b.offsetParent)), 'y los demás no se pueden elegir');
    },
    async cartas() {
      const p = await abre('#mecanica-1', { cielo: { v: 2 } });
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
      const p = await abre('#examen', { cielo: { v: 2 } });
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
      const p = await abre('#ruleta', { cielo: { v: 2 } });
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
      const p = await abre('#salto', { cielo: { v: 2 } });
      await p.waitForFunction(() => typeof SALTO !== 'undefined');
      const [a, b] = await p.evaluate(() => {
        const r = Array(7).fill({ i: 0, k: 4, id: Object.keys(SALTO)[0] });
        const uno = () => { Cielo.gana.salto({ r, dia: true, sab: 'galileo', t: 700 }); return Cielo.saldo(); };
        return [uno(), uno()];
      });
      // 700 / 50 = 14, 10 del día y los logros de completarlo (10), kilonova (20), siete válidas (30), Próxima (40) y Andrómeda (70)
      ok(a === 50 + 24 + 170 && b === a + 24, 'un salto perfecto', [a, b]);
      const c = await p.evaluate(() => [Cielo.saldo('prisma'), Cielo.saldo('eclipse'), Cielo.cerrada('rubin'), Cielo.cerrada('rutherford')].join());
      ok(c === '2,1,true,true', 'que además da dos prismas, un eclipse y dos personajes', c);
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
      const p = await abre('#perfil', { sab: 'curie', cartas, notas: { mecanica: 8.5 }, salto: { veces: 2, racha: 2, ult: 3, mejor: 300, cob: 2, todos: { cob: 3 } }, cielo: { v: 2, t: { a: 120 }, tp: { a: 2 }, te: { a: 1 }, s: ['euler', 'hooke'], pr: ['euclides'], ec: ['planck'], k: ['hawking'], a: { fermi: 1 }, dp: 20, l: { luz: 1, corro: 1 }, c: { no: 8.5, con: { curie: 1 } }, m: { mecanica: 3, algebra: 1 } } });
      await p.evaluate(() => Cielo.cobra());
      await p.fill('#peNombre', 'Ada <b>');
      ok((await guardada(p)).nombre === 'Ada <b>', 'el nombre se guarda al escribirlo');
      await p.click('#peLleva');
      await p.waitForTimeout(300);
      const enlace = await p.evaluate(() => navigator.clipboard.readText());
      ok(/^https:\/\/eppursicroa\.github\.io\/#partida=1[\w-]+$/.test(enlace) || /^http:\/\/localhost:\d+\/#partida=1[\w-]+$/.test(enlace), 'el enlace se copia', enlace);
      const h = '#partida=' + enlace.split('#partida=')[1];
      const suyo = await saldo(p), todo = p => p.evaluate(() => [Cielo.saldo(), Cielo.saldo('prisma'), Cielo.saldo('eclipse'), Object.keys(SABIOS).filter(Cielo.tiene).join(), G.cielo.dp].join('|')), entero = await todo(p);

      const q = await abre(h);
      ok((await q.evaluate(() => $('peTrae').open && $('peTraeT').textContent)) === 'La partida de Ada <b>' && (await q.evaluate(() => location.hash)) === '#perfil', 'al abrirlo en otro sitio, pregunta', await q.evaluate(() => location.hash));
      ok((await q.evaluate(() => Object.keys(G.cartas.mecanica).length)) === 0, 'y hasta que no se dice que sí no toca nada');
      await q.click('#peJunta');
      await q.waitForTimeout(300);
      const G2 = await guardada(q);
      const igual = JSON.stringify([G2.cartas.mecanica, G2.cartas.algebra, G2.notas, G2.sab, G2.nombre, [...G2.cielo.s].sort(), G2.salto.mejor, G2.salto.racha]);
      ok(igual === JSON.stringify([cartas.mecanica, cartas.algebra, { mecanica: 8.5 }, 'curie', 'Ada <b>', ['euler', 'hooke'], 300, 2]) && (await todo(q)) === entero && /fermi/.test(entero) && /planck/.test(entero), 'llega entera, con sus tres monedas y sus personajes', [igual, await todo(q), entero]);
      ok(G2.salto.cob === 2 && G2.salto.todos?.cob === 3 && !G2.salto.esp?.cob, 'y con qué niveles del salto ya están pagados', G2.salto);
      ok((await texto(q, '#peDatos')).includes('8,5') && !(await q.$('#peDatos b b')), 'y el perfil la enseña', await texto(q, '#peDatos'));
      // se juega aquí y se vuelve a juntar: nada se cuenta dos veces
      await q.evaluate(() => { G.cartas.mecanica[9] = 2; Cielo.gana.carta(); });
      await q.fill('#pePega', enlace);
      await q.click('#peForma button');
      await q.click('#peJunta');
      await q.waitForTimeout(200);
      ok((await saldo(q)) === suyo + 1 && (await q.evaluate(() => G.cartas.mecanica[9])) === 2, 'juntarla dos veces no regala nada ni borra lo de aquí', [await saldo(q), suyo]);
      // un enlace de los de antes: sin bandas, con los suyos
      const V = await q.evaluate(async () => (await Perfil._.lee('0' + btoa(JSON.stringify({ v: 1, s: 'dirac', ci: { v: 1, s: ['galois', 'hipatia'], c: { con: { newton: 1, cantor: 1 } } } })).replace(/=+$/, ''))).cielo);
      ok(V.s.join() === 'galois' && [...V.k].sort().join() === 'dirac,newton' && !V.pr.length, 'y los enlaces de antes siguen valiendo', V);
      ok(!p.er.length && !q.er.length, 'sin errores en la consola', [...p.er, ...q.er]);
    },
    async enlacesMalos() {
      const p = await abre('#partida=1noesunapartida');
      ok(/no lleva ninguna partida/.test(await texto(p, '#peAviso')) && !(await p.evaluate(() => $('peTrae').open)), 'un enlace roto se dice', await texto(p, '#peAviso'));
      const R = await p.evaluate(async () => {
        const de = o => '0' + btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        const x = await Perfil._.lee(de({ v: 1, n: 'x'.repeat(99), s: 'constructor', c: { mecanica: '22x9' + '2'.repeat(500), __proto__: '222' }, no: { mecanica: 99, otra: 3 }, sa: { ult: 'hoy', racha: 50, mejor: 1e9, veces: 2 }, ci: { v: 2, t: { a: -5, 'b c': 9, d: 1e12 }, tp: 7, te: { a: 1e9 }, s: ['fourier', 'galileo', 'x'], pr: 'newton', ec: ['fourier', 'planck'], k: { newton: 1 }, a: { fermi: 1, x: 1 }, p: 'nadie', l: { luz: 1, trampa: 1 }, c: { pod: 'NaN', con: { curie: 1, x: 1 } }, m: { mecanica: 1e9 } } }));
        return { x, otra: await Perfil._.lee(de({ v: 2 })), nada: await Perfil._.lee('0' + 'A'.repeat(30000)), n: MAZOS.mecanica.length };
      });
      const { x, n } = R;
      ok(R.otra === null && R.nada === null, 'lo que no es una partida, ni se mira');
      ok(x.nombre.length === 20 && x.sab === 'galileo' && x.cartas.mecanica[0] === 2 && !(2 in x.cartas.mecanica) && Object.keys(x.cartas.mecanica).length === n - 2 && x.notas.mecanica === 10 && !('otra' in x.notas) && x.salto.racha === 2 && x.salto.mejor === 700 && JSON.stringify(x.cielo.t) === '{"a":0,"d":20000}' && x.cielo.s.join() === 'fourier' && x.cielo.ec.join() === 'planck' && !x.cielo.pr.length && !x.cielo.k.length && x.cielo.te.a === 60 && Object.keys(x.cielo.a).join() === 'fermi' && !x.cielo.p && Object.keys(x.cielo.l).join() === 'luz' && x.cielo.c.pod === 0 && Object.keys(x.cielo.c.con).join() === 'curie' && x.cielo.m.mecanica === n, 'y de una manipulada solo entra lo que tiene sentido', x);
    },
    async logros() {
      const p = await abre('#perfil', { cielo: { v: 2, l: { luz: 1, ex1: 1 } } });
      const [n, h] = await p.evaluate(() => [document.querySelectorAll('#peLogros li').length, document.querySelectorAll('#peLogros .hecho').length]);
      const T = await p.evaluate(() => ({ L: Cielo._.TODOS_.map(q => q[0]), n: Cielo._.TODOS_.map(q => q[1]), suma: Cielo._.TODOS_.reduce((s, q) => s + q[3], 0) }));
      ok(n === T.L.length && h === 2 && new Set(T.L).size === n && new Set(T.n).size === n, `${n} logros, sin repetir, por ${T.suma} perseidas`, [n, h]);
      ok((await p.$$('#peLogros .trae')).length === 14 && (await p.$$('#peLogros .trae [data-oculto]')).length === 14 && !/Fermi/.test(await texto(p, '#peLogros')), 'catorce traen a alguien, y no se dice a quién');
      ok((await texto(p, '#peVan')) === `2 de ${n}`, 'y el perfil lleva la cuenta', await texto(p, '#peVan'));
    },
  };
  // de seis en seis: con todas las páginas abiertas a la vez, un equipo cargado no llega
  await reparte(6, Object.entries(casos), ([k, f]) => f().catch(e => ok(false, k + ': se ha cortado', e.message)));
});
