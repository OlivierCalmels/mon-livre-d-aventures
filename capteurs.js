/* Boussole et coffre en réalité augmentée, partagés par les pages de jeu et la page admin.
   À charger avant le script de la page. Couleurs : --bg, --ink, --hot, --sun. */
window.Capteurs = (() => {
const SCRIPT=document.currentScript.src;
const $=i=>document.getElementById(i);
const image=src=>new Promise((ok,non)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=non;m.src=src});
const jpeg=(c,q)=>new Promise((ok,non)=>c.toBlob(b=>b?ok(b):non(),'image/jpeg',q));
const toile=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
document.head.insertAdjacentHTML('beforeend',`<style>
#ra{position:fixed;inset:0;z-index:2000;overflow:hidden;background:linear-gradient(#123f57,#2c7a4b 60%,#12301f);color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
#ra>video:first-child{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ra-v{position:absolute;inset:0;background:radial-gradient(transparent 25%,#000);opacity:0;transition:opacity .9s}#ra.ouvert #ra-v{opacity:.62}
#ra-c{position:absolute;left:50%;top:50%;padding:0;border:0;background:none;will-change:transform}#ra-c>*{position:absolute;inset:0;width:100%;height:100%;display:block}
#ra-ec{position:absolute;inset:0;background:#fff6d8;opacity:0;pointer-events:none}#ra-ec.choc{animation:eclair .75s ease-out}@keyframes eclair{0%{opacity:0}9%{opacity:.92}100%{opacity:0}}
#ra-c.choc{animation:choc .5s linear}@keyframes choc{0%,100%{translate:0 0}15%{translate:-9px 6px}30%{translate:8px -7px}45%{translate:-6px -4px}60%{translate:5px 4px}80%{translate:-2px 2px}}
#ra-g{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#ra-son{position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none}
#ra-b{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#ra-t{position:absolute;inset:auto 14px calc(18px + env(safe-area-inset-bottom));display:grid;gap:10px;justify-items:center;text-align:center}
#ra-m{margin:0;padding:12px 16px;border-radius:16px;background:rgb(8 32 20/.82);font-weight:800;font-size:19px;max-width:30em}
#ra-f{position:absolute;top:50%;width:64px;height:64px;margin-top:-32px;border-radius:50%;background:var(--sun);display:grid;place-items:center}#ra-f svg{width:34px;fill:none;stroke:#12301f;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}#ra-f.g{left:12px}#ra-f.d{right:12px}#ra-f.d svg{transform:scaleX(-1)}
#ra-x{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;background:#fff;color:#12301f;border-color:#12301f}
.bou{display:flex;gap:16px;align-items:center;margin:4px 0 8px}.bou svg{flex:none;width:118px}.bou circle{fill:var(--bg);stroke:var(--ink);stroke-width:4}.bou path{fill:var(--hot);transition:transform .15s linear}.bou p{margin:0;font-size:16px}.bou strong{display:block;font:800 30px/1.1 Grandstander,sans-serif}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="ra" role="dialog" aria-label="Chercher le coffre avec la caméra" hidden><video playsinline muted autoplay></video><div id="ra-v"></div><canvas id="ra-g"></canvas><button id="ra-c" aria-label="Le coffre"><img id="ra-i" alt=""><canvas id="ra-w" hidden></canvas></button><video id="ra-son" playsinline preload="auto"></video><div id="ra-ec"></div><div id="ra-f" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></div><button id="ra-x">Fermer</button><div id="ra-t"><p id="ra-m" role="status"></p><div id="ra-b"><button id="ra-p" class="main" hidden>Prendre la photo</button><button id="ra-e" hidden>Encore !</button></div></div></div>`);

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
const ra=$('ra'),raV=ra.querySelector('video'),raC=$('ra-c');
// Animation calculée avec Blender. Vidéo H.264 : couleur en haut, transparence en bas, recomposées ici.
// Elle est lue depuis la mémoire : Safari ne sait pas lire une vidéo servie en entier par le service worker.
const DOS=new URL('coffre/',SCRIPT).href,raI=$('ra-i'),raW=$('ra-w'),raF=$('ra-son'),CHOC=1.5,FINI=5.6;
let gl=null,film=null,raAnim=0;
const pret=()=>film??=fetch(DOS+'coffre.mp4').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{raF.src=URL.createObjectURL(b);raF.load()}).catch(()=>{film=null});
for(const n of['ferme','ouvert'])new Image().src=DOS+n+'.webp';
function preparerGl(){
 if(gl)return true;raW.width=640;raW.height=800;
 const g=raW.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g)return false;
 const p=g.createProgram();
 for(const[k,s]of[[g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float y=clamp(u.y,.002,.998)*.5;vec3 c=texture2D(t,vec2(u.x,y)).rgb;float a=clamp((texture2D(t,vec2(u.x,y+.5)).g-.015)/.97,0.,1.);gl_FragColor=vec4(max(c-.012,0.)*1.012,a);}']]){const h=g.createShader(k);g.shaderSource(h,s);g.compileShader(h);g.attachShader(p,h)}
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return false;g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
 const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);
 gl=g;return true}
// Pluie d'or sur tout l'écran, après l'explosion.
let grains=[],raT0=0;
function pluie(t,dt){
 const c=$('ra-g'),k=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;if(c.width!==Math.round(w*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}
 const x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,w,h);if(CALME)return;
 if(t>CHOC&&t<FINI&&grains.length<90)for(let i=0;i<2;i++)grains.push({x:Math.random()*w,y:-12-Math.random()*60,v:70+Math.random()*130,r:1.4+Math.random()*3.4,p:Math.random()*7,s:2+Math.random()*4});
 grains=grains.filter(g=>g.y<h+15);
 for(const g of grains){g.y+=g.v*dt;g.p+=g.s*dt;g.x+=Math.sin(g.p)*18*dt;const b=Math.abs(Math.cos(g.p*1.7));x.fillStyle=b>.8?'#fff6cf':'#ffc93c';x.globalAlpha=.55+.45*b;x.beginPath();x.ellipse(g.x,g.y,g.r,g.r*(.25+.75*b),g.p,0,7);x.fill()}
 x.globalAlpha=1}
const CALME=matchMedia('(prefers-reduced-motion:reduce)').matches;
function fermeCoffre(){cancelAnimationFrame(raAnim);raF.pause();grains=[];for(const e of[raC,$('ra-ec')])e.classList.remove('choc');ra.classList.remove('ouvert');raI.src=DOS+'ferme.webp';raI.hidden=false;raW.hidden=true;$('ra-g').getContext('2d').clearRect(0,0,9999,9999);for(const n of['ra-p','ra-e'])$(n).hidden=true}
const bravo=()=>{$('ra-m').hidden=false;$('ra-m').textContent='Bravo ! Le trésor du garde est à toi.';$('ra-p').hidden=$('ra-e').hidden=false};
async function ouvrirCoffre(){
 ra.classList.add('ouvert');$('ra-m').hidden=true;$('ra-p').hidden=$('ra-e').hidden=true;const n=raN;
 const secours=()=>{raI.src=DOS+'ouvert.webp';bravo()};
 if(!preparerGl())return secours();
 if(!raF.src){await pret();if(n!==raN)return;if(!raF.src)return secours()}
 raF.currentTime=0;raF.muted=false;
 try{await raF.play()}catch(e){raF.muted=true;try{await raF.play()}catch(e){return secours()}}
 if(n!==raN)return raF.pause();
 let der=performance.now(),choc=false,fini=false;raT0=der;cancelAnimationFrame(raAnim);
 const tic=m=>{
  if(n!==raN)return;const t=raF.ended?raF.duration+(m-raT0)/1000:raF.currentTime;if(!raF.ended)raT0=m;
  if(raF.readyState>1&&!raF.ended){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,raF);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(raW.hidden&&t>0){raW.hidden=false;raI.hidden=true}}
  if(!choc&&t>CHOC){choc=true;if(!CALME)for(const e of[raC,$('ra-ec')])e.classList.add('choc')}
  if(!fini&&t>FINI){fini=true;bravo()}
  pluie(t,Math.min(.05,(m-der)/1000));der=m;raAnim=requestAnimationFrame(tic)};
 raAnim=requestAnimationFrame(tic)}
function raTaille(){const l=Math.min(innerWidth*1.12,innerHeight*.72,560);Object.assign(raC.style,{width:l+'px',height:l*1.25+'px',marginLeft:-l/2+'px',marginTop:-l*1.25*.58+'px'})}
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
function raFermer(){raN++;fermeCoffre();removeEventListener('deviceorientation',raOri);raS?.getTracks().forEach(p=>p.stop());raS=raV.srcObject=null;ra.hidden=true;raO.fermer?.()}
async function tresor(options={}){
 arreter();raO=options;const n=++raN;fermeCoffre();raTaille();pret();$('ra-m').hidden=false;ra.hidden=false;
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
$('ra-e').addEventListener('click',()=>{cancelAnimationFrame(raAnim);grains=[];for(const e of[raC,$('ra-ec')])e.classList.remove('choc');ouvrirCoffre()});
raC.addEventListener('click',()=>{if(ra.classList.contains('ouvert'))return;raO.trouve?.({camera:!!raS,gyroscope:raCap});ouvrirCoffre()});
$('ra-p').addEventListener('click',async()=>{
 $('ra-p').disabled=true;
 try{const k=2,W=innerWidth*k,H=innerHeight*k,c=toile(W,H),x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#123f57');g.addColorStop(.6,'#2c7a4b');g.addColorStop(1,'#12301f');x.fillStyle=g;x.fillRect(0,0,W,H);
  if(raS&&raV.videoWidth){const q=Math.max(W/raV.videoWidth,H/raV.videoHeight),a=raV.videoWidth*q,b=raV.videoHeight*q;x.drawImage(raV,(W-a)/2,(H-b)/2,a,b)}
  const q=raC.getBoundingClientRect(),vu=raVu; // position au moment de l'appui
  if(vu)x.drawImage(raW.hidden?raI:raW,q.left*k,q.top*k,q.width*k,q.height*k);
  const b=await jpeg(c,.92);const o=raO;raFermer();await o.photo?.(new File([b],'coffre.jpg',{type:'image/jpeg'}))
 }catch(e){$('ra-m').textContent='La photo n’a pas marché. Essaie encore.'}
 $('ra-p').disabled=false});
addEventListener('pagehide',()=>{if(!ra.hidden)raFermer()});

return {boussole,arreter,montrer,tresor,etat:()=>({cible,pos,cap,souci})};
})();
