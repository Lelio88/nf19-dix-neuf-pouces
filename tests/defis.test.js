/** defis.test.js — Les défis : des règles justes, et des données où chaque défi a une seule bonne réponse. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./load.js');
const X = globalThis.NF19;
['js/engines/partie.js', 'js/engines/defis.js'].forEach((f) => require(path.join(ROOT, f)));
const { defis: D, campagne: C } = X;
const joues = [...new Set(C.missions.filter((m) => m.type === 'duel').flatMap((m) => m.ch))];
const tous = joues.flatMap(D.liste);
const bonne = (d) => (d.f === 'ligne' ? [d.faux] : d.f === 'ordre' ? d.e.map((_, i) => i) : d.c.map((c) => c[1]));

test('chaque chapitre joué a ses deux défis, et aucun défi ne reste sur le côté', () => {
  joues.forEach((ch) => assert.equal(D.liste(ch).length, 2, ch));
  assert.deepEqual(Object.keys(X.defisDuCours).sort(), joues.slice().sort());
});

test('la bonne réponse est acceptée, toute autre est refusée', () => {
  tous.forEach((d) => {
    const r = bonne(d);
    assert.equal(D.juste(d, r), true, d.id);
    assert.equal(D.juste(d, []), false, d.id);
    assert.equal(D.juste(d, d.f === 'ligne' ? [(d.faux + 1) % d.l.length] : d.f === 'ordre' ? [r[1], r[0], ...r.slice(2)] : [(r[0] + 1) % (d.p || d.noms).length, ...r.slice(1)]), false, d.id);
    if (d.f !== 'ligne') assert.equal(D.juste(d, r.slice(0, -1)), false, d.id + ' incomplète');
  });
});

test('chaque défi est complet et bien formé', () => {
  tous.forEach((d) => {
    assert.ok(D.FORMES[d.f] && d.q && d.why, d.id);
    assert.ok(D.solution(d).length > 5, d.id);
    if (d.f === 'ligne') { assert.ok(d.bon && d.l.length >= 4 && d.l[d.faux], d.id); return; }
    if (d.f === 'ordre') { assert.ok(d.e.length >= 4 && new Set(d.e).size === d.e.length, d.id); return; }
    const cases = d.p || d.noms;
    assert.ok(d.c.length >= 4 && d.c.length <= 7, d.id);
    assert.equal(new Set(d.c.map((c) => c[0])).size, d.c.length, d.id);
    d.c.forEach((c) => assert.ok(cases[c[1]], d.id + ' : ' + c[0]));
    if (d.f === 'piles') cases.forEach((n, k) => assert.ok(d.c.some((c) => c[1] === k), d.id + ' : pile vide, ' + n));
    else assert.ok(d.noms.length === 4 && d.x.length === 2 && d.y.length === 2, d.id);
  });
});

test('le tirage varie les formes, sans doublon, et ne commence jamais par un défi', () => {
  const pris = D.piocher(joues, 4, (l) => l.slice());
  assert.equal(new Set(pris.map((d) => d.id)).size, 4);
  assert.ok(new Set(pris.map((d) => d.f)).size >= 3);
  const file = D.glisser(['a', 'b', 'c', 'd', 'e', 'f'], pris.slice(0, 2));
  assert.equal(file.length, 8);
  assert.equal(typeof file[0], 'string');
  assert.ok(Math.abs(file.indexOf(pris[0]) - file.indexOf(pris[1])) > 1, 'deux défis ne se suivent pas');
});

test('une réplique qui dépend d\'une décision a une variante pour chaque option possible', () => {
  const P = X.partie;
  const rang = Object.fromEntries(C.missions.map((m, i) => [m.id, i]));
  C.missions.forEach((m) => [...m.intro.map((b) => [b, 'i']), ...m.outro.map((b) => [b, 'o'])].filter(([b]) => b.selon).forEach(([b, phase]) => {
    const source = C.missions[rang[b.selon]];
    const decision = source && [...source.intro, ...source.outro].find((x) => x.options);
    assert.ok(decision, m.id + ' dépend de ' + b.selon);
    assert.equal(b.dit.length, decision.options.length, m.id);
    assert.ok(rang[b.selon] < rang[m.id] || (b.selon === m.id && phase === 'o'), m.id + ' : la décision vient avant');
    assert.equal(P.variante(b, {}), null);
    b.dit.forEach((r, k) => { if (r) assert.deepEqual(P.variante(b, { [b.selon]: k }), [r[0], r[1], k]); });
  }));
});
