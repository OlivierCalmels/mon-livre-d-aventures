/* Ajoute « Admin » dans la fenêtre Paramètres. Séparé de parametres.js, qui est un modèle commun à plusieurs sites. */
{
  const adresse = new URL('admin/', document.currentScript.src).href;
  const vue = [...document.body.children].map(e => e.shadowRoot).find(s => s?.getElementById('ouvrir'));
  vue?.querySelector('dialog').insertAdjacentHTML('beforeend',
    `<h3>Admin</h3><p>Vérifier la boussole, la caméra, le coffre et le reste.</p><a class="plein" href="${adresse}">Tester l’application</a>`);
}
