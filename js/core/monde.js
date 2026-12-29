/**
 * monde.js — Branche le jeu sur NF19 : questions, cours, jauges et ton de Murphy.
 *
 * Règle propre à cette matière : on mise sur chaque réponse. Sûr : deux points gagnés ou deux
 * alimentations perdues. Hésitant : un seul. Passer ne coûte rien. C'est l'arbitrage du QCM à
 * points négatifs, appris en jouant.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const S = NF.store;
  const RANG = { ratee: 0, neuve: 1, fragile: 2, acquise: 3 };
  const PIQUES = ["Murphy : « Vraiment ? Vous en jureriez ? »", "Murphy : « Celle-ci, tout le monde la rate. »", "Murphy : « Prenez votre temps. Le serveur chauffe. »", "Murphy : « Une petite question de rien du tout. »", "Murphy : « Je parie sur l'erreur. »", "Murphy : « L'intuition est mauvaise conseillère. »"];
  let tour = -1;
  NF.monde = {
    questions: (ch) => S.of(ch).map((q) => ({ id: q.id, q: q.q, code: q.code, c: q.c, right: NF.bareme.rightOnes(q), multi: !!q.ok, why: q.why })),
    connue: (q) => RANG[S.level(q.id)],
    apprendre: (q, verdict, conf) => S.answer(q.id, verdict, conf),
    fiche: (ch) => { const c = NF.cours.find((x) => x.id === ch); S.update((s) => { s.read[ch] = true; }); return NF.util.h('article', { class: 'dossier fam-' + c.fam }, NF.ui.blocks(c.blocks)); },
    mise: true,
    depart: (m) => ({ alim: m.chrono ? 8 : 6 }),
    jauges: { alim: ['Alimentation', 'Alimentation : −N.', "Trois justes d'affilée : une alimentation réparée."] },
    joker: 'Appeler Inès : deux réponses en moins',
    pique: () => PIQUES[(tour = (tour + 1) % PIQUES.length)],
    retour: 'Murphy : « Vous vous souvenez de celle-ci ? Moi, oui. »',
    serie: (n) => 'Juste. ' + n + " d'affilée !",
    defaite: "Plus d'alimentation : la baie s'est éteinte. On respire, et on recommence.",
    x: (k, n) => (k % 2 ? 22 : 0),
    pion: '<svg viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 9-13h-6z" fill="currentColor"/></svg>',
  };
})(window);
