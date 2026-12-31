// La rareza de cada personaje es la banda del espectro en la que está: a más frecuencia, menos frecuente.
// La primera, radio, es de todos desde el principio. Los demás salen de «El cielo de Salamanca» o vienen con un logro (LOGROS, en cielo.js).
// n: nombre   hz: frecuencia   c: color   l: longitud de onda del dibujo, en casillas   p: de cada cien deseos con perseidas, cuántos caen ahí si quedan de todas
const BANDAS = [
  { n: 'Radio', hz: '10⁸ Hz', c: '#c3cdf2', l: 26, p: 0, d: 'Llega a todas partes. Estos ocho están contigo desde el principio.', q: 'galileo copernico joule faraday taylor hipatia bohr curie' },
  { n: 'Infrarrojo', hz: '10¹³ Hz', c: '#ff8f6b', l: 17, p: 50, d: 'No se ve, pero se nota el calor. Los que antes aparecen.', q: 'coulomb bernoulli chatelet carnot clairaut pascal born clausius gibbs green stokes euclides grassmann hooke germain avogadro rutherford fermi' },
  { n: 'Visible', hz: '5·10¹⁴ Hz', c: '#ffe07a', l: 11, p: 27, d: 'Una rendija estrecha, y es todo lo que ven tus ojos.', q: 'arquimedes lagrange laplace leibniz fourier meitner wu kelvin payne boltzmann galois pauli higgs cauchy' },
  { n: 'Ultravioleta', hz: '10¹⁶ Hz', c: '#c6a2ff', l: 7, p: 15, d: 'Lo para casi todo la atmósfera. Lo que pasa, quema.', q: 'maxwell tesla heisenberg planck lorentz riemann cantor kovalevskaya hamilton gauss agnesi oppenheimer' },
  { n: 'Rayos X', hz: '10¹⁸ Hz', c: '#8fe9ff', l: 4, p: 6, d: 'Atraviesan casi cualquier cosa. Encontrarlos cuesta.', q: 'schrodinger dirac poincare euler kepler hilbert rubin feynman' },
  { n: 'Gamma', hz: '10²⁰ Hz', c: '#9dffb8', l: 2, p: 2, d: 'Lo más energético que hay, y lo que menos se ve.', q: 'einstein newton noether hawking' },
].map((b, i) => ({ ...b, i, q: b.q.split(' ') }));
// Fuera del espectro están los de las colaboraciones: no es luz, así que no entran en las cuentas de las seis bandas ni salen de la máquina
const GRAVI = { n: 'Gravitacional', hz: '10² Hz', c: '#ff9fdc', l: 0, p: 0, i: 6, d: 'No es luz: es el propio espacio el que vibra. Solo se nota cuando hay un evento de los gordos.', q: [] };
const banda = i => BANDAS[i] || GRAVI;
const BANDA = Object.fromEntries(BANDAS.flatMap(b => b.q.map(id => [id, b.i]))), ARCOIRIS = ['#ff6a5e', '#ff9d4a', '#ffd84a', '#7fe07a', '#4fd0e8', '#6f8dff', '#b07bff'];
// La onda de cada banda, dibujada con su longitud: así se distinguen también sin el color
const Onda = (i, k = 1, W = 26) => {
  const b = banda(i), y = b.l ? x => round(3 + 3 * sin(TAU * x / b.l + (b.l === 2 ? PI / 2 : 0))) : x => { const u = x / (W * .77), q = u < 1 ? .3 + .7 * u ** 3 : max(0, 1 - (u - 1) * 5.5); return round(3 + 3 * q * sin(u < 1 ? 26 - 26 * (1 - u) ** .62 : 26 + (x - W * .77) * 2.2)); }, P = {}; for (let x = 0; x < W; x++) { const p = y(x), q = x ? y(x - 1) : p, a = p > q ? q + 1 : p, z = p < q ? q - 1 : p, c = i === 2 ? ARCOIRIS[floor(x / W * 7)] : b.c; (P[c] ??= []).push(`M${x} ${min(a, p)}h1v${max(z, p) - min(a, p) + 1}h-1z`); }
  return `<svg class="onda" viewBox="0 0 ${W} 7" width="${W * k}" height="${7 * k}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(P).map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`).join('')}</svg>`;
};
const rotuloBanda = (i, k = 1) => `<span class="banda" style="--b:${banda(i).c}">${Onda(i, k)}${banda(i).n}</span>`;

// Lo que se sabe de cada uno mientras no ha salido. Los que no están aquí son los de radio
const PISTAS = {
  newton: 'Le echa la culpa de todo a una manzana.',
  einstein: 'Quiso echarle una carrera a un rayo de luz.',
  noether: 'Ve una simetría y ya sabe qué se conserva.',
  hawking: 'Dio una fiesta y mandó las invitaciones al día siguiente.',
  schrodinger: 'No le preguntes por el gato.',
  dirac: 'Habla tan poco que sus colegas lo usaban de unidad.',
  poincare: 'Se equivocó en un premio y encontró el caos.',
  euler: 'Perdió la vista y siguió publicando.',
  kepler: 'Pasó años peleándose con Marte.',
  hilbert: 'Tiene un hotel lleno y siempre te busca habitación.',
  rubin: 'Midió galaxias que giran más deprisa de lo que deberían.',
  feynman: 'Toca los bongós y abre cajas fuertes.',
  maxwell: 'Tiene un demonio a sueldo, abriendo y cerrando una puerta.',
  tesla: 'Dentro de su laboratorio había tormenta.',
  heisenberg: 'O sabes dónde está, o sabes adónde va.',
  planck: 'Reparte la energía en paquetes, como el cartero.',
  lorentz: 'Encoge las reglas y atrasa los relojes.',
  riemann: 'Todo lo corta en tiras. Y luego, en más tiras.',
  cantor: 'Cuenta infinitos, y no le salen todos iguales.',
  kovalevskaya: 'Para poder estudiar, primero tuvo que casarse.',
  hamilton: 'Dejó una fórmula grabada en un puente de Dublín.',
  gauss: 'Volvió a encontrar un asteroide perdido a base de cuentas.',
  agnesi: 'La llaman bruja por culpa de un traductor.',
  oppenheimer: 'Calculó cómo se hunde una estrella, hasta el final.',
  arquimedes: 'Pide un punto de apoyo. Lo demás lo pone la palanca.',
  lagrange: 'Un libro entero de Mecánica y ni un solo dibujo.',
  laplace: 'No le hizo falta esa hipótesis.',
  leibniz: 'Estiró una S y ya nadie ha vuelto a escribirla corta.',
  fourier: 'Siempre tiene frío y siempre hace ondas.',
  meitner: 'Entendió la fisión paseando por la nieve.',
  wu: 'Pilló a la naturaleza distinguiendo la izquierda de la derecha.',
  kelvin: 'Su termómetro empieza donde ya no se puede bajar más.',
  payne: 'Supo de qué están hechas las estrellas y le hicieron escribir que no.',
  boltzmann: 'Se llevó la fórmula a la tumba. Está grabada encima.',
  galois: 'Veinte años, una carta y un duelo.',
  pauli: 'Entra en un laboratorio y algo se rompe.',
  higgs: 'Estuvo 48 años esperando a una partícula.',
  cauchy: 'Nunca te cree a la primera.',
  coulomb: 'Mide fuerzas con un hilo que se retuerce.',
  bernoulli: 'Su padre no le perdonó que compartieran un premio.',
  chatelet: 'Tradujo a Newton y puso la velocidad al cuadrado.',
  carnot: 'Su máquina perfecta no la ha construido nadie.',
  clairaut: 'Calculó cuándo volvería un cometa y falló por un mes.',
  pascal: 'Hizo una calculadora para ahorrarle sumas a su padre.',
  born: 'Le dieron el Nobel por una nota a pie de página.',
  clausius: 'Se inventó la palabra «entropía».',
  gibbs: 'Trabajó nueve años sin cobrar.',
  green: 'Huele a harina recién molida.',
  stokes: 'Tira bolitas en glicerina y saca el cronómetro.',
  euclides: 'Regla, compás y cinco postulados. No necesita más.',
  grassmann: 'Cambió los vectores por el sánscrito.',
  hooke: 'Estira muelles y se lleva mal con Newton.',
  germain: 'Firmaba las cartas con nombre de señor.',
  avogadro: 'Compra los huevos por moles.',
  rutherford: 'Disparó a una lámina de oro y algo rebotó.',
  fermi: 'Se pregunta dónde está todo el mundo.',
};

// ---- los dibujos de las tres monedas, a casillas
const Moneda = (F, C) => (k = 2) => `<svg class="ico mon" viewBox="0 0 ${F[0].length} ${F.length}" width="${F[0].length * k}" height="${F.length * k}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(C).map(([q, c]) => `<path fill="${c}" d="${F.flatMap((f, y) => [...f].map((z, x) => z === q ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/>`).join('')}</svg>`;
const Perseida = Moneda(['..........bb.', '........bBb..', '....o..BBb...', '....y.WBB....', '...oyoWB.....', 'ooyyWWyoo....', '.oyWWWyo.....', '..oyWyo......', '..yyyyy......', '.oyo.oyo.....', '.o.....o.....'], { b: '#5f78d0', B: '#a9c4ff', W: '#ffffff', y: '#ffe08a', o: '#f0a83c' });
const Prisma = Moneda(['......d......', '.....dWd.....', '.....dcd.....', '....dWccd....', '....dcccd..r.', 'w..dWccmdrrao', '.wwwccwmmaooy', '..dWcccmmdyyg', '..dccccmmdggb', '.dWccccmmmdbv', '.ddddddddddd.'], { d: '#5f78d0', W: '#ffffff', w: '#ffffff', c: '#bcd2ff', m: '#8fa8f0', r: '#ff6a5e', a: '#ff9d4a', o: '#ffb84a', y: '#ffe04a', g: '#6fe07a', b: '#4fb8f0', v: '#b07bff' });
const Eclipse = Moneda(['.....o.......', '..o..y...o...', '...yyyyyWW...', '...ynnnnWWW..', '.oynnnnnnWy..', '..ynnsnnnyyo.', 'oyynnnnnnyy..', '..ynnnnnnyo..', '...ynnnnyy...', '..oyyyyyy.o..', '.....y..o....'], { o: '#f0a83c', y: '#ffe08a', W: '#ffffff', n: '#0a0a24', s: '#26265a' });
