// Pasa las pruebas y dice cuáles salen mal. Las de sonido van solas al final, porque miden tiempos.
//   node pasa.js                  todas: unos seis minutos
//   node pasa.js rapidas          sin las de sonido ni la del relevo: tres minutos
//   node pasa.js salto poderes    solo las que empiecen así
const { spawn } = require('child_process');
const path = require('path');

const A_LA_VEZ = 3;
// [programa, argumentos, ¿sola?]
const TODAS = [
  ['datos'],
  ['cartas'],
  ['modelos'],
  ['pantallas'],
  ['tinta'],
  ['preguntas'],
  ['teclado'],
  ['partidas'],
  ['salto'],
  ['duelo'],
  ['buscador'],
  ['rueda'],
  ['personajes'],
  ['cielo'],
  ['eventos'],
  ['biblioteca'],
  ['poderes', ['examen']],
  ['poderes', ['ruleta']],
  ['poderes', ['salto']],
  ['app'],
  ['sonido-archivos'],
  ['relevo'],
  ['sonido', [], true],
  ['sonido-partidas', [], true],
  ['sonido-poderes', [], true],
];

const pide = process.argv.slice(2);
const elige = ([n, a = [], sola]) => !pide.length || pide.some(x => (x === 'rapidas' ? !sola && n !== 'relevo' : [n, ...a].join(' ').startsWith(x)));
const cola = TODAS.filter(elige);
if (!cola.length) {
  console.log('No hay ninguna prueba que empiece así. Están: ' + [...new Set(TODAS.map(x => x[0]))].join(', '));
  process.exit(2);
}

const mal = [];
const pasa = ([n, a = []]) =>
  new Promise(ya => {
    const t = Date.now();
    const p = spawn(process.execPath, [path.join(__dirname, n + '.js'), ...a], { env: process.env });
    let sale = '';
    p.stdout.on('data', x => { sale += x; });
    p.stderr.on('data', x => { sale += x; });
    p.on('close', codigo => {
      const nombre = [n, ...a].join(' ');
      const L = sale.trim().split('\n');
      const fallos = L.filter((x, i) => x.startsWith('MAL') || (x.startsWith('        →') && L[i - 1]?.startsWith('MAL')));
      console.log(`${codigo ? 'MAL ' : 'bien'}  ${nombre.padEnd(18)} ${L.at(-1).slice(0, 60).padEnd(18)} ${((Date.now() - t) / 1000).toFixed(0)} s`);
      if (codigo) {
        mal.push(nombre);
        console.log((fallos.length ? fallos : L.slice(-12)).map(x => '      ' + x.slice(0, 600)).join('\n'));
      }
      ya();
    });
  });

(async () => {
  const juntas = cola.filter(x => !x[2]);
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
    while (juntas.length) await pasa(juntas.shift());
  }));
  for (const x of cola.filter(x => x[2])) await pasa(x);
  console.log(mal.length ? `\nHan salido mal: ${mal.join(', ')}` : '\nTodo bien');
  process.exitCode = mal.length ? 1 : 0;
})();
