// Lit la photo à part, pour que l'écran reste fluide.
importScripts('lecteur.js', 'modele.js');
Lecteur.charge(MODELE.chiffres, MODELE.etoiles);
onmessage = e => postMessage(Lecteur.analyse(e.data));
