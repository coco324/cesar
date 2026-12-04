# Musée 2046

**Nuit de l'Info 2026 · 20ᵉ édition**

Un musée en ligne qui raconte 40 ans de réussites de l'humanité, de **2006 à 2046**. Les années jusqu'en 2026 sont des faits réels. Les années d'après sont un futur imaginé. On visite le musée en faisant tourner une roue du temps, on découvre une fiche par année, et on teste ses connaissances avec un quiz.

---

## Fonctionnalités

| | |
|---|---|
| **Roue du temps** | Une roue infinie (après 2046, on revient à 2006), animée avec GSAP. On la tourne à la molette, avec les flèches du clavier ou en cliquant sur une année. Au chargement, elle tourne seule et lentement en affichant les fiches au passage. |
| **Tirage au hasard** | Un clic sur la lune fait tourner la roue, qui s'arrête sur une année au hasard. Seule une année tirée de cette façon débloque le quiz. |
| **Fiches des années** | Titre, image et description de chaque année, dans un panneau à droite. |
| **Quiz** | Trois types de questions : vrai/faux, choix parmi plusieurs propositions, réponse à écrire. Pendant le quiz, la description est floutée. |
| **Le croupier** | Après chaque réponse, un croupier apparaît en bas à droite : content si c'est juste, moqueur si c'est faux. Il donne l'explication. |
| **Couleurs des années** | Une année devient **verte** après une bonne réponse et **rouge** après une mauvaise, sur la roue et dans la liste. Les couleurs sont gardées dans le navigateur. |
| **Collection** | Onglet qui montre les années déjà visitées (gardées dans le navigateur). |
| **Ma collection** | Post-its gagnés au vrai/faux et années « à revoir », enregistrés sur le serveur avec un pseudo. Affiche aussi le « mot du conservateur » écrit par Claude. |
| **Guide du musée** | Une bulle 💬 en bas à gauche. Ce chatbot **n'utilise pas d'IA** : il cherche dans les fiches (une année, un thème comme « espace » ou « santé », « au hasard »). |
| **Serveur MCP** | Permet à Claude de visiter le musée et de jouer au coach de révision. Voir [mcp/README.md](mcp/README.md). |

## Technologies

- [Vue 3](https://vuejs.org/) + TypeScript
- [Vite](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/) (pas de CSS écrit à la main)
- [GSAP](https://gsap.com/) pour l'animation de la roue

## Lancer le projet

Il faut [Node.js](https://nodejs.org/) 20.19 ou plus (ou 22.12 et plus), à cause de Vite 8.

```bash
npm install       # installer les dépendances
npm run dev       # lancer en local : http://localhost:5173
npm run build     # vérifier les types et construire le site dans dist/
npm run preview   # tester la version construite
```

En local, les appels `/api/...` (collection, etc.) sont envoyés vers le serveur de la VM grâce au proxy de [vite.config.ts](vite.config.ts). Il faut donc être sur le même réseau que la VM. Sans ça, le site marche quand même, mais « Ma collection » reste vide.

## Organisation du code

```
src/
├── App.vue                  # la page : en-tête, liste, roue, détail, guide
├── components/
│   ├── DateWheel.vue        # la roue du temps (GSAP, tirage au hasard)
│   ├── YearList.vue         # la liste des années à gauche
│   ├── YearDetails.vue      # le panneau de détail d'une année + bouton du quiz
│   ├── QuestionCard.vue     # une question du quiz + le croupier
│   ├── CollectionView.vue   # l'onglet « Collection » (années visitées)
│   ├── MaCollection.vue     # le bouton et le panneau « Ma collection » (post-its)
│   └── Chatbot.vue          # le guide du musée
├── composables/
│   ├── useMuseum.ts         # l'état partagé : année choisie, résultats du quiz…
│   └── useCollection.ts     # les échanges avec le serveur de collection
├── data/
│   ├── annees.json          # le contenu du musée : une fiche par année
│   └── index.ts             # charge le JSON et les images
├── models/
│   └── Annee.ts             # la classe Annee
└── assets/
    ├── images/              # une image par année (2006.jpeg, 2007.jpeg…)
    ├── croupier/            # les 4 images du croupier
    └── fonds/               # les images de fond
mcp/                         # le serveur MCP (pour Claude) et l'API /api/collection
```

## Ajouter ou modifier une année

Tout se passe dans [src/data/annees.json](src/data/annees.json) :

```json
{
  "annee": 2040,
  "titre": "Selene-1, première base lunaire habitée en continu",
  "description": "Un équipage international vit sur la Lune toute l'année…",
  "image": "2040.png",
  "questions": [
    { "type": "vrai-faux", "texte": "Selene-1 est installée sur Mars.", "reponse": false, "explication": "Elle est sur la Lune." },
    { "type": "choix", "texte": "Où est installée Selene-1 ?", "propositions": ["Mars", "La Lune", "Titan"], "reponse": 1, "explication": "…" },
    { "type": "texte", "texte": "Sur quel astre est Selene-1 ?", "reponse": ["Lune", "la Lune"], "explication": "…" }
  ]
}
```

- **`image`** : le nom du fichier dans `src/assets/images/`.
- **`vrai-faux`** : `reponse` vaut `true` ou `false`.
- **`choix`** : `reponse` est la position de la bonne proposition, en commençant à 0.
- **`texte`** : `reponse` est la liste des réponses acceptées. Les majuscules, les accents et les espaces ne comptent pas.
- ⚠️ **La première question de chaque année doit être un vrai/faux** : c'est celle que le serveur vérifie pour « Ma collection ».

Une année avec un `titre` vide s'affiche comme « en cours d'installation ».

## Mettre en ligne

Le site tourne sur la VM, derrière Nginx. Après avoir poussé sur GitHub, se connecter à la VM en root, puis :

```bash
cd /opt/cesar && git pull && npm ci && npm run build
cp -r dist/* /var/www/musee/
chmod -R a+rX /var/www/musee
```

Le serveur de collection et le MCP (`mcp/server.mjs`) tournent à part, sur le port 3001 de la VM. Pour le mettre à jour, il faut copier `mcp/server.mjs` dans `/opt/mcp` et le relancer. Nginx lui envoie `/api/collection` et `/mcp`. Le jeton du MCP est seulement sur la VM, jamais dans le dépôt. Ce que fait le MCP est décrit dans [mcp/README.md](mcp/README.md).

## Avant de fusionner une branche

Lancez la vérification des types :

```bash
npx vue-tsc -b --noEmit
```

Un merge peut perdre une ligne sans que `vite build` le signale. C'est arrivé avec `visitedYears`, et la page restait blanche. Cette commande affiche ce genre d'erreur tout de suite.
