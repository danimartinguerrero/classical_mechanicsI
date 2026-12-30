// El gran salto: escribir, corregir erratas, el reloj, retomar a medias, la racha de un día para otro, el texto para compartir y el reparto de categorías.
//   node salto.js
const { corre, aLaVez } = require('./comun.js');

corre({}, async (W, ok) => {
  const abre = async preparado => {
    const p = await W.nueva(390, 844, { hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'] });
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message));
    if (preparado) await p.addInitScript(preparado);
    await p.goto(W.u + '#salto');
    await p.waitForTimeout(1300);
    return p;
  };
  const texto = (p, s) => p.$eval(s, e => e.textContent.trim());
  const oculto = (p, s) => p.$eval(s, e => e.hidden);
  const guardado = p => p.evaluate(() => JSON.parse(JSON.stringify(G.salto || {})));
  const activo = (p, que) => p.evaluate(que => document.activeElement[que], que);
  // Escribe y da a Intro como una persona: con menos de un fotograma en medio, las propuestas llegan después y borran el aviso
  const contesta = async (p, t) => {
    await p.fill('#saTexto', t);
    await p.waitForTimeout(120);
    await p.press('#saTexto', 'Enter');
    await p.waitForTimeout(60);
  };

  await aLaVez(ok, {
    async escribir() {
      const p = await abre();
      await p.click('#saLibre');
      await p.waitForSelector('#saTarjeta:not([hidden])');
      ok((await activo(p, 'id')) === 'saTexto', 'el cursor ya está en la casilla');
      await p.evaluate(() => {
        Salto.X.c = SALTO.edo;
        Salto.X.L[Salto.X.r.length] = 'edo';
        document.getElementById('saPide').textContent = SALTO.edo.t;
      });
      await p.type('#saTexto', 'ecuacion de schrodiger', { delay: 15 });
      await p.waitForTimeout(250);
      const L = await p.$$eval('#saPista .losa', e => e.map(x => x.textContent));
      ok(L[0] === 'Ecuación de Schrödinger', '«ecuacion de schrodiger» propone Ecuación de Schrödinger', L);
      await W.foto(p, 'salto-errata');
      await contesta(p, 'patata frita');
      ok(/No me suena/.test(await texto(p, '#saPista')), 'una respuesta desconocida se puede cambiar', await texto(p, '#saPista'));
      await contesta(p, 'ecuacion');
      ok(/a medias/.test(await texto(p, '#saPista')) && !(await p.$('#saPista .losa')), 'una palabra a medias no se completa sola: lo dice', await texto(p, '#saPista'));
      const deGolpe = await p.evaluate(async () => {
        const t = document.getElementById('saTexto');
        t.value = 'patata cocida';
        t.dispatchEvent(new InputEvent('input', { data: 'a', inputType: 'insertText' }));
        document.getElementById('saForma').requestSubmit();
        await new Promise(ya => setTimeout(ya, 120));
        return document.getElementById('saPista').innerText;
      });
      ok(/No me suena/.test(deGolpe), 'y si Intro llega en el mismo fotograma que la última letra, el aviso se queda', deGolpe);
      const no = await p.evaluate(() => [SALTO.edo.no[0].a[0], SALTO.edo.no[0].e]);
      await contesta(p, no[0]);
      ok((await texto(p, '#saPista')).startsWith(no[1].slice(0, 20)), 'una que no vale dice por qué', [no, await texto(p, '#saPista')]);
      await p.fill('#saTexto', 'ecuacion de besel');
      await p.waitForTimeout(150);
      await p.click('#saPista .losa');
      ok((await texto(p, '#saCartel h2')) === 'Ecuación de Bessel', 'al tocar la propuesta, salta', await texto(p, '#saCartel h2'));
      const t0 = Date.now();
      await p.click('#saCielo', { position: { x: 60, y: 700 } });
      await p.waitForSelector('#saPie:not([hidden])');
      ok(Date.now() - t0 < 1200, 'tocar el cielo acorta el salto', Date.now() - t0);
      ok((await activo(p, 'textContent')) === 'Siguiente', '«Siguiente» recibe el foco');
      await p.keyboard.press('Enter');
      await p.waitForSelector('#saTarjeta:not([hidden])');
      ok(/2 de 7/.test(await texto(p, '#saNum')), 'Intro pasa a la segunda', await texto(p, '#saNum'));
      await p.waitForTimeout(300);
      await p.evaluate(() => {
        Salto.X.q = 0.9;
        Salto.X.ta = performance.now();
      });
      await p.waitForTimeout(1300);
      ok((await texto(p, '#saCartel h2')) === 'Se acabó el tiempo', 'el tiempo se acaba', await texto(p, '#saCartel h2'));
      const s = await guardado(p);
      ok(!s.en && !s.ult, 'el vuelo libre no toca la racha', s);
    },
    async elDeHoy() {
      const p = await abre();
      await p.click('#saEmpieza');
      await p.waitForSelector('#saTarjeta:not([hidden])');
      ok(await p.evaluate(() => Salto.X.L.join() === Salto.delDia(Salto.hoy()).join()), 'salen las siete del día');
      await p.fill('#saTexto', 'algo');
      await p.evaluate(() => {
        G.salto.en.t0 = Date.now() - 14000;
        graba();
        Storage.prototype.setItem = () => {}; // que nada la vuelva a guardar entre esto y la recarga
      });
      await p.reload();
      await p.waitForTimeout(1300);
      ok(/Seguir por la 1/.test(await texto(p, '#saEmpieza')), 'al recargar se puede seguir', await texto(p, '#saEmpieza'));
      await p.click('#saEmpieza');
      await p.waitForTimeout(400);
      const q = await p.evaluate(() => [+$('saReloj').querySelector('b').textContent, 25 - (Date.now() - G.salto.en.t0) / 1000]);
      ok(q[0] > 0 && q[1] < 11 && Math.abs(q[0] - q[1]) <= 1.2, 'con el tiempo que quedaba: el reloj no ha esperado', q);
      await p.evaluate(() => {
        G.salto.en.t0 = Date.now() - 60000;
        graba();
        Storage.prototype.setItem = () => {};
      });
      await p.reload();
      await p.waitForTimeout(1300);
      await p.click('#saEmpieza');
      await p.waitForTimeout(400);
      ok((await guardado(p)).en.r.length === 1 && (await texto(p, '#saNum')) === '2 de 7', 'si el tiempo se agotó fuera, cuenta como vacía', await guardado(p));
      for (let i = 1; i < 7; i++) {
        await p.waitForSelector('#saTarjeta:not([hidden])');
        await contesta(p, await p.evaluate(() => Salto.X.c.r.find(x => x.k === 4).n));
        await p.waitForTimeout(200);
        await p.click('#saCielo', { position: { x: 20, y: 600 } });
        await p.waitForSelector('#saPie:not([hidden])');
        await p.click('#saPie .losa');
      }
      await p.waitForTimeout(600);
      ok((await texto(p, '#saPuntos')) === '600 puntos', 'seis rarísimas y una vacía: 600 puntos', await texto(p, '#saPuntos'));
      const s = await guardado(p);
      ok(s.racha === 1 && s.mejor === 600 && s.ult === s.fin.n, 'la racha y el mejor salto', s);
      await p.click('#saComparte');
      await p.waitForTimeout(200);
      const c = await p.evaluate(() => navigator.clipboard.readText());
      ok(/^El gran salto \d+ · Eppur si croa\n⚫🟡{6} 600 puntos con Einstein\nHe llegado hasta la galaxia de Andrómeda\. ¿Y tú\?\nhttps?:/u.test(c), 'el texto para compartir', c);
      await p.click('#saAtras');
      await p.waitForTimeout(500);
      const entrada = [await texto(p, '#saEmpieza'), await texto(p, '#saDice'), await texto(p, '#saProximo')];
      ok(/Ver mi salto/.test(entrada[0]) && /ya lo has saltado hoy: 600.*quedan «Para todos» y «Para especialistas»/.test(entrada[1]) && /en \d+ (h|min)/.test(entrada[2]), 'la entrada recuerda el salto de hoy', entrada);
      await p.click('#saEmpieza');
      await p.waitForTimeout(500);
      ok((await texto(p, '#saDonde')) === 'Has llegado hasta la galaxia de Andrómeda', 'y lo vuelve a enseñar', await texto(p, '#saDonde'));
    },
    async retirada() {
      // una categoría que ya no está: el salto de hoy hecho con ella, otro a medias y dos duelos guardados
      const p = await abre();
      await p.evaluate(() => {
        const n = Salto.hoy(), x = id => ({ id, i: 3, k: 0, p: 10 }), d = L => ({ i: L.join(''), L, A: { n: 'Croac', s: 'einstein', r: L.map(() => [0]) }, B: { n: 'Bufo', s: 'newton', r: L.map(() => [1]) }, de: 'A' });
        G.salto = { niv: 'todos', ult: n, racha: 4, veces: 9, mejor: 420, todos: { fin: { n, r: ['imanes', 'yanoesta'].map(x), sab: 'einstein' } }, esp: { en: { n, r: [], L: ['yanoesta', 'edo'], cola: [] } } };
        G.duelo = { m: [d(['yanoesta'])], h: [d(['imanes']), d(['imanes', 'yanoesta', 'edo'])] };
        graba();
        Storage.prototype.setItem = () => {};
      });
      await p.reload();
      await p.waitForTimeout(1300);
      await p.click('#saEmpieza');
      await p.waitForFunction(() => /Saltar/.test(document.getElementById('saEmpieza').textContent));
      const s = await guardado(p), h = await p.evaluate(() => [G.duelo.m.length, G.duelo.h.length]);
      ok(!s.todos.fin && !s.esp.en && s.racha === 4 && s.mejor === 420 && h.join() === '0,1', 'lo guardado con una categoría retirada se olvida sin tocar la racha', [s, h]);
      await p.click('#saEmpieza');
      await p.waitForSelector('#saTarjeta:not([hidden])');
      ok(await p.evaluate(() => Salto.X.L.join() === Salto.delDia(Salto.hoy(), 'todos').join()), 'y se puede saltar el de hoy');
    },
    async losNiveles() {
      const p = await abre();
      const antes = await p.evaluate(() => {
        const n = Salto.hoy();
        G.salto = { ult: n, racha: 2, veces: 2, mejor: 300, cob: n, fin: { n, r: Salto.delDia(n).map(id => ({ id, i: 0, k: 0, p: 10 })), sab: 'einstein' } };
        graba();
        return Cielo.saldo();
      });
      await p.click('#saNivel [data-v="esp"]');
      ok((await texto(p, '#saEmpieza')) === 'Saltar', 'con la mezcla ya hecha, los otros niveles siguen por hacer', await texto(p, '#saDice'));
      await p.click('#saNivel [data-v="todos"]');
      await p.click('#saEmpieza');
      for (let i = 0; i < 7; i++) {
        await p.waitForSelector('#saTarjeta:not([hidden])');
        if (!i) ok(await p.evaluate(() => Salto.X.L.join() === Salto.delDia(Salto.hoy(), 'todos').join() && Salto.X.L.every(k => SALTO[k].g === 'g')), 'salen las siete de su nivel');
        await contesta(p, await p.evaluate(() => Salto.X.c.r.find(x => x.k === 2).n));
        await p.waitForTimeout(150);
        await p.click('#saCielo', { position: { x: 20, y: 600 } });
        await p.waitForSelector('#saPie:not([hidden])');
        await p.click('#saPie .losa');
      }
      await p.waitForTimeout(500);
      const s = await guardado(p);
      ok(s.racha === 2 && s.veces === 2 && s.mejor === 420 && s.fin.r[0].k === 0 && s.todos.fin.n === s.ult && s.todos.cob === s.ult, 'cada nivel guarda lo suyo, y la racha cuenta una vez al día', s);
      const vale = await p.evaluate(() => { const c = G.cielo; return { saldo: Cielo.saldo(), logros: c.l }; });
      ok(vale.saldo > antes, 'da perseidas', [antes, vale]);
      await p.click('#saComparte');
      await p.waitForTimeout(200);
      const c = await p.evaluate(() => navigator.clipboard.readText());
      ok(/^El gran salto \d+, para todos · Eppur si croa\n/.test(c), 'el texto dice de qué nivel es', c);
      await p.click('#saAtras');
      await p.waitForTimeout(300);
      ok(/queda «Para especialistas»\./.test(await texto(p, '#saDice')), 'y la entrada, cuál falta', await texto(p, '#saDice'));
      const dia = await p.evaluate(() => { G.cielo.l = Object.fromEntries(Cielo._.TODOS_.map(q => [q[0], 1])); const r = Salto.delDia(5).map(id => ({ id, i: 0, k: 1, p: 30 })), a = Cielo.saldo(); Cielo.gana.salto({ r, dia: false, sab: 'einstein', t: 210 }); return Cielo.saldo() - a; });
      ok(dia === 4, 'el segundo salto de un día paga por puntos, sin las diez del salto diario', dia);
    },
    async laRacha() {
      const p = await abre(() => {
        const D = Date;
        const q = D.UTC(2027, 0, 6, 12) - D.now();
        window.Date = class extends D {
          constructor(...a) {
            a.length ? super(...a) : super(D.now() + q);
          }
          static now() {
            return D.now() + q;
          }
        };
        if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify({ salto: { racha: 3, ult: 9, mejor: 200, veces: 3 } }));
      });
      ok(/^Salto 10, /.test(await texto(p, '#saDia')), 'el 6 de enero de 2027 toca el salto 10', await texto(p, '#saDia'));
      ok(/Llevas 3 días seguidos/.test(await texto(p, '#saRacha')), 'la racha sigue viva al día siguiente', await texto(p, '#saRacha'));
      await p.click('#saEmpieza');
      for (let i = 0; i < 7; i++) {
        await p.waitForSelector('#saTarjeta:not([hidden])');
        await p.click('#saPaso');
        await p.waitForSelector('#saPie:not([hidden])');
        await p.click('#saPie .losa');
      }
      await p.waitForTimeout(500);
      const s = await guardado(p);
      ok(s.racha === 4 && s.mejor === 200, 'racha de cuatro', s);
      ok(/La rana no se ha movido/.test(await texto(p, '#saDonde')), 'con cero puntos, la rana no se mueve', await texto(p, '#saDonde'));
    },
    async reparto() {
      const p = await abre(() => {
        if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify({ salto: { calma: true } }));
      });
      await p.click('#saLibre');
      await p.waitForTimeout(500);
      ok(await oculto(p, '#saReloj'), 'el vuelo libre puede ir sin reloj');
      await p.click('#saAtras');
      await p.waitForTimeout(400);
      ok(!(await oculto(p, '#saEntrada')), 'volver lleva a la entrada');
      await p.click('#saAtras');
      await p.waitForTimeout(900);
      ok(!(await oculto(p, '#portada')) && (await oculto(p, '#salto')), 'y otra vez, a la portada');
      const R = await p.evaluate(() => Object.fromEntries(Salto.NIVELES.map(([v]) => {
        const veces = {};
        const ultima = {};
        let minimo = 99;
        let raros = 0;
        const toca = { todos: 7, esp: 0, mezcla: 4 }[v];
        for (let n = 1; n <= 366; n++) {
          const L = Salto.delDia(n, v);
          if (new Set(L).size !== 7 || L.filter(k => SALTO[k].g === 'g').length !== toca) raros++;
          for (const k of L) {
            if (v !== 'mezcla' || n > 4) veces[k] = (veces[k] || 0) + 1;   // los cuatro primeros días de la mezcla van aparte, tal como se jugaron
            if (ultima[k] && (v !== 'mezcla' || n > 14)) minimo = Math.min(minimo, n - ultima[k]);
            ultima[k] = n;
          }
        }
        const c = g => Object.keys(SALTO).filter(k => SALTO[k].g === g && Salto.del(v).includes(k)).map(k => veces[k] || 0);
        const reparto = ['g', 't'].map(c).filter(x => x.length).map(x => [Math.min(...x), Math.max(...x)]);
        return [v, { raros, minimo, reparto }];
      })));
      ok(Object.values(R).every(r => !r.raros), 'un año en los tres niveles: siete distintas al día, y en la mezcla, cuatro para todos y tres para especialistas', R);
      ok(R.todos.minimo >= 6 && R.esp.minimo >= 3 && R.mezcla.minimo >= 8, 'sin repetir en unos días', R);
      ok(Object.values(R).every(r => r.reparto.every(([a, b]) => a > 0 && b - a <= Math.max(1, b * .45))), 'y todas salen, más o menos por igual', R);
    },
  });
});
