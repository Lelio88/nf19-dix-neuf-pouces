/**
 * questions.js — Entraînement : répondre, dire si l'on est sûr, lire l'explication.
 *
 * Une séance compte 15 questions au plus : les questions dues d'abord, puis les
 * nouvelles. Une question ratée revient quatre rangs plus loin ; ce second passage
 * n'est pas enregistré, sinon la réussite viendrait de la mémoire immédiate.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, append, p, plural, pct } = NF.util;
  const { head, note, options, FAM, pin } = NF.ui;
  const S = NF.store;
  const SIZE = 15;
  const mix = (list) => NF.tirage.shuffle(list, Math.random);

  function compose(ch) {
    if (ch) {
      const rank = { ratee: 0, neuve: 1, fragile: 2, acquise: 3 };
      return mix(S.of(ch)).sort((a, b) => rank[S.level(a.id)] - rank[S.level(b.id)]).slice(0, SIZE);
    }
    const due = mix(S.due()).slice(0, SIZE);
    return [...due, ...NF.tirage.draw(S.fresh(), SIZE - due.length, Math.random)];
  }

  function summary(view, log, ch) {
    const first = log.filter((x) => !x.again);
    const right = first.filter((x) => x.verdict === 'juste').length;
    const missed = first.filter((x) => x.verdict !== 'juste');
    view.replaceChildren();
    append(view, [head('Séance terminée', plural(right, 'réponse juste', 'réponses justes') + ' sur ' + first.length + ', soit ' + pct(right / first.length) + '\u00a0%.'),
      missed.length ? h('section', null, h('h2', null, 'À retenir'), h('ul', { class: 'bullets missed' }, missed.map(({ q }) => h('li', null, p('**' + q.q + '**'), p(q.why), pin(q))))) : p("Aucune erreur. Ces questions reviendront dans quelques jours."),
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn btn-main', onclick: () => NF.app.route() }, 'Nouvelle séance'),
        ch ? h('a', { class: 'btn', href: '#cours--' + ch }, 'Relire le chapitre') : h('a', { class: 'btn', href: '#accueil' }, 'Retour à la baie'))]);
    view.focus({ preventScroll: true });
    root.scrollTo(0, 0);
  }

  function feedback(q, verdict, next) {
    const LABEL = { juste: ['ok', 'Juste'], faux: ['ko', 'Faux'], vide: ['info', 'Passée'] };
    const [kind, label] = LABEL[verdict];
    const right = NF.bareme.rightOnes(q).map((i) => q.c[i]);
    const go = h('button', { type: 'button', class: 'btn btn-main', onclick: next }, 'Continuer');
    const box = h('div', { class: 'feedback', role: 'status' }, note(kind, label, verdict === 'juste' ? null : 'Réponse : ' + right.join(' ; ') + '.', q.why),
      h('div', { class: 'actions' }, go, pin(q), h('a', { class: 'btn', href: '#cours--' + q.ch }, 'Voir le chapitre')));
    return { box, go };
  }

  function ask(stage, item, done) {
    const { q } = item;
    const buttons = [['Sûr de moi', 'sur', 'btn-main'], ["J'hésite", 'doute', '']].map(([label, conf, cls]) => h('button', { type: 'button', class: 'btn ' + cls, disabled: true, onclick: () => settle(conf) }, label));
    const opt = options(q, { onchange: () => { const none = !opt.picked().length; buttons.forEach((b) => { b.disabled = none; }); } });
    const bar = h('div', { class: 'actions' }, buttons, h('button', { type: 'button', class: 'btn', onclick: () => settle(null) }, 'Je passe'));
    function settle(conf) {
      const verdict = conf ? NF.bareme.judge(q, opt.picked()) : 'vide';
      if (!item.again) S.answer(q.id, verdict, conf);
      opt.reveal();
      const { box, go } = feedback(q, verdict, () => done(verdict));
      bar.replaceWith(box);
      go.focus({ preventScroll: true });
      box.scrollIntoView({ block: 'nearest' });
    }
    const chapter = NF.cours.find((c) => c.id === q.ch);
    stage.replaceChildren(h('p', { class: 'src' }, FAM[q.fam] + ', ' + chapter.title + (q.moodle ? ', déjà posée en TP ou en quiz' : '') + (item.again ? ' (deuxième passage)' : '')), opt.el, bar);
    stage.className = 'stage fam-' + q.fam;
  }

  function digits(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || !/^[1-9]$/.test(e.key)) return;
    const input = document.querySelectorAll('#vue .choice input')[Number(e.key) - 1];
    if (input && !input.disabled) { input.focus(); input.click(); }
  }

  function session(view, ch) {
    const queue = compose(ch).map((q) => ({ q }));
    const log = [];
    if (!queue.length) {
      append(view, [head('Questions', "Rien à revoir aujourd'hui, et tu as vu toutes les questions."), h('div', { class: 'actions' }, h('a', { class: 'btn btn-main', href: '#sujet' }, 'Faire un sujet blanc'), h('a', { class: 'btn', href: '#cours' }, 'Choisir un chapitre'))]);
      return;
    }
    const chapter = NF.cours.find((c) => c.id === ch);
    const step = h('p', { class: 'step' });
    const stage = h('section');
    append(view, [head(chapter ? 'Questions : ' + chapter.title : 'Questions', "Choisis, puis dis si tu es sûr. Au final, une erreur coûte des points.", chapter ? { href: '#cours--' + ch, label: 'Chapitre' } : null), step, stage]);
    const turn = () => {
      const item = queue.shift();
      if (!item) { summary(view, log, ch); return; }
      step.textContent = 'Question ' + (log.length + 1) + ' sur ' + (log.length + queue.length + 1);
      ask(stage, item, (verdict) => {
        log.push({ ...item, verdict });
        if (verdict !== 'juste' && !item.again) queue.splice(Math.min(4, queue.length), 0, { q: item.q, again: true });
        turn();
        const first = stage.querySelector('input');
        if (first) { first.focus({ preventScroll: true }); step.scrollIntoView({ block: 'nearest' }); }
      });
    };
    turn();
    view.onkeydown = digits;
  }

  NF.modes = NF.modes || {};
  NF.modes.questions = (view, ch) => session(view, NF.cours.some((c) => c.id === ch) ? ch : null);
})(window);
