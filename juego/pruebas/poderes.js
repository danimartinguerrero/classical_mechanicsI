// Los 80 poderes, los de la colaboración incluidos, usados de verdad en partidas enteras: que ayuden, que no quiten la respuesta buena, que se gasten y que nada se quede colgado.
//   node poderes.js examen | ruleta | salto [parte de 0 a 3]     sin parte, las cuatro a la vez
//   DETALLE=1 node poderes.js salto 0                            además, lo que dice cada poder
//   QUIENES=jekyll,nemo node poderes.js examen                   solo esos
const { corre, reparte, CON_TODOS, EV_TODOS, LETRAS } = require('./comun.js');

const [modo = 'examen', parte] = process.argv.slice(2);

// Las tres funciones corren dentro de la página. Devuelven [nombre, fallos, detalle] por partida
const JUEGAN = {
  async examen(quienes) {
    const ms = t => new Promise(ya => setTimeout(ya, t));
    const $ = i => document.getElementById(i);
    const R = [];
    const uno = L => L[Math.floor(Math.random() * L.length)];
    // si el poder pregunta algo, se contesta
    const decide = async () => {
      for (let i = 0; i < 8; i++) {
        const P = Pregunta.viva;
        if (!P) return;
        const b = [...document.querySelectorAll('#exPregunta .lema :is(.elige-uno, .descarga) button:not(:disabled)')];
        if (b.length && P.caja.classList.contains('decide')) uno(b).click();
        else if (P.sonda && b.length && (i > 5 || Math.random() < 0.5)) uno(b).click();
        else if (P.sonda) uno(P.B.filter(x => !x.disabled)).click();
        else if (!P.ocupada) return;
        await ms(55);
      }
    };
    for (const sab of quienes)
      for (const acierta of [true, false]) {
        const mal = [];
        const dicho = [];
        G.sab = sab;
        G.medio = null;
        // se empieza con un código, como si lo mandara un amigo
        Examen.entra();
        await ms(5);
        $('exClave').value = Examen.cifra({ tema: uno(['mecanica', 'calculo', 'electromagnetismo', 'fisica2']), n: 8, op: 4 + Math.round(Math.random()), niv: 0, resta: Math.random() < 0.5 }, Math.floor(Math.random() * 131072));
        $('exCodigo').requestSubmit();
        await ms(30);
        let usos = 0;
        let pasos = 0;
        while (!$('exCurso').hidden && pasos++ < 30) {
          let P = Pregunta.viva;
          if (!P) break;
          await decide();
          P = Pregunta.viva;
          if (P && !P.hecha && P.boton.classList.contains('lista') && !P.usado) {
            P.boton.click();
            usos++;
            await ms(70);
            mal.push(...LETRAS());
            await decide();
            await ms(30);
            const z = document.querySelector('#exPregunta .lema');
            dicho.push((z.hidden ? '(sin texto)' : z.textContent.trim()) + (Pregunta.viva !== P ? ' [cambia de pregunta]' : ''));
          }
          for (let i = 0; i < 60 && Pregunta.viva?.ocupada; i++) await ms(20);
          P = Pregunta.viva;
          if (!P) {
            await ms(20);
            continue;
          }
          if (P.B.find(x => x.dataset.k === '0').disabled && !P.hecha) mal.push('ha quitado la respuesta buena');
          if (!P.B.some(x => !x.disabled) && !P.hecha) mal.push('no queda ninguna opción');
          for (let n = 0; Pregunta.viva === P && !P.hecha && n < 12; n++) {
            const L = P.B.filter(x => !x.disabled && !(P.marca && P.M.includes(+x.dataset.k)));
            const buena = L.find(x => x.dataset.k === '0');
            const malas = L.filter(x => x.dataset.k !== '0');
            const quiero = Math.random() < (acierta ? 0.8 : 0.35);
            ((P.falsa ? !quiero : quiero) ? buena || malas[0] : uno(malas) || buena).click();
            await ms(12);
            for (let i = 0; i < 60 && P.ocupada; i++) await ms(15);
          }
          if (!P.hecha) mal.push('no se puede contestar');
          const s = document.querySelector('#exPie .losa');
          if (!s || $('exPie').hidden) {
            mal.push('no sale el botón de seguir');
            break;
          }
          s.click();
          await ms(15);
        }
        const nota = $('exNota').hidden ? '' : `${$('exCifra').textContent} · ${$('exCuenta').textContent}`;
        if (!nota) mal.push('el examen no llega a la nota');
        if (!usos) mal.push('no se ha llegado a usar');
        if (/NaN|undefined|null/.test(nota + dicho.join())) mal.push('texto raro: ' + nota + dicho.join(' / '));
        R.push([sab, mal, `${usos} usos · ${nota}\n        ` + [...new Set(dicho)].join('\n        ')]);
      }
    return R;
  },

  async ruleta(quienes) {
    const ms = t => new Promise(ya => setTimeout(ya, t));
    const $ = i => document.getElementById(i);
    const uno = L => L[Math.floor(Math.random() * L.length)];
    const R = [];
    let SECTORES = [];
    const decide = async () => {
      for (let i = 0; i < 8; i++) {
        const P = Pregunta.viva;
        const e = [...document.querySelectorAll('#ruDentro [data-k]:not(.opcion)')].filter(x => x.offsetParent);
        if ($('ruPanel').open && e.length && !document.querySelector('#ruPreg')) {
          uno(e).click();
          await ms(40);
          continue;
        }
        if (!P) return;
        const b = [...document.querySelectorAll('#ruPreg .lema :is(.elige-uno, .descarga) button:not(:disabled)')];
        if (b.length && P.caja.classList.contains('decide')) uno(b).click();
        else if (P.sonda && b.length && (i > 5 || Math.random() < 0.5)) uno(b).click();
        else if (P.sonda) uno(P.B.filter(x => !x.disabled)).click();
        else if (!P.ocupada) return;
        await ms(55);
      }
    };
    for (const sab of quienes)
      for (const como of ['contra', 'equipo']) {
        const mal = [];
        const dicho = [];
        const premios = [];
        G.ruAjustes = { modo: como, rueda: uno(['primero', 'segundo', 'mezcla']), J: [{ sab, nom: 'Ana' }, { sab: 'newton', nom: 'Bea' }, { sab: 'curie', nom: 'Leo' }], meta: 7, niv: 0 };
        Ruleta.entra();
        await ms(20);
        $('ruEmpieza').click();
        await ms(60);
        const _ = Ruleta._;
        SECTORES = [..._.S.rueda, 'rana'];
        let usos = 0;
        let pasos = 0;
        let dobles = 0;
        while (_.S && _.S.fin === undefined && pasos++ < 90) {
          const j = _.S.J[_.S.i];
          const f = $('ruFuerza');
          if (j.sab === sab && !f.hidden && f.classList.contains('lista') && Math.random() < 0.5) {
            f.click();
            usos++;
            await ms(80);
            mal.push(...LETRAS());
            dicho.push('antes de girar: ' + ($('ruPanel').open ? $('ruDentro').innerText.replace(/\s+/g, ' ').slice(0, 70) : $('ruDice').textContent));
          }
          if (!$('ruPanel').open) {
            if (j.pod.vuelve) $('ruGira').click();
            else {
              const k = Math.floor(Math.random() * 8);
              _.W.k = k;
              _.W.a = -Math.PI / 2 - ((k + 0.5) * Math.PI) / 4;
              _.cae(SECTORES[k]);
            }
            await ms(20);
            const palanca = [...document.querySelectorAll('#ruDentro.palanca [data-d]')];
            if ($('ruPanel').open && palanca.length) {
              const x = uno(palanca.slice(0, 3));
              const d = +x.dataset.d;
              const debe = (_.W.k + d + 8) % 8;
              x.click();
              await ms(d ? 1500 : 60);
              if (d && _.W.k !== debe) mal.push(`la palanca cae en ${SECTORES[_.W.k]} y no en ${SECTORES[debe]}`);
            }
          }
          await decide();
          let P = Pregunta.viva;
          if (!P) {
            mal.push('se queda sin pregunta: ' + $('ruDice').textContent);
            break;
          }
          // los medallones se cuentan antes del poder, que puede acabar contestando
          const tiene = () => (como === 'equipo' ? _.S.med : j.med).length;
          const tenia = tiene();
          if (j.sab === sab && P.boton?.classList.contains('lista') && !P.usado) {
            P.boton.click();
            usos++;
            await ms(80);
            mal.push(...LETRAS());
            await decide();
            const z = document.querySelector('#ruPreg .lema');
            dicho.push(!$('ruPanel').open ? 'fuera: ' + $('ruDice').textContent : z && !z.hidden ? z.textContent.trim() : document.querySelector('.quienes span')?.textContent || '');
          }
          if (!$('ruPanel').open) continue;
          for (let i = 0; i < 60 && Pregunta.viva?.ocupada; i++) await ms(20);
          if (!Pregunta.viva) await decide();
          P = Pregunta.viva;
          if (!P) {
            mal.push('se queda sin pregunta después del poder');
            break;
          }
          if (P.B.find(x => x.dataset.k === '0').disabled && !P.hecha) mal.push('ha quitado la respuesta buena');
          for (let n = 0; Pregunta.viva === P && !P.hecha && n < 12; n++) {
            const L = P.B.filter(x => !x.disabled && !(P.marca && P.M.includes(+x.dataset.k)));
            const buena = L.find(x => x.dataset.k === '0');
            const malas = L.filter(x => x.dataset.k !== '0');
            const quiero = Math.random() < 0.6;
            ((P.falsa ? !quiero : quiero) ? buena || malas[0] : uno(malas) || buena).click();
            await ms(10);
            for (let i = 0; i < 60 && P.ocupada; i++) await ms(15);
          }
          const em = document.querySelector('#ruPie em');
          if (em) premios.push(em.textContent);
          // si se jugaba más de un medallón y acierta quien ha lanzado el poder, se lleva todos los que falten hasta llegar a siete
          if (P.v >= 2 && j.sab === sab && document.querySelector('#ruPie .dicho b')?.classList.contains('bien')) {
            dobles++;
            const debe = Math.min(7, tenia + Math.floor(P.v));
            if (tiene() !== debe) mal.push(`se jugaba ${P.v} medallones y pasa de ${tenia} a ${tiene()}`);
          }
          const s = document.querySelector('#ruPie .losa');
          if (!s || $('ruPie').hidden) {
            mal.push('no sale el botón de seguir');
            break;
          }
          s.click();
          await ms(15);
        }
        const S = _.S;
        const fin = $('ruDice').textContent;
        if (S && S.fin === undefined) mal.push(`la partida no acaba en ${pasos} turnos: ${fin}`);
        if (!usos) mal.push('no se ha llegado a usar');
        if (/NaN|undefined|null|\[object/.test(fin + dicho.join() + premios.join())) mal.push('texto raro: ' + [fin, ...dicho, ...premios].join(' / '));
        if (S && (S.modo === 'equipo' ? [S.med] : S.J.map(x => x.med)).some(m => new Set(m).size < m.length)) mal.push('un medallón repetido');
        R.push([`${sab}, ${como === 'equipo' ? 'en equipo' : 'uno contra otro'}`, mal, `${usos} usos, ${dobles} por más de un medallón · ${fin}\n        ` + [...new Set(dicho)].slice(0, 5).join('\n        ') + '\n          · ' + [...new Set(premios)].slice(0, 6).join('\n          · ')]);
      }
    return R;
  },

  async salto(quienes) {
    const ms = t => new Promise(ya => setTimeout(ya, t));
    const $ = i => document.getElementById(i);
    const uno = L => L[Math.floor(Math.random() * L.length)];
    const seVe = e => e && !e.hidden && e.offsetParent;
    const R = [];
    for (const sab of quienes)
      for (const reloj of [true, false]) {
        const mal = [];
        const dicho = [];
        const carteles = [];
        G.sab = sab;
        G.salto = { calma: !reloj };
        $('saLibre').click();
        await ms(40);
        let usos = 0;
        let pasos = 0;
        while (!$('saJuego').hidden && pasos++ < 14) {
          const X = Salto.X;
          if (!X) break;
          if ($('saPoder').classList.contains('lista') && !X.y.usado) {
            $('saPoder').click();
            usos++;
            await ms(80);
            mal.push(...LETRAS());
            for (let i = 0; i < 4; i++) {
              const e = [...document.querySelectorAll('#saDon :is(.elige-uno, .descarga) button:not(:disabled)')];
              if (!seVe($('saDon')) || !e.length || !X.quieto) break;
              uno(e).click();
              await ms(60);
            }
            if (sab === 'wu') await ms(120);
            dicho.push((X.hecha ? $('saCartel').textContent : $('saDon').innerText).replace(/\s+/g, ' ').trim());
          }
          for (let i = 0; i < 8 && !X.hecha; i++) {
            const e = [...document.querySelectorAll('#saDon :is(.elige-uno, .descarga) button:not(:disabled)')];
            if (e.length && seVe($('saDon')) && Math.random() < 0.6) {
              uno(e).click();
              await ms(40);
              continue;
            }
            const k = Math.floor(Math.random() * 5);
            const L = X.c.r.filter(x => x.k === k);
            const a = uno(L.length ? L : X.c.r).a[0];
            $('saTexto').value = '';
            for (const l of a.slice(0, 4)) {
              $('saTexto').value += l;
              $('saTexto').dispatchEvent(new InputEvent('input', { data: l, inputType: 'insertText' }));
            }
            $('saTexto').value = a;
            $('saForma').requestSubmit();
            await ms(25);
            const s = document.querySelector('#saPista .losa');
            if (!X.hecha && s && seVe($('saPista'))) {
              s.click();
              await ms(20);
            }
          }
          if (!X.hecha) {
            $('saPaso').click();
            await ms(20);
          }
          if (!X.hecha) {
            mal.push('no se puede cerrar la pregunta');
            break;
          }
          await ms(20);
          carteles.push($('saCartel').textContent.trim().replace(/\s+/g, ' ') + ' // ' + (document.querySelector('#saPie .don')?.textContent || ''));
          const repite = document.querySelector('#saPie [data-d]');
          const s = document.querySelector('#saPie .losa:not([data-d])');
          if (repite && Math.random() < 0.5) {
            repite.click();
            await ms(30);
            continue;
          }
          if (!s || $('saPie').hidden) {
            mal.push('no sale el botón de seguir');
            break;
          }
          s.click();
          await ms(25);
        }
        const fin = $('saFin').hidden ? '' : `${$('saPuntos').textContent} · ${document.querySelectorAll('#saLista li').length} respuestas`;
        if (!fin) mal.push('el salto no llega al final');
        if (!usos) mal.push('no se ha llegado a usar');
        if (/NaN|undefined|null|\[object/.test(fin + dicho.join() + carteles.join() + $('saLista').textContent)) mal.push('texto raro: ' + [fin, ...dicho, ...carteles].join(' / '));
        R.push([`${sab}, ${reloj ? 'con' : 'sin'} reloj`, mal, `${usos} usos · ${fin}\n        ` + dicho.join('\n        ') + '\n          · ' + carteles.filter(x => !x.endsWith('// ')).slice(0, 5).join('\n          · ')]);
        $('saAtras').click();
        await ms(20);
      }
    return R;
  },
};

corre({ reducedMotion: 'reduce' }, async (W, ok) => {
  if (!JUEGAN[modo]) throw Error('di en qué modo: examen, ruleta o salto');
  const p0 = await W.nueva(300, 300);
  await p0.goto(W.u);
  const todos = (await p0.evaluate(() => Object.keys(SABIOS))).filter(k => !process.env.QUIENES || process.env.QUIENES.split(',').includes(k));
  await p0.context().close();
  const partes = parte === undefined ? [0, 1, 2, 3] : [+parte];
  await reparte(4, partes, async q => {
    const p = await W.nueva(390, 844);
    await p.addInitScript(`window.LETRAS = ${LETRAS}`);
    await p.addInitScript(x => localStorage.setItem('eppur-1', JSON.stringify(x)), { cielo: CON_TODOS, ev: EV_TODOS });
    await p.goto(`${W.u}#${modo}`);
    await p.waitForTimeout(1000);
    const quienes = todos.filter((_, i) => i % 4 === q);
    if (!quienes.length) return;
    const R = await p.evaluate(JUEGAN[modo], quienes);
    const mal = R.filter(r => r[1].length).map(r => `${r[0]}: ${[...new Set(r[1])].join('; ')}`);
    ok(!mal.length && !p.er.length, `${quienes.length} poderes en ${R.length} partidas · ${quienes.join(' ')}`, [...mal, ...new Set(p.er)].join('\n          '));
    if (process.env.DETALLE) for (const [n, , d] of R) console.log(`      ${n}: ${d}`);
    await p.context().close();
  });
});
