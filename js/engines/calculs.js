/**
 * calculs.js — Générateurs d'exercices à énoncé aléatoire.
 *
 * Chaque générateur : { id, title, ch, lead, make(r) } où make rend
 * { q, code?, choices?, answer, why }. Sans `choices`, la réponse se tape.
 * check(exercice, saisie) accepte la virgule, les espaces et 1 % d'écart sur un nombre.
 *
 * Invariant : la réponse vient toujours d'un moteur (systeme, nuage, bareme), jamais
 * d'une valeur écrite à la main.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { int, pick, shuffle, rng } = NF.tirage;
  const S = NF.systeme;
  const N = NF.nuage;
  const fr = (x, d) => x.toLocaleString('fr-FR', { maximumFractionDigits: d === undefined ? 2 : d });
  const YESNO = ['Oui', 'Non'];

  function octal(r) {
    const mode = [pick(r, '4567'), pick(r, '04567'), pick(r, '0145')].join('');
    const sym = S.toSymbolic(mode);
    const why = 'Par groupe de trois : r = 4, w = 2, x = 1. `' + sym + '` donne ' + mode + '.';
    return r() < 0.6 ? { q: 'Quelle valeur octale donne `chmod` pour obtenir `' + sym + '` ?', answer: mode, exact: true, why }
      : { q: 'Écris les droits de `chmod ' + mode + '` sous la forme `rwxr-xr-x`.', answer: sym, exact: true, why };
  }

  function umask(r) {
    const mask = pick(r, ['022', '027', '077', '002', '026', '037', '007', '023']);
    const kind = pick(r, ['fichier', 'répertoire']);
    const mode = S.withUmask(kind, mask);
    return {
      q: 'La commande `umask` affiche `0' + mask + '`. Avec quels droits, en octal, naît un nouveau ' + kind + ' ?', answer: mode, exact: true,
      why: 'Un ' + kind + ' part de ' + (kind === 'fichier' ? '666' : '777') + ', et umask **retire** ses bits : il reste ' + mode + ' (`' + S.toSymbolic(mode) + '`).',
    };
  }

  function acces(r) {
    const owner = pick(r, ['lea', 'sam', 'root']);
    const group = pick(r, ['projet', 'web', 'users']);
    const file = { octal: pick(r, ['640', '660', '044', '460', '604', '750', '664', '070', '440', '406']), owner, group };
    const user = pick(r, ['lea', 'sam', 'noa']);
    const who = { user, groups: pick(r, [['users'], ['projet', 'users'], ['web']]) };
    const right = pick(r, ['r', 'w']);
    const verb = { r: 'lire', w: 'modifier' }[right];
    const cat = S.category(file, who);
    const ok = S.can(file, who, right);
    return {
      q: 'Le compte `' + user + '` peut-il ' + verb + ' ce fichier ?',
      code: '$ ls -l notes.txt\n-' + S.toSymbolic(file.octal) + ' 1 ' + owner + ' ' + group + ' 512 notes.txt\n$ groups ' + user + '\n' + who.groups.join(' '),
      choices: YESNO, answer: ok ? 'Oui' : 'Non',
      why: 'Une seule catégorie s\'applique, la première qui convient : ici **' + cat + '**. Ses droits sont `' + S.toSymbolic(file.octal).slice(['propriétaire', 'groupe', 'autres'].indexOf(cat) * 3).slice(0, 3) + '`, donc ' + (ok ? 'oui' : 'non') + '. Les autres catégories ne sont pas regardées.',
    };
  }

  function liens(r) {
    const cmds = ['touch a', ...shuffle(['ln a b', 'ln -s a c', 'cp a d'], r), ...(r() < 0.5 ? ['ln a e'] : []), pick(r, ['rm a', 'mv a f', 'rm c'])];
    const names = S.run(cmds);
    const code = cmds.map((c) => '$ ' + c).join('\n');
    if (r() < 0.5) {
      return { q: 'Quel est maintenant le compteur de liens de `b` (deuxième colonne de `ls -l`) ?', code, answer: String(S.links(names, 'b')), exact: true,
        why: 'Comptent les noms qui partagent l\'inode : le nom d\'origine et ses liens directs. Un lien symbolique et une copie ont leur propre inode ; `mv` renomme sans changer le compte.' };
    }
    const target = pick(r, Object.keys(names).filter((n) => ['b', 'c', 'd'].includes(n)));
    const ok = S.readable(names, target);
    return { q: 'La commande `cat ' + target + '` réussit-elle ?', code, choices: YESNO, answer: ok ? 'Oui' : 'Non',
      why: target === 'c' ? 'Un lien symbolique contient un **chemin**. Si le nom `a` n\'existe plus, le lien pend et `cat` échoue, même si les données existent encore sous un autre nom.'
        : target === 'b' ? 'Un lien direct est un second nom du même inode : les données vivent tant qu\'il reste un nom.' : '`cp` crée un nouvel inode, indépendant de l\'original.' };
  }

  function adresses(r) {
    const bits = pick(r, [20, 22, 23, 24, 25, 26, 27, 28]);
    const net = N.cidr('10.0.' + int(r, 0, 15) * 16 + '.0/' + bits);
    const aws = r() < 0.65;
    return {
      q: aws ? 'Un sous-réseau AWS a la plage `' + net.first + '/' + bits + '`. Combien d\'adresses restent pour tes machines ?' : 'Combien d\'adresses contient `' + net.first + '/' + bits + '` ?',
      answer: String(aws ? net.aws : net.size),
      why: '/' + bits + ' laisse ' + (32 - bits) + ' bits libres : 2 puissance ' + (32 - bits) + ' = ' + fr(net.size) + ' adresses.' + (aws ? ' AWS en réserve 5 par sous-réseau (réseau, routeur, DNS, une réserve, diffusion) : il en reste ' + fr(net.aws) + '.' : ''),
    };
  }

  function plage(r) {
    const bits = pick(r, [16, 20, 24, 28]);
    const text = N.cidr('10.' + int(r, 0, 9) + '.' + int(r, 0, 14) * 16 + '.0/' + bits);
    const range = text.first + '/' + bits;
    const base = text.first.split('.').map(Number);
    const near = [[base[0], base[1], base[2], int(r, 1, 14)], [base[0], base[1], base[2] + 1, 200], [base[0], base[1], base[2] + 17, 5], [base[0], base[1] + 1, base[2], 7]].map((x) => x.join('.'));
    const target = pick(r, near);
    const ok = N.contains(range, target);
    return { q: 'L\'adresse `' + target + '` est-elle dans la plage `' + range + '` ?', choices: YESNO, answer: ok ? 'Oui' : 'Non',
      why: 'La plage va de ' + text.first + ' à ' + text.last + '.' };
  }

  function facture(r) {
    const t = pick(r, [['t3.micro', 0.0104], ['t3.small', 0.0208], ['t3.medium', 0.0416], ['t3.large', 0.0832], ['m5.large', 0.096]]);
    const days = pick(r, [7, 15, 30, 60, 90]);
    const gib = pick(r, [8, 20, 30, 100]);
    const running = r() < 0.7;
    const b = N.bill({ hours: days * 24, rate: t[1], gib, gibPrice: 0.08, running });
    return {
      q: 'Une instance ' + t[0] + ' (' + String(t[1]).replace('.', ',') + ' $/h) avec un volume gp3 de ' + gib + ' Gio (0,08 $ par Gio et par mois) reste ' + (running ? 'allumée' : '**arrêtée**') + ' ' + days + ' jours. Combien coûte-t-elle, en dollars ? Un mois compte 730 h ; on ignore l\'adresse IPv4.',
      answer: String(Math.round(b.total * 100) / 100),
      why: (running ? 'Calcul : ' + days * 24 + ' h × ' + String(t[1]).replace('.', ',') + ' = ' + fr(b.compute) + ' $. ' : 'Arrêtée, le calcul n\'est plus facturé. ') + 'Disque, allumée ou non : ' + gib + ' × 0,08 × ' + days * 24 + ' / 730 = ' + fr(b.disk) + ' $. Total : ' + fr(b.total) + ' $.',
    };
  }

  function lecture(r) {
    const n = pick(r, [10, 20, 50, 100]);
    const ko = pick(r, [0.5, 1, 2, 4]);
    const strong = r() < 0.5;
    const kept = pick(r, [1, 3, 5]);
    const units = N.readUnits(n * ko, strong);
    return {
      q: 'Une Query lit ' + n + ' éléments de ' + fr(ko) + ' Ko dans une partition, puis un filtre n\'en garde que ' + kept + '. Combien d\'unités de lecture sont facturées, en lecture **' + (strong ? 'forte' : 'à terme') + '** ?', answer: String(units),
      why: 'On paie ce qui est **lu**, pas ce qui est renvoyé : ' + n + ' × ' + fr(ko) + ' = ' + fr(n * ko) + ' Ko, soit ' + Math.ceil(n * ko / 4) + ' tranche(s) de 4 Ko. ' + (strong ? 'Une unité par tranche en lecture forte' : 'Une demi-unité par tranche à terme') + ' : ' + fr(units) + '.',
    };
  }

  function ecriture(r) {
    const ko = pick(r, [0.3, 0.8, 1, 1.5, 2.4, 3]);
    const indexes = pick(r, [0, 0, 1, 2]);
    const transaction = r() < 0.35 && !indexes;
    const units = N.writeUnits(ko, { indexes, transaction });
    return {
      q: 'Un élément de ' + fr(ko) + ' Ko est écrit ' + (transaction ? 'dans une **transaction**' : 'par un simple PutItem') + (indexes ? ', dans une table qui a ' + indexes + ' index global' + (indexes > 1 ? 's projetant' : ' projetant') + ' tous les attributs' : '') + '. Combien d\'unités d\'écriture ?', answer: String(units),
      why: 'Une unité par Ko entamé : ' + Math.ceil(ko) + '.' + (indexes ? ' Chaque index global est une copie à mettre à jour, donc × ' + (1 + indexes) + '.' : '') + (transaction ? ' Une transaction double le prix.' : '') + ' Total : ' + units + '.',
    };
  }

  function politique(r) {
    const bucket = 'arn:aws:s3:::photos-nf19';
    const pool = [
      { effect: 'Allow', action: 's3:GetObject', resource: bucket + '/*' }, { effect: 'Allow', action: 's3:ListBucket', resource: bucket },
      { effect: 'Allow', action: 's3:*', resource: '*' }, { effect: 'Deny', action: 's3:DeleteObject', resource: bucket + '/*' }, { effect: 'Deny', action: 's3:*', resource: 'arn:aws:s3:::paie/*' },
    ];
    const statements = shuffle(pool, r).slice(0, 2);
    const [action, resource] = pick(r, [['s3:GetObject', bucket + '/chat.jpg'], ['s3:DeleteObject', bucket + '/chat.jpg'], ['s3:ListBucket', bucket], ['s3:PutObject', bucket + '/chat.jpg'], ['s3:GetObject', 'arn:aws:s3:::paie/mai.pdf']]);
    const answer = N.iam(statements, action, resource);
    const why = { 'refus explicite': 'Un Deny s\'applique : il l\'emporte toujours, quel que soit l\'ordre.', 'autorisé': 'Un Allow couvre l\'action et la ressource, et aucun Deny ne s\'applique.', 'refus implicite': 'Aucune instruction ne couvre à la fois cette action et cette ressource : tout est refusé par défaut. Le compartiment et ses objets (`/*`) sont deux ressources différentes.' };
    return { q: 'Que décide IAM pour `' + action + '` sur `' + resource + '` ?', code: statements.map((s) => s.effect.padEnd(6) + ' ' + s.action.padEnd(16) + ' ' + s.resource).join('\n'), choices: ['autorisé', 'refus explicite', 'refus implicite'], answer, why: why[answer] };
  }

  const ORA = {
    'ORA-28000': 'compte verrouillé', 'ORA-28001': 'mot de passe expiré', 'ORA-01045': 'il manque CREATE SESSION', 'ORA-01031': 'privilège insuffisant',
    'ORA-01950': 'aucun quota sur le tablespace', 'ORA-01536': 'quota dépassé', 'réussite': 'tout est en place',
  };
  function oracle(r) {
    const account = {
      locked: r() < 0.12, expired: r() < 0.12, quota: pick(r, [0, 800, 800]), used: pick(r, [0, 760]),
      privs: ['CREATE SESSION', 'CREATE TABLE'].filter(() => r() < 0.82),
    };
    const step = pick(r, ['connexion', 'create', 'insert', 'insert']);
    const answer = N.oracle(account, step, 64);
    const facts = ['État du compte : ' + (account.locked ? 'LOCKED' : account.expired ? 'EXPIRED' : 'OPEN'), 'Privilèges système : ' + (account.privs.join(', ') || 'aucun'), 'Quota sur USERS : ' + (account.quota ? account.quota + ' Ko, dont ' + account.used + ' déjà occupés' : 'aucun')];
    const does = { connexion: 'ouvre une session', create: 'ouvre une session, puis crée une table vide', insert: 'ouvre une session, crée une table, puis insère une première ligne (64 Ko alloués)' }[step];
    return { q: 'Ce compte ' + does + '. Sur quoi bute-t-il en premier ?', code: facts.join('\n'), choices: Object.keys(ORA).map((k) => k + ' : ' + ORA[k]), answer: answer + ' : ' + ORA[answer],
      why: 'Ordre des contrôles : état du compte, CREATE SESSION, CREATE TABLE, puis le quota au premier INSERT seulement (une table vide n\'occupe rien).' };
  }

  function note(r) {
    const penalty = pick(r, [0.25, 0.5, 1]);
    const right = int(r, 20, 32);
    const wrong = pick(r, [2, 4, 6, 8]);
    const t = NF.bareme.total([...Array(right).fill('juste'), ...Array(wrong).fill('faux'), ...Array(40 - right - wrong).fill('vide')], penalty);
    return { q: 'QCM de 40 questions, une erreur retire ' + fr(penalty) + ' point. Avec ' + right + ' justes, ' + wrong + ' fausses et ' + (40 - right - wrong) + ' vides, quelle est la note sur 20 ?', answer: String(t.note),
      why: right + ' − ' + wrong + ' × ' + fr(penalty) + ' = ' + fr(t.raw) + ' points sur 40, soit ' + fr(t.note) + ' sur 20. À ce barème, répondre rapporte dès que tu as plus de ' + Math.round(NF.bareme.threshold(penalty) * 100) + ' % de chances d\'avoir juste.' };
  }

  const list = [
    { id: 'octal', ch: 'fichiers', title: 'Droits en octal', lead: 'De `rwx` au chiffre, et retour.', make: octal },
    { id: 'umask', ch: 'fichiers', title: 'umask', lead: 'Les droits d\'un fichier à sa naissance.', make: umask },
    { id: 'acces', ch: 'fichiers', title: 'Qui peut lire ce fichier ?', lead: 'Une seule catégorie s\'applique.', make: acces },
    { id: 'liens', ch: 'fichiers', title: 'Liens et inodes', lead: 'Compter les noms, trouver le lien qui pend.', make: liens },
    { id: 'adresses', ch: 'reseau', title: 'Taille d\'un réseau', lead: 'CIDR, avec les cinq adresses d\'AWS.', make: adresses },
    { id: 'plage', ch: 'reseau', title: 'Dans la plage ou non ?', lead: 'Lire une notation CIDR.', make: plage },
    { id: 'politique', ch: 'iam', title: 'Que décide IAM ?', lead: 'Allow, Deny, et le refus par défaut.', make: politique },
    { id: 'facture', ch: 'aws', title: 'Facture EC2', lead: 'Calcul et disque, allumée ou arrêtée.', make: facture },
    { id: 'oracle', ch: 'privileges', title: 'Quelle erreur ORA ?', lead: 'Trouver le premier contrôle qui bloque.', make: oracle },
    { id: 'lecture', ch: 'dynamodb', title: 'Unités de lecture', lead: 'Payer ce que l\'on lit.', make: lecture },
    { id: 'ecriture', ch: 'dynamodb', title: 'Unités d\'écriture', lead: 'Index globaux et transactions.', make: ecriture },
    { id: 'note', ch: null, title: 'Points négatifs', lead: 'Calculer sa note et son seuil.', make: note },
  ];

  const clean = (s) => String(s).toLowerCase().replace(/[\s\u202f\u00a0$]/g, '').replace(',', '.');
  function check(exo, input) {
    if (exo.choices || exo.exact) return clean(input) === clean(exo.answer);
    const value = Number(clean(input));
    const want = Number(exo.answer);
    return clean(input) !== '' && Number.isFinite(value) && Math.abs(value - want) <= Math.max(Math.abs(want) * 0.01, 1e-9);
  }

  NF.calculs = { list, check, make: (id, seed) => list.find((g) => g.id === id).make(rng(seed)) };
})(typeof window !== 'undefined' ? window : globalThis);
