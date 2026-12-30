// El ensayo: el poder de un personaje, en acción, sobre una pregunta de verdad que no cuenta para nada. Aquí está siempre cargado.
const Ensayo = (() => {
  let sab = '', pod = null, sale = null, avisa = '';
  const caja = () => $('ensayo'), una = (id, n, menos) => { const L = PREGUNTAS[id].filter(p => p.n === n && p !== menos), p = L[floor(Math.random() * L.length)] || PREGUNTAS[id][0]; return { id, p }; };
  const alguna = () => { const L = BARAJAS.filter(b => b.id !== 'ecuaciones'); return una(L[floor(Math.random() * L.length)].id, 1); };
  // lo mismo que hace la mesa del examen, pero sin examen
  const mesa = q => ({
    modo: 'prueba', sab, pod, otra: ({ id, n }) => una(id, n, q.p), cambia: (x, e) => pon({ ...x, ...e }), puesta: () => 3, frio: () => '',
    repone() { sale = () => pon(una(q.id, q.p.n, q.p)); }, vuelve() { sale = () => { avisa = 'Ha vuelto el cometa: es la misma de antes.'; pon(q); }; }, mas() { sale = () => { avisa = 'Esta es la de regalo: solo cuenta si la aciertas.'; pon(una(q.id, q.p.n, q.p)); }; },
    parte() { sale = () => { avisa = 'Y la otra mitad.'; pon({ ...una(q.id, 1, q.p), v: .5 }); }; avisa = 'La primera mitad.'; pon({ ...una(q.id, 1, q.p), v: .5 }); },
    viento() { avisa = 'Ha vuelto, con una falsa menos.'; pon({ ...q, quita: 1 }); }, traga() { avisa = 'Se la ha tragado. Esta es otra.'; pon(una(q.id, q.p.n, q.p)); }, calienta: () => 'Y tu último fallo contaría medio acierto.',
  });
  function pon(q) {
    const P = Pregunta.pon($('enPreg'), { id: q.id, p: q.p, n: 4, v: q.v, quita: q.quita, H: mesa(q), pie: $('enPie'), sigue: 'Otra', fin: (b, k, v) => b && v > 1 ? `Cuenta como ${coma(v, 2)}.` : b && v < 1 ? `Cuenta como ${coma(v, 2)}.` : '', avanza() { const f = sale; sale = null; pod.c = Poder.tope(sab, 'prueba'); caja().firstElementChild.scrollTop = 0; if (f) f(); else pon(alguna()); } });
    if (avisa) { const t = avisa; avisa = ''; setTimeout(() => { if (Pregunta.viva === P && !P.ocupada && !P.hecha) Pregunta.di(P, t); }, 60); } return P;
  }
  function abre(id) {
    sab = id; pod = Poder.nuevo(id, 'prueba'); sale = null; avisa = ''; const d = caja(), s = SABIOS[id], q = PODERES[id], dos = q.r !== q.p, n = Poder.tope(id, 'examen'); Sonido.baja(true);
    $('enCara').dataset.sab = id; $('enNombre').textContent = q.n; $('enDe').textContent = s.n; d.style.setProperty('--c', Elenco.claro(q.c));
    $('enCuenta').innerHTML = `<div class="formu">${tex(q.f, true)}</div><h3>${dos ? 'En el examen' : 'En el examen y en la ruleta'}</h3><p>${esc(q.p)}</p>${dos ? `<h3>En la ruleta</h3><p>${esc(q.r)}</p>` : ''}<h3>En El gran salto</h3><p>${esc(q.s)}</p><p class="nota">${n === 2 ? 'Se empieza con él cargado y se recarga con dos aciertos, cuando los demás necesitan cuatro en el examen y tres en los otros juegos.' : 'Se empieza con él cargado. Después de gastarlo se recarga con los aciertos: cuatro en el examen, tres en la ruleta y tres en El gran salto.'}</p>`;
    $('enPie').hidden = true; if (!d.open) { d.showModal(); if (!calma.matches) d.firstElementChild.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' }); } d.firstElementChild.scrollTop = 0; Pincel.pinta($('enFondo')); Pincel.todo(d); Elenco.cabe($('enCuenta').firstElementChild); const P = pon(alguna());
    if (!calma.matches) setTimeout(() => { if (d.open && Pregunta.viva === P && !P.usado) Poder.usa(P); }, 720);
  }
  function cierra() { const d = caja(); if (d.open) d.close(); }
  $('ensayo').addEventListener('close', () => { Efecto.corta(); Pregunta.suelta(); Sonido.baja(false); $('enPreg').textContent = ''; });
  $('ensayo').addEventListener('click', e => { if (e.target === $('ensayo')) cierra(); }); $('enCierra').onclick = cierra;
  return { abre, cierra };
})();
