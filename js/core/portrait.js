/**
 * portrait.js — Dessine les personnages en SVG à partir d'une courte description.
 *
 * portrait({ peau, cheveux, coupe, habit, col, acc }) rend une chaîne SVG ; la classe « parle »
 * posée sur un parent anime la bouche, et l'attribut data-humeur (neutre, touche, moque, rage, ko,
 * joie) change sourcils, yeux et bouche (css/arene.css). `coupe` : court, long, chignon, chauve, boucle, frange ;
 * `acc` : liste parmi lunettes, barbe, casque, robe, cravate, foulard, bonnet, micro.
 * `forme: 'masque'` : adversaire sans visage humain.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});

  const DERRIERE = {
    long: (c) => `<path d="M56 96c-6 46-10 74-4 98h96c6-24 2-52-4-98z" fill="${c}"/>`,
    boucle: (c) => `<g fill="${c}"><circle cx="56" cy="90" r="24"/><circle cx="144" cy="90" r="24"/><circle cx="62" cy="122" r="20"/><circle cx="138" cy="122" r="20"/><circle cx="74" cy="56" r="26"/><circle cx="126" cy="56" r="26"/><circle cx="100" cy="46" r="28"/></g>`,
    chignon: (c) => `<circle cx="100" cy="34" r="20" fill="${c}"/>`,
  };
  const DEVANT = {
    court: (c) => `<path d="M58 92c-4-40 16-56 44-56s46 18 40 56c-6-14-10-22-14-28-20 6-44 4-56-2-6 6-10 16-14 30z" fill="${c}"/>`,
    long: (c) => `<path d="M56 104c-6-46 12-68 46-68s48 24 42 68c-6-20-16-34-30-42-14 14-40 20-58 42z" fill="${c}"/>`,
    chignon: (c) => `<path d="M58 94c-4-38 14-56 42-56s46 18 42 56c-8-22-22-32-42-32s-34 10-42 32z" fill="${c}"/>`,
    boucle: (c) => `<path d="M60 84c0-28 16-42 40-42s40 14 40 42c-10-12-20-16-28-14-8-6-20-6-26 0-8-2-18 4-26 14z" fill="${c}"/>`,
    frange: (c) => `<path d="M56 112c-8-52 10-76 44-76s52 24 44 76c-2 8-6 10-8 4V84H64v32c-2 6-6 4-8-4z" fill="${c}"/>`,
    chauve: () => '',
  };
  const ACC = {
    lunettes: () => '<g fill="none" stroke="#15181c" stroke-width="3.5"><rect x="69" y="92" width="26" height="20" rx="8"/><rect x="105" y="92" width="26" height="20" rx="8"/><path d="M95 100h10"/></g>',
    barbe: (o) => `<path d="M62 112c2 30 16 46 38 46s36-16 38-46c-6 12-14 14-20 12-10-5-26-5-36 0-6 2-14 0-20-12z" fill="${o.cheveux}"/>`,
    casque: () => '<path d="M52 104c-2-50 18-72 48-72s50 22 48 72" fill="none" stroke="#1c2226" stroke-width="8"/><rect x="44" y="94" width="16" height="32" rx="7" fill="#1c2226"/><rect x="140" y="94" width="16" height="32" rx="7" fill="#1c2226"/><path d="M52 124c0 18 14 26 32 26" fill="none" stroke="#1c2226" stroke-width="4"/><circle cx="86" cy="150" r="5" fill="#1c2226"/>',
    robe: () => '<path d="M86 164h28l6 56H80z" fill="#fff"/><path d="M90 170l-8 40M100 170v44M110 170l8 40" stroke="#ccd3da" stroke-width="2"/>',
    cravate: (o) => `<path d="M84 164l16 14 16-14 6 10-22 46-22-46z" fill="#f4f5f3"/><path d="M94 176h12l-2 8 6 36H90l6-36z" fill="${o.col || '#8c2f39'}"/>`,
    foulard: (o) => `<path d="M70 160c18 14 42 14 60 0l6 18c-22 16-50 16-72 0z" fill="${o.col || '#d98f2b'}"/><path d="M116 176l16 34-18-4-8-26z" fill="${o.col || '#d98f2b'}"/>`,
    bonnet: (o) => `<path d="M54 84c-2-36 18-54 46-54s48 18 46 54z" fill="${o.col || '#a63d2f'}"/><rect x="50" y="76" width="100" height="16" rx="8" fill="${o.col || '#a63d2f'}"/><rect x="50" y="76" width="100" height="16" rx="8" fill="#000" opacity=".18"/>`,
    blouse: () => '<path d="M84 162l16 24 16-24 34 18v40H50v-40z" fill="#eef4f6"/><path d="M100 186v34" stroke="#b9c8ce" stroke-width="2"/><path d="M80 168c0 22 8 30 20 30s20-8 20-30" fill="none" stroke="#3a4a55" stroke-width="4"/>',
  };

  function visage(o) {
    const a = o.acc || [];
    const pose = (k) => (a.includes(k) ? ACC[k](o) : '');
    return `<svg viewBox="0 0 200 220" aria-hidden="true">${(DERRIERE[o.coupe] || (() => ''))(o.cheveux)}
      <path d="M26 220c2-36 22-50 50-56h48c28 6 48 20 50 56z" fill="${o.habit}"/><path d="M84 140h32v26c-8 10-24 10-32 0z" fill="${o.peau}"/><path d="M84 148c10 10 22 10 32 0v10c-10 10-22 10-32 0z" fill="#000" opacity=".16"/>
      ${pose('robe')}${pose('cravate')}${pose('blouse')}${pose('foulard')}
      <circle cx="59" cy="106" r="9" fill="${o.peau}"/><circle cx="141" cy="106" r="9" fill="${o.peau}"/><path d="M60 88c0-28 16-42 40-42s40 14 40 42v18c0 28-18 46-40 46s-40-18-40-46z" fill="${o.peau}"/>
      ${pose('barbe')}<g class="yeux" fill="#15181c"><ellipse cx="82" cy="102" rx="4.5" ry="5.5"/><ellipse cx="118" cy="102" rx="4.5" ry="5.5"/></g>
      <g fill="none" stroke="${o.coupe === 'chauve' ? '#3b3330' : o.cheveux}" stroke-width="4" stroke-linecap="round"><path class="sourcil sg" d="M73 88c5-4 12-4 17-1"/><path class="sourcil sd" d="M110 87c5-3 12-3 17 1"/></g>
      <path d="M100 104l-4 14h7" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/><ellipse class="bouche" cx="100" cy="131" rx="11" ry="3.5" fill="#5e2326"/><path class="sourire" d="M84 126c4 15 28 15 32 0-10 4-22 4-32 0z" fill="#5e2326"/><path class="grimace" d="M87 137c6-9 20-9 26 0" fill="none" stroke="#5e2326" stroke-width="4.5" stroke-linecap="round"/>
      ${(DEVANT[o.coupe] || DEVANT.court)(o.cheveux)}${pose('bonnet')}${pose('lunettes')}${pose('casque')}</svg>`;
  }

  /** Visage-écran : deux fentes, une ligne de voix, des bandes qui décrochent. */
  const masque = (o) => `<svg viewBox="0 0 200 220" class="masque" aria-hidden="true"><path d="M20 220c6-40 30-54 80-54s74 14 80 54z" fill="#0b0d0f"/><rect x="38" y="36" width="124" height="118" rx="14" fill="#0b0d0f" stroke="${o.col}" stroke-width="4"/>
    <g fill="${o.col}"><path class="yeux" d="M58 78l30 8v12l-30-8zM142 78l-30 8v12l30-8z"/><path class="bouche" d="M62 126h76v7H62z"/><path class="sourire" d="M58 118l14 12h56l14-12v12l-14 12H72l-14-12z"/><path class="grimace" d="M62 138l12-12 13 12 13-12 13 12 13-12 12 12v7l-12-12-13 12-13-12-13 12-13-12-12 12z"/></g><g fill="${o.col}" opacity=".28"><rect class="glitch" x="38" y="60" width="124" height="5"/><rect class="glitch g2" x="38" y="112" width="124" height="4"/></g><path d="M82 154h36v16H82z" fill="#1a1f23"/></svg>`;

  X.portrait = (o) => (o.forme === 'masque' ? masque(o) : visage(o));
})(typeof window !== 'undefined' ? window : globalThis);
