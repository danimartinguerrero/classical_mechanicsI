// Las páginas y sus rutas: #baraja, #mecanica, #mecanica-14, #examen, #ruleta, #salto, #duelo, #elenco, #cielo, #evento, #biblioteca, #biblioteca-cielo, #perfil. Con #partida=… llega una partida de otro aparato, y con #duelo=…, un reto o su resultado. El paso de una a otra es un fundido corto.
const PAGS = { portada: Portada, casa: Baraja.mazos, seccion: Baraja.tablero, examen: typeof Examen === 'undefined' ? null : Examen, ruleta: typeof Ruleta === 'undefined' ? null : Ruleta, salto: typeof Salto === 'undefined' ? null : Salto, duelo: typeof Duelo === 'undefined' ? null : Duelo, elenco: typeof Elenco === 'undefined' ? null : Elenco, cielo: Cielo, evento: Eventos, biblioteca: Biblioteca, libro: Biblioteca.Libro, perfil: Perfil };
const TITULOS = { casa: 'La baraja', examen: 'El examen', ruleta: 'La ruleta', salto: 'El gran salto', duelo: 'El duelo', elenco: 'Elige personaje', cielo: 'El cielo de Salamanca', biblioteca: 'La biblioteca', get evento() { return Eventos.titulo(); }, perfil: 'Tu perfil' };
let pag = null, turno = 0;
const ve = h => { if (location.hash === h) ruta(); else location.hash = h; };
const REMATE = 'Será el golpe final, si ganas el duelo.';
const miSabio = () => { const s = SABIOS[G.sab], q = PODERES[G.sab]; document.querySelectorAll('.conquien').forEach(a => { a.innerHTML = `${Arte.ficha(G.sab)}<span><b>${q.n}</b><small>${esc(q[a.dataset.q] || REMATE)}</small></span>${Icono('cambia', 2)}`; a.style.setProperty('--c', Elenco.claro(q.c)); a.setAttribute('aria-label', `Juegas con ${s.n}. ${q.n}: ${q[a.dataset.q] || REMATE} Cambiar de personaje`); }); $('miNombre').innerHTML = s.corto + Icono('cambia', 1.5); $('miSabio').setAttribute('aria-label', `Juegas con ${s.n}. Cambiar de personaje`); juega(); };
async function ruta() {
  if (location.hash.startsWith('#partida=')) { const s = location.hash; history.replaceState(null, '', '#perfil'); await ruta(); if (!await Perfil.llega(s)) $('peAviso').textContent = 'Ese enlace no lleva ninguna partida, o se ha cortado al copiarlo.'; return; }
  if (location.hash.startsWith('#duelo=')) { const s = location.hash; history.replaceState(null, '', '#duelo'); await ruta(); return Duelo.llega(s); }
  const h = decodeURIComponent(location.hash.slice(1)), b = BARAJAS.find(b => h === b.id || (h.startsWith(b.id + '-') && /^\d+$/.test(h.slice(b.id.length + 1)))), i = b && h !== b.id ? +h.slice(b.id.length + 1) - 1 : null, li = h.startsWith('biblioteca-') ? LIBROS.find(l => l.id === h.slice(11)) : null, id = b ? 'seccion' : li ? 'libro' : h === 'baraja' ? 'casa' : PAGS[h] && !['seccion', 'casa', 'libro'].includes(h) ? h : 'portada', n = ++turno, misma = pag === id && (id !== 'seccion' || Baraja.sec === b.id) && (!li || Biblioteca.Libro.id === li.id);
  if (misma) { $(pag).getAnimations().forEach(a => { if (a.effect.getTiming().fill === 'forwards') a.cancel(); }); if (b) Baraja.carta(i); return; }   // si se vuelve antes de haber salido, se deshace el fundido
  const v = pag && $(pag), z = $(id); if (v && !calma.matches) await v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}); if (n !== turno) return;
  if (pag) { PAGS[pag].sale(); juega(); v.hidden = true; v.getAnimations().forEach(a => a.cancel()); } pag = id; Sonido.lugar(id); z.hidden = false; scrollTo(0, 0); if (li) Biblioteca.Libro.id = li.id; document.title = b || li ? `${(b || li).n} · Eppur si croa` : TITULOS[id] ? `${TITULOS[id]} · Eppur si croa` : 'Eppur si croa';
  Pincel.todo(z); PAGS[id].entra(b?.id || li?.id); if (!calma.matches) z.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  if (v) z.querySelector('h1')?.focus({ preventScroll: true }); if (b && i !== null) Baraja.carta(i);
}
function empieza(d) {
  recupera(d && d.G); Cielo.alDia(); Eventos.alDia(); Biblioteca.alDia(); Duelo.alEmpezar(); miSabio(); Arte.vive(); $('cuadro').onclick = Portada.toca; $('miSabio').onmouseenter = () => Portada.sobre(true); $('miSabio').onmouseleave = () => Portada.sobre(false); document.body.style.backgroundImage = Pincel.pano('#0b1033', 1.2); addEventListener('hashchange', ruta); ruta();
}
window.claude?.hot?.snapshot?.(() => ({ G }));
if (window.claude?.hot?.ready) window.claude.hot.ready(empieza); else empieza(window.claude?.hot?.data);
