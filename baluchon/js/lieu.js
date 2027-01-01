// Le lieu et sa météo, partout dans le monde.
// Données : Open-Meteo (CC BY 4.0) et GeoNames. Seuls le lieu cherché et les dates sont envoyés.
(function () {
  const jour = d => d.toISOString().slice(0, 10), plus = (t, n) => { const d = new Date(t + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + n); return jour(d); }, aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const lire = async url => { const c = new AbortController(), m = setTimeout(() => c.abort(), 9000); try { const r = await fetch(url, { signal: c.signal, referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(m); } };

  // « Chez Marie à Lyon » cherche « Lyon ».
  const utile = t => { const m = t.trim().match(/^(?:chez|week-?end|vacances|séjour|semaine)\b.*?\s(?:à|au|aux|en)\s+(.+)$/i); return (m ? m[1] : t).trim(); };
  // Le centre d'une île est souvent en montagne : on prend la météo de la côte.
  const ile = x => /^ISL/.test(x.feature_code || '') || (/^(PCL|ADM1)/.test(x.feature_code || '') && /^(RE|GP|MQ|YT|PF|MU|CV|JM|CU|DO|LK|MT|CY|SC|MV|BS|BB)$/.test(x.country_code || ''));
  async function chercher(texte) {
    const q = utile(texte); if (q.length < 2) return [];
    const r = await lire(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=fr&format=json`);
    return (r.results || []).filter(x => Number.isFinite(x.latitude)).map(x => ({ v: x.name, r: [x.admin1, x.country].filter((y, i, l) => y && y !== x.name && l.indexOf(y) === i).join(', '), p: x.country_code || '', la: +x.latitude.toFixed(2), lo: +x.longitude.toFixed(2), al: ile(x) ? 20 : Math.round(x.elevation || 0), ...(ile(x) && { ile: true }) }));
  }

  const MESURES = 'temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum';
  const url = (base, l, a, b) => `${base}?latitude=${l.la}&longitude=${l.lo}&start_date=${a}&end_date=${b}&daily=${MESURES}&timezone=auto${l.ile ? '&elevation=20' : ''}`;
  function resumer(src, liste) {
    const j = []; for (const r of liste) (r.daily?.time || []).forEach((_, i) => { const x = [r.daily.temperature_2m_max[i], r.daily.temperature_2m_min[i], r.daily.precipitation_sum[i], r.daily.snowfall_sum[i]]; if (x[0] != null && x[1] != null) j.push(x); });
    if (!j.length) throw new Error('vide'); const moy = k => Math.round(j.reduce((s, x) => s + x[k], 0) / j.length), part = f => Math.round(100 * j.filter(f).length / j.length);
    return { src, max: moy(0), min: moy(1), pl: part(x => x[2] >= 1), ne: part(x => x[3] >= 1), j: aujourdhui() };
  }
  const prevu = (d1, d2) => d2 >= aujourdhui() && d2 <= plus(aujourdhui(), 14);
  // À moins de deux semaines : la prévision. Plus loin : ce qu'il a fait à ces dates les cinq dernières années.
  async function meteo(l, d1, d2) {
    if (prevu(d1, d2)) try { return resumer('prev', [await lire(url('https://api.open-meteo.com/v1/forecast', l, d1 < aujourdhui() ? aujourdhui() : d1, d2))]); } catch (e) { console.warn(e); }
    const duree = Math.min(45, Math.round((Date.parse(d2) - Date.parse(d1)) / 864e5)), limite = plus(aujourdhui(), -7), demandes = [];
    for (let an = +limite.slice(0, 4); demandes.length < 5 && an > 2000; an--) { const a = plus(an + '-' + (d1.slice(5) === '02-29' ? '02-28' : d1.slice(5)), -3), b = plus(a, duree + 6); if (b <= limite) demandes.push(lire(url('https://archive-api.open-meteo.com/v1/archive', l, a, b))); }
    const r = (await Promise.allSettled(demandes)).filter(x => x.status === 'fulfilled').map(x => x.value); if (!r.length) throw new Error('météo'); return resumer('tend', r);
  }

  // ----- Ce que le pays change -----
  const groupe = t => new Set(t.split(' '));
  const FRANCE = groupe('FR GP MQ GF RE YT PM BL MF'), CARTE = groupe('AT BE BG HR CY CZ DK EE FI DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS NO LI CH AD MC SM VA'), SOINS = groupe('AT BE BG HR CY CZ DK EE FI DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS NO LI CH GB');
  const EURO = groupe('AT BE BG HR CY EE FI DE GR IE IT LV LT LU MT NL PT SK SI ES AD MC SM VA ME XK'), MEME = groupe('DE ES PT BE NL LU AT GR HR SI SK CZ PL HU RO BG EE LV LT FI SE NO IS TR MA TN DZ SN CI CM EG RU UA RS BA ME AL MK XK AD MC GE KR ID CV TG BJ BF ML GA PF NC WF');
  const PRISES = {}; for (const [t, l] of [['G', 'GB IE MT CY HK SG MY AE QA BH KW OM SA KE UG TZ NG GH MU SC LK'], ['A ou B', 'US CA MX JP CR PA CU DO CO EC PH TW GT HN NI SV JM BS HT PR'], ['I', 'AU NZ FJ PG CN AR'], ['J', 'CH LI'], ['L', 'IT SM VA CL'], ['N', 'BR ZA'], ['D', 'IN NP'], ['H', 'IL'], ['K', 'DK GL'], ['A, B ou C', 'TH PE VN KH']]) for (const p of l.split(' ')) PRISES[p] = t;
  function pays(p) { if (!p || FRANCE.has(p)) return { etr: false }; return { etr: true, carte: CARTE.has(p), soins: SOINS.has(p), euro: EURO.has(p), prise: PRISES[p] || (MEME.has(p) ? '' : '?') }; }
  window.LIEU = { chercher, meteo, prevu, pays, utile, aujourdhui };
})();
