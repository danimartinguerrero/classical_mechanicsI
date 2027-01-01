// El guion de la felicitación y de los tres clips de la biblioteca, en segundos. Lo leen el grabador (tomas.js), el montaje (monta.py) y la música (banda.py).
//   node guion.js        lo escribe en JSON

// ---- la felicitación: los cuartos, las doce campanadas y el año. A 120, en compás de cuatro
const CUARTOS0 = [.5, 1, 1.5, 2], LANZA0 = 1.05, NO0 = 2.25, CAMP0 = Array.from({ length: 12 }, (_, i) => 4 + i * .5), TITULO0 = 10, PRIMO0 = 11, FIRMA0 = 14, FIN0 = 18.4;
const LANZAN0 = 'galileo hipatia newton curie bohr joule taylor faraday copernico noether einstein hawking'.split(' ');

// ---- clip 1: la biblioteca. Desde aquí, a tres por cuatro: un compás son 1,5 s
const VELA1 = .4, TITULO1 = 1.5, PAGINA1 = 4.5, LOMOS1 = 7.5, LIBROS1 = 10.5, C1 = 1.5, ALBUM1 = LIBROS1 + C1 * 8, FALTAN1 = ALBUM1 + 3, ESTANTE1 = ALBUM1 + 6, FIN1 = ESTANTE1 + 5.9;
const TRES1 = { efemerides: [45, 58, 6], cielo: [82, 59, 72], astros: [7, 44, 34], curvas: [14, 27, 10], cuerpos: [29, 32, 33], caos: [12, 0, 3], particulas: [26, 16, 23], formulas: [21, 30, 1] };
const BANDA1 = [{ s: PAGINA1, c: '#1f6f6a', sab: 'hipatia', a: 'Los globos entraron aquí como', n: '«libros redondos»' }, { s: LOMOS1, c: '#8c3a34', sab: 'galileo', a: 'Lo que sale de los sobres va a', n: 'Ocho libros' }, { s: ALBUM1, c: '#2f4fb0', sab: 'copernico', a: 'El cielo, por ejemplo, son', n: '88 constelaciones' }, { s: FALTAN1, c: '#6a3f9a', sab: 'kepler', a: 'Tocáis una de las que faltan', n: 'Y dice cómo sale' }];

// ---- clip 2: las láminas. Tres en el visor, los cuatro periodos, una iluminada y las que tienen día
const TITULO2 = 1.5, VISOR2 = [4.5, 7.5, 10.5], PER2 = 13.5, C2 = 3, ILU2 = PER2 + C2 * 4, BRILLA2 = ILU2 + 1.5, DIA2 = ILU2 + 6, MARCA2 = [0, 1, 2].map(i => DIA2 + .75 + i * .75), FIN2 = DIA2 + 6.4;
const VE2 = [['cielo', 59, 1], ['caos', 12, 1], ['cuerpos', 32, 1]], ILUMINA2 = ['caos', 0, 2];
const TRES2 = { d: [['astros', 3], ['caos', 7], ['efemerides', 6]], l: [['astros', 6], ['cuerpos', 32], ['formulas', 14]], a: [['astros', 7], ['caos', 12], ['efemerides', 42]], s: [['cielo', 59], ['astros', 44], ['formulas', 30]] };
const BANDA2 = [{ s: ILU2, c: '#7a3fa0', sab: 'newton', a: 'Una de cada seis sale', n: 'Iluminada' }];

// ---- clip 3: los cuartos de luna y los sobres
const CAEN3 = [0, .5, 1, 1.5], TITULO3 = 2.25, GANA3 = [6, 9, 12], AVISA3 = .9, JUNTA3 = 15, CUARTO3 = [0, .375, .75, 1.125].map(s => JUNTA3 + s), LLENA3 = JUNTA3 + 1.5, CARTA3 = JUNTA3 + 3, ABRE3 = JUNTA3 + 4.5, LACRADO3 = ABRE3 + 12, CIERRE3 = LACRADO3 + 10.5, FIN3 = CIERRE3 + 5.9;
// en la toma del sobre corriente se rompe el lacre en LACRE, se gira cada lámina en GIRA y se pasa a la siguiente en PASA
const SOBRE3 = { corriente: { lacre: 1.5, gira: [3.75, 5.25, 6.75, 8.25, 9.75], pasa: [4.6, 6.1, 7.6, 9.1], dura: 12 }, lacrado: { lacre: 1.5, gira: [3.6, 4.8, 6.4], pasa: [4.2, 5.8], dura: 10.5 } };
const SALEN3 = { corriente: [['astros', 4, 1], ['particulas', 13, 1], ['cuerpos', 17, 1], ['curvas', 19, 2], ['astros', 18, 1]], lacrado: [['efemerides', 1, 1], ['caos', 2, 1], ['astros', 44, 2]] };
const BANDA3 = [{ s: GANA3[0], c: '#3f5fc0', ico: 'cuarto', a: 'Por jugar a cualquiera de los modos', n: 'Un cuarto' }, { s: GANA3[1], c: '#2f7d6a', ico: 'cuarto', a: 'Y por hacerlo bien', n: 'Otro cuarto' }, { s: GANA3[2], c: '#b8622a', ico: 'cuarto', a: 'Y cuando lleváis cuatro', n: 'Luna llena' }];
const BANDA3B = [{ s: ABRE3, c: '#8a5a2a', sobre: 'c', a: 'Sobre corriente: cinco láminas', n: 'Nunca repetidas' }, { s: LACRADO3, c: '#5a3fb0', sobre: 'l', a: 'Lacrado: tres, y de las buenas', n: 'Uno, de regalo' }, { s: LACRADO3 + 3, c: '#8a2f8f', sobre: 'l', a: 'Es el de Año Nuevo, y espera hasta', n: 'El 17 de enero' }];

// ---- el montaje: [toma, segundo del clip en que entra, segundo de la toma en ese momento, lo que dura], y encima las que llevan transparencia: [toma, segundo en que empieza]
const fs = require('fs'), path = require('path'), marca = (t, k, si) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'sucesos', t + '.json'))).REG.find(z => z[1] === k)[0]; } catch { return si; } };
const largo = (L, fin) => L.map(([t, a, s], i) => [t, +a.toFixed(3), +s.toFixed(4), +((i + 1 < L.length ? L[i + 1][1] : fin) - a).toFixed(3)]);
// los avisos de los cuartos caen un poco después de entrar cada toma
const avisa = t => marca(t, 'aviso', AVISA3) - AVISA3;
const PLANO0 = largo([['plaza', 0, 0]], FIN0);
const PLANO1 = largo([['sala', 0, 0], ['pagina', PAGINA1, 0], ['libros', LIBROS1, 0], ['album', ALBUM1, 0], ['estante', ESTANTE1, 0]], FIN1);
const PLANO2 = largo([['muro', 0, 0], ...VISOR2.map((a, i) => ['ve-' + i, a, 0]), ['periodos', PER2, 0], ['ilumina', ILU2, 0], ['enero', DIA2, 0]], FIN2);
const PLANO3 = largo([['monedas', 0, 0], ['gexamen', GANA3[0], avisa('gexamen')], ['gduelo', GANA3[1], avisa('gduelo')], ['gcarta', GANA3[2], avisa('gcarta')], ['junta', JUNTA3, 0], ['sobre-corriente', ABRE3, 0], ['sobre-lacrado', LACRADO3, 0], ['cierre', CIERRE3, 0]], FIN3);
const CLIPS = { feliz: [PLANO0, FIN0, []], biblioteca: [PLANO1, FIN1, [['banda1', PAGINA1], ['banda1b', ALBUM1]]], laminas: [PLANO2, FIN2, [['banda2', ILU2]]], cuartos: [PLANO3, FIN3, [['banda3', GANA3[0]], ['banda3b', ABRE3]]] };

module.exports = { CLIPS, PLANO0, PLANO1, PLANO2, PLANO3, CUARTOS0, LANZA0, NO0, CAMP0, TITULO0, PRIMO0, FIRMA0, FIN0, LANZAN0, VELA1, TITULO1, PAGINA1, LOMOS1, LIBROS1, C1, ALBUM1, FALTAN1, ESTANTE1, FIN1, TRES1, BANDA1, TITULO2, VISOR2, PER2, C2, ILU2, BRILLA2, DIA2, MARCA2, FIN2, VE2, ILUMINA2, TRES2, BANDA2, CAEN3, TITULO3, GANA3, AVISA3, JUNTA3, CUARTO3, LLENA3, CARTA3, ABRE3, LACRADO3, CIERRE3, FIN3, SOBRE3, SALEN3, BANDA3, BANDA3B };
if (require.main === module) console.log(JSON.stringify(module.exports));
