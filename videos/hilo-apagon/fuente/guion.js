// El guion de los cinco clips del apagón, en segundos. Lo leen el grabador (tomas.js), el montaje (monta.py) y la música (banda.py).
//   node guion.js        lo escribe en JSON
const TANDAS = [['frankenstein', 'griffin', 'jekyll', 'rappaccini'], ['nemo', 'smith', 'lidenbrock', 'maston'], ['fausto', 'emperatriz', 'lagado', 'micromegas'], ['cavor', 'viajero', 'moriarty', 'sara']];

// ---- clip 1: el gran apagón. A 120: un compás son 2 s
const HIT1 = 1.5, TITULO1 = 2, CIUDAD1 = 4, APAGA1 = 6, NADA1 = 8, LIBRO1 = 10, SALTAN1 = [11.5, 12, 12.5, 13], NOMBRE1 = 14, PAGINA1 = 17, EXAMEN1 = 23, SALTO1 = 26, CIERRE1 = 29, FIN1 = 34.4, DICE1 = 'magnetosfera';
const BANDA1 = [{ s: PAGINA1, c: '#2f7d6a', sab: 'frankenstein', a: 'Una colaboración por semanas', n: 'Cada lunes, cuatro' }, { s: PAGINA1 + 3, c: '#7a3f9a', sab: 'rappaccini', a: 'Cada uno trae lo suyo', n: 'Dieciséis poderes' }, { s: EXAMEN1, c: '#3f6fb8', sab: 'jekyll', a: 'El examen del apagón', n: '101 preguntas' }, { s: SALTO1, c: '#b8622a', sab: 'griffin', a: 'El gran salto y el duelo', n: 'Ocho categorías más' }];

// ---- clip 2: la dinamo. La manivela tarda 2,87 s en encender la bombilla, y ese momento cae en compás. RAYO2: cuándo cae el rayo de su poder
const PIEZA2 = [4, 7, 10], PAG2 = 13, PIDE2 = 15.633, LUZ2 = 18.5, PODER2 = 21.233, RAYO2 = 24.67, FIN2 = 31.4, TODOS2 = 26.5;
const BANDA2 = [{ s: PIEZA2[0], c: '#b8622a', ico: 'bobina', a: 'Paso uno: la bobina', n: 'Con un examen' }, { s: PIEZA2[1], c: '#3f62d0', ico: 'iman', a: 'Paso dos: el imán', n: 'Con la baraja' }, { s: PIEZA2[2], c: '#7a5a3a', ico: 'manivela', a: 'Paso tres: la manivela', n: 'Con un duelo' }];
const BANDA2B = [{ s: TODOS2, c: '#4a63c8', ico: 'prisma', a: 'Si enciendes a los cuatro', n: 'Un prisma' }];

// ---- clip 3: dieciséis científicos de novela. Cada uno tiene un compás de seis por ocho: 1,5 s
const ASOMAN3 = Array.from({ length: 16 }, (_, i) => +(.75 + i * .1875).toFixed(4)), TITULO3 = 3.75, POD3 = 5.25, C3 = 1.5, SALEN3 = TANDAS.flat(), VUELVE3 = POD3 + C3 * 16, ENCIENDE3 = VUELVE3 + .75, FIN3 = VUELVE3 + 6;
const OBRA3 = { frankenstein: 'Frankenstein, 1818', griffin: 'El hombre invisible, 1897', jekyll: 'Jekyll y Hyde, 1886', rappaccini: 'La hija de Rappaccini, 1844', nemo: 'Veinte mil leguas…, 1870', smith: 'La isla misteriosa, 1875', lidenbrock: 'Viaje al centro de la Tierra, 1864', maston: 'De la Tierra a la Luna, 1865', fausto: 'Fausto, 1808', emperatriz: 'El mundo resplandeciente, 1666', lagado: 'Los viajes de Gulliver, 1726', micromegas: 'Micromegas, 1752', cavor: 'Los primeros hombres en la Luna, 1901', viajero: 'La máquina del tiempo, 1895', moriarty: 'El problema final, 1893', sara: 'El sueño de la sultana, 1905' };
const NOMBRE3 = { frankenstein: 'Victor Frankenstein', jekyll: 'El doctor Jekyll', nemo: 'El capitán Nemo', griffin: 'Griffin', rappaccini: 'Beatrice Rappaccini', smith: 'Cyrus Smith', lidenbrock: 'Otto Lidenbrock', maston: 'J. T. Maston', fausto: 'Fausto', emperatriz: 'La Emperatriz', lagado: 'El de Lagado', micromegas: 'Micromegas', cavor: 'Cavor', viajero: 'El Viajero', moriarty: 'James Moriarty', sara: 'La Hermana Sara' };

// ---- clip 4: el espectro. Seis bandas de 3 s, un personaje de los de gamma (la luz le cae LUZ4 segundos después) y la que no es luz
const TITULO4 = 1, BANDAS4 = 3, C4 = 3, REV4 = BANDAS4 + C4 * 6, GRAVI4 = REV4 + 6.55, FUNDE4 = GRAVI4 + 2.95, LUZ4 = 2.5, FIN4 = FUNDE4 + 4;

// ---- clip 5: perseidas, prismas y eclipses, a tres por cuatro: un compás son 1,5 s. SALE5: quién sale; PIDE5: cuándo se pide y cuándo se abre, para que la luz caiga en su sitio
const CAEN5 = [0, .5, 1], TITULO5 = 1.5, PER5 = 4.5, PRI5 = 13.5, ECL5 = 24, CIERRE5 = 36, FIN5 = 42;
const SALE5 = { perseida: 'pascal', prisma: 'fourier', eclipse: 'schrodinger' }, PIDE5 = { perseida: { pide: .8, abre: 4.75, dura: 9.3 }, prisma: { antes: .5, pide: 1.25, abre: 6.45, dura: 10.8 }, eclipse: { pide: .5, abre: 7.15, dura: 12.2 } };
const BANDA5 = [{ s: PER5, c: '#3f5fc0', ico: 'perseida', a: 'Las perseidas se ganan jugando', n: 'Puede salir cualquiera' }, { s: PRI5, c: '#7a4fc0', ico: 'prisma', a: 'Los prismas, con una partida redonda', n: 'Eliges la disciplina' }, { s: ECL5, c: '#b8762a', ico: 'eclipse', a: 'Los eclipses cuestan bastante más', n: 'De ultravioleta en adelante' }];

// ---- el montaje: [toma, segundo del clip en que entra, segundo de la toma en ese momento, lo que dura], y encima las que llevan transparencia: [toma, segundo en que empieza]
const fs = require('fs'), path = require('path'), marca = (t, k, si) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'sucesos', t + '.json'))).REG.find(z => z[1] === k)[0]; } catch { return si; } };
const largo = (L, fin) => L.map(([t, a, s], i) => [t, +a.toFixed(3), +s.toFixed(4), +((i + 1 < L.length ? L[i + 1][1] : fin) - a).toFixed(3)]);
// los avisos de las tres piezas caen un segundo después de entrar cada toma
const AVISA2 = 1, avisa = t => marca(t, 'aviso', 1) - AVISA2;
const PLANO1 = largo([['sol', 0, 0], ['apaga', CIUDAD1, 0], ['libro', LIBRO1 - .5, 0], ['pagina', PAGINA1, 0], ['examenap', EXAMEN1, 0], ['saltoap', SALTO1, 0], ['cierre1', CIERRE1, 0]], FIN1);
const PLANO2 = largo([['oscuras', 0, 0], ['pbobina', PIEZA2[0], avisa('pbobina')], ['piman', PIEZA2[1], avisa('piman')], ['pmanivela', PIEZA2[2], avisa('pmanivela')], ['enciende', PAG2, marca('enciende', 'pide', PIDE2 - PAG2) - (PIDE2 - PAG2)], ['cuatro', TODOS2, 0]], FIN2);
const PLANO3 = largo([['estante', 0, 0], ...SALEN3.map((id, i) => ['po-' + id, POD3 + C3 * i, 0]), ['vuelve', VUELVE3, 0]], FIN3);
const PLANO4 = largo([['onda', 0, 0], ['bandas', BANDAS4, 0], ['rev-newton', REV4, 2.47 - LUZ4], ['gravi', GRAVI4, 0]], FIN4);
const PLANO5 = largo([['tres', 0, 0], ['deseo-perseida', PER5, .08], ['deseo-prisma', PRI5, .1], ['deseo-eclipse', ECL5, .02], ['cierre5', CIERRE5, 0]], FIN5);
const CLIPS = { apagon: [PLANO1, FIN1, [['banda1', 0]]], dinamo: [PLANO2, FIN2, [['banda2', 0], ['banda2b', TODOS2]]], novelas: [PLANO3, FIN3, [['rotulo3', 0]]], espectro: [PLANO4, FIN4, []], monedas: [PLANO5, FIN5, [['banda5', 0]]] };

module.exports = { CLIPS, PLANO1, PLANO2, PLANO3, PLANO4, PLANO5, TANDAS, HIT1, TITULO1, CIUDAD1, APAGA1, NADA1, LIBRO1, SALTAN1, NOMBRE1, PAGINA1, EXAMEN1, SALTO1, CIERRE1, FIN1, DICE1, BANDA1, PIEZA2, AVISA2, PAG2, PIDE2, LUZ2, PODER2, RAYO2, TODOS2, FIN2, BANDA2, BANDA2B, ASOMAN3, TITULO3, POD3, C3, SALEN3, VUELVE3, ENCIENDE3, FIN3, OBRA3, NOMBRE3, TITULO4, BANDAS4, C4, REV4, GRAVI4, FUNDE4, LUZ4, FIN4, CAEN5, TITULO5, PER5, PRI5, ECL5, CIERRE5, FIN5, SALE5, PIDE5, BANDA5 };
if (require.main === module) console.log(JSON.stringify(module.exports));
