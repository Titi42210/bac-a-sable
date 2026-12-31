{
const $=i=>document.getElementById(i), SIZES=[2,3,4,5], KEY='ipso-points-v1';
// Couleur et étoiles se déduisent du numéro : reste de la division par 5, et tranches données dans lecteur.js.
const COL=['orange','magenta','jaune','vert','bleu'], HEX={orange:'#ff8a4c',magenta:'#f4488e',jaune:'#f5dc4a',vert:'#58c25a',bleu:'#3b9be0'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pl=(n,w)=>n+' '+w+(n>1?'s':'');
const blank=()=>({rows:SIZES.map(n=>Array.from({length:n},()=>({n:null,c:null,s:0,d:false}))),star:false});
let S={players:[],round:1,parity:false,open:null}, cur=null, tour=0, ouvrier=null, url=null;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.players))S={...S,...o}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

function scoreRow(r,parity){
  if(r.some(k=>!k.n))return{pts:0,st:0,ok:false,txt:'À compléter'};
  if(r.some((k,i)=>i&&k.n<=r[i-1].n))return{pts:0,st:0,ok:false,txt:'Pas croissante : 0 point'};
  const same=r.every(k=>k.c===r[0].c), st=r.reduce((a,k)=>a+k.s,0), par=parity&&r.every(k=>k.n%2===r[0].n%2);
  const base=r.length*(same?2:1), pts=base+st+(par?r.length:0);
  const parts=[base+(same?' (même couleur)':' (cartes)')];
  if(st)parts.push(pl(st,'étoile'));if(par)parts.push(r.length+(r[0].n%2?' (tout impair)':' (tout pair)'));
  return{pts,st,ok:true,txt:pl(pts,'point')+(parts.length>1||same?' = '+parts.join(' + '):'')};
}
const scoreHand=(h,parity)=>{const L=h.rows.map(r=>scoreRow(r,parity));return{L,pts:L.reduce((a,l)=>a+l.pts,0)+(h.star?3:0),st:L.reduce((a,l)=>a+l.st,0)}};
const sum=p=>p.scores.reduce((a,x)=>a+(x?x.pts:0),0), stars=p=>p.scores.reduce((a,x)=>a+(x?x.st:0),0);
const done=p=>p.scores[S.round-1];

function home(){
  $('home').hidden=false;$('count').hidden=true;
  $('ttl').textContent='Manche '+S.round;
  const all=S.players.length&&S.players.every(done), rank=[...S.players].sort((a,b)=>sum(b)-sum(a)||stars(b)-stars(a));
  let t="Ajoute les joueurs, puis photographie la pyramide de chacun.";
  if(S.players.length)t='Touche « Compter » pour chaque joueur.';
  if(all){const a=rank[0],tied=rank.filter(p=>sum(p)===sum(a)&&stars(p)===stars(a));
    t=tied.length>1&&S.players.length>1?'Égalité entre '+tied.map(p=>p.name).join(' et ')+', même aux étoiles.':a.name+' est en tête avec '+pl(sum(a),'point')+(rank[1]&&sum(rank[1])===sum(a)?', grâce à ses étoiles.':'.')}
  $('lead').textContent=t;
  $('players').innerHTML=S.players.map((p,i)=>{const d=done(p);return`<div class="pl"><b>${esc(p.name)}</b><strong>${sum(p)}</strong><div class="act"><button data-go="${i}" class="${d?'':'main'}">${d?'Corriger ('+d.pts+' cette manche)':'Compter'}</button>${p.scores.some(Boolean)?'':`<button data-del="${i}" aria-label="Retirer ${esc(p.name)}">Retirer</button>`}</div></div>`}).join('');
  $('add').hidden=S.players.length>=6;$('parity').checked=S.parity;
  $('next').hidden=!all;$('reset').hidden=!S.players.some(p=>p.scores.some(Boolean));$('sure').hidden=true;
  $('hist').innerHTML=S.round>1?`<div style="overflow-x:auto"><table><tr><th>Manche</th>${S.players.map(p=>`<th>${esc(p.name)}</th>`).join('')}</tr>${Array.from({length:S.round},(_,r)=>`<tr><td>${r+1}</td>${S.players.map(p=>`<td>${p.scores[r]?p.scores[r].pts:'–'}</td>`).join('')}</tr>`).join('')}<tr><td>Total</td>${S.players.map(p=>`<td>${sum(p)}</td>`).join('')}</tr></table></div>`:'';
}
function openHand(i){
  const p=S.players[i],d=done(p);
  if(!(S.open&&S.open.i===i))S.open={i,hand:d?structuredClone(d.hand):blank()};
  keep();showPhoto(null);say('');$('home').hidden=true;$('count').hidden=false;$('name').textContent=p.name;scrollTo(0,0);hand();
}
function hand(){
  const h=S.open.hand,R=scoreHand(h,S.parity),seen={};
  h.rows.flat().forEach(k=>k.n&&(seen[k.n]=(seen[k.n]||0)+1));
  $('pyr').innerHTML=h.rows.map((r,y)=>`<div class="line ${R.L[y].ok?'':'dead'}"><div class="cards">${r.map((k,x)=>`<button class="card ${k.n?'':'empty'} ${k.d||seen[k.n]>1?'doubt':''}" style="--c:${HEX[k.c]||'#777ca8'}" data-c="${y},${x}" aria-label="Ligne ${y+1}, carte ${x+1} : ${k.n?k.n+' '+k.c+', '+pl(k.s,'étoile'):'vide'}${k.d||seen[k.n]>1?', à vérifier':''}"><i></i><span>${k.n||'+'}</span>${k.s?`<em>${'★'.repeat(k.s)}</em>`:''}</button>`).join('')}</div><div class="res ${R.L[y].ok?'ok':''}">${R.L[y].txt}</div></div>`).join('');
  const miss=h.rows.flat().filter(k=>!k.n).length;
  $('star').checked=h.star;$('tot').textContent=R.pts;$('save').disabled=miss>0;$('save').textContent=miss?'Manque '+pl(miss,'carte'):'Valider';keep();
}
const say=t=>{$('msg').textContent=t;$('msg').hidden=!t};
function showPhoto(f){if(url)URL.revokeObjectURL(url);url=f?URL.createObjectURL(f):null;$('shot').hidden=!f;if(f)$('shot').src=url;else $('shot').removeAttribute('src')}

function adopt(o){
  const h=blank();let found=0;
  h.rows.forEach((r,y)=>r.forEach((k,x)=>{const a=o.rows[y]&&o.rows[y][x];if(!a)return;found++;
    k.n=a.n;k.c=a.c;k.s=a.s;k.d=!a.sure}));
  return{h,found};
}
// Toute étape trop longue est abandonnée : l'appli ne reste jamais bloquée sur une photo.
const limite=(p,ms)=>{let t;return Promise.race([p,new Promise((_,non)=>t=setTimeout(()=>non('trop long'),ms))]).finally(()=>clearTimeout(t))};
const image=f=>new Promise((ok,non)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{ok(im);setTimeout(()=>URL.revokeObjectURL(u),2000)};im.onerror=e=>{URL.revokeObjectURL(u);non(e)};im.src=u});
// Réduit la photo (fichier ou vue de la caméra) à 1800 points : assez pour lire, léger pour la mémoire.
async function reduire(src){
  const im=src instanceof Blob?await(self.createImageBitmap?createImageBitmap(src).catch(()=>image(src)):image(src)):src;
  const w=im.videoWidth||im.naturalWidth||im.width,h=im.videoHeight||im.naturalHeight||im.height,s=Math.min(1,1800/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);if(im.close)im.close();return c;
}
// Un ouvrier neuf par photo, fermé aussitôt après : js/ouvrier.js lit les cartes à côté de l'affichage.
const fermeOuvrier=()=>{if(ouvrier){ouvrier.terminate();ouvrier=null}};
const lire=im=>new Promise((ok,non)=>{fermeOuvrier();ouvrier=new Worker('js/ouvrier.js');ouvrier.onmessage=e=>ok(e.data);ouvrier.onerror=non;ouvrier.postMessage({width:im.width,height:im.height,data:im.data},[im.data.buffer])});
async function photo(src){
  if(!src||!S.open)return;
  const slot=S.open,my=++tour;showPhoto(null);say('');busy(true);
  try{
    const c=await limite(reduire(src),15000),im=c.getContext('2d').getImageData(0,0,c.width,c.height),vue=await limite(new Promise(ok=>c.toBlob(ok,'image/jpeg',.85)),8000);c.width=c.height=0;
    if(tour!==my||S.open!==slot)return;if(vue)showPhoto(vue);
    const o=await limite(lire(im),40000);if(tour!==my||S.open!==slot)return;
    const{h,found}=adopt(o);
    if(!found){say("Je n'ai pas trouvé de pyramide sur cette photo. Reprends-la vue du dessus, avec plus de lumière, ou touche les cases pour saisir les cartes.");return}
    h.star=slot.hand.star;slot.hand=h;hand();
    const q=document.querySelectorAll('.doubt').length;
    say((found<14?pl(found,'carte')+' sur 14 lues. Touche les cases « + » pour compléter. ':'')+(q?'Vérifie '+(q>1?'les '+q+' cartes marquées':'la carte marquée')+' « ? », touche pour corriger. ':'')+'Compare avec la photo avant de valider, et coche la carte Étoile si elle est gardée.');
  }catch(x){if(tour===my)say("La photo n'a pas pu être lue ("+(x==='trop long'?'trop long':'erreur')+"). Réessaie, ou touche les cases pour saisir les cartes.")}
  finally{if(tour===my){fermeOuvrier();busy(false)}}
}
// La caméra s'ouvre dans la page : le téléphone n'a pas à quitter l'appli, donc ne risque pas de la fermer.
let flux=null,appel=0;
const eteint=()=>{appel++;if(flux)flux.getTracks().forEach(t=>t.stop());flux=null;$('vid').srcObject=null;$('vue').hidden=true;if(!occupe())$('pick').hidden=false};
async function camera(){
  const my=++appel;say('');showPhoto(null);
  try{
    const f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1920}}});
    if(my!==appel||!S.open){f.getTracks().forEach(t=>t.stop());return}
    flux=f;$('vid').srcObject=f;$('pick').hidden=true;$('vue').hidden=false;$('vue').scrollIntoView({block:'center'});$('vid').play().catch(()=>{});
  }catch{if(my===appel){$('secours').hidden=false;say("La caméra n'a pas pu s'ouvrir ici. Autorise-la pour ce site, ou utilise le bouton « Ouvrir l'appareil photo du téléphone ».")}}
}
async function clic(){
  const v=$('vid');if(!v.videoWidth)return;
  const c=await reduire(v);eteint();const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.95));if(b)photo(b);
}
const occupe=()=>!$('busy').hidden;
const busy=b=>{$('busy').hidden=!b;$('pick').hidden=b;$('pyr').inert=b;if(b)$('save').disabled=true;else if(S.open)hand()};
const arret=()=>{tour++;fermeOuvrier();busy(false);eteint()};
const quit=()=>{arret();S.open=null;keep();showPhoto(null);home()};

let typed='';
const card=()=>S.open.hand.rows[cur[0]][cur[1]];
function edit(y,x){cur=[y,x];typed='';sheet();if(!$('dlg').open)$('dlg').showModal()}
function sheet(){const k=card();$('num').textContent=k.n||'–';
  $('sts').innerHTML=[0,1,2,3].map(n=>`<button data-s="${n}" aria-pressed="${k.s===n}">${n} ★</button>`).join('');
  $('cols').innerHTML=COL.map(c=>`<button data-k="${c}" style="--c:${HEX[c]}" aria-pressed="${k.c===c}">${c}</button>`).join('');
  hand();}
$('pad').innerHTML=[1,2,3,4,5,6,7,8,9,'Effacer',0].map(n=>`<button data-n="${n}">${n}</button>`).join('');
$('pad').onclick=e=>{const v=e.target.dataset.n;if(v==null)return;const k=card();
  if(v==='Effacer')typed='';else{const t=typed+v;typed=+t>=1&&+t<=90?t:+v?v:typed}
  k.n=typed?+typed:null;k.c=k.n?COL[k.n%5]:null;k.s=Lecteur.ETOILES(k.n);k.d=false;sheet()};
$('sts').onclick=e=>{const v=e.target.dataset.s;if(v!=null){card().s=+v;card().d=false;sheet()}};
$('cols').onclick=e=>{const v=e.target.dataset.k;if(v){card().c=v;card().d=false;sheet()}};
$('fwd').onclick=()=>{card().d=false;let[y,x]=cur;if(++x>=SIZES[y]){x=0;y++}if(y>3){$('dlg').close();hand()}else edit(y,x)};
$('close').onclick=()=>$('dlg').close();
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
$('pyr').onclick=e=>{const b=e.target.closest('[data-c]');if(b)edit(...b.dataset.c.split(',').map(Number))};
$('star').onchange=e=>{S.open.hand.star=e.target.checked;hand();if(occupe())$('save').disabled=true};
$('save').onclick=()=>{const p=S.players[S.open.i],h=S.open.hand;while(p.scores.length<S.round)p.scores.push(null);p.scores[S.round-1]={hand:h};h.rows.flat().forEach(k=>k.d=false);fill(p);quit();scrollTo(0,0)};
const fill=p=>p.scores.forEach(d=>{if(d){const r=scoreHand(d.hand,S.parity);d.pts=r.pts;d.st=r.st}});
$('back').onclick=quit;$('stop').onclick=arret;
const ATT=KEY+'-attente',note=v=>{try{v?sessionStorage.setItem(ATT,'1'):sessionStorage.removeItem(ATT)}catch{}};
$('cam').onclick=$('gal').onclick=()=>note(true);
$('cam').onchange=$('gal').onchange=e=>{note(false);const f=e.target.files[0];e.target.value='';photo(f)};
$('shoot').onclick=camera;$('clic').onclick=clic;$('fin').onclick=eteint;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&flux)eteint()});
$('add').onsubmit=e=>{e.preventDefault();const n=$('who').value.trim();if(!n)return;S.players.push({name:n,scores:[]});$('who').value='';keep();home()};
$('players').onclick=e=>{const d=e.target.dataset;if(d.go)openHand(+d.go);if(d.del){S.players.splice(+d.del,1);keep();home()}};
$('parity').onchange=e=>{S.parity=e.target.checked;S.players.forEach(fill);keep();home()};
$('next').onclick=()=>{S.round++;keep();home();scrollTo(0,0)};
$('reset').onclick=()=>$('sure').hidden=false;$('no').onclick=()=>$('sure').hidden=true;
$('yes').onclick=()=>{S.players.forEach(p=>p.scores=[]);S.round=1;S.open=null;keep();home();scrollTo(0,0)};
if(S.open&&S.players[S.open.i])openHand(S.open.i);else home();
try{if(sessionStorage.getItem(ATT)&&S.open)say("Le téléphone a rechargé l'appli pendant la photo, qui n'a pas été reçue. Tes scores sont gardés : reprends la photo avec « Prendre la photo ».")}catch{}note(false);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
