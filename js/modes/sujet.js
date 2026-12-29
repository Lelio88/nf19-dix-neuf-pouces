/**
 * sujet.js — Sujet blanc : tirage, chronomètre, abstention, note et correction.
 *
 * Le brouillon (state.draft) garde les questions, l'ordre des propositions, les
 * réponses, les hésitations et l'heure de fin : recharger la page ne fait rien perdre.
 * Invariant : le chronomètre se déduit de l'heure de fin, jamais d'un compteur, et rien
 * n'est corrigé avant que la copie soit rendue.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, append, p, num, signed, plural } = NF.util;
  const { head, note, options, table, pin, FAM } = NF.ui;
  const S = NF.store;
  const FORMATS = [[20, 30], [40, 60], [80, 120]];
  let timer = null;

  function start(n, minutes) {
    const qs = NF.tirage.draw(S.questions, n, Math.random, (id) => S.state.used[id] || 0);
    S.update((s) => {
      s.draft = { ids: qs.map((q) => q.id), orders: qs.map((q) => NF.tirage.shuffle(q.c.map((_, i) => i), Math.random)), picks: qs.map(() => []), doubts: qs.map(() => false), at: 0, end: Date.now() + minutes * 60000, penalty: s.penalty };
      qs.forEach((q) => { s.used[q.id] = (s.used[q.id] || 0) + 1; });
    });
    NF.app.route();
  }

  function intro(view) {
    append(view, [head('Sujet blanc', "Des questions de tous les chapitres, tirées en évitant celles déjà sorties. Aucune correction avant la fin."),
      note('info', 'Ce que le cours ne dit pas', "Ni le nombre de questions du vrai final, ni la valeur exacte du point négatif. Règle ici ce que tu apprendras."),
      NF.ui.penalty(),
      h('div', { class: 'actions' }, FORMATS.map(([n, m], i) => h('button', { type: 'button', class: 'btn' + (i === 1 ? ' btn-main' : ''), onclick: () => start(n, m) }, n + ' questions, ' + (m < 60 ? m + ' min' : m / 60 + ' h')))),
      S.state.exams.length ? h('section', null, h('h2', null, 'Tes sujets'), table(['Date', 'Note', 'Justes', 'Fausses', 'Vides'], S.state.exams.slice().reverse().map((e) => [new Date(e.date).toLocaleDateString('fr-FR'), num(e.note, 1) + '/20', String(e.right), String(e.wrong), String(e.blank)]))) : null]);
  }

  function finish(view) {
    clearInterval(timer);
    const d = S.state.draft;
    const rows = d.ids.map((id, i) => ({ q: S.byId[id], picked: d.picks[i], doubt: d.doubts[i], verdict: NF.bareme.judge(S.byId[id], d.picks[i]) }));
    const t = NF.bareme.total(rows.map((r) => r.verdict), d.penalty);
    rows.forEach((r) => S.answer(r.q.id, r.verdict, r.verdict === 'vide' ? null : r.doubt ? 'doute' : 'sur'));
    S.update((s) => { s.draft = null; s.exams = [...s.exams, { date: Date.now(), note: t.note, right: t.right, wrong: t.wrong, blank: t.blank }]; });
    report(view, rows, t, d.penalty);
  }

  function doubtsAdvice(rows, penalty) {
    const d = rows.filter((r) => r.doubt && r.verdict !== 'vide');
    if (!d.length) return "Tu n'as marqué aucune hésitation. Fais-le au prochain sujet : tu sauras si tes doutes te rapportent.";
    const right = d.filter((r) => r.verdict === 'juste').length;
    const gain = right - (d.length - right) * penalty;
    return plural(d.length, 'hésitation') + ', ' + plural(right, 'juste') + ' : ' + signed(gain) + ' point au total. ' + (gain > 0 ? 'Tu as bien fait de répondre.' : gain < 0 ? 'Les laisser vides aurait rapporté davantage.' : 'Répondre ou non revenait au même.');
  }

  function corrected({ q, picked, verdict }) {
    const say = (list) => list.map((i) => q.c[i]).join(' ; ');
    return h('details', { class: 'fix fix-' + verdict }, h('summary', null, h('b', null, { juste: 'Juste', faux: 'Faux', vide: 'Vide' }[verdict]), h('span', { html: NF.util.rich(q.q) })),
      q.code ? NF.util.code(q.code) : null, verdict === 'faux' ? p('Ta réponse : ' + say(picked)) : null, p('**Bonne réponse :** ' + say(NF.bareme.rightOnes(q))), p(q.why),
      h('div', { class: 'actions' }, pin(q), h('a', { class: 'btn', href: '#cours--' + q.ch }, 'Voir le chapitre')));
  }

  function report(view, rows, t, penalty) {
    const fams = Object.entries(FAM).map(([fam, name]) => {
      const r = rows.filter((x) => x.q.fam === fam);
      const s = NF.bareme.total(r.map((x) => x.verdict), penalty);
      return [name, String(r.length), String(s.right), String(s.wrong), String(s.blank), signed(s.raw)];
    });
    const missed = rows.filter((r) => r.verdict !== 'juste');
    const good = rows.filter((r) => r.verdict === 'juste');
    view.replaceChildren();
    append(view, [head('Ta note : ' + num(t.note, 1) + '/20', plural(t.right, 'juste') + ', ' + plural(t.wrong, 'fausse') + ' à ' + signed(-penalty) + ' point, ' + plural(t.blank, 'vide') + '. Total : ' + num(t.raw) + ' sur ' + rows.length + '.'),
      note('info', 'Tes hésitations', doubtsAdvice(rows, penalty)), table(['Partie', 'Questions', 'Justes', 'Fausses', 'Vides', 'Points'], fams),
      missed.length ? h('section', null, h('h2', null, 'À corriger'), missed.map(corrected)) : null,
      good.length ? h('section', null, h('h2', null, 'Réussies'), good.map(corrected)) : null,
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn btn-main', onclick: () => NF.app.route() }, 'Nouveau sujet'), h('a', { class: 'btn', href: '#feuille' }, 'Compléter ma feuille'))]);
    view.focus({ preventScroll: true });
    root.scrollTo(0, 0);
  }

  function clock(view, el) {
    const paint = () => {
      const left = S.state.draft ? Math.max(0, Math.ceil((S.state.draft.end - Date.now()) / 1000)) : 0;
      el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      el.classList.toggle('late', left < 300);
      if (S.state.draft && !left) finish(view);
    };
    clearInterval(timer);
    timer = setInterval(() => { if (el.isConnected) paint(); else clearInterval(timer); }, 1000);
    paint();
  }

  /** Rendre la copie demande deux clics : le premier annonce ce qui reste vide. */
  function handIn(view) {
    let armed = false;
    const b = h('button', { type: 'button', class: 'btn', onclick: () => {
      if (armed) { finish(view); return; }
      armed = true;
      const blank = S.state.draft.picks.filter((x) => !x.length).length;
      b.textContent = 'Confirmer' + (blank ? ' avec ' + plural(blank, 'question') + (blank > 1 ? ' vides' : ' vide') : '');
      setTimeout(() => { armed = false; b.textContent = 'Rendre la copie'; }, 5000);
    } }, 'Rendre la copie');
    return b;
  }

  function sheet(view) {
    const d = S.state.draft;
    const time = h('strong', { class: 'clock', role: 'timer', 'aria-label': 'Temps restant' });
    const stage = h('section', { class: 'stage' });
    const dots = d.ids.map((_, i) => h('button', { type: 'button', class: 'dot', onclick: () => go(i) }, String(i + 1)));
    const paint = () => dots.forEach((b, i) => {
      const state = d.picks[i].length ? (d.doubts[i] ? 'hésitante' : 'répondue') : 'vide';
      b.className = 'dot' + (state === 'vide' ? '' : state === 'hésitante' ? ' maybe' : ' done');
      b.setAttribute('aria-label', 'Question ' + (i + 1) + ', ' + state);
      if (i === d.at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    const save = (fn) => { S.update(() => fn(d)); paint(); };
    function go(i) {
      show(i);
      const field = stage.querySelector('input:checked') || stage.querySelector('input');
      field.focus({ preventScroll: true });
      if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
    }
    function show(i) {
      save((x) => { x.at = i; });
      const q = S.byId[d.ids[i]];
      const opt = options(q, { picked: d.picks[i], order: d.orders[i], onchange: () => save((x) => { x.picks[i] = opt.picked(); }) });
      const doubt = h('input', { type: 'checkbox', onchange: () => save((x) => { x.doubts[i] = doubt.checked; }) });
      doubt.checked = d.doubts[i];
      stage.replaceChildren(h('p', { class: 'step' }, 'Question ' + (i + 1) + ' sur ' + d.ids.length), opt.el,
        h('label', { class: 'doubt' }, doubt, "J'hésite"),
        h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn', disabled: i === 0, onclick: () => go(i - 1) }, 'Précédente'),
          h('button', { type: 'button', class: 'btn btn-main', disabled: i === d.ids.length - 1, onclick: () => go(i + 1) }, 'Suivante'),
          h('button', { type: 'button', class: 'btn', onclick: () => { opt.clear(); save((x) => { x.picks[i] = []; }); } }, 'Laisser vide')));
    }
    append(view, [h('h1', { class: 'sr' }, 'Sujet blanc en cours'), h('div', { class: 'exam-bar' }, time, h('span', null, 'Une erreur : ' + signed(-d.penalty) + ' point'), handIn(view)),
      h('div', { class: 'exam' }, stage, h('nav', { class: 'dots', 'aria-label': 'Questions du sujet' }, dots))]);
    view.onkeydown = (e) => { if (e.key === 'Enter' && e.target.type === 'radio' && d.at < d.ids.length - 1) go(d.at + 1); };
    show(d.at);
    clock(view, time);
  }

  /** Un brouillon abîmé ou d'une ancienne version des questions est abandonné. */
  const valid = (d) => !!d && Array.isArray(d.ids) && d.ids.length > 0 && ['orders', 'picks', 'doubts'].every((k) => Array.isArray(d[k]) && d[k].length === d.ids.length)
    && d.ids.every((id, i) => S.byId[id] && S.byId[id].c.length === d.orders[i].length) && Number.isFinite(d.end) && d.at >= 0 && d.at < d.ids.length;

  NF.modes = NF.modes || {};
  NF.modes.sujet = (view) => {
    if (S.state.draft && !valid(S.state.draft)) S.update((s) => { s.draft = null; });
    if (!S.state.draft) intro(view);
    else if (S.state.draft.end <= Date.now()) finish(view);
    else sheet(view);
  };
})(window);
