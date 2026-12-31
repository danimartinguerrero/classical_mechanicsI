// El buzón de verdad (app/buzon/LEEME.md): que deje un sobre, lo recoja y lo borre, y que las reglas no dejen hacer nada más. No va con las demás: usa internet y la base de datos publicada.
//   node buzon.js              con el proyecto que ponga en juego/buzon.js
//   node buzon.js mi-proyecto  con otro
const { corre } = require('./comun.js');

corre({}, async (W, ok) => {
  const p = await W.nueva(390, 844);
  await p.goto(W.u + '#duelo');
  await p.waitForFunction(() => typeof SALTO !== 'undefined' && Duelo._.fase);
  const R = await p.evaluate(async caja => {
    if (caja) Buzon._.caja = caja;
    Buzon._.sitio = /./;
    if (!Buzon.hay()) return null;
    const d = { i: Buzon.letras(6), L: ['particulas'], A: { n: 'Prueba', s: 'curie', r: [[1, 2]] }, B: { n: 'Otra', s: 'tesla', r: [[3]] } };
    const x = Buzon.letras(16);
    const r = { antes: (await Buzon.mira(d)).length, deja: await Buzon.deja(d, x), otra: await Buzon.deja(d, x) };
    r.mira = await Buzon.mira(d);
    const U = `${Buzon._.api}/projects/${Buzon._.caja}/databases/(default)/documents/`;
    const pide = async (ruta, method = 'GET', cuerpo) => (await fetch(U + ruta, { method, ...(cuerpo ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo) } : {}) })).status;
    const id = 'a'.repeat(40);
    r.prohibido = {
      'pedir la lista de retos': await pide('duelos?pageSize=5'),
      'pedir muchos de golpe': await pide(`duelos/${id}/r?pageSize=300`),
      'escribir en otro sitio': await pide(`otra?documentId=${x}`, 'POST', { fields: {} }),
      'un sobre con más cosas': await pide(`duelos/${id}/r?documentId=${x}`, 'POST', { fields: { c: { stringValue: 'a' }, d: { stringValue: 'b' } } }),
      'un sobre enorme': await pide(`duelos/${id}/r?documentId=${x}`, 'POST', { fields: { c: { stringValue: 'a'.repeat(5000) } } }),
      'una dirección que no lo es': await pide(`duelos/hola/r?documentId=${x}`, 'POST', { fields: { c: { stringValue: 'a' } } }),
    };
    await Buzon.borra(d, x);
    r.vacio = (await Buzon.mira(d)).length;
    return r;
  }, process.argv[2]);
  if (!R) return ok(false, 'no hay buzón: falta el identificador del proyecto en juego/buzon.js');
  ok(R.antes === 0 && R.deja && R.otra, 'deja el sobre, y mandarlo dos veces no molesta', R);
  ok(JSON.stringify(R.mira.map(q => q.b)) === '[["Otra","tesla",[[3]]]]', 'quien reta lo recoge y lo abre', R.mira);
  ok(R.vacio === 0, 'y después no queda nada');
  for (const [que, n] of Object.entries(R.prohibido)) ok(n === 403, 'no deja ' + que, n);
});
