// El sonido: una pieza en bucle por lugar y los efectos por encima. Nada suena hasta el primer toque y, callado, no se descarga nada.
// La música y los efectos los compone fuente-sonido/; aquí solo se cargan, se mezclan y se callan.
const Sonido = (() => {
  const VUELTA = { portada: 64, baraja: 64, examen: 60, ruleta: 60, salto: 64, elenco: 48, duelo: 60, biblioteca: 64 }, MARGEN = .1;            // segundos de cada bucle; el archivo trae un poco más por cada lado, para que la costura no se note
  const DE = { casa: 'baraja', seccion: 'baraja', cielo: 'elenco', perfil: 'elenco', evento: 'elenco', libro: 'biblioteca' }, HZ = 48000;
  // a cuánto baja la música mientras suena un efecto largo, y durante cuántos segundos
  const CEDE = { salta: [.42, 3.4], cae0: [.6, 1.1], cae1: [.55, 1.3], cae2: [.45, 1.9], cae3: [.38, 2.6], cae4: [.28, 3.6], nada: [.5, 1.6], cumbre: [.1, 4.5], vitor: [.06, 4.8], aprueba: [.08, 3.1], suspende: [.08, 3.6], victoria: [.05, 5.4], rayo: [.5, 1.5], para: [.6, .9], rana: [.6, 1.3], despierta: [.5, 1.2],
    poder: [.14, 3.1], abismo: [.35, 2.2], cadena: [.4, 1.6], cristal: [.45, .9], viento: [.45, 1.6], zumbe: [.45, 1.6], hielo: [.45, 1.6], vapor: [.45, 1.8], brasa: [.45, 1.8], polvo: [.5, 1.6], contador: [.45, 1.8], granos: [.5, 1.5], mecanismo: [.45, 1.9], destello: [.6, .7], listo: [.7, .7], pide: [.6, 1.4], manivela: [.55, 1.6], desvela: [.2, 2.7], prisma: [.45, 2.2], eclipse: [.3, 4.2], brote: [.12, 2.6], dinamo: [.2, 3.2], zambulle: [.5, 1.2],
    carga: [.6, .8], golpe3: [.6, .8], golpe4: [.3, 1.9], choca: [.75, .5], vuela: [.4, 1.1], chapuzon: [.35, 1.5], campana: [.55, 1.6],
    sobre: [.7, .8], lacre: [.5, 1.2], solapa: [.6, 1.4], lunar: [.5, 1.2], anual: [.28, 2], secular: [.1, 3.4], crece: [.35, 1.3], estante: [.5, 1.3] };
  const CADA = { taco: .02, tecla: .04, silba: .1, estalla: .1, rayo: 2.2, madera: .05 }, MUDO = { para() {} };                  // lo mínimo entre dos iguales
  let ctx = null, N = {}, tabla = null, quiero = 'portada', voz = null, pos = {}, falla = false, fin = 0, hondo = 1, espera = null, abriendo = null, callando = 0, leyendo = false, antes = {};
  const crudo = {}, pcm = {}, desvio = {}, largos = new Set(); let avisa = null;
  const quiere = () => G.sonido !== false, suena = () => !!ctx && ctx.state === 'running' && quiere() && !falla, va = (p, v, t, k) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, k); };

  // ---- traer y abrir los archivos
  const trae = f => crudo[f] ??= fetch(`sonido/${f}`).then(r => { if (!r.ok) throw new Error(`sonido/${f}: ${r.status}`); return f.endsWith('.json') ? r.json() : r.arrayBuffer(); }).catch(e => { delete crudo[f]; throw e; });
  const abre = async (f, c) => c.decodeAudioData((await trae(f + '.mp3')).slice(0));                                 // la copia comprimida se queda: pesa poco y abrirla otra vez cuesta décimas
  // los efectos van en tiras: la de siempre se abre sin esperar al primer toque, para que ese toque ya suene; la de los poderes y las de los personajes (de doce en doce), solo mientras hacen falta.
  // Una marca al principio de cada tira dice cuánto se ha retrasado el navegador al descodificar
  const donde_ = {}, indice = async () => { if (!tabla) { tabla = await trae('efectos.json'); for (const f in tabla) for (const n in tabla[f]) donde_[n] = f; } return tabla; };
  function tira(f) {
    return pcm[f] ??= (async () => {
      await indice(); const b = await abre(f, new OfflineAudioContext(2, 1, HZ)), x = b.getChannelData(0), n = round(b.sampleRate * .2); let m = 0, i = 0; for (let j = 0; j < n; j++) m = max(m, abs(x[j])); while (i < n && abs(x[i]) < m / 2) i++;
      desvio[f] = i / b.sampleRate - .05; if (pcm[f]) { pcm[f].b = b; despacha(); }
    })().catch(e => { delete pcm[f]; throw e; });
  }

  // ---- la mesa de mezclas: música → cede ante los efectos → se aleja al leer ┐
  //                                                                  efectos ┴→ volumen → techo blando → altavoz
  function monta() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); try { navigator.audioSession.type = 'ambient'; } catch { /* solo existe en iOS: respeta el modo silencio y no corta lo que ya esté sonando */ }
    const nudo = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, C = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const u = (i / 2048 - 1) * 2, a = abs(u); C[i] = sign(u) * (a < .8 ? a : .8 + .2 * Math.tanh((a - .8) / .2)); }
    N = { musica: nudo(1), lejos: nudo(1), filtro: ctx.createBiquadFilter(), efectos: nudo(1), maestro: nudo(0), antes: nudo(.5), techo: ctx.createWaveShaper() }; N.filtro.type = 'lowpass'; N.filtro.frequency.value = 19000; N.filtro.Q.value = .4; N.techo.curve = C;
    N.musica.connect(N.lejos).connect(N.filtro).connect(N.maestro); N.efectos.connect(N.maestro); N.maestro.connect(N.antes).connect(N.techo).connect(ctx.destination); ctx.onstatechange = () => { rotula(); despacha(); }; if (leyendo) baja(true);
  }

  // ---- la música de cada lugar
  async function entra() {
    const k = quiero; if (voz?.k === k || abriendo === k) return; abriendo = k; let b = null; try { b = await abre(k, ctx); } catch { if (!voz && quiero === k) { falla = true; rotula(); } } if (abriendo === k) abriendo = null; if (!b || quiero !== k || voz?.k === k || !quiere()) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(), v = voz, de = pos[k] || 0; s.buffer = b; s.loop = true; s.loopStart = MARGEN; s.loopEnd = MARGEN + VUELTA[k]; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t, v ? .6 : .9); s.connect(g).connect(N.musica); s.start(t, MARGEN + de); voz = { k, s, g, t: t - de };
    if (v) { pos[v.k] = max(0, donde(v) - 1.2); va(v.g.gain, 0, t, .42); v.s.stop(t + 3.2); v.s.onended = () => v.g.disconnect(); }
  }
  const donde = v => (ctx.currentTime - v.t) % VUELTA[v.k];
  let sitio = 'portada';
  function lugar(id) {
    sitio = id; quiero = DE[id] || id; for (const x of largos) x.para(.4); if (leyendo) baja(false); guardarropa(id); if (!quiere()) { if (voz && voz.k !== quiero) { pos[voz.k] = donde(voz); voz.s.stop(); voz.g.disconnect(); voz = null; } return; }
    if (ctx) entra(); else if (listo) trae(quiero + '.mp3').catch(() => {});
  }
  // qué personajes hacen falta en cada sitio: los que se tienen al elegir, en un juego los que juegan y en la máquina el que va a salir. Los demás se sueltan, que abiertos ocupan mucho
  let hoy = []; const MAQUINA = id => id === 'cielo' || id === 'evento', LIBRO = id => id === 'biblioteca' || id === 'libro';
  async function guardarropa(id, ids) {
    hoy = id === 'elenco' ? Object.keys(SABIOS).filter(Cielo.tiene) : MAQUINA(id) ? ids || [] : ['examen', 'ruleta', 'salto', 'duelo'].includes(id) ? ids || [quien()] : []; if (!quiere() || !ctx && !listo) return; const L = hoy; let T; try { T = await indice(); } catch { return; } if (L !== hoy) return;
    const Q = LIBRO(id) ? ['laminas'] : hoy.length || MAQUINA(id) ? [...MAQUINA(id) ? ['cielo'] : id === 'duelo' ? ['golpes'] : [], 'poderes', ...new Set(hoy.map(k => donde_[k]))] : []; for (const f in T) if (f !== 'efectos' && !Q.includes(f)) delete pcm[f]; const mio = donde_[quien()]; if (!MAQUINA(id)) Q.sort((a, b) => (b === mio) - (a === mio)); for (const f of Q) { if (L !== hoy) return; await tira(f).catch(() => {}); }
  }
  const baja = si => { leyendo = si; if (!ctx) return; const t = ctx.currentTime; va(N.lejos.gain, si ? .6 : 1, t, si ? .2 : .4); va(N.filtro.frequency, si ? 1500 : 19000, t, si ? .16 : .5); };   // con una carta en la mano, la música se oye como desde otra sala
  function cede(x, d) { const t = ctx.currentTime, p = N.musica.gain; hondo = t < fin ? min(hondo, x) : x; fin = max(fin, t + d); va(p, hondo, t, .07); p.setTargetAtTime(1, fin, .8); }

  // ---- los efectos. o = { vol, tono, desde, dura, pan, en: segundos hasta que suena, espera: milisegundos de paciencia }; devuelve algo que se puede parar. Si el sonido está arrancando, el último aguarda un momento
  function toca(n, o = {}) {
    if (!ctx || !quiere() || falla || document.hidden) return MUDO; const f = donde_[n], b = pcm[f]?.b, t = ctx.currentTime + (o.en || 0); if (tabla && !f) return MUDO; if (!b || !suena()) { espera = { n, o, h: performance.now() + (o.espera || 450) }; if (!b) indice().then(() => donde_[n] && tira(donde_[n])).catch(() => {}); return MUDO; }
    if (t - (antes[n] ?? -9) < (CADA[n] || 0) ) return MUDO; antes[n] = t; const [a, d] = tabla[f][n], { vol = 1, tono = 1, desde = 0, pan = 0 } = o, l = min(o.dura ?? 99, d - desde), s = ctx.createBufferSource(), g = ctx.createGain(), p = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    s.buffer = b; s.playbackRate.value = tono; g.gain.setValueAtTime(desde ? 0 : vol, t); if (desde) g.gain.linearRampToValueAtTime(vol, t + .012); if (o.dura) g.gain.setTargetAtTime(0, t + max(.02, l / tono - .14), .04);
    if (p) { p.pan.value = lim(pan, -1, 1); s.connect(g).connect(p).connect(N.efectos); } else s.connect(g).connect(N.efectos); s.start(t, a + desvio[f] + desde, l);
    const x = { para(q = .2) { largos.delete(x); const z = ctx.currentTime; va(g.gain, 0, z, q / 3); try { s.stop(z + q * 2); } catch { /* ya había acabado */ } } }; if (l > 1.2) largos.add(x); s.onended = () => { largos.delete(x); (p || g).disconnect(); };
    if (CEDE[n]) cede(...CEDE[n]); else if (SABIOS[n]) cede(.45, d * .8); return x;
  }

  function despacha() { const e = espera; if (!e || !suena() || !pcm[donde_[e.n]]?.b) return; espera = null; if (performance.now() < e.h) toca(e.n, e.o); }

  // ---- encender y apagar. El navegador solo deja empezar dentro de un toque o una tecla
  function arranca() {
    if (!ctx) try { monta(); } catch { ctx = null; falla = true; return rotula(); }
    falla = false; clearTimeout(callando); ctx.resume().catch(() => {}); va(N.maestro.gain, 1, ctx.currentTime, .06); entra(); tira('efectos').then(() => guardarropa(sitio, hoy.length ? hoy : null)).catch(() => {}); rotula();
  }
  function alterna() {
    if (suena()) { G.sonido = false; graba(); va(N.maestro.gain, 0, ctx.currentTime, .05); callando = setTimeout(() => { if (!quiere()) ctx.suspend(); }, 320); return rotula(); }
    G.sonido = true; graba(); arranca(); toca('despierta', { espera: 2500 });
  }
  const gesto = e => { if (!quiere() || ctx?.state === 'running' || document.hidden || e.target.closest?.('[data-son]') || navigator.userActivation?.isActive === false) return; arranca(); };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, gesto, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (quiere()) ctx.resume().catch(() => {}); });

  // ---- los botones: uno en cada cabecera, otro en la carta y el gramófono de la portada. Enseñan lo que pasa de verdad, no lo que se ha elegido
  const boton = () => { const b = crea('button', 'losa cuadra son', '<span></span>'); b.dataset.p = 'losa:noche'; b.dataset.son = ''; return b; };
  document.querySelectorAll('.alto').forEach(h => h.insertBefore(boton(), h.querySelector('.yo'))); $('cierra').before(boton());
  let era = null; const rotula = () => { const si = suena(); if (si === era) return; era = si; document.querySelectorAll('[data-son]').forEach(b => { b.setAttribute('aria-label', b.title = si ? 'Quitar el sonido' : 'Poner el sonido'); const s = b.querySelector('span'); if (s) s.innerHTML = Icono(si ? 'son' : 'mudo'); }); avisa?.(); };
  document.querySelectorAll('[data-son]').forEach(b => { b.onclick = alterna; }); rotula();
  // con la página ya pintada, se adelanta lo que hará falta en el primer toque
  let listo = false; const adelanta = () => { listo = true; if (quiere() && !navigator.connection?.saveData) { trae(quiero + '.mp3').catch(() => {}); tira('efectos').catch(() => {}); } }, reposo = () => window.requestIdleCallback ? requestIdleCallback(adelanta, { timeout: 2500 }) : setTimeout(adelanta, 900);
  if (document.readyState === 'complete') reposo(); else addEventListener('load', reposo);
  return { lugar, toca, baja, // los que van a jugar; sin nadie, todos
    prepara: (...ids) => { guardarropa(!ids.length ? 'elenco' : ['duelo', 'cielo', 'evento'].includes(sitio) ? sitio : 'examen', ids); }, get suena() { return suena(); }, set alCambiar(f) { avisa = f; } };
})();
