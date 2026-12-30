// La física de la ruleta, sacada tal cual de ruleta.js: que se pare siempre, donde señala, y que los ocho sectores salgan por igual.
//   node rueda.js
const fs = require('fs');
const path = require('path');
const { ok, cierra } = require('./comun.js').cuenta();

const codigo = fs.readFileSync(path.join(__dirname, '../ruleta.js'), 'utf8');
const desde = codigo.indexOf('function anda(K)');
const hasta = codigo.indexOf('function lanza(w)');
if (desde < 0 || hasta < desde) throw Error('ruleta.js ha cambiado: ya no están «function anda(K)» y «function lanza(w)», de donde sale esta prueba');
const cte = n => {
  const m = codigo.match(new RegExp(`\\b${n} = ([^,;]+)[,;]`));
  if (!m) throw Error(`ruleta.js ya no define ${n}`);
  return m[1];
};
const TAU = 2 * Math.PI;
const azar = (a, b) => a + Math.random() * (b - a);
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const monta = new Function('W_', 'cae', 'TAU', 'lim', 'azar', 'RUEDA', 'setTimeout', 'Sonido', '$', 'de', `const { PI, floor, abs, sign, min, max, ceil, sqrt } = Math, SEG = ${cte('SEG')}, PUA = ${cte('PUA')}, ROCE = ${cte('ROCE')}; ${codigo.slice(desde, hasta)}; return anda;`);

const tira = fps => {
  const w = azar(-14, 14);
  const dir = w < 0 ? -1 : 1;
  const W_ = { a: azar(0, TAU), w: (lim(Math.abs(w), 8.5, 14) + azar(-1.4, 1.4)) * dir, dir, def: 0, pasa: true, gira: true, lamp: 0, quieta: 0, t: undefined };
  let sale = null;
  const anda = monta(W_, k => { sale = k; }, TAU, lim, azar, [0, 1, 2, 3, 4, 5, 6, 7], f => f(), { toca() {} }, () => ({}), () => ({}));
  let t = 0;
  while (W_.gira && t < 25) anda({ t: (t += 1 / fps) });
  const angulo = (((-Math.PI / 2 - W_.a) % TAU) + TAU) % TAU;
  return { t, sale, atascada: W_.gira, senala: Math.floor(angulo / (TAU / 8)) % 8 };
};

for (const fps of [60, 120, 30]) {
  const N = 6000;
  const R = Array.from({ length: N }, () => tira(fps));
  const reparto = Array(8).fill(0);
  for (const r of R) reparto[r.sale]++;
  const T = R.map(r => r.t).sort((a, b) => a - b);
  const atascadas = R.filter(r => r.atascada).length;
  const erradas = R.filter(r => !r.atascada && r.sale !== r.senala).length;
  ok(!atascadas && !erradas, `a ${fps} cuadros por segundo, ${N} tiradas: se paran todas, en ${T[0].toFixed(1)}–${T[N - 1].toFixed(1)} s`, `${atascadas} atascadas, ${erradas} paran donde no señalan`);
  ok(reparto.every(x => Math.abs(x - N / 8) < N / 8 * 0.16), `y los ocho sectores salen por igual (${reparto.join(' ')})`, reparto);
}
cierra();
