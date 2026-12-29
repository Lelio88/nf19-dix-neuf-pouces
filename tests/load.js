/** load.js — Charge les moteurs et les données du site dans Node (globalThis.NF19). */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
['bareme', 'tirage', 'systeme', 'nuage', 'calculs'].forEach((f) => require(path.join(ROOT, 'js/engines', f + '.js')));
const dir = path.join(ROOT, 'js/data');
fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().forEach((f) => require(path.join(dir, f)));
module.exports = { NF: globalThis.NF19, ROOT };
