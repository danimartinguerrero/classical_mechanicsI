// Los rótulos del tráiler, cada renglón en su PNG con fondo transparente y a tamaño real (1080 de ancho).
//   node letras.js <carpeta>          usa las letras del propio juego (Jersey 25 y Alegreya)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'); const J = path.resolve(__dirname, '../../../juego'), dir = process.argv[2];
const NOCHE = '#0a0636', L = [];
const jersey = (id, t, px, gota = '#8fa6ff', color = '#fffdf2', mas = {}) => L.push({ id, t, px, gota, color, fam: '"Jersey 25"', w: 400, ...mas }), alegreya = (id, t, px, color = '#fff3d6', mas = {}) => L.push({ id, t, px, color, fam: '"Alegreya"', w: 600, it: true, ...mas });
// la leyenda
alegreya('ley1', 'Dice la leyenda', 92); alegreya('ley2', 'que quien encuentra la rana', 84); alegreya('ley3', 'aprueba.', 148, '#ffe2a0');
// el salto delante de la Luna
jersey('vue1', 'Ahora la rana', 150); jersey('vue2', 'tiene un juego.', 150); jersey('vue3', 'De Física.', 190, '#e8663a', '#ffd678');
// los cuatro modos
jersey('bar1', '288 cartas', 190); jersey('bar2', 'y todas se mueven.', 128, '#ffb84a');
jersey('exa1', '584 preguntas', 160); jersey('exa2', 'y una rana que te sopla.', 104, '#69c46a');
jersey('rul1', 'Una ruleta', 180); jersey('rul2', 'para picarte con tus amigos.', 88, '#ffb84a');
jersey('sal1', 'Un salto al día.', 150); jersey('sal2', 'Cuanto más raro,', 128, '#ffb84a'); jersey('sal3', 'más alto.', 170, '#ffb84a');
jersey('ele1', '48 personajes', 160); jersey('ele2', '48 poderes', 190, '#ff8a6b');
// el final
jersey('fin1', '¿Cuánta Física', 140); jersey('fin2', 'te cabe en la calavera?', 100, '#ffb84a'); jersey('fin3', 'Gratis, en tu navegador:', 70, '#8fa6ff');
// por dónde va pasando la rana: los mismos nombres y distancias que en el juego
[['Estación Espacial', '400 km'], ['La Luna', '384 400 km'], ['Saturno', '1400 millones de km'], ['Nebulosa de Orión', '1300 años luz'], ['Centro de la Vía Láctea', '26 700 años luz'], ['Andrómeda', '2,5 millones de años luz'], ['La luz más antigua', '46 000 millones de años luz']].forEach(([n, d], i) => { jersey(`hito${i}n`, n, 74, '#ffb84a', '#ffe9b0'); jersey(`hito${i}d`, d.replace(/(\d) (\d)/g, '$1\u202f$2'), i === 6 ? 78 : 92); });
// nombres de las cartas en grande: 54 × 16 casillas, a 20 píxeles
for (const [k, t] of [['pd', 'Péndulo doble'], ['kam', 'Sistema integrable'], ['lau', 'Serie de Laurent']]) L.push({ id: 'nombre-' + k, t, px: 150, color: '#fff6dc', fam: '"Jersey 25"', w: 400, caja: [1080, 320] });
(async () => {
  const TIPO = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png' }, S = http.createServer((q, r) => { const f = J + (q.url === '/' ? '/index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); await new Promise(z => S.listen(0, z));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 700 } }); await p.route(/cdnjs|googleapis|gstatic/, r => r.abort()); await p.goto(`http://localhost:${S.address().port}/`); fs.mkdirSync(dir, { recursive: true });
  await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); document.body.innerHTML = '<div id="r"></div>'; document.body.style.cssText = document.documentElement.style.cssText = 'margin:0;background:transparent !important'; const s = document.createElement('style'); s.textContent = 'html,body{background:transparent!important}body::before,body::after,html::before,html::after{display:none!important}'; document.head.append(s); });
  for (const x of L) {
    await p.evaluate(x => {
      const r = document.getElementById('r'), k = Math.round(x.px / 17), S = []; if (x.gota) { const o = '#0a0636'; for (let a = 0; a < 24; a++) S.push([Math.cos(a / 24 * 6.2832) * k, Math.sin(a / 24 * 6.2832) * k]); const g = Math.round(x.px / 13); r.innerHTML = ''; r.style.cssText = `position:absolute;left:60px;top:60px;white-space:nowrap;line-height:1;font:${x.it ? 'italic ' : ''}${x.w} ${x.px}px/1 ${x.fam};color:transparent`; const capa = (c, sh, dy) => { const d = document.createElement('div'); d.textContent = x.t; d.style.cssText = `position:${dy === 0 && c === x.color ? 'relative' : 'absolute'};left:0;top:${dy}px;color:${c};${sh ? 'text-shadow:' + S.map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px 0 ${o}`).join(',') : ''}`; r.append(d); }; capa(o, 1, g); capa(o, 1, 0); capa(x.gota, 0, g); capa(x.color, 0, 0); }
      else { r.innerHTML = ''; r.textContent = x.t; r.style.cssText = `position:absolute;left:60px;top:60px;white-space:nowrap;font:${x.it ? 'italic ' : ''}${x.w} ${x.px}px/1 ${x.fam};color:${x.color};${x.caja ? '' : 'text-shadow:0 0 34px rgb(255 190 90/.55),0 3px 0 rgb(30 10 40/.8)'}`; if (x.caja) r.style.cssText += `;left:0;top:0;width:${x.caja[0]}px;height:${x.caja[1]}px;display:flex;align-items:center;justify-content:center`; }
    }, x);
    const c = x.caja ? { x: 0, y: 0, width: x.caja[0], height: x.caja[1] } : await p.evaluate(() => { const r = document.getElementById('r').getBoundingClientRect(); return { x: 0, y: 0, width: Math.ceil(r.right + 60), height: Math.ceil(r.bottom + 60) }; });
    await p.screenshot({ path: path.join(dir, x.id + '.png'), omitBackground: true, clip: c }); if (c.width - 120 > 960) console.log('ANCHO', x.id, c.width - 120);
  }
  // la dirección, en tinta, con el sitio en el que acaba cada letra
  const dir_ = await p.evaluate(() => { const r = document.getElementById('r'); r.innerHTML = ''; r.textContent = 'eppursicroa.github.io'; r.style.cssText = 'position:absolute;left:60px;top:60px;white-space:nowrap;font:400 97px/1 "Jersey 25";color:#2a1b4e'; const t = r.firstChild, g = document.createRange(), x = []; for (let i = 0; i < t.length; i++) { g.setStart(t, i); g.setEnd(t, i + 1); x.push(g.getBoundingClientRect().right - 60); } return x; });
  await p.screenshot({ path: path.join(dir, 'dir.png'), omitBackground: true, clip: { x: 0, y: 0, width: Math.ceil(dir_[20]) + 120, height: 221 } }); fs.writeFileSync(path.join(dir, 'dir.json'), JSON.stringify({ x: dir_ })); console.log('la dirección mide', Math.round(dir_[20]));
  console.log(L.length + ' rótulos'); await b.close(); S.close();
})();
