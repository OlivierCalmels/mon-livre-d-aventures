/* Mode « auto » : réseau d'abord, copie locale si le réseau est absent ou trop lent.
   Mode « hors » : copie locale uniquement, aucun appel au réseau pour ouvrir la page. */
const CACHE = 'balades-enigmes';
const MODE = 'balades-enigmes-mode';
const ATTENTE = 3000; // ms avant de se rabattre sur la copie locale

// À compléter quand on ajoute un lieu.
const FICHIERS = [
  './', 'vincennes/', 'hors-ligne.js', 'fonts/polices.css', 'manifest.webmanifest',
  'fonts/grandstander-latin-700-normal.woff2', 'fonts/grandstander-latin-800-normal.woff2',
  'fonts/nunito-latin-400-normal.woff2', 'fonts/nunito-latin-700-normal.woff2',
  'fonts/nunito-latin-800-normal.woff2',
  'icons/icone-180.png', 'icons/icone-192.png', 'icons/icone-512.png'
].map(f => new URL(f, self.registration.scope).href);

const cle = url => { const u = new URL(url); u.search = u.hash = ''; u.pathname = u.pathname.replace(/index\.html$/, ''); return u.href; };
const CLE_MODE = new URL('__mode', self.registration.scope).href;
let source = 'reseau', lentJusqua = 0;

async function lireMode() {
  const r = await (await caches.open(MODE)).match(CLE_MODE);
  return r ? r.text() : 'auto';
}
const ecrireMode = async m => (await caches.open(MODE)).put(CLE_MODE, new Response(m));

async function complet() {
  const c = await caches.open(CACHE);
  return (await Promise.all(FICHIERS.map(f => c.match(f)))).every(Boolean);
}
async function telecharger() {
  // On télécharge tout avant d'écrire, pour ne jamais garder une copie à moitié à jour.
  const reps = await Promise.all(FICHIERS.map(async f => {
    const r = await fetch(f, { cache: 'no-cache', signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(f);
    return r;
  }));
  const c = await caches.open(CACHE);
  await Promise.all(reps.map((r, i) => c.put(FICHIERS[i], r)));
}

self.addEventListener('install', e => e.waitUntil((async () => {
  if (!(await lireMode() === 'hors' && await complet())) await telecharger();
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function depuisCache(k) {
  const c = await caches.open(CACHE);
  const r = await c.match(k);
  if (r) return r;
  if (!k.endsWith('/') && await c.match(k + '/')) return Response.redirect(k + '/');
}

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const k = cle(request.url), page = request.mode === 'navigate';

  const reseau = async () => {
    const r = await fetch(request.url, { cache: 'no-cache' });
    if (r.redirected) return Response.redirect(r.url);
    if (r.ok) await (await caches.open(CACHE)).put(k, r.clone());
    return r;
  };

  e.respondWith((async () => {
    const copie = await depuisCache(k);
    if (await lireMode() === 'hors' && copie) { if (page) source = 'copie'; return copie; }
    const net = reseau();
    e.waitUntil(net.catch(() => {}));
    if (!copie) { if (page) source = 'reseau'; return net; }
    // Réseau déjà reconnu comme lent : ne pas refaire attendre pour chaque fichier.
    if (!page && Date.now() < lentJusqua) return copie;
    const r = await Promise.race([
      net.catch(() => null),
      new Promise(f => setTimeout(f, ATTENTE, null))
    ]);
    const bon = r && r.status < 500;
    lentJusqua = bon ? 0 : Date.now() + 30000;
    if (page) source = bon ? 'reseau' : 'copie';
    return bon ? r : copie;
  })());
});

self.addEventListener('message', e => e.waitUntil((async () => {
  let erreur = false;
  if (e.data.mode === 'hors') {
    try { await telecharger(); } catch { erreur = !(await complet()); }
    if (!erreur) await ecrireMode('hors');
  } else if (e.data.mode === 'auto') await ecrireMode('auto');
  e.ports[0].postMessage({ mode: await lireMode(), source, erreur, complet: await complet() });
})()));
