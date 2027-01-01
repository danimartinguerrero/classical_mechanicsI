// La biblioteca: que los cuartos se ganen jugando y una vez al día, que los sobres traigan lo que prometen y nunca una repetida, que nada se pierda al cerrar a medias ni se cuente dos veces al juntar partidas, y que el álbum y el visor enseñen lo que hay.
//   node biblioteca.js
const { corre, aLaVez, CON_TODOS } = require('./comun.js');

corre({}, async (W, ok) => {
  const abre = async (h, guardado, { calma = true, ancho = 390, alto = 844, dia = '2027-02-02T12:00:00' } = {}) => {
    const p = await W.nueva(ancho, alto, { hasTouch: ancho < 1000, isMobile: ancho < 1000, reducedMotion: calma ? 'reduce' : 'no-preference' });
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message));
    await p.clock.setFixedTime(new Date(dia));
    await p.addInitScript(g => { if (!localStorage.getItem('eppur-1') && g) localStorage.setItem('eppur-1', JSON.stringify(g)); }, guardado && { sonido: false, ...guardado });
    await p.goto(W.u + h);
    await p.waitForTimeout(900);
    return p;
  };
  const guardada = p => p.evaluate(() => JSON.parse(localStorage.getItem('eppur-1')));
  const toca = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
  // alguien que ya tiene la biblioteca estrenada y tantos sobres de cada clase
  const con = (c, l = 0, mas = {}) => ({ cielo: CON_TODOS, yo: 'a', bib: { v: 1, q: { a: c * 4 }, gl: l ? { y27: l } : {}, g: {}, so: {}, la: {}, c: {}, z: {}, ...mas } });

  await aLaVez(ok, {
    async estreno() {
      const p = await abre('#biblioteca', null);
      const a = await p.evaluate(() => [Biblioteca._.saldo('c'), Biblioteca._.saldo('l')]);
      ok(a.join() === '1,0', 'quien empieza tiene un sobre corriente', a);
      await p.reload();
      await p.waitForTimeout(700);
      ok((await p.evaluate(() => Biblioteca._.saldo('c'))) === 1, 'y solo uno, aunque vuelva a entrar');
      const cartas = Object.fromEntries(['mecanica', 'ecuaciones', 'cuantica'].map(k => [k, Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i, 2]))]));
      const q = await abre('#biblioteca', { cartas, salto: { veces: 6 } });
      const b = await q.evaluate(() => [Biblioteca._.saldo('c'), Object.values(G.cartas).reduce((s, o) => s + Object.keys(o).length, 0)]);
      ok(b[0] > 1 && b[0] <= 4, 'quien ya jugaba tiene alguno más', b);
      const R = {};
      for (const d of ['2026-12-31T23:50', '2027-01-01T00:05', '2027-01-17T23:50', '2027-01-18T00:05']) {
        const x = await abre('#biblioteca', con(0), { dia: d });
        R[d] = await x.evaluate(() => { Biblioteca.alDia(); return Biblioteca._.saldo('l'); });
        await x.context().close();
      }
      ok(Object.values(R).join() === '0,1,1,0', 'el lacrado de Año Nuevo está del 1 al 17 de enero, y es uno', R);
    },
    async cuartos() {
      const p = await abre('#', con(0));
      const R = await p.evaluate(() => {
        const mal = [], B = Biblioteca, total = () => Object.values(G.bib.q).reduce((s, n) => s + n, 0), nada = { i: null }, vale = { i: 0 };
        const PARTES = [['carta', { bien: false }, 2, 0], ['carta', { bien: false }, 1, 1], ['carta', { bien: true }, 4, 1], ['carta', { bien: true }, 1, 2], ['examen', { T: 4, red: 10 }, 1, 2], ['examen', { T: 5, red: 10 }, 1, 3], ['examen', { T: 10, red: 6 }, 1, 3], ['examen', { T: 10, red: 7 }, 1, 4], ['ruleta', { bien: false }, 1, 5], ['ruleta', { bien: true }, 1, 6],
          ['salto', { r: [vale, vale, vale, vale, nada, nada, nada] }, 1, 7], ['salto', { r: [vale, vale, vale, vale, vale, nada, nada] }, 1, 8], ['gana', { g: -1 }, 1, 8], ['duelo', { n: 11 }, 1, 9], ['duelo', { n: 12 }, 1, 10], ['gana', { g: 1 }, 1, 10], ['examen', { T: 20, red: 10 }, 3, 10]];
        for (const [q, d, n, t] of PARTES) { for (let i = 0; i < n; i++) B.pasa(q, d); if (total() !== t) mal.push([q, d, n, `${total()} y no ${t}`]); }
        return [mal, B._.saldo('c'), B._.lleva()];
      });
      ok(!R[0].length, 'cada modo da sus dos cuartos, y una vez al día', R[0]);
      ok(R[1] === 2 && R[2] === 2, 'cuatro cuartos son un sobre', R);
      await p.clock.setFixedTime(new Date('2027-02-03T12:00:00'));
      ok((await p.evaluate(() => { Biblioteca.pasa('ruleta', { bien: true }); return Biblioteca._.saldo('c'); })) === 3, 'y al día siguiente se vuelve a ganar');
    },
    // que lo que avisan los juegos llega de verdad hasta aquí
    async jugando() {
      const p = await abre('#mecanica-1', con(0));
      await p.evaluate(() => {
        Cielo.gana.carta({ dataset: { r: '2' } }, 'mecanica', true);
        Cielo.gana.carta({ dataset: { r: '0' } }, 'mecanica', false);
        Cielo.gana.carta({ dataset: { r: '2' } }, 'mecanica', true);
      });
      const a = await p.evaluate(() => [G.bib.z, Object.values(G.bib.q)[0]]);
      ok(a[0].c === 3 && a[0].a === 2 && a[1] === 1, 'las láminas de la baraja cuentan, y las acertadas aparte', a);
      await p.goto(W.u + '#examen');
      await p.reload();
      await p.waitForTimeout(700);
      await p.$eval('#exN', e => { e.value = 5; e.dispatchEvent(new Event('input')); });
      await toca(p, '#exEmpieza');
      for (let i = 0; i < 5; i++) {
        await p.waitForSelector('#exPregunta .opcion:not([disabled])');
        await p.evaluate(() => [...document.querySelectorAll('#exPregunta .opcion')].find(x => x.dataset.k === '0').click());
        await p.waitForSelector('#exPie:not([hidden]) button');
        await toca(p, '#exPie button');
        await p.waitForTimeout(120);
      }
      await p.waitForTimeout(500);
      const b = await p.evaluate(() => Object.values(G.bib.q)[0]);
      ok(b === 2, 'un examen terminado da un cuarto', b);
    },
    async reparto() {
      const p = await abre('#', con(0));
      const R = await p.evaluate(() => {
        const B = Biblioteca._, mal = new Set(), N = [], ilu = { c: [0, 0], l: [0, 0] }, per = { d: 0, l: 0, a: 0, s: 0 }, pri = {};
        for (let v = 0; v < 12; v++) {
          Object.assign(G.bib, { q: { a: 0 }, so: {}, la: {}, g: {}, gl: { y27: 1 }, c: {} });
          const vistas = new Set();
          let n = 0;
          while (Biblioteca.cuantas() < Biblioteca.TOTAL && n < 400) {
            const t = B.saldo('l') ? 'l' : 'c', L = B.saca(t);
            G.bib[t === 'l' ? 'la' : 'so'].a = (G.bib[t === 'l' ? 'la' : 'so'].a || 0) + 1;
            if (t === 'c') { n++; G.bib.q.a = n * 4; }
            const nuevas = L.filter(x => !x.otra), quedan = Biblioteca.TOTAL - vistas.size;
            for (const x of nuevas) { const k = x.l.id + x.i; if (vistas.has(k)) mal.add('repetida: ' + k); vistas.add(k); const q = x.l.C[x.i].p; if (v === 0) per[q]++; if (t === 'c' && q === 's') mal.add('una secular en un corriente'); if (!x.dia) { ilu[t][1]++; if (x.v === 2) ilu[t][0]++; } }
            if (L.length !== (t === 'l' ? 3 : 5) && quedan > 20) mal.add(`un sobre ${t} con ${L.length}`);
            if (t === 'c' && quedan > 120 && L.every(x => x.l.C[x.i].p === 'd')) mal.add('un corriente sin ninguna lunar');
            if (t === 'l' && quedan > 120 && !L.some(x => 'as'.includes(x.l.C[x.i].p))) mal.add('un lacrado sin nada anual');
          }
          N.push(n);
        }
        // con todo ya en los libros, los sobres iluminan
        const a = Biblioteca.iluminadas(), L = B.saca('c');
        if (L.length !== 5 || L.some(x => !x.otra) || Biblioteca.iluminadas() !== a + 5) mal.add('con la colección completa, los sobres no iluminan');
        for (const l of LIBROS) G.bib.c[l.id] = '2'.repeat(l.C.length);
        if (B.saca('c').length) mal.add('con todo iluminado, todavía sale algo');
        return { mal: [...mal], N, per, ilu: [ilu.c[0] / ilu.c[1], ilu.l[0] / ilu.l[1]] };
      });
      ok(!R.mal.length, 'nunca sale una repetida, y cada sobre trae lo que promete', R.mal);
      const rotas = await p.evaluate(() => LIBROS.flatMap(l => l.C.filter(c => [c.k, c.n, c.d, c.t].some(x => !x) || !'dlas'.includes(c.p) || c.t.length < 40 || (c.n + c.d + c.t).split('$').length % 2 === 0).map(c => l.id + ': ' + c.n)));
      ok(!rotas.length, 'ninguna lámina tiene la ficha cortada: una barra dentro de una fórmula separa los campos', rotas);
      ok(Math.max(...R.N) <= 90 && Math.min(...R.N) >= 50, 'se completa entre 50 y 90 sobres corrientes', R.N);
      ok(Math.abs(R.ilu[0] - 0.16) < 0.03 && Math.abs(R.ilu[1] - 0.34) < 0.09, 'viene iluminada una de cada seis, y en los lacrados, una de cada tres', R.ilu);
    },
    async delDia() {
      const R = {};
      for (const [d, k] of [['2027-01-01', '0101'], ['2027-07-20', '0720']]) {
        const p = await abre('#biblioteca', con(2), { dia: d + 'T12:00:00' });
        R[d] = await p.evaluate(() => { const h = Biblioteca._.hoy(), oculto = $('biDia').hidden, L = Biblioteca._.saca('c'), x = L.find(x => x.dia); return { k: h?.l.C[h.i].k, oculto, x: x && [x.l.C[x.i].k, x.v], n: L.length }; });
        R[d].bien = R[d].k === k && !R[d].oculto && R[d].x?.join() === `${k},2` && R[d].n === 5;
        await p.context().close();
      }
      const p = await abre('#biblioteca', con(1), { dia: '2027-02-02T12:00:00' });
      R.normal = await p.evaluate(() => [Biblioteca._.hoy(), $('biDia').hidden, Biblioteca._.saca('c').some(x => x.dia)]);
      ok(R['2027-01-01'].bien && R['2027-07-20'].bien && R.normal.join() === ',true,false', 'el día que se celebra algo, su lámina sale segura e iluminada', R);
    },
    // abrir uno de verdad, a toques, y otro que se cierra a la mitad
    async sobre() {
      const p = await abre('#biblioteca', con(6, 1), { calma: false });
      await p.clock.resume();
      await p.click('#biCorriente');
      const antes = await guardada(p);
      const sacadas = Object.values(antes.bib.c).join('').replace(/0/g, '').length;
      ok(sacadas === 5 && antes.bib.so.a === 1, 'al abrirlo ya está guardado, antes de enseñar nada', antes.bib);
      await p.click('#soSigue');
      const nombres = [], vistas = [];
      for (let i = 0; i < 5; i++) {
        const cara = await p.waitForFunction(() => Biblioteca._.st.f === 'pila' && { t: getComputedStyle(document.querySelector('#soCromo .gira')).transform });
        if ((await cara.jsonValue()).t !== 'none') vistas.push(i);
        await p.click(i % 2 ? '#soCromo' : '#soSigue');
        await p.waitForFunction(() => Biblioteca._.st.f === 'vista');
        nombres.push(await p.$eval('#soCromo .fre b', e => e.textContent));
        await p.click('#soSigue');
      }
      ok(!vistas.length, 'la siguiente espera boca abajo, sin enseñar la cara al pasar', vistas);
      await p.waitForSelector('#soFin:not([hidden])');
      const ver = await p.$$eval('#soLista .mini span', L => L.map(e => e.textContent));
      ok(new Set(nombres).size === 5 && ver.join() === nombres.join(), 'se les da la vuelta una a una, a toques o con el botón, y al final están las cinco', [nombres, ver]);
      await p.click('#soOtro');
      await p.waitForTimeout(300);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(300);
      const luego = await guardada(p);
      ok(luego.bib.so.a === 2 && Object.values(luego.bib.c).join('').replace(/0/g, '').length === 10, 'cerrar a la mitad no pierde las láminas', luego.bib);
      ok(await p.evaluate(() => $('biCorriente').textContent.includes('×4') && $('biLacrado').textContent.includes('×1') && !document.querySelector('dialog[open]')), 'y los sobres que quedan se cuentan bien', await p.$eval('#biSobres', e => e.textContent));
      await p.evaluate(() => { for (let i = 0; i < 3; i++) { Biblioteca._.abre('c'); $('sobre').close(); } Biblioteca._.abre('l'); });
      await p.click('#soSigue');
      await p.waitForFunction(() => Biblioteca._.st.f === 'pila');
      await p.click('#soTodas');
      await p.waitForSelector('#soFin:not([hidden])');
      ok(await p.evaluate(() => document.querySelectorAll('#soLista .mini').length === 3 && Biblioteca._.saldo('l') === 1 && !$('soOtro').hidden), 'un lacrado trae tres, de golpe si se quiere, y con cinco corrientes abiertos hay otro');
      await p.evaluate(() => { $('sobre').close(); Biblioteca._.abre('l'); $('sobre').close(); Biblioteca._.abre('l'); });
      ok(await p.evaluate(() => !$('sobre').open && Biblioteca._.saldo('l') === 0), 'y sin sobres no se abre nada');
      ok(!p.er.length, 'sin errores al abrirlos', p.er);
    },
    async album() {
      const p = await abre('#biblioteca', con(0, 0, { c: { cielo: '1020000000000000000000000000000000000000000000000000000000000000000000000000000000000001', formulas: '11' } }));
      ok((await p.$$('#biLibros .tomo')).length === 8, 'los ocho libros, en la estantería');
      await toca(p, '#biLibros .tomo:nth-child(2)');
      await p.waitForSelector('#liHojas .mini.ya');
      const a = await p.evaluate(() => [location.hash, $('liTitulo').textContent, $('liVan').textContent, $('liIlu').textContent, document.title, [...document.querySelectorAll('#liHojas .mini')].map(e => e.dataset.v).join('')]);
      ok(a[0] === '#biblioteca-cielo' && a[2] === '3 de 88' && a[3] === '1 iluminada' && a[4].startsWith(a[1]) && a[5].slice(0, 3) === '102' && a[5].length === 88, 'un libro enseña lo que se tiene y lo que falta', a);
      await p.click('#liHojas .mini:nth-child(2)');
      const b = await p.evaluate(() => [$('liPista').hidden, $('liPista').textContent, $('lamina').open]);
      ok(!b[0] && /Sale/.test(b[1]) && !b[2], 'la que falta dice cómo sale, y no enseña nada más', b);
      await p.click('#liHojas .mini:nth-child(3)');
      await p.waitForSelector('#lamina[open]');
      const n = () => p.$eval('#laCromo .fre b', e => e.textContent);
      const v = [await n()];
      await p.click('#laLuego'); await p.waitForTimeout(200); v.push(await n());
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200); v.push(await n());
      await p.click('#laAntes'); await p.waitForTimeout(200); v.push(await n());
      ok(new Set(v.slice(0, 3)).size === 3 && v[3] === v[1], 'se pasa de una a otra, y solo por las que se tienen', v);
      await p.keyboard.press('Escape');
      await p.goBack();
      await p.waitForTimeout(500);
      ok((await p.evaluate(() => pag)) === 'biblioteca', 'y atrás vuelve a la estantería');
      await p.goto(W.u + '#biblioteca-nada');
      await p.waitForTimeout(500);
      ok((await p.evaluate(() => pag)) === 'portada', 'un libro que no existe lleva a la portada');
      ok(!p.er.length, 'sin errores en el álbum', p.er);
    },
    // cada lámina de los ocho libros se pinta, en pequeño y en grande
    async titulos() {
      const mal = [];
      for (const [ancho, alto] of [[360, 640], [390, 844], [844, 390]]) {
        const p = await abre('#biblioteca', con(0), { ancho, alto });
        for (const id of await p.evaluate(() => LIBROS.map(l => l.id))) {
          await p.evaluate(id => { location.hash = 'biblioteca-' + id; }, id);
          await p.waitForTimeout(250);
          const m = await p.evaluate(() => { const r = document.createRange(), c = document.querySelector('#libro header').getBoundingClientRect(); r.selectNodeContents($('liTitulo')); const t = r.getBoundingClientRect(); return [$('liTitulo').textContent, Math.round(t.height), Math.round(c.height), Math.round(t.top - c.top)]; });
          if (m[1] > m[2] - 8) mal.push([ancho, ...m]);
        }
        await p.context().close();
      }
      ok(!mal.length, 'el título de cada libro cabe en su cabecera', mal);
    },
    async todas() {
      const p = await abre('#biblioteca', con(0));
      const R = await p.evaluate(async () => {
        const mal = [], B = Biblioteca._, c = document.createElement('canvas'), g = Object.assign(document.createElement('canvas'), { width: 96, height: 134 }).getContext('2d', { willReadFrequently: true });
        let n = 0;
        for (const l of LIBROS) for (const [i, q] of l.C.entries()) {
          const H = Laminas.hojas[l.id];
          await Arte.carga('cartas', ...(typeof H === 'function' ? H(q.k) : H || []));
          try {
            B.miniatura(c, l, i, 1);
            const a = B.prepara(l, i); a.pon(3); a.pon(3.05, 0.6, -0.4); B.pinta_(g, a.c, q.p, 2, 3, 0.6, -0.4);
            const d = g.getImageData(8, 8, 80, 90).data, C = new Set(); for (let j = 0; j < d.length; j += 4) C.add((d[j] >> 3) * 1024 + (d[j + 1] >> 3) * 32 + (d[j + 2] >> 3));
            if (C.size < 8) mal.push(`${l.id} ${q.k}: solo ${C.size} colores`);
          } catch (e) { mal.push(`${l.id} ${q.k}: ${e.message}`); }
          n++;
        }
        return [n, mal];
      });
      ok(R[0] === 372 && !R[1].length, `${R[0]} láminas, y todas se pintan`, R[1]);
    },
    // la partida viaja en su enlace, y al juntar dos no se pierde ni se regala nada
    async juntar() {
      const p = await abre('#perfil', con(3, 0, { q: { a: 12 }, so: { a: 2 }, c: { cielo: '120', curvas: '01' } }));
      const b = { ...con(5).bib, q: { b: 20, a: 9 }, so: { b: 3, a: 1 }, gl: { y27: 1 }, c: { cielo: '012', caos: '1' } };
      const R = await p.evaluate(async b => {
        const mio = G.bib, e = await Perfil._.empaqueta();
        const ida = Biblioteca.lee(JSON.parse(JSON.stringify(mio)));
        Biblioteca.junta(Biblioteca.lee(b)); Biblioteca.junta(Biblioteca.lee(b));
        const sucio = Biblioteca.lee({ q: { a: -3, 'x<y': 9, b: 1e9 }, c: { cielo: '9<b>', curvas: '1'.repeat(99), otro: '1' }, z: { h: 'x' } });
        return { e: typeof e, ida: ida.c.cielo, q: G.bib.q, so: G.bib.so, gl: G.bib.gl, cielo: G.bib.c.cielo.slice(0, 4), caos: G.bib.c.caos[0], curvas: G.bib.c.curvas.slice(0, 2), c: Biblioteca._.saldo('c'), sucio, nada: [Biblioteca.lee(undefined), Biblioteca.lee('a')] };
      }, b);
      ok(JSON.stringify(R.q) === '{"a":12,"b":20}' && JSON.stringify(R.so) === '{"a":2,"b":3}' && R.c === 3 && R.cielo === '1220' && R.caos === '1' && R.curvas === '01', 'al juntar dos partidas, cada aparato lleva su cuenta y se queda lo mejor de cada lámina', R);
      ok(JSON.stringify(R.sucio.q) === '{"b":40000}' && !R.sucio.c.cielo && R.sucio.c.curvas.length === 40 && !R.sucio.c.otro && R.nada.join() === ',', 'y de un enlace raro solo entra lo que tiene sentido', R.sucio);
      const t = await p.$eval('#peBib', e => e.textContent);
      ok(/^\d+ de 372 láminas/.test(t), 'el perfil dice cuántas hay', t);
      await p.evaluate(async () => Perfil.llega(await Perfil._.empaqueta()));
      ok(/lámina/.test(await p.$eval('#peTrae', e => e.textContent)), 'y al llegar una partida se ve cuántas trae', await p.$eval('#peTrae', e => e.textContent.slice(0, 200)));
    },
    async avisos() {
      const p = await abre('#', con(0, 0, { q: { a: 3 } }));
      const a = await p.$eval('#fugaces [data-bib]', e => [e.classList.contains('da'), e.getAttribute('aria-label')]);
      await p.evaluate(() => Biblioteca.pasa('ruleta', { bien: false }));
      const b = await p.$eval('#fugaces [data-bib]', e => [e.classList.contains('da'), e.getAttribute('aria-label'), e.textContent.trim()]);
      ok(!a[0] && b[0] && b[2] === '1' && /1 sobre sin abrir/.test(b[1]), 'la portada avisa de que hay un sobre', [a, b]);
      await p.waitForTimeout(500);
      const t = await p.evaluate(() => document.body.innerText);
      ok(/Luna llena: un sobre/.test(t), 'y al completar la luna sale el aviso');
    },
  });
});
