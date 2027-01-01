// Mémoire de l'appli : tout est gardé sur l'appareil et, si on le veut, partagé
// entre appareils par Firebase Realtime Database (API REST + flux temps réel).
(function () {
  const CLE = 'leonida-etat', CLE_FILE = 'leonida-file', CLE_LIEN = 'leonida-partage';
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const copie = o => JSON.parse(JSON.stringify(o ?? null));
  let etat = lire(CLE, {}) || {}, file = lire(CLE_FILE, []) || [], partage = lire(CLE_LIEN, null);
  let source = null, envoi = false, statut = partage ? 'attente' : 'seul', dernier = 0, minuteur = 0, essai = 0;
  const abonnes = [];
  const prevenir = quoi => abonnes.forEach(f => f(quoi));

  function poser(racine, chemin, v) {
    const c = chemin.split('/').filter(Boolean);
    if (!c.length) return copie(v) || {};
    let o = racine;
    for (let i = 0; i < c.length - 1; i++) {
      if (typeof o[c[i]] !== 'object' || !o[c[i]]) o[c[i]] = {};
      o = o[c[i]];
    }
    const fin = c[c.length - 1];
    if (v === null || v === undefined) delete o[fin]; else o[fin] = copie(v);
    return racine;
  }
  const url = p => `${p.u}/foyers/${p.c}.json`;
  const changer = s => { if (s !== statut) { statut = s; prevenir('statut'); } };

  // changements : { 'f/identifiant': valeur } ; null efface.
  function modifier(changements) {
    for (const k in changements) etat = poser(etat, k, changements[k]);
    ecrire(CLE, etat);
    if (partage) { file.push(changements); ecrire(CLE_FILE, file); vider(); }
    prevenir('donnees');
  }
  async function vider() {
    if (envoi || !partage || !file.length) return;
    envoi = true;
    const p = partage;
    try {
      while (file.length && partage === p) {
        const r = await fetch(url(p), { method: 'PATCH', body: JSON.stringify(file[0]) });
        if (partage !== p) break;
        if (r.status === 401 || r.status === 403) { changer('refus'); break; }
        if (!r.ok && r.status !== 400) throw new Error('HTTP ' + r.status);
        file.shift(); ecrire(CLE_FILE, file);
      }
    } catch {
      if (statut !== 'refus') changer('horsligne');
      clearTimeout(minuteur); minuteur = setTimeout(ouvrir, 5000);
    }
    envoi = false; prevenir('statut');
  }
  function recu(type, brut) {
    dernier = Date.now();
    if (type === 'keep-alive') return;
    const m = JSON.parse(brut);
    if (!m) return;
    if (type === 'put') etat = poser(etat, m.path, m.data);
    else for (const k in m.data) etat = poser(etat, m.path + '/' + k, m.data[k]);
    // Les changements pas encore envoyés restent visibles.
    file.forEach(lot => { for (const k in lot) etat = poser(etat, k, lot[k]); });
    ecrire(CLE, etat); prevenir('donnees');
  }
  function fermer() { if (source) source.close(); source = null; clearTimeout(minuteur); }
  function ouvrir() {
    fermer();
    if (!partage) return changer('seul');
    const s = source = new EventSource(url(partage));
    ['put', 'patch', 'keep-alive'].forEach(t => s.addEventListener(t, e => {
      if (s !== source) return;
      essai = 0; changer('ok'); recu(t, e.data); vider();
    }));
    ['cancel', 'auth_revoked'].forEach(t => s.addEventListener(t, () => { if (s === source) { fermer(); changer('refus'); } }));
    s.onerror = () => {
      if (s !== source) return;
      if (statut !== 'refus') changer('horsligne');
      fermer(); minuteur = setTimeout(ouvrir, Math.min(60000, 2000 * 2 ** essai++));
    };
  }
  function nettoyer(u) {
    u = u.trim(); if (!/^https?:/.test(u)) u = 'https://' + u;
    const x = new URL(u), ici = ['localhost', '127.0.0.1'];
    const local = ici.includes(x.hostname) && location.hostname === x.hostname;
    if (!local && (x.protocol !== 'https:' || !/\.(firebasedatabase\.app|firebaseio\.com)$/.test(x.hostname))) throw new Error('adresse');
    return x.origin;
  }
  // Ce qui est déjà en ligne gagne, mais rien de ce qui a été coché ici n'est perdu.
  function fusionner(ici, la) {
    const o = copie(ici) || {};
    for (const k in la) o[k] = la[k] && typeof la[k] === 'object' && o[k] && typeof o[k] === 'object' ? fusionner(o[k], la[k]) : la[k];
    return o;
  }
  async function connecter(p) {
    try { p = { u: nettoyer(p.u), c: p.c }; } catch { throw new Error('adresse'); }
    if (!/^[a-z0-9]{20,40}$/.test(p.c)) throw new Error('adresse');
    let r;
    try { r = await fetch(url(p)); } catch { throw new Error('reseau'); }
    if (r.status === 401 || r.status === 403) throw new Error('refus');
    if (!r.ok) throw new Error('reseau');
    const la = await r.json();
    const tout = { ...fusionner(etat, la || {}), cree: la?.cree || Date.now() };
    // PATCH chemin par chemin : on n'écrase jamais ce qu'un autre appareil vient d'écrire.
    const lot = { cree: tout.cree };
    for (const g in etat) if (etat[g] && typeof etat[g] === 'object') for (const k in etat[g]) if (la?.[g]?.[k] === undefined) lot[g + '/' + k] = etat[g][k];
    const w = await fetch(url(p), { method: 'PATCH', body: JSON.stringify(lot) }).catch(() => { throw new Error('reseau'); });
    if (!w.ok) throw new Error('refus');
    etat = tout; partage = p; file = []; essai = 0;
    ecrire(CLE_FILE, file); ecrire(CLE_LIEN, p); ecrire(CLE, etat);
    ouvrir(); prevenir('donnees');
  }
  function quitter() {
    fermer(); partage = null; file = [];
    localStorage.removeItem(CLE_LIEN); ecrire(CLE_FILE, file); changer('seul');
  }
  const versLien = p => location.origin + location.pathname + '#partage=' + btoa(JSON.stringify(p)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function depuisLien(t) {
    try {
      const o = JSON.parse(atob(t.match(/partage=([\w-]+)/)[1].replace(/-/g, '+').replace(/_/g, '/')));
      return o.u && o.c ? { u: String(o.u), c: String(o.c) } : null;
    } catch { return null; }
  }
  const nouveauCode = () => { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; return [...crypto.getRandomValues(new Uint8Array(24))].map(n => a[n % 32]).join(''); };

  // Les photos du lookbook pèsent trop lourd pour localStorage et la synchro : elles ont leur propre base sur l'appareil.
  const photos = {}; let base = null, lues = false;
  const ouvrirBase = () => base || (base = new Promise((ok, non) => {
    const r = indexedDB.open('leonida-photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error);
  }));
  // lot : { identifiant: image } ; null efface. Tout est gardé, ou rien.
  async function garderPhotos(lot) {
    const b = await ouvrirBase();
    await new Promise((ok, non) => {
      const t = b.transaction('photos', 'readwrite'), m = t.objectStore('photos');
      for (const k in lot) lot[k] ? m.put(lot[k], k) : m.delete(k);
      t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error);
    });
    for (const k in lot) if (lot[k]) photos[k] = lot[k]; else delete photos[k];
    navigator.storage?.persist?.().catch(() => {});
  }
  async function lirePhotos() {
    const m = (await ouvrirBase()).transaction('photos').objectStore('photos');
    const tout = q => new Promise((ok, non) => { q.onsuccess = () => ok(q.result); q.onerror = () => non(q.error); });
    const [k, v] = await Promise.all([tout(m.getAllKeys()), tout(m.getAll())]);
    k.forEach((x, i) => photos[x] = v[i]);
  }
  lirePhotos().catch(() => {}).then(() => { lues = true; prevenir('photos'); });

  document.addEventListener('visibilitychange', () => { if (!document.hidden && partage && (!source || Date.now() - dernier > 40000)) { essai = 0; ouvrir(); } });
  addEventListener('online', () => { if (partage) { essai = 0; ouvrir(); } });
  addEventListener('offline', () => { if (partage) changer('horsligne'); });
  // Deux onglets ouverts sur le même appareil restent d'accord.
  addEventListener('storage', e => { if (e.key === CLE && e.newValue) { etat = lire(CLE, {}); prevenir('donnees'); } });

  window.ETAT = {
    get tout() { return etat; }, get partage() { return partage; }, get statut() { return statut; },
    lit: (g, k) => etat[g]?.[k], modifier, connecter, quitter, ouvrir, versLien, depuisLien, nouveauCode, fusionner,
    abonner: f => abonnes.push(f), lire, ecrire, photos, garderPhotos, photosLues: () => lues,
  };
})();
