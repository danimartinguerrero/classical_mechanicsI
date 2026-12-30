// El corrector de El gran salto: erratas conocidas, erratas al azar, respuestas de otra categoría y, uno a uno, todos los nombres y alias.
//   node buscador.js
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const c = vm.createContext({ console });
vm.runInContext('const { min, max, abs, floor } = Math;' + lee('busca.js') + lee('datos/salto.js') + ';globalThis.B = Busca; globalThis.S = SALTO;', c);
const { B, S } = c;
const K = Object.keys(S);

if (!isMainThread) {
  // cada nombre y cada alias, tal cual, tiene que dar su respuesta; y los que no valen, su motivo
  const mal = [];
  let n = 0;
  const que = (k, z) => (z.vale !== undefined ? S[k].r[z.vale].n : JSON.stringify(z));
  K.forEach((k, j) => {
    if (j % 4 !== workerData) return;
    for (const [i, x] of S[k].r.entries()) for (const a of x.a) if ((n++, B.juzga(S[k], a).vale !== i)) mal.push(`${k}: ${a} → ${que(k, B.juzga(S[k], a))}`);
    for (const [i, x] of S[k].no.entries()) for (const a of x.a) if ((n++, B.juzga(S[k], a).no !== i)) mal.push(`${k}, no vale: ${a} → ${que(k, B.juzga(S[k], a))}`);
  });
  parentPort.postMessage([n, mal]);
} else main();

async function main() {
  const { ok, cierra } = require('./comun.js').cuenta();

  // Lo que escribiría una persona con prisa, y lo que tiene que entender
  const CONOCIDAS = {
    edo: { 'ecuacion de chebichev': 'De Chebyshev', chebichev: 'De Chebyshev', tchebycheff: 'De Chebyshev', bernuli: 'De Bernoulli', ricati: 'De Riccati', 'cauchi euler': 'De Cauchy–Euler', 'ecuacion de besel': 'De Bessel', lagendre: 'De Legendre' },
    cientificos: { eistein: 'Einstein', shrodinger: 'Schrödinger', escrodinger: 'Schrödinger', eisemberg: 'Heisenberg', niuton: 'Newton', maxwel: 'Maxwell', 'emmy noeter': 'Emmy Noether', 'Albert Einstein': 'Einstein', 'alber einstein': 'Einstein', 'isaac niuton': 'Newton' },
    optica: { difracion: 'Difracción', aroiris: 'Arcoíris', 'efecto dopler': 'Efecto Doppler' },
  };
  const mal = [];
  for (const k in CONOCIDAS)
    for (const [escrito, espera] of Object.entries(CONOCIDAS[k])) {
      const j = B.juzga(S[k], escrito);
      const sale = j.vale !== undefined ? S[k].r[j.vale].n : JSON.stringify(j);
      if (sale !== espera) mal.push(`${k}: «${escrito}» → ${sale}, y era ${espera}`);
    }
  ok(!mal.length, 'erratas conocidas', mal.join('\n          '));
  const inventadas = [['edo', 'patata'], ['edo', 'pepito'], ['cientificos', 'cristiano ronaldo'], ['optica', 'tortilla de patatas']].filter(([k, t]) => B.juzga(S[k], t).vale !== undefined);
  ok(!inventadas.length, 'lo inventado no cuela', inventadas);

  // El plural de una respuesta es la misma respuesta: «asteroides» es Asteroide, y «satélites», Satélite
  const plurales = [];
  let cuantos = 0;
  for (const k of K)
    S[k].r.forEach((x, i) => {
      const w = B.llano(x.n);
      if (/[ \d]/.test(w) || w.length < 5) return;
      const p = /[aeio]$/.test(w) ? w + 's' : /[dlnrz]$/.test(w) ? w.replace(/z$/, 'c') + 'es' : w;
      if (p === w) return;
      cuantos++;
      const j = B.juzga(S[k], p);
      if (j.vale === undefined && !j.duda) plurales.push(`${k}: «${p}» no es ${x.n}`);
    });
  ok(plurales.length < 4, `${cuantos} plurales, y ${plurales.length} no salen`, plurales.slice(0, 12).join('\n          '));
  const clases = { astronomia: ['asteroides', 'satélites', 'cuásar'], imanes: ['ferromagnéticos', 'materiales ferromagnéticos', 'imanes', 'paramagnético', 'polos opuestos'], conductores: ['semiconductores'], aislan: ['dieléctricos'] };
  const fuera = Object.entries(clases).flatMap(([k, L]) => L.filter(w => B.juzga(S[k], w).vale === undefined).map(w => `${k}: ${w}`));
  ok(!fuera.length, 'también valen las clases: ferromagnéticos, semiconductores, dieléctricos', fuera);

  // Una palabra a medias o demasiado general no se completa sola: o vale tal cual, o se avisa
  const GENERALES = 'teorema efecto onda lineal energia fuerza ley principio ecuacion campo magnetico electrica momento funcion numero sistema movimiento serie integral regla metodo punto circuito radiacion constante cuantica relatividad'.split(' ');
  const listas = [];
  for (const k of K)
    for (const w of GENERALES) {
      const x = B.juzga(S[k], w).vale;
      const lleva = i => S[k].r[i].a.some(a => B.clave(a, S[k].q).split(' ').length === B.clave(w, []).split(' ').length || B.clave(a, S[k].q) === B.clave(w, S[k].q));
      if (x !== undefined && !lleva(x)) listas.push(`${k}: «${w}» → ${S[k].r[x].n}`);
      if (B.sugiere(S[k], w).length) listas.push(`${k}: «${w}» propone ${B.sugiere(S[k], w).map(y => S[k].r[y.i].n)}`);
    }
  ok(!listas.length, `${GENERALES.length} palabras generales no se completan solas en ninguna categoría`, listas.slice(0, 12).join('\n          '));
  const avisa = [['teoremas', 'teorema'], ['efectos', 'efecto'], ['mecanica', 'onda'], ['matrices', 'lineal']].filter(([k, t]) => !B.juzga(S[k], t).corta);
  ok(!avisa.length, 'si se queda corta, lo dice', avisa);
  const [reloj, curie] = [B.juzga(S.oscilan, 'reloj de pulsera'), B.juzga(S.nobelqm, 'Pierre Curie')];
  ok(reloj.duda?.length === 1 && S.oscilan.r[reloj.duda[0]].n === 'Reloj' && curie.vale === undefined, 'si sobran palabras, pregunta, y Pierre Curie no es Marie Curie', JSON.stringify([reloj, curie]));

  // Erratas al azar, siempre las mismas: una letra de menos, repetida, bailada o cambiada
  let semilla = 7;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const lia = t => {
    const i = 1 + Math.floor(azar() * (t.length - 2));
    return [() => t.slice(0, i) + t.slice(i + 1), () => t.slice(0, i) + t[i] + t.slice(i), () => t.slice(0, i) + t[i + 1] + t[i] + t.slice(i + 2), () => t.slice(0, i) + 'aeioulnrst'[Math.floor(azar() * 10)] + t.slice(i + 1)][Math.floor(azar() * 4)]();
  };
  const R = { bien: 0, pregunta: 0, otra: 0, nada: 0 };
  const otras = [];
  const t0 = Date.now();
  for (const k of K)
    for (let q = 0; q < 40; q++) {
      const i = Math.floor(azar() * S[k].r.length);
      const nombre = S[k].r[i].n;
      if (B.clave(nombre, S[k].q).length < 6) continue;
      const escrito = lia(nombre);
      if (B.mira(S[k], escrito).some(x => x.c === 0 && x.i !== i)) continue; // «Propino» con errata es «Propano», y los dos valen
      const j = B.juzga(S[k], escrito);
      if (j.vale === i) R.bien++;
      else if (j.duda?.includes(i)) R.pregunta++;
      else if (j.vale !== undefined) otras.push(`${k}: «${escrito}» → ${S[k].r[j.vale].n}, y era ${nombre}`), R.otra++;
      else R.nada++;
    }
  const n = R.bien + R.pregunta + R.otra + R.nada;
  ok(R.bien / n > 0.96 && R.otra / n < 0.001 && R.nada / n < 0.02, `${n} erratas al azar: ${R.bien} bien, en ${R.pregunta} pregunta, ${R.otra} dan otra y ${R.nada} no salen (${((Date.now() - t0) / n).toFixed(1)} ms cada una)`, otras.slice(0, 12).join('\n          '));

  // Respuestas de otra categoría: alguna se parecerá de verdad a una de esta, pero pocas
  semilla = 5;
  const coladas = [];
  let ajenas = 0;
  for (const k of K)
    for (let q = 0; q < 30; q++) {
      const o = K[Math.floor(azar() * K.length)];
      if (o === k) continue;
      const x = S[o].r[Math.floor(azar() * S[o].r.length)].n;
      const j = B.juzga(S[k], x);
      ajenas++;
      if (j.vale !== undefined && B.mira(S[k], x)[0].s < 1) coladas.push(`${k}: ${x} → ${S[k].r[j.vale].n}`);
    }
  ok(coladas.length / ajenas < 0.025, `${ajenas} respuestas de otra categoría: se cuelan ${coladas.length}`, coladas.join('\n          '));
  if (process.env.DETALLE) console.log('      ' + coladas.join('\n      '));

  // Dos respuestas distintas no pueden escribirse igual
  const choques = [];
  let respuestas = 0;
  for (const k of K) {
    const m = new Map();
    respuestas += S[k].r.length;
    S[k].r.forEach((x, i) =>
      x.a.forEach(a => {
        const q = B.clave(a, S[k].q);
        if (m.has(q) && m.get(q) !== i) choques.push(`${k}: «${a}» es ${S[k].r[m.get(q)].n} y también ${x.n}`);
        else m.set(q, i);
      }),
    );
  }
  ok(!choques.length, `${respuestas} respuestas en ${K.length} categorías, sin nombres repetidos`, choques.slice(0, 12).join('\n          '));

  const Q = await Promise.all([0, 1, 2, 3].map(i => new Promise((ya, no) => new Worker(__filename, { workerData: i }).on('message', ya).on('error', no))));
  const fallan = Q.flatMap(q => q[1]);
  ok(!fallan.length, `${Q.reduce((a, q) => a + q[0], 0)} nombres y alias, cada uno con lo suyo`, fallan.slice(0, 12).join('\n          '));
  cierra();
}
