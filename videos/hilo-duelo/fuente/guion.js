// El guion de los dos clips del duelo, en segundos. Lo leen el grabador (tomas.js), el montaje (monta.py) y la música (banda.py). Los dos van a 120 pulsos por minuto: un compás son 2 s.
//   node guion.js        lo escribe en JSON

// ---- el duelo que se cuenta en los dos: Croac reta a Bufo. Las respuestas van por su número en la lista de datos/salto.js
const TEMA = 'particulas', CROAC = { n: 'Croac', s: 'tesla' }, BUFO = { n: 'Bufo', s: 'galileo' };
const DICHAS = [1, 3, 11, 27, 77, 5], LAS_DE_BUFO = [1, 4, 10, 25, 26];                                                   // protón, fotón, muon, bosón W, axión y neutrino; protón, quark, gluon, tau y pion

// ---- clip 1: se juega, se reta y se queda al alba
const HIT1 = 1.5, TITULO1 = 2, JUEGA1 = 4, YA1 = 5, RESP1 = 7, CADA1 = 2, PRISA1 = RESP1 + CADA1 * 5, SUENA1 = PRISA1 + 3, MANDA1 = SUENA1 + 2, VUELA1 = PRISA1 + 6, LLEGA1 = VUELA1 + 4, ACEPTA1 = LLEGA1 + 2, CITA1 = LLEGA1 + 4, GUARDIA1 = CITA1 + 2, FIN1 = CITA1 + 5.8;
// lo que se escribe, tal cual, con su errata: [texto, segundo en que se manda]
const ESCRIBE1 = [['proton', RESP1], ['foton', RESP1 + CADA1], ['muon', RESP1 + CADA1 * 2], ['boson w', RESP1 + CADA1 * 3], ['axion', RESP1 + CADA1 * 4], ['neutirno', SUENA1 - 1]];
const RARAS = [['Lo dice todo el mundo', 'Enana roja', '#a8322c'], ['Hay que acordarse', 'Gigante roja', '#c4642a'], ['Alguien ha estudiado', 'Púlsar', '#2f6fc8'], ['Hay que rebuscar', 'Magnetar', '#7a45c8'], ['Casi única', 'Kilonova', '#b8862a']];
const BANDA1 = [{ s: JUEGA1, c: '#3347b8', sab: CROAC.s, a: 'Sale un tema', n: 'Un minuto' }, ...RARAS.map(([a, n, c], k) => ({ s: RESP1 + CADA1 * k, c, k, a, n, v: '+' + (k + 1) })), { s: PRISA1, c: '#a5202c', sab: CROAC.s, a: 'Con prisa y con erratas', n: 'También vale' }, { s: SUENA1, c: '#3347b8', sab: CROAC.s, a: 'Has jugado tu parte', n: 'Ahora, reta' }];
const BANDA1B = [{ s: LLEGA1, c: '#2f7d6a', sab: BUFO.s, a: 'Sabe quién le reta', n: 'El tema, no' }];

// ---- clip 2: el combate, y los que la historia dejó a medias
const GRITO2 = .25, ASALTO2 = 1.5, CAE2 = 15.5, PEND2 = 17, C2 = 3, FINAL2 = PEND2 + C2 * 4, CROA2 = 3, FIN2 = FINAL2 + 5.6;
// cuándo da cada golpe: [quién, segundo], de menos a más. El primero lo han dicho los dos
const GOLPES2 = [['X', 3.5], ['A', 4], ['B', 4.75], ['A', 5.5], ['B', 6], ['A', 6.75], ['B', 8], ['A', 8.75], ['B', 9.5], ['A', 10]];
const PENDIENTES = [['leibniz', 'newton', 'Leibniz contra Newton', 'Por el cálculo', '#3f6fb8'], ['bohr', 'einstein', 'Bohr contra Einstein', 'Por los dados', '#2f7d8a'], ['heisenberg', 'schrodinger', 'Heisenberg y Schrödinger', 'Matrices u ondas', '#2a8a72'], ['galois', 'fourier', 'Galois contra Fourier', 'Este sí lo gana', '#8a4ab0']];
const BANDA2 = PENDIENTES.map(([s, , a, n, c], i) => ({ s: PEND2 + C2 * i, sab: s, c, a, n }));
const MOJA2 = 2.25;                                                              // en cada uno de los cuatro, el chapuzón cae a los 2,25 s

// ---- el montaje: [toma, segundo del clip en que entra, segundo de la toma en ese momento, lo que dura], y encima las que llevan transparencia: [toma, segundo en que empieza]
const fs = require('fs'), path = require('path'), cuando = (t, k, si) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'sucesos', t + '.json'))).sones.find(z => z[1] === k)[0]; } catch { return si; } };
const largo = (L, fin) => L.map(([t, a, s], i) => [t, +a.toFixed(3), +s.toFixed(4), +((i + 1 < L.length ? L[i + 1][1] : fin) - a).toFixed(3)]);
const PLANO1 = largo([['abre', 0, 0], ['juega', JUEGA1, 0], ['prisa', PRISA1, 0], ['vuela', VUELA1, 0], ['llega', LLEGA1, 0], ['cita', CITA1, 0]], FIN1);
const PLANO2 = largo([['combate', 0, 0], ...PENDIENTES.map(([s], i) => ['cae-' + s, PEND2 + C2 * i, cuando('cae-' + s, 'chapuzon', 4) - MOJA2]), ['rio', FINAL2, 0]], FIN2);
const CLIPS = { duelo: [PLANO1, FIN1, [['banda1', 0], ['banda1b', LLEGA1]]], combate: [PLANO2, FIN2, [['banda2', PEND2]]] };

module.exports = { CLIPS, PLANO1, PLANO2, TEMA, CROAC, BUFO, DICHAS, LAS_DE_BUFO, HIT1, TITULO1, JUEGA1, YA1, RESP1, CADA1, PRISA1, SUENA1, MANDA1, VUELA1, LLEGA1, ACEPTA1, CITA1, GUARDIA1, FIN1, ESCRIBE1, BANDA1, BANDA1B, GRITO2, ASALTO2, CAE2, PEND2, C2, FINAL2, CROA2, FIN2, GOLPES2, PENDIENTES, BANDA2, MOJA2 };
if (require.main === module) console.log(JSON.stringify(module.exports));
