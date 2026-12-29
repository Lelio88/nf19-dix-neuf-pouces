/**
 * systeme.js — Petits modèles de Linux : permissions, umask, liens et inodes.
 *
 * Invariants repris du cours : une seule catégorie s'applique (propriétaire, sinon
 * groupe, sinon autres) ; umask retire des droits à 666 (fichier) ou 777 (répertoire) ;
 * un lien direct partage l'inode, un lien symbolique ne contient qu'un chemin.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});

  const toSymbolic = (octal) => [...octal].map((d) => (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-')).join('');
  const toOctal = (sym) => sym.match(/.{3}/g).map((t) => (t[0] === 'r' ? 4 : 0) + (t[1] === 'w' ? 2 : 0) + (t[2] === 'x' ? 1 : 0)).join('');
  const withUmask = (kind, umask) => {
    const start = kind === 'répertoire' ? '777' : '666';
    return [...start].map((d, i) => d & ~umask[umask.length - 3 + i]).join('');
  };

  /** file : { octal, owner, group } ; who : { user, groups }. Rend 'propriétaire', 'groupe' ou 'autres'. */
  function category(file, who) {
    if (who.user === file.owner) return 'propriétaire';
    return who.groups.includes(file.group) ? 'groupe' : 'autres';
  }
  function can(file, who, right) {
    const digit = Number(file.octal[['propriétaire', 'groupe', 'autres'].indexOf(category(file, who))]);
    return who.user === 'root' && right !== 'x' ? true : (digit & { r: 4, w: 2, x: 1 }[right]) !== 0;
  }

  /** Rejoue touch, ln, ln -s, cp, mv et rm dans un seul répertoire vide. */
  function run(commands) {
    let next = 1;
    return commands.reduce((names, line) => {
      const [cmd, ...rest] = line.split(' ');
      const [a, b] = rest.filter((w) => w !== '-s');
      const out = { ...names };
      if (cmd === 'touch') out[a] = { inode: next++ };
      else if (cmd === 'ln' && rest[0] === '-s') out[b] = { inode: next++, to: a };
      else if (cmd === 'ln') out[b] = names[a];
      else if (cmd === 'cp') out[b] = { inode: next++ };
      else if (cmd === 'mv') { out[b] = names[a]; delete out[a]; }
      else if (cmd === 'rm') delete out[a];
      return out;
    }, {});
  }
  const links = (names, name) => Object.values(names).filter((e) => e.inode === names[name].inode).length;
  const readable = (names, name) => {
    const e = names[name];
    return !!e && (e.to === undefined || readable(names, e.to));
  };
  const inodes = (names) => new Set(Object.values(names).map((e) => e.inode)).size;

  NF.systeme = { toSymbolic, toOctal, withUmask, category, can, run, links, readable, inodes };
})(typeof window !== 'undefined' ? window : globalThis);
