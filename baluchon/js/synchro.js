// Mémoire de l'appli : tout est gardé sur le téléphone et partagé avec le foyer.
// Reprise de Popote : même foyer, mais tout est rangé à part, sous « valises ».
(function () {
  const CLE = 'valises-etat', CLE_FILE = 'valises-file', CLE_FOYER = 'valises-foyer';
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn(e); } };
  const copie = o => JSON.parse(JSON.stringify(o ?? null));
  let etat = lire(CLE, {}) || {}, file = lire(CLE_FILE, []), foyer = lire(CLE_FOYER, null);
  let source = null, envoi = false, statut = foyer ? 'attente' : 'seul', dernier = 0, minuteur = 0, essai = 0;
  const abonnes = []; const prevenir = quoi => abonnes.forEach(f => f(quoi));
  const poser = (racine, chemin, v) => {
    const c = chemin.split('/').filter(Boolean); if (!c.length) return copie(v) || {};
    let o = racine; for (let i = 0; i < c.length - 1; i++) { if (typeof o[c[i]] !== 'object' || !o[c[i]]) o[c[i]] = {}; o = o[c[i]]; }
    const fin = c[c.length - 1]; if (v === null || v === undefined) delete o[fin]; else o[fin] = copie(v); return racine;
  };
  const url = (f, plus = '') => `${f.u}/foyers/${f.c}/valises${plus}.json`;
  const changer = s => { if (s !== statut) { statut = s; prevenir('statut'); } };

  // changements : { 'chemin/vers/valeur': valeur, ... } ; null efface.
  function modifier(changements) {
    for (const k in changements) etat = poser(etat, k, changements[k]);
    ecrire(CLE, etat); if (foyer) { file.push(changements); ecrire(CLE_FILE, file); vider(); } prevenir('donnees');
  }
  async function vider() {
    if (envoi || !foyer || !file.length) return; envoi = true; const f = foyer;
    try {
      while (file.length && foyer === f) {
        const lot = file[0]; const r = await fetch(url(f), { method: 'PATCH', body: JSON.stringify(lot) });
        if (foyer !== f) break;
        if (r.status === 401 || r.status === 403) { changer('refus'); break; }
        if (!r.ok && r.status !== 400) throw new Error('HTTP ' + r.status);
        file.shift(); ecrire(CLE_FILE, file);
      }
    } catch { if (statut !== 'refus') changer('horsligne'); clearTimeout(minuteur); minuteur = setTimeout(ouvrir, 5000); }
    envoi = false; prevenir('statut');
  }
  function recu(type, brut) {
    dernier = Date.now(); if (type === 'keep-alive') return;
    const m = JSON.parse(brut); if (!m) return;
    if (type === 'put') etat = poser(etat, m.path, m.data);
    else for (const k in m.data) etat = poser(etat, m.path + '/' + k, m.data[k]);
    // Nos changements pas encore envoyés restent visibles.
    file.forEach(lot => { for (const k in lot) etat = poser(etat, k, lot[k]); });
    ecrire(CLE, etat); prevenir('donnees');
  }
  function fermer() { if (source) source.close(); source = null; clearTimeout(minuteur); }
  function ouvrir() {
    fermer(); if (!foyer) return changer('seul');
    const s = source = new EventSource(url(foyer));
    ['put', 'patch', 'keep-alive'].forEach(t => s.addEventListener(t, e => { if (s !== source) return; essai = 0; changer('ok'); recu(t, e.data); vider(); }));
    ['cancel', 'auth_revoked'].forEach(t => s.addEventListener(t, () => { if (s === source) { fermer(); changer('refus'); } }));
    s.onerror = () => { if (s !== source) return; if (statut !== 'refus') changer('horsligne'); fermer(); minuteur = setTimeout(ouvrir, Math.min(60000, 2000 * 2 ** essai++)); };
  }
  const nettoyer = u => { u = u.trim().replace(/\/+$/, ''); if (!/^https?:/.test(u)) u = 'https://' + u; const x = new URL(u); const local = ['localhost', '127.0.0.1'].includes(x.hostname) && location.hostname === x.hostname; if (!local && (x.protocol !== 'https:' || !/\.(firebasedatabase\.app|firebaseio\.com)$/.test(x.hostname))) throw new Error('adresse'); return x.origin; };
  // Rejoint un foyer. S'il est vide, on y dépose nos données ; sinon les siennes remplacent les nôtres.
  async function connecter(f) {
    f = { u: nettoyer(f.u), c: f.c }; if (!/^[a-z0-9]{20,40}$/.test(f.c)) throw new Error('adresse');
    let r; try { r = await fetch(url(f)); } catch { throw new Error('reseau'); }
    if (r.status === 401 || r.status === 403) throw new Error('refus'); if (!r.ok) throw new Error('reseau');
    const la = await r.json();
    let ajouts = null;
    if (la) {
      // Ce qui a été préparé ici avant la connexion est ajouté, jamais effacé.
      ajouts = {}; for (const g of ['pers', 'sej', 'listes']) for (const id in etat[g] || {}) if (!la[g]?.[id]) ajouts[`${g}/${id}`] = etat[g][id];
      etat = la;
    } else { const p = await fetch(url(f), { method: 'PUT', body: JSON.stringify({ ...etat, cree: Date.now() }) }); if (!p.ok) throw new Error('refus'); }
    foyer = f; file = []; ecrire(CLE_FILE, file); ecrire(CLE_FOYER, f); ecrire(CLE, etat); essai = 0; ouvrir(); prevenir('donnees'); if (ajouts && Object.keys(ajouts).length) modifier(ajouts);
  }
  const versLien = f => location.origin + location.pathname + '#foyer=' + btoa(JSON.stringify(f)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const depuisLien = t => { try { const m = t.match(/foyer=([\w-]+)/); const o = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))); return o.u && o.c ? { u: String(o.u), c: String(o.c) } : null; } catch { return null; } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && foyer && (!source || Date.now() - dernier > 40000)) { essai = 0; ouvrir(); } });
  addEventListener('online', () => { if (foyer) { essai = 0; ouvrir(); } });
  addEventListener('offline', () => { if (foyer) changer('horsligne'); });
  window.MEMOIRE = { get etat() { return etat; }, get foyer() { return foyer; }, get statut() { return statut; }, get attente() { return file.length; }, modifier, connecter, ouvrir, versLien, depuisLien, abonner: f => abonnes.push(f), lire, ecrire };
})();
