// El elenco: los sesenta y cuatro posan en las gradas, por disciplinas o por bandas, y el que se toca pasa al carnet.
const DICEN = {
  einstein: 'Se preguntó qué vería si persiguiera un rayo de luz, y el tiempo dejó de ser igual para todos.',
  newton: 'La historia de la manzana la contó él mismo. Que le diera en la cabeza ya es cosa nuestra.',
  curie: 'Dos Nobel en dos ciencias distintas. Sus cuadernos siguen siendo radiactivos.',
  galileo: 'Apuntó un anteojo a Júpiter y encontró cuatro lunas que no giraban alrededor de la Tierra.',
  noether: 'Demostró que detrás de cada simetría continua hay algo que se conserva.',
  tesla: 'Patentó el motor de corriente alterna. En su laboratorio hacía saltar rayos de varios metros.',
  maxwell: 'Juntó la electricidad, el magnetismo y la luz en unas pocas ecuaciones. La rueda de colores también es suya.',
  faraday: 'Movió un imán dentro de una bobina y apareció corriente. De ahí sale casi toda la electricidad que usas.',
  schrodinger: 'Imaginó un gato en una caja para señalar lo absurdo de llevar la teoría cuántica al pie de la letra.',
  dirac: 'Sacó la antimateria de una ecuación antes de que nadie la viera. Hablaba tan poco que sus colegas medían el silencio en diracs.',
  heisenberg: 'Cuanto mejor sabes dónde está una partícula, peor sabes adónde va. Y no es culpa del aparato.',
  pauli: 'Dos electrones no caben en el mismo estado. Decían que, si él entraba en un laboratorio, algo se rompía.',
  euler: 'Perdió la vista y siguió publicando como si nada. La rueda que gira es su fórmula más famosa.',
  gauss: 'Le puso forma a los errores: la campana. Con sus cálculos se volvió a encontrar un asteroide perdido.',
  lagrange: 'Escribió una Mecánica entera sin un solo dibujo, y presumía de ello en el prólogo.',
  laplace: 'Cuentan que Napoleón le preguntó por Dios, y que contestó que no le había hecho falta esa hipótesis.',
  bernoulli: 'Donde un fluido corre más, aprieta menos. Su padre no le perdonó que compartieran un premio.',
  hamilton: 'Grabó la fórmula de los cuaternios en un puente de Dublín, de paseo con su mujer.',
  hilbert: 'En su hotel, infinito y lleno, siempre queda sitio para uno más.',
  lorentz: 'Sus ecuaciones ya encogían las reglas y retrasaban los relojes antes de que Einstein explicara por qué.',
  kepler: 'Años peleándose con la órbita de Marte, hasta admitir que no era un círculo, sino una elipse.',
  boltzmann: 'Defendió que el calor son átomos en desorden cuando muchos no creían en los átomos. Su fórmula está en su tumba.',
  kovalevskaya: 'Encontró la tercera peonza que se puede resolver. Para salir de Rusia a estudiar tuvo que casarse.',
  chatelet: 'Defendió que la energía va con el cuadrado de la velocidad, con bolas que se hundían en arcilla. Y tradujo a Newton.',
  carnot: 'Con veintiocho años calculó lo máximo que puede dar una máquina de vapor. En vida no lo leyó casi nadie.',
  joule: 'Cervecero y físico. Dicen que en su luna de miel llevaba un termómetro para medir el agua de una cascada.',
  clairaut: 'A los trece años ya leía en la Academia de Ciencias. De mayor calculó cuándo volvería el cometa Halley y falló por un mes.',
  pascal: 'Con diecinueve años empezó a construir una calculadora para ahorrarle sumas a su padre, que cobraba impuestos.',
  meitner: 'Entendió la fisión del uranio paseando por la nieve con su sobrino, en las Navidades de 1938. El Nobel se lo dieron a otro.',
  fermi: 'Encendió el primer reactor nuclear debajo de las gradas de un estadio de Chicago. De los extraterrestres preguntó: «¿Dónde está todo el mundo?».',
  oppenheimer: 'En 1939 calculó cómo una estrella se hunde sobre sí misma. Aún no existía el nombre «agujero negro».',
  feynman: 'Tocaba los bongós, abría cajas fuertes en Los Álamos por entretenerse y lo explicaba todo con dibujos.',
  rubin: 'Midió galaxias que giran tan deprisa que deberían deshacerse. Algo que no se ve las sujeta: la materia oscura.',
  rutherford: 'Disparó partículas a una lámina de oro y alguna rebotó. «Como si un obús rebotara en un papel de seda».',
  planck: 'De joven le aconsejaron no estudiar Física, porque ya estaba casi todo descubierto. Luego repartió la energía en paquetes.',
  arquimedes: '«Dadme un punto de apoyo y moveré el mundo». Lo de salir de la bañera gritando «¡eureka!» también se cuenta de él.',
  born: 'La regla que le dio el Nobel está en una nota a pie de página. Su nieta era la Sandy de «Grease».',
  bohr: 'Los electrones suben y bajan por peldaños, sin pasar por en medio. De joven jugaba al fútbol de portero.',
  higgs: 'Esperó 48 años a que encontraran su partícula. De que le habían dado el Nobel se enteró por una antigua vecina.',
  copernico: 'Puso el Sol en el centro y a la Tierra a dar vueltas. Su libro salió el mismo año en que murió.',
  hawking: 'Dio una fiesta para viajeros del tiempo y mandó las invitaciones cuando ya había terminado. No fue nadie.',
  clausius: 'Se inventó la palabra «entropía», y la buscó parecida a «energía» a propósito.',
  kelvin: 'Catedrático a los veintidós años. Su escala empieza donde ya no se puede enfriar más.',
  gibbs: 'Trabajó nueve años en Yale sin cobrar. Maxwell le hizo en escayola una de sus superficies y se la mandó de regalo.',
  coulomb: 'Ingeniero militar. Midió la fuerza entre dos cargas con un hilo que se retuerce.',
  poincare: 'Ganó un premio con un trabajo que tenía un error. Al arreglarlo encontró el caos, y reimprimirlo le costó más que el premio.',
  wu: 'Demostró que la naturaleza distingue la izquierda de la derecha. El Nobel fue para los dos que lo habían propuesto.',
  payne: 'Descubrió de qué están hechas las estrellas: de hidrógeno, casi todo. Le hicieron escribir que seguramente no era verdad.',
  leibniz: 'Newton lo acusó de copiarle el cálculo. La ∫ que escribes tú es la suya: una S de «suma», estirada.',
  cauchy: 'Quiso que en matemáticas todo se demostrara, y lo hizo. Escribía tanto que la Academia de París acabó limitando las páginas.',
  riemann: 'De números primos publicó un solo artículo, de ocho páginas. Llevamos más de siglo y medio atascados en una frase.',
  cantor: 'Descubrió que en un segmento hay tantos puntos como en un cuadrado. Se lo escribió a un amigo: «Lo veo, pero no lo creo».',
  fourier: 'Volvió de Egipto convencido de que el calor curaba. Vivía abrigado hasta las cejas y con la casa como un horno.',
  taylor: 'Publicó su serie en 1715 y casi nadie se enteró. Medio siglo después, Lagrange explicó a los demás lo que tenían delante.',
  agnesi: 'A su curva la llaman «la bruja» por una mala traducción del italiano. Dejó las matemáticas para cuidar a los pobres de Milán.',
  green: 'Era molinero y solo fue a la escuela poco más de un año. Su gran trabajo lo compraron cincuenta y una personas.',
  stokes: 'El teorema que lleva su nombre se lo contó Kelvin en una carta. Él lo puso de pregunta en un examen.',
  euclides: 'Cuentan que un rey le pidió un atajo para aprender geometría. Le contestó que no había camino real.',
  hipatia: 'Enseñó matemáticas y astronomía en Alejandría y comentó las cónicas de Apolonio. Venían de lejos a escucharla.',
  grassmann: 'Profesor de instituto. Casi nadie leyó su libro de álgebra lineal, así que se pasó al sánscrito, y ahí sí triunfó.',
  galois: 'Suspendió dos veces el examen de ingreso a la Politécnica. A los veinte años dejó sus ideas en una carta y se fue a un duelo.',
  hooke: 'Publicó la ley del muelle en un anagrama, «ceiiinosssttuv», para que nadie se la pisara. De él no queda ni un retrato.',
  germain: 'Firmaba sus cartas como «señor Le Blanc» para que la tomaran en serio. Gauss tardó años en enterarse.',
  avogadro: 'Dijo que volúmenes iguales de gas tienen las mismas moléculas. Cuántas son no lo supo nunca, y el número lleva su nombre.',
};
const GREMIOS = [
  ['Mecánica', 'arquimedes galileo hooke newton chatelet bernoulli lagrange hamilton kovalevskaya'],
  ['Cielo y relatividad', 'copernico kepler poincare lorentz einstein payne rubin hawking'],
  ['Calor, gases y líquidos', 'pascal avogadro carnot joule stokes clausius kelvin boltzmann gibbs planck'],
  ['Electricidad y magnetismo', 'coulomb faraday maxwell tesla'],
  ['Análisis', 'leibniz taylor clairaut agnesi euler laplace fourier cauchy green riemann'],
  ['Números, álgebra y geometría', 'euclides hipatia gauss germain galois grassmann cantor hilbert noether'],
  ['Cuántica', 'bohr born schrodinger heisenberg dirac pauli feynman higgs'],
  ['Núcleo y partículas', 'curie rutherford meitner fermi oppenheimer wu'],
].map(([n, l]) => [n, l.split(' ')]);
const Elenco = (() => {
  const paso = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--px')) || 2, claro = c => { let b = rgb(c); while ((.2126 * b[0] + .7152 * b[1] + .0722 * b[2]) / 255 < .58) b = mixc(b, [255, 255, 255], .06); return css(b); };
  // medallón de la Plaza Mayor, con el cielo dentro. El aro es de piedra para los de radio y del color de su banda para los demás
  const aro = (b, u) => { if (!b) return ['#ffe3a8', '#5a2a3c', '#ffc98a', '#f0b070', '#d98f4f', '#c87a48', '#8f4a42', '#7a3b40']; const c = b === 2 ? ARCOIRIS[floor(u * 7) % 7] : banda(b).c, m = (x, k) => css(mixc(c, x, k)); return [m('#ffffff', .6), m('#1c1038', .82), m('#ffffff', .15), m('#1c1038', .06), m('#1c1038', .26), m('#1c1038', .36), m('#1c1038', .58), m('#1c1038', .66)]; };
  function medallon(cv, cual = 0, W = 60, H = 50) {
    if (cv._b === cual) return; cv._b = cual; const AROS = rango(7, i => aro(cual, i / 7)); cv.width = W; cv.height = H; const g = cv.getContext('2d'), r = dado(21), cx = W / 2, cy = H / 2 - .5, a = W / 2 - 1, b = H / 2 - 1; const F = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x + .5 - cx) / a, v = (y + .5 - cy) / b, d = sqrt(u * u + v * v) + (r() - .5) * .018, luz = (-u * .55 - v * .83) / max(d, .01); if (d > 1) continue; const A = AROS[floor((atan2(v, u) / TAU + 1.06) * 7) % 7];
      let c; if (d > .955) c = luz > .1 ? A[0] : A[1]; else if (d > .86) c = luz > .45 ? A[r() < .7 ? 2 : 3] : luz > -.1 ? A[r() < .7 ? 4 : 5] : A[r() < .7 ? 6 : 7]; else if (d > .82) c = luz > .1 ? A[1] : A[2]; else c = v > .55 ? '#2a2f7a' : v > .1 ? '#1c2463' : '#141a4c';
      F(c, x, y);
    }
    for (let i = 0; i < 60; i++) { const y = 6 + floor(r() * (H - 14)), l = 3 + floor(r() * 9), x = 10 + floor(r() * (W - 20 - l)); if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 < .58 && ((x + l - cx) / a) ** 2 + ((y - cy) / b) ** 2 < .58) F(['#1f2a70', '#18205a', '#26358a', '#1a2260'][floor(r() * 4)], x, y, l, 1); }
    for (const [x, y] of [[14, 14], [44, 11], [48, 20], [11, 25], [30, 7], [37, 9], [20, 9]]) { F('#ffffff', x, y); if (r() < .5) { F('#8fa8f0', x - 1, y); F('#8fa8f0', x + 1, y); F('#8fa8f0', x, y - 1); F('#8fa8f0', x, y + 1); } }
  }
  function grada(e) {                                                             // una grada de piedra: sombra, canto con luz y frente con los nombres
    const c = e.querySelector('.fondo'), z = paso(), w = ceil(e.offsetWidth / z), h = round(e.offsetHeight / z); if (!w || c._q === w + 'x' + h) return; c._q = w + 'x' + h; c.width = w; c.height = h; const g = c.getContext('2d'), r = dado(w + e.dataset.n * 7), y = 30;
    g.fillStyle = '#1a1038'; g.fillRect(0, 0, w, h); Pincel.vetas(g, r, 0, 0, w, y, ['#1e1340', '#241645', '#160d31', '#2a1a4a'], w * y / 22, 5, 34); g.fillStyle = 'rgba(8,5,28,.5)'; for (let x = 0; x < w; x += 1 + floor(r() * 4)) g.fillRect(x, 0, 3, 2 + floor(r() * 4));
    g.fillStyle = '#7a3f40'; g.fillRect(0, y - 3, w, h); Pincel.vetas(g, r, 0, y - 3, w, 4, ['#8f4f48', '#a35c4a', '#6e3740'], w / 5, 4, 20); Pincel.canto(g, r, 0, y - 3, w, false, '#c4735a', .7, 14);
    Pincel.canto(g, r, 0, y + 1, w, false, '#ffd9a0', .95, 16); Pincel.canto(g, r, 0, y + 2, w, false, '#f0b070', .8, 12); g.fillStyle = '#5b2f40'; g.fillRect(0, y + 3, w, h - y - 3); Pincel.vetas(g, r, 0, y + 3, w, h - y - 3, ['#653547', '#53293c', '#6e3b4a', '#4d2539'], w * (h - y) / 16, 5, 26); for (let x = floor(r() * 30); x < w; x += 26 + floor(r() * 30)) { g.fillStyle = '#3f1e34'; g.fillRect(x, y + 3, 1, h - y - 4); } g.fillStyle = '#2a1230'; g.fillRect(0, h - 1, w, 1);
  }
  // las gradas: cada disciplina o cada banda en su tramo, con las filas repartidas por igual. Se vuelven a montar si cambia lo que cabe en una
  let todas_ = null; const todas = () => todas_ ??= [...GREMIOS, ...Eventos.tramos()], tapa = (e, id, no) => { e.toggleAttribute('data-oculto', no && !SABIOS[id].ev); e.toggleAttribute('data-apagado', no && !!SABIOS[id].ev); };
  function gradas(C, toca, R = todas()) {
    const q = crea('i', 'sonda'); C.append(q); const n = lim(floor(q.offsetWidth / (paso() === 2 ? 80 : 110)), 4, 8); q.remove();
    if (C._n !== n || C._R !== R) {
      C._n = n; C._R = R; C.textContent = ''; let k = 0; for (const [t, L] of R) {
        const z = crea('section', 'gremio', `<h2>${t}</h2>`), m = ceil(L.length / ceil(L.length / n)); z.style.setProperty('--n', min(n, max(m, 4)));
        for (let i = 0; i < L.length; i += m) { const f = crea('div', 'grada', '<canvas class="fondo" aria-hidden="true"></canvas>'); f.dataset.n = ++k; for (const id of L.slice(i, i + m)) { const b = crea('button', 'pose', `${Arte.ficha(id)}<span>${SABIOS[id].corto}</span>${Onda(BANDA[id])}`); b.dataset.id = id; b.onclick = () => toca(id); f.append(b); } z.append(f); } C.append(z);
      }
    }
    C.querySelectorAll('.grada').forEach(grada); C.querySelectorAll('.pose').forEach(b => { const id = b.dataset.id, no = !Cielo.tiene(id); tapa(b.firstElementChild, id, no); b.querySelector('span').textContent = no && !SABIOS[id].ev ? '¿?' : SABIOS[id].corto; b.setAttribute('aria-label', `${no ? `${SABIOS[id].ev ? `${SABIOS[id].n}, a oscuras.` : 'Personaje por descubrir.'} ${Cielo.pista(id)}` : `${SABIOS[id].n}. ${PODERES[id].n}.`} ${banda(BANDA[id]).n}`); });      // los que aún no se tienen, en sombra; los de las colaboraciones, de piedra
  }
  // el carnet: quién es, cómo se llama su poder y qué hace. pie: los botones que lleva debajo
  function carnet(F, id, { anima, botones = [] } = {}) {
    const s = SABIOS[id], q = PODERES[id]; if (!F.firstElementChild?.nextElementSibling) { F.insertAdjacentHTML('beforeend', '<div class="retrato"><canvas class="med" aria-hidden="true"></canvas><canvas class="sab" width="41" height="32" data-modo="numero" aria-hidden="true"></canvas></div><div class="quienEs" aria-live="polite"><h2></h2><p class="fechas"></p><p class="rareza"></p><p class="don"></p></div><p class="frase"></p><div class="formu" aria-hidden="true"></div><p class="hace"></p><p class="hace salto"></p><div class="botones"></div>'); const B = F.querySelector('.botones'); botones.forEach(([t, k, f]) => { const b = crea('button', 'losa', t); b.dataset.p = k; b.onclick = f; B.append(b); }); B.append(crea('a', 'losa')); B.lastElementChild.dataset.p = 'losa:elegida'; }
    const e = c => F.querySelector(c), no = !Cielo.tiene(id), R = e('.retrato .sab'); R.dataset.sab = id; tapa(R, id, no); F.classList.toggle('velado', no); F.style.setProperty('--c', claro(q.c)); e('h2').textContent = s.n.replace('-', '-\u2060'); medallon(e('.med'), BANDA[id]); e('.rareza').innerHTML = rotuloBanda(BANDA[id]); e('.fechas').textContent = s.f; e('.don').textContent = q.n; e('.frase').textContent = DICEN[id]; e('.formu').innerHTML = tex(q.f, true); e('.hace').textContent = q.p; e('.salto').innerHTML = `<b>En El gran salto</b> ${esc(q.s)}`; if (no) { const ev = s.ev; e('h2').textContent = ev ? s.n : '¿?'; e('.don').textContent = ''; e('.frase').textContent = ''; e('.formu').textContent = ''; e('.hace').textContent = ev ? `${Cielo.pista(id)} ${Cielo.via(id)}` : `«${PISTAS[id].replace(/\.$/, '')}». ${Cielo.via(id)}`; const A = e('.botones a'), l = Cielo._.TRAE[id] && !Cielo.cerrada(id); A.textContent = ev ? 'Ir a la colaboración' : l ? 'Ver los logros' : Cielo.cerrada(id) ? 'Abrir su cápsula' : 'Ir a la máquina'; A.href = ev ? '#evento' : l ? '#perfil' : '#cielo'; A._q = ''; } Pincel.todo(F); Pincel.pinta(F); cabe(e('.formu'));
    if (anima && !calma.matches) for (const x of F.children) if (!x.matches('.fp, .retrato, .botones')) x.animate([{ opacity: 0, transform: 'translateX(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
  }
  const cabe = e => { e.style.fontSize = ''; if (!e.offsetWidth) return; let k = parseFloat(getComputedStyle(e).fontSize); while (k > 11 && e.scrollWidth > e.clientWidth + 1) e.style.fontSize = --k + 'px'; };
  const marca = (C, id) => C.querySelectorAll('.pose').forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-pressed', on); b.firstElementChild.dataset.modo = on ? 'celebra' : ''; });
  // ---- la página
  const pinta = anima => { marca($('gradas'), G.sab); carnet($('carnet'), G.sab, { anima, botones: [['Ver su poder', 'losa:elegida', () => Ensayo.abre(G.sab)]] }); };
  const elige = id => { if (!Cielo.tiene(id)) { Sonido.toca('madera', { vol: .6 }); marca($('gradas'), id); return carnet($('carnet'), id, { anima: true }); } Sonido.toca(id, { espera: 900 }); if (id === G.sab) return pinta(); G.sab = id; graba(); miSabio(); pinta(true); };
  // por disciplina o por rareza
  let orden = 'gremio'; let porBanda = null; const de_banda = () => porBanda ??= [...BANDAS, ...GRAVI.q.length ? [GRAVI] : []].map(b => [`<span class="banda" style="--b:${b.c}">${Onda(b.i, 1.5)}${b.n}</span><small>${b.d}</small>`, b.q]), monta = () => gradas($('gradas'), elige, orden === 'banda' ? de_banda() : todas());
  const ordena = () => { for (const b of $('elOrden').children) { const on = b.dataset.v === orden; b.setAttribute('aria-pressed', on); Pincel.pinta(b, on ? 'losa:elegida' : 'losa:noche'); } }; for (const b of $('elOrden').children) b.onclick = () => { orden = b.dataset.v; Sonido.toca('tecla'); ordena(); monta(); pinta(); };
  addEventListener('resize', () => { if (!$('elenco').hidden) { monta(); pinta(); } });
  return { entra() { ordena(); monta(); pinta(); $('elVan').textContent = Cielo.cuantos() === ELENCO.length ? 'Los tienes a todos.' : `Tienes ${Cielo.cuantos()} de ${ELENCO.length}. Los que están en sombra salen de la máquina o vienen con un logro.`; }, sale() { Ensayo.cierra(); }, medallon, gradas, carnet, marca, claro, cabe, tapa };
})();
