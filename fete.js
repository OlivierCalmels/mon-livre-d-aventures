// La fête d'une énigme réussie : la porte d'un temple s'ouvre et les lettres gagnées en sortent.
// fete({lettres, titre, texte, suite, signe, fermer}) ; « signe » est un dessin SVG posé sur le fronton.
{
const CSS=`
.fete{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;color:#fff;background:radial-gradient(circle at 50% 42%,#2f6b4a,#12301f 62%,#0a1c12)}
.fete::backdrop{background:#0a1c12}
.fete canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.f-in{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:env(safe-area-inset-top) 18px env(safe-area-inset-bottom);text-align:center}
.f-sc{position:relative;width:320px;height:330px;flex:none;zoom:var(--z,1);animation:f-pop .5s cubic-bezier(.2,1.6,.5,1) both}
.f-ray{pointer-events:none;position:absolute;left:50%;top:205px;width:1100px;height:1100px;margin:-550px;border-radius:50%;background:repeating-conic-gradient(#ffd23f66 0 9deg,#ffd23f00 9deg 22deg);-webkit-mask:radial-gradient(#000,#0000 66%);mask:radial-gradient(#000,#0000 66%);animation:f-tour 26s linear infinite,f-voir .9s 1.5s both}
.f-sc>svg{position:absolute;inset:0;width:100%;height:100%}
.f-baie{position:absolute;left:100px;top:122px;width:120px;height:166px;perspective:520px;background:radial-gradient(ellipse at 50% 60%,#fffdf0,#ffe27a 45%,#f0a422);box-shadow:0 0 70px 26px #ffd23f99;animation:f-lueur 1.4s .9s both}
.f-p{position:absolute;top:0;width:60px;height:166px;transform-style:preserve-3d}
.f-p svg{display:block;width:100%;height:100%}
.f-g{left:0;transform-origin:0 50%;transform:rotateY(-108deg);animation:f-g 1.3s 1s cubic-bezier(.6,0,.25,1) both,f-tremble .1s .45s 5}
.f-d{right:0;transform-origin:100% 50%;transform:rotateY(108deg);animation:f-d 1.3s 1s cubic-bezier(.6,0,.25,1) both,f-tremble .1s .5s 5}
.f-l{position:absolute;left:0;right:0;top:142px;display:flex;justify-content:center;flex-wrap:wrap;gap:8px}
.f-l b{font:800 80px/112px Grandstander,sans-serif;width:112px;height:112px;border-radius:26px;background:#ffd23f;color:#12301f;border:4px solid #fff;box-shadow:0 8px 24px #0008;animation:f-sort 1.1s calc(1.9s + var(--k)*.22s) cubic-bezier(.2,1.35,.45,1) both,f-danse 1.5s calc(3.1s + var(--k)*.22s) ease-in-out infinite}
.f-l:has(b+b) b{width:84px;height:84px;font-size:60px;line-height:84px;border-radius:20px}
.f-l.n b:nth-child(n){width:62px;height:62px;font-size:44px;line-height:62px;border-radius:15px}
.fete h2,.fete p,.fete button{position:relative;z-index:1}
.fete h2{font:800 46px/1.05 Grandstander,sans-serif;margin:0;color:#ffd23f;animation:f-pop .6s 2.7s cubic-bezier(.2,1.8,.5,1) both}
.fete p{font:700 19px/1.4 Nunito,sans-serif;margin:0;max-width:330px;animation:f-voir .5s 3s both}
.fete button{margin-top:8px;font-size:18px;padding:14px 20px;background:#ffd23f;color:#12301f;border-color:#fff;animation:f-pop .5s 3.3s cubic-bezier(.2,1.6,.5,1) both}
.fete.fin .f-l b{animation:f-sac .45s ease-in forwards}.fete.fin{animation:f-part .3s .3s forwards}
@keyframes f-pop{from{transform:scale(.3);opacity:0}}
@keyframes f-voir{from{opacity:0}}
@keyframes f-tour{to{transform:rotate(360deg)}}
@keyframes f-lueur{from{box-shadow:0 0 0 0 #ffd23f00}}
@keyframes f-g{from{transform:none}}@keyframes f-d{from{transform:none}}
@keyframes f-tremble{50%{transform:translateX(2.5px)}}
@keyframes f-sort{from{transform:translateY(60px) scale(.05) rotate(-200deg);opacity:0}25%{opacity:1}}
@keyframes f-danse{50%{transform:translateY(-9px) rotate(4deg)}}
@keyframes f-sac{to{transform:translateY(340px) scale(.2) rotate(120deg);opacity:0}}
@keyframes f-part{to{opacity:0}}`;
const col=x=>`<path d="M${x-13} 122h26v10h-26zM${x-13} 278h26v10h-26z" fill="#f3e2b5"/><path d="M${x-9} 132h18l1.500 146h-21z" fill="#e2c98f"/><path d="M${x-4} 134v142M${x+3} 134v142" stroke="#b99a5b" stroke-width="2"/>`;
const TEMPLE=s=>`<svg viewBox="0 0 320 330" aria-hidden="true"><path d="M6 318h308v12H6zM20 303h280v15H20zM34 288h252v15H34z" fill="#d9bf85"/><path d="M6 318h308M20 303h280M34 288h252" stroke="#fff3d0" stroke-width="3"/><path fill-rule="evenodd" d="M40 118h240v170H40zM100 122v166h120V122z" fill="#a98a4e"/>${[50,84,236,270].map(col).join('')}<path d="M28 98h264v24H28z" fill="#efdba8"/><path d="M28 100h264" stroke="#fff3d0" stroke-width="4"/><path d="M42 110h236" stroke="#b99a5b" stroke-width="4" stroke-dasharray="10 8"/><path d="M160 14 306 98H14z" fill="#efdba8"/><path d="M160 32 262 90H58z" fill="#8ad6f2"/><path d="M160 14 306 98H14z" fill="none" stroke="#fff3d0" stroke-width="4" stroke-linejoin="round"/><g transform="translate(157 69) scale(.8)">${s||''}</g></svg>`;
// Un demi-soleil gravé sur chaque battant, complet quand la porte est fermée.
const BATTANT=g=>`<svg viewBox="0 0 60 166" aria-hidden="true"><g${g?'':' transform="translate(60 0) scale(-1 1)"'}><path d="M0 0h60v166H0z" fill="#8c7446"/><path d="M5 6h55v154H5z" fill="#b59a62"/><path d="M60 0v166" stroke="#5e4c2a" stroke-width="2"/><path d="M60 58a25 25 0 0 0 0 50" fill="#ffd23f" stroke="#6b5730" stroke-width="3"/><path d="M60 48V36M43 53l-7-10M31 66l-11-6M27 83H15M31 100l-11 6M43 113l-7 10M60 118v12" stroke="#6b5730" stroke-width="4" stroke-linecap="round"/><path d="M14 18h36M14 148h36" stroke="#6b5730" stroke-width="3"/></g></svg>`;
let ac;
function son(){try{
 ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const t=ac.currentTime+.05,v=ac.createGain();v.gain.value=.5;v.connect(ac.destination);
 // La pierre qui gronde
 const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let y=0;for(let i=0;i<d.length;i++){y=y*.97+(Math.random()*2-1)*.1;d[i]=y*3}
 const f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=320;n.buffer=b;n.connect(f).connect(g).connect(v);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.5);g.gain.linearRampToValueAtTime(1,t+1.2);g.gain.linearRampToValueAtTime(0,t+1.95);n.start(t);
 const note=(h,q,l,type,a)=>{const o=ac.createOscillator(),e=ac.createGain();o.type=type;o.frequency.value=h;o.connect(e).connect(v);e.gain.setValueAtTime(0,t+q);e.gain.linearRampToValueAtTime(a,t+q+.015);e.gain.exponentialRampToValueAtTime(.001,t+q+l);o.start(t+q);o.stop(t+q+l+.05)};
 // La lumière qui scintille, puis la fanfare
 [784,988,1175,1568,1976,2349].forEach((h,i)=>note(h,1.55+i*.075,.7,'sine',.16));
 [[523,0,.2],[659,.15,.2],[784,.3,.2],[1047,.45,.9],[784,.45,.9],[659,.45,.9]].forEach(([h,q,l])=>{note(h,2.45+q,l,'triangle',.24);note(h,2.45+q,l,'square',.035)});
}catch(e){}}
function confettis(c){
 const x=c.getContext('2d'),r=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight,C=['#ffd23f','#ff5a3c','#8ad6f2','#bfe58f','#fff','#c98bff'];c.width=W*r;c.height=H*r;x.scale(r,r);
 const P=Array.from({length:130},(_,i)=>{const a=-Math.PI/2+(Math.random()-.5)*2.3,v=5+Math.random()*11;return{x:W/2,y:H*.42,u:Math.cos(a)*v*.8,v:Math.sin(a)*v,a:Math.random()*6,w:5+Math.random()*7,c:C[i%6],s:(Math.random()-.5)*.3}});
 let avant=performance.now();const fin=avant+5200;
 (function pas(t){const k=Math.min(3,(t-avant)/16.7);avant=t;x.clearRect(0,0,W,H);if(t>fin||!c.isConnected)return;
  for(const p of P){p.v+=.17*k;p.u*=1-.012*k;p.v*=1-.018*k;p.x+=p.u*k;p.y+=p.v*k;p.a+=p.s*k;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.scale(1,Math.cos(p.a*2.3));x.fillStyle=p.c;x.fillRect(-p.w/2,-p.w/3,p.w,p.w*.66);x.restore()}
  requestAnimationFrame(pas)})(avant)}
window.fete=({lettres,titre,texte,suite='Continuer',signe,fermer})=>{
 if(!document.getElementById('fete-css'))document.head.insertAdjacentHTML('beforeend',`<style id="fete-css">${CSS}</style>`);
 document.querySelector('.fete')?.remove();
 const d=document.createElement('dialog'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,debut=performance.now(),zt=+getComputedStyle(document.documentElement).getPropertyValue('--zt')||1;
 d.className='fete';d.setAttribute('aria-label',titre);d.style.setProperty('--z',Math.max(.6,Math.min(1.15,(innerHeight-(zt-1)*330)/680)));
 d.innerHTML=`<div class="f-in"><div class="f-sc"><div class="f-ray"></div>${TEMPLE(signe)}<div class="f-baie"><div class="f-p f-g">${BATTANT(1)}</div><div class="f-p f-d">${BATTANT(0)}</div></div><div class="f-l${lettres.length>2?' n':''}">${lettres.map((l,k)=>`<b style="--k:${k}">${l}</b>`).join('')}</div></div><h2>${titre}</h2><p>${texte}</p><button data-fete>${suite}</button></div><canvas aria-hidden="true"></canvas>`;
 document.body.append(d);d.showModal();son();if(!calme)setTimeout(()=>d.isConnected&&confettis(d.querySelector('canvas')),2350);
 let parti=false;const clore=()=>{if(parti)return;parti=true;d.classList.add('fin');setTimeout(()=>{d.close();d.remove();fermer?.()},calme?0:600)};
 d.addEventListener('cancel',e=>{e.preventDefault();clore()});
 // Un double appui sur la dernière lettre ne doit pas fermer la fête avant qu'on la voie.
 d.querySelector('button').addEventListener('click',()=>{if(performance.now()-debut>1500)clore()});
};
}
