// El duelo: que el reto llegue entero por el enlace y vuelva con el resultado, que cuente bien, que no se pierda nada al cerrar a medias, que un enlace raro no rompa nada y que el combate acabe como debe.
//   node duelo.js            todas
//   node duelo.js elBuzon    solo una parte
const { corre, aLaVez, CON_TODOS } = require('./comun.js');

corre({}, async (W, ok) => {
  const abre = async (h, guardado = {}, { calma = true, ancho = 390, alto = 844 } = {}) => {
    const p = await W.nueva(ancho, alto, { hasTouch: false, reducedMotion: calma ? 'reduce' : 'no-preference', permissions: ['clipboard-read', 'clipboard-write'] });
    p.setDefaultTimeout(12000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message + (e.stack || '').split('\n')[1]));
    await p.addInitScript(g => { if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify(g)); }, guardado);
    await p.goto(W.u + h);
    await p.waitForFunction(() => typeof SALTO !== 'undefined' && Duelo._.fase);
    await p.waitForTimeout(250);
    return p;
  };
  const texto = (p, s) => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim());
  const toca = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
  const guardada = p => p.evaluate(() => JSON.parse(localStorage.getItem('eppur-1')).duelo);
  const fase = (p, f) => p.waitForFunction(f => Duelo._.fase === f, f, { timeout: 15000 });
  const escribe = async (p, L) => {
    for (const t of L) {
      await p.fill('#duTexto', t);
      await p.press('#duTexto', 'Enter');
    }
  };
  const gasta = (p, s) => p.evaluate(s => { Duelo._.X.t0 -= s * 1000; G.duelo.en.t0 = Duelo._.X.t0; graba(); }, s);
  // k: cuántas respuestas de cada rareza, saltándose las s primeras
  const deRareza = (p, id, K, s = 0) => p.evaluate(([id, K, s]) => K.flatMap((n, k) => SALTO[id].r.filter(x => x.k === k).slice(s, s + n).map(x => x.n)), [id, K, s]);
  const copiado = async (p, boton) => {
    await p.click(boton);
    await p.waitForTimeout(150);
    return p.evaluate(() => navigator.clipboard.readText());
  };
  const aqui = t => W.u + t.match(/#duelo=\S+/)[0];

  const casos = {
    async porEnlace() {
      const a = await abre('#duelo', { sab: 'curie' });
      await a.fill('#duYo', 'Ana');
      await a.evaluate(() => { G.duelo.aj.L = ['particulas']; });
      await toca(a, '#duEmpieza');
      await fase(a, 'juego');
      ok(!/Partículas/.test(await a.$eval('#duJuego', e => e.innerText)), 'el tema no se ve hasta que se pulsa');
      await a.click('#duYa');
      ok(await a.evaluate(() => document.activeElement.id === 'duTexto'), 'al empezar ya se puede escribir');
      await escribe(a, ['electron']);
      ok((await texto(a, '#duNum')) + (await texto(a, '#duCual')) === '1punto', 'con uno, el marcador dice «1 punto»', await texto(a, '#duCual'));
      await escribe(a, ['protón', 'positrom', 'patata', 'electrón']);
      ok((await texto(a, '#duPista')) === 'Esa ya la has dicho.' && (await a.$$('#duDichas li')).length === 3, 'corrige la errata, no admite la patata y no cuenta dos veces', await texto(a, '#duDichas'));
      const suman = await a.evaluate(() => Duelo._.X.L.reduce((s, i) => s + SALTO.particulas.r[i].k + 1, 0));
      ok(+(await texto(a, '#duNum')) === suman, 'cada una suma lo suyo, y la patata nada', await texto(a, '#duNum'));
      await toca(a, '#duAcabar');
      await fase(a, 'fin');
      await a.waitForSelector('#duBotones .losa:not([disabled])');
      const reto = await copiado(a, '#duBotones .losa');
      ok(/^Te reto a un duelo/.test(reto) && /#duelo=[\w-]+$/.test(reto) && reto.length < 400, 'el reto se copia con su enlace', reto);

      const b = await abre('#duelo', { sab: 'tesla', nombre: '<b>Blas' });
      await b.goto(aqui(reto));
      await b.waitForSelector('#duReto:not([hidden])');
      const ve = await b.$eval('#duEntrada', e => e.innerText);
      ok(/Ana te reta/.test(ve) && !/Partículas|Electrón/.test(ve), 'a quien le llega sabe quién le reta, pero no el tema ni lo que ha dicho', ve.slice(0, 300));
      ok(await b.evaluate(() => location.hash === '#duelo'), 'y el enlace desaparece de la barra');
      await b.evaluate(() => { location.hash = '#elenco'; });
      await b.waitForTimeout(300);
      await b.evaluate(() => { location.hash = '#duelo'; });
      await b.waitForSelector('#duReto:not([hidden])');
      await b.reload();
      await b.waitForSelector('#duReto:not([hidden])');
      ok(true, 'el reto sigue ahí después de ir a cambiar de personaje y de recargar');
      await toca(b, '#duAcepta');
      await b.click('#duYa');
      await escribe(b, ['electrón', ...(await deRareza(b, 'particulas', [0, 0, 1, 1, 1]))]);
      const pb = +(await texto(b, '#duNum'));
      await toca(b, '#duAcabar');
      await fase(b, 'fin');
      ok((await texto(b, '#duRes')) === `${pb} a ${suman}` && (await texto(b, '#duGana')) === 'Has ganado el duelo', 'el resultado cuadra, visto por quien ha ganado', await texto(b, '#duRes'));
      ok((await b.$$('#duCaras b, #duCaras script')).length === 2 && /<b>Blas/.test(await texto(b, '#duCaras')), 'un nombre con código se queda en texto', await texto(b, '#duCaras'));
      ok((await b.$$('#duLista .par')).length === 2 && (await b.$$('#duLista .nadie p')).length === 3, 'marca la que han dicho los dos y enseña tres que nadie ha dicho');
      const vuelve = await copiado(b, '#duBotones .losa');
      ok(/^Duelo resuelto/.test(vuelve) && /en el río y no soy yo/.test(vuelve), 'el resultado se manda de vuelta', vuelve);
      const gb = await guardada(b);
      ok(gb.g === 1 && gb.h.length === 1 && !gb.r && !gb.en, 'y queda apuntado', gb);
      ok(await b.evaluate(() => ['du1', 'dug', 'du5'].every(k => G.cielo.l[k])), 'con sus logros', await b.evaluate(() => G.cielo.l));

      await a.goto(aqui(reto));
      await a.waitForSelector('#duAviso:not([hidden])');
      ok(/es tuyo/.test(await texto(a, '#duAviso')), 'el reto propio no se puede aceptar', await texto(a, '#duAviso'));
      await a.goto(aqui(vuelve));
      await fase(a, 'fin');
      ok((await texto(a, '#duRes')) === `${suman} a ${pb}` && /^Gana <b>Blas$/.test(await texto(a, '#duGana')), 'a quien retó le llega el mismo resultado, desde su lado', [await texto(a, '#duRes'), await texto(a, '#duGana')]);
      const uno = await guardada(a);
      await a.goto(aqui(vuelve) + '');
      await a.reload();
      await a.goto(W.u + '#');
      await a.goto(aqui(vuelve));
      await fase(a, 'fin');
      const dos = await guardada(a);
      ok(uno.p === 1 && dos.p === 1 && dos.m.every(m => m.v) && dos.h.length === 1, 'abrirlo otra vez lo enseña, pero no cuenta dos veces', dos);
      const c = await abre('#duelo');
      await c.goto(aqui(vuelve));
      await fase(c, 'fin');
      ok(/^Gana/.test(await texto(c, '#duGana')) && !(await guardada(c))?.h?.length, 'a un tercero se lo enseña sin apuntárselo', await texto(c, '#duGana'));
      for (const [p, n] of [[a, 'quien reta'], [b, 'quien acepta'], [c, 'quien mira']]) ok(!p.er.length, 'sin errores en la consola de ' + n, p.er);
    },
    // el buzón de verdad está en otra web: aquí se imita uno que cumple las reglas de app/buzon/firestore.rules
    async elBuzon() {
      const base = new Map();
      const pide = [];
      const red = { va: true };
      const conBuzon = async (h, g, o) => {
        const p = await abre(h, g, o);
        await p.route('https://firestore.googleapis.com/**', async r => {
          const q = r.request();
          const m = decodeURIComponent(q.url()).match(/projects\/prueba\/databases\/\(default\)\/documents\/duelos\/([0-9a-f]{40})\/r(?:\/([a-z0-9]{16}))?(?:\?(.*))?$/);
          const pone = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,DELETE', 'access-control-allow-headers': 'content-type' };
          if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: pone });
          pide.push([q.method(), m?.[1], q.postData()]);
          if (!red.va) return r.abort('internetdisconnected');
          const da = (status, x) => r.fulfill({ status, headers: pone, contentType: 'application/json', body: JSON.stringify(x) });
          if (!m) return da(404, {});
          const caja = base.get(m[1]) || base.set(m[1], new Map()).get(m[1]);
          if (q.method() === 'GET') return m[3] === 'pageSize=20' ? da(200, caja.size ? { documents: [...caja].map(([k, fields]) => ({ name: `projects/prueba/databases/(default)/documents/duelos/${m[1]}/r/${k}`, fields })) } : {}) : da(403, {});
          if (q.method() === 'DELETE') return caja.delete(m[2]), da(200, {});
          const k = m[3].match(/^documentId=([a-z0-9]{16})$/)?.[1];
          const x = q.postDataJSON();
          if (!k || Object.keys(x.fields).join() !== 'c' || x.fields.c.stringValue.length >= 4000) return da(403, {});
          return caja.has(k) ? da(409, {}) : (caja.set(k, x.fields), da(200, {}));
        });
        await p.evaluate(() => { Buzon._.caja = 'prueba'; Buzon._.sitio = /./; });
        return p;
      };
      const contesta = async (p, reto, n) => {
        await p.evaluate(u => { location.hash = u.slice(u.indexOf('#')); }, reto);
        await p.waitForSelector('#duReto:not([hidden])');
        await toca(p, '#duAcepta');
        await p.click('#duYa');
        await escribe(p, await deRareza(p, 'particulas', [n]));
        await toca(p, '#duAcabar');
        await fase(p, 'fin');
      };
      const a = await conBuzon('#duelo', { sab: 'curie', nombre: 'Ana', duelo: { aj: { L: ['particulas'] } } });
      await a.click('#duEmpieza');
      await a.click('#duYa');
      await escribe(a, await deRareza(a, 'particulas', [0, 1]));
      await toca(a, '#duAcabar');
      await fase(a, 'fin');
      ok(/una cigüeña te traerá aquí su respuesta/.test(await texto(a, '#duFrase')), 'al mandar el reto dice que la respuesta llegará sola', await texto(a, '#duFrase'));
      const reto = await copiado(a, '#duBotones .losa');

      const b = await conBuzon('#duelo', { sab: 'tesla', nombre: 'Blas' });
      await contesta(b, reto, 3);
      await b.waitForFunction(() => /ya le ha llevado/.test($('duCorreo').textContent));
      ok((await texto(b, '#duBotones .losa')) === 'Pedir la revancha' && !(await guardada(b)).o.length, 'quien contesta ve que el resultado ya ha salido, y no tiene que mandar nada', await texto(b, '#duNota'));
      const sobre = pide.find(x => x[0] === 'POST');
      ok(!/Blas|tesla|Ana|particulas/.test(sobre[2]) && !/Blas|Ana/.test(atob(JSON.parse(sobre[2]).fields.c.stringValue.replace(/-/g, '+').replace(/_/g, '/'))), 'lo que se guarda fuera no lleva nada legible', sobre[2]);

      await a.evaluate(() => Duelo._.recoge(true));
      await a.waitForSelector('#duCorreo .losa');
      ok(/Blas ya ha contestado/.test(await texto(a, '#duCorreo')), 'si quien reta sigue en la pantalla del enlace, se entera ahí mismo', await texto(a, '#duCorreo'));
      ok(![...base.values()].some(c => c.size), 'y el sobre se borra del buzón', [...base.values()].map(c => c.size));
      await a.goto(W.u + '#');
      await a.reload();
      await a.waitForSelector('.lista-ya');
      ok((await texto(a, '#letrero .llama')) === 'El dueloTe ha contestado Blas', 'al volver a abrir el juego, lo dice el cartel de la portada', await texto(a, '#letrero'));
      await a.evaluate(() => { location.hash = '#duelo'; });
      await a.waitForSelector('#duLlegan:not([hidden]) .losa');
      ok((await texto(a, '#duLlegan h2')) === 'Blas ha contestado' && !/\d a \d/.test(await texto(a, '#duLlegan')), 'y la entrada del duelo, sin decir quién ha ganado', await texto(a, '#duLlegan'));
      await toca(a, '#duLlegan .losa');
      await fase(a, 'fin');
      const ga = await guardada(a);
      ok((await texto(a, '#duRes')) === '2 a 3' && ga.p === 1 && ga.h.length === 1 && !ga.l.length, 'se ve el combate, cuadra y queda apuntado', [await texto(a, '#duRes'), ga]);

      // el mismo reto, a otra persona que contesta sin conexión
      const c = await conBuzon('#duelo', { sab: 'gauss', nombre: 'Celia' });
      red.va = false;
      await contesta(c, reto, 1);
      await c.waitForFunction(() => /no ha podido salir/.test($('duCorreo').textContent));
      await c.waitForTimeout(100);
      ok((await guardada(c)).o.length === 1, 'sin conexión, la respuesta se queda esperando', await texto(c, '#duNota'));
      red.va = true;
      await c.evaluate(async () => { await Duelo._.recoge(true); await Duelo._.recoge(true); });
      ok(!(await guardada(c)).o.length && [...base.values()].some(x => x.size === 1), 'y sale en cuanto se puede');
      await a.evaluate(() => { Buzon._.caja = 'prueba'; Buzon._.sitio = /./; $('duAtras').click(); });
      base.values().next().value.set('basurabasurabasu', { c: { stringValue: 'bm8gZXMgdW4gc29icmUgZGUgdmVyZGFk' } });
      await a.evaluate(() => Duelo._.recoge(true));
      await a.waitForSelector('#duLlegan:not([hidden]) .losa');
      await toca(a, '#duLlegan .losa');
      await fase(a, 'fin');
      const dos = await guardada(a);
      ok((await texto(a, '#duRes')) === '2 a 1' && dos.g === 1 && dos.p === 1 && dos.h.length === 2, 'un reto vale para varios, y un sobre que no es suyo no molesta', dos);
      for (const [p, n] of [[a, 'quien reta'], [b, 'quien acepta']]) ok(!p.er.length, 'buzón: sin errores en la consola de ' + n, p.er);
      const d = await abre('#duelo', { duelo: { m: [{ i: 'abcd99', L: ['particulas'], A: { n: '', s: 'curie', r: [[1]] }, B: null, t: Date.now() }] } });
      await d.waitForTimeout(1800);
      ok(!d.fuera.some(u => /firestore/.test(u)), 'fuera de su web, el juego no llama al buzón', d.fuera);
    },
    async tresAsaltos() {
      const p = await abre('#duelo', { sab: 'noether' });
      await toca(p, '#duAsaltos [data-v="3"]');
      await toca(p, '#duEmpieza');
      await fase(p, 'juego');
      const L = await p.evaluate(() => Duelo._.X.d.L);
      ok(new Set(L).size === 3 && (await p.evaluate(L => L.some(k => SALTO[k].g === 't'), L)), 'tres temas distintos, y uno al menos para especialistas', L);
      await p.click('#duYa');
      await escribe(p, await deRareza(p, L[0], [2, 1, 0, 0, 0]));
      const n = await p.evaluate(() => Duelo._.X.L.length);
      await gasta(p, 20);
      await p.reload();
      await p.waitForSelector('#duSigue:not([hidden])');
      await toca(p, '#duSigue');
      await p.waitForSelector('#duAsalto:not([hidden])');
      await p.waitForTimeout(150);
      const s = +(await texto(p, '#duSeg'));
      ok((await p.$$('#duDichas li')).length === n && s <= 40 && s > 20, 'al recargar se sigue por donde iba, y el reloj no ha esperado', [n, s]);
      const ultima = (await deRareza(p, L[0], [0, 0, 0, 1, 0]))[0];
      await p.fill('#duTexto', ultima);
      await gasta(p, 60);
      await p.waitForSelector('#duPrevia:not([hidden])');
      ok((await p.evaluate(() => Duelo._.X.d.A.r[0].length)) === n + 1, 'lo que estaba escrito al acabarse el tiempo también cuenta');
      ok(/Segundo asalto/.test(await texto(p, '#duPrT')) && (await texto(p, '#duNum')) === '0', 'y pasa al segundo', await texto(p, '#duPrT'));
      await p.click('#duYa');
      await p.evaluate(() => { G.duelo.en.t0 -= 100000; graba(); });
      await p.reload();
      await p.waitForSelector('#duSigue:not([hidden])');
      await toca(p, '#duSigue');
      await p.waitForSelector('#duPrevia:not([hidden])');
      ok(/tiempo ha corrido sin ti|Nada en/.test(await texto(p, '#duAntes')) && /Último asalto/.test(await texto(p, '#duPrT')), 'si se acaba el tiempo con el juego cerrado, ese asalto se da por jugado', await texto(p, '#duAntes'));
      await p.click('#duYa');
      await toca(p, '#duAcabar');
      await fase(p, 'fin');
      ok((await p.$$('#duLista section')).length === 3 && (await guardada(p)).m.length === 1, 'al final, los tres asaltos y el reto listo para mandar');
      ok(!p.er.length, 'sin errores', p.er);
    },
    async enElMismoMovil() {
      const p = await abre('#duelo', { nombre: 'Eva', sab: 'gauss', cielo: CON_TODOS });
      await toca(p, '#duComo [data-v="aqui"]');
      ok(await p.$eval('#duOtro', e => !e.hidden), 'para jugar en el mismo móvil se elige también al rival');
      await toca(p, '#duOtroCara');
      await p.waitForTimeout(150);
      await toca(p, '#ruElenco [data-id="euler"]');
      await p.waitForTimeout(100);
      await p.evaluate(() => [...document.querySelectorAll('#ruCarnet .botones button')].find(b => b.offsetParent).click());
      await p.fill('#duOtroNom', 'Leo');
      await p.evaluate(() => { G.duelo.aj.L = ['numeros'].filter(k => SALTO[k]).concat(Object.keys(SALTO)).slice(0, 1); });
      await toca(p, '#duEmpieza');
      await fase(p, 'juego');
      ok(/Eva/.test(await texto(p, '#duPrT')), 'dice a quién le toca', await texto(p, '#duPrT'));
      const id = await p.evaluate(() => Duelo._.X.d.L[0]);
      const igual = await deRareza(p, id, [1, 1, 0, 0, 0]);
      await p.click('#duYa');
      await escribe(p, igual);
      await toca(p, '#duAcabar');
      ok(/Leo/.test(await texto(p, '#duPrT')) && !/punto/.test(await texto(p, '#duAntes')) && !(await p.$$('#duDichas li')).length, 'al pasar el móvil no se chiva de nada', await texto(p, '#duPrevia'));
      await p.click('#duYa');
      await escribe(p, igual);
      await toca(p, '#duAcabar');
      await fase(p, 'fin');
      ok((await texto(p, '#duGana')) === 'Empate' && (await p.evaluate(() => ['A', 'B'].every(l => Puente._.F[l].dentro))), 'si dicen lo mismo, empatan y van al río los dos', await texto(p, '#duGana'));
      const g = await guardada(p);
      ok(!g.g && !g.p && !g.e && !g.h.length, 'y no cuenta para nadie', g);
      ok(await p.evaluate(() => { const [A, B] = ['A', 'B'].map(l => Puente._.F[l].sab); return A === 'gauss' && B === 'euler'; }), 'salen los dos personajes elegidos');
    },
    async contraLaCiencia() {
      const p = await abre('#duelo', { sab: 'pauli' });
      await toca(p, '#duComo [data-v="solo"]');
      await p.evaluate(() => { G.duelo.aj.L = ['particulas']; });
      await toca(p, '#duEmpieza');
      await p.click('#duYa');
      await toca(p, '#duAcabar');
      await fase(p, 'fin');
      const g = await guardada(p);
      ok(/^Gana/.test(await texto(p, '#duGana')) && g.p === 1 && !g.niv && (await p.evaluate(() => !!G.cielo.l.dup)), 'sin decir nada se pierde, y perder también tiene su logro', g);
      const R = await p.evaluate(() => {
        const mal = [];
        const media = {};
        for (const niv of [0, 16]) {
          G.duelo.niv = niv;
          let s = 0;
          let n = 0;
          for (const id of Object.keys(SALTO)) {
            for (let i = 0; i < (SALTO[id].r.length < 40 ? 200 : 4); i++) {   // en las cortas, un rival fuerte puede decirlas todas
              const d = { L: [id], A: { s: 'pauli', r: [[]] } };
              const r = (d.B = Duelo._.rival(d)).r[0];
              if (d.B.s === 'pauli' || new Set(r).size !== r.length || !r.length || r.some(i => !SALTO[id].r[i])) mal.push([id, niv, r]);
              if (i < 4) {
                s += Duelo._.puntos(d, 'B');
                n++;
              }
            }
          }
          media[niv] = Math.round(s / n);
        }
        return { mal, media };
      });
      ok(!R.mal.length && R.media[0] >= 6 && R.media[0] <= 16 && R.media[16] >= 45 && R.media[16] <= 80, `el rival sabe de todos los temas, y mejora: de ${R.media[0]} a ${R.media[16]} puntos por asalto`, R);
      await p.evaluate(() => { G.duelo.niv = 0; });
      await toca(p, '#duBotones .losa');
      await p.click('#duYa');
      const id = await p.evaluate(() => Duelo._.X.d.L[0]);
      await escribe(p, await deRareza(p, id, [3, 3, 3, 3, 3]));
      ok(+(await texto(p, '#duNum')) >= 30, 'quince respuestas buenas pasan de treinta puntos', await texto(p, '#duNum'));
      await toca(p, '#duAcabar');
      await fase(p, 'fin');
      ok((await guardada(p)).niv === 1 && (await p.evaluate(() => !!G.cielo.l.dum)), 'al ganar, el siguiente viene mejor preparado', await guardada(p));
    },
    async enlacesRaros() {
      const p = await abre('#duelo');
      const R = await p.evaluate(async () => {
        const bien = { v: 1, i: 'abcd12', l: ['particulas'], a: ['Ana', 'curie', [[1, 2, 3]]] };
        const cambia = f => { const x = structuredClone(bien); f(x); return x; };
        const mal = [null, 7, [], {}, cambia(x => { x.v = 2; }), cambia(x => { x.i = '<img>'; }), cambia(x => { x.l = ['particulas', 'particulas', 'particulas']; }), cambia(x => { x.l = ['constructor']; }), cambia(x => { x.l = ['particulas', 'ondas']; }), cambia(x => { x.a = null; }), cambia(x => { x.a[2] = [[1], [2]]; }), cambia(x => { x.a[2] = 'hola'; }), cambia(x => { x.b = 3; }), cambia(x => { x.b = null; })];
        const pasan = mal.map((x, i) => (Duelo._.revisa(x) ? i : -1)).filter(i => i >= 0);
        const limpio = Duelo._.revisa(cambia(x => { x.a = ['x'.repeat(90), '__proto__', [[1, 1, -4, 2.5, '3', 1e9, null, 2]]]; }));
        const d = Duelo._.revisa(bien);
        const vuelta = await Duelo._.lee('#duelo=' + (await Duelo._.mete(d)));
        return { pasan, limpio, vuelta, d };
      });
      ok(!R.pasan.length, 'los enlaces mal formados se rechazan', R.pasan);
      ok(R.limpio.A.n.length === 20 && R.limpio.A.s === 'einstein' && R.limpio.A.r[0].join() === '1,2', 'y de los que valen se quita lo que sobra', R.limpio);
      ok(JSON.stringify(R.vuelta) === JSON.stringify(R.d), 'lo que se mete en un enlace sale igual');
      for (const h of ['hola', '1AAAA', '0' + Buffer.from('{"v":1}').toString('base64url'), 'x'.repeat(9000), '%E0%A4%A']) {
        await p.goto(W.u + '#');
        await p.goto(W.u + '#duelo=' + h);
        await p.waitForSelector('#duAviso:not([hidden])');
        ok(/no lleva ningún duelo/.test(await texto(p, '#duAviso')) && (await p.$eval('#duAjustes', e => !e.hidden)), 'con un enlace roto lo dice y se puede jugar igual: ' + h.slice(0, 12), await texto(p, '#duAviso'));
      }
      await p.goto(W.u + '#');
      await p.goto(W.u + '#duelo');
      ok(await p.$eval('#duReto', e => e.hidden), 'y no deja nada a medias');
    },
    async combate() {
      const p = await abre('#duelo', { sab: 'tesla', cielo: CON_TODOS }, { calma: false });
      const d = { i: 'comba1', L: ['particulas'], A: { n: 'Ana', s: 'tesla', r: [[]] }, B: { n: 'Blas', s: 'galois', r: [[]] } };
      const R = await p.evaluate(d => { const de = (k, s) => SALTO.particulas.r.map((x, i) => i).filter(i => SALTO.particulas.r[i].k === k)[s]; d.A.r = [[de(0, 0), de(1, 0), de(2, 0), de(3, 0), de(4, 0)]]; d.B.r = [[de(0, 0), de(0, 1), de(2, 3)]]; window.visto = []; new MutationObserver(() => window.visto.push([$('duPA').textContent, $('duPB').textContent].join('-'))).observe($('duCombate'), { subtree: true, childList: true, characterData: true }); Duelo._.combate(d, 'A', { como: 'amigo' }); return [Duelo._.puntos(d, 'A'), Duelo._.puntos(d, 'B')]; }, d);
      ok(R.join() === '15,5', 'una de cada suman quince', R);
      await p.waitForFunction(() => Puente._.F.B?.cae, null, { timeout: 25000 });
      const visto = [...new Set(await p.evaluate(() => window.visto))];
      ok(visto[0] === '0-0' && visto.at(-1) === '15-5' && visto.length >= 6, 'el marcador sube golpe a golpe hasta el resultado', visto);
      ok(await p.evaluate(() => !Puente._.F.A.cae && Puente._.F.A.fijo === 'celebra' || Puente._.F.A.fijo === 'numero'), 'quien pierde sale volando y quien gana se queda');
      await fase(p, 'fin');
      ok(await p.evaluate(() => !!Puente._.F.B.dentro && !Puente._.F.A.dentro && !Efecto.vivos.size), 'y acaba en el Tormes');
      // volver atrás en cualquier momento no deja nada en marcha
      for (const ms of [400, 2600, 700]) {
        await p.evaluate(d => { d.i = 'x' + Math.random().toString(36).slice(2, 8); Duelo._.combate(d, 'A', { como: 'amigo', visto: true }); }, { ...d, A: { ...d.A, r: [[1, 2, 3]] }, B: { ...d.B, r: [[1]] } });
        if (ms === 700) await p.evaluate(() => setTimeout(() => $('duSalta').click(), 100));
        await p.waitForTimeout(ms === 700 ? 1500 : ms);
        await toca(p, '#duAtras');
        await p.waitForTimeout(700);
        ok(await p.evaluate(() => Duelo._.fase === 'entrada' && !document.querySelector('.efecto')), `volver a los ${ms} ms deja la entrada limpia`);
      }
      await p.evaluate(() => { location.hash = '#'; });
      await p.waitForTimeout(500);
      ok(!p.er.length, 'sin errores en la consola', p.er);
    },
    async cadaPoderRemata() {
      const p = await abre('#duelo', { sab: 'newton', cielo: CON_TODOS }, { calma: false });
      const ids = await p.evaluate(() => { document.querySelector('#duEntrada').hidden = true; Puente.marco(innerHeight * 0.6, true); return Object.keys(SABIOS); });
      // uno de cada cuatro, y cada vez otros: entre varias pasadas salen los 64
      const mal = [];
      const desde = Math.floor(Math.random() * 4);
      for (const s of ids.filter((_, i) => i % 4 === desde)) {
        const bien = await p.evaluate(async s => {
          Puente.quienes(s, s === 'newton' ? 'galileo' : 'newton');
          await Promise.race([Puente.remate('A'), new Promise(ya => setTimeout(ya, 9000))]);
          return !!Puente._.F.B.dentro;
        }, s);
        if (!bien || p.er.length) mal.push([s, ...p.er.splice(0)]);
      }
      ok(!mal.length, 'el poder de quien gana tira al río a quien pierde (dieciséis al azar)', mal);
    },
    async losTemas() {
      const p = await abre('#duelo', { sab: 'bohr' });
      await toca(p, '#duAsaltos [data-v="3"]');
      await toca(p, '#duTema');
      ok((await p.$$('.duTemario button')).length === (await p.evaluate(() => Object.keys(SALTO).length)), 'están todos los temas');
      await toca(p, '#duTemasYa');
      for (const [v, g, otro] of [['todos', 'g', '#duCar'], ['esp', 't', '#duGen']]) {
        await toca(p, `#duNivel [data-v="${v}"]`);
        const [hay, fuera] = await p.evaluate(g => [g, 'ev'].map(g => Object.values(SALTO).filter(c => c.g === g).length), g);
        ok((await texto(p, '#duTema')).includes(`de ${hay}`), `la entrada dice cuántos hay en ${v}`, await texto(p, '#duTema'));
        await toca(p, '#duTema');
        ok((await p.$$('.duTemario button')).length === hay + fuera && (await p.$$('#duEv button')).length === fuera && (await p.$eval(otro, e => e.hidden)), 'y la lista enseña solo esos y, aparte, los de las colaboraciones', [hay, fuera]);
        await toca(p, '#duTemasYa');
      }
      await toca(p, '#duNivel [data-v="mezcla"]');
      ok((await texto(p, '#duTema')).includes(`de ${await p.evaluate(() => Object.values(SALTO).filter(c => c.g !== 'ev').length)}`), 'y en la mezcla, todos los de casa', await texto(p, '#duTema'));
      await toca(p, '#duTema');
      for (let i = 0; i < 4; i++) await p.evaluate(i => document.querySelectorAll('#duCar button')[i].click(), i);
      await toca(p, '#duTemasYa');
      await p.waitForTimeout(100);
      const L = await p.evaluate(() => G.duelo.aj.L);
      ok(L.length === 3, 'se eligen hasta tres, y el cuarto echa al primero', L);
      await toca(p, '#duAsaltos [data-v="1"]');
      await toca(p, '#duEmpieza');
      ok((await p.evaluate(() => Duelo._.X.d.L.length)) === 1, 'con un asalto se juega solo el primero');
      const S = await p.evaluate(() => { G.duelo.u = []; const n = {}; let malos = 0; for (let i = 0; i < 1500; i++) { const L = Duelo._.sortea({ n: 3, L: [], niv: 'mezcla' }); if (new Set(L).size !== 3 || L.filter(k => SALTO[k].g === 't').length !== 1) malos++; L.forEach(k => { n[k] = (n[k] || 0) + 1; }); } return { malos, hay: Object.values(SALTO).filter(c => c.g !== 'ev').length, fuera: Object.keys(n).some(k => SALTO[k].g === 'ev'), van: Object.keys(n).length, min: Math.min(...Object.values(n)), max: Math.max(...Object.values(n)) }; });
      const N = await p.evaluate(() => Salto.NIVELES.map(([v, , , g]) => { G.duelo.u = []; const L = rango(60, () => Duelo._.sortea({ n: 3, L: [], niv: v })).flat(); return [v, L.every(k => g.some(q => q[0] === SALTO[k].g))]; }));
      ok(N.every(x => x[1]), 'y en cada nivel, solo los suyos', N);
      ok(!S.malos && !S.fuera && S.van === S.hay - 2 && S.max < S.min * 4, 'el toro reparte entre todos los temas menos los dos más cortos', S);
    },
  };
  const pide = process.argv.slice(2);
  await aLaVez(ok, Object.fromEntries(Object.entries(casos).filter(([k]) => !pide.length || pide.includes(k))));
});
