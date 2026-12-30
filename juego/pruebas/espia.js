// Para probar el sonido sin oírlo. `espia` se mete en la página antes que el juego y apunta en ESPIA.L todo lo que se lanza:
//   ['toca', nombre, ms, opciones]            una llamada a Sonido.toca
//   ['efecto' | 'bucle', desde, dura, ms, …]  lo que de verdad llega a sonar; el último número es lo que mide su archivo
//   ['para', cuál, ms]                        lo que se corta
// Con ESPIA.graba = true guarda además lo que sale por el altavoz, y `graba` lo escribe en un .wav
const fs = require('fs');
const path = require('path');

exports.espia = () => {
  const S = (window.ESPIA = { ctx: null, L: [], graba: false, B: [] });
  if (!window.AudioContext) return;
  const A = window.AudioContext;
  window.AudioContext = class extends A {
    constructor(...a) {
      super(...a);
      S.ctx = this;
    }
  };
  const { start, stop } = AudioBufferSourceNode.prototype;
  const { connect } = AudioNode.prototype;
  AudioBufferSourceNode.prototype.start = function (t, d, l) {
    this.cual = S.L.length;
    S.L.push([this.loop ? 'bucle' : 'efecto', +(d ?? 0).toFixed(3), +(l ?? 0).toFixed(3), performance.now(), +t.toFixed(3), this.loop ? [this.loopStart, this.loopEnd] : this.playbackRate.value, +this.buffer.duration.toFixed(2)]);
    return start.apply(this, arguments);
  };
  AudioBufferSourceNode.prototype.stop = function () {
    S.L.push(['para', this.cual, performance.now()]);
    return stop.apply(this, arguments);
  };
  AudioNode.prototype.connect = function (a, ...r) {
    const z = connect.call(this, a, ...r);
    if (S.graba && a instanceof AudioDestinationNode && !S.nodo) {
      const c = this.context;
      const oye = `registerProcessor('oye', class extends AudioWorkletProcessor { process([x]) { this.port.postMessage([0, 1].map(k => (x[k] || x[0] || new Float32Array(128)).slice())); return true; } })`;
      S.nodo = c.audioWorklet.addModule(URL.createObjectURL(new Blob([oye], { type: 'text/javascript' }))).then(() => {
        const o = new AudioWorkletNode(c, 'oye', { outputChannelCount: [2] });
        const g = new GainNode(c, { gain: 0 });
        o.port.onmessage = e => S.B.push(e.data);
        connect.call(this, o);
        connect.call(o, g);
        connect.call(g, c.destination);
      });
    }
    return z;
  };
  S.saca = () => {
    const o = new Int16Array(S.B.length * 256);
    let j = 0;
    for (const [i, d] of S.B) for (let k = 0; k < 128; k++) for (const x of [i[k], d[k]]) o[j++] = Math.max(-1, Math.min(1, x)) * 32767;
    const u = new Uint8Array(o.buffer);
    let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return [S.ctx.sampleRate, btoa(s)];
  };
  addEventListener('load', () => {
    if (typeof Sonido === 'undefined') return;
    const toca = Sonido.toca;
    Sonido.toca = (n, q) => {
      S.L.push(['toca', n, performance.now(), q || {}]);
      return toca(n, q);
    };
  });
};

// GRABA=carpeta guarda un .wav de cada caso
exports.graba = async (p, nombre) => {
  if (!process.env.GRABA) return;
  const [hz, pcm] = await p.evaluate(() => ESPIA.saca());
  const b = Buffer.from(pcm, 'base64');
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + b.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(hz, 24);
  h.writeUInt32LE(hz * 4, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(b.length, 40);
  fs.mkdirSync(process.env.GRABA, { recursive: true });
  fs.writeFileSync(path.join(process.env.GRABA, nombre + '.wav'), Buffer.concat([h, b]));
};
