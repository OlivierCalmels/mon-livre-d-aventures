/* Recadrage d'une photo : on la déplace au doigt, on zoome à deux doigts ou au curseur, dans un cadre 3:4 ou 4:3 comme les photos de l'iPhone.
   recadrer({url, cadre, nom}) → {x, y, w, h} en parts de la photo, null pour la photo entière, undefined si on annule. La photo n'est jamais modifiée. */
window.recadrer = ({ url, cadre, nom }) => new Promise(rendre => {
  const d = document.createElement('dialog');
  d.className = 'rc'; d.setAttribute('aria-label', 'Recadrer la photo : ' + nom);
  d.innerHTML = `<style>.rc{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:calc(12px + env(safe-area-inset-top)) 14px calc(12px + env(safe-area-inset-bottom));background:#0c1a12;color:#fff;overflow:auto}
    .rc>div{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.rc p{margin:0;text-align:center;font-weight:700}
    .rc .f{position:relative;overflow:hidden;border-radius:10px;outline:3px solid #ffd23f;touch-action:none;cursor:grab;background:#000}.rc .f img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;user-select:none;-webkit-user-select:none;-webkit-user-drag:none;pointer-events:none}
    .rc input{width:min(320px,100%);height:40px;accent-color:#ffd23f}.rc .b{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.rc button{font-size:16px}.rc [aria-pressed=true],.rc .ok{background:#ffd23f;color:#12301f;border-color:#ffd23f}</style>
    <div><p>Déplace la photo avec un doigt. Zoome avec deux doigts ou le curseur.</p><div class="f"><img alt=""></div><input type="range" min="1" max="5" step="0.01" aria-label="Zoom">
    <div class="b"><button data-r="p">Portrait</button><button data-r="l">Paysage</button></div>
    <div class="b"><button data-a="non">Annuler</button><button data-a="tout">Photo entière</button><button class="ok" data-a="oui">Valider</button></div></div>`;
  const f = d.querySelector('.f'), im = d.querySelector('img'), z = d.querySelector('input'), P = new Map();
  let W, H, fw, fh, s0, s, x, y, pays;
  const borner = () => { x = Math.min(0, Math.max(fw - W * s, x)); y = Math.min(0, Math.max(fh - H * s, y)); im.style.transform = `translate(${x}px,${y}px) scale(${s})`; z.value = s / s0; };
  const zoomer = (n, cx = fw / 2, cy = fh / 2) => { n = Math.max(s0, Math.min(s0 * 5, n)); x = cx - (cx - x) * n / s; y = cy - (cy - y) * n / s; s = n; borner(); };
  const poser = c => {
    const r = pays ? 4 / 3 : 3 / 4, mw = Math.min(innerWidth - 34, 560), mh = Math.max(200, innerHeight - 300);
    fw = Math.min(mw, mh * r); fh = fw / r; f.style.width = fw + 'px'; f.style.height = fh + 'px'; s0 = Math.max(fw / W, fh / H);
    s = c ? Math.max(s0, fw / (c.w * W)) : s0; x = c ? -c.x * W * s : (fw - W * s) / 2; y = c ? -c.y * H * s : (fh - H * s) / 2; borner();
    d.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.r === 'l') === pays));
  };
  const finir = v => { d.close(); d.remove(); rendre(v); };
  im.onload = () => { W = im.naturalWidth; H = im.naturalHeight; im.style.width = W + 'px'; im.style.height = H + 'px'; pays = cadre ? cadre.w * W > cadre.h * H : W > H; poser(cadre); };
  im.onerror = () => finir(undefined);
  f.addEventListener('pointerdown', e => { f.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); });
  f.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return;
    const a = [...P.values()], av = P.get(e.pointerId), k = [...P.keys()].indexOf(e.pointerId), b = a.map((v, i) => i === k ? [e.clientX, e.clientY] : v);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (a.length === 1) { x += e.clientX - av[0]; y += e.clientY - av[1]; borner(); return; }
    const q = f.getBoundingClientRect(), l = v => Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) || 1, m = v => [(v[0][0] + v[1][0]) / 2 - q.left, (v[0][1] + v[1][1]) / 2 - q.top], ma = m(a), mb = m(b);
    x += mb[0] - ma[0]; y += mb[1] - ma[1]; zoomer(s * l(b) / l(a), mb[0], mb[1]);
  });
  for (const t of ['pointerup', 'pointercancel']) f.addEventListener(t, e => P.delete(e.pointerId));
  z.addEventListener('input', () => zoomer(s0 * z.value));
  d.addEventListener('cancel', e => { e.preventDefault(); finir(undefined); });
  d.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !W) return;
    if (b.dataset.r) { pays = b.dataset.r === 'l'; poser(); }
    else if (b.dataset.a === 'non') finir(undefined);
    else if (b.dataset.a === 'tout') finir(null);
    else finir({ x: -x / s / W, y: -y / s / H, w: fw / s / W, h: fh / s / H });
  });
  im.src = url; document.body.append(d); d.showModal();
});
