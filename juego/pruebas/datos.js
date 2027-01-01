// El contenido, sin jugar: cartas, preguntas, respuestas de El gran salto y personajes bien formados y con todas sus piezas. Es la primera que hay que pasar al añadir algo.
//   node datos.js
const fs = require('fs');
const path = require('path');
const { JUEGO, corre } = require('./comun.js');

corre({}, async (W, ok) => {
  const p = await W.nueva(390, 844);
  await p.goto(W.u + '#examen');
  await p.waitForFunction(() => typeof Ascenso !== 'undefined' || typeof Salto !== 'undefined');
  // las respuestas del salto se cargan aparte
  await p.evaluate(() => typeof SALTO === 'undefined' && new Promise((ya, no) => {
    const s = document.createElement('script');
    s.src = 'datos/salto.js';
    s.onload = ya;
    s.onerror = no;
    document.head.append(s);
  }));
  const codigo = fs
    .readdirSync(JUEGO)
    .filter(f => f.endsWith('.js'))
    .concat(...['sims', 'eventos'].map(d => fs.readdirSync(path.join(JUEGO, d)).map(f => `${d}/${f}`)))
    .map(f => fs.readFileSync(path.join(JUEGO, f), 'utf8'))
    .join('\n');
  const llamados = [...new Set([...codigo.matchAll(/\b(?:toca|son)\('([a-z0-9]+)'\s*[,)]/g)].map(m => m[1]))];

  const R = await p.evaluate(async llamados => {
    const R = {};
    const repetidos = L => [...new Set(L.filter((x, i) => L.indexOf(x) !== i))];
    // con throwOnError, KaTeX dice qué orden no conoce; el juego la pintaría en rojo y seguiría
    const formula = f => {
      try {
        katex.renderToString(f, { throwOnError: true, macros: { ...ORDENES } });
        return '';
      } catch (e) {
        return e.message.replace('KaTeX parse error: ', '');
      }
    };
    const texto = s => {
      const T = String(s).split('$');
      return T.length % 2 ? T.filter((_, i) => i % 2).map(formula).filter(Boolean).join('; ') : 'hay un $ sin pareja';
    };

    // ---- cartas: { n: nivel, t: término, s: modelo, p: parámetros, v: valores de los mandos, d: para todos, e: para especialistas, f: fórmula }
    R.cartas = [];
    const di = (b, c, x) => R.cartas.push(`${b}, ${c.t}: ${x}`);
    let n = 0;
    for (const b of BARAJAS) {
      const M = MAZOS[b.id] || [];
      n += M.length;
      for (const t of repetidos(M.map(c => c.t))) R.cartas.push(`${b.id}: «${t}» está dos veces`);
      for (const x of [1, 2, 3, 4, 5]) if (!M.some(c => c.n === x)) R.cartas.push(`${b.id}: no hay cartas de nivel ${x}`);
      for (const c of M) {
        if (![1, 2, 3, 4, 5].includes(c.n)) di(b.id, c, `el nivel es ${c.n}`);
        for (const [k, s] of [['para todos', c.d], ['para especialistas', c.e]]) {
          if (!s || s.length < 60) di(b.id, c, `falta la explicación ${k}`);
          else if (texto(s)) di(b.id, c, texto(s));
        }
        if (texto(c.t)) di(b.id, c, texto(c.t));
        if (c.f && formula(c.f)) di(b.id, c, formula(c.f));
        if (!SIM[c.s]) {
          di(b.id, c, `no existe el modelo «${c.s}»`);
          continue;
        }
        for (const [k, v] of Object.entries(c.v)) {
          const m = SIM[c.s].c.find(m => m[0] === k);
          if (!m) di(b.id, c, `el modelo «${c.s}» no tiene el mando «${k}»`);
          else if (v < m[2] || v > m[3]) di(b.id, c, `${k} = ${v} se sale del mando, que va de ${m[2]} a ${m[3]}`);
        }
      }
    }
    R.nCartas = n;

    // ---- preguntas: { n: nivel, q: pregunta, o: [buena, cuatro malas], x: por qué }
    R.preguntas = [];
    n = 0;
    for (const [id, L] of Object.entries(PREGUNTAS)) {
      n += L.length;
      if (!de(id)) R.preguntas.push(`no hay baraja para «${id}»`);
      for (const p of L) {
        const dp = x => R.preguntas.push(`${id}, «${String(p.q).slice(0, 60)}»: ${x}`);
        if (![1, 2, 3].includes(p.n)) dp(`el nivel es ${p.n}`);
        if (p.o.length !== 5 || p.o.some(o => !o)) dp(`tiene ${p.o.filter(Boolean).length} opciones, y son cinco`);
        for (const o of repetidos(p.o)) dp(`la opción «${o}» está dos veces`);
        if (!p.x) dp('falta el porqué');
        for (const s of [p.q, ...p.o, p.x || '']) if (texto(s)) dp(texto(s));
      }
    }
    for (const q of repetidos(Object.values(PREGUNTAS).flat().map(p => p.q))) R.preguntas.push(`«${q}» está dos veces`);
    R.nPreguntas = n;

    // ---- el gran salto: { t: título, d: aclaración, g: grupo, r: [{ n: nombre, a: alias, k: rareza, e: explicación }], no: las que no valen }
    R.salto = [];
    n = 0;
    for (const [id, c] of Object.entries(SALTO)) {
      n += c.r.length;
      const ds = x => R.salto.push(`${id}: ${x}`);
      if (!c.t || !c.d) ds('le falta el título o la aclaración');
      if (c.t.length > 60) ds(`el título es largo (${c.t.length} letras)`);
      for (const k of [0, 1, 2, 3, 4]) if (!c.r.some(r => r.k === k)) ds(`no tiene respuestas de rareza ${k}`);
      for (const r of c.r) {
        if (!r.n || r.a.some(a => !a)) ds('hay una respuesta o un alias en blanco');
        if (/[~|;$]/.test(r.n + (r.e || ''))) ds(`«${r.n}» lleva un signo que separa`);
      }
      for (const x of repetidos(c.r.map(r => r.n))) ds(`«${x}» está dos veces`);
      for (const x of c.no) {
        if (!x.e) ds(`«${x.a[0]}» no vale, pero no dice por qué`);
        for (const a of x.a) if (c.r.some(r => r.a.some(b => b.toLowerCase() === a.toLowerCase()))) ds(`«${a}» está a la vez entre las que valen y las que no`);
      }
    }
    R.nSalto = n;
    R.nCategorias = Object.keys(SALTO).length;

    // ---- personajes: cada uno, en todas las listas. Los de las colaboraciones van aparte: ni disciplina, ni banda de luz, ni pista
    const Q = Object.keys(SABIOS);
    const DE_CASA = Q.filter(k => !SABIOS[k].ev);
    const SOLO_CASA = ['GREMIOS (elenco.js)', 'BANDAS (bandas.js)', 'las pistas o la banda de radio (bandas.js)'];
    const sonidos = await (await fetch('sonido/efectos.json')).json();
    const suenan = Object.values(sonidos).flatMap(x => Object.keys(x));
    const listas = {
      'PODERES (poderes.js)': Object.keys(PODERES),
      'DICEN (elenco.js)': Object.keys(DICEN),
      'GREMIOS (elenco.js)': GREMIOS.flatMap(x => x[1]),
      'BANDAS (bandas.js)': BANDAS.flatMap(b => b.q),
      'las pistas o la banda de radio (bandas.js)': [...Object.keys(PISTAS), ...BANDAS[0].q],
      'los poderes en una pregunta (poderes-pregunta.js)': Object.keys(Poder.P),
      'los poderes en el salto (poderes-salto.js)': Object.keys(Poder.S),
      'las animaciones (efectos-*.js)': Object.keys(Efecto.D),
      'los sonidos (sonido/efectos.json)': Object.entries(sonidos).filter(([f]) => f.startsWith('sabios')).flatMap(([, x]) => Object.keys(x)),
    };
    R.personajes = [];
    for (const [donde, L] of Object.entries(listas)) {
      for (const k of (SOLO_CASA.includes(donde) ? DE_CASA : Q).filter(k => !L.includes(k) && !(k === 'poincare' && donde.startsWith('los poderes')))) // Poincaré usa el de otro, al azar
        R.personajes.push(`${k} no está en ${donde}`);
      for (const k of L.filter(k => !(SOLO_CASA.includes(donde) ? DE_CASA : Q).includes(k))) R.personajes.push(`«${k}» está en ${donde}, y no en SABIOS (nucleo.js)`);
      for (const k of repetidos(L)) R.personajes.push(`${k} está dos veces en ${donde}`);
    }
    for (const k of Q) {
      const q = PODERES[k] || {};
      for (const c of ['n', 'c', 'f', 'p', 'r', 's']) if (!q[c]) R.personajes.push(`al poder de ${k} le falta «${c}»`);
      if (q.f && formula(q.f)) R.personajes.push(`${k}: ${formula(q.f)}`);
    }
    for (const [id, q] of Object.entries(Cielo._.TRAE)) if (!PISTAS[id]) R.personajes.push(`el logro «${q[1]}» trae a ${id}, que ya es de todos`);
    for (const n of repetidos(Object.values(PODERES).map(q => q.n))) R.personajes.push(`dos poderes se llaman «${n}»`);
    await Arte.carga('elenco');
    const { width, height } = Arte.L.elenco;
    if (width !== 12 * 41 || height !== Q.length * 32) R.personajes.push(`arte/elenco.png mide ${width} × ${height}, y tendría que medir ${12 * 41} × ${Q.length * 32}: 12 cuadros de 41 × 32 por personaje`);
    for (const b of BARAJAS) if (!SABIOS[b.sab]) R.personajes.push(`la baraja ${b.id} la enseña «${b.sab}», que no existe`);
    R.nPersonajes = Q.length;

    // ---- colaboraciones: sus tandas, sus tres pasos, sus preguntas y sus temas
    R.eventos = [];
    const suyos = Object.values(SABIOS).filter(s => s.ev);
    await Arte.carga('apagados');
    if (Arte.L.apagados?.width !== 41 || Arte.L.apagados?.height !== suyos.length * 32) R.eventos.push(`arte/apagados.png no lleva a ${suyos.length} personajes de 41 × 32`);
    const { L: EVENTOS, SEMANAS } = Eventos._;
    for (const [id, e] of Object.entries(EVENTOS)) {
      const de = x => R.eventos.push(`${id}: ${x}`);
      const enTandas = e.tandas.flatMap(t => t.q);
      for (const k of repetidos(enTandas)) de(`${k} sale en dos tandas`);
      for (const k of Object.keys(e.sabios)) if (!enTandas.includes(k)) de(`${k} no sale en ninguna tanda`);
      for (const [i, t] of e.tandas.entries()) {
        if (t.q.length !== 4 || !t.n || !t.d) de(`la tanda ${i} no tiene cuatro personajes, nombre y texto`);
        if (!SEMANAS.includes(`${id} ${i}`)) de(`la tanda ${i} no está en el calendario`);
      }
      for (const [k, s] of Object.entries(e.sabios)) {
        if (s.pasos.length !== 3) de(`${k} tiene ${s.pasos.length} pasos, y son tres`);
        for (const [t, n, , f] of s.pasos) if (!t || !(n >= 1) || typeof f !== 'function') de(`un paso de ${k} no está bien escrito: «${t}»`);
        if (!/, (hacia )?\d{4}$/.test(s.f)) de(`${k} no dice de qué obra sale ni de qué año: «${s.f}»`);
      }
      for (const t of e.temas) if (!SALTO[t]) de(`la categoría «${t}» no existe`);
      for (const n of [1, 2]) if (PREGUNTAS[id].filter(p => p.n === n).length < 20) de(`hay menos de 20 preguntas de nivel ${n}`);
    }
    for (const x of SEMANAS) if (!EVENTOS[x.split(' ')[0]]?.tandas[x.split(' ')[1]]) R.eventos.push(`el calendario pide «${x}», que no existe`);
    R.nEventos = Object.keys(EVENTOS).length;

    // ---- la biblioteca: cada lámina con su texto y su dibujo
    R.laminas = [];
    R.nLaminas = 0;
    for (const l of LIBROS) {
      for (const k of repetidos(l.C.map(c => c.k))) R.laminas.push(`${l.id}: «${k}» está dos veces`);
      for (const n of repetidos(l.C.map(c => c.n))) R.laminas.push(`${l.id}: dos láminas se llaman «${n}»`);
      for (const k of Object.keys(Laminas.P[l.id])) if (!l.C.some(c => c.k === k)) R.laminas.push(`${l.id}: el dibujo «${k}» no tiene texto`);
      for (const c of l.C) {
        R.nLaminas++;
        const de = x => R.laminas.push(`${l.id} «${c.n}»: ${x}`);
        if (!Laminas.P[l.id][c.k]) de('no tiene dibujo');
        if (!c.n || !c.d || !c.t || !'dlas'.includes(c.p)) de('le falta algo');
        if (c.t?.length > 190) de(`el texto pasa de 190 letras (${c.t.length})`);
        for (const [, f] of `${c.d} ${c.t}`.matchAll(/\$([^$]+)\$/g)) if (formula(f)) de(formula(f));
      }
      if (!PZ['ca-tapa-' + l.id]) R.laminas.push(`${l.id}: no tiene tapa`);
    }

    // ---- dibujos y sonidos que se piden y no están
    R.piezas = [];
    const hojas = [...new Set(Object.values(PZ).map(x => x[0]))];
    await Arte.carga(...hojas);
    for (const h of hojas) if (!Arte.L[h]) R.piezas.push(`no existe arte/${h}.png`);
    for (const [k, [h, x, y, w, a]] of Object.entries(PZ)) {
      const i = Arte.L[h];
      if (i && (x < 0 || y < 0 || x + w > i.width || y + a > i.height)) R.piezas.push(`«${k}» se sale de arte/${h}.png`);
    }
    for (const k of llamados) if (!suenan.includes(k)) R.piezas.push(`el sonido «${k}» no está en sonido/efectos.json`);
    R.nPiezas = Object.keys(PZ).length;
    return R;
  }, llamados);

  const dime = L => L.slice(0, 25).join('\n          ') + (L.length > 25 ? `\n          y ${L.length - 25} más` : '');
  ok(!R.cartas.length, `${R.nCartas} cartas: niveles, textos, fórmulas y modelos`, dime(R.cartas));
  ok(!R.preguntas.length, `${R.nPreguntas} preguntas: cinco opciones distintas, el porqué y las fórmulas`, dime(R.preguntas));
  ok(!R.salto.length, `${R.nSalto} respuestas del salto en ${R.nCategorias} categorías`, dime(R.salto));
  ok(!R.personajes.length, `${R.nPersonajes} personajes con todas sus piezas`, dime(R.personajes));
  ok(!R.eventos.length, `${R.nEventos} ${R.nEventos === 1 ? 'colaboración' : 'colaboraciones'}, con sus tandas, sus pasos y su calendario`, dime(R.eventos));
  ok(!R.laminas.length, `${R.nLaminas} láminas en ocho libros, con su dibujo y su texto`, dime(R.laminas));
  ok(!R.piezas.length, `${R.nPiezas} dibujos y ${llamados.length} sonidos, en su sitio`, dime(R.piezas));
  ok(!p.er.length, 'sin errores en la página', p.er);
});
