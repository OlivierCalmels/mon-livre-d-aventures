/* Bouton « Paramètres » en haut à droite : date de mise à jour, mode hors ligne, copie de l'adresse, reprise de la position.
   Copié depuis agents-skills/modeles. À placer à la racine du site, à côté de sw.js, puis en fin de <body> :
   <script src="parametres.js"></script>
   Couleurs réglables dans la page : --pr-fond, --pr-encre, --pr-accent, --pr-accent-encre. */
{
  const racine = new URL('.', document.currentScript.src);
  const sw = navigator.serviceWorker;
  const hote = document.createElement('div');
  const vue = hote.attachShadow({ mode: 'open' });
  vue.innerHTML = `<style>
    :host{all:initial;color-scheme:inherit;font:inherit;
      --f:var(--pr-fond,light-dark(#fff,#1e2226));--e:var(--pr-encre,light-dark(#1b1f23,#f0f2f4));
      --a:var(--pr-accent,light-dark(#1f5fbf,#8fbcff));--ae:var(--pr-accent-encre,light-dark(#fff,#0b1a30))}
    *{box-sizing:border-box}
    button{font:inherit;font-weight:700;min-height:46px;padding:10px 16px;border-radius:12px;cursor:pointer;
      border:2px solid var(--e);background:var(--f);color:var(--e)}
    button:focus-visible{outline:3px solid var(--a);outline-offset:2px}
    button:disabled{opacity:.6;cursor:default}
    svg{display:block;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    #ouvrir{position:absolute;z-index:1000;top:calc(12px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));
      width:46px;height:46px;padding:0;display:grid;place-items:center}
    #point{position:absolute;top:-5px;right:-5px;width:16px;height:16px;border-radius:50%;background:var(--a);border:2px solid var(--f)}
    [hidden]{display:none!important}
    dialog{width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;padding:20px;border:0;border-radius:18px;
      background:var(--f);color:var(--e);font-size:17px;line-height:1.45}
    dialog::backdrop{background:rgb(0 0 0/.55)}
    header{display:flex;justify-content:space-between;align-items:center;gap:12px}
    #fermer{width:46px;padding:0;display:grid;place-items:center;border-color:transparent}
    h2{font-size:24px;line-height:1.2;margin:0}h3{font-size:17px;margin:20px 0 4px}p{margin:0 0 10px}
    .plein{width:100%}#copie{margin:8px 0 0;overflow-wrap:anywhere}#copie:empty{display:none}.fort{background:var(--a);color:var(--ae);border-color:var(--a)}
  </style>
  <button id="ouvrir" aria-haspopup="dialog" aria-label="Paramètres"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h9M18 6h3M3 12h3M12 12h9M3 18h11M20 18h1"/><circle cx="15" cy="6" r="2.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="17" cy="18" r="2.5"/></svg><span id="point" hidden></span></button>
  <dialog aria-labelledby="titre">
    <header><h2 id="titre">Paramètres</h2><button id="fermer" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>
    <h3>Dernière mise à jour</h3>
    <p id="date"></p><p id="version" role="status"></p>
    <button id="maj" class="plein fort" hidden>Mettre à jour</button>
    <h3>Hors ligne</h3>
    <p id="etat" role="status"></p>
    <button id="hl" class="plein" disabled>Passer hors ligne</button>
    <h3>Partager</h3>
    <button id="copier" class="plein">Copier l’adresse de la page</button>
    <p id="copie" role="status"></p>
  </dialog>`;
  document.body.append(hote);
  const $ = i => vue.getElementById(i), boite = vue.querySelector('dialog');

  /* Version : date de publication envoyée par le serveur, conservée avec la copie locale.
     Elle correspond donc toujours à la page réellement affichée. */
  const [mois, jour, an, h, m, s] = document.lastModified.split(/\D/).map(Number);
  const affichee = new Date(an, mois - 1, jour, h, m, s);
  const dire = d => new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(d);
  $('date').textContent = dire(affichee);

  let mode = 'auto', complet = false, dernier = 0;

  const signaler = quoi => {
    $('point').hidden = !quoi;
    $('ouvrir').setAttribute('aria-label', quoi ? `Paramètres, ${quoi}` : 'Paramètres');
  };
  async function verifier() {
    if (mode === 'hors') {
      $('version').textContent = 'Recherche de mise à jour suspendue en mode hors ligne.';
      $('maj').hidden = true;
      return signaler('mode hors ligne');
    }
    dernier = Date.now();
    try {
      // HEAD n'est pas intercepté par sw.js : la réponse vient toujours du serveur.
      const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(8000) });
      const d = new Date(r.headers.get('last-modified') ?? NaN);
      if (!r.ok || isNaN(d)) throw 0;
      if (mode === 'hors') return;
      const neuve = d - affichee > 1000;
      $('version').textContent = neuve ? `Nouvelle version en ligne : ${dire(d)}.` : 'Tu as la dernière version.';
      $('maj').hidden = !neuve;
      signaler(neuve && 'mise à jour disponible');
    } catch {
      if (mode === 'hors') return;
      $('version').textContent = 'Pas de connexion : impossible de chercher une version plus récente.';
      $('maj').hidden = true;
      signaler('');
    }
  }

  const demander = msg => new Promise((ok, non) => {
    const c = new MessageChannel();
    c.port1.onmessage = e => ok(e.data);
    setTimeout(non, 25000);
    sw.controller.postMessage(msg, [c.port2]);
  });
  const afficher = r => {
    ({ mode, complet } = r);
    $('hl').disabled = false;
    $('hl').textContent = mode === 'hors' ? 'Repasser en ligne' : 'Passer hors ligne';
    $('etat').textContent = r.erreur ? 'Téléchargement incomplet. Réessaie avec une meilleure connexion.'
      : mode === 'hors' ? 'Mode hors ligne : tout s’ouvre depuis cet appareil.'
      : complet ? 'Copie de secours prête : elle s’ouvre toute seule sans Internet.' : 'Copie de secours incomplète.';
  };
  const envoyer = async msg => {
    try { const r = await demander(msg); afficher(r); return r; }
    catch { $('hl').disabled = false; $('etat').textContent = 'Pas de réponse. Recharge la page.'; }
  };

  $('hl').onclick = async () => {
    $('hl').disabled = true;
    const vers = mode === 'hors' ? 'auto' : 'hors';
    $('etat').textContent = vers === 'hors' ? 'Téléchargement…' : 'Un instant…';
    await envoyer({ mode: vers });
    if (mode === 'auto') inscrire();
    verifier();
  };
  $('maj').onclick = async () => {
    $('maj').disabled = true;
    $('version').textContent = 'Téléchargement…';
    const r = sw?.controller ? await envoyer({ maj: true }) : {};
    $('maj').disabled = false;
    if (r && !r.erreur) location.reload();
    else $('version').textContent = 'La mise à jour n’a pas abouti. Réessaie avec une meilleure connexion.';
  };
  $('copier').onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); $('copie').textContent = 'Adresse copiée.'; }
    catch { $('copie').textContent = `Copie refusée par le navigateur. Voici l’adresse : ${location.href}`; }
  };
  $('ouvrir').onclick = () => { $('copie').textContent = ''; boite.showModal(); verifier(); };
  $('fermer').onclick = () => boite.close();
  boite.onclick = e => { if (e.target === boite) {
    const b = boite.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) boite.close();
  } };

  const inscrire = () => sw.register(new URL('sw.js', racine)).catch(() => {
    if (!sw.controller) $('etat').textContent = 'Mode hors ligne indisponible.';
  });
  if (sw) {
    $('etat').textContent = 'Préparation de la copie de secours…';
    if (sw.controller) envoyer({}).then(() => { if (mode !== 'hors') inscrire(); verifier(); });
    else {
      sw.addEventListener('controllerchange', () => envoyer({}), { once: true });
      inscrire(); verifier();
    }
    navigator.storage?.persist?.().catch(() => {});
  } else {
    $('hl').hidden = true;
    $('etat').textContent = 'Ce navigateur ne permet pas le mode hors ligne.';
    verifier();
  }
  addEventListener('online', verifier);

  /* Reprise de la position dans la page. Le reste de l'état est enregistré par la page elle-même. */
  const CLE = 'position:' + location.pathname;
  try {
    const y = +localStorage.getItem(CLE);
    if (y && !scrollY && !location.hash) scrollTo({ top: y, behavior: 'instant' });
  } catch {}
  const retenir = () => { try { localStorage.setItem(CLE, Math.round(scrollY)); } catch {} };
  addEventListener('pagehide', retenir);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) retenir();
    else if (Date.now() - dernier > 60000) verifier();
  });
}
