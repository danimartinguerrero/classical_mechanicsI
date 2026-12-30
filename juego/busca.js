// El corrector de El gran salto y del duelo. Perdona erratas («shrodinger» → «Schrödinger») y nada más: no completa ni adivina.
// Compara palabra por palabra, y las del jugador tienen que ser las mismas que las de la respuesta, ni una menos. Si lo escrito existe («onda», «lineal»), no es una errata y no se cambia por otra cosa.
const Busca = (() => {
  const VACIAS = new Set('de del la el los las un una en al y'.split(' ')), BAILADAS = new Set('ed dle edl led le nu ne dela delos delas'.split(' ')), hechos = new Map();
  const GRIEGAS = { α: 'alfa', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ϵ: 'epsilon', ζ: 'dseta', η: 'eta', θ: 'theta', ϑ: 'theta', ι: 'iota', κ: 'kappa', λ: 'lambda', μ: 'mi', µ: 'mi', ν: 'ni', ξ: 'xi', ο: 'omicron', π: 'pi', ρ: 'rho', σ: 'sigma', ς: 'sigma', τ: 'tau', υ: 'ipsilon', φ: 'fi', ϕ: 'fi', χ: 'ji', ψ: 'psi', ω: 'omega' };
  const pule = s => s.toLowerCase().replace(/[α-ωϑϕϵµ]/g, x => ' ' + GRIEGAS[x] + ' ').replace(/[·ʻ]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ł/g, 'l').replace(/ß/g, 'ss');
  const llano = s => pule(s).replace(/[^a-z0-9]+/g, ' ').replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$1$2 ').trim() || s.trim().toLowerCase();
  const clave = (s, q) => { const w = llano(s).split(' '), k = w.filter(x => !VACIAS.has(x) && !q.includes(x)); return (k.length ? k : w).join(' '); };
  // cómo suena en español: b y v, c, z y s, la h muda, ch y sh, y e i, letras dobles
  const suena = s => s.replace(/t?s?ch|sh/g, 'X').replace(/ph/g, 'f').replace(/([tgkr])h/g, '$1').replace(/qu|q|ck/g, 'k').replace(/c(?=[ei])|z|x/g, 's').replace(/c/g, 'k').replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j').replace(/G/g, 'g').replace(/w/g, 'u').replace(/v/g, 'b').replace(/ou|oo/g, 'u').replace(/ei|ey|ay/g, 'ai').replace(/ee|y/g, 'i').replace(/h/g, '').replace(/(.)\1+/g, '$1');
  // las palabras que existen: todas las de las respuestas y, además, las corrientes que se parecen a alguna (PALABRAS, al final de datos/salto.js)
  let voc = null, com = null; const corrientes = () => com ??= new Set(typeof PALABRAS === 'undefined' ? [] : PALABRAS.split(' ')), existe = x => { voc ??= new Set([...pule((typeof SALTO === 'undefined' ? [] : Object.values(SALTO)).flatMap(c => [c.t, ...c.q, ...c.r.map(r => r.n)]).join(' ')).split(/[^a-z]+/).filter(x => x.length > 2), ...corrientes()]); return voc.has(x); };
  // singular y plural, y los adjetivos en masculino y en femenino, son la misma palabra
  const raiz = s => { const x = s.replace(/ces$/, 'z').replace(/([^aeiou])es$/, '$1').replace(/s$/, ''); return x.length > 6 ? x.replace(/(ic|iv|os|ari|ori|[a-z]{4}[ai]d)[oa]$/, '$1') : x; };
  let p2 = new Uint8Array(48), p1 = new Uint8Array(48), p0 = new Uint8Array(48);                // letras que hay que poner, quitar, cambiar o cruzar para ir de a hasta b
  function dista(a, b) {
    const n = a.length, m = b.length; if (max(n, m) > 46) return a === b ? 0 : 99; for (let j = 0; j <= m; j++) p1[j] = j;
    for (let i = 1; i <= n; i++) { p0[0] = i; for (let j = 1; j <= m; j++) { let v = min(p1[j] + 1, p0[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = min(v, p2[j - 2] + 1); p0[j] = v; } [p2, p1, p0] = [p1, p0, p2]; } return p1[m];
  }
  const NO = 99, tope = n => n < 4 ? 0 : n < 8 ? 1 : n < 12 ? 2 : 3;                            // cuántas erratas se perdonan según lo larga que sea la palabra
  const una_ = w => ({ w, f: suena(w), z: raiz(w), d: /\d/.test(w) }), ficha = (k, t) => { const W = k.split(' '); return { k, W: W.map(una_), j: W.join(''), T: t.split(' '), t: t.replace(/ /g, ''), n: t.replace(/\D/g, '') }; };
  // lo que cuesta pasar de una palabra escrita a una de la respuesta: 0 si es la misma, NO si no puede ser
  function pega(x, y) {
    if (x.w === y.w) return 0; if (x.d || y.d) return NO; if (x.z === y.z && x.w.length > 3) return .3; if (abs(x.w.length - y.w.length) > 4) return NO; const e = existe(x.w); if (x.f === y.f && y.w.length > (e ? 5 : 2)) return .4; if (e) return NO;
    const n = y.w.length, t = tope(n); if (!t || n === 4 && x.w[0] !== y.w[0]) return NO; if (x.w.length < 4 && x.w[0] !== y.w[0]) return NO; const d = min(dista(x.w, y.w), dista(x.f, y.f) + .2); return d <= t + .2 ? d : NO;
  }
  // las palabras de Q, cada una con la suya de A. Devuelve lo que cuestan, o NO si alguna se queda sola
  function casa(Q, A) {
    let c = 0; if (Q.W.length === A.W.length) { for (let i = 0; i < Q.W.length && c < NO; i++) c += pega(Q.W[i], A.W[i]); if (c < NO || Q.W.length === 1) return min(c, NO); }
    const L = A.W.slice(); c = .1; for (const x of Q.W) { let b = NO, k = -1; for (let i = 0; i < L.length; i++) { const v = pega(x, L[i]); if (v < b) { b = v; k = i; } } if (k < 0) return NO; c += b; L.splice(k, 1); } return c;
  }
  // con el espacio donde no toca, sin poner o con la errata en un «de»: «ley ed bragg», «agujeronegro», «cubod e newton»
  function pegado(Q, A) {
    if (Q.n !== A.n) return NO; if (Q.W.length !== A.W.length && Q.j.length > 4 && Q.j === A.j && (Q.W.length > 1 || !existe(Q.j))) return .3;
    const n = A.t.length; if (n < 7 || abs(Q.t.length - n) > 2 || !A.T.every(x => x.length > 1 || VACIAS.has(x) || Q.T.includes(x))) return NO; const d = dista(Q.t, A.t); return d <= (n < 16 ? 1 : 2) && Q.T.every(x => x.length < 4 || A.T.includes(x) || !existe(x)) ? .3 + d : NO;
  }
  const nota = (Q, A) => Q.k === A.k ? 0 : min(Q.W.length === A.W.length ? casa(Q, A) : NO, pegado(Q, A));
  // un apellido que solo sale en una respuesta ya dice cuál es: «rolle» es el teorema de Rolle. Donde las mayúsculas no son apellidos (lunas, películas, cultura general) no se aplica
  const TITULOS = new Set('lunas constelaciones misiones universo estrellas galaxias pelis solar vuelan rios islas montes mamiferos aves marinos frutas huerta arboles huesos astronomia lluvias observatorios conductores imanes luz transportes herramientas ficcion siglas inventos metales gases minerales dinosaurios colores laboratorio colegio cantidades tiempos redondas juegos cocina derriten arden calor suenan transparentes electricidad pilas ordenador resbalan feria programacion vientos'.split(' '));
  // y donde se piden personas, el nombre de pila se puede poner o no: «Albert Einstein» es Einstein. Pero «Pierre Curie» no es Marie Curie
  const PERSONAS = new Set('cientificos matematicos nobel nobelqm astronautas'.split(' ')), ids = c => (c.id + '').split('+'); let pila = null; const depila = x => (pila ??= new Set(typeof NOMBRES === 'undefined' ? [] : NOMBRES.split(' '))).has(x) || x.length > 4 && !existe(x) && [...pila].some(y => y.length > 4 && dista(x, y) < 2);
  function indice(c) {
    if (hechos.has(c.id)) return hechos.get(c.id); const L = [], pon = (i, a, no) => L.push({ i, no, ...ficha(clave(a, c.q), llano(a)) }); c.r.forEach((r, i) => r.a.forEach(a => pon(i, a, false))); c.no.forEach((r, i) => [].concat(r.a).forEach(a => pon(i, a, true)));
    if (!ids(c).some(k => TITULOS.has(k))) { const gente = ids(c).every(k => PERSONAS.has(k) || k === 'mujeres'), ya = new Set(L.map(x => x.k)), D = new Map(); c.r.forEach((r, i) => new Set(r.n.split(/[^\p{L}'’]+/u).slice(1).concat((r.n.match(/['’]\p{Lu}\p{L}+/gu) || []).map(w => w.slice(1))).filter(w => /^\p{Lu}\p{Ll}{3}/u.test(w)).map(llano)).forEach(w => D.set(w, D.has(w) && D.get(w) !== i ? -1 : i))); for (const [w, i] of D) if (i >= 0 && !ya.has(w) && (gente || !corrientes().has(w))) pon(i, w, false); }
    hechos.set(c.id, L); return L;
  }
  // lo escrito tal cual y, si lleva una palabra de las que sobran con errata, también sin ella: «ecuasion de besel»
  function claves(s, q) { const k = clave(s, q), K = [k], w = llano(s).split(' '), sobra = x => VACIAS.has(x) || q.includes(x) || BAILADAS.has(x) || x.length > 4 && !existe(x) && q.some(y => y.length > 4 && pega(una_(x), una_(y)) < NO), m = w.filter(x => !sobra(x)).join(' '); if (m && m !== k) K.push(m); return K; }
  // las que casan, de la más parecida a la menos: [{ i, no, c, s }]. c es lo que cuesta y s, lo mismo de 1 para abajo
  function mira(c, texto) {
    const M = new Map(); for (const [j, k] of claves(texto, c.q).entries()) { if (!k) continue; const Q = ficha(k, llano(texto)); for (const A of indice(c)) { const v = nota(Q, A) + j; if (v >= NO) continue; const id = (A.no ? 'n' : '') + A.i, u = M.get(id); if (!u || v < u.c) M.set(id, { i: A.i, no: !!A.no, c: v, s: 1 - v / 10 }); } }
    if (!M.size && ids(c).some(k => PERSONAS.has(k))) { const w = clave(texto, c.q).split(' '); let n = 0; while (n < w.length - 1 && depila(w[n])) n++; if (n) { const Q = ficha(w.slice(n).join(' '), llano(w.slice(n).join(' '))); for (const A of indice(c)) { const v = nota(Q, A); if (v >= NO || !A.no && c.r[A.i].a.some(a => { const p = llano(a).split(' '); return p.length > 1 && pila.has(p[0]) && !w.slice(0, n).includes(p[0]); })) continue; const u = M.get(A.i); if (!A.no && (!u || v < u.c)) M.set(A.i, { i: A.i, no: false, c: v + .5, s: .95 - v / 10 }); } } }
    return [...M.values()].sort((a, b) => a.c - b.c || a.i - b.i);
  }
  // ¿es solo un trozo de alguna? Una palabra de las que sobran, el comienzo de una respuesta o parte de sus palabras
  function trozo(c, texto) { const q = clave(texto, c.q), Q = ficha(q, q); if (q.length < 3) return false; if (llano(texto).split(' ').every(x => VACIAS.has(x) || c.q.includes(x))) return true; return indice(c).some(A => !A.no && (A.W.length > Q.W.length && casa(Q, A) < NO || q.length > 3 && A.k.startsWith(q))); }
  // mientras se escribe solo se propone la palabra corregida, y nunca si lo que hay ya vale o puede ser el comienzo de otra
  function sugiere(c, texto) { const q = clave(texto, c.q); if (q.length < 4 || indice(c).some(A => A.k.startsWith(q))) return []; const T = mira(c, texto), L = T.filter(x => !x.no && x.c < T[0].c + .5); return !L.length || L[0].c < .35 ? [] : L.slice(0, 3); }
  // con palabras de más: «balón de fútbol» lleva dentro «Balón». No se da por buena, se pregunta
  function dentro(c, texto) { const w = clave(texto, c.q).split(' '); if (w.length < 2 || w.length > 5) return []; let m = 0, L = []; for (const A of indice(c)) { const n = A.W.length; if (A.no || n >= w.length || n < m || A.k.length < 4) continue; const Q = (ids(c).some(k => PERSONAS.has(k)) ? [w.slice(-n)] : [w.slice(0, n), w.slice(-n)]).some(x => A.W.every((y, i) => x[i] === y.w || x[i].length > 3 && raiz(x[i]) === y.z)); if (!Q) continue; if (n > m) { m = n; L = []; } if (!L.includes(A.i)) L.push(A.i); } return L.slice(0, 2); }
  // al dar a Intro: { vale: i } | { no: i } | { duda: [i…] } | { corta: true } | {}
  function juzga(c, texto) {
    const L = mira(c, texto), [a, b] = L; if (!a) { const D = dentro(c, texto); return D.length ? { duda: D } : trozo(c, texto) ? { corta: true } : {}; } if (a.c === 0) return a.no ? { no: a.i } : { vale: a.i }; const D = L.filter(x => !x.no && x.c < a.c + .5).slice(0, 3).map(x => x.i);
    return D.length > 1 ? { duda: D } : D.length ? { vale: D[0] } : { no: a.i };
  }
  return { mira, sugiere, juzga, clave, llano, suena, existe };
})();
