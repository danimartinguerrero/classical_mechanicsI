// Lo que el tráiler le pide al navegador: cartas con su simulación viva, los rótulos y el muro de personajes.
const Naipes = (() => {
  const F = [];                                                                // lo que anda: dt fijo, a paso del reloj de la grabación
  const anda = () => { requestAnimationFrame(anda); for (const f of F) f(1 / 60); }; let va = false;
  // una simulación del juego en un lienzo suelto, con el tamaño lógico y la densidad que se le digan
  function sim(cv, id, lw, lh, d, pre = 4, aj = {}) {
    const [k, i] = id.split(':'), c = MAZOS[k][+i], L = new Lienzo(cv, de(k)); L.mide = () => { L.W = lw; L.H = lh; L.d = d; cv.width = round(lw * d); cv.height = round(lh * d); L.g.setTransform(d, 0, 0, d, 0, 0); L.g.lineCap = L.g.lineJoin = 'round'; L.s = min(lw, lh); L.cx = lw / 2; L.cy = lh / 2; L.chico = true; }; L.mide(); L.t = L.dato = () => {};
    const v = {}; SIM[c.s].c.forEach(q => v[q[0]] = c.v[q[0]] ?? q[4]); Object.assign(v, aj); const f = SIM[c.s].f(L, v, c.p); L.fondo(); let t = 0;
    const paso = dt => { t += dt; if (!f.acumula) L.fondo(); f(dt, t); L.m.clic = false; }; for (let j = 0; j < pre * 60; j++) paso(1 / 60); return { paso, L, v, c };
  }
  // la cara de una carta, 62 × 86 casillas: cartulina, filete del color de la baraja, hueco para el modelo y el nombre debajo
  const HUECO = [3, 3, 56, 62];
  function cara(id, w, pre, aj) {
    const [k, i] = id.split(':'), b = de(k), z = w / 62, e = document.createElement('div'), p = document.createElement('canvas'), g = p.getContext('2d'); p.width = 62; p.height = 86; const R = (x, y, a, h, c) => { g.fillStyle = c; g.fillRect(x, y, a, h); }, r = dado(+i + 7);
    R(0, 0, 62, 86, '#1a1030'); R(1, 1, 60, 84, '#fff1d0'); R(1, 83, 60, 2, '#e0b890'); R(60, 1, 1, 84, '#e0b890'); R(2, 2, 58, 81, css(mixc(b.tono, '#ffffff', .12))); R(3, 3, 56, 79, b.N); R(3, 65, 56, 1, css(mixc(b.tono, '#ffffff', .12))); R(3, 66, 56, 16, b.mesa); Pincel.vetas(g, r, 3, 66, 56, 16, [css(mixc(b.mesa, b.tono, .35)), css(mixc(b.mesa, '#000000', .12)), css(mixc(b.mesa, b.tono, .2))], 46, 3, 16);
    for (const [x, y] of [[0, 0], [61, 0], [0, 85], [61, 85]]) g.clearRect(x, y, 1, 1);
    e.style.cssText = `position:absolute;width:${w}px;height:${86 * z}px`; p.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated'; const cv = document.createElement('canvas'); cv.style.cssText = `position:absolute;left:${HUECO[0] * z}px;top:${HUECO[1] * z}px;width:${HUECO[2] * z}px;height:${HUECO[3] * z}px`;
    const n = document.createElement('b'); n.style.cssText = `position:absolute;left:${4 * z}px;right:${4 * z}px;top:${66 * z}px;height:${16 * z}px;display:flex;align-items:center;justify-content:center;text-align:center;font:400 ${7.9 * z}px/.92 "Jersey 25";color:#fff6dc;text-wrap:balance;letter-spacing:.01em`; n.textContent = MAZOS[k][+i].t; e.append(p, cv, n); document.body.append(e);
    let q = 7.9; while (q > 5 && (n.scrollHeight > 16.4 * z || n.scrollWidth > 54.4 * z)) n.style.fontSize = (q -= .2) * z + 'px';
    const S = sim(cv, id, 250, 250 * HUECO[3] / HUECO[2], HUECO[2] * z * devicePixelRatio / 250, pre, aj); F.push(S.paso); return e;
  }
  const limpia = fondo => { document.body.innerHTML = ''; document.body.style.cssText = `margin:0;overflow:hidden;background:${fondo}`; document.documentElement.style.background = fondo; if (!va) { va = true; requestAnimationFrame(anda); } };
  return {
    atlas(L) { limpia('#000'); L.forEach((q, i) => { const [k, n, pre, aj] = q, e = cara(k + ':' + n, 110, pre, aj); e.style.left = i % 3 * 120 + 5 + 'px'; e.style.top = floor(i / 3) * 160 + 3.5 + 'px'; }); },
    hondo(id, lw, pre, aj, vel = 1) { limpia('#000'); const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100vw;height:100vh'; document.body.append(cv); const S = sim(cv, id, lw, lw * innerHeight / innerWidth, innerWidth * devicePixelRatio / lw, pre, aj); F.push(dt => { for (let k = 0; k < vel; k++) S.paso(dt); }); },
  };
})();
window.Naipes = Naipes;
// La fachada de la Universidad con más cielo por arriba, que es donde va el rótulo. Lo demás es la misma escena del examen.
window.FachadaAlta = (rn = 3) => {
  const RE = ['calavera', 'saturno', 'pendulo', 'atomo', 'concha', 'astronauta', 'medallon']; let toque = -9, alegre = -9, pide = '';
  Vistas.V.alta = { arte: ['lugares', 'rana', 'elenco'], cada: 0, f(K) {
    const { g, W, H, t } = K, y = H - 41, x0 = -round((37 * ceil(W / 37) - W) / 2); if (pide === 'toca') toque = t; if (pide === 'celebra') alegre = t; pide = '';
    K.fijo(() => { const g = K.g; K.nocheClara(0, H); for (let n = 0, x = x0; x < W; n++, x += 37) { Arte.pon(g, 'remate', x, y - 40); Arte.pon(g, 'friso', x, y - 10); g.fillStyle = '#5a2a3c'; g.fillRect(x, y, 37, 1); Arte.pon(g, 'pilastra', x, y); Arte.pon(g, 'r-' + (n === rn ? 'rana' : RE[n % 7]), x + 9, y + 1); g.fillStyle = '#5a2a3c'; g.fillRect(x + 9, y + 29, 28, 1); } const r = dado(9); g.fillStyle = '#a85f3c'; g.fillRect(0, y + 30, W, 11); Pincel.vetas(g, r, 0, y + 30, W, 11, ['#b96c42', '#99543a', '#c87a48', '#8f4a42'], W * 11 / 16, 3, 18); Pincel.canto(g, r, 0, y + 30, W, false, '#ffd9a0', .94, 14); });
    K.titila(40, y - 26); Arte.sabio(g, quien(), t - alegre < 2.6 ? Arte.cuadro('celebra', t - alegre) : Arte.cuadro('', t), x0 + 37 + 1, y + 8); const u = t - toque; if (u < 1.5) K.brillo(x0 + rn * 37 + 9, y + 1, 28, 28);
  }, toca(x, y) { const x0 = -round((37 * ceil(Vistas.W / 37) - Vistas.W) / 2) + rn * 37; if (x > x0 && x < x0 + 37 && y > Vistas.H - 44) { pide = 'toca'; return true; } return false; } };
  return { pon: () => Vistas.pon($('vFriso'), 'alta', {}), pide: k => { pide = k; }, rana: () => { const r = $('vFriso').getBoundingClientRect(), z = Vistas.z, x0 = -round((37 * ceil(Vistas.W / 37) - Vistas.W) / 2); return [r.left + (x0 + rn * 37 + 23) * z, r.top + (Vistas.H - 26) * z]; } };
};
