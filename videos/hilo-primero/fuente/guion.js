// El guion de los cuatro clips de primero, en segundos. Lo leen el grabador (tomas.js), el montaje (monta.py) y la música (banda.py).
//   node guion.js        lo escribe en JSON

// ---- clip 1: primero de carrera. A 120 pulsos por minuto: un compás son 2 s y cada baraja tiene el suyo
// [baraja, carta, segundos que lleva andando su modelo al entrar, qué se lee debajo]
const MAZO = [
  ['numeros', 25, 1, 'Sucesiones y series'], ['calculo', 2, 1, 'Cálculo'], ['varias', 2, 2, 'Varias variables'], ['algebra', 19, 3, 'Álgebra Lineal'],
  ['geometria', 17, 2, 'Geometría y tensores'], ['fisica1', 15, .4, 'Física I'], ['fisica2', 30, 2, 'Física II'],
];
const REPARTE = i => .5 + i * .25, TITULO1 = 2.5, ABRE = 4, DURA = 2, SALTO1 = ABRE + DURA * 7, RUEDA1 = SALTO1 + 5, SUMA1 = RUEDA1 + 3, FIN1 = SUMA1 + 6;
const BANDA1 = [...MAZO.map(([b, , , t], i) => ({ s: ABRE + DURA * i, baraja: b, a: 'Baraja nueva', n: t })), { s: SALTO1, sab: 'taylor', c: '#5a4fd0', a: 'El gran salto', n: '20 categorías nuevas' }, { s: RUEDA1, sab: 'leibniz', c: '#d9723c', a: 'La ruleta y el examen', n: 'Por cursos' }];

// ---- clip 2: perseidas y perfil. A 96: un compás son 2,5 s
const C2 = 2.5, LLUVIA2 = 0, TITULO2 = 1.25, MODOS = 5, PERFIL2 = MODOS + C2 * 4, OTRO2 = PERFIL2 + 6.25, RANA2 = OTRO2 + 5, FIN2 = RANA2 + 4.4;
// cada perseida: [segundo en que se apaga, a qué x y a qué y llega, lo grande que es]
const LLUEVE2 = [[.16, 70, 96, 1], [.625, 168, 60, 1], [.94, 40, 140, 0], [1.25, 118, 150, 2], [1.56, 200, 120, 0], [1.875, 60, 70, 1], [2.19, 150, 40, 0], [2.5, 190, 160, 1], [2.81, 24, 110, 0], [3.125, 100, 130, 1], [3.44, 220, 90, 0], [3.75, 134, 165, 2], [4.06, 52, 50, 0], [4.375, 176, 134, 1], [4.7, 90, 80, 1]];
const LLUEVE2B = [[.3, 180, 150, 0], [.9, 60, 140, 1], [1.5, 120, 60, 0], [3.2, 200, 110, 1], [3.9, 40, 150, 0]];
const BANDA2 = [
  { s: MODOS, c: '#c9853c', per: 1, a: 'Cada carta nueva', n: '+1' }, { s: MODOS + C2, c: '#4a63c8', per: 1, a: 'El examen', n: 'Aciertos y propina' }, { s: MODOS + C2 * 2, c: '#b0476a', per: 1, a: 'La ruleta', n: 'Por medallones' }, { s: MODOS + C2 * 3, c: '#5a4fd0', per: 1, a: 'El gran salto', n: 'Por puntos' },
  { s: PERFIL2, c: '#3347b8', sab: 'hipatia', a: 'Tu perfil', n: 'Sin contraseñas' }, { s: OTRO2, c: '#2f7d6a', sab: 'hipatia', a: 'En el otro aparato', n: 'Sigues donde ibas' },
];

// ---- clip 3: el cielo de Salamanca. Manda la máquina: los tiempos salen de su toma
const CAEN3 = Array.from({ length: 32 }, (_, i) => +(.12 + 3.9 * (i / 31) ** .62).toFixed(3)), VUELAN3 = 4.4, MAQ3 = 5.1;
// los tres que salen después, más deprisa: [personaje, segundos que dura en pantalla]
const SALE3 = 'hipatia', OTROS3 = ['fourier', 'euclides', 'agnesi'], REV3 = MAQ3 + 8.8, DREV3 = 1.7, FINAL3 = REV3 + DREV3 * 3, FIN3 = FINAL3 + 5.4;
const BANDA3 = [{ s: FINAL3 + .1, c: '#8a4a2c', per: 1, a: 'Nunca sale un repetido', n: 'Sin pagar nada' }];

// ---- clip 4: dieciséis caras nuevas. A 80: un compás son 3 s, y cada personaje tiene medio
const C4 = 1.5, POD4 = 4.5, SALEN = 'leibniz grassmann green agnesi fourier stokes euclides hipatia riemann germain taylor cauchy'.split(' '), SOMBRA = ['cantor', 'galois', 'hooke', 'avogadro'];
const ADIV4 = POD4 + C4 * 12, FIN4 = ADIV4 + 12, PISTA4 = i => ADIV4 + .75 + i * 1.5, LOGO4 = ADIV4 + 8.25;

// ---- el montaje: [toma, segundo del clip en que entra, segundo de la toma en ese momento, lo que dura], y encima las que llevan transparencia: [toma, segundo en que empieza]
const GIRA1 = 1.88, ENTRA3 = .05, ABRE3 = .3, CROA3 = 2.7;                       // la rueda se para justo antes de las cuentas; las cápsulas se abren a los .3 s de entrar; la rana croa sola en su página
// La carta, la nota, los fuegos, el salto y el enlace caen en un pulso: por eso cada toma entra por donde entra (si es menos de cero, se sostiene su primer fotograma).
const largo = (L, fin) => L.map(([t, a, s], i) => [t, +a.toFixed(3), s, +((i + 1 < L.length ? L[i + 1][1] : fin) - a).toFixed(3)]);
const PLANO1 = largo([['dorsos', 0, 0], ['modelos', ABRE, 0], ['salto', SALTO1, .0833], ['rueda', RUEDA1, GIRA1], ['suma', SUMA1, 0]], FIN1);
const PLANO2 = largo([['lluvia', 0, 0], ['gcarta', MODOS, -.217], ['gexamen', MODOS + C2, 1.242], ['gruleta', MODOS + C2 * 2, 1.867], ['gsalto', MODOS + C2 * 3, 3.333], ['perfil', PERFIL2, 0], ['otro', OTRO2, -.142], ['rana2', RANA2, 0]], FIN2);
const PLANO3 = largo([['logros', 0, 0], ['maquina', MAQ3, 0], ...OTROS3.map((id, i) => ['rev-' + id, REV3 + DREV3 * i, ENTRA3]), ['quieta', FINAL3, 0]], FIN3);
const PLANO4 = largo([['muro', 0, 0], ...SALEN.map((id, i) => ['po-' + id, POD4 + C4 * i, 0]), ['adivina', ADIV4, 0]], FIN4);
const CLIPS = { primero: [PLANO1, FIN1, [['banda1', 0]]], perseidas: [PLANO2, FIN2, [['banda2', 0]]], cielo: [PLANO3, FIN3, [['banda3', FINAL3]]], caras: [PLANO4, FIN4, [['rotulo4', 0]]] };

module.exports = { CLIPS, PLANO1, PLANO2, GIRA1, ENTRA3, ABRE3, CROA3, MAZO, REPARTE: [0, 1, 2, 3, 4, 5, 6].map(REPARTE), TITULO1, ABRE, DURA, SALTO1, RUEDA1, SUMA1, FIN1, BANDA1, C2, LLUVIA2, TITULO2, MODOS, PERFIL2, OTRO2, RANA2, FIN2, BANDA2, CAEN3, VUELAN3, MAQ3, SALE3, OTROS3, REV3, DREV3, FINAL3, FIN3, BANDA3, LLUEVE2, LLUEVE2B, C4, POD4, SALEN, SOMBRA, ADIV4, PISTA4: [0, 1, 2, 3].map(PISTA4), LOGO4, FIN4 };
if (require.main === module) console.log(JSON.stringify(module.exports));
