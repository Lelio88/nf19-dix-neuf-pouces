/**
 * feuille.js — Contenu de la feuille A4 recto verso autorisée au final.
 *
 * Une section : { id, page: 1 | 2, fam, title, lines }. Une ligne est une chaîne balisée,
 * ou un petit tableau { head, rows }. Le numéro d'une section est son rang dans la liste,
 * et NF.index associe un mot à une section : c'est par là qu'on la retrouve pendant
 * l'épreuve.
 *
 * Choix : recto = la machine (système, virtualisation), verso = cloud et données. On y
 * met ce qui s'oublie (nombres, codes d'erreur, tableaux de décision) ; ce qui se
 * comprend reste dans le cours.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});

  NF.feuille = [
    { id: 'dates', page: 1, fam: 'systeme', title: 'Dates et noms', lines: [
      "**1964** IBM System/360, mainframe (terminal passif = écran + clavier) · **1966** IMS, base hiérarchique · **1969** Unix (Thompson, Ritchie) ; ARPANET · **1970** Codd, relationnel · **1973** Unix en C · **1974** Popek-Goldberg ; TCP/IP spécifié · **1979** Oracle V2 ; chroot",
      "**1/1/1983** ARPANET passe à TCP/IP ; GNU (Stallman) · **1989-91** Web (Berners-Lee, CERN) · **1991** Linux (Torvalds) · **1993** Debian · **1999** VMware · **2003** Xen · **2004** Ubuntu (Canonical) · **2005** BitKeeper → git ; VT-x",
      "**2006** S3, EC2, BigTable · **2007** Dynamo, KVM · **2009** DevOps (Debois, Gand) ; mot NoSQL · **2011** NIST · **2012** DynamoDB · **2013** Docker · **2014** Kubernetes, Lambda · **2015** OCI",
      "Unix : contre la complexité de **Multics** (tourne sur **GE 645**). Projet **MAC** : temps partagé. Multiplexage : un support, plusieurs infos. Hello World : Kernighan. À GNU il manquait un **noyau**",
      "Pannes : OVH mars 2021 incendie · CrowdStrike 19/7/2024, 8,5 M de Windows · AWS us-east-1 20/10/2025, DNS de DynamoDB"] },
    { id: 'infra', page: 1, fam: 'systeme', title: 'Infrastructure et cloud : définitions', lines: [
      "Infrastructure = matériel, logiciel, réseau **et humains**. Centralisation (mainframe) → distribution (client-serveur) → mutualisation (cloud). Client et serveur = **rôles**, pas machines. Web = service **sur** Internet",
      "**NIST, 5 caractéristiques** : libre-service à la demande, accès réseau large, mutualisation, élasticité rapide, service mesuré",
      "**4 déploiements** : privé, public, hybride, communautaire (multi-cloud n'en est pas un). **3 services** :",
      { head: ['', 'Client gère', 'Ex.'], rows: [['IaaS', 'OS, middleware, appli, données', 'EC2'], ['PaaS', 'appli, données', 'Beanstalk, RDS'], ['SaaS', 'données et accès (toujours)', 'messagerie'], ['FaaS', 'le code de la fonction', 'Lambda']] },
      "CapEx = investir, OpEx = dépense d'usage. **PUE** = énergie totale / énergie des serveurs (idéal 1). Cloud Act (USA) contre RGPD. SecNumCloud = ANSSI"] },
    { id: 'noyau', page: 1, fam: 'systeme', title: 'Système d\'exploitation, logiciel libre', lines: [
      "OS au sens strict = **noyau**. Rôle : gérer les ressources, offrir une machine abstraite. Mode noyau (anneau 0) : noyau, pilotes. Mode utilisateur (anneau 3) : programmes, **shell**, glibc. Passage = **appel système** (`open read write fork execve`) ; `strace` les montre",
      "Mono/multitâche, mono/multi-utilisateur, centralisé/réparti, ouvert/propriétaire",
      "Libre : 0 **exécuter**, 1 **étudier**, 2 **redistribuer**, 3 **améliorer** (pas vendre ni louer). Contraire : **propriétaire**. Libre ≠ gratuit. Copier : légal et encouragé. GPL = copyleft. Libres : Firefox, Chromium",
      "Distribution = noyau + programmes + paquets : `apt` Debian/Ubuntu, `dnf` Fedora/Amazon Linux, `pacman` Arch, `apk` Alpine"] },
    { id: 'shell', page: 1, fam: 'systeme', title: 'Shell et scripts', lines: [
      "Terminal affiche, shell interprète. Interne : `cd`, `export` ; externe : cherchée dans `PATH` ; `type` le dit. `man` 1 commandes, 2 appels système, 5 fichiers, 8 admin, `-k` cherche",
      "`v=x` **sans espace**. `'...'` bloque tout ; `\"...\"` garde `$` et `$(cmd)`. Variable inconnue = vide, sans erreur. `${v:-x}` défaut, `${v:?}` arrête si vide",
      "`$0` script · `$1` 1er argument · `$#` nombre · `\"$@\"` tous · `$?` code retour (**0 = vrai**) · `$$` PID · `$!` PID du dernier `&`",
      { head: ['Nombres', 'Chaînes', 'Fichiers'], rows: [['`-eq -ne`', '`=  !=`', '`-e` existe'], ['`-lt -le`', '`-z` vide', '`-f` fichier'], ['`-gt -ge`', '`-n` non vide', '`-d` répertoire']] },
      "`if [ \"$i\" -eq 3 ]; then … else … fi` : `[` est la commande `test`, espaces obligatoires",
      "`for i in {1..5}; do … done` · `while` tant que **vrai** · `until` tant que **faux** · `continue` tour suivant · `break` sort",
      "`#!/bin/bash` = interpréteur. `chmod u+x s.sh ; ./s.sh` (`.` pas dans PATH). `source` : dans le shell courant",
      "`>` écrase · `>>` ajoute · `2>` erreurs · `|` relie · `&&` si réussi · `||` si échec",
      "`grep mot f` cherche · `wc -l` compte · `tail -f` suit un journal · `cut -d: -f1 /etc/passwd` 1er champ · `sort | uniq -c` · `find / -name x`"] },
    { id: 'fichiers', page: 1, fam: 'systeme', title: 'Fichiers et inodes', lines: [
      "Inode = tout **sauf le nom** (type, droits, UID, taille, liens, dates, blocs). Le répertoire associe nom → inode. `ctime` métadonnées, `mtime` contenu, `atime` lecture",
      "`/etc` config · `/var` journaux, sites · `/usr` programmes · `/dev` périphériques · `/proc` `/sys` vues du noyau en mémoire · `/tmp` · `/root`",
      { head: ['', '`ln` direct', '`ln -s` symbolique'], rows: [['Inode', 'le même', 'le sien (contient un chemin)'], ['Autre disque, répertoire', 'non', 'oui'], ['Cible supprimée', 'données gardées', 'lien pendant']] },
      "`rm` retire un nom ; données libérées sans nom **ni** processus. `mv` même disque = renommage instantané ; `cp` = nouvel inode",
      "Disque « plein » : `df -h` place, `df -i` **inodes**, `du -sh` tailles, `lsof +L1` effacé mais ouvert. Journal ext4/XFS = structure cohérente, pas une sauvegarde. FAT32 : 4 Gio par fichier",
      "`mount`, permanent dans `/etc/fstab`. Bloc = EBS · fichier = NFS, EFS · objet = S3"] },
    { id: 'droits', page: 1, fam: 'systeme', title: 'Droits', lines: [
      { head: ['', 'Fichier', 'Répertoire'], rows: [['r = 4', 'lire', 'lister les noms'], ['w = 2', 'modifier', '**créer, renommer, supprimer**'], ['x = 1', 'exécuter', 'traverser']] },
      "**Une seule catégorie** : propriétaire, sinon groupe, sinon autres (proprio sans r ne lit pas). Supprimer = w sur le **répertoire**",
      "644 fichier · 755 programme, répertoire · 640 `rw-r-----` · 600 privé · 400 clé SSH",
      "**umask** retire à 666 (fichier) / 777 (rép.) : 022 → 644/755 · 027 → 640/750 · 077 → 600/700 · 002 → 664/775"] },
    { id: 'processus', page: 1, fam: 'systeme', title: 'Processus et signaux', lines: [
      "Naissance : **fork** (copie) → **exec** (autre programme) → parent **wait**. Threads = mémoire partagée",
      "**Orphelin** : adopté par PID 1. **Zombie** : mort, code non lu ; agir sur le parent. **Démon** : sans terminal, géré par systemd",
      "États : R prêt · S endormi · **D** attente disque · T suspendu · Z zombie",
      { head: ['N°', 'Signal', 'Effet'], rows: [['1', 'HUP', 'terminal fermé, relire la config'], ['2', 'INT', 'Ctrl+C'], ['**9**', '**KILL**', 'mort, **non interceptable**'], ['**15**', '**TERM**', 'défaut de `kill`, `docker stop`'], ['18', 'CONT', 'reprise'], ['**19**', '**STOP**', 'suspend, **non interceptable**'], ['20', 'TSTP', 'Ctrl+Z']] },
      "`&` arrière-plan · `jobs` `fg` `bg` · `nohup` survit au terminal · `ps aux` (arguments visibles de tous)",
      "`systemctl enable --now` = maintenant **et** à chaque démarrage · `journalctl -u`. L'enfant copie l'environnement **exporté**, rien ne remonte"] },
    { id: 'comptes', page: 1, fam: 'systeme', title: 'Utilisateurs et groupes', lines: [
      "Identifier = qui ; authentifier = preuve. Le système ne connaît que **UID/GID**. root = 0:0",
      { head: ['Fichier', 'Champs'], rows: [['`/etc/passwd` (tous)', '**7** : login, x, UID, GID, commentaire, home, shell'], ['`/etc/shadow` (root)', '**9** : login, hachage, dates'], ['`/etc/group` (tous)', '**4** : nom, x, GID, membres **secondaires**']] },
      "`/etc/login.defs` UID_MIN, GID_MIN (1000) · `/etc/skel` modèle de home · **PAM** qualité des mots de passe (pas pour root)",
      "`useradd -m -g grp1 -G grp2,grp3 -s /bin/bash -c \"x\" lea` : `-g` **principal** (donné aux fichiers créés), `-G` secondaires. **Sans mot de passe → connexion refusée** ; puis `passwd lea`",
      "`passwd -l / -u` ou `usermod -L / -U` : verrouille sans perdre le mot de passe · `usermod -aG` ajoute un groupe · `-l` login · `-u` UID · `-d -m` déplace le home",
      "`userdel` garde le home, `-r` l'efface. Fichiers restants = UID sans nom : `find / -nouser -o -nogroup`",
      "`groupdel` refusé si groupe **principal** de quelqu'un. `gpasswd -a`, `newgrp`, `id`. `su x` garde l'environnement, `su - x` charge le sien"] },

    { id: 'vm', page: 1, fam: 'virtuel', title: 'Machines virtuelles', lines: [
      "**Type 1** (sur le matériel) : ESXi, Hyper-V, Xen, KVM. **Type 2** (dans un OS) : VirtualBox, VMware Workstation, Parallels. Usage 5-15 % → **70-80 %** par consolidation",
      "**Popek-Goldberg** : fidélité, isolation, performance. *Trap and emulate* ; x86 : 17 instructions sensibles. Solutions : **traduction binaire** (VMware), **paravirtualisation** (Xen, invité modifié), **matériel** (VT-x, AMD-V)",
      "vCPU = tranche de temps (trop de vCPU ralentit). Ballon = reprend la mémoire inutilisée. Disque fin = grandit à l'usage",
      "Réseau : **NAT** sort, on entre par redirection de port · **pont** sa propre IP · **hôte seul**. Instantané ≠ sauvegarde. Modèle = AMI. OVF/OVA = échange"] },
    { id: 'utt', page: 1, fam: 'virtuel', title: 'VMware et salle de l\'UTT', lines: [
      "ESXi = hyperviseur · **vCenter** = administre tout · datastore VMFS = disques des VM · `.vmdk` disque, `.vmx` config, `.nvram` BIOS, `.vswp` swap",
      { head: ['Fonction', 'Effet', 'Coupure'], rows: [['vMotion', 'VM en marche → autre hôte', 'non'], ['Storage vMotion', 'son disque → autre datastore', 'non'], ['DRS', 'équilibre la charge', 'non'], ['**HA**', 'hôte en panne : **redémarre** ailleurs', '**oui**'], ['Fault Tolerance', 'copie en continu (pas à l\'UTT)', 'non']] },
      "vMotion exige stockage partagé + processeurs compatibles. **PRA** = reprise après sinistre, 2e salle, réplication **synchrone**",
      "230 serveurs dont 180 virtuels, 6 hyperviseurs (3 pour le PRA). 4 réseaux : VM, gestion, stockage iSCSI, vMotion. À ne pas virtualiser : calcul intensif, dongle, grosses E/S"] },
    { id: 'docker', page: 1, fam: 'virtuel', title: 'Conteneurs et Docker', lines: [
      { head: ['', 'VM', 'Conteneur'], rows: [['Noyau', 'le sien', '**partagé avec l\'hôte**'], ['Taille, départ', 'Go, dizaines de s', 'Mo, < 1 s'], ['Isolation', 'forte (matériel)', 'plus faible (noyau)']] },
      "**Espaces de noms** = ce qu'il voit · **cgroups** = ce qu'il consomme (137 = tué, mémoire) · **couches** overlay. Vit tant que **PID 1** vit",
      "docker → API → dockerd → containerd → runc. Registres : Docker Hub, ECR. Groupe `docker` = root",
      "Image = couches en lecture seule ; conteneur = + couche inscriptible **perdue au rm**. Garder : **volume** `-v`",
      "`FROM` base · `WORKDIR` · `COPY` · `RUN` à la construction · `ENV` · `EXPOSE` **documente** · `USER` · `CMD [\"…\"]` au lancement. Dépendances copiées avant le code = cache. `.dockerignore`",
      "`docker build -t app .` · `run -d -p hôte:conteneur` · `ps -a` (arrêtés aussi) · `logs` · `exec -it c sh` · `stop` (TERM, 10 s, KILL) · `latest` = étiquette par défaut",
      "`docker compose up -d` ; `down -v` **efface les volumes**. Orchestrer : Kubernetes (containerd depuis 2022), ECS"] },
    { id: 'devops', page: 1, fam: 'virtuel', title: 'DevOps', lines: [
      "Une **organisation**, ni outil ni poste. **CALMS** : Culture, Automatisation, Lean, Mesure, Sharing",
      "**CI** : construire + tester à chaque envoi. **Livraison** continue : un humain approuve. **Déploiement** continu : sans approbation",
      "**DORA**, débit : fréquence de déploiement, délai code → production ; stabilité : taux d'échec, temps de rétablissement. Les deux progressent ensemble",
      "IaC = état voulu dans un fichier (CloudFormation, Terraform). Objet-frontière : Star et Griesemer, 1989"] },
    { id: 'pieges1', page: 1, fam: 'aide', title: 'Recto : pièges et exemples résolus', lines: [
      "**Droits** : fichier de root en 644 dans mon répertoire 755 → je peux le **supprimer**, pas le modifier. `----r--r--` à moi → je ne le lis pas, les autres oui. `rwxr-x---` = 750. `chmod g+w` ajoute, `u=rw,go=r` fixe 644",
      { head: ['Code', 'Résultat'], rows: [
        ['`nom = Ada`', 'erreur : « nom » pris pour une commande'],
        ['`v=1; bash -c \'echo [$v]\'`', '`[]` ; avec `export v` : `[1]`'],
        ['`v=1; bash -c \'v=2\'; echo $v`', '`1` : rien ne remonte'],
        ['`for i in 1 2 3`, `continue` si 2', '`1` puis `3` ; avec `break` : `1`'],
        ['`ln a b; rm a; cat b`', 'contenu affiché'],
        ['`ln -s a b; rm a; cat b`', 'erreur, lien pendant']] },
      "`enable` = au démarrage ; `start` = maintenant. `kill` seul = TERM, pas KILL. Un zombie ne se tue pas",
      "`useradd` sans `passwd` = connexion refusée. `-g` ≠ `-G`. Le propriétaire d'un fichier est un **UID**, pas un nom",
      "vMotion déplace une VM **vivante** ; HA **relance** après une panne ; DRS équilibre. Conteneur Windows sur noyau Linux : impossible",
      "EXPOSE n'ouvre rien, c'est `-p`. `-p 8080:80` → http://localhost:8080. Conteneur absent de `docker ps` : voir `ps -a` puis `logs`",
      "**Choisir** : autre noyau ou isolation forte → VM ; démarrage rapide, même noyau → conteneur ; rien à gérer → FaaS"] },

    { id: 'aws', page: 2, fam: 'cloud', title: 'AWS : régions et services', lines: [
      "**Région** (39, ex. eu-west-3 Paris) ⊃ **zones** AZ (124, ≥ 3 par région, < 100 km) ⊃ centres. 750+ points de présence. Lettres d'AZ propres à chaque compte. Multi-AZ ne protège pas d'une panne de **région**. Choix : **droit**, latence, services, coût",
      { head: ['Besoin', 'Service'], rows: [['VM / image', 'EC2 / **AMI** (≠ IAM)'], ['Conteneurs', 'ECS, EKS, Fargate ; images ECR'], ['Fonction / PaaS', 'Lambda / Beanstalk'], ['Disque, 1 instance, 1 AZ', '**EBS**'], ['Fichiers partagés, n AZ', '**EFS** (NFS)'], ['Objets HTTP', '**S3** : onze 9, nom unique au monde'], ['SQL / clé-valeur', 'RDS, Aurora / DynamoDB'], ['Entrepôt / cache', 'Redshift / ElastiCache'], ['Métriques, alarmes', '**CloudWatch**'], ['Qui a appelé l\'API ?', '**CloudTrail**'], ['DNS / CDN / chiffrement', 'Route 53 / CloudFront / KMS']] },
      "Tout service = **API signée** (console, CLI, SDK, CloudFormation). Well-Architected : 6 piliers. Learner Lab : 50 $, 4 h, us-east-1 / us-west-2, LabRole"] },
    { id: 'ec2', page: 2, fam: 'cloud', title: 'EC2, S3 et factures', lines: [
      "**User data** : 1 seule fois, au 1er démarrage, en **root**. Sans règle entrante : attente longue (paquet jeté), pas un refus. Règle ajoutée = effet immédiat",
      "Arrêt puis démarrage : IP **publique change**, privée reste (Elastic IP la fixe). Arrêtée : on paie encore l'**EBS** ; résiliée : disque racine supprimé",
      "Lancer = appel `RunInstances` : étiquette, AMI, type, clé, réseau, groupe de sécurité, stockage, user data",
      "Site S3 : politique `s3:GetObject`, Principal `*`, sur `bucket/*`. Correctifs OS : client sur EC2, AWS sur S3",
      { head: ['Poste', 'Prix'], rows: [['t3.micro', '0,0104 $/h = 7,6 $/mois = 91 $/an'], ['EBS gp3 / S3 / EFS', '0,08 / 0,023 / 0,30 $ par Gio-mois'], ['IPv4 publique', '0,005 $/h = 44 $/an'], ['Sortie Internet', '0,09 $/Gio après 100 ; **entrée gratuite**'], ['NAT', '0,045 $/h = 33 $/mois']] },
      "Mois = 730 h. À la demande · **Savings Plans** −72 %, 1 ou 3 ans · **Spot** −90 %, repris avec 2 min de préavis. Budgets = alerte, Cost Explorer, FinOps"] },
    { id: 'iam', page: 2, fam: 'cloud', title: 'IAM et responsabilité partagée', lines: [
      "AWS : sécurité **du** cloud. Client : **dans** le cloud. OS : client sur EC2, AWS sur RDS, Lambda, S3. **Données et identités : toujours client**",
      "Décision : **Deny explicite > Allow > refus implicite**. Ni l'ordre ni la largeur ne comptent",
      "**Utilisateur** : permanent · **Groupe** : pas d'imbrication · **Rôle** : identifiants **temporaires**, politique de confiance (qui l'endosse) + permissions (quoi) · **Politique** : Effect, Action, Resource, Condition. IAM est **mondial**",
      "Politique de ressource = contient **Principal** (S3, KMS, SQS, Lambda). `:::b` compartiment → ListBucket ; `:::b/*` objets → GetObject",
      "Racine : MFA, aucune clé, sert à fermer le compte. EC2 qui lit S3 = **rôle**, jamais une clé. Moindre privilège"] },
    { id: 'reseau', page: 2, fam: 'cloud', title: 'Réseau et VPC', lines: [
      "Privées : **10/8**, **172.16/12** (→ 172.31), **192.168/16**. Taille = 2^(32−n) ; AWS en réserve **5** : /16 65 536 · /20 4 096 · /24 256 (**251**) · /28 16 (**11**) · /32 une seule · 0.0.0.0/0 tout",
      "Ports : 22 SSH · 53 DNS · 80 HTTP · 443 HTTPS · **1521 Oracle** · **3306 MySQL** · 5432 PostgreSQL",
      "OSI : 1 physique, 2 liaison, 3 réseau, 4 transport, 5 session, 6 présentation, 7 application. SG, NLB = 4 ; ALB, WAF = 7",
      "**VPC** = 1 région (/16 à /28, défaut 172.31.0.0/16) ; **sous-réseau** = 1 zone. **Public** = route 0.0.0.0/0 → passerelle Internet. L'instance ne voit que son IP privée",
      "NAT : sort, rien n'entre. Point de terminaison : S3, DynamoDB sans Internet, gratuit. Appairage **non transitif** → Transit Gateway. VPN (tunnel) / Direct Connect (fibre)",
      { head: ['', 'Groupe de sécurité', 'ACL réseau'], rows: [['Protège', 'instance', 'sous-réseau'], ['Règles', 'autorise seulement', 'autorise **et refuse**, dans l\'ordre'], ['État', '**à état** : réponse libre', '**sans état** : 2 sens'], ['Départ', 'rien n\'entre, tout sort', 'tout passe']] },
      "Un SG peut citer un SG : 3306 depuis `sg-web`. Jamais 22 au monde ; Session Manager = ni port ni clé",
      "**Dépanner** : DNS → passerelle → route → ACL → SG → processus (`ss -tlnp`)",
      "**CloudFront** : cache près du visiteur, HTTPS (ACM gratuit), OAC = compartiment privé, TTL, **invalidation** pour rafraîchir"] },

    { id: 'sgbd', page: 2, fam: 'donnees', title: 'SGBD et SQL', lines: [
      "Données persistantes, structurées par un schéma, interreliées, partagées. **ACID** : Atomicité tout ou rien · Cohérence contraintes · Isolation rien d'intermédiaire visible · Durabilité après COMMIT",
      "ANSI/SPARC : **externe** (vues) ↔ indép. logique (ajouter une colonne) ↔ **conceptuel** (schéma) ↔ indép. physique (index, disque) ↔ **interne** (fichiers)",
      "**LDD** create alter drop rename · **LMD** insert update delete · **LID** select · **LCD** grant revoke · **LCT** commit rollback savepoint",
      { head: ['OLTP', 'OLAP'], rows: [['petites transactions, lignes', 'analyses lourdes, colonnes'], ['normalisé : Oracle, RDS', 'étoile, ETL : Redshift']] },
      "1 tiers · client-serveur (mise à jour de chaque poste) · 3 tiers (rôles, même sur 1 machine) · répartie. **RDS** : AWS fait OS, SGBD, correctifs, sauvegardes ; toi schéma, requêtes, droits"] },
    { id: 'oracle', page: 2, fam: 'donnees', title: 'Architecture d\'Oracle', lines: [
      "**Instance** = SGA + processus, disparaît à l'arrêt. **Base** = fichiers. RAC : n instances, 1 base. Multitenant : 1 CDB, n PDB, instance partagée",
      "SGA : **shared pool** (requêtes analysées, dictionnaire), **buffer cache** (blocs), **redo log buffer**. **PGA** : privée, tris",
      { head: ['Processus', 'Rôle'], rows: [['**LGWR**', 'écrit le redo **au COMMIT**'], ['**DBWn**', 'écrit les blocs, **plus tard**'], ['CKPT', 'point de reprise'], ['**SMON**', 'reprise après panne'], ['**PMON**', 'nettoie les sessions mortes'], ['ARCn', 'archive le redo']] },
      "Fichiers indispensables : données `.dbf`, **contrôle**, **redo** (≥ 2 groupes). Autour : spfile, mots de passe, archives",
      "**Tablespace ⊃ segment ⊃ extent ⊃ bloc** (8 Ko). Segment : 1 seul tablespace, plusieurs fichiers possibles. SYSTEM dictionnaire · SYSAUX · UNDO annulation, lecture cohérente · TEMP tris · USERS",
      "**NOMOUNT** (spfile, SGA) → **MOUNT** (contrôle) → **OPEN** (données, redo). IMMEDIATE propre ; ABORT = SMON répare",
      "Vues : USER_ à moi · ALL_ accessible · DBA_ tout · **V$** en direct (`V$SESSION`)"] },
    { id: 'ora', page: 2, fam: 'donnees', title: 'Erreurs ORA', lines: [
      { head: ['Code', 'Cause → remède'], rows: [['**01045**', 'pas de CREATE SESSION'], ['**01031**', 'privilège insuffisant'], ['**01950**', '**aucun quota**, au 1er INSERT (CREATE TABLE passe)'], ['**01536**', 'quota **dépassé**'], ['**28000**', 'compte **verrouillé** → ACCOUNT UNLOCK'], ['**28001**', 'mot de passe **expiré** (28002 bientôt, 28003 trop simple)'], ['01922', 'schéma non vide → DROP USER … CASCADE'], ['01940', 'utilisateur connecté → KILL SESSION'], ['02391', 'trop de sessions (02396 inactif, 02399 durée)'], ['65096', 'à la racine de la CDB → aller dans la PDB']] }] },
    { id: 'privileges', page: 2, fam: 'donnees', title: 'Oracle : comptes, droits, profils', lines: [
      "**Utilisateur = schéma**. À la création : **aucun droit**, même pas se connecter",
      "`CREATE USER u IDENTIFIED BY p DEFAULT TABLESPACE users TEMPORARY TABLESPACE temp QUOTA 10M ON users PROFILE prof;` puis `GRANT CREATE SESSION, CREATE TABLE TO u;`",
      { head: ['', 'Système', 'Objet (ON …)'], rows: [['Ex.', 'CREATE TABLE', 'SELECT ON drh.employe'], ['Transmettre', 'WITH ADMIN OPTION', 'WITH GRANT OPTION'], ['Révocation', '**sans cascade**', '**en cascade**']] },
      "CHEF lit DRH.EMPLOYE après `GRANT SELECT ON employe TO chef` (par DRH) ; insérer = `INSERT` en plus. ANY = tous les schémas, dangereux. EXECUTE = appeler sans droit sur les tables",
      "Rôles : **CONNECT** = CREATE SESSION seul · **RESOURCE** 11g cache UNLIMITED TABLESPACE · **DBA** tout. Modifié = effet immédiat pour tous. **SYSDBA n'est pas un rôle** ; `sqlplus / as sysdba` (groupe dba)",
      "**Profil** : un seul par utilisateur (rôles : plusieurs). DEFAULT : 10 échecs → verrou, 180 jours, 7 de grâce. Limites de ressources ignorées si RESOURCE_LIMIT = FALSE (11g)"] },
    { id: 'nosql', page: 2, fam: 'donnees', title: 'NoSQL', lines: [
      "Né du **coût de répartir** le relationnel : jointures réseau, 2PC (tous attendent). BigTable = plages ; Dynamo = hachage. BASE : cohérence **à terme**",
      "**CAP** : pendant une partition, C (refuse) **ou** A (répond, peut-être périmé) ; « CA » n'existe pas. **PACELC** : sinon, latence ou cohérence",
      { head: ['Famille', 'Pour', 'Ex.'], rows: [['Clé-valeur', 'sessions, cache, panier', 'Redis, Valkey'], ['Documents', 'objet lu entier, dossier', 'MongoDB'], ['Colonnes larges', 'écritures massives, capteurs', 'Cassandra'], ['Graphes', 'relations, fraude', 'Neo4j, Neptune']] },
      "Colonnes larges ≠ stockage en colonnes (Redshift). Choisir : forme, accès, **cohérence**, échelle, équipe. Questions imprévues, transactions multi-tables → **relationnel**. Plusieurs bases = persistance polyglotte"] },
    { id: 'dynamodb', page: 2, fam: 'donnees', title: 'DynamoDB', lines: [
      "Clé de **partition** hachée = où ; clé de **tri** = ordre. Clé non modifiable. Élément **400 Ko** · page 1 Mo · partition 10 Go, 3 000 L/s, 1 000 É/s. Droits = **IAM**. 3 zones",
      { head: ['Lire', 'Il faut', 'Payé'], rows: [['GetItem', 'clé complète', 'l\'élément'], ['Query', '`=` sur partition', 'lu **avant filtre**'], ['Scan', 'rien', '**toute la table**']] },
      "Tri : `= < > BETWEEN begins_with`, **pas contains**. **Lecture** : 1 unité / **4 Ko** forte, **0,5** à terme (défaut). **Écriture** : 1 / **1 Ko**, + 1 par GSI. Transaction **× 2**. Arrondir au-dessus",
      { head: ['', 'LSI', 'GSI'], rows: [['Partition', 'la même', 'une autre'], ['Création', 'avec la table', 'à tout moment'], ['Lecture forte', 'oui', '**non**'], ['Maximum', '5', '20']] },
      "PutItem **écrase** · UpdateItem SET/REMOVE/ADD · **condition** `attribute_not_exists` = vrai verrou · transaction 100 op. · BatchWrite 25, non atomique · TTL : suppression en quelques jours",
      "PartiQL sans `=` sur la partition = Scan ; ni COUNT ni JOIN. Partition chaude : `LitID#Jour`, suffixe. Modéliser d'après les **questions**"] },
    { id: 'pieges2', page: 2, fam: 'aide', title: 'Verso : pièges et calculs résolus', lines: [
      { head: ['Calcul', 'Résultat'], rows: [
        ['Lire 10 Ko, forte', '10/4 → **3** ; à terme **1,5**'],
        ['Query : 100 éléments de 1 Ko', '100/4 = **25** ; à terme 12,5 (filtre ou non)'],
        ['Écrire 2,5 Ko', '**3** ; avec 1 GSI **6** ; en transaction × 2'],
        ['t3.micro, 100 h + 8 Gio', '1,04 + 0,64 = **1,68 $**'],
        ['Sous-réseau /26 chez AWS', '64 − 5 = **59**'],
        ['172.31.0.1 ? 172.32.0.1 ?', 'privée ; publique']] },
      "Allow `s3:*` + Deny `s3:DeleteObject` → supprimer **refusé**. Rien d'écrit → refusé",
      "CloudWatch mesure, CloudTrail trace, CloudFront diffuse. SG ne refuse jamais : pour bannir, **ACL**",
      "COMMIT écrit le **redo**, pas les blocs. MOUNT = contrôle seulement. Base arrêtée : l'instance n'existe plus",
      "**Ouvrir Oracle à un utilisateur** : CREATE USER → CREATE SESSION → CREATE TABLE → QUOTA → GRANT par le propriétaire",
      "**Site muet** : attente longue = groupe de sécurité ; refus immédiat = rien n'écoute sur le port ; 403 = droits S3",
      "**Quelle base ?** Liens et transactions → RDS ; clé connue, gros débit → DynamoDB ; analyse → Redshift ; session → cache",
      "SELECT ne donne pas INSERT. Quota ≠ profil : le quota limite l'espace, le profil les sessions et mots de passe",
      "**Points négatifs** : répondre si chance de juste > p/(1+p). Erreur −0,25 → 20 % · −1/3 → 25 % · −0,5 → 33 % · −1 → 50 %. Deux choix éliminés sur 4 = 50 %"] },
  ];

  /** Index alphabétique : mot → section. Les numéros sont calculés à l'affichage. */
  NF.index = [
    ['ACID', 'sgbd'], ['ACL', 'reseau'], ['AMI', 'aws'], ['appel système', 'noyau'], ['CALMS', 'devops'], ['CAP', 'nosql'], ['cgroups', 'docker'], ['chmod', 'droits'], ['CIDR', 'reseau'], ['CloudFront', 'reseau'], ['CloudTrail', 'aws'], ['CONNECT', 'privileges'], ['copyleft', 'noyau'], ['Deny', 'iam'], ['df -i', 'fichiers'], ['Dockerfile', 'docker'], ['DORA', 'devops'], ['EBS, EFS', 'aws'], ['fork', 'processus'], ['GRANT', 'privileges'], ['GSI, LSI', 'dynamodb'], ['HA, DRS', 'utt'], ['hyperviseur', 'vm'], ['inode', 'fichiers'], ['kill', 'processus'], ['LGWR', 'oracle'], ['liens ln', 'fichiers'], ['MOUNT', 'oracle'], ['Multics', 'dates'], ['NAT', 'reseau'], ['NIST', 'infra'], ['OLAP', 'sgbd'], ['OSI', 'reseau'], ['passwd', 'comptes'], ['PDB', 'oracle'], ['Popek', 'vm'], ['ports', 'reseau'], ['prix', 'ec2'], ['profil', 'privileges'], ['PUE', 'infra'], ['Query, Scan', 'dynamodb'], ['quota', 'ora'], ['rôle IAM', 'iam'], ['rôle Oracle', 'privileges'], ['S3', 'ec2'], ['SGA', 'oracle'], ['Spot', 'ec2'], ['SYSDBA', 'privileges'], ['tablespace', 'oracle'], ['test [ ]', 'shell'], ['umask', 'droits'], ['until', 'shell'], ['user data', 'ec2'], ['useradd', 'comptes'], ['vMotion', 'utt'], ['volume', 'docker'], ['VPC', 'reseau'], ['zombie', 'processus'],
  ];
})(typeof window !== 'undefined' ? window : globalThis);
