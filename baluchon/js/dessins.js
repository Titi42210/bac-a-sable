// Tous les dessins : la valise qui se remplit, la maison qui s'éteint, et les objets des enfants.
(function () {
  let n = 0;
  // part : de 0 à 1. La couleur monte dans la valise à mesure qu'on coche.
  function valise(part, plein, petit) {
    const id = 'v' + (++n), y = 34 + (1 - part) * 98;
    return `<svg class="valise${plein ? ' pleine' : ''}${petit ? ' petite' : ''}" viewBox="0 0 100 146" aria-hidden="true"><defs><clipPath id="${id}"><rect x="8" y="34" width="84" height="98" rx="15"/></clipPath></defs>
<path class="poignee" d="M34 34V11a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v23"/><path class="roue" d="M22 130h13v8a6.500 6.500 0 0 1-13 0zM65 130h13v8a6.500 6.500 0 0 1-13 0z"/>
<g clip-path="url(#${id})"><rect class="vide" x="8" y="34" width="84" height="98"/><rect class="plein" x="8" y="${y.toFixed(1)}" width="84" height="100"/><path class="cote" d="M29 34v98M50 34v98M71 34v98"/>${plein ? '<path class="sangle" d="M8 76h84v14H8z"/>' : ''}</g>
${plein ? '<rect class="boucle" x="37" y="70" width="26" height="26" rx="6"/><path class="coche" d="m43.500 83 5 5 8.500-9.500"/>' : ''}</svg>`;
  }
  // Les fenêtres s'éteignent une à une.
  function maison(part, plein) {
    const f = [[30, 72], [58, 72], [30, 98]], eteintes = Math.floor(part * f.length + .001);
    return `<svg class="logis" viewBox="0 0 100 146" aria-hidden="true"><path class="mur" d="M16 58h68v74a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z"/><path class="toit" d="M50 24 5 60a4 4 0 0 0 2.500 7h85a4 4 0 0 0 2.500-7z"/>
${f.map(([x, y], i) => `<rect class="${i < eteintes ? 'eteinte' : 'allumee'}" x="${x - 6}" y="${y + 4}" width="20" height="18" rx="3"/>`).join('')}<path class="huis" d="M54 138v-32a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v32z"/>${plein ? '<circle class="boucle" cx="65" cy="118" r="11"/><path class="coche" d="m60 118 4 4 7-8"/>' : '<circle class="bouton-porte" cx="71" cy="121" r="2"/>'}</svg>`;
  }
  // a : aplat de couleur, b : aplat clair, l : trait.
  const o = {
    tshirt: '<path class="a" d="M17 8 5 15l4 10 5-2v18h20V23l5 2 4-10L31 8a7 7 0 0 1-14 0z"/><path class="l" d="M19 30h10"/>',
    culotte: '<path class="a" d="M6 13h36v9c-9 1-13 6-14 14h-8c-1-8-5-13-14-14z"/><path class="l" d="M6 18h36"/>',
    chaussettes: '<path class="a" d="M10 6h12v18l-8 13a6 6 0 0 1-10-6l6-9z"/><path class="b" d="M28 9h12v18l-8 13a6 6 0 0 1-10-6l6-9z"/><path class="l" d="M10 12h12M28 15h12"/>',
    short: '<path class="a" d="M9 11h30l4 26H27l-3-13-3 13H5z"/><path class="l" d="M9 17h30"/>',
    pantalon: '<path class="a" d="M13 5h22l3 38H27l-3-24-3 24H10z"/><path class="l" d="M13 11h22"/>',
    pull: '<path class="a" d="M17 8 8 12 3 36h8l3-12v18h20V24l3 12h8l-5-24-9-4a7 7 0 0 1-14 0z"/><path class="l" d="M15 27h18M15 33h18"/>',
    pyjama: '<path class="a" d="M17 6 5 13l4 10 5-2v21h20V21l5 2 4-10-12-7-7 7z"/><path class="etoile" d="M29 34a7 7 0 1 1-4-12 6 6 0 0 0 4 12z"/>',
    chaussures: '<path class="a" d="M5 15h13c2 7 8 9 16 11 7 2 9 5 9 10H5z"/><path class="b" d="M4 34h40v6H4z"/><path class="l" d="m20 20-4 4m9-1-4 4"/>',
    manteau: '<path class="a" d="M16 6 6 12 3 36h7l2-10v17h24V26l2 10h7l-3-24-10-6z"/><path class="b" d="M16 6h16l-4 8h-8z"/><path class="l" d="M24 14v28M16 30h4m8 0h4"/>',
    impermeable: '<path class="a" d="M24 4c-7 0-9 5-9 9L6 17 3 36h7l2-8v15h24V28l2 8h7l-3-19-9-4c0-4-2-9-9-9z"/><path class="b" d="M24 8c-4 0-5 4-5 7l5 4 5-4c0-3-1-7-5-7z"/><path class="l" d="M24 20v22"/>',
    maillot: '<path class="a" d="M14 5v10c0 5-2 7-2 13 7 0 10 6 10 14h4c0-8 3-14 10-14 0-6-2-8-2-13V5h-4c0 6-2 9-6 9s-6-3-6-9z"/><path class="l" d="M13 23h22"/>',
    serviette: '<path class="a" d="M9 7h26a5 5 0 0 1 5 5v29H14V12a5 5 0 0 0-5-5z"/><path class="b" d="M9 7a5 5 0 0 0-5 5v5h10v-5a5 5 0 0 0-5-5z"/><path class="l" d="M14 27h26M14 33h26"/>',
    tongs: '<path class="a" d="M8 12a8 8 0 0 1 15 0c1 8-3 12-2 20 1 12-13 12-12 0 0-8-3-12-1-20z"/><path class="b" d="M26 12a8 8 0 0 1 15 0c2 8-1 12-1 20 1 12-13 12-12 0 1-8-4-12-2-20z"/><path class="l" d="m10 20 5-7 6 7m7 0 6-7 5 7"/>',
    casquette: '<path class="a" d="M7 30c0-12 6-19 17-19 10 0 15 8 15 19z"/><path class="b" d="M20 30h23c3 0 3 7 0 7-8 0-15-2-23-7z"/><path class="l" d="M24 11v19"/>',
    lunettes: '<path class="l" d="M4 17h40"/><path class="a" d="M4 17h17v7a8 8 0 0 1-17 0zM27 17h17v7a8 8 0 0 1-17 0z"/><path class="eclat" d="m9 25 5-5m18 5 5-5"/>',
    rando: '<path class="a" d="M9 6h14v14c6 5 19 3 20 15H7z"/><path class="b" d="M6 34h38v7H6z"/><path class="l" d="M17 12h6m-6 6h6m4 4-3 4"/>',
    gourde: '<path class="b" d="M19 4h10v8H19z"/><path class="a" d="M17 12h14c4 3 5 6 5 10v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V22c0-4 1-7 5-10z"/><path class="l" d="M12 25h24M12 34h24"/>',
    duvet: '<path class="a" d="M13 7h22a8 8 0 0 1 8 8v26H5V15a8 8 0 0 1 8-8z"/><rect class="b" x="12" y="11" width="24" height="11" rx="5"/><path class="l" d="M5 28h38"/>',
    lampe: '<path class="l" d="M5 20c10-9 28-9 38 0"/><rect class="a" x="13" y="15" width="22" height="18" rx="6"/><circle class="b" cx="24" cy="24" r="6"/><path class="l" d="m16 38-2 5m10-5v5m8-5 2 5"/>',
    combi: '<path class="a" d="M17 5 8 10 4 28h7l3-9v24h8l2-14 2 14h8V19l3 9h7l-4-18-9-5z"/><path class="l" d="M24 7v17M15 25h18"/>',
    gants: '<path class="a" d="M14 41V28L6 21a4 4 0 0 1 5-6l5 4V10a8 8 0 0 1 16 0v31z"/><path class="b" d="M12 34h22v9H12z"/>',
    bonnet: '<circle class="b" cx="24" cy="9" r="6"/><path class="a" d="M8 32c0-11 6-18 16-18s16 7 16 18z"/><rect class="b" x="5" y="31" width="38" height="10" rx="4"/><path class="l" d="M18 18v11m6-12v12m6-11v11"/>',
    masque: '<path class="l" d="M2 24h44"/><path class="a" d="M8 13h32a5 5 0 0 1 5 5v9c0 11-15 10-18 3-2-3-4-3-6 0-3 7-18 8-18-3v-9a5 5 0 0 1 5-5z"/><path class="eclat" d="m11 26 7-7m14 7 5-5"/>',
    bottes: '<path class="a" d="M12 5h16v21c5 3 14 2 14 13H12z"/><path class="b" d="M10 4h20v9H10zM10 37h33v6H10z"/>',
    thermique: '<path class="a" d="M16 5h16l8 5 4 27h-7l-3-15v21H14V22l-3 15H4l4-27z"/><path class="b" d="M17 3h14v7H17z"/>',
    skichaussettes: '<path class="a" d="M16 3h14v24l-9 15a7 7 0 0 1-12-7l7-10z"/><path class="l" d="M16 10h14M16 16h14"/>',
    dents: '<path class="l gros" d="M7 41 29 19"/><path class="a" d="m26 16 6 6L43 11l-6-6z"/><path class="b" d="m22 12 4 4L37 5l-4-4z"/>',
    cheveux: '<rect class="a" x="14" y="3" width="20" height="27" rx="10"/><path class="a" d="M20 28h8v13a4 4 0 0 1-8 0z"/><path class="eclat" d="M20 11h.1M24 9h.1m4 2h.1m-8 6h.1m4 0h.1m4 0h.1m-6 6h.1m4 0h.1"/>',
    doudou: '<circle class="b" cx="12" cy="11" r="7"/><circle class="b" cx="36" cy="11" r="7"/><circle class="a" cx="24" cy="21" r="16"/><path class="b" d="M10 39c0-4 6-6 14-6s14 2 14 6v5H10z"/><path class="eclat" d="M18 19h.1m12 0h.1"/><path class="l" d="M20 26c2 3 6 3 8 0"/>',
    livre: '<path class="a" d="M24 12C18 7 11 7 4 8v30c7-1 14-1 20 4z"/><path class="b" d="M24 12c6-5 13-5 20-4v30c-7-1-14-1-20 4z"/><path class="l" d="M10 16l8 2m-8 6 8 2"/>',
    jeu: '<rect class="a" x="6" y="6" width="26" height="26" rx="6"/><rect class="b" x="20" y="20" width="23" height="23" rx="6"/><path class="eclat" d="M13 13h.1m6 6h.1"/><path class="l" d="M27 27h.1m9 9h.1m-4.600-4.500h.1"/>',
    crayons: '<path class="b" d="M5 7h27v35H5z"/><path class="l" d="M11 15h14M11 22h9"/><path class="a" d="m21 41 2-9 15-17 7 6-15 17z"/>',
    casque: '<path class="l gros" d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect class="a" x="4" y="25" width="11" height="17" rx="5"/><rect class="a" x="33" y="25" width="11" height="17" rx="5"/>',
    tenue: '<path class="a" d="M15 5h5l4 5 4-5h5l-3 12 8 25H10l8-25z"/><path class="b" d="M17 16h14v5H17z"/>',
    flacon: '<path class="a" d="M12 17h24v22a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z"/><path class="b" d="M18 5h12v11H18z"/><path class="etoile" d="M17 25h14v10H17z"/>',
    tube: '<path class="a" d="M9 5h30l-5 30H14z"/><path class="b" d="M15 36h18v8H15z"/><path class="eclat" d="M19 14h10"/>',
    rasoir: '<path class="b" d="M8 6h32v11H8z"/><path class="a" d="M20 18h8l2 23a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z"/><path class="l" d="M13 11.500h22"/>',
    carte: '<path class="a" d="M8 10h32a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5z"/><circle class="b" cx="15" cy="21" r="5"/><path class="eclat" d="M26 19h12M26 26h12M10 32h12"/>',
    papier: '<path class="b" d="M9 4h22l9 9v31H9z"/><path class="a" d="M31 4l9 9h-9z"/><path class="l" d="M16 20h17M16 27h17M16 34h10"/>',
    portefeuille: '<path class="a" d="M8 10h30a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z"/><path class="b" d="M29 20h16v10H29a5 5 0 0 1 0-10z"/><circle class="etoile" cx="32" cy="25" r="2"/>',
    ecouteurs: '<path class="a" d="M10 9h28a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7V16a7 7 0 0 1 7-7z"/><circle class="b" cx="16" cy="24" r="7"/><circle class="b" cx="32" cy="24" r="7"/>',
    pharmacie: '<path class="a" d="M9 13h30a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V18a5 5 0 0 1 5-5z"/><path class="b" d="M16 5h16v8h-4V9h-8v4h-4z"/><path class="etoile" d="M21 19h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/>',
    cles: '<path class="a" fill-rule="evenodd" d="M15 6a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/><path class="b" d="m21 27 5-5 18 18-4 4-5-4-3 3-4-4 2-3z"/>',
    chargeur: '<path class="a" d="M10 20h28v15a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z"/><path class="b" d="M15 6h5v13h-5zM28 6h5v13h-5z"/><path class="etoile" d="m26 23-7 9h4l-1 7 7-10h-4z"/>',
    sac: '<path class="a" d="M8 16h32l3 27H5z"/><path class="l gros" d="M16 21v-8a8 8 0 0 1 16 0v8"/>',
    parasol: '<path class="l gros" d="M24 22v22"/><path class="a" d="M3 25C4 12 13 5 24 5s20 7 21 20z"/><path class="b" d="M17 25c0-10 3-16 7-20 4 4 7 10 7 20z"/>',
    glaciere: '<path class="a" d="M6 18h36v21a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z"/><path class="b" d="M8 9h32a4 4 0 0 1 4 4v5H4v-5a4 4 0 0 1 4-4z"/><path class="eclat" d="M18 29h12"/>',
    seau: '<path class="a" d="M8 17h32l-5 27H13z"/><path class="b" d="M6 12h36v7H6z"/><path class="l" d="M10 12C12 2 36 2 38 12"/>',
    tente: '<path class="a" d="M24 7 46 42H2z"/><path class="b" d="M24 20 35 42H13z"/><path class="l" d="M24 20v22"/>',
    casserole: '<path class="a" d="M4 19h30v16a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7z"/><path class="b" d="M30 22h16v6H30zM2 14h34v6H2z"/>',
    lanterne: '<path class="a" d="M14 5h20l3 8H11zM10 36h28v7H10z"/><path class="etoile" d="M14 14h20v21H14z"/><path class="b" d="M21 19h6v12h-6z"/>',
    chaise: '<path class="a" d="M10 4h28v18H10z"/><path class="b" d="M8 25h32v7H8z"/><path class="l gros" d="M12 33v11M36 33v11"/>',
    ski: '<path class="a" d="M10 8c0-5 8-5 8 0v35h-8z"/><path class="b" d="M27 8c0-5 8-5 8 0v35h-8z"/><path class="l" d="M9 26h10m7 0h10"/>',
    tasse: '<path class="a" d="M7 14h27v19a9 9 0 0 1-9 9h-9a9 9 0 0 1-9-9z"/><path class="l gros" d="M35 19h4a5 5 0 0 1 0 13h-4"/><path class="eclat" d="M15 4v5m8-5v5"/>',
    couche: '<path class="a" d="M4 12h40v9c-9 2-13 8-14 16H18C17 29 13 23 4 21z"/><path class="b" d="M4 12h40v6H4z"/>',
    biberon: '<path class="b" d="M20 3h8l2 9H18z"/><path class="a" d="M14 13h20v6H14z"/><path class="etoile" d="M14 20h20v19a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z"/><path class="l" d="M15 28h7m-7 7h7"/>',
    poussette: '<path class="a" d="M8 8c14 0 22 8 22 20H8z"/><path class="b" d="M8 28h30l-4 8H13z"/><path class="l gros" d="M37 28l6-14"/><circle class="b" cx="15" cy="41" r="4"/><circle class="b" cx="32" cy="41" r="4"/>',
    lit: '<path class="a" d="M4 24h40v14H4z"/><path class="b" d="M7 14h15v11H7z"/><path class="l gros" d="M4 10v33M44 22v21"/>',
    velo: '<path class="a" d="M5 31C4 15 13 8 25 8c11 0 18 8 18 19l-6 5H13z"/><path class="b" d="M15 13c5-3 12-3 16 0l-2 5c-4-2-8-2-12 0zM10 22h28v5H9z"/><path class="l" d="M14 32c1 6 4 9 9 10m11-10c-1 6-5 9-11 10"/>',
    tuba: '<path class="a" d="M7 14h27a4 4 0 0 1 4 4v7c0 9-11 9-14 3-2-3-5-3-7 0-3 6-14 6-14-3v-7a4 4 0 0 1 4-4z"/><path class="eclat" d="m9 24 5-5m12 5 5-5"/><path class="l gros" d="M44 5v27c0 8-8 10-14 9"/>',
    photo: '<path class="a" d="M7 14h8l4-6h11l4 6h7a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z"/><circle class="b" cx="24" cy="27" r="10"/><circle class="etoile" cx="24" cy="27" r="4.500"/>',
    ballon: '<circle class="a" cx="24" cy="24" r="19"/><path class="b" d="M24 5c8 5 11 12 11 19s-3 14-11 19c-8-5-11-12-11-19S16 10 24 5z"/><path class="etoile" d="M21 5h6v5h-6z"/>',
    parapluie: '<path class="a" d="M3 24C4 11 13 4 24 4s20 7 21 20c-4-4-9-4-11 0-4-4-16-4-20 0-2-4-7-4-11 0z"/><path class="l gros" d="M24 21v18c0 6-8 6-8 0"/>',
    ordinateur: '<path class="a" d="M10 7h28a3 3 0 0 1 3 3v23H7V10a3 3 0 0 1 3-3z"/><path class="etoile" d="M12 12h24v16H12z"/><path class="b" d="M3 33h42v4a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>',
    tablette: '<path class="a" d="M12 3h24a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/><path class="etoile" d="M12 9h24v27H12z"/><path class="b" d="m20 15 10 7-10 7z"/>',
    poisson: '<path class="a" d="M4 24c6-13 20-15 29-4l11-8v24l-11-8C24 39 10 37 4 24z"/><circle class="etoile" cx="14" cy="21" r="3"/><path class="l" d="M22 18c3 4 3 8 0 12"/>',
    os: '<path class="a" d="M14 20h20c-2-6 4-10 8-6 3 3 2 7-1 10 3 3 4 7 1 10-4 4-10 0-8-6H14c2 6-4 10-8 6-3-3-2-7 1-10-3-3-4-7-1-10 4-4 10 0 8 6z"/>',
    ceinture: '<path class="a" d="M3 18h42v12H3z"/><path class="b" fill-rule="evenodd" d="M15 13h17v22H15zm5 6v10h7V19z"/><path class="eclat" d="M37 24h.1M41 24h.1"/>',
    montre: '<path class="b" d="M16 3h16v42H16z"/><circle class="a" cx="24" cy="24" r="14"/><circle class="etoile" cx="24" cy="24" r="9"/><path class="l" d="M24 18v6l4 3"/>',
    chaussons: '<path class="a" d="M4 33c0-13 8-15 15-10 5 4 25 2 25 13v4H4z"/><path class="b" d="M7 24c2-5 9-6 12-1l-4 7H6z"/>',
    sacados: '<path class="a" d="M13 14a11 11 0 0 1 22 0c5 2 6 6 6 12v14a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V26c0-6 1-10 6-12z"/><path class="b" d="M13 27h22v13H13z"/><path class="l" d="M19 7c0-6 10-6 10 0M13 32h22"/>',
    chemise: '<path class="a" d="M16 6 4 13l4 11 4-2v21h24V22l4 2 4-11-12-7-8 6z"/><path class="b" d="m16 6 8 7 8-7 2 7-7 5-3-4-3 4-7-5z"/><path class="eclat" d="M24 22h.1M24 29h.1M24 36h.1"/>',
    argent: '<path class="a" d="M3 12h42v24H3z"/><circle class="b" cx="24" cy="24" r="8"/><path class="eclat" d="M9 24h.1M39 24h.1"/>',
    gamelle: '<path class="a" d="M9 21h30l5 20H4z"/><path class="b" d="M10 14h28v8H10z"/><path class="eclat" d="M18 32h12"/>',
    voiture: '<path class="a" d="M4 24l6-3 5-10h17l7 10 6 3v13H4z"/><path class="etoile" d="M17 14h6v7h-9zM26 14h5l5 7H26z"/><circle class="b" cx="14" cy="37" r="6"/><circle class="b" cx="35" cy="37" r="6"/>',
    plaid: '<path class="a" d="M6 9h36v24H6z"/><path class="b" d="M6 16h36v5H6zM15 9h5v24h-5zM30 9h5v24h-5z"/><path class="l" d="M10 34v6m7-6v6m7-6v6m7-6v6m7-6v6"/>',
    outil: '<path class="a" d="M30 4a11 11 0 0 1 11 15l-6-5-6 2-1 6 6 5a11 11 0 0 1-13-3L10 38a5 5 0 0 1-7-7l15-12A11 11 0 0 1 30 4z"/>',
    levresrouge: '<path class="b" d="M15 24h18v20H15z"/><path class="etoile" d="M17 17h14v8H17z"/><path class="a" d="M19 18V9l10-6v15z"/>',
    palette: '<path class="a" d="M7 8h34a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z"/><circle class="b" cx="13" cy="18" r="5"/><circle class="etoile" cx="25" cy="18" r="5"/><circle class="b" cx="37" cy="18" r="5"/><circle class="etoile" cx="13" cy="31" r="5"/><circle class="b" cx="25" cy="31" r="5"/><circle class="etoile" cx="37" cy="31" r="5"/>',
    pinceau: '<path class="a" d="M17 20c-4-8 2-14 7-18 5 4 11 10 7 18z"/><path class="etoile" d="M18 20h12v7H18z"/><path class="b" d="M20 27h8l-2 18h-4z"/>',
    sechoir: '<path class="a" d="M6 10h24a10 10 0 0 1 0 20H6z"/><path class="b" d="M1 13h6v14H1zM22 29h10l3 16H25z"/><circle class="etoile" cx="30" cy="20" r="5"/>',
    bague: '<path class="a" fill-rule="evenodd" d="M24 16a15 15 0 1 0 0 30 15 15 0 0 0 0-30zm0 6a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/><path class="b" d="M16 3h16l5 7-13 11L11 10z"/>',
    oreiller: '<path class="a" d="M6 10c10 3 26 3 36 0 3 9 3 19 0 28-10-3-26-3-36 0-3-9-3-19 0-28z"/><path class="eclat" d="M14 18c6 1 14 1 20 0"/>',
    vernis: '<path class="b" d="M19 2h10v19H19z"/><path class="a" d="M15 21h18l4 8v11a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5V29z"/><path class="eclat" d="M17 31v6"/>',
    soleil: '<path class="b" d="M24 1l5 8 9-4 1 10 9 3-5 8 5 8-9 3-1 10-9-4-5 8-5-8-9 4-1-10-9-3 5-8-5-8 9-3 1-10 9 4z"/><circle class="a" cx="24" cy="26" r="12"/>',
    nuage: '<path class="a" d="M12 38a9 9 0 0 1-1-18 13 13 0 0 1 25-2 10 10 0 0 1 1 20z"/>',
    pluie: '<path class="a" d="M12 29a8 8 0 0 1-1-16 13 13 0 0 1 25-2 9 9 0 0 1 1 18z"/><path class="b" d="M13 33l4 7a4 4 0 1 1-7 0zM25 35l4 7a4 4 0 1 1-7 0zM36 33l4 7a4 4 0 1 1-7 0z"/>',
    flocon: '<path class="l gros" d="M24 4v40M7 14l34 20M41 14 7 34"/><path class="l gros" d="M18 7l6 6 6-6M18 41l6-6 6 6"/>',
    autre: '<path class="a" d="M8 20h32v18a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z"/><path class="b" d="M5 13h38v9H5z"/><path class="l" d="M24 13v30M24 13c-9 0-11-9-5-9 4 0 5 5 5 9zm0 0c9 0 11-9 5-9-4 0-5 5-5 9z"/>',
  };
  // Objets sans dessin à eux : ils empruntent celui d'un proche.
  const PROCHES = {
    tondeuse: 'rasoir', apresrasage: 'flacon', serumvisage: 'flacon', gommage: 'tube', laitcorps: 'tube', dentselec: 'dents', savon: 'autre', microfibre: 'serviette', mqleger: 'levresrouge', mqbase: 'palette', mqteint: 'tube', mqcorrecteur: 'levresrouge', mqblush: 'palette', mqlumiere: 'palette', mqmascara: 'levresrouge', mqliner: 'crayons', mqfards: 'palette', mqsourcils: 'pinceau', mqlevres: 'levresrouge', mqgloss: 'levresrouge', mqfauxcils: 'pinceau', mqvoyage: 'pinceau', mqpinceaux: 'pinceau', mqnettoyant: 'flacon', mqrecourbe: 'rasoir', mqfixateur: 'flacon', mqmiroir: 'cheveux', mqvernis: 'vernis', maquillage: 'levresrouge',
    lisseur: 'sechoir', soufflante: 'sechoir', laque: 'flacon', sechecheveux: 'sechoir', robechambre: 'manteau', interieur: 'pyjama', soir: 'tenue', bijoux: 'bague', pochettesoir: 'sac', housse: 'chemise', sacroutard: 'sacados', pochettecachee: 'portefeuille', jouetsplus: 'jeu', trottinette: 'velo', jolietenue: 'tenue', musique: 'ecouteurs', chauffebiberon: 'biberon', transat: 'chaise', cou: 'oreiller',
    cafetiere: 'tasse', bouilloire: 'tasse', cuisine: 'casserole', epices: 'flacon', boites: 'glaciere', canape: 'plaid', tele: 'tablette', parfuminterieur: 'lanterne', ventilateur: 'sechoir', bouillotte: 'gourde', defroisseur: 'sechoir', cintres: 'chemise', cirage: 'cheveux', tables: 'papier', cordevoyage: 'outil', cadenas: 'cles', filtre: 'gourde', drapsac: 'duvet', compression: 'sac', ficelle: 'outil', frontale: 'lampe',
    collant: 'pantalon', voyageassur: 'papier', visa: 'carte', guidelangue: 'tablette', bouteille: 'flacon', dessert: 'autre', jouets: 'jeu', chezeux: 'sac', adresse: 'papier',
    hautlong: 'thermique', jogging: 'pantalon', bottespluie: 'bottes', habillees: 'chaussures', bonnetbain: 'masque', 'chausson-eau': 'chaussons', lycra: 'thermique', casqueski: 'velo', dorsale: 'sacados', randochaussettes: 'skichaussettes', casquevelo: 'velo', tenuevelo: 'gants', tenuesport: 'short', chaussuresport: 'chaussures', servtoilette: 'serviette', veste: 'manteau', chaussures2: 'chaussures', petitsac: 'sacados', trousse: 'sac', elastiques: 'cheveux', demaquillant: 'flacon', parfum: 'flacon', ongles: 'rasoir', lentilles: 'lunettes', periodiques: 'couche', permis: 'carte', telephone: 'tablette', sommeil: 'masque', dossier: 'papier', peche: 'poisson', permispeche: 'carte', rechange: 'tenue', veilleuse: 'lanterne', tapis: 'plaid', cape: 'serviette', mouchebebe: 'flacon', cuillere: 'casserole', portebebe: 'sacados',
    assurance: 'papier', especes: 'argent', devises: 'argent', copies: 'papier', carnet: 'livre', clesloc: 'cles', douleur: 'pharmacie', ventre: 'flacon', tiques: 'rasoir', ampoules: 'pharmacie', gel: 'flacon', liquides: 'flacon', multiprise: 'chargeur', enceinte: 'ecouteurs', sacpliable: 'sac', lessive: 'flacon', couture: 'outil', couteau: 'outil', torche: 'lampe', securite: 'impermeable', support: 'chargeur', peage: 'argent', siege: 'chaise', malade: 'sac', jeuxroute: 'ecouteurs', billets: 'carte', embarquement: 'carte', etiquettes: 'carte', pese: 'autre', sacplage: 'sac', nattes: 'plaid', bouee: 'ballon', etanche: 'tablette', batons: 'ski', couverture: 'plaid', jumelles: 'photo', velos: 'velo', pompe: 'outil', antivol: 'cles', guide: 'livre', billetsparc: 'carte', ponchos: 'impermeable', cadeau: 'autre', fer: 'tenue', hote: 'autre', grattoir: 'rasoir', chaufferettes: 'gants', maillet: 'outil', couverts: 'casserole', epicerie: 'tasse', bassine: 'seau', jetons: 'argent', alu: 'glaciere', croquettes: 'gamelle', laisse: 'os', panier: 'glaciere', sante: 'livre', sacsani: 'sac', jouetani: 'os', serviani: 'serviette',
    deo: 'flacon', shampoing: 'flacon', solaire: 'flacon', apressoleil: 'flacon', moustique: 'flacon', bain: 'flacon', serum: 'flacon', produits: 'flacon', creme: 'tube', dentifrice: 'tube', levres: 'tube', traitement: 'pharmacie', identite: 'carte', cartes: 'carte', ceam: 'carte', reservation: 'papier', itineraire: 'papier', forfaits: 'carte', chargeurs: 'chargeur', batterie: 'chargeur', adaptateur: 'chargeur', rallonge: 'chargeur', linge: 'sac', poubelle: 'sac', route: 'gourde', jeux: 'jeu', sable: 'seau', vaisselle: 'seau', froid: 'glaciere', pique: 'glaciere', sacrando: 'sac', casques: 'bonnet', chaines: 'ski', luge: 'ski', matelas: 'duvet', table: 'chaise', rechaud: 'casserole', popote: 'casserole', corde: 'autre', draps: 'duvet', serviettes: 'serviette', torchons: 'serviette', papier: 'papier', mouchoirs: 'papier', cafe: 'tasse', couches: 'couche', lingettes: 'papier', turbulette: 'tenue', ecoute: 'ecouteurs', lait: 'tasse', bavoirs: 'serviette' };
  const forme = c => o[c] && !PROCHES[c] ? c : PROCHES[c] || 'autre';
  const objet = c => `<img class="objet" src="objets/${forme(c)}.webp" width="96" height="96" alt="">`;
  const i = { retour: 'M15 5l-7 7 7 7', plus: 'M12 5v14M5 12h14', suite: 'M9 5l7 7-7 7', crayon: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', gens: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-5 3-7 7-7s7 2 7 7M16 3.500a4 4 0 0 1 0 7M18 14.500c3 .8 4 3 4 6.500', croix: 'M6 6l12 12M18 6L6 18', coche: 'M5 12.500l5 5L19.500 7', moins: 'M5 12h14' };
  const icone = c => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${i[c]}"/></svg>`;
  window.DESSINS = { valise, maison, objet, icone, forme, trace: c => o[c], formes: Object.keys(o) };
})();
