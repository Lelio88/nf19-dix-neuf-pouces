/**
 * partie.js — Règles du jeu de la campagne, sans affichage.
 *
 * creer    : une épreuve : des questions, un adversaire (pv), une ou plusieurs jauges
 * jouer    : l'état suivant selon le verdict ('juste', 'faux', 'vide') et la mise
 * etoiles  : 3 sans erreur ni question mise de côté, 2 jusqu'à deux erreurs, 1 sinon
 * etat     : 'faite', 'ouverte' ou 'close' pour chaque mission, dans l'ordre
 *
 * Choix : une question ratée revient trois rangs plus loin. On ne gagne donc jamais sans avoir
 * fini par répondre juste : c'est ce second passage qui fait retenir.
 * Invariant : jouer ne modifie pas l'état reçu, il en rend un nouveau.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const RETOUR = 3;
  const SERIE = 3;
  /** Points d'une première bonne réponse, selon la mise : oser doit rapporter plus que durer. */
  const GAIN = { 1: 10, 2: 25 };

  const creer = ({ ids, jauges, pv }) => ({ ids, file: ids.slice(), jauges: { ...jauges }, max: { ...jauges }, pv: pv || ids.length, pvMax: pv || ids.length, serie: 0, erreurs: 0, passes: 0, xp: 0, vus: [], sues: [], bonus: null, fini: null });

  const plus = (j) => Object.keys(j).reduce((a, b) => (j[b] > j[a] ? b : a));
  const moins = (j, max) => Object.keys(j).filter((k) => j[k] < max[k]).sort((a, b) => j[a] - j[b])[0] || null;

  function jouer(p, verdict, mise) {
    if (p.fini) return p;
    const m = mise || 1;
    const [id, ...reste] = p.file;
    const n = { ...p, jauges: { ...p.jauges }, vus: verdict === 'vide' || p.vus.includes(id) ? p.vus : [...p.vus, id], bonus: null, perdue: null };
    if (verdict === 'juste') {
      n.serie = p.serie + 1;
      n.pv = Math.max(0, p.pv - m);
      if (!p.sues.includes(id)) { n.sues = [...p.sues, id]; n.xp = p.xp + GAIN[m] + (n.serie >= SERIE ? 5 * m : 0); }
      n.file = reste;
      const k = n.serie % SERIE === 0 ? moins(n.jauges, n.max) : null;
      if (k) { n.jauges[k] += 1; n.bonus = k; }
    } else {
      n.serie = 0;
      n.file = [...reste.slice(0, RETOUR), id, ...reste.slice(RETOUR)];
      if (verdict === 'faux') {
        const k = plus(n.jauges);
        n.erreurs = p.erreurs + 1;
        n.jauges[k] = Math.max(0, n.jauges[k] - m);
        n.perdue = k;
      } else { n.file = [...reste, id]; n.passes = p.passes + 1; }
    }
    if (!n.file.length) n.file = p.ids.slice();
    n.fini = n.pv <= 0 ? 'gagne' : Object.values(n.jauges).some((v) => v <= 0) ? 'perdu' : null;
    return n;
  }

  const etoiles = (p) => (p.erreurs === 0 && !p.passes ? 3 : p.erreurs <= 2 ? 2 : 1);
  const etat = (missions, faites) => { let ouverte = true; return missions.map((m) => { if (faites[m.id]) return 'faite'; const e = ouverte ? 'ouverte' : 'close'; ouverte = false; return e; }); };
  const xp = (faites) => Object.values(faites).reduce((s, f) => s + (f.xp || 0), 0);
  /** Grades : [[seuil, nom]…] croissants. Rend { nom, suivant, seuil }. */
  function grade(total, grades) {
    const i = grades.reduce((best, [s], k) => (total >= s ? k : best), 0);
    const suite = grades[i + 1];
    return { nom: grades[i][1], suivant: suite ? suite[1] : null, seuil: suite ? suite[0] : null };
  }

  /** Effet cumulé des décisions prises dans les scènes : { jauge: total }. */
  function bilan(missions, choix) {
    const tout = {};
    missions.forEach((m) => [...(m.intro || []), ...(m.outro || [])].filter((b) => b.options).forEach((b) => {
      const o = b.options[choix[m.id]];
      Object.entries((o && o.fx) || {}).forEach(([k, v]) => { tout[k] = (tout[k] || 0) + v; });
    }));
    return tout;
  }

  /** Répliques d'une mission, avec l'identifiant de leur doublage. */
  function repliques(m) {
    const out = [];
    [['i', m.intro || []], ['o', m.outro || []]].forEach(([phase, beats]) => beats.forEach((b, k) => {
      if (b.selon) { b.dit.forEach((r, j) => { if (r) out.push({ id: m.id + '-' + phase + '-' + k + '-' + j, qui: r[0], texte: r[1] }); }); return; }
      if (b.options) b.options.forEach((o, j) => out.push({ id: m.id + '-c-' + j, qui: o.r[0], texte: o.r[1] }));
      else out.push({ id: m.id + '-' + phase + '-' + k, qui: b[0], texte: b[1] });
    }));
    return out;
  }

  /**
   * Une réplique { selon: mission, dit: [variante par option] } rappelle une décision passée.
   * Rend [qui, texte, rang de la variante], ou null si la décision n'a pas été prise ou ne laisse pas de trace.
   */
  function variante(b, choix) {
    const j = (choix || {})[b.selon];
    const r = j === undefined ? null : b.dit[j];
    return r ? [r[0], r[1], j] : null;
  }
  /** Option choisie dans une mission, ou null. */
  function option(m, choix) {
    const b = [...(m.intro || []), ...(m.outro || [])].find((x) => x.options);
    return (b && b.options[(choix || {})[m.id]]) || null;
  }

  /** Avance ou retard donné par les décisions : celle de la mission, et celle dont elle hérite (`herite`). */
  function elan(missions, m, choix, cle) {
    return [m, missions.find((x) => x.id === m.herite)].reduce((s, x) => { const o = x && option(x, choix); return s + ((o && o.fx && o.fx[cle]) || 0); }, 0);
  }

  X.partie = { variante, option, elan, creer, jouer, etoiles, etat, xp, grade, bilan, repliques };
})(typeof window !== 'undefined' ? window : globalThis);
