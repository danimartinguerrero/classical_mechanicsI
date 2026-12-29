// Una pregunta con sus opciones. La usan el examen, la ruleta y el banco de pruebas de los poderes.
const Pregunta = (() => {
  const LETRA_ = 'abcde'; let viva = null;
  // o = { id, p, n: opciones, r: azar, v: cuánto cuenta, quita: falsas que ya vienen quitadas, pie: donde sale la explicación, sigue: texto del botón, fin(bien, elegida, valor), avanza(), H: la mesa donde se juega, para los poderes }
  // valor: 1 es un acierto normal, 0 un fallo y null no cuenta
  function pon(caja, o) {
    suelta(); const b = de(o.id), malas = baraja([1, 2, 3, 4], o.r).slice(0, o.n - 1), L = baraja([0, ...malas], o.r), P = { o, L, caja, hecha: false, v: o.v ?? 1, mal: 0, vidas: 0, falsa: false, marca: 0, M: [], sonda: null, tras: [], relojes: [], dicho: '', usado: null }; viva = P;
    caja.innerHTML = `<div class="enunciado" data-p="papel"><p class="de">${emblema(o.id)}<span>${b.corto}</span>${o.p.n ? `<em>${['', 'Para todos', 'De clase', 'De examen'][o.p.n]}</em>` : ''}</p><h2 tabindex="-1">${prosa(o.p.q)}</h2></div><div class="lema" hidden></div><div class="opciones" role="group" aria-label="Respuestas"></div><div class="fuerza"></div>`;
    const Z = caja.querySelector('.opciones'); P.B = L.map((k, i) => { const q = crea('button', 'losa opcion', `<b>${LETRA_[i]}</b><span>${prosa(o.p.o[k])}</span>`); q.dataset.p = 'losa'; q.dataset.k = k; q.onclick = () => responde(k); Z.append(q); return q; });
    if (o.quita) falsas(P, o.quita, o.r).forEach(fuera); Pincel.todo(caja); encaja(); if (!calma.matches) { caja.querySelector('.enunciado').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }); P.B.forEach((q, i) => q.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: q.disabled ? .42 : 1, transform: 'none' }], { duration: 260, delay: 90 + i * 45, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })); }
    o.pie.hidden = true; if (o.H) Poder.enPregunta(P); return P;
  }
  // las fórmulas anchas se reducen hasta caber
  function encaja() { if (!viva) return; for (const e of viva.caja.querySelectorAll('.opcion > span, .enunciado h2, .explica')) { e.style.fontSize = ''; let k = parseFloat(getComputedStyle(e).fontSize); while (k > 13 && [...e.querySelectorAll('.katex')].some(x => x.offsetWidth > e.clientWidth + 1)) e.style.fontSize = --k + 'px'; } }
  // ---- lo que usan los poderes: opciones que siguen en juego, quitar una y la línea que cuenta qué está pasando
  const libres = P => P.B.filter(q => !q.disabled), falsas = (P, n = 9, r) => baraja(libres(P).filter(q => q.dataset.k !== '0'), r).slice(0, n), letra = q => LETRA_[viva.B.indexOf(q)];
  const fuera = q => { if (q.disabled) return; q.disabled = true; q.classList.add('fuera'); Pincel.pinta(q, 'losa:apagada'); };
  function di(P, t = '', botones = []) {                                          // botones: [{ t, d: letra pequeña, f }]
    const z = P.caja.querySelector('.lema'); z.hidden = !t && !botones.length; z.innerHTML = t ? `<p role="status">${prosa(t)}</p>` : ''; if (botones.length) { const g = crea('div', 'elige-uno'); botones.forEach(b => { const q = crea('button', 'losa', `<span>${prosa(b.t)}${b.d ? `<small>${prosa(b.d)}</small>` : ''}</span>`); q.dataset.p = b.p || 'losa:elegida'; q.disabled = !!b.no; if (b.no) q.dataset.p = 'losa:apagada'; q.onclick = () => b.f(q); g.append(q); }); z.append(g); } Pincel.todo(z); return z;
  }
  function responde(k) {
    const P = viva; if (!P || P.hecha || P.ocupada) return; const mia = P.B.find(q => +q.dataset.k === k); if (k !== null && P.sonda) return P.sonda(mia, k);
    if (k !== null && P.marca) { const on = P.M.includes(k); P.M = on ? P.M.filter(x => x !== k) : [...P.M, k]; Pincel.pinta(mia, on ? 'losa' : 'losa:elegida'); mia.setAttribute('aria-pressed', !on); Sonido.toca('tecla', { tono: on ? .75 : 1 }); if (P.M.length < min(P.marca, libres(P).length)) return; }
    const dos = P.marca && k !== null, bien = dos ? P.M.includes(0) : P.falsa ? k !== null && k !== 0 : k === 0; if (!bien && k !== null && P.vidas > 0) { P.vidas--; return P.otraVez(mia, k); }
    P.hecha = true; P.relojes.forEach(clearTimeout); Sonido.toca(bien ? 'bien' : k === null ? 'medias' : 'mal'); const valor = bien ? P.v : k === null && P.mal !== null ? 0 : P.mal, suya = j => dos ? P.M.includes(j) : j === k;
    P.B.forEach(q => { const j = +q.dataset.k, e = P.falsa ? j === 0 ? k === 0 ? 'mal' : 'ok' : suya(j) ? 'elegida' : 'apagada' : j === 0 ? 'ok' : suya(j) ? 'mal' : 'apagada'; q.disabled = true; if (e !== 'apagada') q.classList.remove('fuera'); Pincel.pinta(q, 'losa:' + e); if (e !== 'apagada' && !(P.falsa && bien && j === 0)) q.insertAdjacentHTML('beforeend', Icono(e === 'mal' ? 'no' : 'si')); });
    P.tras.forEach(f => f(bien, k)); if (P.o.H) Poder.trasPregunta(P, bien); const mas = [P.dicho, P.o.fin(bien, k, valor)].filter(Boolean).join(' ');
    const c = letra(P.B[P.L.indexOf(0)]), E = P.o.pie; E.hidden = false; E.innerHTML = `<div class="dicho"><p role="status"><b class="${bien ? 'bien' : 'mal'}">${P.falsa && k !== null ? bien ? `¡Bien! Es falsa. La buena era la ${c}.` : 'Esa era la buena, y tocaba señalar una falsa.' : bien ? baraja(['¡Bien!', '¡Eso es!', '¡Exacto!', '¡Clavada!'])[0] : k === null ? `Era la ${c}.` : dos ? `Ninguna de las dos: era la ${c}.` : `No, era la ${c}.`}</b> ${mas ? `<em>${esc(mas)}</em> ` : ''}${prosa(P.o.p.x)}</p><button type="button" class="losa" data-p="losa:elegida">${P.o.sigue} ${Icono('sigue')}</button></div>`; Pincel.pinta(E, 'noche:viva'); Pincel.todo(E);
    const q = E.querySelector('button'), z = E.getBoundingClientRect().top, a = P.B[P.L.indexOf(0)].getBoundingClientRect().bottom; q.onclick = () => { E.hidden = true; if (viva === P) viva = null; P.o.avanza(); }; if (!calma.matches) E.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); setTimeout(() => q.focus({ preventScroll: true }), 30);
    if (a > z - 8 && getComputedStyle(E).position !== 'static') requestAnimationFrame(() => (E.closest('dialog .hoja') || window).scrollBy({ top: a - z + 16, behavior: calma.matches ? 'auto' : 'smooth' }));   // que la buena no se quede debajo de la explicación (medido antes de que entre)
  }
  // la rana quita opciones: quedan la buena y una mala
  function mitad(r) { const P = viva; if (!P || P.hecha || P.ocupada) return false; const M = falsas(P, 9, r); if (M.length < 2) return false; M.slice(1).forEach(fuera); return true; }
  function suelta() { if (viva) { viva.relojes.forEach(clearTimeout); viva.hecha = true; } viva = null; }
  addEventListener('keydown', e => { if (!viva || viva.hecha || viva.ocupada || e.ctrlKey || e.metaKey || e.altKey || !viva.caja.offsetParent || e.target.matches('input,textarea') ) return; const D = document.querySelector('dialog[open]'); if (D && !D.contains(viva.caja)) return; if (e.key.toLowerCase() === 'p') { const b = viva.caja.querySelector('.poder'); if (b) { e.preventDefault(); b.click(); } return; } const i = '12345'.indexOf(e.key) >= 0 ? '12345'.indexOf(e.key) : LETRA_.indexOf(e.key.toLowerCase()); if (i >= 0 && e.key.length === 1 && viva.B[i] && !viva.B[i].disabled) { e.preventDefault(); viva.B[i].click(); } });
  addEventListener('resize', encaja); document.fonts?.addEventListener('loadingdone', encaja);
  return { pon, responde, mitad, suelta, libres, falsas, fuera, di, letra, encaja, get viva() { return viva; } };
})();
