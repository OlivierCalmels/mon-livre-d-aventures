/* Boussole et coffre en réalité augmentée, partagés par les pages de jeu et la page admin.
   À charger avant le script de la page. Couleurs : --bg, --ink, --hot, --sun. */
window.Capteurs = (() => {
const $=i=>document.getElementById(i);
const image=src=>new Promise((ok,non)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=non;m.src=src});
const jpeg=(c,q)=>new Promise((ok,non)=>c.toBlob(b=>b?ok(b):non(),'image/jpeg',q));
const toile=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
document.head.insertAdjacentHTML('beforeend',`<style>
#ra{position:fixed;inset:0;z-index:2000;overflow:hidden;background:linear-gradient(#123f57,#2c7a4b 60%,#12301f);color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
#ra video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ra-c{position:absolute;left:50%;top:50%;width:250px;height:250px;margin:-125px;padding:0;border:0;background:none;will-change:transform}#ra-c svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 12px 10px rgb(0 0 0/.45))}
#ra .c-o{display:none}#ra.ouvert .c-o{display:inline}#ra.ouvert .c-f{display:none}
#ra.ouvert .piece{animation:saute 1.6s ease-out infinite}@keyframes saute{from{transform:translateY(0);opacity:1}to{transform:translateY(-95px);opacity:0}}
#ra-t{position:absolute;inset:auto 14px calc(18px + env(safe-area-inset-bottom));display:grid;gap:10px;justify-items:center;text-align:center}
#ra-m{margin:0;padding:12px 16px;border-radius:16px;background:rgb(8 32 20/.82);font-weight:800;font-size:19px;max-width:30em}
#ra-f{position:absolute;top:50%;width:64px;height:64px;margin-top:-32px;border-radius:50%;background:var(--sun);display:grid;place-items:center}#ra-f svg{width:34px;fill:none;stroke:#12301f;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}#ra-f.g{left:12px}#ra-f.d{right:12px}#ra-f.d svg{transform:scaleX(-1)}
#ra-x{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;background:#fff;color:#12301f;border-color:#12301f}
.bou{display:flex;gap:16px;align-items:center;margin:4px 0 8px}.bou svg{flex:none;width:118px}.bou circle{fill:var(--bg);stroke:var(--ink);stroke-width:4}.bou path{fill:var(--hot);transition:transform .15s linear}.bou p{margin:0;font-size:16px}.bou strong{display:block;font:800 30px/1.1 Grandstander,sans-serif}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="ra" role="dialog" aria-label="Chercher le coffre avec la caméra" hidden><video playsinline muted autoplay></video><button id="ra-c" aria-label="Le coffre"></button><div id="ra-f" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></div><button id="ra-x">Fermer</button><div id="ra-t"><p id="ra-m" role="status"></p><button id="ra-p" class="main" hidden>Prendre la photo</button></div></div>`);

// --- Boussole : GPS + capteur d'orientation, sans réseau ---
let cible=null,but=null,suivi=null,pos=null,cap=null,souci='',tour=0;
const RAD=Math.PI/180,ROSE=['le nord','le nord-est','l’est','le sud-est','le sud','le sud-ouest','l’ouest','le nord-ouest'];
const versCible=()=>{const[a,b]=but.split(',').map(Number),dy=(a-pos.latitude)*111320,dx=(b-pos.longitude)*111320*Math.cos(a*RAD);return[Math.hypot(dx,dy),(Math.atan2(dx,dy)/RAD+360)%360]};
function montrer(){
 const b=$('bou');if(!b)return;if(cible==null){b.innerHTML='';return}
 if(!pos){b.innerHTML=`<p class="msg">${souci||'Recherche du GPS…'}</p>`;return}
 const[d,az]=versCible(),la=d<40;
 if(!b.querySelector('svg'))b.innerHTML='<div class="bou"><svg viewBox="-50 -50 100 100" role="img" aria-label="Flèche vers l’étape"><circle r="47"/><path d="M0-36 22 26 0 13-22 26z"/></svg><p><strong id="b-d"></strong><span id="b-t"></span></p></div>';
 if(cap!=null){const v=az-cap;tour+=((v-tour)%360+540)%360-180}
 const f=b.querySelector('path');f.style.transform=`rotate(${cap==null?az:tour}deg)`;f.style.opacity=la?.25:1;
 $('b-d').textContent=la?'Tu y es presque !':d<1000?`${Math.round(d/10)*10} m`:`${(d/1000).toFixed(1).replace('.',',')} km`;
 $('b-t').textContent=la?'Cherche autour de toi.':(cap==null?`Vers ${ROSE[Math.round(az/45)%8]}. Haut de la flèche = nord, comme sur la carte.`:'Tourne-toi dans le sens de la flèche. Distance à vol d’oiseau.')+(pos.accuracy>60?' GPS peu précis ici.':'')}
const orienter=e=>{let c=e.webkitCompassHeading;if(c==null&&e.absolute&&e.alpha!=null)c=360-e.alpha;if(c==null||c<0||isNaN(c))return;cap=(c+(screen.orientation?.angle??0))%360;montrer()};
function arreter(){if(suivi!=null)navigator.geolocation.clearWatch(suivi);for(const n of['deviceorientation','deviceorientationabsolute'])removeEventListener(n,orienter);suivi=cible=pos=cap=null;souci=''}
async function boussole(i,ll){
 if(cible!=null){arreter();return montrer()}
 cible=i;but=ll;montrer();
 try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
 if(cible!==i)return;
 for(const n of['deviceorientation','deviceorientationabsolute'])addEventListener(n,orienter);
 if(!navigator.geolocation){souci='Pas de GPS sur cet appareil.';return montrer()}
 suivi=navigator.geolocation.watchPosition(p=>{pos=p.coords;montrer()},e=>{if(!pos){souci=e.code===1?'Autorise la position dans les réglages du téléphone, puis recommence.':'GPS introuvable. Essaie dehors, loin des arbres.';montrer()}},{enableHighAccuracy:true,maximumAge:2000,timeout:30000})}

// --- Le coffre : caméra + gyroscope, sans bibliothèque ni réseau ---
// Le coffre reste dans une direction fixe autour de l'enfant. Sans capteur, on glisse le doigt pour tourner.
const pieces=(a,c)=>a.map(([x,y,q])=>`<g transform="translate(${x} ${y})"><circle class="${c}" r="${q}" fill="#ffd23f" stroke="#b7791f" stroke-width="3"/></g>`).join('');
const caisse='<path d="M28 118h144v58q0 8-8 8H36q-8 0-8-8z" fill="#8a4b22"/><path d="M28 118h20v66H36q-8 0-8-8zM152 118h20v58q0 8-8 8h-12z" fill="#e0a92e"/><path d="M48 140h104M48 162h104" stroke="#6d3717" stroke-width="4"/>';
const FERME=`<path d="M28 114q0-50 72-50t72 50z" fill="#a4592a"/><path d="M28 114q0-34 20-43v43zM172 114q0-34-20-43v43z" fill="#e0a92e"/>${caisse}<path d="M24 108h152v14H24z" fill="#e0a92e"/><rect x="84" y="100" width="32" height="38" rx="6" fill="#ffd23f" stroke="#12301f" stroke-width="4"/><path d="M100 114v12" stroke="#12301f" stroke-width="6" stroke-linecap="round"/>`;
const OUVERT=`<defs><linearGradient id="ray" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#ffe68a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe68a" stop-opacity="0"/></linearGradient></defs><path d="M100 110 8 0 34-22zM100 110 58-34 88-40zM100 110 112-40 142-34zM100 110 166-22 192 0z" fill="url(#ray)"/><path d="M34 100 44 44q56-26 112 0l10 56z" fill="#6d3717"/><path d="M34 100 44 44q9-4 18-7l-6 63zM166 100 156 44q-9-4-18-7l6 63z" fill="#e0a92e"/><path d="M36 120q14-34 64-34t64 34z" fill="#ffd23f"/>${pieces([[62,108,11],[86,98,12],[112,96,12],[138,107,11],[100,112,12]],'')}<path d="M100 70l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#ff6b4a" stroke="#12301f" stroke-width="2.5"/>${pieces([[70,92,9],[100,84,9],[130,92,9]],'piece')}${caisse}`;
const coffre=(o,n=200)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -40 200 240" width="${n}" height="${n*1.2}">${o?OUVERT.replace(/<g transform="[^"]+"><circle class="piece"[^>]+><\/g>/g,''):FERME}</svg>`;
const ra=$('ra'),raV=ra.querySelector('video'),raC=$('ra-c');
raC.innerHTML=`<svg viewBox="0 0 200 200"><g class="c-f">${FERME}</g><g class="c-o">${OUVERT}</g></svg>`;
let raO={},raS=null,raR=null,raAz=null,raXY=[0,0],raVu=false,raYaw=0,raPi=0,raCap=false,raN=0;
// Matrice téléphone → monde : x est, y nord, z haut.
const matrice=(a,b,c)=>{a*=RAD;b*=RAD;c*=RAD;const A=Math.cos(a),B=Math.cos(b),C=Math.cos(c),X=Math.sin(a),Y=Math.sin(b),Z=Math.sin(c);
 return[[A*C-X*Y*Z,-X*B,A*Z+X*Y*C],[X*C+A*Y*Z,A*B,X*Z-A*Y*C],[-B*Z,Y,B*C]]};
function raPlacer(M){
 if(raAz==null)raAz=Math.atan2(-M[0][2],-M[1][2])+(raCap?140:120)*RAD; // derrière l'enfant, à sa droite
 const e=-3*RAD,v=[Math.sin(raAz)*Math.cos(e),Math.cos(raAz)*Math.cos(e),Math.sin(e)];
 let[x,y,z]=[0,1,2].map(k=>M[0][k]*v[0]+M[1][k]*v[1]+M[2][k]*v[2]);
 const g=(screen.orientation?.angle??0)*RAD;if(raCap&&g)[x,y]=[x*Math.cos(g)+y*Math.sin(g),y*Math.cos(g)-x*Math.sin(g)];
 const f=innerHeight*.9;raVu=z<-.25;const X=x/-z*f,Y=-y/-z*f,cote=innerWidth/2;
 raXY=[X,Y];const la=raVu&&Math.abs(X)<cote&&Math.abs(Y)<innerHeight/2;
 raC.style.visibility=raVu?'visible':'hidden';if(raVu)raC.style.transform=`translate(${X}px,${Y}px)`;
 $('ra-f').hidden=la;$('ra-f').className=x<0?'g':'d';
 if(!ra.classList.contains('ouvert'))$('ra-m').textContent=la?'Le voilà ! Touche le coffre.':raCap?'Reste sur place, loin de l’eau. Tourne sur toi-même pour trouver le coffre.':'Glisse ton doigt sur l’écran pour chercher le coffre.'}
const raOri=e=>{if(e.alpha==null||e.beta==null)return;if(!raCap){raCap=true;raAz=null}raPlacer(matrice(e.alpha,e.beta,e.gamma))};
const raMain=()=>raPlacer(matrice(raYaw,90+raPi,0));
function raFermer(){raN++;removeEventListener('deviceorientation',raOri);raS?.getTracks().forEach(p=>p.stop());raS=raV.srcObject=null;ra.hidden=true;raO.fermer?.()}
async function tresor(options={}){
 arreter();raO=options;const n=++raN;ra.classList.remove('ouvert');$('ra-p').hidden=true;ra.hidden=false;
 raAz=null;raCap=false;raYaw=raPi=0;raMain();
 // Les deux autorisations doivent partir du même appui.
 const o=typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission?DeviceOrientationEvent.requestPermission().catch(()=>{}):null;
 const c=navigator.mediaDevices?.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false}).catch(()=>null);
 await o;if(n!==raN)return;addEventListener('deviceorientation',raOri);
 const s=await c;if(n!==raN)return s?.getTracks().forEach(p=>p.stop());
 if(s){raS=s;raV.srcObject=s;raV.play().catch(()=>{})}}
let raD=null;
ra.addEventListener('pointerdown',e=>{raD=[e.clientX,e.clientY]});
ra.addEventListener('pointermove',e=>{if(!raD||raCap)return;raYaw+=(e.clientX-raD[0])*.25;raPi=Math.max(-50,Math.min(50,raPi+(e.clientY-raD[1])*.15));raD=[e.clientX,e.clientY];raMain()});
for(const n of['pointerup','pointercancel'])ra.addEventListener(n,()=>{raD=null});
$('ra-x').addEventListener('click',raFermer);
raC.addEventListener('click',()=>{if(ra.classList.contains('ouvert'))return;ra.classList.add('ouvert');raO.trouve?.({camera:!!raS,gyroscope:raCap});
 $('ra-m').textContent='Bravo ! Le trésor du garde est à toi.';$('ra-p').hidden=false});
$('ra-p').addEventListener('click',async()=>{
 $('ra-p').disabled=true;
 try{const k=2,W=innerWidth*k,H=innerHeight*k,c=toile(W,H),x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#123f57');g.addColorStop(.6,'#2c7a4b');g.addColorStop(1,'#12301f');x.fillStyle=g;x.fillRect(0,0,W,H);
  if(raS&&raV.videoWidth){const q=Math.max(W/raV.videoWidth,H/raV.videoHeight),a=raV.videoWidth*q,b=raV.videoHeight*q;x.drawImage(raV,(W-a)/2,(H-b)/2,a,b)}
  const[X,Y]=raXY,vu=raVu; // position au moment de l'appui
  if(vu){const m=await image('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(coffre(true,500)));x.drawImage(m,W/2+(X-125)*k,H/2+(Y-175)*k,250*k,300*k)}
  const b=await jpeg(c,.92);const o=raO;raFermer();await o.photo?.(new File([b],'coffre.jpg',{type:'image/jpeg'}))
 }catch(e){$('ra-m').textContent='La photo n’a pas marché. Essaie encore.'}
 $('ra-p').disabled=false});
addEventListener('pagehide',()=>{if(!ra.hidden)raFermer()});

return {boussole,arreter,montrer,tresor,etat:()=>({cible,pos,cap,souci})};
})();
