// El perfil: quién juega, qué lleva hecho y cómo llevarse la partida. No hay cuentas ni servidor: todo se queda en este navegador, y la partida viaja dentro de un enlace.
const Perfil = (() => {
  const nombre_ = () => (G.nombre || '').trim(), NOTAS_ = [...BARAJAS.map(b => b.id), 'primero', 'segundo', 'azar'], ent = (x, a, b) => Number.isFinite(+x) ? round(lim(+x, a, b)) : a, esId = x => /^[a-z0-9]{1,8}$/.test(x);

  // ---- la partida en un enlace: lo justo, comprimido. Va detrás de la almohadilla, así que el navegador no se lo manda a nadie
  const pon64 = b => btoa(Array.from(b, x => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), lee64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pasa_ = async (b, F, k) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new F(k))).arrayBuffer());
  const resumen = () => ({ v: 1, n: nombre_(), s: G.sab, c: Object.fromEntries(BARAJAS.map(b => [b.id, rango(MAZOS[b.id].length, i => G.cartas[b.id]?.[i] ?? '-').join('').replace(/-+$/, '')]).filter(x => x[1])), no: G.notas || {}, sa: G.salto ? { ult: G.salto.ult, racha: G.salto.racha, mejor: G.salto.mejor, veces: G.salto.veces, cob: G.salto.cob } : null, ci: G.cielo });
  async function empaqueta() { const b = new TextEncoder().encode(JSON.stringify(resumen())); if (typeof CompressionStream !== 'undefined') try { return '1' + pon64(await pasa_(b, CompressionStream, 'deflate-raw')); } catch { /* este navegador no sabe: va sin comprimir */ } return '0' + pon64(b); }
  // al leerla no se da nada por bueno: solo entra lo que tiene sentido
  async function lee(s) {
    s = String(s).trim().replace(/^.*#partida=/s, ''); if (!/^[01][\w-]{8,20000}$/.test(s)) return null; try {
      let b = lee64(s.slice(1)); if (s[0] === '1') b = await pasa_(b, DecompressionStream, 'deflate-raw'); if (b.length > 60000) return null; const d = JSON.parse(new TextDecoder().decode(b)); if (d?.v !== 1) return null;
      const P = { nombre: String(d.n || '').slice(0, 20), sab: Object.hasOwn(SABIOS, d.s) ? d.s : 'einstein', cartas: {}, notas: {}, salto: null, cielo: { t: {}, s: [], l: {}, c: {}, m: {} } }, x = d.ci || {}, K = P.cielo, L = Cielo._.TODOS_.map(q => q[0]);
      for (const q of BARAJAS) { P.cartas[q.id] = {}; [...String(d.c?.[q.id] || '')].slice(0, MAZOS[q.id].length).forEach((r, i) => { if ('012'.includes(r)) P.cartas[q.id][i] = +r; }); }
      for (const k of NOTAS_) if (k in (d.no || {})) P.notas[k] = lim(+d.no[k] || 0, 0, 10); if (d.sa) { const v = ent(d.sa.veces, 0, 9999); P.salto = { ult: ent(d.sa.ult, 0, 99999), racha: ent(d.sa.racha, 0, max(1, v)), mejor: ent(d.sa.mejor, 0, 700), veces: v, cob: ent(d.sa.cob, 0, 99999) }; }
      for (const [k, v] of Object.entries(x.t || {}).slice(0, 40)) if (esId(k)) K.t[k] = ent(v, 0, 20000); K.s = Cielo.LLEGAN.filter(k => (x.s || []).includes(k)); for (const k of L) if (x.l?.[k]) K.l[k] = 1; for (const b of BARAJAS) K.m[b.id] = ent(x.m?.[b.id], 0, MAZOS[b.id].length);
      for (const [k, v] of Object.entries(x.c || {}).slice(0, 40)) if (k === 'con') K.c.con = Object.fromEntries(Object.keys(SABIOS).filter(i => v?.[i]).map(i => [i, 1])); else if (/^[a-z0-9]{1,4}$/.test(k)) K.c[k] = lim(+v || 0, 0, 1e6); return P;
    } catch { return null; }
  }
  const cuantas = P => Object.values(P.cartas).reduce((s, c) => s + Object.keys(c).length, 0), vacia = () => !cuantas(G) && !Object.keys(G.notas || {}).length && !G.salto?.veces && !Cielo._.C().s.length;
  // de cada cosa se queda la mejor de las dos
  function junta(P) {
    if (vacia()) G.sab = P.sab; G.nombre = nombre_() || P.nombre; G.notas ??= {}; for (const k in P.notas) G.notas[k] = max(G.notas[k] ?? 0, P.notas[k]); for (const b in P.cartas) { G.cartas[b] ??= {}; for (const i in P.cartas[b]) G.cartas[b][i] = max(G.cartas[b][i] ?? 0, P.cartas[b][i]); }
    if (P.salto) { const a = G.salto ??= {}, b = P.salto; if ((b.ult || 0) > (a.ult || 0)) { a.ult = b.ult; a.racha = b.racha; delete a.fin; } else if (a.ult === b.ult) a.racha = max(a.racha || 0, b.racha); a.mejor = max(a.mejor || 0, b.mejor); a.veces = max(a.veces || 0, b.veces); a.cob = max(a.cob || 0, b.cob); }
    const c = G.cielo = Cielo.junta(Cielo._.C(), P.cielo); for (const b of BARAJAS) c.m[b.id] = max(c.m[b.id] || 0, Object.keys(G.cartas[b.id] || {}).length); const debe = Cielo.PRECIO * c.s.length - Cielo.ganado(); if (debe > 0) c.t[G.yo ??= 'aqui'] = (c.t[G.yo] || 0) + debe; graba(); miSabio(); Cielo.cobra();
  }
  let trae = null; async function llega(s) {
    const P = await lee(s), d = $('peTrae'); if (!P) return false; trae = P; const n = cuantas(P), p = P.cielo.s.length, L = [n && num_(n, 'carta levantada', 'cartas levantadas'), Object.keys(P.notas).length && num_(Object.keys(P.notas).length, 'nota', 'notas'), P.salto?.mejor && `un salto de ${P.salto.mejor} puntos`, p && num_(p, 'personaje de la máquina', 'personajes de la máquina'), Object.keys(P.cielo.l).length && num_(Object.keys(P.cielo.l).length, 'logro', 'logros')].filter(Boolean);
    $('peTraeT').textContent = P.nombre ? `La partida de ${P.nombre}` : 'Ha llegado una partida'; $('peTraeQ').textContent = `${L.length ? `Trae ${L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1] : L[0]}.` : 'Está recién empezada.'} ${vacia() ? '¿La seguimos aquí?' : 'Se junta con la que ya hay aquí y de cada cosa se queda lo mejor. No se borra nada.'}`; $('peJunta').textContent = vacia() ? 'Seguirla aquí' : 'Juntarlas'; if (!d.open) d.showModal(); Pincel.todo(d); return true;
  }
  $('peJunta').onclick = () => { if (trae) junta(trae); trae = null; $('peTrae').close(); Sonido.toca('listo'); if (pag === 'perfil') entra(); else ve('#perfil'); }; $('peNo').onclick = () => $('peTrae').close();

  // ---- la página
  function entra() {
    const s = G.salto || {}, N = Object.entries(G.notas || {}).sort((a, b) => b[1] - a[1])[0], n = cuantas(G), T = Object.values(MAZOS).reduce((q, m) => q + m.length, 0), p = Object.keys(SABIOS).length - Cielo.faltan().length, [a, b] = Cielo.van(), h = s.mejor && Subida.tras(s.mejor), cur = N && (de(N[0])?.corto || { primero: 'de primero', segundo: 'de segundo', azar: 'de todo' }[N[0]]);
    $('peNombre').value = G.nombre || ''; $('peCara').dataset.sab = G.sab; Elenco.medallon($('peMed')); $('peCon').innerHTML = `Juegas con <a href="#elenco">${SABIOS[G.sab].corto}</a>`;
    $('peDatos').innerHTML = [[n, `de ${T} cartas levantadas`, '#baraja'], [N ? coma(N[1]) : '–', N ? `tu mejor nota, en ${/^de /.test(cur) ? 'un examen ' + cur : cur}` : 'aún sin examinar', '#examen'], [s.mejor || '–', s.mejor ? `tu mejor salto, hasta ${h?.a || 'la torre'}` : 'aún no has saltado', '#salto'], [p, `de ${Object.keys(SABIOS).length} personajes`, '#elenco']].map(([x, t, r]) => `<li><a href="${r}"><b>${x}</b><span>${t}</span></a></li>`).join('');
    $('peVan').textContent = `${a} de ${b}`; Cielo.logros($('peLogros')); $('peEnlace').hidden = true; $('peAviso').textContent = ''; $('pePega').value = ''; Cielo.marca(); Pincel.todo($('perfil'));
  }
  $('peNombre').oninput = e => { G.nombre = e.target.value.slice(0, 20); graba(); }; $('peNombre').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('peLleva').onclick = async () => { const u = ENLACE.replace(/\/$/, '') + '/#partida=' + await empaqueta(); copia(u, $('peLleva'), $('peEnlace')); };
  $('peForma').onsubmit = async e => { e.preventDefault(); const v = $('pePega').value; $('peAviso').textContent = v.trim() && !await llega(v) ? 'Ese enlace no lleva ninguna partida, o se ha cortado al copiarlo.' : ''; };
  return { entra, sale() { if ($('peTrae').open) $('peTrae').close(); }, llega, _: { empaqueta, lee, junta } };
})();
