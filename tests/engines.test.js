/** engines.test.js — Les moteurs contre les valeurs du cours et des TP. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { NF } = require('./load.js');
const { bareme, tirage, systeme, nuage, calculs } = NF;

test('une question à plusieurs réponses exige toutes les bonnes cases, et elles seules', () => {
  const q = { c: ['a', 'b', 'c'], ok: 2 };
  assert.equal(bareme.judge(q, [1, 0]), 'juste');
  assert.equal(bareme.judge(q, [0]), 'faux');
  assert.equal(bareme.judge(q, [0, 1, 2]), 'faux');
  assert.equal(bareme.judge(q, []), 'vide');
  assert.equal(bareme.judge({ c: ['a', 'b'] }, [0]), 'juste');
});

test('la note retire les erreurs et ne descend pas sous zéro', () => {
  const t = bareme.total(['juste', 'juste', 'faux', 'vide'], 0.5);
  assert.deepEqual([t.right, t.wrong, t.blank, t.raw, t.note], [2, 1, 1, 1.5, 7.5]);
  assert.equal(bareme.total(['faux', 'faux'], 1).note, 0);
  assert.equal(bareme.total([], 1).note, 0);
});

test('le seuil de réponse est celui où l\'espérance est nulle', () => {
  [0, 0.25, 1 / 3, 0.5, 1].forEach((p) => {
    const s = bareme.threshold(p);
    assert.ok(Math.abs(s - (1 - s) * p) < 1e-12);
  });
  assert.equal(bareme.advice(2, 5, 0.5).enough, false);
  assert.equal(bareme.advice(4, 10, 0.5).answer, true);
  assert.equal(bareme.advice(3, 10, 0.5).answer, false);
});

test('un tirage est reproductible, sans doublon et réparti par chapitre', () => {
  const qs = ['x', 'y', 'z'].flatMap((ch, k) => Array.from({ length: 10 * (k + 1) }, (_, i) => ({ id: ch + i, ch })));
  const a = tirage.draw(qs, 12, tirage.rng(7));
  assert.deepEqual(a, tirage.draw(qs, 12, tirage.rng(7)));
  assert.equal(new Set(a.map((q) => q.id)).size, 12);
  assert.deepEqual(['x', 'y', 'z'].map((c) => a.filter((q) => q.ch === c).length), [2, 4, 6]);
  assert.equal(tirage.draw(qs, 500, tirage.rng(1)).length, 60);
});

test('un tirage prend d\'abord les questions qui ont le moins servi', () => {
  const qs = Array.from({ length: 10 }, (_, i) => ({ id: i, ch: 'x' }));
  const got = tirage.draw(qs, 5, tirage.rng(3), (id) => (id < 5 ? 1 : 0)).map((q) => q.id).sort();
  assert.deepEqual(got, [5, 6, 7, 8, 9]);
});

test('droits : octal, umask et catégorie unique', () => {
  assert.equal(systeme.toSymbolic('750'), 'rwxr-x---');
  assert.equal(systeme.toOctal('rw-r--r--'), '644');
  assert.equal(systeme.withUmask('fichier', '022'), '644');
  assert.equal(systeme.withUmask('répertoire', '022'), '755');
  assert.equal(systeme.withUmask('fichier', '0077'), '600');
  assert.equal(systeme.withUmask('fichier', '023'), '644');
  const file = { octal: '044', owner: 'lea', group: 'web' };
  assert.equal(systeme.can(file, { user: 'lea', groups: ['web'] }, 'r'), false);
  assert.equal(systeme.can(file, { user: 'sam', groups: ['web'] }, 'r'), true);
  assert.equal(systeme.can(file, { user: 'root', groups: [] }, 'w'), true);
});

test('liens : l\'exemple du CM03', () => {
  const before = systeme.run(['touch a', 'ln a b', 'ln -s a c']);
  assert.equal(systeme.inodes(before), 2);
  assert.equal(systeme.links(before, 'a'), 2);
  const after = systeme.run(['touch a', 'ln a b', 'ln -s a c', 'rm a']);
  assert.equal(systeme.readable(after, 'b'), true);
  assert.equal(systeme.readable(after, 'c'), false);
  assert.equal(systeme.links(systeme.run(['touch a', 'ln a b', 'mv a f']), 'b'), 2);
});

test('réseau : les valeurs du CM06', () => {
  assert.deepEqual(nuage.cidr('192.0.2.0/24'), { first: '192.0.2.0', last: '192.0.2.255', size: 256, aws: 251 });
  assert.equal(nuage.cidr('10.0.0.0/16').size, 65536);
  assert.equal(nuage.cidr('10.0.1.0/28').size, 16);
  assert.equal(nuage.cidr('203.0.113.7/32').first, '203.0.113.7');
  assert.equal(nuage.contains('172.16.0.0/12', '172.31.255.255'), true);
  assert.equal(nuage.contains('172.16.0.0/12', '172.32.0.0'), false);
});

test('IAM : un Deny l\'emporte, le silence refuse', () => {
  const all = [{ effect: 'Allow', action: 's3:*', resource: '*' }, { effect: 'Deny', action: 's3:Delete*', resource: '*' }];
  assert.equal(nuage.iam(all, 's3:DeleteObject', 'x'), 'refus explicite');
  assert.equal(nuage.iam(all, 's3:GetObject', 'x'), 'autorisé');
  assert.equal(nuage.iam(all, 'ec2:RunInstances', 'x'), 'refus implicite');
  assert.equal(nuage.iam([{ effect: 'Allow', action: 's3:GetObject', resource: 'arn:b/*' }], 's3:GetObject', 'arn:b'), 'refus implicite');
});

test('facture : le calcul de la question 5 du TP06', () => {
  const b = nuage.bill({ hours: 2160, rate: 0.0104, gib: 8, gibPrice: 0.08, running: true });
  assert.equal(b.total.toFixed(2), '24.36');
  assert.equal(nuage.bill({ hours: 730, rate: 1, gib: 8, gibPrice: 0.08, running: false }).total.toFixed(2), '0.64');
});

test('DynamoDB : unités de lecture et d\'écriture', () => {
  assert.equal(nuage.readUnits(4, true), 1);
  assert.equal(nuage.readUnits(4, false), 0.5);
  assert.equal(nuage.readUnits(4.1, true), 2);
  assert.equal(nuage.writeUnits(1.2), 2);
  assert.equal(nuage.writeUnits(1, { indexes: 2 }), 3);
  assert.equal(nuage.writeUnits(1, { transaction: true }), 2);
});

test('Oracle : le déroulé du TP08', () => {
  const base = { locked: false, expired: false, privs: [], quota: 0, used: 0 };
  assert.equal(nuage.oracle(base, 'connexion'), 'ORA-01045');
  const session = { ...base, privs: ['CREATE SESSION'] };
  assert.equal(nuage.oracle(session, 'connexion'), 'réussite');
  assert.equal(nuage.oracle(session, 'create'), 'ORA-01031');
  const table = { ...base, privs: ['CREATE SESSION', 'CREATE TABLE'] };
  assert.equal(nuage.oracle(table, 'create'), 'réussite');
  assert.equal(nuage.oracle(table, 'insert', 64), 'ORA-01950');
  assert.equal(nuage.oracle({ ...table, quota: 800, used: 760 }, 'insert', 64), 'ORA-01536');
  assert.equal(nuage.oracle({ ...table, privs: [...table.privs, 'UNLIMITED TABLESPACE'] }, 'insert', 64), 'réussite');
  assert.equal(nuage.oracle({ ...table, locked: true }, 'connexion'), 'ORA-28000');
  assert.equal(nuage.oracle({ ...table, expired: true }, 'connexion'), 'ORA-28001');
});

test('chaque générateur donne 300 exercices valides, dont la réponse est acceptée', () => {
  calculs.list.forEach((g) => {
    const answers = new Set();
    for (let seed = 1; seed <= 300; seed++) {
      const e = calculs.make(g.id, seed);
      assert.ok(e.q && e.why && !/undefined|NaN/.test(JSON.stringify(e)), g.id + ' ' + seed);
      assert.ok(calculs.check(e, e.answer), g.id + ' refuse sa réponse ' + e.answer);
      assert.equal(calculs.check(e, ''), false);
      if (e.choices) assert.ok(e.choices.includes(e.answer), g.id + ' : réponse absente des choix');
      answers.add(e.answer);
    }
    assert.ok(answers.size >= 2, g.id + ' répond toujours pareil');
  });
});

test('la saisie accepte la virgule et 1 % d\'écart, mais pas un octal approchant', () => {
  assert.ok(calculs.check({ answer: '24.36' }, '24,35 $'));
  assert.equal(calculs.check({ answer: '24.36' }, '25'), false);
  assert.equal(calculs.check({ answer: '644', exact: true }, '645'), false);
});
