/**
 * ui.js — Composants d'interface partagés.
 *
 * blocks   : contenu d'un chapitre ; note : encadré ; leds : une diode par question
 * options  : propositions d'une question (cases ou boutons radio natifs)
 * penalty  : réglage du nombre de points retirés par erreur
 * Invariant : ces fonctions rendent des nœuds ; seule penalty() écrit dans le stockage.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, p, code, rich, num } = NF.util;
  const FAM = { systeme: 'Système', virtuel: 'Virtualisation', cloud: 'Cloud', donnees: 'Données' };
  const LEVEL = { neuve: 'jamais vue', ratee: 'à revoir', fragile: 'fragile', acquise: 'acquise' };

  const head = (title, lead, back) => h('header', { class: 'page-head' },
    back ? h('a', { class: 'back', href: back.href }, '← ' + back.label) : null,
    h('h1', null, title), lead ? p(lead, 'lead') : null);

  const note = (kind, label, ...body) => h('div', { class: 'note note-' + kind },
    h('strong', { class: 'note-label' }, label), body.flat().map((b) => (typeof b === 'string' ? p(b) : b)));

  const table = (headRow, rows) => h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Tableau' }, h('table', null,
    h('thead', null, h('tr', null, headRow.map((c) => h('th', { scope: 'col', html: rich(c) })))),
    h('tbody', null, rows.map((r) => h('tr', null, r.map((c) => h('td', { html: rich(c) })))))));
  const list = (items) => h('ul', { class: 'bullets' }, items.map((i) => h('li', { html: rich(i) })));

  const RENDER = {
    p: (b) => p(b.s), h: (b) => h('h2', null, b.s), list: (b) => list(b.items), code: (b) => code(b.s),
    table: (b) => table(b.head, b.rows), trap: (b) => note('trap', 'Piège', b.s),
    link: (b) => h('p', null, h('a', { class: 'btn', href: b.href }, b.s)),
  };
  const blocks = (items) => items.map((b) => RENDER[b.t](b));

  /** Une diode par question, dans l'ordre du chapitre. */
  function leds(questions) {
    const n = (lv) => NF.store.count(questions, lv);
    const label = Object.keys(LEVEL).filter(n).map((lv) => n(lv) + ' ' + LEVEL[lv] + (n(lv) > 1 && lv !== 'ratee' ? 's' : '')).join(', ');
    return h('span', { class: 'leds', role: 'img', 'aria-label': label }, questions.map((q) => h('i', { class: 'led ' + NF.store.level(q.id) })));
  }

  let serial = 0;
  /** Propositions mélangées. Rend { el, picked(), clear(), lock(), reveal() } ; onchange à chaque clic. */
  function options(q, { picked = [], order, onchange } = {}) {
    const name = 'q' + (++serial);
    const ranks = order || NF.tirage.shuffle(q.c.map((_, i) => i), Math.random);
    const inputs = ranks.map((i) => {
      const input = h('input', { type: q.ok ? 'checkbox' : 'radio', name, value: String(i) });
      input.checked = picked.includes(i);
      if (onchange) input.addEventListener('change', onchange);
      return input;
    });
    const labels = inputs.map((input, k) => h('label', { class: 'choice' }, input, h('kbd', { 'aria-hidden': 'true' }, String(k + 1)), h('span', { html: rich(q.c[ranks[k]]) })));
    const right = NF.bareme.rightOnes(q);
    return {
      el: h('fieldset', { class: 'choices' }, h('legend', { html: rich(q.q) }), q.code ? code(q.code) : null, q.ok ? h('p', { class: 'small' }, 'Plusieurs bonnes réponses. Il les faut toutes, sans aucune fausse.') : null, labels),
      inputs, order: ranks,
      picked: () => inputs.filter((i) => i.checked).map((i) => Number(i.value)),
      clear: () => inputs.forEach((i) => { i.checked = false; }),
      reveal() {
        inputs.forEach((input, k) => {
          input.disabled = true;
          const ok = right.includes(ranks[k]);
          if (ok || input.checked) labels[k].classList.add(ok ? 'is-right' : 'is-wrong');
          if (ok) labels[k].appendChild(h('span', { class: 'tag' }, 'Juste'));
          else if (input.checked) labels[k].appendChild(h('span', { class: 'tag' }, 'Faux'));
        });
      },
    };
  }

  const PENALTIES = [[0, 'rien'], [0.25, '0,25 point'], [1 / 3, 'un tiers de point'], [0.5, '0,5 point'], [1, '1 point']];
  function penalty(onchange) {
    const id = 'pen-' + (++serial);
    const text = h('p', { class: 'small' });
    const select = h('select', { id, class: 'field' }, PENALTIES.map(([v, label]) => h('option', { value: String(v) }, label)));
    const paint = () => { text.textContent = 'À ce barème, répondre rapporte dès que tu as plus de ' + num(NF.bareme.threshold(NF.store.state.penalty) * 100, 0) + '\u00a0% de chances d\'avoir juste.'; };
    select.value = String(PENALTIES.reduce((a, b) => (Math.abs(b[0] - NF.store.state.penalty) < Math.abs(a[0] - NF.store.state.penalty) ? b : a))[0]);
    select.addEventListener('change', () => { NF.store.update((s) => { s.penalty = Number(select.value); }); paint(); if (onchange) onchange(); });
    paint();
    return h('div', { class: 'setting' }, h('label', { for: id }, 'Une erreur retire'), select, text);
  }

  /** Ajoute la règle d'une question à la feuille A4. */
  function pin(q) {
    const text = q.why.replace(/[*`]/g, '');
    const has = () => NF.store.state.sheet.notes.includes(text);
    const button = h('button', { type: 'button', class: 'btn', disabled: has(), onclick: () => {
      NF.store.update((s) => { s.sheet = { ...s.sheet, notes: (s.sheet.notes ? s.sheet.notes.trimEnd() + '\n' : '') + text }; });
      button.textContent = 'Noté sur ta feuille';
      button.disabled = true;
    } }, has() ? 'Noté sur ta feuille' : 'Noter sur ma feuille');
    return button;
  }

  NF.ui = { FAM, LEVEL, head, note, table, list, blocks, leds, options, penalty, pin };
})(window);
