// El juego solo con el teclado: el foco siempre a la vista, el botón de volver del navegador y las animaciones desactivadas.
//   node teclado.js
const { corre, aLaVez, CON_TODOS } = require('./comun.js');

corre({}, async (W, ok) => {
  const foco = p =>
    p.evaluate(() => {
      const e = document.activeElement;
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return {
        id: e.id,
        texto: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40),
        tipo: e.tagName,
        marcado: (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none',
        aLaVista: r.width > 0 && r.bottom > 0 && r.top < innerHeight,
      };
    });
  const abre = async (h, { guardado, ...o } = {}) => {
    const p = await W.nueva(1280, 800, o);
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(false, 'error en la página', e.message));
    if (guardado) await p.addInitScript(g => { if (!localStorage.getItem('eppur-1')) localStorage.setItem('eppur-1', JSON.stringify(g)); }, guardado);
    await p.goto(W.u + h);
    await p.waitForTimeout(1300);
    return p;
  };
  const va = (p, h) => p.evaluate(h => { location.hash = h; }, h);
  const enfoca = (p, s) => p.evaluate(s => document.querySelector(s).focus(), s);
  const texto = (p, s) => p.$eval(s, e => e.textContent);

  await aLaVez(ok, {
    async baraja() {
      const p = await abre('#');
      const V = [];
      for (let i = 0; i < 5; i++) {
        await p.keyboard.press('Tab');
        V.push(await foco(p));
      }
      ok(V.every(v => v.marcado && v.aLaVista), 'portada: el foco se ve en todo', V);
      ok(V.some(v => v.texto.startsWith('La baraja')), 'portada: se llega a los modos', V.map(v => v.texto));
      await enfoca(p, '#letrero a');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(900);
      ok((await foco(p)).tipo === 'H1', 'al cambiar de página, el foco va al título', await foco(p));
      await enfoca(p, '#mazos a');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(1100);
      await enfoca(p, '#tablero button');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(1300);
      ok((await foco(p)).id === 'grande', 'la carta coge el foco', await foco(p));
      await p.keyboard.press('Enter');
      await p.waitForTimeout(900);
      ok((await foco(p)).id === 'cierra', 'en la explicación, el foco está en cerrar', await foco(p));
      const L = [];
      for (let i = 0; i < 12; i++) {
        await p.keyboard.press('Tab');
        L.push(await foco(p));
      }
      ok(L.every(v => v.marcado || v.tipo === 'BODY'), 'la explicación: el foco se ve en todo', L.filter(v => !v.marcado));
      ok(L.some(v => v.id === 'mEsp') && L.some(v => /Acertada/.test(v.texto)) && L.some(v => v.tipo === 'INPUT'), 'se llega a las versiones, a los mandos y a la nota', L.map(v => v.texto));
      await p.focus('#mEsp');
      await p.keyboard.press('Enter');
      ok(await p.$eval('#cuerpo', e => e.classList.contains('esp')), 'cambia a especialistas');
      await p.evaluate(() => [...document.querySelectorAll('.juicio button')].find(b => /Acertada/.test(b.textContent)).focus());
      await p.keyboard.press('Enter');
      await p.waitForTimeout(900);
      ok(!(await p.$eval('#carta', e => e.open)) && (await foco(p)).texto.includes('Acertada'), 'al puntuar, vuelve a la mesa con el foco en la carta', await foco(p));
      ok(/^\D*1 de \d+ cartas, 1 punto$/.test(await texto(p, '#marca')), 'el marcador cuenta la carta', await texto(p, '#marca'));
      await va(p, '#mecanica-5');
      await p.waitForTimeout(1100);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(900);
      ok(!(await p.$eval('#carta', e => e.open)), 'Escape cierra la carta');
      await p.goBack();
      await p.waitForTimeout(900);
      ok(await p.$eval('#carta', e => e.open), 'el atrás del navegador vuelve a la carta');
      await p.goBack();
      await p.waitForTimeout(900);
      ok(!(await p.$eval('#carta', e => e.open)) && (await p.$eval('#seccion', e => !e.hidden)), 'y otra vez atrás, a la mesa');
    },
    async personajes() {
      const p = await abre('#elenco', { guardado: { cielo: CON_TODOS } });
      await enfoca(p, '#gradas .pose[data-id="noether"]');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(400);
      ok((await texto(p, '#carnet h2')) === 'Emmy Noether' && (await p.evaluate(() => G.sab)) === 'noether', 'se elige personaje con el teclado', await texto(p, '#carnet h2'));
      ok((await foco(p)).marcado, 'con el foco a la vista');
      await p.reload();
      await p.waitForTimeout(1200);
      ok((await p.evaluate(() => G.sab)) === 'noether', 'y se recuerda al volver');
      await p.goto(W.u + '#');
      await p.waitForTimeout(900);
      ok(/Noether/.test(await texto(p, '#miNombre')), 'sale en la portada');
    },
    async mandos() {
      const p = await abre('#mecanica');
      await va(p, '#mecanica-' + (await p.evaluate(() => MAZOS.mecanica.findIndex(c => SIM[c.s].c.length > 1) + 1)));
      await p.waitForTimeout(1200);
      await p.click('#grande');
      await p.waitForTimeout(900);
      const antes = await texto(p, '#mandos output');
      await p.focus('#mandos input');
      for (let k = 0; k < 5; k++) await p.keyboard.press('ArrowRight');
      await p.waitForTimeout(200);
      ok(antes !== (await texto(p, '#mandos output')), 'el mando responde a las flechas', antes);
      const huella = () =>
        p.evaluate(() => {
          const c = document.getElementById('lienzo');
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
          let h = 0;
          for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) | 0;
          return h;
        });
      const h1 = await huella();
      await p.waitForTimeout(500);
      ok(h1 !== (await huella()), 'el modelo se mueve');
      await p.evaluate(() => [...document.querySelectorAll('#mandos button')].find(b => /Pausar/.test(b.textContent)).click());
      await p.waitForTimeout(200);
      const h2 = await huella();
      await p.waitForTimeout(500);
      ok(h2 === (await huella()), 'y se pausa');
    },
    async sinAnimaciones() {
      const p = await abre('#', { reducedMotion: 'reduce' });
      const huella = () =>
        p.evaluate(() => {
          const c = document.getElementById('cuadro');
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
          let h = 0;
          for (let i = 0; i < d.length; i += 101) h = (h * 31 + d[i]) | 0;
          return h;
        });
      const a = await huella();
      await p.waitForTimeout(900);
      ok(a && a === (await huella()), 'sin animaciones, la portada está pintada y quieta', a);
      await va(p, '#ruleta');
      await p.waitForTimeout(500);
      await p.click('#ruEmpieza');
      await p.waitForTimeout(500);
      await p.click('#ruGira');
      await p.waitForTimeout(700);
      ok(await p.$eval('#ruPanel', e => e.open), 'sin animaciones, la ruleta da el resultado sin girar');
      await p.goto(W.u + '#salto');
      await p.waitForTimeout(1500);
      ok(/Siete preguntas/.test(await texto(p, '#saDice')), 'sin animaciones, El gran salto se presenta', await texto(p, '#saDice'));
    },
  });
});
