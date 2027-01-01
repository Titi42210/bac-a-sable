{
const $=i=>document.getElementById(i), SIZES=[2,3,4,5], KEY='ipso-points-v1';
// Couleur et étoiles se déduisent du numéro : reste de la division par 5, et tranches données dans lecteur.js.
const COL=['orange','magenta','jaune','vert','bleu'], HEX={orange:'#ff8a4c',magenta:'#f4488e',jaune:'#f5dc4a',vert:'#58c25a',bleu:'#3b9be0'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pl=(n,w)=>n+' '+w+(n>1?'s':'');
const blank=()=>({rows:SIZES.map(n=>Array.from({length:n},()=>({n:null,c:null,s:0,d:false}))),star:false});
let G=[];
let S={players:[],round:1,parity:false,open:null,max:0,fin:false,id:0}, cur=null, tour=0, ouvrier=null, url=null;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.players))S={...S,...o}}catch{}
try{const o=JSON.parse(localStorage.getItem(KEY+'-histoire'));if(Array.isArray(o))G=o.filter(g=>g&&Array.isArray(g.j)&&g.j.length)}catch{}
// À plusieurs téléphones : I = partie suivie en invité (rangée à part, la partie du téléphone n'est pas touchée).
let I=null;try{I=JSON.parse(localStorage.getItem(KEY+'-invite'))}catch{}
const mienne=S;if(I&&I.S&&Array.isArray(I.S.players))S=I.S;else I=null;
const cle=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
S.players.forEach(p=>p.k=p.k||cle());
const keep=()=>{try{if(I){I.S=S;localStorage.setItem(KEY+'-invite',JSON.stringify(I))}else localStorage.setItem(KEY,JSON.stringify(S))}catch{}if(!I)diffuse()};
const vue=v=>{for(const i of['home','count','histo','regles'])$(i).hidden=i!==v;document.querySelectorAll('#nav button').forEach(b=>b.dataset.v===(v==='count'?'home':v)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))};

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

// À égalité de points, les étoiles départagent ; à égalité parfaite, même rang.
const classe=()=>{const r=[...S.players].sort((a,b)=>sum(b)-sum(a)||stars(b)-stars(a));return r.map(p=>({p,rang:1+r.findIndex(q=>sum(q)===sum(p)&&stars(q)===stars(p))}))};
const meilleure=()=>{let m=null;S.players.forEach(p=>p.scores.forEach((d,i)=>{if(d&&(!m||d.pts>m.pts))m={nom:p.name,pts:d.pts,manche:i+1,hand:d.hand}}));return m};
const liste=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
// Une partie terminée est rangée dans l'historique ; une correction la met à jour au lieu d'en ajouter une.
function range(){
  if(!S.id)S.id=Date.now();const m=meilleure(),g={id:S.id,le:S.id,manches:S.round,parity:S.parity,j:classe().map(({p,rang})=>({nom:p.name,pts:sum(p),rang,manches:p.scores.map(d=>d?d.pts:0)})),top:m};
  const i=G.findIndex(x=>x.id===S.id);if(i<0)G.push(g);else G[i]=g;G=G.slice(-300);histKeep();
}
const histKeep=()=>{try{localStorage.setItem(KEY+'-histoire',JSON.stringify(G))}catch{}};

// Le classement bouge en direct : quand l'ordre change, chaque carte glisse de son ancienne place à la nouvelle.
let places={},ordre='',mouv=null;
function glisse(){
  const L=[...$('players').children],o=L.map(e=>e.dataset.p).join(),N={};L.forEach(e=>N[e.dataset.p]=e.offsetTop);
  if(ordre&&o!==ordre&&L.every(e=>e.dataset.p in places)){mouv={t:performance.now(),d:{}};for(const k in N)mouv.d[k]=places[k]-N[k]}
  ordre=o;places=N;const t=mouv?performance.now()-mouv.t:1e9;
  if(t>700||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  L.forEach(e=>{const d=mouv.d[e.dataset.p];if(!d)return;e.style.zIndex=d>0?2:1;e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:700,easing:'cubic-bezier(.3,1.3,.5,1)'}).currentTime=t});
}
function home(){
  vue('home');const invite=!!I,pluriel=invite||!!S.code;
  const all=S.players.length>0&&S.players.every(done),vu=S.players.some(p=>p.scores.some(Boolean)),rang=classe();
  if(all&&S.max&&S.round>=S.max)S.fin=true;if(!all)S.fin=false;
  if(S.fin){range();keep()}
  const tete=rang.filter(r=>r.rang===1).map(r=>r.p),seul=S.players.length<2;
  $('ttl').textContent=S.fin?'Partie terminée':'Manche '+S.round+(S.max?' sur '+S.max:'');
  let t="Ajoute les joueurs, puis photographie la pyramide de chacun.";
  if(S.players.length)t='Touche « Compter » pour chaque joueur.';
  if(all){const a=tete[0],aux=rang[1]&&sum(rang[1].p)===sum(a);
    t=tete.length>1?'Égalité entre '+liste(tete.map(p=>p.name))+', même aux étoiles.':seul?'Total : '+pl(sum(a),'point')+'.':a.name+(S.fin?' gagne avec ':' est en tête avec ')+pl(sum(a),'point')+(aux?', grâce aux étoiles.':'.')}
  const reste=S.players.filter(p=>!done(p));
  if(pluriel&&!all&&reste.length<S.players.length)t='On attend encore '+liste(reste.map(p=>p.name))+'.';
  else if(pluriel&&!monJoueur()&&S.players.length&&!S.fin)t=invite?"Touche « C'est moi » sur ton prénom, ou ajoute-le.":"Touche « C'est moi » sur ton prénom : les autres téléphones te laisseront te compter.";
  else if(pluriel&&!all)t='Compte ta pyramide, et celles des joueurs sans téléphone.';
  else if(invite&&all&&!S.fin)t+=' La manche suivante se lance sur le téléphone qui a créé la partie.';
  $('lead').textContent=t;
  const m=S.fin&&meilleure();$('podium').hidden=!S.fin;
  if(S.fin){const q=rang.slice(0,3),o=q.length===3?[q[1],q[0],q[2]]:q.length===2?[q[1],q[0]]:q;
    $('podium').innerHTML=`<div class="marches">${o.map(({p,rang})=>`<div class="r${rang}"><b>${esc(p.name)}</b><strong>${sum(p)}<small>${rang===1?'1er':rang+'e'}</small></strong></div>`).join('')}</div>${m?`<p class="note" style="margin-top:0">Meilleure manche : ${esc(m.nom)}, ${pl(m.pts,'point')}${S.round>1?' à la manche '+m.manche:''}.</p>`:''}`}
  // Un joueur qui a son propre téléphone en ligne se compte là-bas ; tous les autres se comptent de partout.
  const mien=monJoueur();
  $('players').innerHTML=rang.map(({p,rang:r})=>{const i=S.players.indexOf(p),d=done(p),moi=pluriel&&p.k===mien,ligne=presents().includes(p.k)&&!moi,nom=esc(p.name);
    const etat=pluriel&&!moi&&(S.venus||[]).includes(p.k)?`<small class="lie ${ligne?'':'non'}">${ligne?'en ligne':'hors ligne'}</small>`:'';
    const choix=pluriel&&!mien&&!ligne?`<button data-moi="${esc(p.k)}" class="${invite?'main':''}">C'est moi</button>`:'';
    const compte=ligne?`<span class="soft">${d?pl(d.pts,'point')+' cette manche':'Se compte sur son téléphone'}</span>`:invite&&!mien?'':`<button data-go="${i}" class="${d?'':'main'}">${d?'Corriger ('+d.pts+' cette manche)':'Compter'}</button>`;
    const retire=invite||ligne||p.scores.some(Boolean)?'':`<button data-del="${i}" aria-label="Retirer ${nom}">Retirer</button>`;
    return`<div data-p="${esc(p.k)}" class="pl ${moi?'moi':''}"><b>${nom}${etat}${vu&&!seul?`<small>${r===1?'1er':r+'e'}</small>`:''}</b><strong>${sum(p)}</strong><div class="act">${compte}${choix}${retire}</div></div>`}).join('');
  glisse();
  $('add').hidden=S.players.length>=6||S.fin;$('parity').checked=S.parity;$('reglages').hidden=S.fin;
  $('max').innerHTML=[0,1,2,3,4,5,6].filter(n=>!n||n>=S.round).map(n=>`<button data-m="${n}" aria-pressed="${S.max===n}">${n||'Libre'}</button>`).join('');
  $('next').hidden=!all||S.fin;$('finir').hidden=!all||S.fin;$('rejouer').hidden=$('prolonger').hidden=!S.fin;
  $('reset').hidden=!vu||S.fin;$('sure').hidden=true;$('add').hidden=$('add').hidden||(invite&&S.players.some(p=>p.k===I.moi));if(invite)for(const i of['reglages','next','finir','rejouer','prolonger','reset'])$(i).hidden=true;$('parity').disabled=invite;etatLien();
  const M=Array.from({length:S.round},(_,r)=>r),top=M.map(r=>Math.max(...S.players.map(p=>p.scores[r]?p.scores[r].pts:-1)));
  $('hist').innerHTML=vu&&(S.round>1||S.fin)?`<h3>${S.fin?'Classement final':'Classement'}</h3><div style="overflow-x:auto"><table class="clas"><tr><th></th><th>Joueur</th>${M.map(r=>`<th>M${r+1}</th>`).join('')}<th>Total</th></tr>${rang.map(({p,rang})=>`<tr><td>${rang}</td><td>${esc(p.name)}</td>${M.map(r=>{const d=p.scores[r];return`<td${d&&d.pts===top[r]&&!seul?' class="top"':''}>${d?d.pts:'–'}</td>`}).join('')}<td>${sum(p)}</td></tr>`).join('')}</table></div>${seul?'':'<p class="soft">Souligné : le meilleur score de la manche.</p>'}`:'';
}
function histoire(){
  vue('histo');$('sur2').hidden=true;scrollTo(0,0);
  const P={};let top=null,rec=null;
  G.forEach(g=>{if(g.top&&(!top||g.top.pts>top.pts))top=g.top;g.j.forEach(j=>{const k=j.nom.trim().toLowerCase(),p=P[k]||(P[k]={nom:j.nom,v:0,n:0,pts:0,m:0});p.nom=j.nom;p.n++;if(j.rang===1&&g.j.length>1)p.v++;p.pts+=j.pts;p.m+=g.manches;if(!rec||j.pts>rec.pts)rec={nom:j.nom,pts:j.pts,m:g.manches}})});
  const L=Object.values(P).sort((a,b)=>b.v-a.v||b.pts/b.m-a.pts/a.m),vir=x=>x.toFixed(1).replace('.',',');
  $('vider').hidden=!G.length;
  $('stats').innerHTML=!G.length?'<p>Aucune partie terminée pour le moment.</p>':`<div class="bilan"><div>Parties jouées<strong>${G.length}</strong></div><div>Record d'une partie<strong>${rec.pts}</strong><span class="soft">${esc(rec.nom)}, en ${pl(rec.m,'manche')}</span></div></div>
  <h3>Les joueurs</h3><div style="overflow-x:auto"><table><tr><th>Joueur</th><th>Victoires</th><th>Parties</th><th>Moyenne par manche</th></tr>${L.map(p=>`<tr><td>${esc(p.nom)}</td><td>${p.v}</td><td>${p.n}</td><td>${vir(p.pts/p.m)}</td></tr>`).join('')}</table></div>
  ${top&&top.hand?`<h3>Meilleure pyramide</h3><p>${esc(top.nom)}, ${pl(top.pts,'point')}${top.hand.star?' avec la carte Étoile':''}.</p><div class="mini">${top.hand.rows.map(r=>`<div class="line"><div class="cards">${r.map(k=>`<span class="card" style="--c:${HEX[k.c]||'#777ca8'};display:flex;align-items:center;justify-content:center"><i></i><span>${+k.n||''}</span>${k.s?`<em>${'★'.repeat(+k.s)}</em>`:''}</span>`).join('')}</div></div>`).join('')}</div>`:''}
  <h3>Dernières parties</h3>${G.slice(-15).reverse().map(g=>`<div class="partie"><span class="soft">${new Date(g.le).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}, ${pl(g.manches,'manche')}</span><br>${g.j.map(j=>`${j.rang===1&&g.j.length>1?'<b>'+esc(j.nom)+'</b>':esc(j.nom)} ${j.pts}`).join(' · ')}</div>`).join('')}`;
}
function openHand(i){
  const p=S.players[i],d=done(p);
  if(!(S.open&&S.open.i===i))S.open={i,hand:d?structuredClone(d.hand):blank()};
  keep();showPhoto(null);say('');$('aide').open=false;$('place').hidden=true;$('tire').value='';vue('count');$('name').textContent=p.name;scrollTo(0,0);hand();
}
function hand(){
  const h=S.open.hand,R=scoreHand(h,S.parity),seen={},chez={};
  // Chaque numéro n'existe qu'une fois dans le jeu : s'il est déjà dans une autre pyramide de la manche, une des deux lectures est fausse.
  S.players.forEach((p,i)=>{const d=done(p);if(d&&i!==S.open.i)d.hand.rows.flat().forEach(k=>{if(k.n)chez[k.n]=p.name})});
  h.rows.flat().forEach(k=>k.n&&(seen[k.n]=(seen[k.n]||0)+1+(chez[k.n]?1:0)));
  const pris=[...new Set(h.rows.flat().map(k=>k.n).filter(n=>n&&seen[n]>1))],meme=Object.values(chez).find(nom=>pris.filter(n=>chez[n]===nom).length>7);
  const pb=pris.slice(0,2).map(n=>chez[n]?`Le ${n} est déjà dans la pyramide de ${chez[n]}.`:`Le ${n} apparaît deux fois.`);if(pris.length>2)pb.push(`Et ${pl(pris.length-2,'autre')}.`);
  $('croise').hidden=!pris.length;$('croise').textContent=meme?`C'est presque la même pyramide que celle de ${meme} : vérifie que tu comptes le bon joueur.`:pb.length?pb.join(' ')+' Chaque numéro est unique : vérifie-les ici et chez l\'autre joueur.':'';
  $('pyr').innerHTML=h.rows.map((r,y)=>`<div class="line ${R.L[y].ok?'':'dead'}"><div class="cards">${r.map((k,x)=>`<button class="card ${k.n?'':'empty'} ${k.d||seen[k.n]>1?'doubt':''}" style="--c:${HEX[k.c]||'#777ca8'}" data-c="${y},${x}" aria-label="Ligne ${y+1}, carte ${x+1} : ${k.n?k.n+' '+k.c+', '+pl(k.s,'étoile'):'vide'}${k.d||seen[k.n]>1?', à vérifier':''}"><i></i><span>${k.n||'+'}</span>${k.s?`<em>${'★'.repeat(k.s)}</em>`:''}</button>`).join('')}</div><div class="res ${R.L[y].ok?'ok':''}">${R.L[y].txt}</div></div>`).join('');
  const miss=h.rows.flat().filter(k=>!k.n).length;
  $('star').checked=h.star;$('tot').textContent=R.pts;$('save').disabled=miss>0;$('save').textContent=miss?'Manque '+pl(miss,'carte'):'Valider';keep();
  $('aide').hidden=miss>0;if(!miss&&$('aide').open)conseil();
}
// Dernier tour : on essaie chaque carte encore inconnue à chaque place, et on compare aux 3 points de l'Étoile.
const nue=h=>({rows:h.rows,star:false});
function visibles(){const v=new Set(S.open.hand.rows.flat().map(k=>k.n));S.players.forEach((p,i)=>{const d=done(p);if(d&&i!==S.open.i)d.hand.rows.flat().forEach(k=>v.add(k.n))});return v}
function place(n){
  const h=nue(S.open.hand),base=scoreHand(h,S.parity).pts,k={n,c:COL[n%5],s:Lecteur.ETOILES(n),d:false};let m={gain:0};
  h.rows.forEach((r,y)=>r.forEach((_,x)=>{const g=scoreHand({rows:h.rows.map((q,j)=>j===y?q.map((c,i)=>i===x?k:c):q),star:false},S.parity).pts-base;if(g>m.gain)m={gain:g,y,x,k}}));return m;
}
function conseil(){
  const v=visibles(),T=[];for(let n=1;n<=90;n++)if(!v.has(n))T.push(place(n).gain);
  const moy=T.reduce((a,g)=>a+g,0)/T.length,plus=T.filter(g=>g>3).length,egal=T.filter(g=>g===3).length,pioche=moy>3,compte=S.players.filter((p,i)=>i!==S.open.i&&done(p)).length;
  $('avis').innerHTML=`<b>${pioche?'Plutôt piocher.':"Plutôt garder l'Étoile."}</b> En piochant, tu gagnes en moyenne ${moy.toFixed(1).replace('.',',')} point${moy>=2?'s':''}, contre 3 avec l'Étoile. ${plus} carte${plus>1?'s':''} sur ${T.length} ${plus>1?'rapportent':'rapporte'} plus de 3 points${egal?`, et ${egal} ${egal>1?'rapportent':'rapporte'} autant`:''}.${S.players.length>1&&!compte?" Le calcul est plus juste si les autres pyramides de la manche sont déjà comptées.":''}`;
}
let pose=null;
function cherche(e){
  e.preventDefault();const n=+$('tire').value.trim();$('place').hidden=false;$('poser').hidden=true;pose=null;
  if(!Number.isInteger(n)||n<1||n>90){$('ou').textContent='Écris un numéro de 1 à 90.';return}
  if(visibles().has(n)){$('ou').textContent='Le '+n+' est déjà dans une pyramide de cette manche. Vérifie le numéro.';return}
  pose=place(n);$('poser').hidden=false;
  if(pose.gain){const a=S.open.hand.rows[pose.y][pose.x].n;$('ou').textContent=`Mets le ${n} à la place du ${a}, ligne ${pose.y+1} : ${pl(pose.gain,'point')} de plus.`;$('poser').textContent='Remplacer le '+a+' par le '+n}
  else{$('ou').textContent=`Le ${n} ne rapporte rien, quelle que soit sa place. L'Étoile est quand même perdue.`;$('poser').textContent='Défausser le '+n}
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
async function photo(src,F=Lecteur.fusion(),plus=[]){
  if(!src||!S.open)return;
  const slot=S.open,my=++tour;showPhoto(null);say('');busy(true);
  try{
    const c=await limite(reduire(src),15000),im=c.getContext('2d').getImageData(0,0,c.width,c.height),vue=await limite(new Promise(ok=>c.toBlob(ok,'image/jpeg',.85)),8000);c.width=c.height=0;
    if(tour!==my||S.open!==slot)return;if(vue)showPhoto(vue);
    const lu=await limite(lire(im),40000).catch(x=>{if(F.etat().vues)return null;throw x});
    F.ajoute(lu);for(const x of plus){if(F.etat().pret||tour!==my)break;F.ajoute(await limite(lire(x),20000).catch(()=>null))}
    const o=F.etat().vues?F.resultat():lu;if(tour!==my||S.open!==slot)return;
    const{h,found}=adopt(o);
    if(!found){say("Je n'ai pas trouvé de pyramide sur cette photo. Reprends-la vue du dessus, avec plus de lumière, ou touche les cases pour saisir les cartes.");return}
    h.star=o.etoile===true||slot.hand.star;slot.hand=h;hand();
    const q=document.querySelectorAll('.doubt').length;
    say((found<14?pl(found,'carte')+' sur 14 lues. Touche les cases « + » pour compléter. ':'')+(q?'Vérifie '+(q>1?'les '+q+' cartes marquées':'la carte marquée')+' « ? », touche pour corriger. ':'')+(o.etoile===true?'Carte Étoile repérée : 3 points ajoutés. Compare avec la photo avant de valider.':h.star?'Carte Étoile déjà cochée. Compare avec la photo avant de valider.':(o.etoile===null?"Je ne suis pas sûr pour la carte Étoile":"Je n'ai pas vu de carte Étoile")+' : coche-la si elle est gardée. Compare avec la photo avant de valider.'));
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
    flux=f;$('vid').srcObject=f;$('pick').hidden=true;$('vue').hidden=false;$('vue').scrollIntoView({block:'center'});$('vid').play().catch(()=>{});direct(my);
  }catch{if(my===appel){$('secours').hidden=false;say("La caméra n'a pas pu s'ouvrir ici. Autorise-la pour ce site, ou utilise le bouton « Ouvrir l'appareil photo du téléphone ».")}}
}
// Lecture en direct pendant le cadrage : les images se complètent, un reflet qui bouge ne cache plus la même carte. Le joueur déclenche.
let fus=null;
const attend=ms=>new Promise(r=>setTimeout(r,ms));
// Une image de la caméra, à 1400 points, prête pour le lecteur.
async function pixels(src){
  const c=src instanceof HTMLCanvasElement?src:await reduire(src),z=Math.min(1,1400/Math.max(c.width,c.height)),p=document.createElement('canvas');p.width=Math.round(c.width*z);p.height=Math.round(c.height*z);
  const x=p.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(c,0,0,p.width,p.height);const im=x.getImageData(0,0,p.width,p.height);p.width=p.height=0;if(c!==src)c.width=c.height=0;return im;
}
const demande=(w,im,sens)=>limite(new Promise((ok,non)=>{w.onmessage=e=>ok(e.data);w.onerror=non;w.postMessage({width:im.width,height:im.height,data:im.data,sens},[im.data.buffer])}),20000);
function suivi(e){$('mini').hidden=!e;if(e)$('mini').innerHTML=e.rows.map(r=>`<div>${r.map(a=>`<span class="${a&&a.sure?'sur':''}">${a?a.n:''}</span>`).join('')}</div>`).join('')}
async function direct(my){
  const v=$('vid'),vif=()=>flux&&my===appel,dit=t=>{$('live').textContent=t},F=fus=Lecteur.fusion(),tours=[[0],[180],[90],[270]];let w=null,k=0,rates=0;
  suivi(null);dit('Place les 14 cartes dans le cadre.');
  try{
    w=new Worker('js/ouvrier.js');
    while(vif()){
      if(!v.videoWidth){await attend(150);continue}
      const o=await demande(w,await pixels(v),tours[k]);if(!vif())return;
      if(o.trouve<8){if(++rates>1){k=(k+1)%4;rates=0}if(!F.etat().vues)dit('Place les 14 cartes dans le cadre.')}
      else{rates=0;F.ajoute(o);const e=F.etat();suivi(e);
        dit(e.pret?'Les 14 cartes sont lues : tu peux déclencher.':pl(e.sures,'carte')+(e.sures>1?' sûres':' sûre')+' sur 14. Tu peux déclencher, ou bouger doucement si une carte brille.')}
      await attend(60);
    }
  }catch{if(vif())dit('Touche « Déclencher » quand les 14 cartes sont dans le cadre.')}
  finally{if(w)w.terminate()}
}
async function clic(){
  const v=$('vid');if(!v.videoWidth||$('clic').disabled)return;
  const F=fus,c=await reduire(v),plus=[];$('clic').disabled=true;
  // Lecture encore incomplète : deux images de plus, prises juste après.
  try{if(F&&!F.etat().pret)for(let i=0;i<2;i++){await attend(300);if(flux&&v.videoWidth)plus.push(await pixels(v))}}catch{}
  $('clic').disabled=false;if(!S.open)return;eteint();photo(c,F,plus);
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
$('save').onclick=()=>{const p=S.players[S.open.i],h=S.open.hand;while(p.scores.length<S.round)p.scores.push(null);p.scores[S.round-1]={hand:h};h.rows.flat().forEach(k=>k.d=false);fill(p);if(I)agir({t:'score',k:p.k,manche:S.round,hand:structuredClone(h)});quit();scrollTo(0,0)};
const fill=p=>p.scores.forEach(d=>{if(d){const r=scoreHand(d.hand,S.parity);d.pts=r.pts;d.st=r.st}});
$('back').onclick=quit;$('stop').onclick=arret;
const ATT=KEY+'-attente',note=v=>{try{v?sessionStorage.setItem(ATT,'1'):sessionStorage.removeItem(ATT)}catch{}};
$('cam').onclick=$('gal').onclick=()=>note(true);
$('cam').onchange=$('gal').onchange=e=>{note(false);const f=e.target.files[0];e.target.value='';photo(f)};
$('shoot').onclick=camera;$('clic').onclick=clic;$('fin').onclick=eteint;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&flux)eteint()});
$('add').onsubmit=e=>{e.preventDefault();const n=$('who').value.trim();if(!n)return;if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase())){$('who').setCustomValidity('Ce prénom est déjà dans la partie.');$('who').reportValidity();return}const k=cle();S.players.push({name:n,scores:[],k});if(I){I.moi=k;agir({t:'joueur',k,nom:n})}$('who').value='';keep();home()};
$('who').oninput=()=>$('who').setCustomValidity('');
$('players').onclick=e=>{const d=e.target.dataset;if(d.moi)choisir(d.moi);if(d.go)openHand(+d.go);if(d.del){S.players.splice(+d.del,1);keep();home()}};
$('parity').onchange=e=>{S.parity=e.target.checked;S.players.forEach(fill);keep();home()};
$('next').onclick=()=>{S.round++;keep();home();scrollTo(0,0)};
$('reset').onclick=()=>$('sure').hidden=false;$('no').onclick=()=>$('sure').hidden=true;
const neuve=()=>{S.players.forEach(p=>p.scores=[]);S.round=1;S.open=null;S.fin=false;S.id=0;keep();home();scrollTo(0,0)};
$('yes').onclick=$('rejouer').onclick=neuve;
$('finir').onclick=()=>{S.fin=true;home();scrollTo(0,0)};
$('prolonger').onclick=()=>{S.fin=false;S.max=0;keep();home();scrollTo(0,0)};
$('max').onclick=e=>{const m=e.target.dataset.m;if(m!=null){S.max=+m;keep();home()}};
$('nav').onclick=e=>{const v=e.target.dataset.v;if(!v)return;if(flux)eteint();if(v==='histo')histoire();else if(v==='regles'){vue('regles');reglement()}else if(S.open){vue('count');hand()}else home();scrollTo(0,0)};
// Recherche sans accents ni majuscules ; tous les mots doivent être dans la même règle.
const plat=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/’/g,"'").toLowerCase();
function surligne(t,M){
  const c=[...t.normalize('NFC')],p=c.map(x=>plat(x)),pos=[];p.forEach((x,i)=>{for(let j=0;j<x.length;j++)pos.push(i)});const s=p.join(''),on=new Set();
  M.forEach(m=>{for(let i=s.indexOf(m);i>=0;i=s.indexOf(m,i+1))for(let j=i;j<i+m.length;j++)on.add(pos[j])});
  return c.map((x,i)=>(on.has(i)&&!on.has(i-1)?'<mark>':'')+esc(x)+(on.has(i)&&!on.has(i+1)?'</mark>':'')).join('');
}
function reglement(){
  const M=plat($('q').value).split(/\s+/).filter(Boolean).map(m=>m.length>4?m.replace(/[sx]$/,''):m),L=REGLES.filter(([t,m,l])=>{const s=plat([t,m,...l].join(' '));return M.every(x=>s.includes(x))});
  if(M.length)L.sort((a,b)=>M.filter(x=>plat(b[0]).includes(x)).length-M.filter(x=>plat(a[0]).includes(x)).length);
  $('nq').textContent=!M.length?'':L.length?pl(L.length,'règle')+(L.length>1?' trouvées':' trouvée'):'Rien trouvé. Essaie un seul mot, par exemple « étoile » ou « pioche ».';
  $('rg').innerHTML=L.map(([t,,l])=>`<div class="regle"><h3>${surligne(t,M)}</h3><ul>${l.map(x=>`<li>${surligne(x,M)}</li>`).join('')}</ul></div>`).join('');
}
$('q').oninput=reglement;
$('vider').onclick=()=>$('sur2').hidden=false;$('non2').onclick=()=>$('sur2').hidden=true;
$('oui2').onclick=()=>{G=[];histKeep();histoire()};
$('aide').ontoggle=()=>{if($('aide').open&&S.open)conseil()};$('pioche').onsubmit=cherche;
$('poser').onclick=()=>{if(!pose)return;const h=S.open.hand;if(pose.gain)h.rows[pose.y][pose.x]=pose.k;h.star=false;pose=null;$('tire').value='';$('place').hidden=true;$('aide').open=false;hand();say("C'est fait, et l'Étoile est retirée. Tu peux valider.");$('msg').scrollIntoView({block:'center'})};
// ---- Plusieurs téléphones : celui qui partage garde la partie, les autres lui envoient leurs pyramides (liaison directe, PeerJS).
const PREFIXE='ipso-points-',ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ';
let pair=null,lien=null,C=new Set(),vus=[],motif='',essai=0,minuteur=0,signe=0,eveil=null,dernier='';
const script=src=>new Promise((ok,non)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();non()};document.head.append(s)});
const entier=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
// Ne garde d'une pyramide reçue que ce qui est attendu.
function propre(h){
  if(!h||!Array.isArray(h.rows)||h.rows.length!==4||h.rows.some((r,i)=>!Array.isArray(r)||r.length!==SIZES[i]||r.some(k=>!k||!entier(k.n,1,90))))return null;
  return{rows:h.rows.map(r=>r.map(k=>({n:k.n,c:COL.includes(k.c)?k.c:COL[k.n%5],s:entier(k.s,0,3)?k.s:0,d:false}))),star:h.star===true};
}
// Qui est relié en ce moment, et qui l'a déjà été : un téléphone en veille se voit tout de suite.
const presents=()=>I?S.en||[]:[...C].map(c=>c.moi).filter(Boolean);
// Le joueur de ce téléphone, s'il a été choisi et existe encore.
const monJoueur=()=>{const k=I?I.moi:S.code?S.hote:null;return S.players.some(p=>p.k===k)?k:null};
function choisir(k){if(I){I.moi=k;if(lien&&lien.open)lien.send(JSON.stringify({t:'la',moi:k}))}else S.hote=k;keep();home()}
function presence(c,moi,tel){
  // Le même téléphone qui revient remplace son ancienne liaison.
  if(typeof tel==='string'&&!c.tel){c.tel=tel;let n=0;C.forEach(x=>{if(x!==c&&x.tel===tel){C.delete(x);n++;x.close()}});if(n){diffuse();rafraichit()}}
  const k=typeof moi==='string'&&S.players.some(p=>p.k===moi)?moi:null;if((c.moi||null)===k)return;if(c.moi)S.venus=(S.venus||[]).filter(x=>x!==c.moi);c.moi=k;if(k&&!(S.venus||[]).includes(k))S.venus=[...(S.venus||[]),k];keep();rafraichit()}
const publique=()=>({round:S.round,max:S.max,parity:S.parity,fin:S.fin,id:S.id,hote:monJoueur(),en:[...presents(),monJoueur()].filter(Boolean),venus:[...(S.venus||[]),monJoueur()].filter(Boolean),players:S.players.map(p=>({k:p.k,name:p.name,scores:p.scores.map(d=>d?{hand:d.hand}:null)}))});
const paquet=()=>JSON.stringify({t:'etat',S:publique(),vus});
function diffuse(force){if(I||!S.code||!C.size)return;const p=paquet();if(p===dernier&&!force)return;dernier=p;C.forEach(c=>{try{c.send(p)}catch{}})}
const rafraichit=()=>{if(!$('home').hidden)home();else etatLien()};
function applique(a){
  if(a.t==='joueur'){const n=String(a.nom||'').trim().slice(0,16),k=String(a.k||'').slice(0,40);if(n&&k&&S.players.length<6&&!S.players.some(p=>p.k===k))S.players.push({name:n,scores:[],k})}
  if(a.t==='score'){const p=S.players.find(p=>p.k===a.k),h=propre(a.hand);if(p&&h&&entier(a.manche,1,S.round)){while(p.scores.length<a.manche)p.scores.push(null);p.scores[a.manche-1]={hand:h};fill(p)}}
}
// Chaque action d'un invité porte un numéro : elle est renvoyée jusqu'à l'accusé de réception, et comptée une seule fois.
function agir(a){a.id=cle();I.file=[...(I.file||[]),a];keep();pousse()}
const pousse=()=>{if(lien&&lien.open&&I&&I.file)I.file.forEach(a=>lien.send(JSON.stringify(a)))};
function recu(c,t){let a;try{a=JSON.parse(t)}catch{return}if(!a||typeof a!=='object')return;if(a.t==='la'||a.t==='salut'){presence(c,a.moi,a.tel);if(a.t==='la')return}
  if(typeof a.id==='string'&&!vus.includes(a.id)){vus=[...vus.slice(-80),a.id.slice(0,40)];applique(a);S.fin=S.fin&&S.players.every(done);keep();rafraichit()}diffuse(true)}
function etatRecu(t){
  signe=Date.now();if(t===dernier)return;let m;try{m=JSON.parse(t)}catch{return}if(!I||!m||m.t!=='etat'||!m.S||!Array.isArray(m.S.players))return;
  dernier=t;const o=S.open,k=o&&S.players[o.i]&&S.players[o.i].k,ronde=S.round,jeu=S.id,N=m.S;
  S={players:N.players.slice(0,6).map(p=>({k:String(p.k),name:String(p.name).slice(0,16),scores:(Array.isArray(p.scores)?p.scores:[]).map(d=>{const h=d&&propre(d.hand);return h?{hand:h}:null})})),round:entier(N.round,1,999)?N.round:1,max:entier(N.max,0,99)?N.max:0,parity:N.parity===true,fin:N.fin===true,id:+N.id||0,open:null,hote:typeof N.hote==='string'?N.hote:null,en:Array.isArray(N.en)?N.en.map(String):[],venus:Array.isArray(N.venus)?N.venus.map(String):[]};
  S.players.forEach(fill);I.file=(I.file||[]).filter(a=>!(m.vus||[]).includes(a.id)&&!(a.t==='score'&&a.manche>S.round));I.file.forEach(applique);
  const i=S.players.findIndex(p=>p.k===k);if(o&&i>=0&&S.round===ronde){o.i=i;S.open=o}
  else if(o){arret();if($('dlg').open)$('dlg').close();vue('home')}
  keep();rafraichit();
}
const absents=()=>S.players.filter(p=>(S.venus||[]).includes(p.k)&&!presents().includes(p.k)).map(p=>p.name);
function etatLien(){
  const e=$('etat'),ok=I?!!(lien&&lien.open):!!(pair&&pair.open)||C.size>0;e.hidden=!I&&!S.code;e.classList.toggle('non',!ok||!I&&absents().length>0);
  const h=I&&S.players.find(p=>p.k===S.hote),chez=h?' de '+h.name:'';$('relance').hidden=ok||e.hidden;
  e.textContent=I?(ok?'Partie '+I.code+', scores en direct':(motif==='absent'?"Le téléphone"+chez+" qui partage ne répond pas : l'appli doit y être ouverte à l'écran.":motif==='reseau'?'Pas de réseau pour le moment.':motif==='direct'?'Les deux téléphones se voient, mais la liaison ne passe pas encore.':'Connexion à la partie '+I.code+' en cours…')+((I.file||[]).length?' Tes scores sont gardés et partiront dès la reprise.':'')):!ok?'Ouverture du partage en cours…':absents().length?liste(absents())+(absents().length>1?' ne sont plus en ligne. Rouvre l\'appli sur leurs téléphones':' n\'est plus en ligne. Rouvre l\'appli sur son téléphone')+' : la liaison reprend seule.':C.size?pl(C.size,'téléphone')+' avec toi':'Partage ouvert, en attente des autres téléphones';
  $('m0').hidden=!!(I||S.code);$('m1').hidden=!S.code||!!I;$('m2').hidden=!I;$('change1').hidden=$('change2').hidden=!monJoueur();if(I)$('lettres2').textContent=I.code;
  if(!I&&S.code&&$('lettres').textContent!==S.code){$('lettres').textContent=S.code;dessineQR()}
}
const adresse=()=>location.origin+location.pathname+'#partie='+S.code;
async function dessineQR(){$('qr').innerHTML='';try{if(!self.qrcode)await script('js/qrcode.js');const q=qrcode(0,'M');q.addData(adresse());q.make();$('qr').innerHTML=`<img alt="Code à scanner pour rejoindre la partie ${S.code}" src="${q.createDataURL(8,24)}">`}catch{}}
const coupe=()=>{clearTimeout(minuteur);const p=pair;pair=lien=null;C=new Set();dernier='';if(p)try{p.destroy()}catch{}};
const plusTard=()=>{if(!I&&!S.code)return;clearTimeout(minuteur);minuteur=setTimeout(relie,Math.min(5000,1000*++essai))};
// Toute tentative a une durée limite : une liaison qui ne répond ni oui ni non est abandonnée et recommencée.
const rate=p=>{if(pair!==p)return;motif=p.motif||motif;coupe();plusTard();etatLien()};
async function relie(){
  coupe();if(!I&&!S.code)return;etatLien();
  try{if(!self.Peer)await limite(script('js/peerjs.min.js'),10000)}catch{motif='reseau';plusTard();return}
  if(!I&&!S.code||pair)return;
  const opt={debug:0,...self.IPSO_PEER},p=pair=I?new Peer(opt):new Peer(PREFIXE+S.code,{...opt,token:S.jeton||(S.jeton=cle())}),actuel=()=>pair===p;
  p.motif='reseau';minuteur=setTimeout(()=>{if(!p.open)rate(p)},10000);
  p.on('error',e=>{if(!actuel())return;if(e&&e.type==='peer-unavailable')p.motif='absent';if(!(lien&&lien.open)&&!C.size)rate(p)});
  p.on('disconnected',()=>{if(actuel()&&!p.destroyed)setTimeout(()=>{if(actuel()&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch{}},1000)});
  if(I)p.on('open',()=>{if(!actuel()||lien)return;p.motif='direct';const c=lien=p.connect(PREFIXE+I.code,{reliable:true,serialization:'raw'});
    clearTimeout(minuteur);minuteur=setTimeout(()=>{if(!c.open)rate(p)},12000);
    c.on('open',()=>{if(!actuel())return;clearTimeout(minuteur);essai=0;motif='';signe=Date.now();c.send(JSON.stringify({t:'salut',moi:I.moi,tel:I.tel||(I.tel=cle())}));pousse();etatLien()});
    c.on('data',t=>{if(actuel())etatRecu(t)});c.on('close',()=>rate(p));c.on('error',()=>rate(p))});
  else{p.on('open',()=>{if(actuel()){clearTimeout(minuteur);essai=0;motif='';verif=Date.now();etatLien()}});
    p.on('connection',c=>{if(!actuel()||C.size>=8){c.close();return}c.on('open',()=>{C.add(c);c.vu=Date.now();try{c.send(paquet())}catch{}rafraichit()});c.on('data',t=>{c.vu=Date.now();recu(c,t)});const f=()=>{if(C.delete(c)){diffuse();rafraichit()}};c.on('close',f);c.on('error',f)})}
}
// Signe de vie : un téléphone muet est considéré comme parti, et l'invité se reconnecte seul.
// Le téléphone qui partage renouvelle sa mise en relation dès que quelqu'un manque : elle peut mourir sans prévenir après une mise en veille.
let verif=0;
setInterval(()=>{const t=Date.now();
  if(I&&lien&&lien.open){if(t-signe>14000&&!document.hidden){coupe();relie()}else{try{lien.send(JSON.stringify({t:'la',moi:I.moi}))}catch{}}}
  else if(!I&&S.code){diffuse(true);C.forEach(c=>{if(t-c.vu>25000){C.delete(c);c.close();rafraichit()}});
    if(!document.hidden&&pair&&pair.open&&absents().length&&t-verif>14000){verif=t;if(C.size)pair.disconnect();else relie()}}},4000);
const veille=async()=>{try{if((I||S.code)&&!document.hidden&&navigator.wakeLock&&!(eveil&&!eveil.released))eveil=await navigator.wakeLock.request('screen')}catch{}};
let cache=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden)cache=Date.now();if(document.hidden||!I&&!S.code)return;veille();if(Date.now()-cache>12000||(I?!(lien&&lien.open):!(pair&&pair.open))){essai=0;relie()}});
$('relance').onclick=()=>{essai=0;motif='';relie()};
$('change1').onclick=$('change2').onclick=()=>{choisir(null);$('multi').open=false;scrollTo(0,0)};
$('ouvre').onclick=()=>{S.code=Array.from(crypto.getRandomValues(new Uint32Array(5)),n=>ALPHA[n%ALPHA.length]).join('');S.id=S.id||Date.now();keep();home();relie();veille()};
$('ferme').onclick=()=>{S.code='';S.venus=[];S.hote=null;$('lettres').textContent='';coupe();if(eveil)eveil.release().catch(()=>{});eveil=null;keep();home()};
$('envoie').onclick=async()=>{const u=adresse();try{if(navigator.share)await navigator.share({title:'Partie Ipso '+S.code,url:u});else{await navigator.clipboard.writeText(u);$('envoie').textContent='Lien copié'}}catch{}};
function rejoint(code){arret();coupe();if(!I){mienne.open=null;keep()}I={code,tel:cle(),moi:null,file:[],S:null};S={players:[],round:1,parity:false,open:null,max:0,fin:false,id:0};essai=0;keep();home();$('multi').open=false;relie();veille()}
$('joint').onsubmit=e=>{e.preventDefault();const c=$('code').value.trim().toUpperCase();if(!/^[A-Z]{5}$/.test(c)){$('code').setCustomValidity('Le code contient 5 lettres.');$('code').reportValidity();return}$('code').value='';rejoint(c)};
$('code').oninput=()=>$('code').setCustomValidity('');
$('part').onclick=()=>{coupe();if(eveil)eveil.release().catch(()=>{});eveil=null;I=null;try{localStorage.removeItem(KEY+'-invite')}catch{}S=mienne;S.open=null;keep();$('multi').open=false;home();if(S.code){relie();veille()}};
function invitation(){const m=/^#partie=([A-Z]{5})$/i.exec(location.hash);if(!m)return false;history.replaceState(null,'',location.pathname);const c=m[1].toUpperCase();if(I&&I.code===c||!I&&S.code===c)return false;rejoint(c);return true}
self.addEventListener('hashchange',invitation);
const arrive=invitation();if(!arrive&&(I||S.code)){relie();veille()}
if(S.open&&S.players[S.open.i])openHand(S.open.i);else home();
try{if(sessionStorage.getItem(ATT)&&S.open)say("Le téléphone a rechargé l'appli pendant la photo, qui n'a pas été reçue. Tes scores sont gardés : reprends la photo avec « Prendre la photo ».")}catch{}note(false);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
