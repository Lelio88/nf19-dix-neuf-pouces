/**
 * bareme.js — Notation d'un QCM à points négatifs.
 *
 * Une question vaut +1 si la réponse est exacte, 0 si elle est laissée vide, et
 * -p si elle est fausse. Une question à plusieurs réponses n'est juste que si toutes
 * les bonnes cases, et elles seules, sont cochées.
 *
 * Choix : la valeur de p n'est pas annoncée par les supports du cours. Elle reste donc
 * un paramètre partout, et le seuil de décision s'en déduit : répondre rapporte en
 * moyenne dès que la probabilité d'avoir juste dépasse p / (1 + p).
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});

  /** Rang des bonnes réponses : les `ok` premières de la liste, une seule par défaut. */
  const rightOnes = (q) => Array.from({ length: q.ok || 1 }, (_, i) => i);

  /** picked : rangs cochés. Rend 'vide', 'juste' ou 'faux'. */
  function judge(q, picked) {
    if (!picked || !picked.length) return 'vide';
    const want = rightOnes(q);
    return picked.length === want.length && want.every((i) => picked.includes(i)) ? 'juste' : 'faux';
  }

  /** verdicts : liste de 'vide' | 'juste' | 'faux'. La note est ramenée sur 20, jamais négative. */
  function total(verdicts, penalty) {
    const count = (v) => verdicts.filter((x) => x === v).length;
    const right = count('juste');
    const wrong = count('faux');
    const raw = right - wrong * penalty;
    return { right, wrong, blank: count('vide'), raw, note: verdicts.length ? Math.max(0, (raw / verdicts.length) * 20) : 0 };
  }

  const threshold = (penalty) => penalty / (1 + penalty);

  /** Faut-il répondre dans une situation où l'on a eu juste `right` fois sur `n` ? */
  function advice(right, n, penalty) {
    if (n < 10) return { enough: false, missing: 10 - n };
    const rate = right / n;
    return { enough: true, rate, answer: rate > threshold(penalty), gain: rate - (1 - rate) * penalty };
  }

  NF.bareme = { rightOnes, judge, total, threshold, advice };
})(typeof window !== 'undefined' ? window : globalThis);
