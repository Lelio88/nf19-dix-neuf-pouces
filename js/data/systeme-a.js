/**
 * systeme-a.js — Chapitres CM01 et CM02 : infrastructure, Linux, shell.
 *
 * Forme d'un chapitre : { id, fam, title, src, lead, blocks, qcm }.
 * Forme d'une question : { q, c, why, ok?, code?, moodle? }. Les `ok` premières
 * propositions de `c` sont les bonnes (une seule par défaut) ; l'affichage les mélange.
 * Invariant : l'identifiant d'une question est son rang dans le chapitre, et la
 * progression enregistrée s'y réfère. Ajouter les nouvelles questions à la fin.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const add = (...chapters) => { NF.cours = (NF.cours || []).concat(chapters); };

  add({
    id: 'infra', fam: 'systeme', title: "Infrastructure et histoire", src: 'CM01',
    lead: "Ce qui fait tourner les applications, et comment on est passé du mainframe au cloud.",
    blocks: [
      { t: 'p', s: "L'**infrastructure** réunit les moyens matériels, logiciels, réseau **et humains** qui permettent aux applications de fonctionner. Elle est invisible tant qu'elle fonctionne : on la remarque à la panne." },
      { t: 'p', s: "Elle se lit en couches, du bas vers le haut : installations (bâtiment, énergie), matériel, virtualisation, système d'exploitation, données, middleware, applications. Et des personnes à tous les étages." },
      { t: 'h', s: "Trois pannes à connaître" },
      { t: 'table', head: ['Date', 'Où', 'Cause'], rows: [
        ['Mars 2021', 'OVH, Strasbourg (SBG2)', "Incendie du bâtiment"],
        ['19 juillet 2024', 'CrowdStrike', "Mise à jour défectueuse, 8,5 millions de machines Windows"],
        ['20 octobre 2025', 'AWS, us-east-1', "Enregistrement DNS de DynamoDB vidé par une automatisation"]] },
      { t: 'h', s: "La frise" },
      { t: 'table', head: ['Date', 'Étape'], rows: [
        ['1964', "IBM System/360 : le **mainframe**, avec des terminaux passifs (ni processeur ni mémoire)"],
        ['1969', "UNIX aux Bell Labs ; ARPANET relie UCLA et SRI"],
        ['1970', "Codd publie le modèle **relationnel**"],
        ['Années 1980', "**Client-serveur** : deux rôles logiciels, pas deux machines"],
        ['1er janvier 1983', "ARPANET adopte **TCP/IP** (spécifié en 1974)"],
        ['1989-1991', "Le **Web**, par Tim Berners-Lee au CERN : un service au-dessus d'Internet"],
        ['2006', "AWS lance S3 puis EC2 : l'IaaS"],
        ['2013, 2014', "Docker, puis Kubernetes et AWS Lambda"]] },
      { t: 'p', s: "Le mouvement d'ensemble : **centralisation** (mainframe), **distribution** (client-serveur), **mutualisation** (cloud)." },
      { t: 'h', s: "Les bases, génération par génération" },
      { t: 'list', items: [
        "**Hiérarchique** : IBM IMS (1966-1968, programme Apollo). Un arbre et des pointeurs ; supprimer un parent supprime ses enfants.",
        "**Relationnel** : tables, clés, SQL, ACID.",
        "**Objet**, puis objet-relationnel (PostgreSQL).",
        "**NoSQL** : BigTable (2006), Dynamo (2007).",
        "**NewSQL** (Spanner, CockroachDB), base comme service (RDS 2009, DynamoDB 2012, Aurora 2014), bases vectorielles."] },
      { t: 'h', s: "D'où vient le cloud" },
      { t: 'p', s: "De quatre courants : technologies d'Internet (services web), calcul distribué (grilles), virtualisation matérielle, et gestion autonome des systèmes (*autonomic computing*, IBM 2001)." },
      { t: 'h', s: "La définition du NIST (SP 800-145, 2011) : 5, 3, 4" },
      { t: 'list', items: [
        "**Cinq caractéristiques** : libre-service à la demande, accès réseau large, mutualisation des ressources, élasticité rapide, service mesuré.",
        "**Trois modèles de service** : IaaS, PaaS, SaaS. Le FaaS (Lambda) est venu après.",
        "**Quatre modèles de déploiement** : privé, public, hybride, communautaire. Le multi-cloud n'en fait pas partie."] },
      { t: 'table', head: ['', 'IaaS', 'PaaS', 'SaaS'], rows: [
        ['Le client gère', "OS, middleware, application, données", "Application et données", "Ses données et ses accès"],
        ['Exemple', 'EC2', 'Elastic Beanstalk, RDS', 'Messagerie en ligne']] },
      { t: 'trap', s: "Les données et les accès restent **toujours** à la charge du client, même en SaaS." },
      { t: 'p', s: "Vocabulaire associé : **CapEx vers OpEx** (de l'investissement à la dépense de fonctionnement), **PUE** (énergie totale du centre divisée par celle des serveurs, idéal 1), **Cloud Act** (loi américaine) face au **RGPD**, **SecNumCloud** (qualification de l'ANSSI)." },
    ],
    qcm: [
      { q: "Que comprend une infrastructure informatique, au sens du cours ?", c: ["Des moyens matériels, logiciels, réseau et humains", "Les serveurs et les réseaux, sans les logiciels", "Les bâtiments, l'énergie, le refroidissement et le câblage", "Les applications utilisées par les métiers"], why: "Les personnes en font partie : c'est le point que la définition ajoute." },
      { q: "Quelles sont les cinq caractéristiques du cloud selon le NIST ? Coche celles qui en font partie.", c: ["Libre-service à la demande", "Élasticité rapide", "Service mesuré", "Chiffrement par défaut", "Haute disponibilité garantie"], ok: 3, why: "S'y ajoutent l'accès réseau large et la mutualisation. Ni le chiffrement ni la disponibilité ne sont dans la définition." },
      { q: "Lequel n'est pas un modèle de déploiement du NIST ?", c: ["Multi-cloud", "Communautaire", "Hybride", "Privé"], why: "Les quatre sont : privé, public, hybride, communautaire. Le multi-cloud est une pratique d'entreprise." },
      { q: "En PaaS, que gère encore le client ?", c: ["Son application et ses données", "Le système et ses correctifs", "L'hyperviseur et les serveurs physiques", "Rien, tout est au fournisseur"], why: "Le fournisseur prend le système et le middleware. L'application et les données restent au client." },
      { q: "Quel jour ARPANET a-t-il basculé sur TCP/IP ?", c: ["1er janvier 1983", "29 octobre 1969", "12 mars 1989", "14 mars 2006"], why: "Spécifié en 1974, adopté le 1er janvier 1983. 1969 est la première liaison UCLA-SRI." },
      { q: "Quelle affirmation sur le Web est juste ?", c: ["C'est un service qui fonctionne sur Internet", "C'est un autre nom du réseau Internet", "C'est le réseau militaire né en 1969", "C'est le protocole qui route les paquets entre réseaux"], why: "Internet est le réseau (TCP/IP) ; le Web est un service, né au CERN en 1989-1991." },
      { q: "Dans une base hiérarchique comme IMS, que se passe-t-il quand on supprime un parent ?", c: ["Ses enfants sont supprimés aussi", "Ses enfants deviennent des racines", "La suppression est refusée", "Ses enfants passent au parent voisin"], why: "La structure est un arbre : un enfant n'existe que rattaché à son parent." },
      { q: "Quelle est la cause première de la panne d'AWS du 20 octobre 2025 ?", c: ["Un défaut d'automatisation du DNS de DynamoDB", "Un incendie dans un centre de données de Virginie", "Une mise à jour défectueuse de Windows", "Une attaque par déni de service"], why: "Une condition de course entre deux automates a vidé l'enregistrement DNS de DynamoDB en us-east-1." },
      { q: "Qu'est-ce qu'un terminal passif de l'époque du mainframe ?", c: ["Un écran et un clavier, sans calcul propre", "Un ordinateur en veille prolongée", "Un poste qui n'exécute que son navigateur web", "Un serveur de secours éteint"], why: "Tout le calcul est au centre : le terminal n'a ni processeur ni mémoire." },
      { q: "Client et serveur désignent d'abord :", c: ["deux rôles logiciels, parfois sur la même machine", "deux machines physiques toujours distinctes", "deux systèmes d'exploitation différents, reliés par un réseau", "deux couches du modèle OSI"], why: "Un même ordinateur peut héberger les deux : au TP, le client MariaDB et son serveur tournent sur la même instance." },
      { q: "Que signifie passer du CapEx à l'OpEx ?", c: ["Remplacer l'investissement par une dépense d'usage", "Acheter ses serveurs au lieu de les louer", "Transférer ses données et ses serveurs dans un autre pays", "Réduire l'énergie consommée par le centre"], why: "On n'achète plus un serveur, on paie son usage. La facture varie, à la hausse aussi." },
      { q: "Un centre de données a un PUE de 1,5. Cela veut dire que :", c: ["pour 1 kWh aux serveurs, il en consomme 1,5 au total", "ses serveurs tournent à 150 % de leur capacité", "la moitié de son énergie est renouvelable", "il consomme 1,5 fois moins qu'un centre de taille comparable"], why: "PUE = énergie totale / énergie des équipements informatiques. L'idéal est 1." },
      { q: "Que permet le Cloud Act américain ?", c: ["Exiger d'un fournisseur américain des données stockées ailleurs", "Interdire à toute entreprise d'héberger ses données hors des États-Unis", "Garantir aux Européens la portabilité de leurs données", "Obliger AWS à ouvrir une région par pays"], why: "Le lieu de stockage ne suffit pas : la nationalité de l'exploitant compte. D'où SecNumCloud." },
      { q: "Quelle suite résume l'évolution présentée au CM01 ?", c: ["Centralisation, distribution, mutualisation", "Distribution, centralisation, isolation", "Mutualisation, distribution, centralisation", "Virtualisation, centralisation, distribution"], why: "Mainframe, client-serveur, cloud." },
    ],
  });

  add({
    id: 'linux', fam: 'systeme', title: "Système d'exploitation et Linux", src: 'CM02',
    lead: "Le noyau, les appels système, et l'histoire que le quiz aime demander.",
    blocks: [
      { t: 'p', s: "Un système d'exploitation regarde vers le bas (il **gère les ressources** : processeur, mémoire, périphériques) et vers le haut (il offre aux programmes une **machine abstraite**, plus simple que la vraie)." },
      { t: 'p', s: "Au sens strict, le système d'exploitation est le **noyau**. Le shell n'en fait pas partie : c'est un programme comme un autre." },
      { t: 'h', s: "Deux modes, une frontière" },
      { t: 'table', head: ['', 'Mode utilisateur (anneau 3)', 'Mode noyau (anneau 0)'], rows: [
        ['Qui', "Programmes, shell, bibliothèque C (glibc)", "Noyau et pilotes"],
        ['Peut', "Calculer dans sa mémoire", "Tout, y compris parler au matériel"]] },
      { t: 'p', s: "On passe de l'un à l'autre par un **appel système** : `open`, `read`, `write`, `fork`, `execve`, `mmap`, `socket`, `kill`. La commande `strace` les montre." },
      { t: 'p', s: "Six sous-systèmes du noyau : processus (PM), mémoire (MM), système de fichiers virtuel (VFS), communication entre processus (IPC), pilotes (DD), réseau (NET)." },
      { t: 'code', s: "$ cp a b\n# terminal → bash (fork, puis execve de cp) → cp (open, read, write) → noyau → disque" },
      { t: 'h', s: "Types de systèmes" },
      { t: 'list', items: ["**Mono ou multitâche**, **mono ou multi-utilisateur**.", "**Centralisé** (une machine) ou **réparti** (plusieurs machines vues comme une).", "**Ouvert** ou **propriétaire**."] },
      { t: 'h', s: "D'UNIX à Linux" },
      { t: 'table', head: ['Date', 'Étape'], rows: [
        ['Années 1960', "Projet **MAC** au MIT : le temps partagé ; **Multics** tourne sur la **GE 645**"],
        ['1969', "**Unix**, par Ken Thompson et Dennis Ritchie, en réaction à la complexité de Multics"],
        ['1973', "Unix réécrit en **C**"],
        ['1983', "Projet **GNU** de Richard Stallman : tout, sauf un noyau"],
        ['1991', "Noyau **Linux**, par Linus Torvalds ; licence GPL en 1992"],
        ['1993', "**Debian**, Slackware"],
        ['2004', "**Ubuntu**, portée par Canonical"],
        ['2005', "Le noyau quitte **BitKeeper** : Torvalds écrit **git**"]] },
      { t: 'h', s: "Logiciel libre" },
      { t: 'p', s: "Quatre libertés : **exécuter** (0), **étudier** (1), **redistribuer** (2), **améliorer** (3). La GPL y ajoute le *copyleft* : une version modifiée et diffusée reste sous GPL." },
      { t: 'p', s: "Une **distribution** = noyau + programmes + installateur + gestionnaire de paquets : `apt` (Debian, Ubuntu), `dnf` (Fedora, Amazon Linux), `pacman` (Arch), `apk` (Alpine)." },
      { t: 'trap', s: "Libre ne veut pas dire gratuit. L'opposé de libre est **propriétaire**." },
    ],
    qcm: [
      { q: "Au sens strict, le système d'exploitation est :", c: ["le noyau", "le noyau et le shell", "l'interface graphique", "la distribution complète"], why: "Le shell et le bureau sont des programmes en mode utilisateur." },
      { q: "Comment un programme demande-t-il un service au noyau ?", c: ["Par un appel système", "Par un signal", "En passant root", "En écrivant dans /proc"], why: "`open`, `read`, `fork`… La frontière entre mode utilisateur et mode noyau n'a que cette porte." },
      { q: "Quels éléments s'exécutent en mode utilisateur ?", c: ["bash", "la bibliothèque glibc", "le pilote du disque", "l'ordonnanceur de processus"], ok: 2, why: "Pilotes et ordonnanceur sont dans le noyau, en anneau 0." },
      { q: "Pourquoi Unix a-t-il été développé par Ken Thompson et Dennis Ritchie ?", c: ["En réaction à la complexité de Multics", "Comme projet scolaire au MIT", "Pour rivaliser avec Windows", "Pour remplir un contrat avec General Electric"], why: "Bell Labs quitte Multics en 1969 ; Unix en est la version simple.", moodle: true },
      { q: "Quand le projet Unix a-t-il débuté ?", c: ["1969", "1964", "1950", "1971"], why: "1964 est l'année du System/360 d'IBM.", moodle: true },
      { q: "Quel était l'objectif principal du projet MAC ?", c: ["Réaliser un système en temps partagé", "Créer un ordinateur de poche", "Développer un langage de programmation", "Concevoir une machine de jeu"], why: "Plusieurs utilisateurs sur une même machine, chacun croyant l'avoir pour lui.", moodle: true },
      { q: "Sur quelle machine Multics a-t-il d'abord fonctionné ?", c: ["GE 645", "PDP-11", "IBM System/360", "Un mainframe des Bell Labs"], why: "General Electric était partenaire du projet.", moodle: true },
      { q: "Quelle technique fait passer plusieurs informations sur un seul support partagé entre utilisateurs ?", c: ["Multiplexage", "Duplexage", "Indexation", "Duplication"], why: "Le temps partagé est un multiplexage du processeur.", moodle: true },
      { q: "Qui a popularisé le programme « Hello World » ?", c: ["Brian Kernighan", "Dennis Ritchie", "Ken Thompson", "Douglas McElroy"], why: "Kernighan, coauteur du livre sur le C avec Ritchie.", moodle: true },
      { q: "Que manquait-il au projet GNU au début des années 1990 ?", c: ["Un noyau", "Un éditeur de texte", "Un gestionnaire de paquets", "Une interface graphique"], why: "Linux (1991) est venu combler ce manque, d'où GNU/Linux.", moodle: true },
      { q: "Quelle est, d'après le quiz du cours, la distribution la plus marquante née en 1993 ?", c: ["Debian", "Slackware", "Ubuntu", "Red Hat"], why: "Slackware date aussi de 1993, mais la réponse attendue est Debian. Ubuntu date de 2004.", moodle: true },
      { q: "Quelle distribution est soutenue par la société Canonical ?", c: ["Ubuntu", "Fedora", "Debian", "Red Hat"], why: "Ubuntu est construite à partir de Debian.", moodle: true },
      { q: "Quel gestionnaire de versions servait au code de Linux avant git ?", c: ["BitKeeper", "SVN", "Mercurial", "CVS"], why: "Le quiz demande « en 2005 » : la réponse attendue est BitKeeper, remplacé par git la même année.", moodle: true },
      { q: "Copier ou diffuser un logiciel libre est :", c: ["légal", "recommandé, voire encouragé", "légal si l'auteur est prévenu par mail", "passible de prison et d'amende"], ok: 2, why: "C'est la liberté 2 : aucune autorisation à demander.", moodle: true },
      { q: "Quelles libertés ne font pas partie de la définition du logiciel libre ?", c: ["La liberté de vendre", "La liberté de louer", "La liberté d'exécuter", "La liberté de modifier", "La liberté de distribuer"], ok: 2, why: "Les quatre libertés : exécuter, étudier, redistribuer, améliorer. Vendre n'est pas interdit, mais ce n'est pas l'une des quatre.", moodle: true },
      { q: "Quels navigateurs sont des logiciels libres ?", c: ["Mozilla Firefox", "Chromium", "Safari", "Opera", "Internet Explorer"], ok: 2, why: "Chromium est la base libre de Chrome, qui, lui, est propriétaire.", moodle: true },
      { q: "Un logiciel libre s'oppose à un logiciel :", c: ["propriétaire", "gratuit", "open source"], why: "Un logiciel gratuit peut être propriétaire, et un logiciel libre peut être vendu.", moodle: true },
      { q: "Que contient une distribution Linux ?", c: ["Le noyau, des programmes et un gestionnaire de paquets", "Le noyau seul, compilé pour un processeur", "Un bureau graphique, une suite bureautique et des jeux de données", "Un hyperviseur et des images de machines"], why: "S'y ajoute un installateur. Deux distributions partagent le même noyau et diffèrent par le reste." },
      { q: "Qu'impose le copyleft de la GPL ?", c: ["Diffuser une version modifiée sous la même licence", "Publier toute modification, même gardée pour soi", "Reverser une part des ventes à l'auteur", "Interdire l'usage commercial du logiciel"], why: "L'obligation naît à la **diffusion** : un usage interne n'oblige à rien." },
      { q: "Quel gestionnaire de paquets utilise-t-on sur Amazon Linux 2023 ?", c: ["dnf", "apt", "pacman", "apk"], why: "Même famille que Fedora : `dnf install -y httpd` au TP." },
    ],
  });

  add({
    id: 'shell', fam: 'systeme', title: "Le shell et les scripts", src: 'CM02, quiz Shell',
    lead: "Guillemets, tests, boucles : ce qui se lit vite et se trompe facilement.",
    blocks: [
      { t: 'p', s: "Le **terminal** affiche, le **shell** interprète. bash (GNU, 1989), dash (le `/bin/sh` de Debian), zsh (macOS depuis 2019), fish. Une commande est **interne** au shell (`cd`, `export`) ou **externe**, cherchée dans les répertoires de `PATH`. `type nom` le dit." },
      { t: 'p', s: "L'aide : `man 1` (commandes), `man 2` (appels système), `man 5` (fichiers de configuration), `man 8` (administration), et `man -k mot` pour chercher." },
      { t: 'h', s: "Guillemets et variables" },
      { t: 'code', s: "nom=Ada              # aucun espace autour du =\necho \"$nom\"          # Ada\necho '$nom'          # $nom : les guillemets simples bloquent tout\necho \"Le $(date +%Y)\"  # $(...) insère la sortie d'une commande\nexport nom           # transmis aux processus enfants" },
      { t: 'table', head: ['Variable', 'Sens'], rows: [['`$0`, `$1`', "Nom du script, premier argument"], ['`$#`', "Nombre d'arguments"], ['`"$@"`', "Tous les arguments, chacun protégé"], ['`$?`', "Code de retour de la dernière commande"], ['`$$`, `$!`', "PID du shell, PID du dernier processus en arrière-plan"], ['`${v:-x}`', "x si v est vide"]] },
      { t: 'h', s: "Tester" },
      { t: 'p', s: "`if` exécute une **commande** et regarde son code de retour : **0 veut dire vrai**. `[ ... ]` est la commande `test`, d'où les espaces obligatoires." },
      { t: 'table', head: ['Nombres', 'Chaînes', 'Fichiers'], rows: [['`-eq` `-ne`', '`=` `!=`', '`-e` existe'], ['`-lt` `-le`', '`-z` vide', '`-f` fichier ordinaire'], ['`-gt` `-ge`', '`-n` non vide', '`-d` répertoire']] },
      { t: 'h', s: "Répéter" },
      { t: 'code', s: "#!/bin/bash\nfor i in {1..5}; do\n  if [ \"$i\" -eq 3 ]; then continue; fi   # passe au tour suivant\n  echo \"$i\"\ndone\n\nwhile [ \"$n\" -lt 10 ]; do n=$((n + 1)); done   # tant que vrai\nuntil [ \"$n\" -eq 0 ]; do n=$((n - 1)); done    # tant que faux" },
      { t: 'p', s: "`break` sort de la boucle, `continue` passe au tour suivant. Un script se lance avec `chmod u+x script.sh` puis `./script.sh`." },
      { t: 'trap', s: "`rm -rf $TMPDIR/*` avec `TMPDIR` vide devient `rm -rf /*`. Écris `\"${TMPDIR:?}\"` : le script s'arrête si la variable est vide." },
    ],
    qcm: [
      { q: "Quelle structure répète des instructions un nombre donné de fois en bash ?", c: ["for", "if-then", "loop-again", "execute"], why: "`for` parcourt une liste.", moodle: true },
      { q: "Comment exécuter une boucle tant qu'une condition est vraie ?", c: ["while", "until", "for", "loop"], why: "`until` fait l'inverse : tant que la condition est fausse.", moodle: true },
      { q: "Quelle commande passe à l'itération suivante d'une boucle ?", c: ["continue", "break", "next", "skip"], why: "`break` sort de la boucle entière.", moodle: true },
      { q: "Quelle commande teste une condition en bash ?", c: ["test", "is", "validate", "condition"], why: "`[ ... ]` en est l'autre écriture.", moodle: true },
      { q: "Quel mot-clé exécute des instructions tant que la condition est fausse ?", c: ["until", "unless", "not", "while true"], why: "`unless` n'existe pas en bash.", moodle: true },
      { q: "Quelle écriture parcourt une liste de nombres en bash ?", c: ["for i in {1..5}", "for i in 1 to 5", "for i=1 to 5", "for i in 1..5"], why: "Sans accolades, `1..5` est un simple mot, parcouru une seule fois.", moodle: true },
      { q: "Quel opérateur teste l'égalité de deux nombres avec `[ ]` ?", c: ["-eq", "=", "===", "-ne"], why: "`=` compare des chaînes : `[ 01 = 1 ]` est faux, `[ 01 -eq 1 ]` est vrai.", moodle: true },
      { q: "Quelle structure exécute des instructions selon une condition ?", c: ["if-then-else", "cycle", "perform", "loop"], why: "Elle se ferme par `fi`.", moodle: true },
      { q: "Qu'affiche ce script ?", code: "nom=Ada\necho 'Bonjour $nom'", c: ["Bonjour $nom", "Bonjour Ada", "Bonjour", "Une erreur de syntaxe"], why: "Entre guillemets simples, rien n'est interprété." },
      { q: "Qu'affiche ce script ?", code: "nom = Ada\necho \"$nom\"", c: ["Une erreur, puis une ligne vide", "Ada, sans aucune erreur", "= Ada, sans aucune erreur", "$nom, car la variable est inconnue"], why: "Avec des espaces, bash cherche une commande `nom`. La variable reste vide." },
      { q: "Qu'affiche cette boucle ?", code: "for i in 1 2 3 4; do\n  if [ \"$i\" -eq 2 ]; then continue; fi\n  if [ \"$i\" -eq 4 ]; then break; fi\n  echo \"$i\"\ndone", c: ["1 puis 3", "1, 3 puis 4", "1 seulement", "1, 2 puis 3"], why: "`continue` saute 2, `break` arrête avant d'afficher 4." },
      { q: "Pourquoi `[ $x -eq 42 ]` exige-t-il des espaces après `[` et avant `]` ?", c: ["`[` est une commande, ses arguments sont séparés", "C'est une convention de lisibilité de bash", "Sans eux, la comparaison devient textuelle", "`[` sert sinon à lire une case de tableau bash"], why: "`[ cond ]` est un raccourci de `test cond`." },
      { q: "Que vaut `$?` juste après une commande réussie ?", c: ["0", "1", "true", "le PID de la commande"], why: "Zéro veut dire succès ; toute autre valeur est un échec." },
      { q: "Quelle commande est interne au shell, et ne peut pas être un programme externe utile ?", c: ["cd", "ls", "cp", "grep"], why: "Un processus enfant changerait son propre répertoire, pas celui du shell." },
      { q: "Que donne `echo \"$date\"` si aucune variable `date` n'existe ?", c: ["Une ligne vide", "La date du jour", "Le texte $date", "Une erreur bloquante"], why: "Pour insérer la sortie de la commande, il faut `$(date)`." },
      { q: "Quelle section de `man` décrit les appels système ?", c: ["2", "1", "5", "8"], why: "1 commandes, 2 appels système, 5 formats de fichiers, 8 administration." },
      { q: "À quoi sert la première ligne `#!/bin/bash` ?", c: ["À désigner le programme qui interprète le script", "À rendre le script exécutable", "À donner au script les droits de l'utilisateur root", "À ajouter /bin au PATH"], why: "Le droit d'exécution vient de `chmod u+x`." },
      { q: "Comment protéger `rm -rf $TMPDIR/*` contre une variable vide ?", c: ["Écrire \"${TMPDIR:?}\"", "Écrire '$TMPDIR'", "Écrire ${TMPDIR:-/}", "Ajouter l'option -i"], why: "`:?` arrête le script si la variable est vide. `:-/` ferait pire : il mettrait `/`." },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
