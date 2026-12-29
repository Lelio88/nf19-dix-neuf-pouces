/**
 * modes/campagne.js — Le jeu : carte des missions, dossier à lire, épreuve, récompense.
 *
 * Une mission passe par : scène, dossier (le cours), épreuve, scène, récompense. L'épreuve est
 *   - 'duel'    : questions des chapitres `ch`, contre un adversaire (chronométrée si `chrono`) ;
 *   - 'atelier' : un exercice existant, joué dans la mission, validé dès que score() >= besoin ;
 *   - 'lien'    : une page à part (sujet blanc), validée au retour de la même façon.
 *
 * Choix : les réponses alimentent aussi la révision espacée du site (monde.apprendre), à leur
 * premier passage seulement. Le jeu et l'entraînement partagent la même mémoire.
 * Invariant : une mission s'ouvre quand la précédente est réussie ; rejouer garde le meilleur score.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const { h, append, p, rich } = X.util;
  const P = X.partie;
  const C = X.campagne;
  const W = X.monde;
  const S = X.store;
  const CHRONO = 75;
  const camp = () => S.state.camp;
  const faites = () => camp().faites || {};
  const maj = (fn) => S.update((s) => { s.camp = { ...s.camp, ...fn(s.camp) }; });
  const pluriel = (n, un, des) => n + '\u00a0' + (n > 1 ? des || un + 's' : un);
  const melange = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const btn = (texte, onclick, fort) => h('button', { type: 'button', class: 'j-btn' + (fort ? ' j-fort' : ''), onclick }, texte);
  const actes = (m) => C.actes.find((a) => a.id === m.acte);
  const courante = () => C.missions[P.etat(C.missions, faites()).indexOf('ouverte')] || null;
  const stars = (n) => h('span', { class: 'etoiles', role: 'img', 'aria-label': pluriel(n, 'étoile') + ' sur 3' }, [1, 2, 3].map((k) => h('i', { class: k <= n ? 'on' : '' }, '★')));

  /** Où en est-on dans la mission ouverte : gardé en mémoire, pour survivre aux pages qui se rechargent. */
  let cours = { id: null, phase: 'i' };

  /* --- Carte --- */
  function reglages() {
    const son = btn('', () => { maj((c) => ({ son: c.son === false })); X.sons.taire(); peindre(); });
    const temps = btn('', () => { maj((c) => ({ libre: !c.libre })); peindre(); });
    const peindre = () => { son.textContent = X.sons.actif() ? 'Couper le son' : 'Remettre le son'; temps.textContent = camp().libre ? 'Remettre le chrono' : 'Jouer sans chrono'; };
    peindre();
    return h('div', { class: 'j-actions' }, son, temps);
  }

  function affiche() {
    const m = courante();
    const total = P.xp(faites());
    const g = P.grade(total, C.grades);
    const n = Object.keys(faites()).length;
    return h('section', { class: 'affiche' }, h('div', { class: 'aff-decor', html: X.decor((m || C.missions[C.missions.length - 1]).decor), 'aria-hidden': 'true' }),
      h('div', { class: 'aff-texte' }, h('h1', null, C.titre), h('p', null, n ? (m ? C.reprise : C.termine) : C.pitch),
        h('p', { class: 'aff-grade' }, h('strong', null, g.nom), g.suivant ? ' ' + total + ' points, ' + (g.seuil - total) + ' avant « ' + g.suivant + ' »' : ' ' + total + ' points'),
        m ? h('p', null, h('a', { class: 'j-btn j-fort', href: '#campagne--' + m.id }, (n ? 'Mission ' + (C.missions.indexOf(m) + 1) : 'Commencer') + ' : ' + m.titre)) : null,
        W.enseigne ? W.enseigne() : null));
  }

  function trace(liste) {
    const n = liste.length;
    const y = (k) => ((k + 0.5) / n) * 100;
    const pts = liste.map((_, k) => [W.x(k, n), y(k)]);
    let d = 'M' + pts[0].join(' ');
    pts.slice(1).forEach(([px, py], k) => { const [ax, ay] = pts[k]; d += W.courbe ? ` C${ax} ${(ay + py) / 2} ${px} ${(ay + py) / 2} ${px} ${py}` : ` L${px} ${py}`; });
    return h('div', { class: 'sentier', 'aria-hidden': 'true', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="t1" d="${d}"/><path class="t2" d="${d}"/></svg>` });
  }

  function etape(m, e, x) {
    const i = C.missions.indexOf(m) + 1;
    const f = faites()[m.id];
    const contenu = [h('span', { class: 'et-point' }, e === 'faite' ? '✓' : String(i)), h('span', { class: 'et-nom' }, h('strong', null, m.titre), h('small', null, e === 'close' ? 'Fermée' : m.but))];
    return h('li', { class: 'etape e-' + e + ' t-' + m.type + (m.chrono ? ' t-boss' : ''), style: { '--x': String(x) } },
      e === 'close' ? h('div', { class: 'et-lien' }, contenu) : h('a', { class: 'et-lien', href: '#campagne--' + m.id }, contenu, f ? stars(f.etoiles) : null),
      e === 'ouverte' ? h('span', { class: 'pion', 'aria-hidden': 'true', html: W.pion || '' }) : null);
  }

  function carte(vue) {
    cours = { id: null, phase: 'i' };
    const etats = P.etat(C.missions, faites());
    append(vue, [affiche(), C.actes.map((a) => {
      const liste = C.missions.filter((m) => m.acte === a.id);
      const fait = liste.filter((m) => faites()[m.id]).length;
      return h('section', { class: 'acte a-' + a.id }, h('header', null, h('h2', null, a.titre), p(a.lieu), h('span', { class: 'acte-n' }, fait + '/' + liste.length)),
        h('div', { class: 'chemin' }, trace(liste), h('ol', { class: 'etapes' }, liste.map((m, k) => etape(m, etats[C.missions.indexOf(m)], W.x(k, liste.length))))));
    }), tresor(), reglages()]);
  }

  function tresor() {
    const objets = C.missions.filter((m) => m.prix && faites()[m.id]);
    return objets.length ? h('section', { class: 'tresor' }, h('h2', null, C.tresor), h('ul', null, objets.map((m) => h('li', null, h('strong', null, m.prix[0]), h('span', { html: rich(m.prix[1]) }))))) : null;
  }

  /* --- Dossier --- */
  function dossier(vue, m) {
    const pret = () => btn("C'est parti", () => aller(m, 'e'), true);
    append(vue, [h('div', { class: 'j-page' }, bandeau(m, 'Dossier à lire'), h('div', { class: 'j-actions' }, pret(), h('span', { class: 'j-petit' }, "Lis d'abord : tu n'y auras plus accès pendant l'épreuve.")),
      m.ch.map((ch) => W.fiche(ch)), h('div', { class: 'j-actions j-bas' }, pret()))]);
  }

  const bandeau = (m, quoi) => h('header', { class: 'bandeau' }, h('a', { class: 'j-lien', href: '#campagne' }, 'Quitter la mission'), h('p', null, actes(m).titre + ', ' + quoi.toLowerCase()), h('h1', null, m.titre));

  /* --- Duel --- */
  function tirer(m) {
    const tous = m.ch.flatMap((ch) => W.questions(ch));
    const neufs = melange(tous).sort((a, b) => W.connue(a) - W.connue(b));
    return melange(neufs.slice(0, Math.min(m.n || 8, tous.length)));
  }

  function hud(m, etat) {
    const adv = C.persos[m.contre || C.adversaire];
    const jauges = Object.entries(etat.jauges).map(([k, v]) => h('div', { class: 'jauge j-' + k + (etat.perdue === k ? ' choc' : etat.bonus === k ? ' gain' : ''), role: 'img', 'aria-label': W.jauges[k][0] + ' : ' + v + ' sur ' + etat.max[k] },
      h('span', null, W.jauges[k][0]), h('b', null, Array.from({ length: etat.max[k] }, (_, i) => h('i', { class: i < v ? 'on' : '' })))));
    return h('div', { class: 'hud' }, h('div', { class: 'hud-moi' }, jauges),
      h('div', { class: 'hud-adv', role: 'img', 'aria-label': adv.nom + ' : ' + etat.pv + ' sur ' + etat.pvMax }, h('span', { class: 'hud-tete', html: X.portrait(adv.portrait) }), h('div', null, h('span', null, adv.nom), h('b', { class: 'pv' }, h('i', { style: { '--v': String(etat.pv / etat.pvMax) } })))));
  }

  function proposer(q, regler) {
    const ordre = melange(q.c.map((_, i) => i));
    let pris = [];
    const bs = ordre.map((i, k) => h('button', { type: 'button', class: 'rep', 'aria-pressed': 'false', onclick: () => {
      if (q.multi) pris = pris.includes(i) ? pris.filter((x) => x !== i) : [...pris, i]; else pris = [i];
      bs.forEach((b, j) => b.setAttribute('aria-pressed', String(pris.includes(ordre[j]))));
      regler(pris);
    } }, h('kbd', { 'aria-hidden': 'true' }, String(k + 1)), h('span', { html: rich(q.mono ? '`' + q.c[i] + '`' : q.c[i]) })));
    return {
      el: h('div', { class: 'reps' }, bs), boutons: bs,
      /** Joker : retire deux mauvaises réponses. */
      aide: () => { melange(ordre.map((i, k) => k).filter((k) => !q.right.includes(ordre[k]))).slice(0, Math.max(1, q.c.length - 2 - (q.multi ? 1 : 0))).forEach((k) => { bs[k].disabled = true; bs[k].classList.add('barre'); pris = pris.filter((x) => x !== ordre[k]); bs[k].setAttribute('aria-pressed', 'false'); }); regler(pris); },
      montrer: () => bs.forEach((b, k) => { const bon = q.right.includes(ordre[k]); b.disabled = true; if (bon) b.classList.add('bonne'); else if (pris.includes(ordre[k])) b.classList.add('mauvaise'); }),
    };
  }
  const juste = (q, pris) => pris.length === q.right.length && q.right.every((i) => pris.includes(i));

  function duel(vue, m) {
    const qs = tirer(m);
    const par = Object.fromEntries(qs.map((q) => [q.id, q]));
    let etat = P.creer({ ids: qs.map((q) => q.id), jauges: W.depart(m), pv: Math.max(1, Math.round(qs.length * (W.mise ? 1.4 : 1))) });
    let joker = true;
    let horloge = null;
    const ratees = [];
    const haut = h('div', { class: 'hud-place' });
    const scene = h('div', { class: 'arene' });
    const page = h('div', { class: 'j-page' }, bandeau(m, m.chrono ? 'Face-à-face' : 'Épreuve'), haut, scene);
    append(vue, [page]);

    function tour() {
      haut.replaceChildren(hud(m, etat));
      const q = par[etat.file[0]];
      const premier = !etat.vus.includes(q.id);
      const zone = h('div', { class: 'j-actions' });
      let pris = [];
      const go = (verdict, mise, conf) => { clearInterval(horloge); juger(q, verdict, mise, conf, premier, prop, zone); };
      const valider = W.mise
        ? [btn('Certain : je mise 2', () => go(juste(q, pris) ? 'juste' : 'faux', 2, 'sur'), true), btn("J'hésite : je mise 1", () => go(juste(q, pris) ? 'juste' : 'faux', 1, 'doute'))]
        : [btn(W.valider || 'Répondre', () => go(juste(q, pris) ? 'juste' : 'faux', 1, 'sur'), true)];
      const prop = proposer(q, (x) => { pris = x; valider.forEach((b) => { b.disabled = !x.length; }); });
      valider.forEach((b) => { b.disabled = true; });
      const jk = joker && q.c.length > 2 ? btn(W.joker, () => { joker = false; jk.remove(); prop.aide(); }) : null;
      append(zone, [valider, btn('Passer', () => go('vide', 1, null)), jk]);
      const temps = m.chrono && !camp().libre ? h('div', { class: 'chrono', role: 'timer', 'aria-label': 'Temps pour répondre' }, h('i')) : null;
      scene.replaceChildren(h('p', { class: 'pique' }, premier ? W.pique() : W.retour), temps || '', h('section', { class: 'carte-q', 'aria-label': 'Question' }, h('p', { class: 'enonce', tabindex: '-1', html: rich(q.q) }), q.code ? X.util.code(q.code, 'js') : null, q.multi ? h('p', { class: 'j-petit' }, 'Plusieurs bonnes réponses : il les faut toutes.') : null, prop.el, zone));
      if (temps) compter(temps, () => go('faux', 1, null));
      scene.querySelector('.enonce').focus({ preventScroll: true });
      if (page.getBoundingClientRect().top < -80) haut.scrollIntoView({ block: 'start' });
    }

    function compter(el, fin) {
      const t0 = Date.now();
      clearInterval(horloge);
      horloge = setInterval(() => {
        if (!el.isConnected) { clearInterval(horloge); return; }
        const reste = 1 - (Date.now() - t0) / (CHRONO * 1000);
        el.style.setProperty('--v', String(Math.max(0, reste)));
        el.classList.toggle('urgent', reste < 0.25);
        if (reste <= 0) { clearInterval(horloge); fin(); }
      }, 200);
    }

    function juger(q, verdict, mise, conf, premier, prop, zone) {
      if (premier) W.apprendre(q, verdict, conf);
      if (verdict !== 'juste' && !ratees.includes(q)) ratees.push(q);
      etat = P.jouer(etat, verdict, mise);
      prop.montrer();
      haut.replaceChildren(hud(m, etat));
      X.sons.jouer(verdict === 'juste' ? (etat.serie >= 3 ? 'serie' : 'juste') : 'faux');
      const titre = verdict === 'juste' ? (etat.serie >= 3 ? W.serie(etat.serie) : 'Juste') : verdict === 'vide' ? 'Passée' : 'Faux';
      const suite = btn(etat.fini ? 'Voir le résultat' : 'Continuer', () => (etat.fini ? fin() : tour()), true);
      const bilan = verdict === 'faux' ? W.jauges[etat.perdue][1].replace('N', String(mise)) : etat.bonus ? W.jauges[etat.bonus][2] : '';
      zone.replaceWith(h('div', { class: 'arret v-' + verdict, role: 'status' }, h('strong', null, titre), verdict === 'juste' ? null : p('Réponse : ' + q.right.map((i) => (q.mono ? '`' + q.c[i] + '`' : q.c[i])).join(' ; ') + '.'), p(q.why), bilan ? h('p', { class: 'j-petit' }, bilan) : null, h('div', { class: 'j-actions' }, suite)));
      suite.focus({ preventScroll: true });
      suite.scrollIntoView({ block: 'nearest' });
    }

    function fin() {
      X.sons.jouer(etat.fini);
      if (etat.fini === 'gagne') { gagner(m, P.etoiles(etat), etat.xp); aller(m, 'o'); return; }
      vue.replaceChildren();
      append(vue, [h('div', { class: 'j-page' }, bandeau(m, 'Épreuve perdue'), h('div', { class: 'carte-q' }, h('p', { class: 'enonce' }, W.defaite), h('h2', null, 'Ce qui a coincé'),
        h('ul', { class: 'ratees' }, ratees.map((q) => h('li', null, p('**' + q.q + '**'), p(q.right.map((i) => q.c[i]).join(' ; ') + '. ' + q.why)))),
        h('div', { class: 'j-actions' }, btn('Retenter', () => aller(m, 'e'), true), m.chrono ? null : btn('Relire le dossier', () => aller(m, 'd')))))]);
      root.scrollTo(0, 0);
    }
    tour();
  }

  /* --- Atelier et lien --- */
  function atelier(vue, m) {
    const besoin = m.besoin || 0.7;
    const ok = () => m.score(S.state) >= besoin;
    const etatTxt = h('p', { class: 'j-petit', role: 'status' });
    const valider = btn('Terminer la mission', () => { const s = Math.min(1, m.score(S.state)); X.sons.jouer('gagne'); gagner(m, s >= 0.99 ? 3 : s >= 0.85 ? 2 : 1, Math.round(60 * s)); aller(m, 'o'); }, true);
    const peindre = () => { const yes = ok(); if (valider.disabled !== !yes || !etatTxt.textContent) { valider.disabled = !yes; etatTxt.textContent = yes ? 'Objectif atteint. Tu peux terminer, ou viser mieux.' : 'Objectif : ' + m.objectif; } };
    peindre();
    const zone = h('div', { class: 'greffe' });
    append(vue, [h('div', { class: 'j-page' }, bandeau(m, 'Épreuve pratique'), h('div', { class: 'hud hud-pratique' }, etatTxt, valider), m.type === 'lien' ? h('div', { class: 'carte-q' }, p(m.consigne), h('p', null, h('a', { class: 'j-btn j-fort', href: m.route }, m.bouton))) : zone)]);
    if (m.type === 'atelier') { const [mode, ...reste] = m.route.slice(1).split('--'); X.modes[mode](zone, reste.join('--') || null); }
    const veille = setInterval(() => { if (valider.isConnected) peindre(); else clearInterval(veille); }, 400);
  }

  function gagner(m, etoiles, xp) {
    const old = faites()[m.id];
    maj((c) => ({ faites: { ...(c.faites || {}), [m.id]: { etoiles: Math.max(etoiles, (old && old.etoiles) || 0), xp: Math.max(xp, (old && old.xp) || 0) } }, dernier: { id: m.id, etoiles, xp, neuf: !old } }));
  }

  function butin(vue, m) {
    const d = camp().dernier || { etoiles: 1, xp: 0 };
    const total = P.xp(faites());
    const avant = P.grade(total - (d.neuf ? d.xp : 0), C.grades).nom;
    const g = P.grade(total, C.grades).nom;
    const suite = courante();
    append(vue, [h('div', { class: 'j-page butin' }, h('h1', null, 'Mission réussie'), stars(d.etoiles), h('p', { class: 'butin-xp' }, '+' + d.xp + ' points'),
      g !== avant ? h('p', { class: 'butin-grade' }, 'Nouveau grade : ', h('strong', null, g)) : null,
      m.prix ? h('div', { class: 'butin-prix' }, h('strong', null, m.prix[0]), p(m.prix[1])) : null,
      !suite ? h('div', { class: 'butin-prix' }, W.epilogue ? W.epilogue() : p(C.termine)) : null,
      h('div', { class: 'j-actions' }, suite ? h('a', { class: 'j-btn j-fort', href: '#campagne--' + suite.id }, 'Mission suivante : ' + suite.titre) : null, h('a', { class: 'j-btn', href: '#campagne' }, 'Voir la carte'), d.etoiles < 3 ? btn('Rejouer pour trois étoiles', () => aller(m, 'e')) : null))]);
  }

  function aller(m, phase) {
    cours = { id: m.id, phase };
    const vue = document.getElementById('vue');
    vue.replaceChildren();
    montrer(vue, m);
    root.scrollTo(0, 0);
  }
  function montrer(vue, m) {
    const f = cours.phase;
    if (f === 'i') X.scene.jouer(vue, { mission: m, phase: 'i', fin: () => aller(m, m.type === 'duel' && !m.chrono ? 'd' : 'e') });
    else if (f === 'd') dossier(vue, m);
    else if (f === 'e') (m.type === 'duel' ? duel : atelier)(vue, m);
    else if (f === 'o') X.scene.jouer(vue, { mission: m, phase: 'o', fin: () => aller(m, 'b') });
    else butin(vue, m);
  }

  root.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || !/^[1-9]$/.test(e.key) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const b = document.querySelectorAll('.arene .rep')[Number(e.key) - 1];
    if (b && !b.disabled) b.click();
  });

  /** Bandeau de l'accueil : la mission en cours, à un clic. */
  function banniere() {
    const m = courante();
    const n = Object.keys(faites()).length;
    return h('section', { class: 'banniere', 'aria-labelledby': 'ban' }, h('div', { class: 'aff-decor', html: X.decor((m || C.missions[0]).decor), 'aria-hidden': 'true' }),
      h('div', { class: 'aff-texte' }, h('h2', { id: 'ban' }, C.titre), h('p', null, n ? (m ? 'Mission ' + (C.missions.indexOf(m) + 1) + ' sur ' + C.missions.length + ' : ' + m.titre + '.' : C.termine) : C.pitch),
        h('p', null, h('a', { class: 'j-btn j-fort', href: m && n ? '#campagne--' + m.id : '#campagne' }, n ? (m ? 'Reprendre la partie' : 'Revoir la carte') : 'Jouer la campagne'))));
  }

  X.jeu = { banniere };
  X.modes = X.modes || {};
  X.modes.campagne = (vue, id) => {
    const k = C.missions.findIndex((m) => m.id === id);
    if (k < 0 || P.etat(C.missions, faites())[k] === 'close') { carte(vue); return; }
    const m = C.missions[k];
    /* Un exercice ou un sujet commencé se reprend là où il était, sans rejouer la scène. */
    if (cours.id !== m.id) cours = { id: m.id, phase: 'i' };
    if (cours.phase === 'b' || cours.phase === 'o') cours.phase = 'i';
    montrer(vue, m);
  };
})(window);
