// Los MP3, abiertos por el navegador: que cada pieza dure lo que dice VUELTA (sonido.js), que el bucle no tenga costura y que las tiras de efectos estén donde dice su tabla.
//   node sonido-archivos.js     hace falta después de exportar algo con ../fuente-sonido/exporta.py
const fs = require('fs');
const path = require('path');
const { JUEGO, corre, reparte } = require('./comun.js');

const codigo = fs.readFileSync(path.join(JUEGO, 'sonido.js'), 'utf8');
const VUELTA = Function(`return ${codigo.match(/VUELTA = (\{[^}]+\})/)[1]}`)();
const MARGEN = +codigo.match(/MARGEN = ([\d.]+)/)[1];
const TIRAS = JSON.parse(fs.readFileSync(path.join(JUEGO, 'sonido/efectos.json'), 'utf8'));

corre({}, async (W, ok) => {
  const p = await W.nueva(300, 300);
  await p.goto(W.u + 'sonido/efectos.json');
  await reparte(3, Object.entries(VUELTA), async ([k, dura]) => {
    const r = await p.evaluate(async ([k, dura, margen]) => {
      const hz = 48000;
      const b = await new OfflineAudioContext(2, hz, hz).decodeAudioData(await (await fetch(`/sonido/${k}.mp3`)).arrayBuffer());
      const x = b.getChannelData(0);
      const desde = Math.round(margen * hz);
      const n = Math.round(dura * hz);
      // lo que viene después del final del bucle tiene que ser igual que lo que suena al volver al principio
      let dif = 0;
      let todo = 0;
      for (let i = 0; i < 0.12 * hz; i++) {
        dif += (x[desde + i] - x[desde + n + i]) ** 2;
        todo += x[desde + i] ** 2;
      }
      return { mide: b.duration, costura: 10 * Math.log10(dif / todo), pico: x.reduce((a, v) => Math.max(a, Math.abs(v)), 0) };
    }, [k, dura, MARGEN]);
    const mal = [];
    if (r.mide < dura + 2 * MARGEN || r.mide > dura + 1) mal.push(`el archivo mide ${r.mide.toFixed(2)} s, y la vuelta ${dura} s`);
    if (r.costura > -20) mal.push('se nota la costura');
    if (r.pico > 1) mal.push(`satura (${r.pico.toFixed(2)})`);
    ok(!mal.length, `${k}: ${dura} s, y la costura queda a ${r.costura.toFixed(0)} dB`, mal);
  });
  await reparte(3, Object.entries(TIRAS), async ([k, T]) => {
    const r = await p.evaluate(async ([k, T]) => {
      const hz = 48000;
      const b = await new OfflineAudioContext(2, hz, hz).decodeAudioData(await (await fetch(`/sonido/${k}.mp3`)).arrayBuffer());
      const x = b.getChannelData(0);
      const y = b.getChannelData(1 % b.numberOfChannels);
      // la marca del principio, a 50 ms: de ella sale cuánto se retrasa el navegador al abrir la tira
      const n = hz * 0.2;
      let m = 0;
      for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(x[i]));
      let i = 0;
      while (i < n && Math.abs(x[i]) < m / 2) i++;
      const mudos = Object.entries(T).filter(([, [a, d]]) => {
        let v = 0;
        for (let j = Math.round(a * hz); j < Math.min(x.length, (a + d) * hz); j += 3) v = Math.max(v, Math.abs(x[j]), Math.abs(y[j]));
        return v < 0.02;
      });
      const fuera = Object.entries(T).filter(([, [a, d]]) => a + d > b.duration + 0.05);
      return { marca: i / hz, m, mudos: mudos.map(x => x[0]), fuera: fuera.map(x => x[0]) };
    }, [k, T]);
    const mal = [...r.mudos.map(x => `«${x}» no suena a nada`), ...r.fuera.map(x => `«${x}» se sale del archivo`)];
    if (r.m < 0.1 || Math.abs(r.marca - 0.05) > 0.06) mal.push(`la marca está a ${(r.marca * 1000).toFixed(0)} ms`);
    ok(!mal.length, `tira «${k}», con ${Object.keys(T).length} sonidos`, mal);
  });
});
