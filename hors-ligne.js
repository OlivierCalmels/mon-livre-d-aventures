/* Bouton « hors ligne », commun à tous les lieux.
   La page doit contenir <button id="hl"> et <span id="hl-etat">. */
{
  const bouton = document.getElementById('hl'), etat = document.getElementById('hl-etat');
  const racine = new URL('.', document.currentScript.src);
  let mode = 'auto';

  const demander = msg => new Promise((ok, non) => {
    const c = new MessageChannel();
    c.port1.onmessage = e => ok(e.data);
    setTimeout(non, 20000);
    navigator.serviceWorker.controller.postMessage(msg, [c.port2]);
  });
  const afficher = r => {
    mode = r.mode;
    bouton.disabled = false;
    bouton.setAttribute('aria-pressed', mode === 'hors');
    bouton.textContent = mode === 'hors' ? 'Repasser en ligne' : 'Passer hors ligne';
    etat.textContent = r.erreur ? 'Téléchargement incomplet. Réessaie avec une meilleure connexion.'
      : mode === 'hors' ? 'Hors ligne : la page s’ouvre depuis ce téléphone.'
      : r.bascule ? 'En ligne : dernière version à la prochaine ouverture.'
      : r.source === 'copie' ? 'Réseau trop faible : version enregistrée.'
      : r.complet ? 'En ligne. Copie de secours prête.' : 'En ligne.';
  };
  const envoyer = msg => demander(msg).then(r => { afficher({ ...r, bascule: msg.mode === 'auto' }); return r; }, () => {
    bouton.disabled = false; etat.textContent = 'Pas de réponse. Recharge la page.';
  });

  bouton.addEventListener('click', () => {
    bouton.disabled = true;
    etat.textContent = mode === 'hors' ? 'Un instant…' : 'Téléchargement…';
    envoyer({ mode: mode === 'hors' ? 'auto' : 'hors' });
  });

  if ('serviceWorker' in navigator) {
    bouton.disabled = true;
    etat.textContent = 'Préparation de la copie…';
    const inscrire = () => navigator.serviceWorker.register(new URL('sw.js', racine)).catch(() => {
      if (!navigator.serviceWorker.controller) etat.textContent = 'Mode hors ligne indisponible.';
    });
    if (navigator.serviceWorker.controller) envoyer({}).then(r => { if (r?.mode !== 'hors') inscrire(); });
    else {
      navigator.serviceWorker.addEventListener('controllerchange', () => envoyer({}), { once: true });
      inscrire();
    }
    navigator.storage?.persist?.().catch(() => {});
  } else { bouton.hidden = true; etat.textContent = 'Ce navigateur ne permet pas le mode hors ligne.'; }
}
