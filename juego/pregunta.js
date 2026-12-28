// Una pregunta con sus opciones. La usan el examen y la ruleta.
const Pregunta = (() => {
  const LETRA_ = 'abcde'; let viva = null;
  // o = { id, p, n: opciones, r: azar, pie: elemento donde sale la explicación, sigue: texto del botón, fin(bien, elegida), avanza() }
  function pon(caja, o) {
    const b = de(o.id), malas = baraja([1, 2, 3, 4], o.r).slice(0, o.n - 1), L = baraja([0, ...malas], o.r), P = { o, L, hecha: false, caja }; viva = P;
    caja.innerHTML = `<div class="enunciado" data-p="papel"><p class="de">${emblema(o.id)}<span>${b.corto}</span>${o.p.n ? `<em>${['', 'Para todos', 'De clase', 'De examen'][o.p.n]}</em>` : ''}</p><h2 tabindex="-1">${prosa(o.p.q)}</h2></div><div class="opciones" role="group" aria-label="Respuestas"></div>`;
    const Z = caja.querySelector('.opciones'); P.B = L.map((k, i) => { const q = crea('button', 'losa opcion', `<b>${LETRA_[i]}</b><span>${prosa(o.p.o[k])}</span>`); q.dataset.p = 'losa'; q.dataset.k = k; q.onclick = () => responde(k); Z.append(q); return q; });
    Pincel.todo(caja); encaja(); if (!calma.matches) { caja.querySelector('.enunciado').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }); P.B.forEach((q, i) => q.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 90 + i * 45, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })); }
    o.pie.hidden = true; return P;
  }
  // las fórmulas anchas se reducen hasta caber
  function encaja() { if (!viva) return; for (const e of viva.caja.querySelectorAll('.opcion > span, .enunciado h2')) { e.style.fontSize = ''; let k = parseFloat(getComputedStyle(e).fontSize); while (k > 13 && [...e.querySelectorAll('.katex')].some(x => x.offsetWidth > e.clientWidth + 1)) e.style.fontSize = --k + 'px'; } }
  function responde(k) {
    const P = viva; if (!P || P.hecha) return; P.hecha = true; const bien = k === 0; Sonido.toca(bien ? 'bien' : k === null ? 'medias' : 'mal'); P.B.forEach(q => { const j = +q.dataset.k; q.disabled = true; Pincel.pinta(q, 'losa:' + (j === 0 ? 'ok' : j === k ? 'mal' : 'apagada')); if (j === 0 || j === k) q.insertAdjacentHTML('beforeend', Icono(j === 0 ? 'si' : 'no')); });
    const letra = LETRA_[P.L.indexOf(0)], E = P.o.pie; E.hidden = false; E.innerHTML = `<div class="dicho"><p role="status"><b class="${bien ? 'bien' : 'mal'}">${bien ? baraja(['¡Bien!', '¡Eso es!', '¡Exacto!', '¡Clavada!'])[0] : k === null ? `Era la ${letra}.` : `No, era la ${letra}.`}</b> ${prosa(P.o.p.x)}</p><button type="button" class="losa" data-p="losa:elegida">${P.o.sigue} ${Icono('sigue')}</button></div>`; Pincel.pinta(E, 'noche:viva'); Pincel.todo(E);
    const q = E.querySelector('button'), z = E.getBoundingClientRect().top, a = P.B[P.L.indexOf(0)].getBoundingClientRect().bottom; q.onclick = () => { E.hidden = true; viva = null; P.o.avanza(); }; if (!calma.matches) E.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); setTimeout(() => q.focus({ preventScroll: true }), 30); P.o.fin(bien, k);
    if (a > z - 8 && getComputedStyle(E).position !== 'static') requestAnimationFrame(() => (E.closest('dialog .hoja') || window).scrollBy({ top: a - z + 16, behavior: calma.matches ? 'auto' : 'smooth' }));   // que la buena no se quede debajo de la explicación (medido antes de que entre)
  }
  // la rana quita opciones: quedan la buena y una mala
  function mitad(r) { const P = viva; if (!P || P.hecha) return false; const M = P.B.filter(q => q.dataset.k !== '0' && !q.disabled); if (M.length < 2) return false; baraja(M, r).slice(1).forEach(q => { q.disabled = true; q.classList.add('fuera'); Pincel.pinta(q, 'losa:apagada'); }); return true; }
  addEventListener('keydown', e => { if (!viva || viva.hecha || e.ctrlKey || e.metaKey || e.altKey || !viva.caja.offsetParent || e.target.matches('input,textarea') ) return; const D = document.querySelector('dialog[open]'); if (D && !D.contains(viva.caja)) return; const i = '12345'.indexOf(e.key) >= 0 ? '12345'.indexOf(e.key) : LETRA_.indexOf(e.key.toLowerCase()); if (i >= 0 && e.key.length === 1 && viva.B[i] && !viva.B[i].disabled) { e.preventDefault(); viva.B[i].click(); } });
  addEventListener('resize', encaja); document.fonts?.addEventListener('loadingdone', encaja);
  return { pon, responde, mitad, suelta: () => { viva = null; }, get viva() { return viva; } };
})();
