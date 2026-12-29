// El guion de los tres clips, en segundos. Lo leen el grabador (tomas.js), el montaje (monta.py) y la música (musica.py), así que imagen y sonido no se pueden separar.
//   node guion.js        lo escribe en JSON

// ---- clip 1: los poderes. A 80 pulsos por minuto. Un poder se lanza en T = 0 y el golpe llega .16 s después, cuando el personaje ha cruzado la pantalla
const Q = .75, GOLPE = .16, UNO = 3.75 + GOLPE, pulso = k => UNO + k * Q;                                   // el primer compás empieza en el golpe de Einstein
const LANZA = 27.75, ROMPE = LANZA + 2.417, PORTADA1 = 30, FIN1 = 35.6;                                    // Pauli entra, la pantalla salta en pedazos y detrás está la portada
// [toma, segundo del clip en que entra, segundo de la toma en ese momento]
const corte = (id, k, s) => ['fx-' + id, +(pulso(k) - .03).toFixed(3), s];
const PODERES1 = [
  ['muro', 0, 0], ['fx-tesla', 6.75, .1], ['fx-schrodinger', 9.75, .1], ['fx-noether', 12.75, .1],
  corte('hamilton', 16, .14), corte('laplace', 18, .14), corte('hilbert', 20, .1), corte('euler', 22, .14),
  corte('heisenberg', 24, .1), corte('faraday', 25, .1), corte('lorentz', 26, .1), corte('galileo', 27, .1),
  corte('curie', 28, .05), corte('newton', 28.5, .2), corte('kepler', 29, .2), corte('maxwell', 29.5, .15), corte('lagrange', 30, .22), corte('kovalevskaya', 30.5, .12), corte('dirac', 31, .06),
];
// quién es cada cual: [personaje, entra, sale, si también se dice el nombre del poder]. A los cuatro primeros ya se lo pone el juego
const NOMBRES1 = [['einstein', 5.02, 6.7, 0], ['tesla', 7.97, 9.7, 0], ['schrodinger', 10.97, 12.7, 0], ['noether', 13.97, 15.86, 0],
  ...PODERES1.slice(4).map(([t, a], i, L) => [t.slice(3), a, i + 1 < L.length ? L[i + 1][1] : LANZA, i < 8 ? 1 : 0])];

// ---- clip 2: en plena partida. El examen, la ruleta y el salto, seguidos: cada toma es lo que se ve en la web
const PARTIDA2 = [['agujero', 0, 0], ['lenta', 10.1, 0], ['espejo', 20.15, 0]], FIN2 = 20.15 + 12.3;

// ---- clip 3: las caras nuevas. Un segundo por cabeza (dos pulsos de marcha), y Hawking dos
const ORDEN = 'carnot joule clausius kelvin gibbs planck pascal arquimedes copernico clairaut coulomb payne rutherford bohr born wu meitner fermi higgs feynman poincare rubin oppenheimer hawking'.split(' ');
const NUEVOS = [['', 0], ...ORDEN.map((id, i) => [id, 1 + i])], FIN = 26;
// desde qué segundo de su toma interesa cada uno
const DESDE = { carnot: .5, joule: .2, clausius: .15, kelvin: .3, gibbs: .3, planck: .38, pascal: .28, arquimedes: .3, copernico: .32, clairaut: .4, coulomb: .4, payne: .42, rutherford: .1, bohr: .36, born: .5, wu: .36, meitner: .48, fermi: .3, higgs: .28, feynman: .28, poincare: .2, rubin: .5, oppenheimer: .62, hawking: .32 };
const CROA = 1.6, FLASH = 2.1, VIVE = 4.1, FIN3 = FIN + 7.4;                                                // dentro de la foto

module.exports = { Q, GOLPE, UNO, LANZA, ROMPE, PORTADA1, FIN1, PODERES1, NOMBRES1, PARTIDA2, FIN2, ORDEN, NUEVOS, FIN, DESDE, CROA, FLASH, VIVE, FIN3 };
if (require.main === module) console.log(JSON.stringify(module.exports));
