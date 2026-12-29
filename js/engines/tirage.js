/**
 * tirage.js — Hasard reproductible et composition des sujets.
 *
 * rng(graine)  : générateur déterministe, pour rejouer un sujet et tester les exercices
 * draw(...)    : tire n questions réparties entre les chapitres au prorata de leur
 *                nombre de questions, en prenant d'abord celles qui ont le moins servi
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const int = (r, min, max) => min + Math.floor(r() * (max - min + 1));
  const pick = (r, list) => list[int(r, 0, list.length - 1)];

  function shuffle(list, r) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(r, 0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** Quotas par chapitre : partie entière, puis les plus grands restes. */
  function quotas(groups, n, all) {
    const base = groups.map((g) => ({ g, exact: (g.length * n) / all }));
    const floor = base.map((b) => Math.floor(b.exact));
    const left = n - floor.reduce((a, b) => a + b, 0);
    const order = base.map((b, i) => [b.exact - floor[i], i]).sort((x, y) => y[0] - x[0]).slice(0, left).map((x) => x[1]);
    return floor.map((f, i) => f + (order.includes(i) ? 1 : 0));
  }

  /** used(id) : nombre de fois où la question est déjà sortie dans un sujet. */
  function draw(questions, n, r, used) {
    const count = used || (() => 0);
    const size = Math.min(n, questions.length);
    const groups = [...new Set(questions.map((q) => q.ch))].map((ch) => questions.filter((q) => q.ch === ch));
    const share = quotas(groups, size, questions.length);
    const chosen = groups.flatMap((g, i) => shuffle(g, r).sort((a, b) => count(a.id) - count(b.id)).slice(0, share[i]));
    return shuffle(chosen, r);
  }

  NF.tirage = { rng, int, pick, shuffle, draw };
})(typeof window !== 'undefined' ? window : globalThis);
