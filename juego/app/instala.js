// Llevarse el juego: lo guarda para jugar sin conexión, lo pone al día sin interrumpir y enseña a instalarlo como app.
// Solo va en la versión con dirección propia, la que monta app/monta.py.
const Instala = (() => {
  const UA = navigator.userAgent, manzana = /iP(hone|od|ad)/.test(UA) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, android = /Android/.test(UA);
  const dentro = /; wv\)|FBA[NV]|Instagram|Twitter|musical_ly|Bytedance|TikTok|Snapchat|LinkedInApp/i.test(UA) || manzana && !/Safari\//.test(UA);       // abierta dentro de otra app, que no deja instalar nada
  let puesta = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia(`(display-mode: ${m})`).matches), pide = null;
  const ofrece = () => !puesta && (!!pide || manzana || android);

  // ---- la maquinita de la portada: junto al gramófono, con la rana en la pantalla y, de vez en cuando, la flecha de descarga
  for (let k = 0; k < 4; k++) PZ['maquinita' + k] = ['maquinita', k * 18, 0, 17, 23];
  const boton = crea('button'); boton.id = 'maquinita'; boton.hidden = true; boton.setAttribute('aria-label', 'Instalar Eppur si croa como app'); boton.onclick = () => abre(); $('gramola').after(boton);
  function pon(P, E) {
    boton.hidden = !ofrece(); if (boton.hidden) return null; const x = round((P.gra[0] + 34 + P.sab[0] + 14) / 2 - 8.5), y = P.gra[1] + 11;                     // entre el gramófono y el personaje, con los pies en el mismo suelo
    const a = max(44, round(23 * E)), h = max(44, round(27 * E)); boton.style.cssText = `left:${round((x + 8.5) * E - a / 2)}px;top:${round((y + 11.5) * E - h / 2)}px;width:${a}px;height:${h}px`; return [x, y];
  }
  function pinta(g, [x, y], t) {
    const u = (t + 1.5) % 6.4, k = u > 4.6 ? 3 : u % 2.9 < .13 ? 1 : u > 2 && u < 2.7 ? 2 : 0; g.fillStyle = `rgba(196,232,134,${.07 + .04 * sin(t * 2.1)})`; g.fillRect(x - 3, y + 1, 23, 13); g.fillRect(x - 1, y - 1, 19, 17); Arte.pon(g, 'maquinita' + k, x, y);
  }
  const mira = () => { if (typeof pag !== 'undefined' && pag === 'portada') Portada.recoloca(); }; if (!puesta) Arte.carga('maquinita').then(mira);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pide = e; mira(); });
  addEventListener('appinstalled', () => { puesta = true; pide = null; cierra(); mira(); guardaTodo(); });

  // ---- cómo se instala. Si el navegador sabe hacerlo solo, se le pide; si no, se cuentan los pasos
  const caja = crea('dialog'); caja.id = 'instala'; caja.setAttribute('aria-labelledby', 'inTitulo'); document.body.append(caja);
  const pasos = () => dentro ? [`Estás dentro de otra app y desde aquí no se puede. Abre su menú ${Icono(manzana ? 'puntos' : 'menu', 2)} y elige abrirla en ${manzana ? 'Safari' : 'el navegador'}, o copia el enlace y pégalo allí.`, 'Cuando estés allí, vuelve a tocar la maquinita y te digo cómo seguir.']
    : manzana ? [`Toca «Compartir» ${Icono('comparte', 2)} en la barra del navegador. Si no lo ves, está dentro de ${Icono('puntos', 2)}.`, `Baja un poco y elige «Añadir a pantalla de inicio» ${Icono('suma', 2)}.`, 'Toca «Añadir», arriba a la derecha.']
      : [`Abre el menú del navegador ${Icono('menu', 2)}.`, 'Elige «Instalar aplicación» o «Añadir a pantalla de inicio».', 'Confirma y ya la tienes.'];
  async function abre() {
    if (pide) { const p = pide; pide = null; p.prompt(); const { outcome } = await p.userChoice.catch(() => ({})); if (outcome === 'accepted') puesta = true; mira(); return; }
    caja.innerHTML = `<div class="hoja" data-p="noche:viva"><header><img src="icono/180.png" alt="" width="180" height="180"><h2 id="inTitulo" tabindex="-1" autofocus>Llévate la rana</h2><button type="button" class="losa cuadra" data-p="losa:noche" aria-label="Cerrar">${Icono('no')}</button></header><p>Se queda entre tus apps y se abre como una más: a pantalla completa y también sin conexión.</p><ol>${pasos().map(p => `<li><span>${p}</span></li>`).join('')}</ol>${dentro ? '<button type="button" class="losa" data-p="losa:elegida" id="inCopia"><span class="tx">Copiar el enlace</span></button><textarea readonly hidden rows="2" aria-label="Enlace del juego"></textarea>' : manzana ? '<p class="nota">La app guarda la partida aparte de la del navegador. Si ya has jugado aquí, copia tu enlace en el perfil y pégalo en el de la app.</p>' : ''}</div>`;
    const c = caja.querySelector('#inCopia'); if (c) c.onclick = () => copia(ENLACE, c, caja.querySelector('textarea')); caja.querySelector('.cuadra').onclick = cierra;
    caja.showModal(); if (!calma.matches) caja.firstElementChild.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' }); Pincel.todo(caja); Sonido.baja(true);
  }
  function cierra() { if (caja.open) caja.close(); }
  caja.addEventListener('close', () => Sonido.baja(false)); caja.addEventListener('click', e => { if (e.target === caja) cierra(); });
  // al acabar el salto del día, que es cuando apetece tenerla a mano
  function invita(p) { $('saInstala')?.remove(); if (!ofrece() || p.hidden) return; const b = crea('button', 'plano', 'Llévate la rana a tu pantalla de inicio'); b.id = 'saInstala'; b.onclick = () => abre(); p.after(b); }

  // ---- sin conexión y al día. La versión nueva se baja por detrás y solo se cambia cuando la portada está fuera de la vista, para no cortar ninguna partida
  const SW = navigator.serviceWorker, tenia = !!SW?.controller; let reg = null, recarga = false, ultima = Date.now();
  const guardaTodo = () => SW?.ready.then(r => r.active?.postMessage('todo')).catch(() => {}), alDia = () => { if (reg?.waiting && tenia && pag === 'portada' && !arriba()) reg.waiting.postMessage('pasa'); };
  if (SW && isSecureContext) {
    addEventListener('load', () => setTimeout(async () => { try { reg = await SW.register('sw.js'); } catch { return; } if (performance.now() < 9000 && !navigator.userActivation?.hasBeenActive) alDia(); if (puesta) { guardaTodo(); navigator.storage?.persist?.().catch(() => {}); } }, 1200));
    SW.addEventListener('controllerchange', () => { if (tenia && !recarga) { recarga = true; location.reload(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) alDia(); else if (Date.now() - ultima > 36e5) { ultima = Date.now(); reg?.update().catch(() => {}); } });
  }
  return { pon, pinta, invita, abre, get ofrece() { return ofrece(); } };
})();
