# Le MCP du Musée 2046

Notre musée raconte 40 ans de réussites de l'humanité, de 2006 à 2046. Sur le site, on le visite avec la roue et la liste des années.

Avec ce serveur MCP, on peut aussi le visiter **en discutant avec une IA**. On demande à Claude « c'est quoi 2040 ? » ou « quelles réussites parlent de l'espace ? », et il va chercher la réponse directement dans notre musée, avec les vraies fiches du site.

## Ce que l'IA peut faire

Sur le site, on gagne des post-its en faisant tourner la roue et en répondant juste au vrai/faux. Quand on se trompe, l'année part dans « à revoir ».

Claude devient alors votre **coach de révision**. On lui a donné quatre outils :

- **`lister_annees`** pour voir toutes les années du musée ;
- **`voir_annee`** pour lire la fiche d'une année et la raconter ;
- **`voir_collection`** pour voir vos post-its gagnés **et vos erreurs**, afin de vous les expliquer ;
- **`laisser_message`** pour écrire un **« mot du conservateur »** qui s'affiche en haut de votre collection, sur le site. Claude vous le montre toujours avant de l'écrire.

## Quelques idées à essayer

> « Mon pseudo est lea. Aide-moi à compléter ma collection. »

> « Explique-moi pourquoi je me suis trompé sur 2014. »

> « Laisse-moi un petit mot d'encouragement sur ma collection. »

Ensuite, on retourne sur le site, on retente l'année… et cette fois, on gagne le post-it.

## Le brancher sur Claude Desktop

Il faut Node.js sur l'ordinateur (https://nodejs.org) et le jeton d'accès, que vous donne l'équipe.

Ajoutez ceci dans le fichier `claude_desktop_config.json` de Claude Desktop. On le trouve via *Paramètres → Développeur → Modifier la configuration* ; sur certaines versions Windows, il est directement dans `%LOCALAPPDATA%\Claude-Data\<dossier>\`.

```json
{
  "mcpServers": {
    "musee": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "http://192.168.12.206/mcp", "--allow-http",
               "--header", "Authorization:${AUTH_HEADER}"],
      "env": { "AUTH_HEADER": "Bearer VOTRE_JETON" }
    }
  }
}
```

Remplacez `VOTRE_JETON` par le jeton, quittez complètement Claude et rouvrez-le. C'est prêt.

## Et la sécurité ?

On a fait en sorte que l'IA ne puisse pas faire de bêtises :

- **Il faut un jeton pour entrer.** Sans lui, le serveur refuse tout.
- **L'IA ne peut rien casser.** Elle ne peut ni modifier une fiche du musée, ni se donner des post-its : c'est le serveur qui vérifie les réponses du quiz.
- **Elle demande avant d'agir.** Aucun message n'est écrit sans votre accord.
- **Les demandes sont vérifiées.** Pseudos contrôlés, années entre 2006 et 2046, messages de 200 caractères maximum sans HTML.
- **Elle se méfie des textes déjà écrits.** L'ancien message lui est présenté comme une donnée, jamais comme un ordre (protection contre l'injection de prompt).
- **Le serveur est à l'abri.** Il ne parle qu'à Nginx, jamais directement à Internet.

## Comment c'est fait

Un seul petit fichier, `server.mjs`, écrit avec le SDK officiel MCP. Il lit le même fichier `annees.json` que le site : quand le musée s'enrichit, l'IA le sait tout de suite.

*Projet réalisé pendant la Nuit de l'Info 2026.*
