// La mudanza: en la versión de Claude, la rana cuenta que ahora vive en su propia dirección y lleva hasta allí.
// Solo va aquí: app/monta.py la quita al montar la versión con dirección propia.
const Mudanza = (() => {
  const a = crea('a', '', '<span>Me he mudado a</span> <b>eppursicroa.github.io</b>'), c = crea('canvas'); a.id = 'mudanza'; a.href = 'https://eppursicroa.github.io/'; a.target = '_blank'; a.rel = 'noopener'; c.setAttribute('aria-hidden', 'true'); a.prepend(c); $('miSabio').before(a);
  // el bocadillo, en las casillas de la escena: borde oscuro, papel claro y un pico de seis casillas hacia la boca de la rana
  function dibuja(w, h, y) {
    c.width = w + 6; c.height = h + 1; const g = c.getContext('2d'), f = (t, x, y, w, h) => { g.fillStyle = t; g.fillRect(x, y, w, h); }, O = '#1a0f33', B = '#fff6e2';
    f(O, 7, 0, w - 2, h); f(O, 6, 1, w, h - 2); f(O, 8, h, w - 3, 1); f(B, 7, 1, w - 2, h - 2); f('#ecd3ab', 7, h - 2, w - 2, 1); for (const [x, u] of [[7, 1], [w + 4, 1], [7, h - 2], [w + 4, h - 2]]) f(O, x, u, 1, 1);
    for (let k = 0; k < 7; k++) { f(O, k, y - 1 - (k >> 1), 1, 3 + 2 * (k >> 1)); if (k) f(B, k, y - (k >> 1), 1, 1 + 2 * (k >> 1)); } f(O, 0, y - 1, 1, 1); f(O, 0, y + 1, 1, 1); f(O, 0, y, 1, 1);
  }
  function pon(P, E) {
    const x = P.rana[0] + 47, y = P.rana[1] + 21, izq = (x + 6) * E, tope = $('letrero').className === 'poste' ? P.xS * E - 12 : $('portada').clientWidth - 10, aire = max(9, round(4 * E));
    let l = round(lim(12 * E, 24, 31)); a.style.cssText = `--l:${l}px;padding:${round(aire * .72)}px ${aire}px ${round(aire * .86)}px`; const b = a.lastElementChild; while (l > 17 && izq + b.offsetWidth + 2 * aire > tope) a.style.setProperty('--l', --l + 'px');
    const w = ceil((b.offsetWidth + 2 * aire) / E), h = ceil(a.offsetHeight / E), bajo = floor(((P.sab[1] - 2) * E - 33) / E), y0 = min(round(y - h * .56), bajo - h), pico = round(lim(y - y0, 6, h - 7));
    a.style.left = izq + 'px'; a.style.top = y0 * E + 'px'; a.style.width = w * E + 'px'; a.style.height = h * E + 'px'; a.style.transformOrigin = `${-6 * E}px ${pico * E}px`; dibuja(w, h, pico); c.style.cssText = `left:${-6 * E}px;width:${(w + 6) * E}px;height:${(h + 1) * E}px`;
  }
  return { pon };
})();
