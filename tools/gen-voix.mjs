/**
 * gen-voix.mjs — Double les répliques de js/data/campagne.js.
 *
 * Pour chaque réplique : synthèse neuronale (edge-tts, service vocal en ligne de Microsoft ; seul
 * le texte de la réplique est envoyé), puis effet propre au personnage avec ffmpeg. Les voix sont
 * décrites dans tools/voix.json. Sorties : audio/<id>.mp3 et js/data/voix.js (durée par id).
 *
 * Cache : tools/voix-cache.json garde l'empreinte texte + voix ; seules les répliques modifiées
 * sont refaites, et l'audio d'une réplique supprimée est retiré.
 * Lexique : `_lexique` dans voix.json, { mot: graphie } envoyée à la synthèse à la place d'un mot
 * qu'elle prononce mal ; le texte affiché ne change pas.
 * Prérequis : `pip install edge-tts`, ffmpeg dans le PATH.
 * Usage : node tools/gen-voix.mjs        (ajouter --force pour tout refaire)
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PARALLELE = 4;
const ESSAIS = 8;
const run = promisify(execFile);
const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');
const lire = (f, defaut) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : defaut);

const require = createRequire(import.meta.url);
['js/engines/partie.js', 'js/data/campagne.js', 'js/data/voix.js'].forEach((f) => { if (existsSync(join(racine, f))) require(join(racine, f)); });
const X = globalThis.NF19;
const VOIX = lire(join(racine, 'tools/voix.json'), {});
const LEXIQUE = Object.entries(VOIX._lexique || {}).map(([mot, dit]) => [new RegExp('\\b' + mot + '\\b', 'g'), dit]);
const aDire = (texte) => LEXIQUE.reduce((t, [re, dit]) => t.replace(re, dit), texte);
const cheminCache = join(racine, 'tools/voix-cache.json');
const cache = lire(cheminCache, {});
const repliques = X.campagne.missions.flatMap(X.partie.repliques);
mkdirSync(join(racine, 'audio'), { recursive: true });

async function duree(fichier) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fichier]);
  return Math.round(Number(stdout) * 100) / 100;
}

async function synthetiser(r, v, fichier) {
  const brut = join(racine, 'audio', '.' + r.id + '.tmp.mp3');
  try {
    await run('python', ['-m', 'edge_tts', '--voice', v.voix, '--rate=' + v.debit, '--pitch=' + v.hauteur, '--text=' + aDire(r.texte), '--write-media', brut]);
    await run('ffmpeg', ['-v', 'error', '-y', '-i', brut, '-af', v.effet + ',loudnorm=I=-17:TP=-1.5,apad=pad_dur=0.15,afade=t=in:d=0.03', '-ac', '1', '-ar', '24000', '-b:a', '40k', fichier]);
  } finally { rmSync(brut, { force: true }); }
}

async function doubler(r) {
  const v = VOIX[r.qui];
  if (!v) throw new Error('Voix inconnue : ' + r.qui);
  const cle = createHash('sha1').update(JSON.stringify([v, aDire(r.texte)])).digest('hex');
  const fichier = join(racine, 'audio', r.id + '.mp3');
  const ancienne = (X.voix || {})[r.id];
  if (!force && cache[r.id] === cle && existsSync(fichier) && ancienne) return [r.id, ancienne, cle, false];
  for (let essai = 1; ; essai++) {
    try { await synthetiser(r, v, fichier); break; } catch (e) { if (essai === ESSAIS) throw new Error(r.id + ' : ' + e.message); await new Promise((ok) => setTimeout(ok, essai * 700)); /* le service refuse par rafales */ }
  }
  return [r.id, await duree(fichier), cle, true];
}

const attente = repliques.slice();
const faits = [];
const echecs = [];
await Promise.all(Array.from({ length: PARALLELE }, async () => {
  while (attente.length) { const r = attente.shift(); try { faits.push(await doubler(r)); } catch (e) { echecs.push(e.message); } }
}));

const ordre = repliques.map((r) => faits.find(([id]) => id === r.id)).filter(Boolean);
writeFileSync(cheminCache, JSON.stringify(Object.fromEntries(ordre.map(([id, , cle]) => [id, cle])), null, 1) + '\n');
writeFileSync(join(racine, 'js/data/voix.js'), '/** voix.js — FICHIER GÉNÉRÉ par tools/gen-voix.mjs : durée en secondes de chaque audio/<id>.mp3. */\n'
  + "(typeof window !== 'undefined' ? window : globalThis).NF19.voix = " + JSON.stringify(Object.fromEntries(ordre.map(([id, d]) => [id, d])), null, 1) + ';\n');
const connus = new Set(repliques.map((r) => r.id + '.mp3'));
readdirSync(join(racine, 'audio')).filter((f) => f.endsWith('.mp3') && !connus.has(f)).forEach((f) => rmSync(join(racine, 'audio', f)));
console.log(ordre.filter((f) => f[3]).length + ' réplique(s) générée(s), ' + ordre.length + ' sur ' + repliques.length + '.');
if (echecs.length) { console.error(echecs.join('\n')); process.exit(1); }
