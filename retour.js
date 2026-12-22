/* « Copier les informations de l'aventure en cours », dans Paramètres.
   Copie un message à coller dans une conversation avec Claude : heures et durées réelles, indices, étapes passées, notes.
   Tout vient de l'appareil. Aucune photo ni position n'est copiée. Séparé de parametres.js, modèle commun à plusieurs sites. */
{
  // Une ligne par aventure. Noms, ordre et distances : les mêmes que dans la page de jeu et l'accueil.
  const AVENTURES = [{
    cle: 'mot-perdu-v1', lieu: 'Bois de Vincennes', dossier: 'vincennes/',
    noms: ['Les barques', 'Grand Rocher', 'Saint-Mandé', 'Le château', 'Les Minimes', 'Obélisque', 'La pagode', 'Le temple'],
    promenades: [['Le grand tour', 10, [0, 1, 2, 3, 4, 5, 6, 7]], ['La route du château', 8, [0, 1, 2, 3, 5, 6, 7]], ['Le tour du lac', 3, [0, 1, 6, 7]],
      ['La boucle côté Saint-Maur', 10, [5, 6, 7, 0, 1, 2, 3, 4], 25], ['La petite boucle côté Saint-Maur', 5, [5, 3, 4], 25]]
  }];
  const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const enCours = () => { for (const a of AVENTURES) { const n = lire(a.cle + '-dernier'), s = lire(a.cle + '-' + n); if (a.promenades[n] && s) return { a, n, s }; } return null; };
  // Heures des photos. Même base et même version que la page de jeu : ne pas les changer séparément.
  let photos = {};
  const chargerPhotos = async () => {
    const x = enCours(); photos = {}; if (!x) return;
    try {
      const b = await new Promise((ok, non) => { const r = indexedDB.open('mon-livre-aventures', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
      for (let i = 0; i < x.a.noms.length; i++) {
        const v = await new Promise((ok, non) => { const r = b.transaction('photos').objectStore('photos').get(`${x.a.cle}-${x.n}/${i}`); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
        if (v?.t) photos[i] = v.t;
      }
      b.close();
    } catch {}
  };
  const hm = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const min = (x, y) => x && y && y >= x ? Math.round((y - x) / 60000) + ' min' : '';
  const texte = () => {
    const { a, n, s } = enCours(), [nom, km, etapes, acces] = a.promenades[n], T = s.t || {}, dans = (l, i) => (l || []).includes(i), L = [];
    const heures = etapes.flatMap(i => [...Object.values(T[i] || {}), photos[i]]).concat(T.x?.d).filter(Boolean), debut = Math.min(...heures), fin = Math.max(...heures);
    let avant = T.x?.d, manque = 0;
    etapes.forEach((i, k) => {
      const o = T[i] || {}, p = photos[i], ici = s.ici && k === etapes.length - 1, reussie = dans(s.ok, i), passee = !reussie && (dans(s.sk, i) || ici);
      const infos = [
        passee ? 'étape passée' + (o.s ? ' à ' + hm(o.s) : '') : reussie ? 'énigme réussie' + (dans(s.vu, i) ? ' en affichant la réponse' : '') : 'pas encore réussie',
        ici && reussie && 'énigme finale jouée sans aller sur place',
        dans(s.h, i) && 'indice demandé', s.er?.[i] && `${s.er[i]} mauvaise${s.er[i] > 1 ? 's' : ''} réponse${s.er[i] > 1 ? 's' : ''}`,
        dans(s.mi, i) && (k === etapes.length - 1 ? 'coffre ouvert' : 'mission faite'), p && 'photo prise'
      ].filter(Boolean).join(', ');
      const H = [['arrivée', o.a], ['énigme réussie', o.e], ['photo', p], ['mission', o.m], ['départ', o.d]].filter(h => h[1]).map(([q, t]) => `${q} ${hm(t)}`).join(', ');
      const dernier = Math.max(...[o.e, p, o.m, o.d].filter(Boolean), 0);
      const D = [['trajet pour venir', min(avant, o.a)], ['énigme', min(o.a, o.e)], ['temps sur place', min(o.a, o.d || dernier)]].filter(d => d[1]).map(d => d.join(' ')).join(', ');
      if (reussie && !(o.a && o.e)) manque++;
      L.push(`${k + 1}. ${a.noms[i]} : ${infos}`, H && `   Heures : ${H}`, D && `   Durées : ${D}`);
      avant = passee ? avant : o.d;
    });
    return [
      'Voici le retour d’expérience d’une balade faite avec « Mon livre d’aventures ».',
      'Dépôt : https://github.com/OlivierCalmels/mon-livre-d-aventures',
      '',
      'Ce que je te demande :',
      '1. Compare les durées réelles aux durées prévues, étape par étape et au total.',
      '2. Repère les énigmes trop faciles ou trop difficiles (indices, mauvaises réponses, temps) et les étapes passées.',
      '3. Propose des corrections : durées, énigmes, missions, parcours. Respecte le CLAUDE.md du dépôt.',
      '4. Attends mon accord avant de modifier le site. Ne publie jamais les heures de cette sortie, seulement des durées.',
      '',
      `Aventure : ${a.lieu}, ${nom}`,
      heures.length && `Date : ${new Date(debut).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`,
      `Prévu : ${km} km, ${etapes.length} étapes, soit environ ${Math.round((km / 16 * 60 + etapes.length * 10) / 5) * 5} min à vélo électrique ou ${Math.round((km / 8 * 60 + etapes.length * 10) / 5) * 5} min à vélo enfant (10 min par étape et retour au départ compris)${acces ? `, plus ${acces} min par trajet depuis Saint-Maur à vélo électrique` : ''}`,
      heures.length && `Réel : de ${hm(debut)} à ${hm(fin)}, soit ${min(debut, fin)} entre la première et la dernière heure notées`,
      `Avancement : ${etapes.filter(i => dans(s.ok, i)).length} énigmes réussies sur ${etapes.length}`,
      T.x?.d && `Départ vers la première étape : ${hm(T.x.d)}`,
      '', ...L.filter(Boolean),
      s.inf && (s.inf.de || s.inf.re || s.inf.km) && `Corrigé à la main : ${[s.inf.de && 'départ ' + s.inf.de, s.inf.re && 'retour ' + s.inf.re, s.inf.km && s.inf.km + ' km faits'].filter(Boolean).join(', ')}`,
      '', `Mes notes : ${s.n || 'aucune'}`,
      manque && `À savoir : ${manque} étape${manque > 1 ? 's' : ''} sans heure complète. Pose-moi la question si tu en as besoin.`,
      `Technique : écran ${innerWidth} × ${innerHeight}, page ${document.documentElement.scrollHeight}, ${[...document.querySelectorAll('.vue,#v-accueil')].filter(e => !e.hidden).map(e => `zone ${e.id} ${e.clientHeight}/${e.scrollHeight}, `).join('')}${navigator.standalone ? 'app de l’écran d’accueil' : 'navigateur'}, ${(navigator.userAgent.match(/OS [\d_]+|Version\/[\d.]+/g) || []).join(' ')}`,
      'L’arrivée est notée quand on touche « Je suis arrivée ! », et le départ quand on ouvre l’itinéraire ou la boussole. Les pauses en route sont comptées dans les trajets.'
    ].filter(x => x || x === '').join('\n');
  };
  const vue = [...document.body.children].map(e => e.shadowRoot).find(s => s?.getElementById('ouvrir')), boite = vue?.querySelector('dialog');
  if (boite) {
    const bloc = `<h3>Retour d’expérience</h3><p>Heures, durées, indices et notes, à coller dans une conversation avec Claude.</p><button class="plein" id="retour">Copier les informations de l’aventure en cours</button><p id="retour-ok" role="status"></p><textarea id="retour-texte" rows="8" readonly hidden aria-label="Informations de l’aventure" style="box-sizing:border-box;width:100%;font:15px/1.4 inherit;padding:8px"></textarea>`;
    const avant = [...boite.querySelectorAll('h3')].find(h => h.textContent.startsWith('Un problème'));
    avant ? avant.insertAdjacentHTML('beforebegin', bloc) : boite.insertAdjacentHTML('beforeend', bloc);
    const $ = i => vue.getElementById(i);
    // Heures des photos lues à l'ouverture : sur iPhone, la copie doit suivre l'appui sans attendre.
    $('ouvrir').addEventListener('click', () => { chargerPhotos(); $('retour-ok').textContent = ''; $('retour-texte').hidden = true; });
    $('retour').addEventListener('click', async () => {
      if (!enCours()) { $('retour-ok').textContent = 'Aucune aventure commencée sur ce téléphone.'; return; }
      const t = texte();
      try { await navigator.clipboard.writeText(t); $('retour-ok').textContent = 'C’est copié ! Colle le texte dans ta conversation avec Claude.'; }
      catch { $('retour-ok').textContent = 'La copie automatique ne marche pas ici. Copie ce texte :'; const z = $('retour-texte'); z.value = t; z.hidden = false; z.focus(); z.select(); }
    });
    chargerPhotos();
  }
}
