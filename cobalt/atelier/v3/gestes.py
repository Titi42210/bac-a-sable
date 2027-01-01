import json,numpy as np,anim,sys
S='jeu/'
for g in sys.argv[1:]:
    I,A=anim.sortie(json.load(open(S+g+'_os.json')));A.astype(np.float16).tofile(S+g+'_anim.bin');json.dump({'clips':I,'n':A.shape},open(S+g+'_anim.json','w'))
