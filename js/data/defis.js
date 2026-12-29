/**
 * defis.js — Les défis de la campagne NF19, deux par chapitre du cours.
 *
 * Formes et champs : voir js/engines/defis.js. Tout vient des chapitres du site : un défi reprend une
 * notion du dossier, il n'en ajoute pas. Une étape d'un `ordre` ne doit avoir qu'une place possible.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const ordre = (q, e, why) => ({ f: 'ordre', q, e, why });
  const piles = (q, p, c, why) => ({ f: 'piles', q, p, c, why });
  const ligne = (q, l, faux, bon, why) => ({ f: 'ligne', q, l, faux, bon, why, mono: true });

  NF.defisDuCours = {
    infra: [
      ordre('Remets cette frise dans l\'ordre, du plus ancien au plus récent.', ['Mainframe IBM System/360', 'Modèle relationnel de Codd', 'ARPANET adopte TCP/IP', 'Le Web, au CERN', 'AWS lance S3 et EC2', 'Docker'],
        "1964, 1970, 1983, 1989-1991, 2006, 2013. Centralisation, distribution, puis mutualisation."),
      piles('Le NIST définit le cloud par 5, 3 et 4. Qui va où ?', ['Caractéristique', 'Modèle de service', 'Modèle de déploiement'], [['Élasticité rapide', 0], ['Service mesuré', 0], ['PaaS', 1], ['SaaS', 1], ['Communautaire', 2], ['Hybride', 2]],
        "Cinq caractéristiques, trois modèles de service (IaaS, PaaS, SaaS), quatre modèles de déploiement (privé, public, hybride, communautaire). Le multi-cloud n'y est pas."),
    ],
    linux: [
      ordre('Tu tapes `cp a b`. Que se passe-t-il, dans l\'ordre ?', ['Le terminal transmet la commande au shell', 'bash se copie avec `fork`', 'La copie charge `cp` avec `execve`', '`cp` appelle `open`, `read` et `write`', 'Le noyau écrit sur le disque'],
        "Un programme ne touche jamais le disque : il le demande au noyau par un appel système."),
      piles('Mode utilisateur ou mode noyau ?', ['Mode utilisateur (anneau 3)', 'Mode noyau (anneau 0)'], [['bash', 0], ['La bibliothèque C (glibc)', 0], ['La commande `cp`', 0], ['Le pilote du disque', 1], ['Le système de fichiers virtuel (VFS)', 1], ['La gestion de la mémoire (MM)', 1]],
        "Le shell n'est pas le noyau : c'est un programme comme un autre, donc en mode utilisateur."),
    ],
    shell: [
      ligne('Murphy est passé par là : ce script devait compter de 1 à 5. Quelle ligne l\'en empêche ?', ['#!/bin/bash', 'n = 1', 'while [ "$n" -le 5 ]; do', '  echo "$n"', '  n=$((n + 1))', 'done'], 1, '`n=1`',
        "Aucun espace autour du `=`. Avec des espaces, bash cherche une commande nommée `n`."),
      ligne('Une seule ligne de ce script peut effacer toute la machine. Laquelle ?', ['#!/bin/bash', 'echo "Nettoyage"', 'cd /var/www', 'rm -rf $TMPDIR/*', 'echo "Code de retour : $?"'], 3, '`rm -rf "${TMPDIR:?}"/*`',
        "Si `TMPDIR` est vide, la ligne devient `rm -rf /*`. Avec `:?`, le script s'arrête au lieu d'obéir."),
    ],
    fichiers: [
      ordre('Classe ces droits, du plus fermé au plus ouvert.', ['`400`', '`600`', '`640`', '`644`', '`755`', '`777`'],
        "Clé SSH, fichier privé, lisible par le groupe, lisible par tous, programme, puis la catastrophe de Murphy."),
      piles('Lien direct ou lien symbolique ?', ['Lien direct', 'Lien symbolique'], [["Même inode que l'original", 0], ['Les données restent si l\'original est supprimé', 0], ['Se crée avec `ln`, sans option', 0], ['Contient un chemin', 1], ['Peut viser un répertoire', 1], ['Traverse les systèmes de fichiers', 1]],
        "Le lien direct est un second nom pour le même inode. Le symbolique a son propre inode, et il pend si la cible disparaît."),
    ],
    processus: [
      ordre('Un service refuse de s\'arrêter. Quel est l\'ordre poli ?', ['Envoyer SIGTERM', 'Lui laisser le temps de fermer ses fichiers', 'Vérifier s\'il tourne encore', 'Envoyer SIGKILL'],
        "C'est ce que fait `docker stop` : SIGTERM, dix secondes, puis SIGKILL. Un `kill -9` d'emblée peut laisser des fichiers à moitié écrits."),
      piles('Le programme peut-il intercepter ce signal ?', ['Oui, il peut réagir', 'Non, il subit'], [['SIGTERM (15)', 0], ['SIGINT (2)', 0], ['SIGHUP (1)', 0], ['SIGTSTP (20)', 0], ['SIGKILL (9)', 1], ['SIGSTOP (19)', 1]],
        "Deux signaux seulement échappent au programme : SIGKILL et SIGSTOP. SIGTSTP, celui de Ctrl+Z, s'intercepte."),
    ],
    comptes: [
      ligne('Une de ces commandes ne fait pas ce que dit son commentaire. Laquelle ?', ['useradd -m -g grp1 lea   # crée le compte et son répertoire', 'passwd lea               # lui donne un mot de passe', 'gpasswd -a lea grp3      # l\'ajoute au groupe grp3', 'usermod -L lea           # verrouille le compte', 'userdel lea              # efface compte et répertoire'], 4, '`userdel -r lea`',
        "Sans `-r`, le répertoire reste, avec des fichiers qui appartiennent à un UID sans nom."),
      piles('Dans quel fichier le trouve-t-on ?', ['`/etc/passwd`', '`/etc/shadow`', '`/etc/group`'], [["L'UID", 0], ['Le shell de connexion', 0], ['Le répertoire personnel', 0], ['Le mot de passe haché', 1], ['Les durées de validité', 1], ['Les membres secondaires', 2]],
        "`passwd` est lisible par tous, donc il ne contient plus de mot de passe : juste un `x`. Le secret est dans `shadow`, réservé à root."),
    ],
    vm: [
      piles('Hyperviseur de type 1 ou de type 2 ?', ['Type 1 : sur le matériel', 'Type 2 : dans un système hôte'], [['ESXi', 0], ['KVM', 0], ['Hyper-V', 0], ['Xen', 0], ['VirtualBox', 1], ['VMware Workstation', 1]],
        "KVM trompe souvent : c'est un module du noyau Linux, donc au contact du matériel, donc type 1."),
      piles('Quel réseau pour cette machine virtuelle ?', ['NAT', 'Pont', 'Hôte seul'], [["Elle sort, mais on n'y entre pas", 0], ['Il faut une redirection de port pour la joindre', 0], ['Elle a sa propre adresse sur le réseau', 1], ['Les autres machines du réseau la voient', 1], ["Elle ne parle qu'à l'hôte", 2]],
        "NAT pour sortir, pont pour être une machine comme les autres, hôte seul pour l'isoler."),
    ],
    conteneurs: [
      ligne('À chaque changement de code, tout se réinstalle. Quelle ligne en est la cause ?', ['FROM node:22-alpine', 'WORKDIR /app', 'COPY . .', 'RUN npm ci', 'EXPOSE 3000', 'USER node', 'CMD ["node", "server.js"]'], 2, '`COPY package*.json ./`, et `COPY . .` seulement après `RUN npm ci`',
        "Une couche modifiée invalide toutes les suivantes. Ce qui change souvent se copie en dernier."),
      ordre('Tu tapes `docker run`. Par où passe la demande ?', ['Client `docker`', '`dockerd`', '`containerd`', '`runc`', 'Noyau Linux'],
        "Au bout de la chaîne, c'est le noyau qui isole : espaces de noms et cgroups. Un conteneur est un processus ordinaire."),
    ],
    devops: [
      ordre('Remets la chaîne de livraison en ordre.', ['Envoi du code', 'Tests automatiques', "Construction de l'image", 'Envoi au registre', 'Déploiement'],
        "Le même artefact traverse tous les environnements : ce qu'on a testé est ce qu'on déploie."),
      piles('Les quatre indicateurs DORA : débit ou stabilité ?', ['Débit', 'Stabilité'], [['Fréquence de déploiement', 0], ['Délai entre le code et la production', 0], ["Taux d'échec des changements", 1], ['Temps de rétablissement du service', 1]],
        "Les études montrent que les deux vont ensemble : de petits changements fréquents se comprennent et s'annulent mieux."),
    ],
    utt: [
      piles('La machine virtuelle s\'interrompt-elle ?', ['Non, elle continue', 'Oui, elle redémarre'], [['vMotion', 0], ['Storage vMotion', 0], ['DRS', 0], ['Fault Tolerance', 0], ['HA', 1]],
        "HA relance les machines d'un hyperviseur en panne : le temps du redémarrage, elles sont arrêtées. Fault Tolerance, qui double la VM, l'évite."),
      piles('À quoi sert chaque pièce de VMware ?', ['Fait tourner les VM', 'Range les VM', 'Administre le tout'], [['ESXi', 0], ['Datastore', 1], ['VMFS', 1], ['SAN', 1], ['vCenter', 2]],
        "ESXi est l'hyperviseur. Le datastore, formaté en VMFS et posé sur le SAN, contient les disques `.vmdk`. vCenter pilote l'ensemble."),
    ],
    aws: [
      ordre('Classe ces dépenses, de la moins chère à la plus chère pour un mois.', ['10 Gio dans S3 Standard', 'Un disque EBS gp3 de 8 Gio', 'Une adresse IPv4 publique', 'Une instance t3.micro', 'Une passerelle NAT qui ne fait rien'],
        "Environ 0,23 $, 0,64 $, 3,65 $, 7,6 $ et 33 $. La passerelle NAT à vide coûte plus que tout le reste réuni."),
      piles('Range ces services AWS.', ['Calculer', 'Stocker des fichiers ou des disques', 'Base de données'], [['Lambda', 0], ['Fargate', 0], ['EFS', 1], ['EBS', 1], ['Aurora', 2], ['DynamoDB', 2]],
        "EBS : un disque, une zone. EFS : des fichiers partagés entre plusieurs zones. S3, lui, range des objets."),
    ],
    iam: [
      ligne('Cette politique doit permettre de lire les photos du compartiment. Quelle ligne est fausse ?', ['{', '  "Effect": "Allow",', '  "Action": "s3:GetObject",', '  "Resource": "arn:aws:s3:::photos"', '}'], 3, '`"Resource": "arn:aws:s3:::photos/*"`',
        "Sans `/*`, on désigne le compartiment, pas ses objets. Lister vise le compartiment, lire vise les objets."),
      piles('Sur une instance EC2, qui en répond ?', ['AWS', 'Le client'], [['Le matériel', 0], ["L'hyperviseur", 0], ['Le bâtiment', 0], ['Les correctifs du système', 1], ['Le groupe de sécurité', 1], ['Les données', 1]],
        "AWS répond de la sécurité **du** cloud, le client de la sécurité **dans** le cloud. Sur RDS, les correctifs du système passeraient côté AWS."),
    ],
    reseau: [
      ordre('Suis la requête d\'un visiteur jusqu\'au site.', ["DNS : trouver l'adresse", 'Passerelle Internet', 'Table de routage', 'ACL du sous-réseau', "Groupe de sécurité de l'instance", 'Processus qui écoute sur le port'],
        "En cas de panne, on suit ce chemin pas à pas : le premier mur qui bloque est le bon."),
      piles('Groupe de sécurité ou ACL réseau ?', ['Groupe de sécurité', 'ACL réseau'], [["Protège l'instance", 0], ['À état : la réponse passe', 0], ['Autorisations seulement', 0], ['Protège le sous-réseau', 1], ['Sans état : autoriser les deux sens', 1], ['Peut refuser', 1]],
        "Pour bloquer une adresse précise, il faut donc une ACL : un groupe de sécurité ne sait qu'autoriser."),
    ],
    sgbd: [
      piles('Dans quelle famille SQL ?', ['Définir (LDD)', 'Modifier (LMD)', 'Droits (LCD)', 'Transaction (LCT)'], [['`CREATE`', 0], ['`ALTER`', 0], ['`UPDATE`', 1], ['`INSERT`', 1], ['`GRANT`', 2], ['`ROLLBACK`', 3]],
        "`DROP` et `ALTER` touchent la structure, `DELETE` et `UPDATE` touchent les lignes."),
      piles('Quel niveau ANSI/SPARC ?', ['Externe', 'Conceptuel', 'Interne'], [['Une vue', 0], ['Les privilèges', 0], ['Le schéma complet', 1], ['Le dictionnaire', 1], ['Un index', 2], ['Les blocs', 2]],
        "Entre externe et conceptuel : indépendance logique. Entre conceptuel et interne : indépendance physique."),
    ],
    oracle: [
      ordre('Démarre la base, étape par étape.', ['Lire le `spfile`', 'Allouer la SGA et lancer les processus', 'Ouvrir les fichiers de contrôle', 'Ouvrir les fichiers de données et redo'],
        "NOMOUNT couvre les deux premières, MOUNT la troisième, OPEN la dernière. L'instance existe avant la base."),
      piles('Instance ou base ?', ['Instance : ce qui tourne', 'Base : ce qui est sur le disque'], [['SGA', 0], ['LGWR', 0], ['Shared pool', 0], ['Fichiers de contrôle', 1], ['Journaux redo', 1], ['Fichiers de données', 1]],
        "L'instance disparaît à l'arrêt, la base persiste. LGWR est un processus, le journal qu'il écrit est un fichier."),
    ],
    privileges: [
      ligne('CHEF doit lire la table de DRH et pouvoir transmettre ce droit. Quelle ligne est fausse ?', ['CONNECT drh', 'CREATE TABLE employe (id NUMBER);', 'GRANT SELECT ON employe TO chef WITH ADMIN OPTION;', 'CONNECT chef', 'SELECT * FROM drh.employe;'], 2, '`GRANT SELECT ON employe TO chef WITH GRANT OPTION;`',
        "ADMIN OPTION vaut pour les privilèges système et les rôles. Pour un privilège objet, c'est GRANT OPTION, et la révocation se fait alors en cascade."),
      piles('Privilège système ou privilège objet ?', ['Système', 'Objet'], [['`CREATE TABLE`', 0], ['`CREATE SESSION`', 0], ['Se transmet avec ADMIN OPTION', 0], ['`SELECT ON drh.employe`', 1], ['Se transmet avec GRANT OPTION', 1], ['Révoqué en cascade', 1]],
        "Système : faire une action. Objet : agir sur l'objet d'un autre."),
    ],
    nosql: [
      piles('Quelle famille NoSQL ?', ['Clé-valeur', 'Documents', 'Colonnes larges', 'Graphes'], [['Sessions et paniers', 0], ['Redis', 0], ['MongoDB', 1], ['Mesures de capteurs, en masse', 2], ['Cassandra', 2], ['Neo4j', 3]],
        "Colonnes larges, à la Cassandra, n'est pas le stockage en colonnes de Redshift : l'un sert à écrire vite, l'autre à analyser."),
      ordre('Les cinq questions pour choisir une base, dans l\'ordre du cours.', ['La forme des données', 'Les accès : par clé ou imprévisibles ?', "La cohérence : que coûte une lecture périmée ?", "L'échelle", "L'équipe, le coût, la règle"],
        "On part de la donnée et des questions qu'on lui pose, jamais du produit à la mode."),
    ],
    dynamodb: [
      ordre('Un élément de 4 Ko. Classe ces opérations, de celle qui consomme le moins d\'unités à celle qui en consomme le plus.', ['Lecture à terme', 'Lecture forte', 'Lecture transactionnelle', 'Écriture', 'Écriture transactionnelle'],
        "0,5 ; 1 ; 2 ; 4 ; 8. Une unité de lecture forte vaut 4 Ko, une unité d'écriture 1 Ko seulement, et une transaction double le tout."),
      piles('Index local (LSI) ou global (GSI) ?', ['Local', 'Global'], [['Même clé de partition que la table', 0], ["Se crée avec la table, ou jamais", 0], ['Lecture forte possible', 0], ['Autre clé de partition', 1], ['Se crée à tout moment', 1], ['Sa propre capacité', 1]],
        "Un index global est une copie rangée autrement, mise à jour après coup : d'où l'absence de lecture forte."),
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
