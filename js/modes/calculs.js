/** calculs.js — Exercices à énoncé aléatoire : chaque tirage est corrigé par un moteur. */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, append, p, code, rich, plural } = NF.util;
  const { head, note } = NF.ui;
  const S = NF.store;

  const score = (id) => { const [right, n] = S.state.calc[id] || [0, 0]; return n ? plural(right, 'juste') + ' sur ' + n : 'Jamais essayé'; };

  function index(view) {
    append(view, [head('Calculs', "Douze exercices dont les valeurs changent à chaque fois. Pose-les à la main."),
      h('ul', { class: 'labs' }, NF.calculs.list.map((g) => {
        const c = NF.cours.find((x) => x.id === g.ch);
        return h('li', { class: 'fam-' + (c ? c.fam : 'systeme') }, h('a', { href: '#calculs--' + g.id }, h('strong', null, g.title), p(g.lead), h('span', { class: 'src' }, score(g.id))));
      }))]);
  }

  function field(exo, submit) {
    if (exo.choices) {
      const list = exo.choices.map((c) => h('button', { type: 'button', class: 'btn', onclick: () => submit(c) }, h('span', { html: rich(c) })));
      return h('div', { class: 'actions', role: 'group', 'aria-label': 'Réponses' }, list);
    }
    const input = h('input', { class: 'field', id: 'saisie', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    return h('form', { class: 'entry', onsubmit: (e) => { e.preventDefault(); if (input.value.trim()) submit(input.value); else input.focus(); } },
      h('label', { for: 'saisie' }, 'Ta réponse'), input, h('button', { class: 'btn btn-main' }, 'Vérifier'));
  }

  function round(stage, g, status) {
    const exo = NF.calculs.make(g.id, Math.floor(Math.random() * 1e9));
    const zone = h('div');
    const submit = (value) => {
      const ok = NF.calculs.check(exo, value);
      S.update((s) => { const [r, n, suite] = s.calc[g.id] || [0, 0, 0]; s.calc[g.id] = [r + (ok ? 1 : 0), n + 1, ok ? (suite || 0) + 1 : 0]; });
      status.textContent = score(g.id);
      const again = h('button', { type: 'button', class: 'btn btn-main', onclick: () => round(stage, g, status) }, 'Un autre');
      zone.replaceChildren(h('div', { role: 'status' }, note(ok ? 'ok' : 'ko', ok ? 'Juste' : 'Faux', ok ? null : h('p', null, 'Tu as répondu ' + value + '. La réponse est ', h('strong', { html: rich(String(exo.answer).replace('.', exo.choices || exo.exact ? '.' : ',')) }), '.'), exo.why)), h('div', { class: 'actions' }, again));
      again.focus({ preventScroll: true });
    };
    zone.appendChild(field(exo, submit));
    stage.replaceChildren(p(exo.q, 'statement'), ...(exo.code ? [code(exo.code)] : []), zone);
    const first = zone.querySelector('input, button');
    if (first) first.focus({ preventScroll: true });
  }

  NF.modes = NF.modes || {};
  NF.modes.calculs = (view, id) => {
    const g = NF.calculs.list.find((x) => x.id === id);
    if (!g) { index(view); return; }
    const c = NF.cours.find((x) => x.id === g.ch);
    const status = h('p', { class: 'src' }, score(g.id));
    const stage = h('section', { class: 'stage fam-' + (c ? c.fam : 'systeme') });
    append(view, [head(g.title, g.lead, { href: '#calculs', label: 'Calculs' }), status, stage, c ? h('p', null, h('a', { href: '#cours--' + c.id }, 'Revoir le chapitre « ' + c.title + ' »')) : null]);
    round(stage, g, status);
  };
})(window);
