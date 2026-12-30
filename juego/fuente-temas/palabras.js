// Saca PALABRAS, la lista que va al final de datos/salto.js: las palabras corrientes que el corrector tomaría por una errata de otra («roca» por «rosca»),
// y las que van con mayúscula dentro de un nombre sin ser un apellido («Muerte» en «Estrella de la Muerte»).
//   node palabras.js corrientes.txt > palabras.txt          (corrientes.txt lo saca corrientes.py)
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const fs = require('fs');
const path = require('path');

const CUANTAS = 12000;                                       // de las más usadas
const lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const datos = lee('datos/salto.js').replace(/const PALABRAS = '[^']*';/, '');
const { SALTO, B } = new Function('min', 'max', 'abs', datos + lee('busca.js').replace('return { mira,', 'return { pega, una_, mira,') + ';return { SALTO, B: Busca };')(Math.min, Math.max, Math.abs);
const C = fs.readFileSync(isMainThread ? process.argv[2] : workerData.f, 'utf8').trim().split('\n').slice(0, CUANTAS);

if (isMainThread) {
  const de = new Set(C), S = new Set();
  for (const c of Object.values(SALTO)) for (const r of c.r) for (const w of r.n.split(/[^\p{L}]+/u).slice(1)) if (/^\p{Lu}\p{Ll}{3}/u.test(w) && de.has(B.llano(w))) S.add(B.llano(w));
  let quedan = 4;
  for (let k = 0; k < 4; k++) new Worker(__filename, { workerData: { k, f: process.argv[2] } }).on('message', L => { L.forEach(w => S.add(w)); if (!--quedan) process.stdout.write([...S].sort().join(' ') + '\n'); });
} else {
  const marca = w => { let m = 0; for (const x of w) m |= 1 << (x.charCodeAt(0) - 97); return m; }, cuenta = n => { let k = 0; while (n) { n &= n - 1; k++; } return k; };
  const Y = new Map();
  for (const c of Object.values(SALTO)) for (const r of c.r) for (const a of r.a) for (const w of B.clave(a, c.q).split(' ')) if (/^[a-z]{4,}$/.test(w) && !Y.has(w)) Y.set(w, { ...B.una_(w), m: marca(w) });
  const L = [...Y.values()];
  parentPort.postMessage(C.filter((w, i) => { if (i % 4 !== workerData.k || w.length < 4 || B.existe(w)) return false; const x = B.una_(w), m = marca(w); return L.some(y => Math.abs(y.w.length - w.length) < 4 && cuenta(y.m ^ m) < 7 && B.pega(x, y) < 99); }));
}
