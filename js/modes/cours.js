/** cours.js — Sommaire des chapitres, puis lecture d'un chapitre suivie de ses questions. */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, append, plural } = NF.util;
  const { head, blocks, leds, FAM } = NF.ui;
  const S = NF.store;

  function index(view) {
    append(view, [head('Cours', plural(NF.cours.length, 'chapitre') + ", dans l'ordre du semestre. Une diode par question."),
      Object.entries(FAM).map(([fam, name]) => h('section', { class: 'chapters fam-' + fam }, h('h2', null, name),
        h('ul', null, NF.cours.filter((c) => c.fam === fam).map((c) => h('li', null, h('a', { href: '#cours--' + c.id },
          h('strong', null, c.title), h('span', { class: 'src' }, c.src), NF.util.p(c.lead), leds(S.of(c.id))))))))]);
  }

  function chapter(view, c) {
    const i = NF.cours.indexOf(c);
    const next = NF.cours[i + 1];
    const labs = NF.calculs.list.filter((g) => g.ch === c.id);
    S.update((s) => { s.read[c.id] = true; });
    append(view, [h('article', { class: 'chapter fam-' + c.fam },
      head(c.title, c.lead, { href: '#cours', label: 'Cours' }),
      h('p', { class: 'src' }, FAM[c.fam] + ', ' + c.src), blocks(c.blocks),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn-main', href: '#questions--' + c.id }, 'Répondre aux ' + c.qcm.length + ' questions'),
        labs.map((g) => h('a', { class: 'btn', href: '#calculs--' + g.id }, g.title)),
        next ? h('a', { class: 'next-ch', href: '#cours--' + next.id }, 'Chapitre suivant : ' + next.title) : null))]);
  }

  NF.modes = NF.modes || {};
  NF.modes.cours = (view, id) => {
    const c = NF.cours.find((x) => x.id === id);
    if (c) chapter(view, c); else index(view);
  };
})(window);
