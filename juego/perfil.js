// El perfil: quién juega, qué lleva hecho y cómo llevarse la partida. No hay cuentas ni servidor: todo se queda en este navegador, y la partida viaja dentro de un enlace.
const Perfil = (() => {
  const nombre_ = () => (G.nombre || '').trim(), NOTAS_ = [...BARAJAS.map(b => b.id), 'primero', 'segundo', 'azar', ...Object.keys(APARTE)], ent = (x, a, b) => Number.isFinite(+x) ? round(lim(+x, a, b)) : a, esId = x => /^[a-z0-9]{1,8}$/.test(x);

  // ---- la partida en un enlace: lo justo, comprimido. Va detrás de la almohadilla, así que el navegador no se lo manda a nadie
  const resumen = () => ({ v: 1, n: nombre_(), s: G.sab, c: Object.fromEntries(BARAJAS.map(b => [b.id, rango(MAZOS[b.id].length, i => G.cartas[b.id]?.[i] ?? '-').join('').replace(/-+$/, '')]).filter(x => x[1])), no: G.notas || {}, sa: G.salto ? { ult: G.salto.ult, racha: G.salto.racha, mejor: G.salto.mejor, veces: G.salto.veces, cob: G.salto.cob, co: [G.salto.todos?.cob || 0, G.salto.esp?.cob || 0] } : null, ci: G.cielo, ...(G.ev ? { ev: G.ev } : {}), ...(G.bib ? { bi: G.bib } : {}) });
  const empaqueta = () => Paquete.mete(resumen());
  const x_ = d => d.ci && typeof d.ci === 'object' ? d.ci : {};
  // al leerla no se da nada por bueno: solo entra lo que tiene sentido
  async function lee(s) {
    const d = await Paquete.saca(String(s).trim().replace(/^.*#partida=/s, '')); if (d?.v !== 1) return null; try {
      const P = { nombre: String(d.n || '').slice(0, 20), sab: Object.hasOwn(SABIOS, d.s) ? d.s : 'galileo', cartas: {}, notas: {}, salto: null, cielo: { v: +x_(d).v || 0, t: {}, tp: {}, te: {}, s: [], pr: [], ec: [], k: [], a: {}, l: {}, c: {}, m: {} } }, x = x_(d), K = P.cielo, L = Cielo._.TODOS_.map(q => q[0]);
      for (const q of BARAJAS) { P.cartas[q.id] = {}; [...String(d.c?.[q.id] || '')].slice(0, MAZOS[q.id].length).forEach((r, i) => { if ('012'.includes(r)) P.cartas[q.id][i] = +r; }); }
      for (const k of NOTAS_) if (k in (d.no || {})) P.notas[k] = lim(+d.no[k] || 0, 0, 10); if (d.sa) { const v = ent(d.sa.veces, 0, 9999); P.salto = { ult: ent(d.sa.ult, 0, 99999), racha: ent(d.sa.racha, 0, max(1, v)), mejor: ent(d.sa.mejor, 0, 700), veces: v, cob: ent(d.sa.cob, 0, 99999), co: [0, 1].map(i => ent(d.sa.co?.[i], 0, 99999)) }; }
      for (const [c, tope] of [['t', 20000], ['tp', 400], ['te', 60]]) for (const [k, v] of Object.entries(x[c] || {}).slice(0, 40)) if (esId(k)) K[c][k] = ent(v, 0, tope); for (const c of ['s', 'pr', 'ec', 'k']) K[c] = Object.keys(PISTAS).filter(k => Array.isArray(x[c]) && x[c].includes(k)); for (const k in Cielo._.TRAE) if (x.a?.[k]) K.a[k] = 1; for (const c of ['dp', 'de']) if (x[c]) K[c] = ent(x[c], 0, 99999); if (Object.hasOwn(PISTAS, x.p)) K.p = x.p; for (const k of L) if (x.l?.[k]) K.l[k] = 1; for (const b of BARAJAS) K.m[b.id] = ent(x.m?.[b.id], 0, MAZOS[b.id].length);
      for (const [k, v] of Object.entries(x.c || {}).slice(0, 40)) if (k === 'con') K.c.con = Object.fromEntries(Object.keys(SABIOS).filter(i => v?.[i]).map(i => [i, 1])); else if (/^[a-z0-9]{1,4}$/.test(k)) K.c[k] = lim(+v || 0, 0, 1e6); Cielo.ordena(Cielo.migra(K, P.sab)); P.ev = Eventos.lee(d.ev); P.bi = Biblioteca.lee(d.bi); return P;
    } catch { return null; }
  }
  const cuantas = P => Object.values(P.cartas).reduce((s, c) => s + Object.keys(c).length, 0), vacia = () => !cuantas(G) && !Object.keys(G.notas || {}).length && !G.salto?.veces && Cielo.cuantos() === BANDAS[0].q.length;
  // de cada cosa se queda la mejor de las dos
  function junta(P) {
    if (vacia()) G.sab = P.sab; G.nombre = nombre_() || P.nombre; G.notas ??= {}; for (const k in P.notas) G.notas[k] = max(G.notas[k] ?? 0, P.notas[k]); for (const b in P.cartas) { G.cartas[b] ??= {}; for (const i in P.cartas[b]) G.cartas[b][i] = max(G.cartas[b][i] ?? 0, P.cartas[b][i]); }
    if (P.salto) { const a = G.salto ??= {}, b = P.salto; if ((b.ult || 0) > (a.ult || 0)) { a.ult = b.ult; a.racha = b.racha; delete a.fin; } else if (a.ult === b.ult) a.racha = max(a.racha || 0, b.racha); a.mejor = max(a.mejor || 0, b.mejor); a.veces = max(a.veces || 0, b.veces); a.cob = max(a.cob || 0, b.cob); ['todos', 'esp'].forEach((v, i) => { if (b.co[i]) { const z = a[v] ??= {}; z.cob = max(z.cob || 0, b.co[i]); } }); }
    const c = G.cielo = Cielo.junta(Cielo._.C(), P.cielo); for (const b of BARAJAS) c.m[b.id] = max(c.m[b.id] || 0, Object.keys(G.cartas[b.id] || {}).length); Cielo.perdona(); Eventos.junta(P.ev); Biblioteca.junta(P.bi); if (!Cielo.tiene(G.sab)) G.sab = 'galileo'; graba(); miSabio(); Cielo.cobra();
  }
  let trae = null; async function llega(s) {
    const P = await lee(s), d = $('peTrae'); if (!P) return false; trae = P; const n = cuantas(P), p = new Set([...P.cielo.s, ...P.cielo.pr, ...P.cielo.ec, ...P.cielo.k, ...Object.entries(Cielo._.TRAE).filter(([, q]) => P.cielo.l[q[0]]).map(([k]) => k)]).size, L = [n && num_(n, 'carta levantada', 'cartas levantadas'), Object.keys(P.notas).length && num_(Object.keys(P.notas).length, 'nota', 'notas'), P.salto?.mejor && `un salto de ${P.salto.mejor} puntos`, p + Eventos.cuantos(P.ev) && num_(p + Eventos.cuantos(P.ev), 'personaje', 'personajes'), Biblioteca.deOtra(P.bi) && num_(Biblioteca.deOtra(P.bi), 'lámina', 'láminas'), Object.keys(P.cielo.l).length && num_(Object.keys(P.cielo.l).length, 'logro', 'logros')].filter(Boolean);
    $('peTraeT').textContent = P.nombre ? `La partida de ${P.nombre}` : 'Ha llegado una partida'; $('peTraeQ').textContent = `${L.length ? `Trae ${L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1] : L[0]}.` : 'Está recién empezada.'} ${vacia() ? '¿La seguimos aquí?' : 'Se junta con la que ya hay aquí y de cada cosa se queda lo mejor. No se borra nada.'}`; $('peJunta').textContent = vacia() ? 'Seguirla aquí' : 'Juntarlas'; if (!d.open) d.showModal(); Pincel.todo(d); return true;
  }
  $('peJunta').onclick = () => { if (trae) junta(trae); trae = null; $('peTrae').close(); Sonido.toca('listo'); if (pag === 'perfil') entra(); else ve('#perfil'); }; $('peNo').onclick = () => $('peTrae').close();

  // ---- la página
  function entra() {
    const s = G.salto || {}, N = Object.entries(G.notas || {}).sort((a, b) => b[1] - a[1])[0], n = cuantas(G), T = Object.values(MAZOS).reduce((q, m) => q + m.length, 0), p = Cielo.cuantos(), [a, b] = Cielo.van(), h = s.mejor && Subida.tras(s.mejor), cur = N && (de(N[0])?.corto || { primero: 'de primero', segundo: 'de segundo', azar: 'de todo' }[N[0]]);
    $('peNombre').value = G.nombre || ''; $('peCara').dataset.sab = G.sab; Elenco.medallon($('peMed'), BANDA[G.sab]); $('peCon').innerHTML = `Juegas con <a href="#elenco">${SABIOS[G.sab].corto}</a>`;
    $('peDatos').innerHTML = [[n, `de ${T} cartas levantadas`, '#baraja'], [N ? coma(N[1]) : '–', N ? `tu mejor nota, en ${/^de /.test(cur) ? 'un examen ' + cur : cur}` : 'aún sin examinar', '#examen'], [s.mejor || '–', s.mejor ? `tu mejor salto, hasta ${h?.a || 'la torre'}` : 'aún no has saltado', '#salto'], [p, `de ${ELENCO.length} personajes${Eventos.cuantos() ? `, y ${Eventos.cuantos()} de fuera` : ''}`, '#elenco']].map(([x, t, r]) => `<li><a href="${r}"><b>${x}</b><span>${t}</span></a></li>`).join('');
    $('peBolsa').innerHTML = Cielo.bolsa(); { const s = Biblioteca._.saldo('c') + Biblioteca._.saldo('l'); $('peBib').innerHTML = `${Biblioteca.Tomo(3)}<span><b>${Biblioteca.cuantas()}</b> de ${Biblioteca.TOTAL} láminas en la biblioteca${s ? `, y ${num_(s, 'sobre', 'sobres')} sin abrir` : ''}</span>`; } $('peVan').textContent = `${a} de ${b}`; Cielo.logros($('peLogros')); $('peEnlace').hidden = true; $('peAviso').textContent = ''; $('pePega').value = ''; Cielo.marca(); Pincel.todo($('perfil'));
  }
  $('peNombre').oninput = e => { G.nombre = e.target.value.slice(0, 20); graba(); }; $('peNombre').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('peLleva').onclick = async () => { const u = ENLACE.replace(/\/$/, '') + '/#partida=' + await empaqueta(); copia(u, $('peLleva'), $('peEnlace')); };
  $('peForma').onsubmit = async e => { e.preventDefault(); const v = $('pePega').value; $('peAviso').textContent = v.trim() && !await llega(v) ? 'Ese enlace no lleva ninguna partida, o se ha cortado al copiarlo.' : ''; };
  return { entra, sale() { if ($('peTrae').open) $('peTrae').close(); }, llega, _: { empaqueta, lee, junta } };
})();
