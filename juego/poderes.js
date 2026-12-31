// Los poderes. Cada personaje tiene uno, sacado de lo que hizo de verdad, y con un efecto distinto en las preguntas y en El gran salto.
// = personaje | nombre | color | fórmula
// p: qué hace en una pregunta (examen y ruleta)   r: en la ruleta, si cambia   s: en El gran salto
const PODERES = Object.fromEntries(String.raw`
= einstein | Dilatación del tiempo | #5b7bff | \Delta\tau=\Delta t\,\sqrt{1-\tfrac{2GM}{rc^2}}
p El tiempo va tan despacio que, si fallas, aún puedes cambiar de respuesta.
r Igual que en el examen. O gástalo antes de girar: la rueda va a cámara lenta y la paras tú.
s El reloj va tres veces más despacio.
= newton | Gravitación universal | #d8483f | F=G\,\dfrac{m_1m_2}{r^2}
p Una manzana quita una falsa. Y te quedan otras dos, para las dos preguntas siguientes.
s Caen tres manzanas con una respuesta cada una. Ojo, que una está podrida.
= curie | Radiactividad | #4fe0b0 | N(t)=N_0\,e^{-\lambda t}
p Quita dos falsas aquí y una en la siguiente. En la de después, a cara o cruz.
s Las letras de una respuesta rara se van encendiendo una a una.
= galileo | Eppur si muove | #f2b04a | s=\tfrac12\,g\,t^2
p Si fallas, te retractas: no cuenta y sale otra pregunta.
s Con el anteojo ves cuánto vale tu respuesta antes de saltar, y puedes cambiarla.
= noether | Simetría | #ff7fb0 | \partial_\mu\,j^{\mu}=0
p Quita una falsa. Si aciertas, la energía se conserva y puedes volver a usarlo.
s Este salto y el siguiente valdrán lo mismo: lo que el mejor de los dos.
= tesla | Corriente alterna | #9b7bff | V(t)=V_0\,\sin(\omega t)
p Un rayo quema dos falsas. En la siguiente pregunta descansa y en la otra quema dos más.
s Un relámpago te deja ver seis respuestas durante dos segundos.
= maxwell | El demonio de Maxwell | #ff8a4a | f(v)\propto v^2\,e^{-mv^2/2kT}
p Señala una opción. Si es la buena, el demonio la deja pasar. Si no, la echa junto a otra falsa.
s El demonio te da las letras de una respuesta rara en orden alfabético.
= faraday | Inducción | #ffc83d | \mathcal E=-\dfrac{d\Phi_B}{dt}
p Se mueve el imán y se encienden dos opciones: una es la buena. La corriente que sobra recarga un poco.
s Cada letra que escribes le da al reloj un segundo más.
= schrodinger | Superposición | #46c8ff | i\hbar\,\dfrac{\partial\psi}{\partial t}=\hat H\psi
p Marca dos respuestas a la vez. Con que una sea la buena, vale.
s Da dos respuestas. Al abrir la caja, se queda la que más vale.
= dirac | Delta de Dirac | #ffe27a | \int f(x)\,\delta(x-a)\,dx=f(a)
p Te señala la buena, seguro. Pero el acierto cuenta la mitad.
r Te señala la buena, seguro. Pero después pasa el turno.
s Sesenta puntos seguros, sin escribir nada.
= heisenberg | Incertidumbre | #58d8d0 | \Delta x\,\Delta p\ge\dfrac{\hbar}{2}
p Mides una sola cosa de la buena: si está arriba o abajo, o si es larga o corta.
s Ves medio nombre de una respuesta rara: el principio o el final. Los dos, imposible.
= pauli | Efecto Pauli | #a86bff | \psi(1,2)=-\,\psi(2,1)
p La pregunta se rompe sola y sale otra de la misma asignatura.
s Se rompe el reloj. Tienes todo el tiempo que quieras.
= euler | Identidad de Euler | #ff6fd0 | e^{i\pi}+1=0
p Todo cambia de signo: esta vez aciertas si señalas una falsa.
s La escala se da la vuelta: lo que dice todo el mundo vale 100, y lo más raro, 10.
= gauss | Teorema de Gauss | #6fb7ff | \oint_S\mathbf E\cdot d\mathbf S=\dfrac{Q}{\varepsilon_0}
p Rodea dos opciones con una superficie. El flujo te dice si la buena está dentro.
s Da dos respuestas y se suman las dos.
= lagrange | Multiplicador de Lagrange | #5fd08a | \nabla f=\lambda\,\nabla g
p Elige cuánto vale: el doble o el triple. Si fallas, pierdes lo que hayas puesto de más.
r Elige cuántos medallones te juegas: ganas dos o tres, o pierdes los que hayas puesto de más.
s Tu salto vale el doble si la respuesta empieza por la letra que te toque.
= laplace | Transformada de Laplace | #ff9d5c | F(s)=\int_0^{\infty}f(t)\,e^{-st}\,dt
p Transforma la pregunta en otra más fácil.
s Transforma la categoría en otra más fácil.
= bernoulli | Principio de Bernoulli | #8fe0ff | p+\tfrac12\rho v^2+\rho gh=\text{cte}
p El viento se la lleva al final del examen, y vuelve con una falsa menos.
r El viento le lleva la pregunta a otro jugador. Si la falla, el medallón es para ti. En equipo, ese fallo no cuenta.
s Una corriente de aire sube tu salto 40 puntos más.
= hamilton | Espacio de fases | #7d8cff | \dot q=\dfrac{\partial H}{\partial p},\quad\dot p=-\dfrac{\partial H}{\partial q}
p Salen dos preguntas y eliges cuál contestas.
s Salen dos categorías a la vez y valen las respuestas de las dos.
= hilbert | Espacio de Hilbert | #59e08f | |\psi\rangle=\sum_{n=1}^{\infty}c_n\,|e_n\rangle
p Con infinitas dimensiones siempre cabe una más: después sale una pregunta extra, que solo cuenta si la aciertas.
r Con infinitas dimensiones siempre cabe una más: después sale otra pregunta, por otro medallón y sin riesgo.
s Da todas las respuestas que quieras hasta que acabe el tiempo. Cuenta la mejor.
= lorentz | Transformación de Lorentz | #ff5f7a | x'=\gamma\,(x-vt)
p Dos falsas van casi a la velocidad de la luz y se contraen hasta desaparecer.
s Cuanto más deprisa escribes, más despacio corre tu reloj.
= kepler | Leyes de Kepler | #ffb84a | T^2=\dfrac{4\pi^2}{GM}\,a^3
p Quita una falsa ahora, y vuelve a pasar cada tres preguntas.
s Áreas iguales: quince puntos más en este salto y en los tres siguientes.
= boltzmann | Distribución de Boltzmann | #ff7a4f | p_i=\dfrac{e^{-E_i/kT}}{Z}
p Cien partículas se reparten entre las opciones. Lo normal es que la más llena sea la buena.
s Te enseña lo que contesta todo el mundo. Si dices otra cosa, veinte puntos más.
= kovalevskaya | El trompo de Kovalévskaya | #ff9ecb | I_1=I_2=2I_3
p El trompo se para sobre una opción. Tres de cada cuatro veces es la buena.
s El trompo saca una respuesta al azar. Puedes tirar hasta tres veces.
= chatelet | Fuerza viva | #e58cff | E=\tfrac12\,mv^2
p Coge velocidad: si aciertas, la siguiente cuenta doble, y si también la aciertas, la otra triple.
r Coge velocidad: si aciertas, en tu siguiente pregunta hay dos medallones, y en la otra, tres.
s Crece con el cuadrado: 5 puntos más en este salto, 20 en el siguiente y 45 en el otro.
= carnot | Ciclo de Carnot | #ff6a3c | \eta=1-\dfrac{T_2}{T_1}
p Puedes contestar hasta acertar, pero cada intento rinde un tercio menos.
r Puedes contestar hasta acertar. Si no es a la primera, te llevas el medallón y pasa el turno.
s Salto reversible: si no te convence, lo deshaces y contestas otra vez.
= joule | Efecto Joule | #ff9440 | Q=I^2R\,t
p Quita una falsa y se recarga el doble de rápido.
s Cada segundo que te sobre son dos puntos más.
= clairaut | El regreso del cometa | #9fe8ff | r=\dfrac{p}{1+e\cos\theta}
p Si la fallas, vuelve al final del examen y puedes repetirla.
r Si la fallas, vuelve en tu próximo turno, antes de girar.
s Si fallas o pasas, la categoría vuelve al final.
= pascal | La apuesta de Pascal | #67d6a0 | \dbinom nk=\dbinom{n-1}{k-1}+\dbinom{n-1}{k}
p Si aciertas, cuenta doble. Si fallas, como si no hubiera pasado nada.
r Si aciertas, dos medallones. Si fallas, no pierdes el turno.
s Si tu respuesta vale 60 o más, cuenta doble. Si vale menos, se queda como está.
= meitner | Fisión nuclear | #8fd0ff | {}^{235}\mathrm U+n\to{}^{141}\mathrm{Ba}+{}^{92}\mathrm{Kr}+3n
p El acierto se parte en dos: cuenta doble, y la energía que sobra recarga medio poder.
r El acierto se parte en dos: dos medallones, y la energía que sobra recarga medio poder.
s El salto se parte en dos y sube la mitad más.
= fermi | Reacción en cadena | #ffa63d | k=\dfrac{N_{i+1}}{N_i}>1
p Quita una falsa. Si aciertas, dos en la siguiente. Y si vuelves a acertar, tres.
s Escribe todas las que puedas: cada respuesta de más, hasta cinco, suma 15 puntos.
= oppenheimer | Colapso gravitatorio | #ff7a5c | r_s=\dfrac{2GM}{c^2}
p Un agujero negro se traga la pregunta: ni suma ni resta.
r Un agujero negro se traga la pregunta y vuelves a girar.
s Se traga la categoría, y te llevas la media de tus saltos anteriores. Si es el primero, 50.
= feynman | Suma de caminos | #ffd24a | K=\int\mathcal D x\;e^{iS[x]/\hbar}
p Te lo explica antes de que contestes.
s Te describe una respuesta rara sin decirte cuál es.
= rubin | Materia oscura | #8a6bff | v(r)=\sqrt{\dfrac{GM(r)}{r}}
p Hay algo que no se ve y te sujeta: si fallas, cuenta medio acierto.
r Hay algo que no se ve y te sujeta: si fallas, no pierdes el turno.
s Pase lo que pase, este salto vale al menos 50 puntos.
= rutherford | La lámina de oro | #ffc24a | \dfrac{d\sigma}{d\Omega}=\dfrac{k^2}{16E^2}\,\dfrac{1}{\sin^4(\theta/2)}
p Dispara a dos opciones. Las falsas se atraviesan. En la buena, la partícula rebota.
s Tres rebotes te enseñan tres letras de una respuesta rara, cada una en su sitio.
= planck | Cuantos de energía | #ff6f5a | E=h\nu
p Tienes tres cuantos. Cada uno quita una falsa y le resta un cuarto a lo que vale la pregunta.
r Tienes tres cuantos, y cada uno quita una falsa. Si gastas más de uno, después pasa el turno.
s Cuando se acabe el tiempo llegan ocho segundos más. Y así hasta tres veces.
= arquimedes | Punto de apoyo | #4fc3e8 | F_1\,d_1=F_2\,d_2
p Cuelga dos opciones de la palanca. Se inclina hacia la buena, y si ninguna lo es, se queda en equilibrio.
r Igual que en el examen. O gástalo antes de girar: podrás mover la rueda un sector.
s Cualquier respuesta que valga sube al menos hasta 60.
= born | Regla de Born | #5fd8ff | P=|\psi|^2
p Ves la probabilidad de cada opción, y es de fiar: donde pone 60 %, está la buena seis de cada diez veces.
s Con dos letras ya te propone respuestas, y ves lo que vale cada una.
= bohr | Salto cuántico | #6fa8ff | E_n=-\dfrac{13{,}6\ \text{eV}}{n^2}
p Elige: bajas a una pregunta más fácil, o subes a una más difícil que cuenta doble.
r Elige: bajas a una pregunta más fácil, o subes a una más difícil, con dos medallones.
s Tu respuesta sube un nivel: si es una enana roja, cuenta como gigante roja.
= higgs | El campo de Higgs | #ffcf5a | V(\phi)=-\mu^2|\phi|^2+\lambda|\phi|^4
p Cada opción va juntando datos. La buena es la que acaba con un pico en 125.
s Tu respuesta tiene masa: cada letra pesa dos puntos, hasta 60.
= copernico | Giro copernicano | #ffd35a | \dfrac1S=\dfrac1{T_\oplus}-\dfrac1T
p Cambia el centro: la pregunta pasa a ser de la asignatura que elijas.
r Cambia el centro: eliges la asignatura tú, incluso antes de girar.
s Cambia el centro: eliges categoría entre tres nuevas.
= hawking | Radiación de Hawking | #ffb35c | T_H=\dfrac{\hbar c^3}{8\pi GMk}
p Las falsas se van evaporando, cada vez más deprisa. Si esperas demasiado, se evapora todo.
s Viaje al pasado: después de este salto repites el peor que lleves.
= clausius | Segunda ley | #ff7466 | dS\ge\dfrac{\delta Q}{T}
p El calor pasa de donde hay más a donde hay menos: si aciertas, tu último fallo cuenta medio acierto.
r El calor pasa de donde hay más a donde hay menos: si aciertas, le quitas otro medallón a quien vaya ganando, o le apagas una estrella a la calavera.
s El desorden crece: cada segundo que tardes en contestar suma dos puntos.
= kelvin | Cero absoluto | #a8ecff | 0\ \mathrm K=-273{,}15\ {}^{\circ}\mathrm C
p Congela el marcador: en esta pregunta y en la siguiente, los fallos no cuentan.
r Congela el marcador: en esta pregunta y en la siguiente, si fallas no pierdes el turno.
s El reloj se queda helado veinte segundos.
= gibbs | Energía libre | #63dba8 | \Delta G=\Delta H-T\,\Delta S
p Te la gastas en lo que quieras: quitar dos falsas o que la pregunta cuente doble.
r Te la gastas en lo que quieras: quitar dos falsas o jugar por dos medallones.
s Te la gastas en lo que quieras: quince segundos más o 25 puntos más.
= coulomb | Balanza de torsión | #7fb0ff | F=\dfrac{1}{4\pi\varepsilon_0}\,\dfrac{q_1q_2}{r^2}
p Señala una opción y te dice a cuántos puestos está la buena.
s Dos respuestas que valen, pero una mucho más que la otra. Tú eliges.
= poincare | Efecto mariposa | #c59bff | |\delta(t)|\approx|\delta_0|\,e^{\lambda t}
p Una diferencia minúscula al principio y sale el poder de otro cualquiera.
s Una diferencia minúscula al principio y sale el poder de otro cualquiera.
= wu | Violación de la paridad | #7ff0d8 | P\,\psi(\mathbf r)=\psi(-\mathbf r)
p Te dice si la buena está en un puesto par o impar.
s Te enseña una respuesta rara en un espejo, durante tres segundos.
= payne | Espectro estelar | #ff9f6a | \dfrac1\lambda=R\left(\dfrac1{2^2}-\dfrac1{n^2}\right)
p Cada opción tiene un espectro. La buena tiene las mismas líneas que la estrella.
s Una respuesta rara a la que le han absorbido las vocales.
= leibniz | Suma de infinitésimos | #ffb06a | \int u\,dv=uv-\int v\,du
p Suma lo que llevas: la pregunta cuenta una quinta parte más por cada acierto, hasta el doble.
r Suma lo que llevas: si ya tienes dos medallones o más, se juegan otros dos.
s Diez puntos más por cada salto que lleves, contando este.
= cauchy | Épsilon y delta | #8f9bff | |x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon
p Contestas y él te mira: si está mal, levanta la ceja y puedes cambiarla. Si está bien, a veces también la levanta.
s Una sucesión creciente: da una respuesta y luego otra que valga más, y otra. Cada subida suma 20.
= riemann | Suma de Riemann | #5fc8a8 | \int_a^b f=\lim_{n\to\infty}\sum_{i=1}^n f(x_i)\,\Delta x
p Parte la pregunta en dos más fáciles. Cada una cuenta medio acierto.
r Parte la pregunta en dos más fáciles: si fallas la primera, te queda la segunda.
s Da tres respuestas y se suma la mitad de cada una.
= cantor | Argumento diagonal | #c78bff | |\mathbb N|<|\mathbb R|
p Borra dos opciones al azar. Si la buena ya no está en la lista, la has encontrado tú: acierto.
s Cinco o seis respuestas, una debajo de otra. En la diagonal pone otra más rara.
= fourier | Serie de Fourier | #ff8f5a | f(x)=\sum_{n=0}^{\infty}a_n\cos nx+b_n\operatorname{sen}nx
p Cada opción es una onda. Las falsas van por parejas y se anulan entre sí. La buena no tiene pareja.
s Descompone una respuesta rara en trozos. Tú los vuelves a sumar.
= taylor | Polinomio de Taylor | #6fd0ff | f(x)=\sum_{n=0}^{\infty}\dfrac{f^{(n)}(a)}{n!}(x-a)^n
p Vale con aproximarse: si te quedas a un puesto de la buena, cuenta tres cuartos.
r Vale con aproximarse: si te quedas a un puesto de la buena, te llevas el medallón y pasa el turno.
s Redondea hacia arriba: tu salto sube hasta 50 o hasta 100.
= agnesi | La bruja de Agnesi | #b98cff | y=\dfrac{8a^3}{x^2+4a^2}
p Tres frascos tapados: uno deja solo una falsa, otro hace que cuente doble y otro croa.
r Tres frascos tapados: uno deja solo una falsa, otro pone dos medallones en juego y otro croa.
s Tres frascos tapados: suman 10, 40 o 70 puntos. Elige uno.
= green | El molino de Green | #7fd06a | \oint_{\partial D}\!P\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA
p Quita una falsa. Y el molino sigue girando: hasta que se llene otra vez, también se recarga con los fallos.
s Lo que valga este salto se propaga: la mitad se suma también al siguiente.
= stokes | Ley de Stokes | #63c6d8 | F=6\pi\,\eta\,r\,v
p Cada opción suelta una bola en glicerina. La de la buena llega la primera, por poco. No parpadees.
s El reloj cae en glicerina: cada segundo tarda más que el anterior.
= euclides | Reducción al absurdo | #f0c86a | p_1p_2\cdots p_n+1
p Ve descartando las que veas falsas. Cada una suma un cuarto de acierto. Pero si descartas la buena, se acabó.
r Ve descartando las que veas falsas. Si las quitas todas, dos medallones. Pero si descartas la buena, se acabó.
s Di un disparate que hayamos previsto y vale 85. Y si dices una que sí vale, suma 15.
= hipatia | Secciones cónicas | #ff9fb0 | r=\dfrac{p}{1+e\cos\theta}
p Corta el cono, cada vez más inclinado: la primera vez quita una falsa; la segunda, dos; la tercera, tres.
s Corta el cono, cada vez más inclinado: la primera vez suma 15 puntos; la segunda, 35; la tercera, 60.
= grassmann | Cambio de base | #7fa8ff | \dim(U+V)=\dim U+\dim V-\dim(U\cap V)
p Cambia dos falsas por respuestas de otra asignatura. Se tiene que notar.
s Cada palabra es una dimensión: quince puntos por cada una que tenga tu respuesta, hasta 60.
= galois | Permutaciones | #ff6f7f | |S_n|=n!
p Te señala la buena, tapa las opciones y las cambia de sitio. No la pierdas de vista.
s Tres respuestas y lo que valen. Las tapa, las cambia de sitio y eliges una.
= hooke | Ut tensio, sic vis | #d8b05a | F=-k\,x
p El muelle guarda la energía: si fallas, la siguiente que aciertes cuenta doble.
r El muelle guarda la energía: si fallas, en la siguiente que aciertes hay dos medallones.
s Cuanto más corto fue el salto anterior, más se estira: suma la mitad de lo que le faltó para llegar a 100.
= germain | Primos y vibraciones | #e8a0ff | p\ \text{y}\ 2p+1
p Echa arena y hace vibrar las opciones. La figura de la buena es la única simétrica.
s Si tu respuesta tiene un número primo de letras, vale el doble.
= avogadro | Un mol | #6fe0d0 | N_A=6{,}022\cdot10^{23}\ \text{mol}^{-1}
p Quita una falsa. Y si aciertas esta y las dos siguientes, se junta un mol: un acierto de regalo.
r Quita una falsa. Y si aciertas esta y las dos siguientes, se junta un mol: un medallón de regalo.
s Si este salto y el siguiente llegan a 60 puntos, se junta un mol: 60 más.`.trim().split(/\n(?== )/).map(b => { const [a, ...L] = b.split('\n'), [k, n, c, f] = a.slice(2).split(' | '), d = Object.fromEntries(L.map(l => [l[0], l.slice(2)])); return [k, { n, c, f, ...d, r: d.r || d.p }]; }));

// La energía: se empieza con el poder cargado y cada acierto llena una celda. Vive en la partida como { c: celdas llenas, … }.
const Poder = (() => {
  const LLENO = { examen: 4, ruleta: 3, salto: 3, prueba: 4 }, P = {}, S = {};                          // P y S: qué hace cada uno (poderes-pregunta.js y poderes-salto.js)
  const tope = (sab, modo) => sab === 'joule' ? 2 : LLENO[modo], nuevo = (sab, modo) => ({ c: tope(sab, modo) }), listo = (sab, modo, d) => d.c >= tope(sab, modo);
  const carga = (sab, modo, d, n = 1) => { const a = listo(sab, modo, d); d.c = min(tope(sab, modo), d.c + n); return !a && listo(sab, modo, d); };
  const DE_RELOJ = ['einstein', 'lorentz', 'faraday', 'pauli', 'planck', 'kelvin', 'joule', 'clausius', 'stokes'];                                    // los que no tienen sentido sin reloj
  const otro = modo => { const L = ELENCO.filter(k => k !== 'poincare'); return L[floor(Math.random() * L.length)]; };
  // la cara asomada, el nombre y la batería. Se vuelve a llamar cada vez que cambia algo
  function boton(b, sab, modo, d, o = {}) {
    const ok = listo(sab, modo, d), n = tope(sab, modo), q = PODERES[sab]; if (b.dataset.sab !== sab) { b.dataset.sab = sab; b.innerHTML = `<i class="asoma">${Arte.ficha(sab, 'quieto')}</i><span class="tx"><b>${q.n}</b><i class="pila" aria-hidden="true"></i></span>`; }
    b.classList.toggle('lista', ok && !o.no); b.querySelector('.pila').innerHTML = rango(n, i => `<i class="${i < d.c ? 'si' : ''}"></i>`).join(''); b.style.setProperty('--c', q.c); b.querySelector('.sab').dataset.modo = ok && !o.no ? 'numero' : 'quieto';
    b.setAttribute('aria-label', `${q.n}, el poder ${deQuien(sab)}. ${ok ? 'Está listo.' : `Le faltan ${num_(n - d.c, 'acierto', 'aciertos')}.`}`); Pincel.pinta(b, 'losa:' + (ok && !o.no ? q.c : 'noche')); return ok;
  }
  const falta = (sab, modo, d) => { const n = tope(sab, modo) - d.c; return `Se recarga con los aciertos. ${n === 1 ? 'Te falta uno.' : `Te faltan ${n}.`}`; };
  // los trileros: cambia de sitio las piezas de L, de dos en dos y cada vez más deprisa. Devuelve los cambios, para poder contarlos cuando no hay animación
  async function trile(L, n) {
    const C = []; for (let k = 0, u; k < n; k++) {
      let i, j; do { i = floor(Math.random() * L.length); j = floor(Math.random() * L.length); } while (i === j || L.length > 2 && [i, j].sort().join() === u); u = [i, j].sort().join(); const a = L[i], b = L[j], A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), m = document.createTextNode(''); a.before(m); b.before(a); m.replaceWith(b); L[i] = b; L[j] = a; C.push([min(i, j), max(i, j)]);
      if (!calma.matches) { const ms = 620 - 70 * k, va = (e, R, s) => { const r = e.getBoundingClientRect(), x = R.left - r.left, y = R.top - r.top; e.style.zIndex = s > 0 ? 2 : 1; return e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x / 2 + (abs(y) > abs(x) ? s * 16 : 0)}px,${y / 2 + (abs(y) > abs(x) ? 0 : s * 16)}px) scale(${1 + s * .03})` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' }).finished.catch(() => {}); }; Sonido.toca('madera', { tono: .9 + k * .08, vol: .6 }); await Promise.all([va(a, A, 1), va(b, B, -1)]); a.style.zIndex = b.style.zIndex = ''; }
    } return C;
  }
  const ARRASTRA = [];                                                           // lo que un poder de una colaboración deja para la pregunta siguiente: (P, pod, F) => …
  return { P, S, ARRASTRA, trile, tope, nuevo, listo, carga, boton, falta, otro, DE_RELOJ };
})();
