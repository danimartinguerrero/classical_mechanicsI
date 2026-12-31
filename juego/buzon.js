// El buzón del duelo: por aquí le llega a quien reta la parte de su rival, sin que nadie tenga que mandársela.
// Es una base de datos de Firestore (Google) que solo guarda sobres cerrados: la dirección y la llave salen del propio reto, así que solo puede abrirlos quien tenga el enlace. Al recogerlos se borran.
// Si no hay buzón, no hay conexión o el navegador no deja, no pasa nada: el resultado se puede mandar en un enlace, como siempre. Cómo se monta: app/buzon/LEEME.md
const Buzon = (() => {
  const _ = { caja: '', api: 'https://firestore.googleapis.com/v1', sitio: /^eppursicroa\.github\.io$/ };     // caja: el identificador del proyecto. No es un secreto; lo que protege son las reglas
  const hay = () => !!_.caja && _.sitio.test(location.hostname) && !!self.crypto?.subtle;
  const letras = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x & 31]).join('');
  const lleva = (t, o = {}) => fetch(`${_.api}/projects/${_.caja}/databases/(default)/documents/duelos/${t}`, { ...o, referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout?.(9000) });
  // del reto salen la dirección (20 bytes de un resumen) y la llave (otro resumen distinto)
  async function claves(d) {
    const t = JSON.stringify([d.i, d.L, d.A.n, d.A.s, d.A.r]), h = async p => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p + t)));
    return [Array.from((await h('buzón ')).slice(0, 20), x => x.toString(16).padStart(2, '0')).join(''), await crypto.subtle.importKey('raw', await h('llave '), 'AES-GCM', false, ['encrypt', 'decrypt'])];
  }
  return {
    hay, letras, _,
    // deja la parte de B. x es el nombre del sobre, siempre el mismo para un duelo: si se manda dos veces, llega una
    async deja(d, x) {
      if (!hay()) return false;
      try { const [id, llave] = await claves(d), iv = crypto.getRandomValues(new Uint8Array(12)), s = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, new TextEncoder().encode(JSON.stringify([d.B.n, d.B.s, d.B.r])))), r = await lleva(`${id}/r?documentId=${x}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields: { c: { stringValue: Paquete.pon64(new Uint8Array([...iv, ...s])) } } }) }); return r.ok || r.status === 409; } catch { return false; }
    },
    // lo que haya llegado para un reto: [{ x: el sobre, b: [nombre, personaje, respuestas] }]. Lo de dentro lo revisa quien lo pide
    async mira(d) {
      const [id, llave] = await claves(d), r = await lleva(`${id}/r?pageSize=20`); if (!r.ok) throw Error(r.status); const L = [];
      for (const q of (await r.json()).documents || []) try { const s = Paquete.lee64(q.fields.c.stringValue); L.push({ x: q.name.split('/').pop(), b: JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: s.slice(0, 12) }, llave, s.slice(12)))) }); } catch { /* un sobre que no es de este reto */ }
      return L;
    },
    async borra(d, x) { try { await lleva(`${(await claves(d))[0]}/r/${x}`, { method: 'DELETE' }); } catch { /* se quedará ahí, cerrado */ } },
  };
})();
