// Pasa por todas las pantallas a cada tamaño y busca lo que se sale, se corta o se pisa, letra de menos de 13 px, la que no se lee sobre su fondo y botones de menos de 44 px.
//   node pantallas.js                            los cinco tamaños de siempre
//   node pantallas.js 412x915,320x568            otros
//   FOTOS=/tmp/fotos node pantallas.js 390x844   además, una captura de cada pantalla
const { corre, reparte, LETRAS } = require('./comun.js');

const TAMANOS = '360x640,390x844,768x1024,844x390,1280x800';

// Se ejecuta dentro de la página, sobre la pantalla que haya abierta
const AUDITA = () => {
  const mal = [];
  const ancho = document.documentElement.clientWidth;
  const alto = innerHeight;
  const dialogo = [...document.querySelectorAll('dialog[open]')].pop();
  const raiz = dialogo || document.querySelector('.pag:not([hidden])');
  const nombre = e => {
    if (e.id) return '#' + e.id;
    const padre = e.closest('[id]');
    const clase = typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '';
    return (padre ? '#' + padre.id + ' ' : '') + e.tagName.toLowerCase() + clase;
  };
  const seVe = e => {
    for (let x = e; x && x !== document.documentElement; x = x.parentElement) {
      const s = getComputedStyle(x);
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false;
    }
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const soloLector = e => e.closest('.solo, .katex-mathml, [aria-hidden="true"] canvas');
  const recortado = e => {
    for (let x = e.parentElement; x && x !== raiz; x = x.parentElement) if (getComputedStyle(x).overflowX !== 'visible') return true;
    return false;
  };
  const RETRATOS = '.naipe, .yo, .asoma, input, textarea'; // el personaje asoma a propósito por su ventanita

  if (document.documentElement.scrollWidth > ancho) mal.push(`la página se ensancha a ${document.documentElement.scrollWidth}`);
  const todo = [...raiz.querySelectorAll('*')].filter(e => !soloLector(e) && !e.closest('.katex') && seVe(e));
  for (const e of todo) {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    if ((r.right > ancho + 1 || r.left < -1) && !recortado(e) && s.position !== 'fixed') mal.push(`se sale (de ${Math.round(r.left)} a ${Math.round(r.right)}, y hay ${ancho}): ${nombre(e)}`);
    if (e.scrollWidth > e.clientWidth + 1 && s.overflowX !== 'visible' && e.clientWidth && !e.matches(RETRATOS)) mal.push(`se corta (${e.scrollWidth} en ${e.clientWidth}): ${nombre(e)}`);
  }

  for (const e of todo.filter(e => e.matches('a[href], button, input, textarea, [role="switch"]'))) {
    const r = e.getBoundingClientRect();
    const enTexto = e.matches('p a'); // un enlace dentro de una frase no puede ser más alto que su renglón
    const alFoco = e.classList.contains('alfoco') && document.activeElement !== e;
    if (e.matches('input[type="range"]')) {
      if (r.height < 40) mal.push(`mando de ${Math.round(r.height)} de alto: ${nombre(e)}`);
    } else if ((r.width < 43.5 || r.height < 43.5) && !enTexto && !alFoco) mal.push(`botón de ${Math.round(r.width)} × ${Math.round(r.height)}: ${nombre(e)} «${e.textContent.trim().slice(0, 24)}»`);
    if (!e.textContent.trim() && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.labels?.length) mal.push('sin nombre para los lectores de pantalla: ' + nombre(e));
  }

  const textos = [];
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode;
    const e = n.parentElement;
    if (!n.data.trim() || soloLector(e) || !seVe(e)) continue;
    const letra = parseFloat(getComputedStyle(e).fontSize);
    if (letra < 13 && !e.closest('.katex')) mal.push(`letra de ${letra.toFixed(1)}: ${nombre(e)} «${n.data.trim().slice(0, 24)}»`);
    const R = document.createRange();
    R.selectNodeContents(n);
    for (const r of R.getClientRects()) if (r.width > 2 && r.bottom > 0 && r.top < alto) textos.push([r, e, n.data.trim().slice(0, 28)]);
  }
  const aLaVista = textos.filter(([r, e]) => {
    const h = document.elementFromPoint(Math.min(ancho - 1, Math.max(0, r.left + r.width / 2)), Math.min(alto - 1, Math.max(0, r.top + r.height / 2)));
    return (h && (h === e || e.contains(h) || h.contains(e))) || (e.closest('#saRotulos, #ruNombres') && !dialogo);
  });
  for (let i = 0; i < aLaVista.length; i++)
    for (let j = i + 1; j < aLaVista.length; j++) {
      const [a, x, s] = aLaVista[i];
      const [b, y, t] = aLaVista[j];
      if (x === y || x.contains(y) || y.contains(x) || (x.closest('.katex') && x.closest('.katex') === y.closest('.katex'))) continue;
      const comun = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const altura = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (comun > 3 && altura > Math.min(a.height, b.height) * 0.42) mal.push(`textos pisados: «${s}» y «${t}»`);
    }
  return [...new Set(mal)];
};

corre({ reducedMotion: 'reduce' }, async (W, ok) => {
  const tamanos = (process.argv[2] || TAMANOS).split(',');
  const R = Object.fromEntries(tamanos.map(t => [t, []]));
  const vistas = Object.fromEntries(tamanos.map(t => [t, 0]));

  await reparte(4, tamanos.flatMap(t => ['baraja', 'examen y ruleta', 'salto', 'duelo', 'cielo', 'evento', 'biblioteca'].map(g => [t, g])), async ([t, grupo]) => {
    const [ancho, alto] = t.split('x').map(Number);
    const tactil = ancho < 1100;
    const p = await W.nueva(ancho, alto, { hasTouch: tactil, isMobile: tactil });
    p.setDefaultTimeout(9000);
    const mira = async (nombre, ms = 260) => {
      await p.waitForTimeout(ms);
      for (const x of [...(await p.evaluate(AUDITA)), ...(await p.evaluate(LETRAS))]) R[t].push(`[${nombre}] ${x}`);
      vistas[t]++;
      await W.foto(p, `${t}-${nombre}`);
    };
    const va = async h => {
      await p.evaluate(h => { location.hash = h; }, h);
      await p.waitForTimeout(320);
    };
    const toca = s => p.evaluate(s => document.querySelector(s).click(), s);
    const pon = (s, v) => p.$eval(s, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); }, v);
    try {
      await p.goto(W.u + { baraja: '#', 'examen y ruleta': '#examen', salto: '#salto', duelo: '#duelo', cielo: '#cielo', evento: '#evento', biblioteca: '#biblioteca' }[grupo]);
      await p.waitForTimeout(1100);
      if (grupo === 'baraja') {
        await mira('00-portada');
        await va('#baraja');
        await mira('01-mazos');
        await p.evaluate(() => { for (let i = 0; i < 48; i++) if (i % 3 !== 1) G.cartas.ecuaciones[i] = i % 3; });
        await va('#ecuaciones');
        await mira('02-mesa', 500);
        await va('#geometria');
        await mira('02-mesa-primero', 500);
        await va('#mecanica-31');
        await mira('03-carta');
        await toca('#grande');
        await mira('04-explicacion', 500);
        await va('#mecanica');
        await va('#elenco');
        await mira('05-personajes');
      } else if (grupo === 'examen y ruleta') {
        await mira('06-examen');
        await pon('#exN', 5);
        await toca('#exEmpieza');
        await p.waitForSelector('#exPregunta .opcion');
        await mira('07-pregunta');
        for (let i = 0; i < 5; i++) {
          await p.waitForSelector('#exPregunta .opcion:not([disabled])');
          await p.evaluate(i => [...document.querySelectorAll('#exPregunta .opcion')].find(x => (x.dataset.k === '0') === i > 0).click(), i);
          await p.waitForSelector('#exPie:not([hidden]) button');
          if (!i) await mira('08-corregida');
          await toca('#exPie button');
          await p.waitForTimeout(120);
        }
        await p.waitForSelector('#exNota:not([hidden])');
        await mira('09-nota', 500);
        await p.evaluate(() => { ruta.sal = 1; });
        await va('#ruleta');
        await mira('10-ruleta');
        await toca('#ruRueda [data-v="primero"]');
        await mira('10-ruleta-primero');
        await toca('#ruMas');
        await toca('#ruMas');
        await toca('#ruEmpieza');
        await mira('11-plaza', 600);
        await p.evaluate(() => Ruleta._.cae('rana'));
        await mira('12-rana', 500);
        await toca('#ruDentro [data-k]');
        await p.waitForSelector('#ruPreg .opcion');
        await mira('13-pregunta', 400);
        await toca('#ruPreg .opcion');
        await mira('14-corregida', 400);
      } else if (grupo === 'duelo') {
        await p.waitForFunction(() => typeof SALTO !== 'undefined');
        await mira('27-duelo', 500);
        await toca('#duComo [data-v="aqui"]');
        await p.evaluate(() => { const L = Object.keys(SALTO).sort((a, b) => SALTO[b].t.length - SALTO[a].t.length); G.duelo.aj.L = L.slice(0, 3); G.duelo.aj.n = 3; document.querySelector('#duAsaltos [data-v="3"]').click(); $('duComo').scrollIntoView(); });
        await mira('28-duelo-aqui');
        await p.evaluate(() => $('duReglas').scrollIntoView());
        await mira('29-lo-que-pega');
        await toca('#duTema');
        await mira('30-temas', 400);
        await toca('#duTemasYa');
        await p.fill('#duYo', 'Maximiliana de Alba');
        await toca('#duEmpieza');
        await mira('31-antes-del-asalto');
        await toca('#duYa');
        await p.evaluate(() => { const c = Duelo._.X.c; for (const k of [0, 1, 2, 3, 4, 3, 2]) { $('duTexto').value = c.r.filter(x => x.k === k).sort((a, b) => b.n.length - a.n.length)[$('duDichas').children.length].n; $('duForma').requestSubmit(); } });
        await mira('32-asalto');
        await p.fill('#duTexto', 'patata');
        await p.press('#duTexto', 'Enter');
        await mira('33-no-vale');
        for (let i = 0; i < 6; i++) {
          if (await p.$eval('#duAsalto', e => e.hidden)) await toca('#duYa');
          await toca('#duAcabar');
          if (i === 2) await mira('34-le-toca-al-otro');
          if (i === 5) await mira('35-resultado', 500);
        }
        await p.evaluate(() => $('duLista').scrollIntoView());
        await mira('36-lo-que-ha-dicho-cada-uno');
        await p.evaluate(async () => { const e = o => Object.assign({ v: 1, i: 'abcd' + Math.random().toString(36).slice(2, 6), l: ['particulas'], a: ['Maximiliana de Alba', 'curie', [[1, 2, 3, 9, 30]]] }, o); await Duelo.llega(await Paquete.mete(e({}))); });
        await mira('37-llega-un-reto', 400);
        await p.evaluate(() => { $('duOtroDia').click(); Duelo._.combate({ i: 'abcd99', L: ['particulas'], A: { n: 'Maximiliana de Alba', s: 'curie', r: [[1, 2, 3, 9, 30]] }, B: { n: '', s: 'gauss', r: [[1, 2]] } }, 'A', { como: 'amigo' }); });
        await mira('38-un-duelo-por-enlace', 400);
        await toca('#duAtras');
        await p.evaluate(() => { G.duelo.l = ['Maximiliana de Alba', ''].map((n, k) => ({ i: 'abcd7' + k, L: ['particulas'], A: { n: '', s: 'curie', r: [[1, 2]] }, B: { n, s: ['gauss', 'curie'][k], r: [[3]] } })); $('duAtras').click(); location.hash = '#elenco'; });
        await p.waitForTimeout(400);
        await va('#duelo');
        await p.evaluate(() => $('duLlegan').scrollIntoView({ block: 'center' }));
        await mira('53-te-han-contestado', 400);
        await p.evaluate(() => $('hViejos').scrollIntoView());
        await mira('39-tus-duelos', 400);
      } else if (grupo === 'cielo') {
        await mira('19-cielo');
        await toca('#ciMonedas [data-v="prisma"]');
        await p.evaluate(() => $('ciMonedas').scrollIntoView({ block: 'center' }));
        await mira('40-con-un-prisma');
        await toca('#ciMonedas [data-v="eclipse"]');
        await mira('41-con-un-eclipse');
        await p.evaluate(() => $('ciQuien').scrollIntoView());
        await toca('#ciGradas [data-id="oppenheimer"]');
        await mira('20-quien-falta');
        await p.evaluate(() => $('ciCaen').scrollIntoView());
        await mira('21-como-se-ganan');
        await p.evaluate(() => scrollBy(0, innerHeight * 0.7));
        await mira('42-prismas-y-eclipses');
        await p.evaluate(() => { scrollTo(0, 0); Cielo._.C().s.push('kovalevskaya'); Cielo._.revela('kovalevskaya', 2); });
        await mira('22-capsula-abierta', 500);
        await p.evaluate(() => $('revela').close());
        await va('#perfil');
        await mira('23-perfil');
        await p.evaluate(() => $('peLogros').scrollIntoView());
        await mira('24-logros');
        await p.evaluate(async () => Perfil.llega(await Perfil._.empaqueta()));
        await mira('25-llega-una-partida');
        await p.evaluate(() => $('peTrae').close());
        await va('#elenco');
        await toca('#gradas [data-id="leibniz"]');
        await mira('26-en-sombra');
        await toca('#elOrden [data-v="banda"]');
        await toca('#gradas [data-id="kepler"]');
        await p.evaluate(() => document.querySelectorAll('#gradas .gremio')[3].scrollIntoView());
        await mira('43-por-rareza');
      } else if (grupo === 'evento') {
        await mira('44-colaboracion');
        const id = await p.evaluate(() => { const id = Eventos.ahora().q[0]; [0, 1, 2].forEach(j => { Eventos._.G_(SABIOS[id].ev).p[id + j] = 9999; }); Eventos._.elige(id); $('evCarnet').scrollIntoView(); return id; });
        await mira('45-a-punto-de-encender');
        await p.evaluate(() => $('evOtras').scrollIntoView());
        await mira('46-las-que-vienen');
        await p.evaluate(id => Eventos._.despierta(id), id);
        await mira('47-la-dinamo', 1700);
        await mira('48-con-luz', 4600);
        await p.evaluate(() => $('revela').close());
        await va('#elenco');
        await p.evaluate(id => { document.querySelector(`#gradas [data-id="${id}"]`).click(); document.querySelector(`#gradas [data-id="${id}"]`).scrollIntoView({ block: 'center' }); }, id);
        await mira('49-en-el-elenco');
      } else if (grupo === 'biblioteca') {
        await p.evaluate(() => { G.bib.q.x = 15; G.bib.gl.y27 = 1; for (const l of LIBROS) for (let i = 0; i < l.C.length; i++) if (i % 3) Biblioteca._.pone(l, i, 1 + (i % 5 === 0)); Biblioteca._.pinta(); });
        await p.waitForFunction(() => !document.querySelector('#avisos *'), null, { timeout: 8000 }).catch(() => {});
        await mira('50-biblioteca');
        for (const [n, s] of [['51-los-libros', '#biLibros'], ['52-los-cuartos', '#biGana'], ['53-los-periodos', '#biPer']]) { await p.evaluate(s => document.querySelector(s).scrollIntoView(), s); await mira(n); }
        for (const [n, l] of [['54-efemerides', 'efemerides'], ['55-cuerpos', 'cuerpos']]) { await va('#biblioteca-' + l); await mira(n, 500); }
        await toca('#liHojas .mini[data-v="0"]');
        await mira('56-la-que-falta');
        await toca('#liHojas .mini[data-v="1"]');
        await mira('57-lamina', 500);
        await p.evaluate(() => $('lamina').close());
        // la que más texto lleva y la de nombre más largo
        for (const [n, l, k] of [['58-lamina-larga', 7, 'C.reduce((m, c, i) => c.t.length + c.d.length > C[m].t.length + C[m].d.length ? i : m, 0)'], ['59-nombre-largo', 4, 'C.reduce((m, c, i) => c.n.length > C[m].n.length ? i : m, 0)']]) { await p.evaluate(([l, k]) => { const C = LIBROS[l].C; return Biblioteca._.mira(LIBROS[l], eval(k)); }, [l, k]); await mira(n, 400); await p.evaluate(() => $('lamina').close()); }
        await va('#biblioteca');
        await toca('#biCorriente');
        await mira('60-sobre', 500);
        await p.evaluate(() => { const s = Biblioteca._.st; if (s.f === 'cae') $('soSigue').click(); });
        await p.waitForFunction(() => Biblioteca._.st.f === 'pila');
        await mira('61-boca-abajo');
        await toca('#soSigue');
        await p.waitForFunction(() => Biblioteca._.st.f === 'vista');
        await mira('62-del-sobre', 400);
        await toca('#soTodas');
        await mira('63-las-cinco', 500);
      } else {
        await mira('15-salto');
        await toca('#saLibre');
        await p.waitForSelector('#saTarjeta:not([hidden])');
        await p.fill('#saTexto', 'a');
        await mira('16-tarjeta', 500);
        for (let i = 0; i < 7; i++) {
          await p.waitForSelector('#saTarjeta:not([hidden])');
          const x = await p.evaluate(i => Salto.X.c.r.find(x => x.k === [4, 5, 3, 2, 5, 4, 1][i])?.n || Salto.X.c.r[0].n, i);
          await p.fill('#saTexto', x);
          await p.press('#saTexto', 'Enter');
          await p.waitForTimeout(150);
          if ((await p.$('#saPista .losa')) && (await p.$eval('#saPie', e => e.hidden))) await toca('#saPista .losa');
          await p.waitForSelector('#saPie:not([hidden]) .losa');
          if (i === 2) await mira('17-altura');
          await toca('#saPie .losa');
          await p.waitForTimeout(150);
        }
        await p.waitForSelector('#saFin:not([hidden])');
        await mira('18-final', 700);
      }
    } catch (e) {
      R[t].push(`se ha cortado en ${grupo}: ${e.message.split('\n')[0]}`);
      await W.foto(p, `${t}-corte-${grupo}`).catch(() => {});
    }
    R[t].push(...p.er);
    await p.context().close();
  });

  for (const t of tamanos) ok(!R[t].length && vistas[t] === 67, `${vistas[t]} pantallas a ${t.replace('x', ' × ')}`, [...new Set(R[t])].join('\n          '));
});
