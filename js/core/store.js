/**
 * store.js — Progression de l'élève, gardée dans le navigateur (localStorage).
 *
 * questions : liste à plat { id, ch, fam, ...question }, construite depuis NF19.cours
 * answer    : enregistre une réponse et programme la prochaine révision
 * level     : 'neuve' | 'ratee' | 'fragile' | 'acquise', la couleur d'une diode
 *
 * Choix : une question n'est acquise qu'après deux réussites « sûr de moi » à des jours
 * différents. Une réussite en hésitant ne fait pas monter : à points négatifs, une
 * réponse juste par chance coûtera un jour des points.
 * Invariant : un stockage absent, plein ou abîmé ne bloque jamais le site.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const KEY = 'nf19-dix-neuf-pouces';
  const DAY = 86400000;
  const DELAY = [0, 1, 2, 4, 6];
  const defaults = () => ({ version: 1, camp: {}, read: {}, q: {}, calib: { sur: [0, 0], doute: [0, 0] }, calc: {}, penalty: 0.5, used: {}, exams: [], draft: null, sheet: { notes: '', hidden: {} }, theme: null });
  const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const same = (model, value) => (Array.isArray(model) ? Array.isArray(value) : isObject(model) ? isObject(value) : model === null || typeof model === typeof value);

  const questions = NF.cours.flatMap((c) => c.qcm.map((q, i) => ({ ...q, id: c.id + '-' + i, ch: c.id, fam: c.fam })));
  const byId = Object.fromEntries(questions.map((q) => [q.id, q]));

  function load() {
    const base = defaults();
    try {
      const raw = JSON.parse(root.localStorage.getItem(KEY));
      if (!isObject(raw) || raw.version !== 1) return base;
      return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, k in raw && same(v, raw[k]) ? raw[k] : v]));
    } catch (e) { return base; }
  }

  let state = load();
  let saveFailed = false;
  function update(fn) {
    fn(state);
    try { root.localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; } catch (e) { saveFailed = true; }
  }

  const card = (id) => state.q[id];
  function level(id) {
    const c = card(id);
    if (!c) return 'neuve';
    return c.box >= 2 ? 'acquise' : c.box === 1 ? 'fragile' : 'ratee';
  }

  /** confidence : 'sur', 'doute' ou null quand l'élève a passé. */
  function answer(id, verdict, confidence) {
    update((s) => {
      const old = (s.q[id] || {}).box || 0;
      const right = verdict === 'juste';
      const early = right && old >= 1 && s.q[id].due > Date.now();
      const box = !right ? 0 : confidence === 'sur' ? Math.min(DELAY.length - 1, old + 1) : Math.max(1, Math.min(old, 1));
      if (!early) s.q[id] = { box, due: Date.now() + DELAY[box] * DAY };
      if (confidence && verdict !== 'vide') {
        const [r, n] = s.calib[confidence];
        s.calib[confidence] = [r + (right ? 1 : 0), n + 1];
      }
    });
  }

  const due = (now) => questions.filter((q) => card(q.id) && card(q.id).due <= (now || Date.now()));
  const fresh = () => questions.filter((q) => !card(q.id));
  const count = (list, lv) => list.filter((q) => level(q.id) === lv).length;

  NF.store = {
    get state() { return state; },
    get saveFailed() { return saveFailed; },
    questions, byId, update, answer, level, due, fresh, count,
    of: (ch) => questions.filter((q) => q.ch === ch),
    reset() { state = { ...defaults(), theme: state.theme }; update(() => {}); },
  };
})(window);
