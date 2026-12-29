/**
 * scene.js — Joue une scène : un décor, un personnage qui parle, des décisions à prendre.
 *
 * jouer(vue, { mission, phase, fin }) : les répliques sont celles de js/data/campagne.js,
 * sous la forme ['qui', 'texte'], { question, options: [{ t, fx, r: ['qui', 'texte'] }] } ou
 * { selon: mission, dit: [['qui', 'texte']…] }, une réplique qui dépend d'une décision passée.
 * Le texte s'écrit au rythme de la voix ; un premier appui l'affiche en entier, le suivant avance.
 * Invariant : le texte complet est toujours dans la page pour les lecteurs d'écran.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const { h } = X.util;
  const VITESSE = 22;
  /** Une voix dit environ une lettre toutes les 60 ms : le texte finit un peu avant elle. */
  const rythme = (duree, n) => Math.min(70, Math.max(14, (duree * 1000 * 0.88) / Math.max(1, n)));
  const calme = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function jouer(vue, { mission, phase, fin }) {
    const M = X.campagne;
    const beats = mission[phase === 'i' ? 'intro' : 'outro'] || [];
    if (!beats.length) { fin(); return; }
    const decor = h('div', { class: 'sc-decor', html: X.decor(mission.decor), 'aria-hidden': 'true' });
    const tete = h('div', { class: 'sc-tete', 'aria-hidden': 'true' });
    const nom = h('p', { class: 'sc-nom' });
    const vu = h('span', { 'aria-hidden': 'true' });
    const lu = h('span', { class: 'sr' });
    const dit = h('p', { class: 'sc-dit', 'aria-live': 'polite' }, vu, lu);
    const suite = h('button', { type: 'button', class: 'j-btn j-fort' }, 'Suite');
    const choix = h('div', { class: 'sc-choix' });
    const passer = h('button', { type: 'button', class: 'j-lien', onclick: () => sortir() }, 'Passer la scène');
    const pied = h('div', { class: 'sc-pied' }, passer, X.sons.bouton(), suite);
    if (X.monde.ambiances) X.ambiance.jouer(X.monde.ambiances[mission.decor] || null);
    const scene = h('section', { class: 'scene', 'aria-label': mission.titre }, decor, h('div', { class: 'sc-boite' }, tete, h('div', { class: 'sc-texte' }, nom, dit, choix, pied)));
    let i = -1;
    let minuteur = null;
    let complet = () => {};
    let attente = null;
    let jeton = 0;

    function parler(qui, texte, id, apres) {
      const p = M.persos[qui];
      clearInterval(minuteur);
      scene.dataset.qui = qui;
      tete.innerHTML = X.portrait(p.portrait);
      nom.replaceChildren(p.nom, h('small', null, p.role));
      lu.textContent = p.nom + ' : ' + texte;
      let n = calme() ? texte.length : 0;
      let voix = false;
      const pose = () => { vu.textContent = texte.slice(0, n); scene.classList.toggle('parle', voix || n < texte.length); };
      const ecrire = (pas) => { clearInterval(minuteur); if (complet) minuteur = setInterval(() => { if (!scene.isConnected) { clearInterval(minuteur); return; } n += 1; pose(); if (n >= texte.length) complet(); }, pas); };
      complet = () => { n = texte.length; pose(); clearInterval(minuteur); complet = null; };
      pose();
      if (n >= texte.length) complet = null;
      const tour = (jeton += 1);
      X.sons.dire(id, {
        depart: (duree) => { if (tour !== jeton) return; voix = true; pose(); if (complet && duree) ecrire(rythme(duree, texte.length)); },
        fin: () => { if (tour !== jeton) return; voix = false; pose(); },
      });
      if (complet) ecrire(VITESSE);
      attente = apres;
    }

    function decider(b) {
      nom.replaceChildren('À toi de décider');
      tete.replaceChildren();
      scene.dataset.qui = 'toi';
      vu.textContent = b.question;
      lu.textContent = b.question;
      suite.hidden = true;
      passer.hidden = true;
      choix.replaceChildren(...b.options.map((o, k) => h('button', { type: 'button', class: 'j-btn', onclick: () => {
        X.store.update((s) => { s.camp.choix = { ...(s.camp.choix || {}), [mission.id]: k }; });
        choix.replaceChildren(X.monde.effet ? X.monde.effet(o.fx) : '');
        suite.hidden = false;
        passer.hidden = false;
        parler(o.r[0], o.r[1], mission.id + '-c-' + k, avancer);
        suite.focus({ preventScroll: true });
      } }, o.t)));
      choix.firstChild.focus({ preventScroll: true });
    }

    function avancer() {
      i += 1;
      choix.replaceChildren();
      const b = beats[i];
      if (!b) { sortir(); return; }
      if (b.options) { decider(b); return; }
      if (b.selon) {
        const v = X.partie.variante(b, X.store.state.camp.choix);
        if (v) parler(v[0], v[1], mission.id + '-' + phase + '-' + i + '-' + v[2], avancer); else avancer();
        return;
      }
      parler(b[0], b[1], mission.id + '-' + phase + '-' + i, avancer);
      if (Array.isArray(beats[i + 1])) X.sons.preparer(mission.id + '-' + phase + '-' + (i + 1));
    }
    /** Passer une scène ne fait pas sauter une décision : elle compte pour la fin de l'histoire. */
    function sortir() {
      clearInterval(minuteur);
      X.sons.taire();
      const d = beats.findIndex((b, k) => k > i && b.options);
      if (d >= 0) { i = d; choix.replaceChildren(); complet = null; decider(beats[d]); return; }
      fin();
    }
    suite.addEventListener('click', () => { if (complet) complet(); else attente(); });
    vue.replaceChildren(scene);
    avancer();
    /* La navigation du site met le focus sur la vue juste après : on le reprend ensuite. */
    setTimeout(() => { if (!suite.hidden) suite.focus({ preventScroll: true }); }, 0);
    root.scrollTo(0, 0);
  }

  X.scene = { jouer };
})(window);
