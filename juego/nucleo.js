// Lo que comparten todas las páginas: barajas, utilidades, partida guardada, dibujos y el pincel que pinta botones y paneles.
const BARAJAS = [
  { id: 'mecanica', n: 'Mecánica', corto: 'Mecánica', sab: 'newton', d: 'Órbitas, péndulos y peonzas, y el orden que se esconde dentro del caos.', mesa: '#14235c', tono: '#2c49ad', N: '#0e1740', A: '#7cc4ff', B: '#ff7d6e', C: '#ffd98a', T: '#eef3ff' },
  { id: 'ecuaciones-diferenciales', n: 'Ecuaciones Diferenciales', corto: 'Ecuaciones Diferenciales', sab: 'kovalevskaya', d: 'El idioma en el que está escrito todo lo que cambia: epidemias, muelles, olas y cafés que se enfrían.', mesa: '#3d1650', tono: '#8a3f9e', N: '#260f2b', A: '#8fcbff', B: '#ff7f9c', C: '#ffe08a', T: '#fbeefa' },
  { id: 'electromagnetismo', n: 'Electromagnetismo\u00a0I', corto: 'Electromagnetismo', sab: 'faraday', d: 'Cargas quietas y lo que provocan a su alrededor: campos, chispas, jaulas y espejos.', mesa: '#083e46', tono: '#16787e', N: '#052a30', A: '#76d4ff', B: '#ff7b72', C: '#ffd070', T: '#e8fbfb' },
  { id: 'laboratorio', n: 'Laboratorio de Mecánica y Ondas', corto: 'Laboratorio', sab: 'galileo', d: 'Lo que pasa cuando la teoría se mide de verdad, con ruido, con dudas y con aparatos.', mesa: '#5c2720', tono: '#b8503a', N: '#2d140b', A: '#93d0ff', B: '#ff8363', C: '#ffdf96', T: '#fff3ea' },
  { id: 'termodinamica', n: 'Termodinámica', corto: 'Termodinámica', sab: 'boltzmann', d: 'Calor, trabajo y desorden, desde una taza de café hasta un horno lleno de luz.', mesa: '#4f1026', tono: '#a32c40', N: '#2b0913', A: '#82bbff', B: '#ff7f63', C: '#ffd27a', T: '#fff0ef' },
  { id: 'electronica', n: 'Instrumentación Electrónica', corto: 'Electrónica', sab: 'tesla', d: 'Cómo se ve, se filtra y se amplía una señal con cuatro piezas y un osciloscopio.', mesa: '#0b3a2c', tono: '#1f7050', N: '#07281c', A: '#7fd6f5', B: '#ff8a70', C: '#ffe08a', T: '#ecfbf2' },
  { id: 'ecuaciones', n: 'Ecuaciones y símbolos', corto: 'Ecuaciones y símbolos', sab: 'noether', d: 'Las fórmulas y los garabatos de las pizarras. Aquí la carta enseña el símbolo y hay que decir qué es.', mesa: '#28244e', tono: '#5a4f94', N: '#15171d', A: '#8fc2ff', B: '#ff8674', C: '#f8dc93', T: '#f3f2ee' },
  { id: 'numeros', n: 'Conjuntos, sucesiones y series', corto: 'Sucesiones y series', sab: 'gauss', d: 'Listas que no se acaban, sumas que tampoco y la forma de saber si llegan a alguna parte.', mesa: '#4a3410', tono: '#956d18', N: '#251a0a', A: '#8cc8ff', B: '#ff8f6a', C: '#ffe08a', T: '#fff6e2' },
  { id: 'calculo', n: 'Cálculo en una variable', corto: 'Cálculo', sab: 'euler', d: 'Cuánto cambia algo y cuánto se acumula: derivadas, integrales y el puente que las une.', mesa: '#0c3a5e', tono: '#2071a5', N: '#08243c', A: '#84d6ff', B: '#ff8a74', C: '#ffdf8e', T: '#ecf8ff' },
  { id: 'varias', n: 'Cálculo en varias variables', corto: 'Varias variables', sab: 'lagrange', d: 'Montes, valles y corrientes: el cálculo cuando hay más de una dirección en la que moverse.', mesa: '#2f4312', tono: '#5f7a1c', N: '#182408', A: '#8fd4e8', B: '#ff9068', C: '#f2e27c', T: '#f7fbe6' },
  { id: 'algebra', n: 'Álgebra Lineal', corto: 'Álgebra Lineal', sab: 'hamilton', d: 'Flechas, matrices y espacios enteros que se doblan, se aplastan y se parten en trozos.', mesa: '#561a44', tono: '#b03b83', N: '#2e0d26', A: '#92c8ff', B: '#ff8a8a', C: '#ffd890', T: '#fff0f8' },
  { id: 'geometria', n: 'Geometría, métricas y tensores', corto: 'Geometría y tensores', sab: 'hilbert', d: 'Con qué se miden las distancias y los ángulos, también donde la regla de siempre no sirve.', mesa: '#4a3226', tono: '#8a6648', N: '#271a14', A: '#8cc6f0', B: '#ff8c66', C: '#fbd792', T: '#fdf3e8' },
  { id: 'fisica1', n: 'Física\u00a0I', corto: 'Física\u00a0I', sab: 'chatelet', d: 'Lo que se cae, lo que choca, lo que rueda y lo que da vueltas alrededor de otra cosa.', mesa: '#22394a', tono: '#4f6a86', N: '#131f2a', A: '#8ed0ff', B: '#ff8670', C: '#ffdb90', T: '#eef5fa' },
  { id: 'fisica2', n: 'Física\u00a0II', corto: 'Física\u00a0II', sab: 'joule', d: 'Líquidos, gases y calor: por qué flota un barco, hierve una olla y enfría una nevera.', mesa: '#6a3012', tono: '#b85c1c', N: '#341708', A: '#8ccaff', B: '#ff7a5c', C: '#ffd97e', T: '#fff4e8' },
];
// El orden de la lista es para siempre: de él salen los códigos de examen y la casilla de cada emblema. Lo que se ve, va por cursos
const CURSOS = { primero: { n: 'Todo primero', d: 'De primero', L: BARAJAS.slice(7).map(b => b.id) }, segundo: { n: 'Todo segundo', d: 'De segundo', L: BARAJAS.slice(0, 7).map(b => b.id) } };
const NIVELES = ['Para romper el hielo', 'Te sonará', 'Hay que pensar', 'Cosa de físicos', 'Suerte con estas'], RES = ['No la sabía', 'A medias', 'Acertada'];
const $ = i => document.getElementById(i), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const crea = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; if (t === 'button') e.type = 'button'; return e; };
const calma = matchMedia('(prefers-reduced-motion: reduce)'), APARTE = {}, de = id => BARAJAS.find(b => b.id === id) || APARTE[id], num_ = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const dado = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };        // azar con semilla
const baraja = (L, r = Math.random) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };

// ---- fórmulas
const ORDENES = { '\\v': '\\bm{#1}', '\\dddot': '{\\overset{\\raisebox{-0.1ex}{\\normalsize ...}}{#1}}' };                        // vectores en negrita, y la derivada tercera, que esta versión de KaTeX no trae
// las raíces, los vectores y las llaves son dibujos: se recortan sobre la tinta, para que salgan siempre del color de la letra
const entinta = h => document.documentElement.classList.contains('tinta') ? h.replace(/<svg([^>]*)>.*?<\/svg>/gs, (m, a) => { const w = / width=['"]([\d.]+em)/.exec(a), u = encodeURIComponent(m.replace(a, (/xmlns=/.test(a) ? a : ' xmlns="http://www.w3.org/2000/svg"' + a).replace(/ (width|height|style)=("[^"]*"|'[^']*')/g, ''))).replace(/'/g, '%27'); return `${m}<i class="trazo" style="--m:url(&quot;data:image/svg+xml,${u}&quot;)${w && parseFloat(w[1]) < 50 ? ';width:' + w[1] + ';height:' + / height=['"]([\d.]+em)/.exec(a)[1] : ''}"></i>`; }) : h;
const tex = (f, display = false) => { try { return entinta(katex.renderToString(f, { displayMode: display, throwOnError: false, macros: { ...ORDENES } })); } catch { return `<code>${esc(f)}</code>`; } };
const prosa = s => s.split('$').map((p, i) => i % 2 ? tex(p) : esc(p)).join('');

// ---- partida guardada
const CLAVE = 'eppur-1';
let G = { cartas: {}, sab: 'galileo' }, estrena = true;                                  // estrena: no había ninguna partida guardada
const graba = () => { try { localStorage.setItem(CLAVE, JSON.stringify(G)); } catch { /* sin almacenamiento, la partida dura lo que la visita */ } };
function recupera(d) {
  let g = d; try { g ??= JSON.parse(localStorage.getItem(CLAVE)); if (!g) { const v = JSON.parse(localStorage.getItem('baraja-fisica-2')); if (v) g = { cartas: v }; } } catch { /* sin almacenamiento */ }
  if (g && typeof g === 'object') { G = { ...G, ...g }; estrena = false; } const c = G.cartas || {}; G.cartas = {};
  for (const b of BARAJAS) { G.cartas[b.id] = {}; for (const i in c[b.id] || {}) if (MAZOS[b.id][i] && [0, 1, 2].includes(c[b.id][i])) G.cartas[b.id][i] = c[b.id][i]; }
  if (!Object.hasOwn(SABIOS, G.sab)) G.sab = 'galileo';
}
// con quién se juega: el personaje de la partida que está en marcha, que no se cambia hasta que acaba, o el elegido si no hay ninguna
let enPartida = null; const quien = () => enPartida || G.sab;
// «con Einstein», pero «con el Viajero»; «de Einstein», pero «del Viajero»
const conQuien = id => SABIOS[id].con || SABIOS[id].corto, deQuien = id => `de ${conQuien(id)}`.replace(/^de el /, 'del ');
const juega = (id = null) => { enPartida = id; if (id) Sonido.prepara(id); const n = SABIOS[quien()].n; document.querySelectorAll('.yo').forEach(a => { a.innerHTML = Arte.ficha(quien()); if (id) a.removeAttribute('href'); else a.setAttribute('href', '#elenco'); a.setAttribute('aria-label', `Juegas con ${n}.${id ? '' : ' Cambiar de personaje'}`); }); };
const arriba = () => [...document.querySelectorAll('dialog[open]')].pop();                 // el cuadro que está por encima de todo

// ---- científicos: orden en la hoja, nombre, fechas y a qué se dedican mientras esperan
const SABIOS = Object.fromEntries(String.raw`
einstein|Albert Einstein|1879–1955
newton|Isaac Newton|1643–1727
curie|Marie Curie|1867–1934
galileo|Galileo Galilei|1564–1642
noether|Emmy Noether|1882–1935
tesla|Nikola Tesla|1856–1943
maxwell|James Clerk Maxwell|1831–1879
faraday|Michael Faraday|1791–1867
schrodinger|Erwin Schrödinger|1887–1961
dirac|Paul Dirac|1902–1984
heisenberg|Werner Heisenberg|1901–1976
pauli|Wolfgang Pauli|1900–1958
euler|Leonhard Euler|1707–1783
gauss|Carl Friedrich Gauss|1777–1855
lagrange|Joseph-Louis Lagrange|1736–1813
laplace|Pierre-Simon Laplace|1749–1827
bernoulli|Daniel Bernoulli|1700–1782
hamilton|William Rowan Hamilton|1805–1865
hilbert|David Hilbert|1862–1943
lorentz|Hendrik Lorentz|1853–1928
kepler|Johannes Kepler|1571–1630
boltzmann|Ludwig Boltzmann|1844–1906
kovalevskaya|Sofia Kovalévskaya|1850–1891
chatelet|Émilie du Châtelet|1706–1749
carnot|Sadi Carnot|1796–1832
joule|James Prescott Joule|1818–1889
clairaut|Alexis Clairaut|1713–1765
pascal|Blaise Pascal|1623–1662
meitner|Lise Meitner|1878–1968
fermi|Enrico Fermi|1901–1954
oppenheimer|Robert Oppenheimer|1904–1967
feynman|Richard Feynman|1918–1988
rubin|Vera Rubin|1928–2016
rutherford|Ernest Rutherford|1871–1937
planck|Max Planck|1858–1947
arquimedes|Arquímedes|h. 287–212 a. C.
born|Max Born|1882–1970
bohr|Niels Bohr|1885–1962
higgs|Peter Higgs|1929–2024
copernico|Nicolás Copérnico|1473–1543
hawking|Stephen Hawking|1942–2018
clausius|Rudolf Clausius|1822–1888
kelvin|Lord Kelvin|1824–1907
gibbs|Josiah Willard Gibbs|1839–1903
coulomb|Charles-Augustin de Coulomb|1736–1806
poincare|Henri Poincaré|1854–1912
wu|Chien-Shiung Wu|1912–1997
payne|Cecilia Payne-Gaposchkin|1900–1979
leibniz|Gottfried Leibniz|1646–1716
cauchy|Augustin-Louis Cauchy|1789–1857
riemann|Bernhard Riemann|1826–1866
cantor|Georg Cantor|1845–1918
fourier|Joseph Fourier|1768–1830
taylor|Brook Taylor|1685–1731
agnesi|Maria Gaetana Agnesi|1718–1799
green|George Green|1793–1841
stokes|George Gabriel Stokes|1819–1903
euclides|Euclides|h. 300 a. C.
hipatia|Hipatia de Alejandría|h. 360–415
grassmann|Hermann Grassmann|1809–1877
galois|Évariste Galois|1811–1832
hooke|Robert Hooke|1635–1703
germain|Sophie Germain|1776–1831
avogadro|Amedeo Avogadro|1776–1856`.trim().split('\n').map((l, i) => { const [k, n, f] = l.split('|'); return [k, { i, n, f, corto: { chatelet: 'Du Châtelet', galileo: 'Galileo', payne: 'Payne', hipatia: 'Hipatia' }[k] || n.split(' ').pop() }]; }));
// Los de casa. Los de las colaboraciones (eventos.js) se apuntan después en SABIOS y no entran en esta cuenta
const ELENCO = Object.keys(SABIOS);

// ---- dibujos
const Arte = (() => {
  const L = {}, P = {};
  const uno = f => P[f] ??= new Promise(ok => { const i = new Image(); i.onload = () => { L[f] = i; ok(i); }; i.onerror = () => ok(null); i.src = `arte/${f}.png`; });
  const carga = (...F) => Promise.all(F.map(uno));
  const pon = (g, k, x, y, rev) => { const p = PZ[k], i = p && L[p[0]]; if (!i) return; if (rev) { g.save(); g.translate(round(x) + p[3], round(y)); g.scale(-1, 1); g.drawImage(i, p[1], p[2], p[3], p[4], 0, 0, p[3], p[4]); g.restore(); } else g.drawImage(i, p[1], p[2], p[3], p[4], round(x), round(y), p[3], p[4]); };
  const tira = (g, k, sx, sy, sw, sh, x, y) => { const p = PZ[k], i = p && L[p[0]]; if (i && sw > 0 && sh > 0) g.drawImage(i, p[1] + sx, p[2] + sy, sw, sh, round(x), round(y), sw, sh); };
  // científico: 41 × 32, pies en la fila 30 y centro en la columna 20. Doce cuadros
  const cuadro = (m, t, s = 0) => { t += s; if (m === 'numero') return 3 + floor(t * 7) % 6; if (m === 'celebra') return 9 + floor(t * 5) % 2; if (m === 'chasco') return 11; if (m === 'quieto') return 0; const c = t % 9.4; if (c > 6.2 && c < 7.92) return 3 + min(5, floor((c - 6.2) * 7)); return (t * .9 + s) % 3.7 < .16 ? 2 : floor(t * 1.5) % 2; };
  const sabio = (g, id, c, x, y, rev) => { const i = L.elenco; if (!i) return; const j = SABIOS[id].i; if (rev) { g.save(); g.translate(round(x) + 41, round(y)); g.scale(-1, 1); g.drawImage(i, c * 41, j * 32, 41, 32, 0, 0, 41, 32); g.restore(); } else g.drawImage(i, c * 41, j * 32, 41, 32, round(x), round(y), 41, 32); };
  // los que viven dentro de la página, fuera de las escenas: <canvas data-sab="newton" data-modo="celebra">
  const ficha = (id, modo = '', cl = '') => `<canvas class="sab ${cl}" width="41" height="32" data-sab="${id}" data-modo="${modo}" aria-hidden="true"></canvas>`;
  // el que aún no ha salido de la máquina: su silueta, llena de cielo
  let NOCHES = null; const sombra = (c, id, k) => {
    const z = 'o' + id + k; if (c._z === z || !L.elenco) return; c._z = z; NOCHES ??= rango(4, v => { const n = document.createElement('canvas'), g = n.getContext('2d'), r = dado(5); n.width = 41; n.height = 32; g.fillStyle = '#1b2160'; g.fillRect(0, 0, 41, 32); for (let i = 0; i < 90; i++) { g.fillStyle = ['#232b78', '#2f2a72', '#171c52', '#3a3486'][floor(r() * 4)]; g.fillRect(floor(r() * 41) - 2, floor(r() * 32), 2 + floor(r() * 7), 1); } for (let i = 0; i < 74; i++) { const x = floor(r() * 41), y = floor(r() * 32), a = r(); g.fillStyle = (i + v) % 4 ? '#8f9fe8' : '#ffffff'; if (a < .55) g.fillRect(x, y, 1, 1); } return n; });
    const g = c.getContext('2d'); g.clearRect(0, 0, 41, 32); sabio(g, id, 0, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(NOCHES[k], 0, 0); const s = document.createElement('canvas'); s.width = 41; s.height = 32; const h = s.getContext('2d'); h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#6f83d6'; h.fillRect(0, 0, 41, 32); g.globalCompositeOperation = 'destination-over'; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(s, x, y); g.globalCompositeOperation = 'source-over';
  };
  // el de una colaboración, mientras sigue a oscuras
  const apagado = (c, id) => { const z = 'p' + id; if (c._z === z) return; if (!L.apagados) return void uno('apagados'); c._z = z; const g = c.getContext('2d'); g.clearRect(0, 0, 41, 32); g.drawImage(L.apagados, 0, SABIOS[id].est * 32, 41, 32, 0, 0, 41, 32); };
  let reloj = 0; const anda = ms => { reloj = requestAnimationFrame(anda); const t = ms / 1000; document.querySelectorAll('canvas[data-sab]').forEach((c, k) => { if (!c.offsetParent) return; const id = c.dataset.sab; if ('apagado' in c.dataset) return apagado(c, id); if ('oculto' in c.dataset) return sombra(c, id, calma.matches ? 0 : floor(t * 1.1 + SABIOS[id].i * .7) % 4); const q = calma.matches ? { celebra: 9, chasco: 11 }[c.dataset.modo] ?? 0 : cuadro(c.dataset.modo, t, c.dataset.modo === 'celebra' ? 0 : SABIOS[id].i * 1.37 % 9), z = id + q; if (c._z === z || !L.elenco) return; c._z = z; const g = c.getContext('2d'); g.clearRect(0, 0, 41, 32); sabio(g, id, q, 0, 0); }); };
  const vive = () => { uno('elenco'); if (!reloj) reloj = requestAnimationFrame(anda); };
  return { L, carga, pon, tira, sabio, cuadro, ficha, vive };
})();

// ---- la tinta de las letras oscuras: lo explica estilo.css. En Safari, que no oscurece nada, se quedan las fuentes de siempre
document.documentElement.classList.toggle('tinta', !/^Apple/.test(navigator.vendor));
const Tinta = C => { const e = document.getElementById('tintas') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'tintas' })); e.textContent = Object.entries(C).flatMap(([n, c]) => ['Jersey 25', 'Alegreya Sans', 'KaTeX_Main', 'KaTeX_Math', 'KaTeX_AMS'].map(f => `@font-palette-values --${n} { font-family: "${f} Tinta"; override-colors: 0 ${c}; }`)).join(''); };

// ---- iconos de casillas
const Icono = (() => {
  const D = {
    atras: '....#.../...##.../..######/.#######/..######/...##.../....#...', sigue: '...#..../...##.../######../#######./######../...##.../...#....', no: '##...##/###.###/.#####./..###../.#####./###.###/##...##', si: '.......##/......###/##...###./###.###../.#####.../..###..../...#.....',
    mas: '..##../..##../######/######/..##../..##..', menos: '####### /#######'.replace(' ', ''), dado: '.#######./##.###.##/#########/####.####/#########/##.###.##/.#######.', cambia: '..#....../.##....../########./.##....../..#...#../......##./.########/......##./......#..',
    reloj: '..#####../.##...##./##..#..##/#...#...#/#...##..#/#.......#/##.....##/.##...##./..#####..', copia: '..######/..#....#/###.##.#/#.#....#/#.#.##.#/#.#....#/#.######/#....#../######..', repite: '..#####.#/.##...###/##...####/#......../#........#/##......##/.##....##./..######..'.replace('/#........#/##......##/.##....##./..######..', '/#.......#/##.....##/.##...##./..#####..'), estrella: '....#..../....#..../...###.../#########/.#######./..#####../..#####../.##...##./.#.....#.',
    play: '##...../####.../######./#######/######./####.../##.....', pausa: '##.##/##.##/##.##/##.##/##.##/##.##/##.##', info: '..###../.#...#./.....#./...##../...#.../......./...#...', trofeo: '#########/#.#####.#/#.#####.#/.#######./..#####../...###.../....#..../....#..../..#####..', equipo: '.##..##./.##..##./......../####.###/####.###/####.###/.##...#./.##...#.', manos: '#.....#/##...##/.##.##./..###../..###../.##.##./##...##/#.....#', lupa: '.####.../##..##../#....#../#....#../##..##../.######./....###./......##', candado: '..###../.#...#./.#...#./#######/###.###/###.###/#######',
    son: '....##....../...###....#./######.#...#/######..#..#/######..#..#/######..#..#/######.#...#/...###....#./....##......', mudo: '....##....../...###....../######.#...#/######..#.#./######...#../######..#.#./######.#...#/...###....../....##......',
    persona: '...###.../..#####../..#####../..#####../...###.../........./..#####../.#######./#########/#########',
    comparte: '....#..../...###.../..#.#.#../....#..../###.#.###/#...#...#/#...#...#/#.......#/#.......#/#########', suma: '.#######./#.......#/#...#...#/#...#...#/#.#####.#/#...#...#/#...#...#/#.......#/.#######.', menu: '##/##/../##/##/../##/##', puntos: '##.##.##/##.##.##',
  };
  const N = Object.keys(D);                                                       // son letras de una fuente propia, que sale de estos dibujos (fuente-arte/tinta.py): así el color lo llevan dentro cuando hace falta
  return (n, k = 2) => { const F = D[n].split('/'); return `<span class="ico let" style="--w:${max(...F.map(f => f.length)) * k};--h:${F.length * k};--u:${10 * k}" data-g="${String.fromCharCode(0xE000 + N.indexOf(n))}" aria-hidden="true"></span>`; };
})();
document.querySelectorAll('[data-i]').forEach(e => { if (e.tagName === 'SPAN') e.innerHTML = Icono(e.dataset.i); });
const casilla = id => { if (APARTE[id]) return APARTE[id].casilla; const i = id === 'rana' ? 7 : BARAJAS.findIndex(b => b.id === id); return id === 'rana' || i < 7 ? [i, 0] : [i - 7, 2]; };        // la hoja: siete barajas y la rana, los astros y las siete de primero
const emblema = (id, cl = '') => { const [c, f] = casilla(id); return `<i class="emb ${cl}" style="--c:${c};--f:${f}" aria-hidden="true"></i>`; }, astro = (k, cl = '') => `<i class="emb ${cl}" style="--c:${k};--f:1" aria-hidden="true"></i>`;

// ---- el pincel: cada botón, letrero o panel se pinta a mano, a trazos, según su tamaño
const Pincel = (() => {
  const px = () => innerWidth < 700 ? 2 : 3;
  const LOSA = {
    '': { b: '#e3a05c', v: ['#d98f4f', '#efb36e', '#d68748', '#eaa963'], l: '#ffe3a8', m: '#f8c886', s: '#a85f3c', o: '#5a2a3c' },
    elegida: { b: '#ffd678', v: ['#ffcb62', '#ffe08e', '#ffe9a8', '#fcc85c'], l: '#fffbe2', m: '#fff0be', s: '#d9863c', o: '#6e3436' },
    ok: { b: '#8fd06c', v: ['#80c45e', '#a2dc7e', '#79ba58', '#b0e58c'], l: '#e6ffc0', m: '#c4f2a0', s: '#4b8a48', o: '#1f3f3a' },
    mal: { b: '#f0806a', v: ['#e66f5c', '#f9957c', '#df6656', '#ffa68a'], l: '#ffd9c2', m: '#ffb9a0', s: '#a83c4c', o: '#4a1c38' },
    apagada: { b: '#a08a94', v: ['#96808c', '#aa959e', '#8f7a86', '#b09ca4'], l: '#cbbcc2', m: '#b8a6ae', s: '#6c5868', o: '#30223c' },
    noche: { b: '#26357e', v: ['#2b3c8a', '#212e70', '#30429a', '#243278'], l: '#7f92e6', m: '#4b5db4', s: '#18225a', o: '#080c28' },
  };
  // la misma losa, en el color de cada personaje: siempre lo bastante clara para que se lea encima
  const gama = c => LOSA[c] ??= (() => { let b = rgb(c); const luz = q => (.2126 * q[0] + .7152 * q[1] + .0722 * q[2]) / 255; while (luz(b) < .56) b = mixc(b, [255, 255, 255], .06); const t = (k, x) => css(mixc(b, x > 0 ? [255, 250, 232] : [24, 8, 44], k)); return { b: css(b), v: [t(.09, -1), t(.16, 1), t(.13, -1), t(.09, 1)], l: t(.72, 1), m: t(.4, 1), s: t(.4, -1), o: t(.8, -1) }; })();
  const F = (g, c) => { g.fillStyle = c; };
  const esquinas = (g, w, h, r) => { const n = [[0, 0], [1, 0], [0, 1]]; if (r() < .6) n.push([2, 0]); if (r() < .6) n.push([0, 2]); for (const [a, b] of n) { g.clearRect(a, b, 1, 1); g.clearRect(w - 1 - a, b, 1, 1); g.clearRect(a, h - 1 - b, 1, 1); g.clearRect(w - 1 - a, h - 1 - b, 1, 1); } };
  const vetas = (g, r, x, y, w, h, C, n, l0 = 2, l1 = 14) => { for (let i = 0; i < n; i++) { const l = min(w, l0 + floor(r() * r() * l1 + r() * 3)); F(g, C[floor(r() * C.length)]); g.fillRect(x + floor(r() * (w - l + 1)), y + floor(r() * h), l, 1); } };
  const canto = (g, r, x, y, l, v, c, k = .86, m = 8) => { F(g, c); let i = 0; while (i < l) { const q = 1 + floor(r() * m); if (r() < k) g.fillRect(x + (v ? 0 : i), y + (v ? i : 0), v ? 1 : min(q, l - i), v ? min(q, l - i) : 1); i += q; } };
  const T = {
    losa(g, w, h, r, e) {
      const c = e[0] === '#' ? gama(e) : LOSA[e] || LOSA['']; F(g, c.o); g.fillRect(0, 2, w, h - 2); F(g, c.b); g.fillRect(0, 0, w, h - 2); vetas(g, r, 1, 1, w - 2, h - 4, c.v, w * h / 15);
      for (let i = 0; i < w * h / 700; i++) { const x = floor(r() * w * .85), y = 1 + floor(r() * (h - 7)), k = c.v[floor(r() * 4)]; for (let j = 0; j < 3; j++) { F(g, k); g.fillRect(x + floor(r() * 4), y + j, min(w - x - 5, 4 + floor(r() * 10)), 1); } }
      canto(g, r, 0, h - 3, w, false, c.s, .95); canto(g, r, w - 1, 1, h - 3, true, c.s, .9, 5); canto(g, r, w - 2, 2, h - 5, true, c.s, .3, 4); canto(g, r, 0, 1, w, false, c.m, .7); canto(g, r, 0, 0, w, false, c.l, .93, 12); canto(g, r, 0, 1, h - 4, true, c.l, .8, 6); canto(g, r, 1, 1, h - 5, true, c.m, .4, 4);
      for (let i = 0, n = 1 + floor(r() * 2 + w / 90); i < n; i++) { const x = 5 + floor(r() * (w - 14)), l = 2 + floor(r() * 3), ab = r() < .5; if (ab) { F(g, c.s); g.fillRect(x, 0, l, 1); F(g, c.m); g.fillRect(x, 1, l, 1); } else { F(g, c.o); g.fillRect(x, h - 3, l, 1); F(g, c.s); g.fillRect(x, h - 4, l, 1); } }
      esquinas(g, w, h, r);
    },
    cartel(g, w, h, r, e) {                                                       // tabla en flecha; e = izq o der
      const pt = min(ceil(h * .5), 14), M = (h - 3) / 2, iz = e === 'izq', y1 = h - 2; const col = ['#7a4138', '#6b3634', '#8a4d3e', '#74403a', '#5f3032'];
      for (let y = 0; y < h; y++) { const d = abs(min(y, y1 - 1) - M) / M, a = round(pt * d + (r() < .16 ? 1 : 0)), b = r() < .3 ? 1 : 0, x = iz ? a : b, l = w - a - b; F(g, y >= y1 ? '#1c0f26' : col[0]); g.fillRect(x, y, l, 1); if (y < y1) { F(g, iz ? '#ffc48a' : '#4a2430'); g.fillRect(x, y, 1, 1); F(g, iz ? '#4a2430' : '#ffc48a'); g.fillRect(x + l - 1, y, 1, 1); } }
      g.globalCompositeOperation = 'source-atop'; vetas(g, r, 1, 1, w - 2, y1 - 2, col, w * h / 13, 6, 34); vetas(g, r, 1, 1, w - 2, y1 - 2, ['#4a2430', '#9c5a46'], w * h / 90, 8, 40);
      for (let i = 0; i < 2; i++) { const x = 16 + floor(r() * (w - 36)), y = 4 + floor(r() * (h - 12)); F(g, '#4a2430'); g.fillRect(x, y, 5, 1); g.fillRect(x + 1, y + 2, 4, 1); g.fillRect(x - 1, y + 1, 1, 1); g.fillRect(x + 5, y + 1, 1, 1); F(g, '#9c5a46'); g.fillRect(x + 1, y + 1, 3, 1); }
      canto(g, r, 0, y1 - 1, w, false, '#3a1c2e', .95); canto(g, r, 0, y1 - 2, w, false, '#54283a', .5); canto(g, r, 0, 1, w, false, '#c4735a', .6); canto(g, r, 0, 0, w, false, '#ffb58a', .92, 12);
      for (const x of iz ? [pt + 1, w - 6] : [4, w - pt - 3]) for (const y of h > 22 ? [4, h - 8] : [floor(h / 2) - 1]) { F(g, '#2a1426'); g.fillRect(x, y + 1, 2, 2); F(g, '#ffd9a8'); g.fillRect(x, y, 2, 1); F(g, '#b8887a'); g.fillRect(x, y + 1, 1, 1); } g.globalCompositeOperation = 'source-over';
    },
    noche(g, w, h, r, e) {
      F(g, '#060922'); g.fillRect(0, 0, w, h); F(g, '#131a49'); g.fillRect(1, 1, w - 2, h - 3); vetas(g, r, 2, 2, w - 4, h - 5, ['#161e52', '#101640', '#182158', '#121847'], w * h / 26, 4, 30);
      canto(g, r, 1, 1, w - 2, false, e === 'viva' ? '#ffd98c' : '#5c6fc8', .94, 14); canto(g, r, 1, 1, h - 3, true, e === 'viva' ? '#ffbe6e' : '#3f4f9e', .9, 9); canto(g, r, w - 2, 1, h - 3, true, e === 'viva' ? '#c4735a' : '#2b3878', .9, 9); canto(g, r, 1, h - 3, w - 2, false, e === 'viva' ? '#c4735a' : '#2b3878', .94, 14); canto(g, r, 2, 2, w - 4, false, '#1f2a68', .5, 10); esquinas(g, w, h, r);
    },
    papel(g, w, h, r) {
      F(g, '#6e4a3e'); g.fillRect(0, 2, w, h - 2); F(g, '#f6e8ca'); g.fillRect(0, 0, w, h - 2); vetas(g, r, 1, 1, w - 2, h - 4, ['#f9eed6', '#f2e1be', '#f7ebd0', '#efdcb6'], w * h / 26, 3, 20);
      canto(g, r, 0, h - 3, w, false, '#cfa878', .92); canto(g, r, w - 1, 0, h - 3, true, '#d8b88a', .92); canto(g, r, 0, 0, w, false, '#fffaea', .9); canto(g, r, 0, 0, h - 3, true, '#fffaea', .8); esquinas(g, w, h, r);
    },
    frente(g, w, h, r, e) {                                                       // cara de la carta: cartulina, filete del color de la baraja y papel a trazos
      const t = e || '#2c49ad', C = css(mixc(t, '#ffffff', .1)), cl = css(mixc(t, '#f6e8ca', .55)); F(g, '#1a1030'); g.fillRect(0, 0, w, h); F(g, '#fff1d0'); g.fillRect(1, 1, w - 2, h - 2); F(g, '#e0b890'); g.fillRect(1, h - 3, w - 2, 2); g.fillRect(w - 2, 1, 1, h - 2); F(g, C); g.fillRect(2, 2, w - 4, h - 4); F(g, '#f6e8ca'); g.fillRect(3, 3, w - 6, h - 6);
      vetas(g, r, 3, 3, w - 6, h - 6, ['#f9eed6', '#f2e1be', '#f8ecd2', '#efdcb6'], w * h / 20, 3, 16); F(g, cl); for (const y of [5, h - 6]) for (let x = 9; x < w - 9; x += 1) if (r() < .92) g.fillRect(x, y, 1, 1); for (const x of [5, w - 6]) for (let y = 9; y < h - 9; y++) if (r() < .92) g.fillRect(x, y, 1, 1);
      F(g, C); for (const x of [6, w - 7]) for (const y of [6, h - 7]) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } g.clearRect(0, 0, 1, 1); g.clearRect(w - 1, 0, 1, 1); g.clearRect(0, h - 1, 1, 1); g.clearRect(w - 1, h - 1, 1, 1);
    },
    hueco(g, w, h, r) {                                                         // casilla hundida para escribir o para una barra
      F(g, '#060822'); g.fillRect(0, 0, w, h); vetas(g, r, 1, 2, w - 2, h - 3, ['#090c2c', '#04061c', '#0b0f34'], w * h / 24, 4, 26); canto(g, r, 0, 0, w, false, '#010210', .96); canto(g, r, 0, 1, w, false, '#020417', .6); canto(g, r, 0, 1, h - 2, true, '#1c2766', .9); canto(g, r, 0, h - 1, w, false, '#5c6fc8', .94, 12); canto(g, r, w - 1, 1, h - 1, true, '#3f4f9e', .9); esquinas(g, w, h, r);
    },
  };
  const hechos = new Map();
  // las casillas de las pistas, los trozos y las palabras sueltas: una sola lámina debajo, para que lo claro tampoco dependa del navegador
  function cajas(z) {
    const L = [...z.querySelectorAll('.casillas i, .diagonal i, .trozos span, .comunes li')]; if (!L.length) return; const c = z.appendChild(Object.assign(document.createElement('canvas'), { className: 'cajas' })), g = c.getContext('2d'); c.setAttribute('aria-hidden', 'true');
    const pon = () => { const R = z.getBoundingClientRect(), k = R.width / z.offsetWidth || 1; if (!R.width) return; c.width = z.offsetWidth; c.height = z.offsetHeight; for (const e of z.querySelectorAll('.lineas span')) { const r = e.getBoundingClientRect(), x = (r.left - R.left) / k, w = r.width / k, a = g.createLinearGradient(x, 0, x + w, 0); ['#a08cff', '#6cb4ff', '#50e0b6', '#b6e85c', '#ffd04a', '#ff9c5c', '#ff7868'].forEach((q, i) => a.addColorStop([0, .24, .4, .54, .7, .86, 1][i], q)); g.fillStyle = a; g.fillRect(round(x), round((r.top - R.top) / k), round(w), round(r.height / k)); } for (const e of L) { const r = e.getBoundingClientRect(), x = round((r.left - R.left) / k), y = round((r.top - R.top) / k), w = round(r.width / k), h = round(r.height / k), [f, s] = getComputedStyle(e).getPropertyValue('--caja').trim().split(' '), no = e.classList.contains('no'); g.fillStyle = f; g.fillRect(x, y, w, h); g.fillStyle = s; g.fillRect(x, no ? y : y + h - 3, w, 3); } };
    z._caj?.disconnect(); (z._caj = new ResizeObserver(pon)).observe(z); pon();
  }
  function dibuja(e) {
    const c = e._p, [t, k = ''] = e.dataset.p.split(':'), r = e.getBoundingClientRect(); if (!e.offsetWidth) return; const z = t === 'frente' ? e.offsetWidth / 62 : +e.dataset.px || px(), w = max(6, round(e.offsetWidth / z)), h = max(6, round(e.offsetHeight / z)), s = e._s ??= floor(Math.random() * 1e6), q = [t, k, w, h].join(); if (e._q === q) return; e._q = q;
    c.width = w; c.height = h; T[t](c.getContext('2d'), w, h, dado(s + w), k);
  }
  const ob = new ResizeObserver(L => L.forEach(x => x.target._p && dibuja(x.target)));
  function pinta(e, v) { if (v !== undefined) e.dataset.p = v; if (!e._p || e._p.parentNode !== e) { e._p ??= Object.assign(document.createElement('canvas'), { className: 'fp' }); e._p.setAttribute('aria-hidden', 'true'); e._q = ''; e.prepend(e._p); ob.observe(e); } dibuja(e); }
  const todo = (raiz = document) => { raiz.querySelectorAll('[data-p]').forEach(e => pinta(e)); };
  // paño que se repite de fondo, en la gama que se le pida
  function pano(base, n = 1, w = 200, h = 160) { const k = base + n; if (hechos.has(k)) return hechos.get(k); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), r = dado(7), b = rgb(base), V = [mixc(b, [0, 0, 0], .10 * n), mixc(b, [0, 0, 0], .05 * n), mixc(b, [255, 255, 255], .035 * n), mixc(b, [255, 255, 255], .02 * n)].map(css); F(g, base); g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 15; i++) { const x = floor(r() * w), y = floor(r() * h), l = 4 + floor(r() * r() * 46); F(g, V[floor(r() * 4)]); g.fillRect(x, y, l, 1); if (x + l > w) g.fillRect(x - w, y, l, 1); } const u = `url(${c.toDataURL('image/png')})`; hechos.set(k, u); return u; }
  return { pinta, todo, cajas, pano, px, T, vetas, canto };
})();

// ---- pasar algo a un amigo: se copia, y si el navegador no deja, se enseña para copiarlo a mano
const ENLACE = 'https://eppursicroa.github.io';
// lo que viaja dentro de un enlace, comprimido y en letras que sobreviven a cualquier mensaje. Va detrás de la almohadilla, así que el navegador no se lo manda a nadie
const Paquete = (() => {
  const pon64 = b => btoa(Array.from(b, x => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), lee64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pasa_ = async (b, F, k) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new F(k))).arrayBuffer());
  return {
    pon64, lee64,
    async mete(o) { const b = new TextEncoder().encode(JSON.stringify(o)); if (typeof CompressionStream !== 'undefined') try { return '1' + pon64(await pasa_(b, CompressionStream, 'deflate-raw')); } catch { /* este navegador no sabe: va sin comprimir */ } return '0' + pon64(b); },
    // null si no hay nada que leer; lo que salga hay que revisarlo entero
    async saca(s, tope = 20000) { if (s.length > tope || !/^[01][\w-]{8,}$/.test(s)) return null; try { let b = lee64(s.slice(1)); if (s[0] === '1') b = await pasa_(b, DecompressionStream, 'deflate-raw'); return b.length > tope * 3 ? null : JSON.parse(new TextDecoder().decode(b)); } catch { return null; } },
  };
})();
async function copia(texto, boton, caja) {
  let ok = false; try { await navigator.clipboard.writeText(texto); ok = true; } catch { const t = Object.assign(document.createElement('textarea'), { value: texto }); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; (boton.closest('dialog') || document.body).append(t); t.select(); try { ok = document.execCommand('copy'); } catch { /* nada */ } t.remove(); boton.focus(); }
  const s = boton.querySelector('.tx') || boton, a = boton._a ??= s.textContent; s.textContent = ok ? 'Copiado' : 'Cópialo de aquí'; caja.hidden = ok; if (!ok) { caja.value = texto; caja.select(); } clearTimeout(boton._t); boton._t = setTimeout(() => { s.textContent = a; }, 2600);
}
const coma = (x, d = 1) => (round(x * 10 ** d) / 10 ** d).toFixed(d).replace(/\.?0+$/, '').replace('.', ',');
