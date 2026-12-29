# NF19, dix-neuf pouces

Site de révision du final de NF19 (UTT) : systèmes, virtualisation, cloud et bases de données.
Le final est un QCM à points négatifs avec une feuille A4 autorisée ; tout le site est construit autour de ces deux contraintes.

**En ligne :** https://lelio88.github.io/nf19-dix-neuf-pouces/

## À quoi ça sert

| Rubrique | Contenu |
| :--- | :--- |
| Accueil | Une baie de serveurs : un chapitre par unité, une diode par question, et la prochaine étape conseillée |
| Campagne | « La nuit de Murphy » : 30 missions scénarisées et doublées pour remettre une salle serveur en route. On mise 1 ou 2 à chaque réponse, comme face aux points négatifs. Des défis s'ajoutent aux questions, et certaines décisions changent la suite |
| Cours | 18 chapitres courts, avec les pièges |
| Questions | 280 questions expliquées. On dit si l'on est sûr ; les erreurs reviennent |
| Calculs | 12 exercices à valeurs aléatoires : umask, CIDR, politiques IAM, erreurs ORA, unités DynamoDB, factures |
| Sujet blanc | 20, 40 ou 80 questions chronométrées, pénalité réglable, note sur 20 |
| Ma feuille | Une feuille A4 recto verso à composer, compléter et imprimer |

Après dix réponses, le site indique s'il vaut mieux répondre ou laisser vide quand on hésite.
La valeur du point négatif et le nombre de questions du vrai final ne sont pas annoncés dans le cours : ce sont des réglages.

## Démarrage rapide

Ouvrir `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.
Les polices viennent de Google Fonts ; hors ligne, des polices du système les remplacent.

## Utilisation

La progression est enregistrée dans le navigateur (`localStorage`), sans compte ni envoi de données.
Dans une séance, les touches `1` à `9` choisissent une réponse.
La feuille d'origine est aussi fournie en PDF : `feuille-a4-nf19.pdf`.
Pour imprimer la sienne : imprimer en recto verso, échelle 100 %, sans marges ni en-têtes.

## Modifier le contenu

Les chapitres sont dans `js/data/`. Dans une question, les bonnes réponses sont **les premières** de la liste `c` (`ok` donne leur nombre, 1 par défaut) ; elles sont mélangées à l'affichage.
Ajouter les nouvelles questions **à la fin** d'un chapitre : leur rang sert d'identifiant à la progression.

```bash
node --test tests/*.test.js
```

Les répliques sont doublées. Après avoir modifié l'histoire (`js/data/campagne.js`), relancer le doublage : il ne refait que les répliques changées. Il faut `edge-tts` (`pip install edge-tts`, le texte des répliques est envoyé au service vocal de Microsoft) et `ffmpeg`.

```bash
node tools/gen-voix.mjs
```

Un mot mal prononcé se corrige dans `_lexique` (`tools/voix.json`) : la graphie part à la synthèse, le texte affiché ne change pas.

Les défis (ligne fautive, étapes à remettre dans l'ordre, tri, matrice) sont dans `js/data/defis.js`, deux par chapitre ; leurs règles sont décrites en tête de `js/engines/defis.js`.

Les tests vérifient les moteurs de calcul, la forme des questions, les liens, les règles et l'histoire du jeu, et que la bonne réponse ne se devine pas à sa longueur.
