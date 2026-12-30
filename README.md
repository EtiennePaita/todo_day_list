# todo_day_list

Une app web de todo list, sobre et sombre, qui montre toutes vos tâches d'un coup d'œil : les tâches sans date d'un côté, les tâches datées de l'autre.

Les données restent dans votre navigateur : pas de compte, pas de serveur.

## Fonctionnalités

- **Deux listes :** les tâches sans date, dans l'ordre de votre choix, et les tâches datées, de la plus proche à la plus lointaine
- **Report automatique :** une tâche datée non terminée passe à aujourd'hui
- **Catégories libres**, chacune avec sa couleur, et trois niveaux de priorité
- **Popup par tâche :** note avec liens cliquables, sous-tâches, enregistrement automatique
- **Glisser-déposer** à la souris, au doigt et au clavier
- **Sauvegarde :** export et import des tâches dans un fichier
- **Ordinateur et mobile**, avec une utilisation possible entièrement au clavier

## Prérequis

- [Node.js](https://nodejs.org) 22.12 ou plus récent, sur une version LTS (22, 24 ou 26). npm est inclus.
- [Git](https://git-scm.com)

Pour vérifier votre version :

```sh
node -v
```

## Installer Node.js et Git

### Windows

Dans PowerShell :

```powershell
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Git.Git -e
```

Fermez puis rouvrez le terminal après l'installation.

Si PowerShell affiche « L'exécution de scripts est désactivée sur ce système », utilisez `npm.cmd` à la place de `npm`, ou autorisez les scripts pour votre compte :

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### macOS

Avec [Homebrew](https://brew.sh) :

```sh
brew install node git
```

### Linux

Installez Git avec le gestionnaire de paquets de votre distribution, par exemple sur Debian et Ubuntu :

```sh
sudo apt install git
```

La version de Node.js fournie par la distribution est souvent trop ancienne. Installez plutôt [nvm](https://github.com/nvm-sh/nvm#installing-and-updating), puis :

```sh
nvm install --lts
```

## Lancer l'app

Les commandes sont les mêmes sous Windows, macOS et Linux. Remplacez `VOTRE-COMPTE` par le nom du compte GitHub :

```sh
git clone git@github.com:VOTRE-COMPTE/todo_day_list.git
cd todo_day_list
npm ci
npm run dev
```

Ouvrez ensuite l'adresse affichée, normalement <http://localhost:5173>. `Ctrl+C` arrête l'app.

> Lancez `npm ci` sur chaque machine. Ne copiez pas le dossier `node_modules` d'un système à l'autre : certains paquets dépendent du système.

## Où sont mes tâches ?

Dans le stockage local du navigateur, pour l'adresse utilisée. Elles ne sont donc pas partagées entre navigateurs, appareils ou ports, et disparaissent si vous effacez les données du site.

Le bouton **Sauvegarde** permet de les exporter dans un fichier et de les réimporter ailleurs.

## Commandes

| Commande            | Rôle                                                         |
| ------------------- | ------------------------------------------------------------ |
| `npm run dev`       | Serveur de développement                                     |
| `npm run build`     | Vérification des types et version de production dans `dist/` |
| `npm run preview`   | Aperçu de la version de production                           |
| `npm test`          | Tests                                                        |
| `npm run typecheck` | Vérification des types                                       |
| `npm run lint`      | ESLint                                                       |
| `npm run format`    | Mise en forme avec Prettier                                  |

## Technique

React, TypeScript, Vite et Tailwind CSS, avec dnd kit pour le glisser-déposer, Zod pour valider les données et Vitest pour les tests.

```
src/
  app/          point d'entrée, styles et couleurs
  components/   composants génériques
  features/     tâches, catégories, sauvegarde
  lib/          stockage, dates et utilitaires sans React
  test/         configuration des tests
```

Les règles métier, le design et les conventions de code sont décrits dans [AGENTS.md](AGENTS.md). À lire avant de contribuer.
