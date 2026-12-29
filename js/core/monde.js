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
  const { h } = NF.util;
  const elan = (m) => NF.partie.elan(NF.campagne.missions, m, S.state.camp.choix, 'alim');
  NF.monde = {
    questions: (ch) => S.of(ch).map((q) => ({ id: q.id, q: q.q, code: q.code, c: q.c, right: NF.bareme.rightOnes(q), multi: !!q.ok, why: q.why })),
    connue: (q) => RANG[S.level(q.id)],
    apprendre: (q, verdict, conf) => S.answer(q.id, verdict, conf),
    fiche: (ch) => { const c = NF.cours.find((x) => x.id === ch); S.update((s) => { s.read[ch] = true; }); return h('article', { class: 'dossier fam-' + c.fam }, NF.ui.blocks(c.blocks)); },
    mise: true,
    depart: (m) => ({ alim: (m.chrono ? 8 : 6) + elan(m) }),
    effet: (fx) => h('p', { class: 'effets' }, h('span', { class: 'effet' }, fx.alim ? 'Alimentations au départ : ' + (fx.alim > 0 ? '+1' : '−1') : 'Ni avantage ni pénalité')),
    prepa: (m) => { const n = elan(m); const quoi = Math.abs(n) > 1 ? ' alimentations' : ' alimentation'; return n ? 'Tes décisions te suivent : ' + (n > 0 ? 'tu pars avec ' + n + quoi + ' de plus.' : 'il te manque ' + -n + quoi + ' au départ.') : null; },
    jauges: { alim: ['Alimentation', 'Alimentation : −N.', "Trois justes d'affilée : une alimentation réparée."] },
    allie: 'ines',
    timbre: { onde: 'square', ton: 0.75, coup: 'eclair' },
    ambiances: { salle: 'ronron', terminal: 'ronron', nuage: 'nuit', coffre: 'salle', aube: 'aube' },
    defi: 'Murphy : « Enfin seuls. Voyons ce que vous avez vraiment retenu. »',
    rage: 'Murphy : « Assez ! Vous ne gagnerez pas deux fois de suite. »',
    raille: 'Murphy : « Tout ce qui peut mal tourner… Vous connaissez la suite. »',
    bravo: ['« La baie tient, mais tout juste. Repasse dessus quand tu peux. »', '« Beau travail. Encore un détail ou deux, et c\'est parfait. »', '« Sans une seule erreur. Je peux rater mon train tranquille ! »'],
    joker: 'Appeler Inès : deux réponses en moins',
    pique: () => PIQUES[(tour = (tour + 1) % PIQUES.length)],
    retour: 'Murphy : « Vous vous souvenez de celle-ci ? Moi, oui. »',
    serie: (n) => 'Juste. ' + n + " d'affilée !",
    defaite: "Plus d'alimentation : la baie s'est éteinte. On respire, et on recommence.",
    x: (k, n) => (k % 2 ? 22 : 0),
    pion: '<svg viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 9-13h-6z" fill="currentColor"/></svg>',
  };
})(window);
