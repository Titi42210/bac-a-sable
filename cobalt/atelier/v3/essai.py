# Fabrique la page d'essai : canyon et base polaire (niveaux 11 à 20 et 31 à 40), compteur de fluidité, tout regroupé dans modeles.bin
import os,shutil,json,struct
S='/home/user/bac-a-sable/cobalt/';V='/home/user/essai-cobalt/';D='/home/user/essai-v3/';os.makedirs(D,exist_ok=True);shutil.copytree(S+'armes',D+'armes',dirs_exist_ok=True)
for f in('police-600.woff2','police-700.woff2'):shutil.copy(S+f,D)
shutil.copy(V+'three.min.js',D)
T={f:open(S+f).read().replace('../js/three.min.js','./three.min.js') for f in('app.js','decors.js','index.html','niveaux.js','rendu.js','sim.js','son.js','canyon3.js','pers.js')}
T['charge.js']=open(V+'charge.js').read().replace('const lot =','export const lot =')
def r(f,a,b):assert a in T[f],(f,a);T[f]=T[f].replace(a,b)
r('canyon3.js','fetch(B + f)','lot(B + f)');r('canyon3.js',"import { hasard }","import { lot } from './charge.js';\nimport { hasard }")
T['pers.js']=T['pers.js'].replace('fetch(base','lot(base').replace("export const OSN","import { lot } from './charge.js';\nexport const OSN",1)
r('app.js',"CLE = 'cobalt-sauvegarde'","CLE = 'cobalt-essai-2'")
r('app.js',"am: {}, et: {}","am: { effectif: 2, degats: 2, cadence: 2, gilet: 2, frappe: 2 }, et: {}")
r('app.js',"const suivant = () => {","const suivant = () => { return [31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].find(n => !S.et[n]) || 31;")
r('app.js',"nx = g && o.niveau < 40","nx = g && o.niveau % 20 !== 0")
r('app.js',"const ouvert = n =>","const ouvert = n => true || ")
r('app.js',"onglet = mondeVu;","onglet = 3;");r('app.js',"MONDES.map((m, i) => `","MONDES.map((m, i) => i % 2 === 0 ? '' : `")
r('app.js',"function joue(o) {","function joue(o) { if (o.niveau) { const l = Math.min(10, Math.round((o.niveau - 1) / 4.2)); S.am = { effectif: l, degats: l, cadence: l, gilet: l, frappe: l }; }")
r('app.js',"else P.pas","else P.pas") if "else P.pas" in T['app.js'] else 0
r('app.js',"if (++nim >= 90) {","if (!demo && !pause && !ecran) { fT += dt; fN++; } if (++nim >= 90) { $('#fps').textContent = Math.round(nim / mes) + ' images/s'; ")
r('app.js',"lent = 0; R.allege();","lent = 0; fQ++; R.allege();")
r('app.js',"let av = performance.now()","var fT = 0, fN = 0, fQ = 0; $('#aFps').onclick = () => { const f = $('#fps'); f.hidden = !f.hidden; }; let av = performance.now()")
r('app.js',"; montre('resultat');\n}","; $('#resFps').textContent = fT > 3 ? `Fluidité moyenne : ${Math.round(fN / fT)} images par seconde${fQ ? `, qualité réduite ${fQ} fois` : ''}` : ''; fT = fN = 0; montre('resultat');\n}")
r('index.html','<div id="resStats"></div>','<div id="resStats"></div><p id="resFps" style="color:var(--doux)"></p>')
r('index.html','<a class="simple" href="../index.html">Retour au site</a>','<button id="aFps" class="simple">Fluidité</button>')
r('index.html','</main>','<div id="fps" hidden style="position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);font:600 15px \'Barlow Condensed\',sans-serif;color:#fff;background:#0b0f14cc;padding:2px 10px;border-radius:8px;pointer-events:none;z-index:9"></div>\n</main>')
r('index.html','</head>','<style>#infini,#aArsenal,#resArsenal{display:none}#accueil .deux{grid-template-columns:1fr;display:grid}</style>\n</head>')
r('index.html','<title>Escouade Cobalt</title>','<title>Escouade Cobalt</title>\n<meta name="claude:search" content="Escouade Cobalt, essai de la refonte graphique : les niveaux du canyon et de la base polaire jouables, avec soldats, ennemis et décors refaits en 3D semi-réaliste.">')
for f,t in T.items():open(D+f,'w').write(t)
J={};b=b''
L=[(d+'/'+f,S+d+'/'+f) for d in('modeles','modeles3') for f in sorted(os.listdir(S+d))]
pos={}
for k,p in L:
    src=p.replace('fant0_','fant1_') if 'modeles3' in p else p
    if src not in pos:x=open(src,'rb').read();pos[src]=[len(b),len(x)];b+=x
    J[k]=pos[src]
j=json.dumps(J).encode();open(D+'modeles.bin','wb').write(struct.pack('<I',len(j))+j+b);print(round((len(b))/1e6,1),'Mo',len(J),'fichiers')
