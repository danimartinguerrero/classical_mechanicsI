// El corrector de El gran salto: da con la respuesta aunque esté mal escrita («ecuacion de chebis» → «Ecuación de Chebyshev»).
const Busca = (() => {
  const VACIAS = new Set('de del la el los las un una en al y'.split(' ')), hechos = new Map();
  const GRIEGAS = { α: 'alfa', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ϵ: 'epsilon', ζ: 'dseta', η: 'eta', θ: 'theta', ϑ: 'theta', ι: 'iota', κ: 'kappa', λ: 'lambda', μ: 'mi', µ: 'mi', ν: 'ni', ξ: 'xi', ο: 'omicron', π: 'pi', ρ: 'rho', σ: 'sigma', ς: 'sigma', τ: 'tau', υ: 'ipsilon', φ: 'fi', ϕ: 'fi', χ: 'ji', ψ: 'psi', ω: 'omega' };
  const llano = s => s.toLowerCase().replace(/[α-ωϑϕϵµ]/g, x => ' ' + GRIEGAS[x] + ' ').replace(/[·ʻ]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$1$2 ').trim() || s.trim().toLowerCase();
  const clave = (s, q) => { const w = llano(s).split(' '), k = w.filter(x => !VACIAS.has(x) && !q.includes(x)); return (k.length ? k : w).join(' '); };
  const casi = (x, q) => q.some(y => y.length > 4 && abs(x.length - y.length) < 3 && dista(x, y)[0] <= (y.length > 7 ? 2 : 1));
  function claves(s, q) { const K = [clave(s, q)]; if (q.length) { const w = llano(s).split(' ').map(x => { const y = q.find(y => y.length > 3 && x.startsWith(y) && x.length - y.length > 3 && !q.includes(x)); return y ? x.slice(y.length).replace(/^de(?=.{4})/, '') : x; }), k = w.filter(x => !VACIAS.has(x) && !q.includes(x) && !casi(x, q)).join(' '); if (k && k !== K[0]) K.push(k); } return K; }
  // cómo suena en español: b y v, c, z y s, la h muda, ch y sh, y e i, letras dobles
  const suena = s => s.replace(/t?s?ch|sh/g, 'X').replace(/ph/g, 'f').replace(/([tgkr])h/g, '$1').replace(/qu|q|ck/g, 'k').replace(/c(?=[ei])|z|x/g, 's').replace(/c/g, 'k').replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j').replace(/G/g, 'g').replace(/w/g, 'u').replace(/v/g, 'b').replace(/ou|oo/g, 'u').replace(/ei|ey|ay/g, 'ai').replace(/ee|y/g, 'i').replace(/h/g, '').replace(/(.)\1+/g, '$1');
  // letras que hay que cambiar para pasar de a hasta b, y para que a sea el comienzo de b
  let p2 = new Uint8Array(96), p1 = new Uint8Array(96), p0 = new Uint8Array(96);
  function dista(a, b) {
    const n = a.length, m = min(b.length, 90); for (let j = 0; j <= m; j++) p1[j] = j;
    for (let i = 1; i <= n; i++) { p0[0] = i; for (let j = 1; j <= m; j++) { const c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1; let v = min(p1[j] + 1, p0[j - 1] + 1, p1[j - 1] + c); if (i > 1 && j > 1 && a.charCodeAt(i - 1) === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) v = min(v, p2[j - 2] + 1); p0[j] = v; } [p2, p1, p0] = [p1, p0, p2]; }
    let q = 99; for (let j = max(0, n - 2); j <= min(m, n + 2); j++) q = min(q, p1[j]); return [p1[m], q];
  }
  const ficha = (k, t = k) => { const w = k.split(' '); return { k, w, t, f: suena(k), o: w.length > 1 ? [...w].sort().join(' ') : k, d: w.filter(x => /\d/.test(x)).sort().join() }; };
  function nota(Q, A) {                                            // de 0 a 1: cuánto se parecen
    if (Q.k === A.k) return 1; if (Q.d !== A.d) return 0; const n = Q.k.length; if (n < 3) return 0; let s = 0;
    for (const [x, y, c] of [[Q.k, A.k, 0], [Q.f, A.f, .02], [Q.o, A.o, .03]]) {
      if (c === .03 && x === Q.k && y === A.k) continue; const [d, p] = dista(x, y), l = max(x.length, y.length); s = max(s, 1 - d / l - c); if (x.length >= 4 && y.length > x.length) s = max(s, (1 - p / x.length) * (.8 + .18 * x.length / y.length) - c);
    }
    if (s < .8 && Q.t.length > 7 && A.t.length > 7) s = max(s, 1 - dista(Q.t, A.t)[0] / max(Q.t.length, A.t.length) - .04);      // tal cual, por si el espacio está donde no toca: «ley ed Bragg»
    if (n < 5 && s < .995) s = min(s, Q.k[0] === A.k[0] ? .8 : .6);
    if (A.w.length > 1 && n >= 5 && s < .86) {                      // palabras sueltas: «maxwell» está en «distribución de Maxwell»
      let t = 0, L = 0; for (const x of Q.w) { let b = 0; if (x.length > 3) for (const y of A.w) if (abs(x.length - y.length) < 3) b = max(b, 1 - dista(x, y)[0] / max(x.length, y.length)); t += b * x.length; L += x.length; } t /= L; if (t > .8) s = max(s, t * (.74 + .14 * min(1, n / A.k.length)));
    }
    return s;
  }
  function indice(c) { if (!hechos.has(c.id)) { const L = []; c.r.forEach((r, i) => r.a.forEach(a => L.push({ i, ...ficha(clave(a, c.q), llano(a)) }))); c.no.forEach((r, i) => [].concat(r.a).forEach(a => L.push({ i, no: true, ...ficha(clave(a, c.q), llano(a)) }))); hechos.set(c.id, L); } return hechos.get(c.id); }
  // las mejores coincidencias, de más a menos: [{ i, no, s, l }], con l = parte de la respuesta que ya está escrita
  function mira(c, texto) {
    const M = new Map(); for (const [j, k] of claves(texto, c.q).entries()) { if (!k) continue; const Q = ficha(k, llano(texto)); for (const A of indice(c)) { const s = nota(Q, A) - j * .01; if (s < .6) continue; const id = (A.no ? 'n' : '') + A.i, v = M.get(id); if (!v || v.s < s) M.set(id, { i: A.i, no: !!A.no, s, l: k.length / A.k.length }); } }
    return [...M.values()].sort((a, b) => b.s - a.s || a.i - b.i);
  }
  // mientras se escribe: hasta tres, y solo si ya está puesta más de la mitad. Si hay otra que encaja mucho mejor pero le faltan letras, se espera
  const sugiere = (c, texto) => { if (clave(texto, c.q).length < 4) return []; const T = mira(c, texto), L = T.filter(x => !x.no && x.s >= .74 && (x.l >= .55 || x.s === 1)); return L.filter(x => x.s >= T[0].s - (L[0] === T[0] ? .12 : 0)).slice(0, L[0]?.s === 1 ? 1 : 3); };
  // al dar a Intro: { vale: i } | { no: i } | { duda: [i…] } | {}
  function juzga(c, texto) {
    const L = mira(c, texto); if (!L.length) return {}; const [a, b] = L; if (a.no) return a.s >= .88 ? { no: a.i } : L[1] && !L[1].no && L[1].s >= .74 ? { vale: L[1].i } : {};
    if (a.s === 1 || a.s >= .8 && (!b || b.no || a.s - b.s >= .05)) return { vale: a.i }; const D = L.filter(x => !x.no && x.s >= max(.74, a.s - .1)).slice(0, 3).map(x => x.i); return D.length ? { duda: D } : {};
  }
  return { mira, sugiere, juzga, clave, llano, suena };
})();
