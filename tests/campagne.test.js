/** campagne.test.js — Les règles du jeu, et une histoire qui tient debout du début à la fin. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./load.js');
const X = globalThis.NF19;
if (!X.partie) require(path.join(ROOT, 'js/engines/partie.js'));
const { partie: P, campagne: C } = X;

test('une question ratée revient, et on ne gagne pas sans y répondre juste', () => {
  let p = P.creer({ ids: ['a', 'b'], jauges: { v: 3 } });
  p = P.jouer(p, 'faux');
  assert.deepEqual(p.file, ['b', 'a']);
  assert.equal(p.jauges.v, 2);
  p = P.jouer(P.jouer(p, 'juste'), 'juste');
  assert.equal(p.fini, 'gagne');
  assert.equal(P.etoiles(p), 2);
});

test('la mise double le gain comme la perte, et passer ne coûte rien', () => {
  const p = P.creer({ ids: ['a', 'b', 'c'], jauges: { v: 4 }, pv: 5 });
  assert.equal(P.jouer(p, 'juste', 2).pv, 3);
  assert.equal(P.jouer(p, 'faux', 2).jauges.v, 2);
  assert.deepEqual(P.jouer(p, 'vide').jauges, { v: 4 });
  assert.equal(P.jouer(P.jouer(p, 'faux', 2), 'faux', 2).fini, 'perdu');
  assert.deepEqual(p.jauges, { v: 4 }, 'état de départ intact');
});

test('les points récompensent la prise de risque, une fois par question, et les trois étoiles un sans-faute', () => {
  const p = P.creer({ ids: ['a', 'b', 'c', 'd'], jauges: { v: 4 }, pv: 8 });
  assert.ok(P.jouer(p, 'juste', 2).xp > 2 * P.jouer(p, 'juste', 1).xp, 'miser 2 rapporte plus que deux mises de 1');
  let deux = P.creer({ ids: ['a'], jauges: { v: 4 }, pv: 2 });
  deux = P.jouer(P.jouer(deux, 'juste', 1), 'juste', 1);
  assert.equal(deux.xp, P.jouer(p, 'juste', 1).xp, 'répéter la même réponse ne rapporte rien');
  const passee = P.jouer(p, 'vide');
  assert.deepEqual(passee.vus, [], 'une question passée reste à découvrir');
  assert.equal(passee.file[3], 'a', 'elle revient à la fin');
  assert.equal(P.etoiles(passee), 2);
  assert.equal(P.etoiles(P.jouer(p, 'juste')), 3);
});

test('le grade le plus haut se mérite, mais reste à portée', () => {
  const duel = (m) => { const n = m.n || 8; let p = P.creer({ ids: Array.from({ length: n }, (_, i) => String(i)), jauges: { v: 4 }, pv: n }); while (!p.fini) p = P.jouer(p, 'juste', 1); return p.xp; };
  const max = C.missions.reduce((s, m) => s + (m.type === 'duel' ? duel(m) : m.gain || 60), 0);
  const seuil = C.grades[C.grades.length - 1][0];
  assert.ok(seuil < max, 'atteignable sans jamais miser 2 : ' + seuil + ' / ' + max);
  assert.ok(seuil > max * 0.5, 'pas donné : ' + seuil + ' / ' + max);
});

test('trois réponses justes d\'affilée réparent la jauge la plus basse', () => {
  let p = P.creer({ ids: ['a', 'b', 'c', 'd', 'e'], jauges: { x: 3, y: 3 }, pv: 9 });
  p = P.jouer(p, 'faux');
  ['juste', 'juste', 'juste'].forEach((v) => { p = P.jouer(p, v); });
  assert.deepEqual(p.jauges, { x: 3, y: 3 });
});

test('les missions s\'ouvrent une par une', () => {
  const m = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(P.etat(m, {}), ['ouverte', 'close', 'close']);
  assert.deepEqual(P.etat(m, { a: {} }), ['faite', 'ouverte', 'close']);
});

test('chaque mission a une épreuve, une scène avant et après, et des personnages connus', () => {
  const ids = C.missions.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
  C.missions.forEach((m) => {
    assert.ok(C.actes.some((a) => a.id === m.acte), m.id);
    assert.ok(m.titre && m.but && m.decor && m.intro.length && m.outro.length, m.id);
    if (m.type === 'duel') assert.ok(m.ch.length, m.id);
    else { assert.ok(m.route && m.objectif, m.id); assert.equal(typeof m.score, 'function', m.id); }
    P.repliques(m).forEach((r) => assert.ok(C.persos[r.qui] && r.texte, m.id + ' : ' + r.id));
  });
});

test('les actes se suivent, et chaque chapitre du cours a sa mission', () => {
  const ordre = C.missions.map((m) => C.actes.findIndex((a) => a.id === m.acte));
  assert.deepEqual(ordre, ordre.slice().sort((a, b) => a - b));
  const cours = (X.cours || X.data.cours).map((c) => c.id);
  const joues = C.missions.filter((m) => m.type === 'duel' && !m.chrono).flatMap((m) => m.ch);
  cours.forEach((c) => assert.ok(joues.includes(c), c));
  C.missions.filter((m) => m.ch).flatMap((m) => m.ch).forEach((c) => assert.ok(cours.includes(c), c));
});

test('le doublage correspond aux répliques, et chaque fichier audio existe', () => {
  const lignes = C.missions.flatMap(P.repliques).map((r) => r.id);
  assert.deepEqual(Object.keys(X.voix).sort(), lignes.slice().sort());
  lignes.forEach((id) => assert.ok(fs.existsSync(path.join(ROOT, 'audio', id + '.mp3')), id));
});

test('chaque décor et chaque portrait se dessine, sans valeur manquante', () => {
  require(path.join(ROOT, 'js/core/decors.js'));
  require(path.join(ROOT, 'js/core/portrait.js'));
  const dessins = [...new Set(C.missions.map((m) => m.decor))].map((d) => [d, X.decor(d)])
    .concat(Object.entries(C.persos).map(([id, p]) => [id, X.portrait(p.portrait)]));
  assert.equal(new Set(dessins.map(([, svg]) => svg)).size, dessins.length, 'un dessin par lieu et par personnage');
  dessins.forEach(([nom, svg]) => { assert.match(svg, /^<svg/, nom); assert.doesNotMatch(svg, /undefined|NaN/, nom); });
});
