/**
 * accueil.js — La baie : un chapitre par unité, une diode par question.
 *
 * Choix : une seule « prochaine étape » est mise en avant, dans cet ordre : questions
 * dues, chapitre jamais ouvert, questions jamais vues, sujet blanc. L'élève n'a pas à
 * choisir pour commencer.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, append, plural, daysUntil, num, pct } = NF.util;
  const S = NF.store;
  const EXAM = new Date(2027, 0, 12, 17, 0);
  const PLAN = [
    ['Lundi 4 janvier', "Système et virtualisation : lire les chapitres, puis leurs questions.", '#cours'],
    ['Mardi 5 janvier', "Cloud et données : lire les chapitres, puis leurs questions.", '#cours'],
    ['6 et 7 janvier', "Quinze minutes par jour sur les questions à revoir.", '#questions'],
    ['8 et 9 janvier', "Deux sujets blancs, puis compléter la feuille A4.", '#sujet'],
    ['Lundi 11 janvier', "Imprimer la feuille, la relire une fois.", '#feuille'],
  ];

  function nextStep() {
    const due = S.due().length;
    if (due) return ['Revoir ' + plural(due, 'question'), "Elles sont dues aujourd'hui.", '#questions'];
    const unread = NF.cours.find((c) => !S.state.read[c.id] && !S.of(c.id).some((q) => S.state.q[q.id]));
    if (unread) return ['Lire « ' + unread.title + ' »', "Puis répondre à ses " + unread.qcm.length + " questions.", '#cours--' + unread.id];
    const fresh = S.fresh().length;
    if (fresh) return ['Découvrir de nouvelles questions', "Il en reste " + fresh + " que tu n'as jamais vues.", '#questions'];
    return ['Faire un sujet blanc', "Rien à revoir aujourd'hui.", '#sujet'];
  }

  function countdown() {
    const d = daysUntil(EXAM);
    if (d < 0 || (d === 0 && Date.now() > EXAM.getTime() + 7200000)) return ['Terminé', "le final est passé"];
    return [d === 0 ? "Aujourd'hui" : d === 1 ? 'Demain' : d + ' jours', "avant le final, mardi 12 janvier 2027 à 17 h"];
  }

  function unit(c, i) {
    const qs = S.of(c.id);
    const done = S.count(qs, 'acquise');
    return h('li', { class: 'unit fam-' + c.fam }, h('a', { href: '#cours--' + c.id },
      h('span', { class: 'port', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
      h('span', { class: 'tape' }, c.title), NF.ui.leds(qs),
      h('span', { class: 'unit-n' }, done + '/' + qs.length, h('span', { class: 'sr' }, ' acquises'))));
  }

  function rack() {
    let i = 0;
    const groups = Object.entries(NF.ui.FAM).map(([fam, name]) => h('section', { class: 'bay fam-' + fam },
      h('h3', null, name), h('ol', null, NF.cours.filter((c) => c.fam === fam).map((c) => unit(c, i++)))));
    const legend = Object.entries(NF.ui.LEVEL).map(([lv, name]) => h('span', null, h('i', { class: 'led ' + lv, 'aria-hidden': 'true' }), name));
    return h('section', { class: 'rack-wrap', 'aria-labelledby': 'baie' }, h('h2', { id: 'baie' }, 'La baie'),
      h('p', { class: 'legend' }, legend), h('div', { class: 'rack' }, groups));
  }

  function calibration() {
    const { sur, doute } = S.state.calib;
    const line = (label, [right, n]) => {
      const a = NF.bareme.advice(right, n, S.state.penalty);
      return h('li', null, h('strong', null, label + ' : '), !a.enough ? 'encore ' + plural(a.missing, 'réponse') + ' avant un conseil.'
        : pct(a.rate) + '\u00a0% de réussite. ' + (a.answer ? 'Réponds' : 'Laisse vide') + ' : ' + NF.util.signed(a.gain) + ' point par question en moyenne.');
    };
    return h('section', { class: 'panel' }, h('h2', null, 'Répondre ou laisser vide'),
      h('ul', { class: 'bullets' }, line('Quand tu es sûr de toi', sur), line('Quand tu hésites', doute)), NF.ui.penalty(() => NF.app.route()));
  }

  function lastExam() {
    const last = S.state.exams[S.state.exams.length - 1];
    if (!last) return null;
    return h('p', null, 'Dernier sujet blanc : ', h('strong', null, num(last.note, 1) + '/20'), ', ' + plural(last.right, 'juste') + ', ' + plural(last.wrong, 'fausse') + ', ' + plural(last.blank, 'vide') + '.');
  }

  function reset() {
    let armed = false;
    const b = h('button', { type: 'button', class: 'linkish', onclick: () => {
      if (!armed) { armed = true; b.textContent = 'Confirmer : tout effacer'; return; }
      S.reset();
      NF.app.route();
    } }, 'Effacer ma progression');
    return b;
  }

  NF.modes = NF.modes || {};
  NF.modes.accueil = (view) => {
    const [big, small] = countdown();
    const [title, why, href] = nextStep();
    append(view, [NF.jeu.banniere(),
      h('header', { class: 'hero' },
        h('h1', null, 'NF19, ', h('span', { class: 'nobr' }, 'dix-neuf'), ' pouces'),
        h('p', { class: 'count' }, h('strong', null, big), ' ', small),
        h('div', { class: 'next' }, h('p', { class: 'next-title' }, title), h('p', null, why), h('a', { class: 'btn btn-main', href }, 'Commencer')),
        h('p', { class: 'format' }, "QCM à points négatifs, 2 heures, une feuille A4 recto verso autorisée. Il compte pour 40\u00a0% de la note.")),
      S.saveFailed ? NF.ui.note('trap', 'Attention', "Ton navigateur n'enregistre pas la progression (navigation privée ou stockage plein).") : null,
      rack(),
      h('div', { class: 'two' }, calibration(), h('section', { class: 'panel' }, h('h2', null, 'Programme proposé'),
        h('ol', { class: 'plan' }, PLAN.map(([d, what, to]) => h('li', null, h('strong', null, d), h('a', { href: to }, what)))), lastExam())),
      h('p', { class: 'foot' }, 'Ta progression reste dans ce navigateur. ', reset())]);
  };
})(window);
