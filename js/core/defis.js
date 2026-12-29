/**
 * defis.js — Affiche un défi (js/engines/defis.js) et rend la réponse au fil des gestes.
 *
 * proposer(d, regler) → { el, aide, montrer } : le même contrat que les questions à choix de
 * js/modes/campagne.js. `regler(liste)` reçoit la réponse, vide tant qu'elle n'est pas complète ;
 * `montrer()` fige le défi et affiche la correction en place ; `aide` n'existe que si un joker a un sens.
 *
 * Choix : tout se fait en touchant, jamais en faisant glisser. Le geste est le même à la souris, au
 * doigt et au clavier (chiffres pour les lignes et les piles).
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const { h, rich } = X.util;
  const melange = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rangs = (l) => l.map((_, i) => i);
  const touche = (n) => h('kbd', { 'aria-hidden': 'true' }, String(n));

  function ligne(d, regler) {
    let pris = null;
    const bs = d.l.map((texte, i) => h('button', { type: 'button', class: 'rep ligne', 'aria-pressed': 'false', onclick: () => {
      pris = i;
      bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      regler([i]);
    } }, touche(i + 1), d.mono ? h('code', null, texte) : h('span', { html: rich(texte) })));
    return {
      el: h('div', { class: 'lignes' + (d.mono ? ' brut' : '') }, bs),
      aide: d.l.length > 3 ? () => {
        melange(rangs(d.l).filter((i) => i !== d.faux)).slice(0, 2).forEach((i) => { bs[i].disabled = true; bs[i].classList.add('barre'); bs[i].setAttribute('aria-pressed', 'false'); if (pris === i) pris = null; });
        regler(pris === null ? [] : [pris]);
      } : null,
      montrer: () => bs.forEach((b, i) => { b.disabled = true; if (i === d.faux) b.classList.add('bonne'); else if (i === pris) b.classList.add('mauvaise'); }),
    };
  }

  /** Les étapes placées montent en tête de liste, numérotées ; les autres attendent dessous. */
  function ordre(d, regler) {
    let base = melange(rangs(d.e));
    while (base.every((x, i) => x === i)) base = melange(base);
    let pris = [];
    const marque = d.e.map(() => h('b', { 'aria-hidden': 'true' }));
    const lu = d.e.map(() => h('span', { class: 'sr' }));
    const bs = d.e.map((texte, i) => h('button', { type: 'button', class: 'pas', onclick: () => {
      pris = pris.includes(i) ? pris.filter((x) => x !== i) : [...pris, i];
      poser([...pris, ...base.filter((x) => !pris.includes(x))]);
      bs[i].focus({ preventScroll: true });
      regler(pris.length === d.e.length ? pris : []);
    } }, marque[i], h('span', { html: rich(texte) }), lu[i]));
    const el = h('div', { class: 'ordre' });
    function poser(l) {
      const avant = bs.map((b) => (b.isConnected ? b.getBoundingClientRect().top : null));
      el.append(...l.map((i) => bs[i]));
      bs.forEach((b, i) => {
        const n = pris.indexOf(i) + 1;
        marque[i].textContent = n ? String(n) : '';
        lu[i].textContent = n ? ', placée en position ' + n : ', à placer';
        b.classList.toggle('place', n > 0);
        const ecart = avant[i] === null ? 0 : avant[i] - b.getBoundingClientRect().top;
        if (ecart && !X.arene.calme()) b.animate([{ transform: 'translateY(' + ecart + 'px)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
      });
    }
    poser(base);
    return {
      el, aide: null,
      montrer: () => {
        const donne = pris;
        pris = rangs(d.e);
        poser(pris);
        bs.forEach((b, i) => { b.disabled = true; const ok = donne[i] === i; b.classList.add(ok ? 'bonne' : 'mauvaise'); lu[i].textContent = ok ? ', bien placée' : ', position ' + (i + 1); });
      },
    };
  }

  /** Piles et matrice : une carte en main, on touche la case où elle va. */
  function ranger(d, regler) {
    const noms = d.noms || d.p;
    const file = melange(rangs(d.c));
    let place = {};
    let main = file[0];
    const enMain = h('p', { class: 'en-main', 'aria-live': 'polite' });
    const listes = noms.map(() => h('ul', { class: 'case-l' }));
    const prochaine = () => { const i = file.find((x) => !(x in place)); return i === undefined ? null : i; };
    const cases = noms.map((nom, k) => h('div', { class: 'case' }, h('button', { type: 'button', class: 'rep', onclick: () => {
      if (main === null) return;
      place = { ...place, [main]: k };
      main = prochaine();
      peindre();
    } }, touche(k + 1), h('span', { html: rich(nom) })), listes[k]));
    const carte = (i) => h('button', { type: 'button', class: 'jeton', title: 'Reprendre cette carte', onclick: () => { const { [i]: _, ...reste } = place; place = reste; main = i; peindre(); cases[0].firstChild.focus({ preventScroll: true }); } }, h('span', { html: rich(d.c[i][0]) }));
    const deposer = (contenu) => listes.forEach((l, k) => l.replaceChildren(...contenu(k).map((x) => h('li', null, x))));
    function peindre() {
      const n = Object.keys(place).length;
      if (main === null) enMain.replaceChildren('Tout est rangé. Touche une carte pour la reprendre.');
      else enMain.replaceChildren(h('strong', { html: rich(d.c[main][0]) }), d.c[main][2] ? h('span', { html: rich(d.c[main][2]) }) : '', h('small', null, (n + 1) + ' sur ' + d.c.length));
      enMain.classList.toggle('vide', main === null);
      deposer((k) => Object.keys(place).map(Number).filter((i) => place[i] === k).map(carte));
      regler(main === null ? rangs(d.c).map((i) => place[i]) : []);
    }
    const jeton = (i, classe, mot) => h('span', { class: 'jeton ' + classe }, h('span', { html: rich(d.c[i][0]) }), h('span', { class: 'sr' }, mot));
    peindre();
    return {
      el: h('div', { class: 'tri' }, enMain, d.f === 'matrice' ? plan(d, cases) : h('div', { class: 'piles p' + noms.length }, cases)), aide: null,
      montrer: () => {
        enMain.remove();
        cases.forEach((c) => { c.firstChild.disabled = true; });
        deposer((k) => rangs(d.c).flatMap((i) => (d.c[i][1] === k ? [jeton(i, place[i] === k ? 'bonne' : 'bonne ajout', place[i] === k ? ', bien rangée' : ', allait ici')] : place[i] === k ? [jeton(i, 'mauvaise', ', mal rangée')] : [])));
      },
    };
  }
  /** Les deux axes d'une matrice : y à gauche, x dessous. */
  const plan = (d, cases) => h('div', { class: 'matrice' }, h('span', { class: 'axe-y' }, d.y[0]), cases[0], cases[1], h('span', { class: 'axe-y' }, d.y[1]), cases[2], cases[3], h('span', { class: 'axe-x' }, d.x[0]), h('span', { class: 'axe-x' }, d.x[1]));

  const VUES = { ligne, ordre, piles: ranger, matrice: ranger };
  X.defi = { proposer: (d, regler) => VUES[d.f](d, regler) };
})(window);
