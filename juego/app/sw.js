// Guarda el juego en el móvil para que abra sin conexión. La versión y la huella de cada archivo las escribe app/monta.py.
// Cada versión va en su caja: la página usa siempre los archivos de una sola, y lo que no ha cambiado no se vuelve a bajar.
const V = '__VERSION__', BASE = __BASE__, SONIDO = __SONIDO__, TODO = { ...BASE, ...SONIDO }, CAJA = 'croa-' + V;
const dir = f => new URL(f === 'index.html' ? './' : f, self.registration.scope).href;
async function baja(f) {
  const h = f === 'index.html' ? {} : { integrity: 'sha256-' + TODO[f] };                   // si lo que llega no es exactamente lo que toca, no se guarda
  for (const [u, cache] of [[dir(f), 'default'], [dir(f) + '?v=' + V, 'reload']]) try {
    const r = await fetch(u, { ...h, cache }); if (r.ok && (f !== 'index.html' || (await r.clone().text()).includes(V))) return r.redirected ? new Response(r.body, { headers: r.headers }) : r;
  } catch { /* se intenta otra vez, sin pasar por la copia del navegador */ }
  throw new Error('No se ha podido guardar ' + f);
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CAJA), viejas = await Promise.all((await caches.keys()).filter(k => k.startsWith('croa-') && k !== CAJA).map(async k => { const z = await caches.open(k), i = await z.match(dir('huellas')); return [z, i ? await i.json() : {}]; }));
  const guarda = async f => { for (const [z, h] of viejas) if (h[f] === TODO[f]) { const x = await z.match(dir(f)); if (x) return c.put(dir(f), x); } if (f in BASE) await c.put(dir(f), await baja(f)); };       // los sonidos se guardan al oírlos
  const L = Object.keys(TODO); await Promise.all(Array.from({ length: 6 }, async () => { while (L.length) await guarda(L.shift()); })); await c.put(dir('huellas'), new Response(JSON.stringify(TODO)));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('croa-') && k !== CAJA) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => {
  if (e.data === 'pasa') e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => L.filter(c => c.url.startsWith(self.registration.scope)).length < 2 && self.skipWaiting()));   // con otra pestaña abierta se espera: puede estar en plena partida
  if (e.data === 'todo') e.waitUntil((async () => { const c = await caches.open(CAJA); for (const f in SONIDO) if (!await c.match(dir(f))) await baja(f).then(r => c.put(dir(f), r)).catch(() => {}); })());   // instalada, también la música
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), s = new URL(self.registration.scope); if (r.method !== 'GET' || u.origin !== s.origin || !u.pathname.startsWith(s.pathname)) return;
  const f = decodeURIComponent(u.pathname.slice(s.pathname.length)) || 'index.html'; if (!(f in TODO) || r.mode === 'navigate' && f !== 'index.html') return;
  e.respondWith((async () => { const c = await caches.open(CAJA), x = await c.match(dir(f)); if (x) return x; const y = await fetch(r); if (y.status === 200) e.waitUntil(c.put(dir(f), y.clone())); return y; })());
});
