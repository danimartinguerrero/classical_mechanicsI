// Los lugares: cada modo tiene su rincón de Salamanca, pintado en una franja viva en lo alto de la página.
const Vistas = (() => {
  let cv = null, g, W, H, z, id = 0, prev = 0, F, st, t = 0; const E = {};        // E: lo que cada página le cuenta a su escena
  const suelo = (y, c = ['#4a2642', '#5b2f4a', '#6e3b4c', '#3a1c38'], luz = '#c07a5a') => { const r = dado(3); g.fillStyle = c[0]; g.fillRect(0, y, W, H - y); for (let i = 0; i < W * (H - y) / 9; i++) { const l = 3 + floor(r() * 14); g.fillStyle = c[floor(r() * 4)]; g.fillRect(floor(r() * W) - 4, y + 1 + floor(r() * (H - y - 1)), l, 1); } for (let x = 0; x < W;) { const l = 2 + floor(r() * 12); g.fillStyle = luz; if (r() < .85) g.fillRect(x, y, l, 1); x += l + floor(r() * 2); } };
  const halo = (x, y, m) => { g.fillStyle = `rgba(255,206,120,${.10 + .05 * m})`; g.fillRect(x - 9, y - 6, 18, 12); g.fillRect(x - 6, y - 9, 12, 18); g.fillStyle = `rgba(255,220,150,${.14 + .06 * m})`; g.fillRect(x - 5, y - 3, 10, 6); g.fillRect(x - 3, y - 5, 6, 10); };
  const parp = (s, v = 1) => .5 + .5 * sin(t * 1.3 * v + s) * sin(t * .77 * v + s * 2);
  const rana = (x, y, s = 0) => { const u = (t + s) % 9, f = u < .1 ? 'c' : u < .6 ? 'd' : u < .7 ? 'c' : (t + s) % 4.1 < .13 ? 'b' : 'a'; Arte.pon(g, 'rana26' + f, x, y); };
  const fijo = f => { if (!st.f) { const a = g; st.f = document.createElement('canvas'); st.f.width = W; st.f.height = H; g = st.f.getContext('2d'); f(); g = a; } g.drawImage(st.f, 0, 0); };
  // la fachada de la Universidad: remate, friso y casetones con relieves. n es el número de casetón, en cualquier sentido
  const REL = ['concha', 'medallon', 'calavera', 'flor', 'jarron', 'grifo', 'atomo', 'saturno', 'onda', 'pendulo', 'iman', 'astronauta', 'manzana'];
  const serie = n => { const m = ((n % 12) + 12) % 12, q = floor(n / 12), L = baraja([...REL, 'calavera'].filter((x, i) => i !== ((q * 5 + (E.sem || 1)) % 11 + 11) % 11), dado((E.sem || 1) * 97 + q * 7919)); return L[m]; };
  const cual = n => { if (n === E.rana) return 'r-rana'; const a = serie(n); return 'r-' + (a === serie(n - 1) ? 'flor' : a); };
  function modulo(x, y, n, alto) { if (alto) Arte.pon(g, 'remate', x, y - 40); Arte.pon(g, 'friso', x, y - 10); g.fillStyle = '#5a2a3c'; g.fillRect(x, y, 37, 1); Arte.pon(g, 'pilastra', x, y); Arte.pon(g, cual(n), x + 9, y + 1); g.fillStyle = '#5a2a3c'; g.fillRect(x + 9, y + 29, 28, 1); }
  const zocalo = (y, h) => { const r = dado(9); g.fillStyle = '#a85f3c'; g.fillRect(0, y, W, h); Pincel.vetas(g, r, 0, y, W, h, ['#b96c42', '#99543a', '#c87a48', '#8f4a42'], W * h / 16, 3, 18); Pincel.canto(g, r, 0, y, W, false, '#ffd9a0', .94, 14); Pincel.canto(g, r, 0, y + 1, W, false, '#e8a864', .7, 9); g.fillStyle = '#5a2a3c'; g.fillRect(0, y + h - 1, W, 1); };
  const nocheClara = (a, b) => { const r = dado(17); g.fillStyle = '#131a52'; g.fillRect(0, a, W, b - a); Pincel.vetas(g, r, 0, a, W, b - a, ['#18205f', '#101646', '#1d2770', '#151c58'], W * (b - a) / 20, 5, 34); };
  const titila = (n, alto, s = 5) => { const r = dado(s); for (let i = 0; i < n; i++) { const x = floor(r() * W), y = floor(r() * alto), a = .5 + .5 * sin(t * (1 + r()) + r() * 9); if (a < .4) continue; g.globalAlpha = a; g.fillStyle = r() < .3 ? '#ffe6b0' : '#ffffff'; g.fillRect(x, y, 1, 1); if (a > .92) { g.globalAlpha = .5; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } g.globalAlpha = 1; };
  const brillo = (x, y, w, h, u) => { const r = dado(floor(t * 6)); for (let i = 0; i < 7; i++) { const a = x + floor(r() * w), b = y + floor(r() * h); g.fillStyle = r() < .5 ? '#ffffff' : '#ffe9a8'; g.fillRect(a - 1, b, 3, 1); g.fillRect(a, b - 1, 1, 3); } };
  // sillares de Villamayor, para pintar encima
  function muro(a, b) {
    const r = dado(31), C = ['#d08a50', '#c47c48', '#dc9a5c', '#b96f44', '#d6924f']; for (let y = a, k = 0; y < b; k++) { const h = 13; for (let x = -floor(r() * 30); x < W;) { const w = 24 + floor(r() * 22), c = C[floor(r() * 5)]; g.fillStyle = c; g.fillRect(x, y, w, h); Pincel.vetas(g, r, max(0, x + 1), y + 1, max(1, w - 2), h - 2, C, w * h / 30, 3, 14); Pincel.canto(g, r, x, y, w - 1, false, '#f0b878', .8, 10); g.fillStyle = '#8f5038'; g.fillRect(x + w - 1, y, 1, h); g.fillRect(x, y + h - 1, w, 1); if (r() < .3) { g.fillStyle = '#a4603e'; g.fillRect(x + 4 + floor(r() * (w - 12)), y + 4 + floor(r() * 5), 3 + floor(r() * 4), 1); } x += w; } y += h; }
  }
  const V = {
    fachada: { arte: ['lugares', 'rana', 'elenco'], f() {
      const y = H - 39, x0 = -round((37 - W % 37) / 2) - 37 * (W % 37 ? 0 : 0); st.x0 = x0; st.y = y;
      fijo(() => { nocheClara(0, H); for (let n = 0, x = x0; x < W; n++, x += 37) modulo(x, y, n, true); zocalo(y + 30, 9); });
      titila(14, max(6, y - 24)); Arte.sabio(g, quien(), Arte.cuadro('', t), round(W * (W > 260 ? .30 : .24)) - 20, y + 5);
      if (st.croa && t - st.croa < 1.4) brillo(st.cx + 9, y + 1, 28, 28);
    }, toca(x, y) { const n = floor((x - st.x0) / 37); if (n === E.rana && y > st.y - 4) { st.croa = t; st.cx = st.x0 + n * 37; return true; } return false; } },
    friso: { arte: ['lugares', 'rana', 'elenco'], f() {
      const y = 10; st.a ??= E.paso; const q = E.paso - st.a, v = calma.matches ? q : lim(q * .16, -.12, .12); st.a = abs(q) < .012 ? E.paso : st.a + v; const anda = st.a !== E.paso, a = st.a * 37;
      st.x0 = -round(((a % 37) + 37) % 37) - 37; st.n0 = floor(a / 37) - 1; st.y = y; for (let n = st.n0, x = st.x0; x < W; n++, x += 37) modulo(x, y, n);
      st.z ??= (() => { const k = document.createElement('canvas'); k.width = W; k.height = H; const u = g; g = k.getContext('2d'); zocalo(y + 30, H - y - 30); g = u; return k; })(); g.drawImage(st.z, 0, 0);
      const c = anda ? floor(t * 8) % 2 : Arte.cuadro(E.modo || '', t); Arte.sabio(g, quien(), c, round(W * .2) - 20, H - 35 - (anda ? floor(t * 8) % 2 : 0)); if (st.croa && t - st.croa < 1.6) { const k = E.rana - st.n0; brillo(st.x0 + k * 37 + 9, y + 1, 28, 28); }
    }, toca(x, y) { const n = st.n0 + floor((x - st.x0) / 37); if (n === E.rana && (x - st.x0) % 37 > 5 && y < 44) { st.croa = t; return true; } return false; } },
    muro: { arte: ['rana', 'elenco', 'vitor'], f() {
      const y = H - 10; fijo(() => { muro(0, y); suelo(y); g.fillStyle = 'rgba(40,16,52,.20)'; for (let i = 0; i < 26; i++) g.fillRect(0, i * 2 < 26 ? 0 : 0, W, 1); });
      if (E.vitor) { const x = round(W * (W > 260 ? .5 : .5)) - 32, i = Arte.L.vitor, a = calma.matches ? 1 : lim((t - 1.2) / 1.1, 0, 1); if (i) g.drawImage(i, 0, 0, 64, round(64 * a), x, y - 76, 64, round(64 * a)); }
      Arte.sabio(g, quien(), Arte.cuadro(E.modo, t), round(W * (W > 260 ? .30 : .20)) - 20, y - 28); rana(round(W * (W > 260 ? .68 : .80)) - 14, y - 39, 2);
    } },
    conchas: { arte: ['conchas', 'lugares', 'rana', 'elenco'], f() {
      const y = H - 9, px = W - 66, vx = W > 260 ? round(W * .24) : 14;
      fijo(() => { const i = st.im ??= Arte.L.conchas; if (i) for (let a = -20; a < W; a += 160) for (let b = y - 96 * 2; b < H; b += 96) g.drawImage(i, a, b); g.fillStyle = 'rgba(20,10,48,.30)'; g.fillRect(0, 0, W, max(0, y - 74)); Arte.pon(g, 'ventana', vx, y - 64); if (W > 330) Arte.pon(g, 'ventana', vx + 96, y - 64); Arte.pon(g, 'portal', px, y - 66); Arte.pon(g, 'farol', px - 20, y - 56); suelo(y); });
      halo(px - 14, y - 50, parp(1)); for (const k of W > 330 ? [0, 96] : [0]) if (parp(k + 2, .8) > .72) { g.fillStyle = 'rgba(255,248,214,.28)'; g.fillRect(vx + k + 5, y - 44, 13, 27); g.fillRect(vx + k + 21, y - 44, 13, 27); }
      rana(vx + 46, y - 39); Arte.sabio(g, quien(), Arte.cuadro('', t), px - 34, y - 28);
    } },
    orilla: { arte: ['cielo', 'ciudad', 'sierra', 'reflejo', 'suelo', 'cosmos'], f() {
      const ag = H - 22, x0 = lim(372 - round(W * .6), 0, max(0, 640 - W)), an = (n, y) => { Arte.pon(g, n, -x0, y); if (W + x0 > 640) { g.save(); g.translate(1280 - x0, 0); g.scale(-1, 1); Arte.pon(g, n, 0, y); g.restore(); } };
      fijo(() => { g.fillStyle = '#0a1030'; g.fillRect(0, 0, W, H); an('cielo', ag - 400); an('sierra', ag - 126); an('ciudad', ag - 190); });
      const r = dado(5); for (let i = 0; i < 26; i++) { const x = floor(r() * W), y = floor(r() * (H * .4)), a = .5 + .5 * sin(t * (1 + r()) + r() * 9); if (a > .5) { g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); if (a > .93) { g.globalAlpha = .5; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } } g.globalAlpha = 1;
      for (let k = 0; ag + k < H; k++) { g.save(); g.beginPath(); g.rect(0, ag + k, W, 1); g.clip(); an('reflejo', ag); g.restore(); if (k > 14) break; }
      for (let x = -x0; x < W; x += 640) Arte.pon(g, 'suelo', x, ag + 9);
    } },
  };
  // lo que necesita una escena escrita fuera de aquí
  const K = { suelo, halo, parp, rana, fijo, nocheClara, titila, brillo, muro, get g() { return g; }, get W() { return W; }, get H() { return H; }, get z() { return z; }, get t() { return t; }, get st() { return st; } };
  function pinta() { g.imageSmoothingEnabled = false; F.f(K); }
  function mide() { if (!cv) return; z = F.z?.(cv.clientWidth, cv.clientHeight) ?? Pincel.px(); W = max(10, round(cv.clientWidth / z)); H = max(10, round(cv.clientHeight / z)); cv.width = W; cv.height = H; g = cv.getContext('2d'); st = {}; g.imageSmoothingEnabled = false; F.mide?.(K); }
  const anda = ms => { id = requestAnimationFrame(anda); if (ms - prev < (F.cada ?? 62)) return; t += min(.12, (ms - prev) / 1000); prev = ms; pinta(); };
  async function pon(c, n, e) { para(); Object.assign(E, { modo: '', ...e }); cv = c; F = V[n]; await Arte.carga(...F.arte); if (cv !== c) return; mide(); t = 1; pinta(); if (!calma.matches) id = requestAnimationFrame(anda); }
  function para() { cancelAnimationFrame(id); cv = null; }
  addEventListener('resize', () => { if (cv && F) { mide(); pinta(); } });
  const toca = (e, c) => { const r = c.getBoundingClientRect(); return cv === c && F.toca ? F.toca((e.clientX - r.left) / z, (e.clientY - r.top) / z) : false; };
  const lugar = (e, c) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; };
  // la Plaza Mayor: tres tramos que se repiten, el pabellón del reloj y el enlosado
  function plaza(y, xp) {
    g.fillStyle = '#131a52'; g.fillRect(0, 0, W, H); { const u = -round(lim(362 - W / 2, 0, 400)), v = y - 428; for (let k = v; k > 0; k -= 320) for (let x = 0; x < W; x += 640) Arte.pon(g, 'espacio', x, k - 320); Arte.pon(g, 'cielo', u, v); if (u + 640 < W) Arte.pon(g, 'cielo', u + 640, v, true); }
    const x0 = -((48 - round(xp - 24) % 48) % 48); for (let x = x0, i = 0; x < W; x += 48, i++) Arte.pon(g, ['tramo', 'tramo2', 'tramo3'][(i * 2 + 1) % 3], x, y - 132); Arte.pon(g, 'pabellon', xp - 48, y - 132 - 52);
    const r = dado(12); g.fillStyle = '#3a2148'; g.fillRect(0, y, W, H - y); for (let i = 0; i < W * (H - y) / 8; i++) { const l = 3 + floor(r() * 16), b = floor(r() ** 1.4 * (H - y)); g.fillStyle = ['#432750', '#352046', '#4d2d54', '#2f1b40', '#573350'][floor(r() * 5)]; g.fillRect(floor(r() * W) - 4, y + b, l, 1); }
    for (let x = x0; x < W; x += 48) for (let k = 0; k < 40; k++) { const b = floor(r() ** 1.7 * min(30, H - y)), l = 3 + floor(r() * 12); g.fillStyle = ['#a85f4e', '#c98058', '#8a4c50', '#e0a068'][floor(r() * (b < 8 ? 4 : 3))]; if (r() < .8 - b / 40) g.fillRect(x + 24 - floor(l / 2) + floor((r() - .5) * (22 + b)), y + b, l, 1); }
    for (let j = 0, b = 4; y + b < H; j++, b += 5 + j * 2) { g.fillStyle = 'rgba(24,12,40,.55)'; for (let x = 0; x < W;) { const l = 5 + floor(r() * 22); g.fillRect(x, y + b, l, 1); x += l + floor(r() * 5); } }
    Pincel.canto(g, r, 0, y, W, false, '#ffcf9a', .85, 14); Pincel.canto(g, r, 0, y + 1, W, false, '#c4735a', .6, 9); return x0;
  }
  K.plaza = plaza;
  V.plaza = { arte: ['cielo', 'espacio', 'lugares', 'rana', 'elenco'], f() {
    const y = H - 12; fijo(() => { st.x0 = plaza(y, round(W * (W > 260 ? .5 : .62))); }); const x0 = st.x0; titila(10, max(8, y - 150), 8);
    for (let x = x0, i = 0; x < W; x += 48, i++) { if (parp(i * 1.7, .7) > .8) { g.fillStyle = 'rgba(255,240,190,.20)'; g.fillRect(x + 28 - (i % 2) * 22, y - 117, 14, 22); } halo(x + 24, y - 45, parp(i)); }
    const L = E.quien || [quien()]; const n = ceil(W / 48), a = max(1, floor((n - L.length) / 2)); L.forEach((id, i) => { const x = x0 + (a + i) * 48 + 4; Arte.sabio(g, id, Arte.cuadro(E.modos?.[i] || '', t, i * 2.3), x, y - 29); });
    if (L.length < n - 1) rana(x0 + (a + L.length) * 48 + 10, y - 38, 1);
  } };
  return { pon, para, E, V, toca, lugar, get W() { return W; }, get H() { return H; }, get z() { return z; } };
})();
