/** virtuel.js — Chapitres CM04 et conférence UTT : VM, conteneurs, DevOps, salle serveur. Forme : voir systeme-a.js. */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const add = (...chapters) => { NF.cours = (NF.cours || []).concat(chapters); };

  add({
    id: 'vm', fam: 'virtuel', title: "Machines virtuelles", src: 'CM04',
    lead: "Un hyperviseur, des machines qui se croient seules, et la théorie qui les rend possibles.",
    blocks: [
      { t: 'p', s: "Une **machine virtuelle** reçoit un matériel virtuel et y installe un système complet. L'**hyperviseur** partage le vrai matériel entre elles." },
      { t: 'table', head: ['', 'Type 1 (*bare metal*)', 'Type 2 (hébergé)'], rows: [['Où', "Directement sur le matériel", "Un programme dans un système hôte"], ['Exemples', "ESXi, Hyper-V, Xen, **KVM** (module du noyau Linux)", "VirtualBox, VMware Workstation, Parallels"], ['Usage', "Centres de données, cloud", "Poste de travail, TP"]] },
      { t: 'p', s: "Pourquoi virtualiser : des serveurs physiques occupés à 5-15 % passent à 70-80 % après **consolidation**. Moins de machines, moins d'énergie, déploiement en minutes, isolation des services." },
      { t: 'h', s: "La théorie : Popek et Goldberg (1974)" },
      { t: 'p', s: "Trois exigences : **fidélité** (le programme se comporte comme sur la vraie machine), **isolation** (l'hyperviseur garde le contrôle des ressources), **performance** (la plupart des instructions s'exécutent directement)." },
      { t: 'p', s: "Méthode classique : *trap and emulate*. L'instruction privilégiée de l'invité provoque une interruption, l'hyperviseur la traite. Le x86 avait 17 instructions sensibles qui ne provoquaient rien. Trois réponses :" },
      { t: 'list', items: ["**Traduction binaire** (VMware, 1999) : réécrire ces instructions à la volée.", "**Paravirtualisation** (Xen, 2003) : modifier le système invité.", "**Assistance matérielle** (Intel VT-x, AMD-V, 2005-2006) : un mode racine pour l'hyperviseur."] },
      { t: 'h', s: "Ressources" },
      { t: 'list', items: [
        "Un **vCPU** est du temps de processeur, pas un cœur. Commence à 1 et augmente si besoin : trop de vCPU attendent d'être ordonnancés.",
        "Mémoire : double traduction d'adresses (EPT, NPT). En manque, l'hyperviseur utilise le partage de pages, le **ballon**, la compression, puis la pagination sur disque.",
        "Disque **épais** (réservé d'avance) ou **fin** (grandit à l'usage).",
        "Réseau : **NAT** (la VM sort, on n'y entre que par redirection de port), **pont** (elle a sa propre adresse sur le réseau), **hôte seul** (elle ne parle qu'à l'hôte)."] },
      { t: 'p', s: "**Clone** : copie d'une VM. **Modèle** : VM figée dont on tire des copies (l'AMI d'AWS). **OVF/OVA** : format d'échange. **Migration à chaud** (vMotion) : la VM change d'hôte sans s'arrêter ; il faut un stockage partagé et des processeurs compatibles." },
      { t: 'trap', s: "Un **instantané n'est pas une sauvegarde** : il n'enregistre que les différences et dépend du disque d'origine. Si le disque meurt, l'instantané aussi." },
    ],
    qcm: [
      { q: "Quels hyperviseurs sont de type 1 ?", c: ["VMware ESXi", "Hyper-V", "KVM", "VirtualBox", "VMware Workstation"], ok: 3, why: "VirtualBox et Workstation sont des programmes dans un système hôte : type 2." },
      { q: "Quelles sont les trois exigences de Popek et Goldberg ?", c: ["Fidélité, isolation, performance", "Atomicité, cohérence, isolation", "Disponibilité, intégrité, confidentialité", "Élasticité, mutualisation, mesure"], why: "Article de 1974, avant même le x86." },
      { q: "Pourquoi le x86 d'origine était-il difficile à virtualiser ?", c: ["Certaines instructions sensibles ne provoquent pas d'interruption", "Il ne possédait qu'un seul anneau de privilège, partagé par tous", "Il n'adressait pas assez de mémoire", "Il interdisait de lancer deux systèmes"], why: "17 instructions échappaient au *trap and emulate*, jusqu'à VT-x et AMD-V." },
      { q: "Que fait la paravirtualisation ?", c: ["Elle modifie le système invité pour qu'il coopère", "Elle réécrit les instructions sensibles à la volée", "Elle ajoute un mode au processeur", "Elle émule un processeur entier"], why: "C'est l'approche de Xen. La réécriture à la volée est la traduction binaire de VMware." },
      { q: "Pourquoi un instantané n'est-il pas une sauvegarde ?", c: ["Il dépend du disque d'origine", "Il ne contient pas la mémoire", "Il est effacé au redémarrage", "Il ne peut pas être restauré"], why: "Il enregistre des différences. Une sauvegarde est une copie complète, ailleurs." },
      { q: "Ta VM VirtualBox est en NAT. Comment atteindre son serveur web depuis l'hôte ?", c: ["Par une redirection de port", "Par son adresse IP, directement", "En installant un pare-feu", "C'est impossible en NAT"], why: "En NAT, la VM sort mais n'est pas joignable. En pont, elle a sa propre adresse sur le réseau." },
      { q: "Quelles conditions la migration à chaud demande-t-elle ?", c: ["Un stockage partagé entre les hôtes", "Des processeurs compatibles", "Un arrêt de la VM", "Le même nombre de VM sur chaque hôte"], ok: 2, why: "Seuls la mémoire et l'état d'exécution voyagent ; le disque reste en place." },
      { q: "Une VM peu chargée a 8 vCPU et rame. Que tenter d'abord ?", c: ["Réduire le nombre de vCPU", "Doubler le nombre de vCPU", "Passer le disque en mode épais", "Prendre un instantané"], why: "Plus une VM a de vCPU, plus il est difficile de les ordonnancer ensemble." },
      { q: "À quoi sert le « ballon » mémoire ?", c: ["À récupérer la mémoire qu'un invité n'utilise pas", "À réserver de la mémoire physique à l'hyperviseur", "À chiffrer la mémoire des invités", "À agrandir le disque à la volée"], why: "Un pilote gonfle dans l'invité, qui libère alors ses pages inutiles." },
      { q: "Que contient un modèle (*template*) de VM ?", c: ["Une VM préparée, figée, à copier", "La liste des VM d'un hôte", "La mémoire d'une VM en marche", "Les règles réseau du commutateur virtuel"], why: "L'AMI d'AWS en est l'équivalent." },
      { q: "Quel est l'intérêt économique premier de la virtualisation de serveurs ?", c: ["Consolider des machines peu utilisées", "Accélérer chaque application", "Supprimer les licences système", "Se passer de sauvegardes et de plan de reprise"], why: "De 5-15 % d'occupation à 70-80 %." },
      { q: "Quel hyperviseur est à l'origine de Nitro, celui d'EC2 ?", c: ["KVM", "Hyper-V", "VirtualBox", "ESXi"], why: "Nitro en dérive ; Firecracker, utilisé par Lambda et Fargate, s'appuie aussi sur KVM." },
      { q: "Un disque virtuel « fin » (*thin*) de 100 Go qui contient 20 Go occupe :", c: ["environ 20 Go sur le stockage", "100 Go dès sa création", "20 Go, puis plus rien ne peut s'ajouter", "100 Go compressés en 20"], why: "Il grandit à l'usage. Risque : promettre plus d'espace qu'on n'en a." },
    ],
  });

  add({
    id: 'conteneurs', fam: 'virtuel', title: "Conteneurs et Docker", src: 'CM04, TP04',
    lead: "Un processus isolé, pas une petite machine. Tout le reste en découle.",
    blocks: [
      { t: 'table', head: ['', 'Machine virtuelle', 'Conteneur'], rows: [['Noyau', "Le sien", "Celui de l'hôte, **partagé**"], ['Taille', "Gigaoctets", "Mégaoctets"], ['Démarrage', "Dizaines de secondes", "Moins d'une seconde"], ['Isolation', "Forte, par le matériel", "Plus faible, par le noyau"], ['Système', "N'importe lequel", "Le même noyau que l'hôte"]] },
      { t: 'p', s: "Un conteneur Linux est un processus ordinaire, avec trois mécanismes du noyau :" },
      { t: 'list', items: ["**Espaces de noms** (*namespaces*) : ce qu'il **voit** (processus, réseau, montages, nom d'hôte, utilisateurs).", "**cgroups** : ce qu'il **consomme** (processeur, mémoire). Au-delà de la limite mémoire, il est tué : code **137**.", "**Couches** (*overlay*) : son système de fichiers."] },
      { t: 'p', s: "Il vit tant que son **PID 1** vit. Quand ce processus se termine, le conteneur s'arrête." },
      { t: 'h', s: "Qui fait quoi dans Docker" },
      { t: 'code', s: "client docker → API (docker.sock) → dockerd → containerd → runc → noyau" },
      { t: 'p', s: "Les images viennent d'un **registre** (Docker Hub, Amazon ECR). Formats normalisés par l'**OCI** (2015). Appartenir au groupe `docker` revient à être root." },
      { t: 'h', s: "Image et conteneur" },
      { t: 'p', s: "L'**image** est une pile de couches en lecture seule. Le **conteneur** y ajoute une couche inscriptible, **perdue** quand on le supprime. Pour garder des données : un **volume**." },
      { t: 'code', s: "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./     # change rarement : reste en cache\nRUN npm ci\nCOPY . .                  # change souvent : en dernier\nEXPOSE 3000               # documente, ne publie pas\nUSER node\nCMD [\"node\", \"server.js\"]" },
      { t: 'table', head: ['Commande', 'Effet'], rows: [['`docker build -t app .`', "Construit l'image"], ['`docker run -d -p 8080:3000 app`', "Lance ; port **hôte:conteneur**"], ['`docker ps -a`', "Tous les conteneurs, arrêtés compris"], ['`docker exec -it c sh`', "Ouvre un shell dans un conteneur en marche"], ['`docker stop c`', "SIGTERM, 10 s, SIGKILL"], ['`-v donnees:/var/lib/mysql`', "Monte un volume"], ['`docker compose up -d`', "Lance plusieurs services décrits en YAML"], ['`docker compose down -v`', "Arrête et **efface les volumes**"]] },
      { t: 'trap', s: "`latest` ne veut pas dire « la plus récente » : c'est l'étiquette par défaut quand on n'en donne pas." },
      { t: 'p', s: "À plusieurs machines, il faut un orchestrateur : **Kubernetes** (EKS chez AWS) ou ECS ; Fargate exécute les conteneurs sans serveur à gérer. Kubernetes n'utilise plus Docker comme moteur depuis 2022, mais containerd : les images restent valables." },
    ],
    qcm: [
      { q: "Quelle est la différence essentielle entre une VM et un conteneur ?", c: ["Le conteneur partage le noyau de l'hôte", "Le conteneur a son propre noyau, plus petit", "La VM ne peut pas exécuter Linux", "Le conteneur n'a pas de système de fichiers"], why: "D'où sa légèreté, et une isolation plus faible." },
      { q: "Quel mécanisme limite la mémoire d'un conteneur ?", c: ["Les cgroups", "Les espaces de noms", "Le système overlay", "Le démon containerd"], why: "Espaces de noms : ce qu'il voit. cgroups : ce qu'il consomme." },
      { q: "Un conteneur s'arrête avec le code 137. Que s'est-il sans doute passé ?", c: ["Il a dépassé sa limite de mémoire", "Son port était déjà occupé", "Son image est introuvable dans le registre", "Il a terminé normalement"], why: "137 = 128 + 9 : tué par SIGKILL, le plus souvent par manque de mémoire." },
      { q: "`docker run -p 8080:80 nginx` : comment joindre nginx depuis l'hôte ?", c: ["http://localhost:8080", "http://localhost:80", "http://nginx:8080", "Il faut d'abord EXPOSE 8080"], why: "Ordre : port de l'hôte, puis port du conteneur." },
      { q: "Que fait `EXPOSE 3000` dans un Dockerfile ?", c: ["Il documente le port utilisé", "Il ouvre le port sur l'hôte", "Il ouvre le pare-feu du conteneur", "Il redirige 3000 vers 80"], why: "C'est `-p` qui publie." },
      { q: "On écrit un fichier dans un conteneur, puis `docker rm`, puis `docker run` avec la même image. Le fichier est-il là ?", c: ["Non, la couche inscriptible a disparu", "Oui, il est entré dans l'image", "Oui, si le conteneur a le même nom", "Non, sauf avec `docker stop` avant"], why: "Il faut un volume pour qu'une donnée survive au conteneur." },
      { q: "Pourquoi copier `package.json` avant le reste du code ?", c: ["Pour réutiliser le cache quand seul le code change", "Parce que `npm` exige cet ordre", "Pour réduire le nombre de couches", "Pour empêcher node_modules d'entrer dans l'image"], why: "Une couche modifiée invalide toutes les suivantes. L'exclusion de fichiers, c'est `.dockerignore`." },
      { q: "`docker ps` n'affiche rien, alors qu'un conteneur vient d'être lancé. Que faire ?", c: ["`docker ps -a`, puis `docker logs`", "`docker images`, puis `docker pull`", "Redémarrer la machine hôte", "Relancer avec `-p`"], why: "Son PID 1 s'est terminé : il est arrêté, pas disparu." },
      { q: "Que désigne l'étiquette `latest` ?", c: ["L'étiquette par défaut quand on n'en précise pas", "La version la plus récente, garantie", "La dernière image téléchargée sur cette machine", "Une version de test"], why: "En production, on précise une version." },
      { q: "Dans quel ordre les composants interviennent-ils ?", c: ["docker, dockerd, containerd, runc", "docker, runc, containerd, dockerd", "dockerd, docker, runc, containerd", "containerd, dockerd, docker, runc"], why: "Le client parle à une API ; runc crée les espaces de noms et les cgroups." },
      { q: "Ajouter un utilisateur au groupe `docker` revient à :", c: ["lui donner les pouvoirs de root", "lui permettre seulement de lister les conteneurs", "l'isoler dans un conteneur", "lui créer un espace de noms"], why: "Il peut monter `/` de l'hôte dans un conteneur." },
      { q: "Que supprime `docker compose down -v` que `down` seul conserve ?", c: ["Les volumes, donc les données", "Les images construites par Compose", "Le fichier compose.yaml", "Les réseaux de l'hôte"], why: "À éviter sur une base dont on tient aux données." },
      { q: "Kubernetes a « abandonné Docker » en 2022. Conséquence pour tes images ?", c: ["Aucune, elles suivent la norme OCI", "Il faut les reconstruire avec runc", "Elles ne tournent plus que sur Fargate", "Il faut les convertir en AMI"], why: "Seul le moteur a changé : containerd, qui était déjà sous Docker." },
      { q: "Peut-on lancer un conteneur Windows sur un noyau Linux ?", c: ["Non, le noyau est partagé", "Oui, avec l'option --platform", "Oui, s'il est assez petit", "Non, sauf avec Compose"], why: "Docker Desktop sur Windows ou macOS passe par une VM Linux." },
      { q: "Que devient un conteneur quand son PID 1 se termine ?", c: ["Il s'arrête", "Il redémarre toujours", "Il passe en zombie", "Il attend une connexion"], why: "Un conteneur est un processus isolé : sans processus, plus de conteneur." },
    ],
  });

  add({
    id: 'devops', fam: 'virtuel', title: "DevOps, CI et livraison", src: 'CM04',
    lead: "Une organisation avant d'être un outil. Trois sigles à ne pas confondre.",
    blocks: [
      { t: 'p', s: "Les développeurs veulent changer souvent, les exploitants veulent que rien ne bouge. **DevOps** (Patrick Debois, Gand, 2009) réunit les deux responsabilités dans une même équipe : « qui le construit le fait tourner ». Ce n'est **ni un outil, ni un poste**." },
      { t: 'p', s: "**CALMS** : Culture, Automatisation, *Lean*, Mesure, *Sharing* (partage)." },
      { t: 'h', s: "La chaîne" },
      { t: 'table', head: ['Terme', 'Ce qui est automatique'], rows: [['**Intégration continue** (CI)', "À chaque envoi : construire et tester"], ['**Livraison continue**', "Tout jusqu'à une version prête ; un **humain approuve** la mise en production"], ['**Déploiement continu**', "Tout, mise en production comprise, sans approbation"]] },
      { t: 'p', s: "Exemple avec GitHub Actions : envoi du code, tests, construction de l'image, envoi au registre, déploiement. Le même artefact traverse tous les environnements." },
      { t: 'h', s: "Mesurer : les quatre indicateurs DORA" },
      { t: 'table', head: ['Débit', 'Stabilité'], rows: [["Fréquence de déploiement", "Taux d'échec des changements"], ["Délai entre le code et la production", "Temps de rétablissement du service"]] },
      { t: 'p', s: "Résultat des études : débit et stabilité **vont ensemble**. De petits changements fréquents sont plus faciles à comprendre, à tester et à annuler." },
      { t: 'p', s: "L'**infrastructure as code** (CloudFormation, Terraform) prolonge l'idée : un fichier décrit l'état voulu, on le relit, on le versionne, on le rejoue." },
      { t: 'p', s: "Le Dockerfile ou le pipeline sont des **objets-frontières** (Star et Griesemer, 1989) : deux métiers les lisent différemment et peuvent pourtant coopérer autour." },
    ],
    qcm: [
      { q: "Qu'est-ce qui distingue la livraison continue du déploiement continu ?", c: ["Une approbation humaine avant la production", "La présence de tests automatiques", "L'usage de conteneurs et d'un orchestrateur", "La fréquence des envois de code"], why: "En déploiement continu, tout changement qui passe les tests part en production." },
      { q: "DevOps est d'abord :", c: ["une organisation du travail", "un outil de déploiement", "un poste d'ingénieur", "un langage de configuration"], why: "Les outils aident, mais ne remplacent pas le partage de responsabilité." },
      { q: "Que signifie le S de CALMS ?", c: ["Sharing, le partage", "Security, la sécurité", "Speed, la vitesse", "Serverless, sans serveur"], why: "Culture, Automatisation, Lean, Mesure, Sharing." },
      { q: "Quels indicateurs DORA mesurent la stabilité ?", c: ["Le taux d'échec des changements", "Le temps de rétablissement", "La fréquence de déploiement", "Le délai de mise en production"], ok: 2, why: "Les deux autres mesurent le débit." },
      { q: "Que montrent les études DORA sur la vitesse et la stabilité ?", c: ["Elles progressent ensemble", "Il faut choisir entre les deux", "La stabilité baisse avec les tests", "Elles sont sans rapport"], why: "Les petits changements sont plus sûrs que les gros." },
      { q: "Que fait l'intégration continue ?", c: ["Construire et tester à chaque envoi de code", "Mettre en production à chaque envoi", "Fusionner les branches une fois par version", "Surveiller les serveurs en permanence"], why: "Elle détecte vite une erreur, quand elle est encore petite." },
      { q: "Que décrit un fichier d'infrastructure as code ?", c: ["L'état voulu, qu'un moteur met en place", "La liste des clics faits dans la console", "Les journaux d'une instance", "La facture prévue du mois"], why: "CloudFormation, Terraform. On le versionne dans git comme du code." },
      { q: "À quel événement rattache-t-on la naissance du mot DevOps ?", c: ["Une rencontre organisée à Gand en 2009", "La sortie de Docker en 2013", "Le lancement des premiers services d'AWS en 2006", "La création de git en 2005"], why: "Les premiers *DevOpsDays*, organisés par Patrick Debois." },
      { q: "Pourquoi un Dockerfile peut-il être vu comme un objet-frontière ?", c: ["Deux métiers s'en servent sans l'interpréter pareil", "Il sépare le noyau de l'espace utilisateur", "Il marque la limite entre deux réseaux", "Il isole le conteneur du système de fichiers de son hôte"], why: "Notion de Star et Griesemer (1989) : assez souple pour chacun, assez stable pour tous." },
    ],
  });

  add({
    id: 'utt', fam: 'virtuel', title: "La salle serveur de l'UTT", src: 'Conférence infrastructure virtuelle',
    lead: "Le CM04 en vrai : un cluster VMware, deux salles, et des fonctions à ne pas mélanger.",
    blocks: [
      { t: 'p', s: "En 2010 : trop de machines, peu de place, refroidissement inefficace, une demi-journée pour installer un serveur physique, dont deux heures de manipulations. Après virtualisation : environ **230 serveurs, dont plus de 180 virtuels**, sur **6 hyperviseurs**, dont 3 pour la reprise d'activité." },
      { t: 'h', s: "Vocabulaire VMware" },
      { t: 'table', head: ['Terme', 'Sens'], rows: [['vSphere', "La suite ; **ESXi** est l'hyperviseur (type 1)"], ['vCenter Server', "Le serveur qui administre tous les hyperviseurs"], ['Datastore', "Volume qui contient les VM, formaté en **VMFS** (accès simultané)"], ['`.vmdk`, `.vmx`', "Disque de la VM, description de son matériel virtuel"], ['SAN', "Réseau de stockage, isolé du réseau des VM"]] },
      { t: 'h', s: "Les fonctions" },
      { t: 'table', head: ['Fonction', 'Ce qu\'elle fait', 'Interruption'], rows: [
        ['**vMotion**', "Déplace une VM en marche d'un hyperviseur à l'autre", "Non"],
        ['**Storage vMotion**', "Déplace son disque d'un datastore à l'autre", "Non"],
        ['**DRS**', "Répartit les VM selon la charge (manuel, partiel ou automatique)", "Non"],
        ['**HA**', "Hyperviseur en panne : relance ses VM ailleurs", "**Oui**, le temps du redémarrage"],
        ['**Fault Tolerance**', "Double la VM en temps réel (non utilisé à l'UTT)", "Non"],
        ['**Update Manager**', "Met à jour les hyperviseurs un par un, VM déplacées", "Non"]] },
      { t: 'p', s: "Quatre réseaux logiques : VM, gestion, stockage (iSCSI), vMotion. Chaque lien est doublé." },
      { t: 'p', s: "**PRA** : plan de reprise d'activité. Les données sont copiées vers une salle distante par **réplication synchrone** ; les VM importantes y redémarrent après un sinistre." },
      { t: 'p', s: "Ce qui se virtualise mal : le calcul intensif, un matériel dédié (clé matérielle), les logiciels dont l'éditeur le refuse, les très gros besoins d'entrées-sorties." },
    ],
    qcm: [
      { q: "Un hyperviseur tombe en panne. Quelle fonction relance ses VM sur les autres ?", c: ["HA", "vMotion", "DRS", "Storage vMotion"], why: "Avec une courte interruption : les VM redémarrent. vMotion suppose un hôte encore vivant." },
      { q: "Quelle fonction déplace une VM en marche vers un autre hyperviseur ?", c: ["vMotion", "HA", "Snapshot", "Update Manager"], why: "La mémoire est copiée, puis la VM est suspendue environ une milliseconde." },
      { q: "Que fait DRS ?", c: ["Il équilibre la charge entre hyperviseurs", "Il réplique les données vers une autre salle", "Il double une VM en temps réel", "Il sauvegarde les disques virtuels"], why: "*Distributed Resource Scheduler*, avec trois niveaux d'automatisation." },
      { q: "Quelle différence entre HA et Fault Tolerance ?", c: ["HA redémarre la VM, FT bascule sans coupure", "FT redémarre la VM, HA bascule sans coupure", "HA protège le stockage, FT le réseau", "Ce sont deux noms de la même fonction"], why: "FT fait tourner une copie en permanence, au prix du double de ressources." },
      { q: "Quel est le rôle de vCenter Server ?", c: ["Administrer tous les hyperviseurs d'un seul endroit", "Exécuter les machines virtuelles", "Stocker les disques des VM et leurs instantanés", "Relier la salle à Internet"], why: "Les VM tournent sur ESXi et leurs disques sont sur les datastores." },
      { q: "Qu'est-ce qu'un PRA ?", c: ["Un plan pour reprendre l'activité après un sinistre", "Un protocole de routage entre les réseaux des machines virtuelles", "Un paramètre de répartition des ressources", "Un programme de renouvellement du parc"], why: "Plan de reprise d'activité : à l'UTT, une seconde salle avec données répliquées." },
      { q: "Pourquoi une réplication synchrone plutôt qu'asynchrone ?", c: ["La copie est à jour à chaque instant", "Elle demande un réseau moins rapide", "Elle occupe moins de place", "Elle évite de chiffrer les données"], why: "Il faut en revanche un réseau de stockage assez rapide." },
      { q: "Quel fichier contient le disque d'une VM VMware ?", c: ["Le .vmdk", "Le .vmx", "Le .nvram", "Le .vswp"], why: "`.vmx` décrit le matériel virtuel, `.nvram` le BIOS, `.vswp` la mémoire d'échange." },
      { q: "Quel serveur l'UTT a-t-elle le moins intérêt à virtualiser ?", c: ["Un serveur de calcul intensif", "Un serveur web peu fréquenté", "Un serveur de test", "Un ancien serveur en fin de vie"], why: "Il occupe à lui seul toutes les ressources d'une machine : la mutualisation n'apporte rien." },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
