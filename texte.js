/* Taille du texte : normale, grande ou très grande. Choix dans Paramètres, gardé sur l'appareil.
   Agrandit les pages, pas la fenêtre Paramètres.
   À charger dans <head>, pour que la page s'affiche tout de suite à la bonne taille.
   Séparé de parametres.js, qui est un modèle commun à plusieurs sites. */
{
  const CLE = 'livre-texte', TAILLES = [['1', 'Normal'], ['1.2', 'Grand'], ['1.4', 'Très grand']];
  const lire = () => { try { const v = localStorage.getItem(CLE); return TAILLES.some(t => t[0] === v) ? v : '1'; } catch { return '1'; } };
  const poser = () => document.documentElement.style.setProperty('--zt', lire());
  poser();
  addEventListener('pageshow', poser);
  document.head.insertAdjacentHTML('beforeend', `<style>*{touch-action:manipulation}@media screen{
    .panel>*,#album .in>*,.vue .in>*:not(.bar),#v-accueil .in>*:not(h1),main>*:not(.bar):not(.in):not(.panel>*),.fete p,.fete button{zoom:var(--zt,1)}}</style>`);
  // Pas de zoom au double appui (voir aussi touch-action ci-dessus). Le zoom à deux doigts reste possible.
  addEventListener('dblclick', e => e.preventDefault(), { passive: false });
  addEventListener('DOMContentLoaded', () => {
    const vue = [...document.body.children].map(e => e.shadowRoot).find(s => s?.getElementById('ouvrir')), boite = vue?.querySelector('dialog');
    if (!boite) return;
    boite.querySelector('h3').insertAdjacentHTML('beforebegin', `<style>
      #taille{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 10px}#taille button{width:100%;padding:10px 2px;font-size:15px}
      #taille [aria-pressed=true]{background:var(--a);color:var(--ae);border-color:var(--a)}</style>
      <h3>Taille du texte</h3><div id="taille" role="group" aria-label="Taille du texte">${TAILLES.map(([v, n]) => `<button data-v="${v}">${n}</button>`).join('')}</div>`);
    const dire = () => vue.querySelectorAll('#taille button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === lire()));
    dire();
    vue.getElementById('taille').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      try { localStorage.setItem(CLE, b.dataset.v); } catch {}
      document.documentElement.style.setProperty('--zt', b.dataset.v);
      vue.querySelectorAll('#taille button').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
  });
}
