/** data.test.js — Le contenu tient ses promesses : forme, liens, absence d'indices et de secrets. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { NF, ROOT } = require('./load.js');
const all = NF.cours.flatMap((c) => c.qcm.map((q, i) => ({ ...q, id: c.id + '-' + i })));

test('chaque chapitre est complet et son identifiant unique', () => {
  assert.equal(new Set(NF.cours.map((c) => c.id)).size, NF.cours.length);
  NF.cours.forEach((c) => {
    assert.ok(['systeme', 'virtuel', 'cloud', 'donnees'].includes(c.fam), c.id);
    ['title', 'src', 'lead'].forEach((k) => assert.ok(c[k], c.id + ' ' + k));
    assert.ok(c.blocks.length >= 5 && c.qcm.length >= 9, c.id);
  });
});

test('chaque question a des propositions distinctes, une faute possible et une explication', () => {
  assert.ok(all.length >= 250, all.length + ' questions');
  all.forEach((q) => {
    assert.ok(q.c.length >= 3, q.id);
    assert.equal(new Set(q.c).size, q.c.length, q.id + ' : doublon');
    assert.ok((q.ok || 1) < q.c.length, q.id);
    assert.ok(q.why && q.why.length > 5, q.id);
  });
  assert.equal(new Set(all.map((q) => q.q + (q.code || ''))).size, all.length, 'énoncé en double');
});

test('la bonne réponse ne se devine pas à sa longueur', () => {
  const single = all.filter((q) => !q.ok);
  const longest = single.filter((q) => q.c.slice(1).every((x) => x.length < q.c[0].length));
  assert.ok(longest.length / single.length < 0.42, 'la bonne est la plus longue dans ' + Math.round((longest.length / single.length) * 100) + ' % des cas');
});

test('les blocs de cours ont une forme connue et des tableaux réguliers', () => {
  NF.cours.forEach((c) => c.blocks.forEach((b) => {
    assert.ok(['p', 'h', 'list', 'code', 'table', 'trap', 'link'].includes(b.t), c.id + ' ' + b.t);
    if (b.t === 'table') b.rows.forEach((r) => assert.equal(r.length, b.head.length, c.id + ' : ' + r[0]));
  }));
});

test('les liens internes mènent à un exercice ou à un chapitre', () => {
  NF.cours.flatMap((c) => c.blocks).filter((b) => b.t === 'link').forEach((b) => {
    const [mode, id] = b.href.slice(1).split('--');
    const ids = mode === 'calculs' ? NF.calculs.list.map((g) => g.id) : NF.cours.map((c) => c.id);
    assert.ok(ids.includes(id), b.href);
  });
  NF.calculs.list.filter((g) => g.ch).forEach((g) => assert.ok(NF.cours.some((c) => c.id === g.ch), g.id));
});

test('index.html charge chaque script du site, une seule fois', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const loaded = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).sort();
  const files = ['engines', 'data', 'core', 'modes'].flatMap((d) => fs.readdirSync(path.join(ROOT, 'js', d)).map((f) => 'js/' + d + '/' + f)).sort();
  assert.deepEqual(loaded, files);
});

/* Règles de forme seulement : ne jamais écrire ici une vraie valeur à interdire, ce fichier est public. */
const FORBIDDEN = [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/, /\bgh[pousr]_\w{20,}/, /-----BEGIN [A-Z ]*PRIVATE/];
const IPV4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
/** Admises : plages de documentation (RFC 5737), adresses de réseau ou de diffusion, exemples de bornes du cours. */
const isExampleIp = (ip) => /^(192\.0\.2|203\.0\.113)\./.test(ip) || /\.(0|255)$/.test(ip) || ['172.31.0.1', '172.32.0.1'].includes(ip);

test('aucune adresse mail, clé ni adresse de machine réelle, tests compris', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === '.git' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  walk(ROOT).filter((f) => !/\.(pdf|mp3)$/.test(f)).forEach((f) => {
    const s = fs.readFileSync(f, 'utf8');
    FORBIDDEN.forEach((re) => assert.doesNotMatch(s, re, f));
    assert.deepEqual((s.match(IPV4) || []).filter((ip) => !isExampleIp(ip)), [], f);
  });
});

test('la feuille A4 : sections uniques, tableaux réguliers, index valide et trié', () => {
  const ids = NF.feuille.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  NF.feuille.flatMap((s) => s.lines).filter((l) => typeof l !== 'string').forEach((t) => t.rows.forEach((r) => assert.equal(r.length, t.head.length, r[0])));
  NF.index.forEach(([word, id]) => assert.ok(ids.includes(id), word));
  const words = NF.index.map(([w]) => w);
  assert.deepEqual(words, words.slice().sort((a, b) => a.localeCompare(b, 'fr')));
});
