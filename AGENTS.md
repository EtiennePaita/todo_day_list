# AGENTS.md

Consignes du projet **todo_day_list**, pour tout agent ou développeur qui y travaille. À lire avant toute modification.

## 1. Produit

Une app web de todo list : on ouvre l'app, on voit **toutes ses tâches**, on en ajoute une en quelques secondes. La plupart des tâches n'ont pas de jour attitré ; la date est une information facultative.

En cas d'arbitrage, l'ordre des priorités est : clarté de la vue d'ensemble, rapidité d'ajout, qualité visuelle, puis richesse fonctionnelle.

### Dans la version 1

- Voir toutes les tâches dans une vue d'ensemble, l'écran d'accueil, composée de deux listes : d'abord les tâches **sans date**, ensuite les tâches **datées**
- Trier la liste datée par date prévue, de la plus proche à la plus lointaine
- Ajouter une tâche : titre obligatoire ; date, priorité et catégorie facultatives
- Cocher, décocher, consulter, modifier et supprimer une tâche
- Ajouter à une tâche une note libre et des sous-tâches
- Donner une priorité (haute, normale, basse) et au plus une catégorie
- Créer, renommer et supprimer des catégories libres, sans liste imposée, chacune avec sa couleur pastel
- Réorganiser les tâches sans date par glisser-déposer
- Reporter automatiquement les tâches datées non terminées
- Exporter les tâches dans un fichier et les réimporter

### Hors périmètre

Comptes, serveur, synchronisation, partage, notifications, tâches récurrentes, thème clair, vue d'un jour précis. Ne rien ajouter de cette liste, ni préparer d'abstraction pour elle, sans demande explicite.

## 2. Règles métier

**Dates**
- Une tâche peut n'avoir aucune date (`date: null`). C'est le cas courant, jamais une erreur ni un état incomplet : ne pas afficher « Sans date » sur chaque ligne, le titre de la liste suffit.
- Une tâche ajoutée depuis la vue d'ensemble n'a pas de date par défaut. La date peut être ajoutée, changée ou retirée à tout moment.
- Quand elle existe, la date est un jour local au format `YYYY-MM-DD`, jamais un horodatage UTC. Ne pas utiliser `toISOString()` pour obtenir un jour.
- On ne peut pas ajouter une tâche à un jour passé, ni en déplacer une vers un jour passé.

**Report automatique**
- Une tâche sans date n'est jamais reportée.
- Toute tâche non terminée dont la date est passée prend la date d'aujourd'hui, même après plusieurs jours d'absence.
- Le report s'exécute au chargement, au retour sur l'onglet et au passage de minuit. L'exécuter deux fois donne le même résultat qu'une fois.
- `originalDate` garde la date choisie par l'utilisateur. L'interface signale discrètement le report, par exemple « Reportée du 28 déc. ». Choisir une nouvelle date met `originalDate` à jour ; retirer la date la remet à `null`.
- Une tâche datée et terminée garde sa date. Si on la décoche depuis un jour passé, elle est reportée à aujourd'hui.

**Les deux listes**
- **Sans date**, en premier : ordre manuel selon `position`, modifiable par glisser-déposer. Une nouvelle tâche s'ajoute en haut.
- **Datées**, en second : tri automatique et permanent par date prévue croissante. Aujourd'hui passe avant demain, demain avant dans trois mois. À date égale, la plus anciennement créée passe devant. Pas de glisser-déposer dans cette liste.
- Le tri se fait sur `date`, donc après report : une tâche reportée compte comme prévue aujourd'hui.
- Ajouter une date déplace la tâche dans la liste datée ; retirer la date la replace en haut de la liste sans date.
- Dans chaque liste, les tâches terminées s'affichent après les autres, de la plus récemment terminée à la plus ancienne.
- La priorité ne trie jamais une liste d'elle-même.

**Suppression**
- Supprimer une tâche est immédiat, avec une action « Annuler » pendant au moins 6 secondes. Pas de fenêtre de confirmation.
- Supprimer une catégorie conserve ses tâches, qui deviennent sans catégorie. Demander confirmation seulement si des tâches l'utilisent, car cette suppression ne s'annule pas.

**Catégories et priorités**
- Une nouvelle catégorie reçoit la couleur la moins utilisée ; l'utilisateur peut en changer.
- Une catégorie se crée dans la popup d'une tâche, en tapant son nom, ou depuis la fenêtre « Catégories ». Un nom déjà pris réutilise la catégorie existante.
- La barre d'ajout propose un titre, une catégorie, puis une date, ces deux dernières facultatives. Après un ajout, la date est remise à zéro et la catégorie reste sélectionnée. La priorité, la note et les sous-tâches s'ajoutent dans la popup de la tâche.
- Dans la barre d'ajout, on choisit une catégorie existante ou « Aucune », sans pouvoir en créer. Le bouton montre l'icône seule pour « Aucune », sinon la pastille et le nom dans la couleur de la catégorie.

**Popup d'une tâche**
- Un clic sur une tâche ouvre une popup où tout se consulte et se modifie. Pas de formulaire dans la liste.
- L'enregistrement est automatique, sans bouton. Les textes passent par `useDraft` : après 400 ms sans frappe, à la sortie du champ et à la fermeture. Une saisie non validée n'est jamais perdue en silence.
- Un titre vide ou une date refusée conserve la valeur précédente et l'explique.
- À l'ouverture, le focus va sur « Fermer », pour ne pas ouvrir le clavier du téléphone. À la fermeture, il revient sur la tâche.
- La note est du texte brut. Seules les adresses `http` et `https` deviennent des liens, affichés sous la note et ouverts dans un nouvel onglet avec `rel="noopener noreferrer"`.

**Sous-tâches**
- Une case à cocher et un titre, rien d'autre. L'ordre se change par glisser-déposer ; une nouvelle s'ajoute à la fin.
- Cocher toutes les sous-tâches ne termine pas la tâche, et terminer la tâche ne coche pas ses sous-tâches.
- La liste principale n'affiche que l'avancement (« 2/5 ») et une icône de note.

**Sauvegarde**
- Le fichier exporté a exactement le format enregistré dans le navigateur : il passe par les mêmes contrôles et migrations.
- Un import dans une app vide est immédiat. Sinon, l'utilisateur choisit entre ajouter ce qui manque et tout remplacer.
- « Ajouter ce qui manque » ne modifie jamais une tâche présente et réutilise les catégories du même nom.
- Un fichier illisible ne change rien et affiche une erreur.

## 3. Modèle de données

```ts
type Priority = 'high' | 'normal' | 'low';

interface Task {
  id: string;                 // crypto.randomUUID()
  title: string;              // sans espaces autour, 1 à 200 caractères
  date: string | null;         // YYYY-MM-DD, jour local, ou aucune date
  originalDate: string | null; // YYYY-MM-DD avant report, null sans date
  priority: Priority;         // 'normal' par défaut
  categoryId: string | null;
  position: number;           // ordre manuel, utilisé seulement sans date
  completedAt: string | null; // horodatage ISO
  createdAt: string;          // horodatage ISO
  note: string;               // texte brut, 5000 caractères au plus, vide par défaut
  subtasks: Subtask[];        // dans l'ordre affiché
}

interface Subtask {
  id: string;
  title: string;              // mêmes règles que le titre d'une tâche
  done: boolean;
}

interface Category {
  id: string;
  name: string;               // unique, sans tenir compte de la casse, 1 à 40 caractères
  color: CategoryColor;       // clé de la palette, voir src/lib/categoryColors.ts
}
```

**Stockage**
- Tout est dans `localStorage`, sous une seule clé, avec un numéro de version : `{ version, tasks, categories }`. Version actuelle : 3 (2 : couleur des catégories ; 3 : note et sous-tâches).
- Seul `src/lib/storage.ts` accède à `localStorage`.
- Valider les données lues avec Zod. Si elles sont illisibles, en garder une copie sous une autre clé et prévenir l'utilisateur ; ne jamais les écraser en silence.
- Tout changement de format incrémente la version et fournit une migration testée.
- Gérer l'échec d'écriture (quota, stockage bloqué) par un message visible.
- Écouter l'événement `storage` pour que deux onglets ouverts restent cohérents.

## 4. Stack

| Besoin | Choix |
| --- | --- |
| Interface | React, Vite, TypeScript en mode `strict` |
| Styles | Tailwind CSS 4, via `@tailwindcss/vite` et `@theme` |
| État | `useReducer` et contexte React |
| Dates | `date-fns`, locale `fr` |
| Validation | Zod |
| Glisser-déposer | `@dnd-kit/core`, `@dnd-kit/sortable` et `@dnd-kit/utilities` |
| Icônes | `lucide-react` |
| Polices | Fontsource, hébergées avec l'app |
| Tests | Vitest, Testing Library |
| Qualité | ESLint, Prettier |

- Gestionnaire de paquets : **npm**. Versionner `package-lock.json`.
- Garder TypeScript en **6.0.x** (`~6.0`) : au 30 décembre 2026, `typescript-eslint` ne prend pas en charge TypeScript 7.
- Garder ESLint en **9.x** : à la même date, `eslint-plugin-jsx-a11y` ne prend pas en charge ESLint 10.
- Node 22.12 ou plus récent.
- Demander avant d'ajouter une dépendance absente de ce tableau ou de ses outils directs.
- L'équipe est sous **Windows** : les scripts npm doivent fonctionner sous PowerShell, donc pas de `rm -rf`, `cp` ni `VAR=x commande`.

## 5. Architecture

```
src/
  app/          composition de l'app, fournisseurs, styles globaux et tokens
  components/   composants d'interface génériques (Dialog, Checkbox, TitleField, SortableList…)
  features/
    tasks/      vue d'ensemble, composants, reducer, tri et logique des tâches
    categories/
    backup/     export et import
  lib/          storage.ts (types et validation des données), dates.ts, utilitaires sans React
  test/         configuration et données de test partagées
```

- La logique métier vit dans des fonctions pures, sans React ni accès direct à l'horloge : la date du jour est un paramètre.
- Les composants affichent et déclenchent des actions ; ils ne contiennent pas de règle métier.
- Une valeur calculable à partir de l'état n'est pas stockée dans l'état.
- Créer une abstraction au deuxième ou troisième usage réel, pas avant.

## 6. Design

Direction : **sombre et feutré**. Un fond profond légèrement teinté de vert, des surfaces proches les unes des autres, une seule lumière chaude qui guide l'œil. L'effet premium vient de l'espace, de la typographie et de la précision des détails, pas de la décoration.

### Couleurs

Définies comme tokens dans `@theme`. Aucune couleur en dur dans les composants.

| Token | Valeur | Usage |
| --- | --- | --- |
| `canvas` | `#12191B` | Fond de page |
| `surface` | `#192225` | Zones de contenu, champs |
| `raised` | `#222E32` | Survol, menus, fenêtres |
| `line` | `#2C3A3F` | Séparateurs décoratifs uniquement |
| `control` | `#6B7D80` | Contours de cases et de champs |
| `text` | `#E6E9E4` | Texte principal |
| `muted` | `#A3B0AF` | Texte secondaire |
| `accent` | `#F2B880` | Action principale, focus, date du jour en tête de page |
| `high` | `#F08F7E` | Priorité haute, erreurs |
| `low` | `#8FB8DE` | Priorité basse |
| `cat-*` | 8 pastels, voir `src/app/index.css` | Repères des catégories uniquement |

- L'accent reste rare : une seule action pleine par écran. Le texte posé dessus utilise `canvas`.
- Ne pas utiliser `control` ni `line` pour du texte : leur contraste est insuffisant.
- La priorité normale n'a aucun marqueur. Haute et basse ont une icône et un libellé accessible, jamais la couleur seule.
- Une catégorie s'affiche avec un point pastel et son nom dans la même couleur, jamais le point seul. Pas de fond coloré.

### Typographie

- Titres : **Bricolage Grotesque**. Texte et contrôles : **Hanken Grotesk**.
- Le titre de la vue (« Toutes les tâches ») est l'élément le plus fort de l'écran : 40 à 56 px sur ordinateur, 32 à 40 px sur mobile.
- Titre de tâche : 17 px. Texte secondaire : 14 px, jamais moins de 13 px. Champs de saisie : au moins 16 px, pour éviter le zoom automatique sur iOS.
- Chiffres à chasse fixe (`tabular-nums`) pour les dates et compteurs.

### Espace et mise en page

- Échelle d'espacement multiple de 4 px.
- Vue d'ensemble : les deux listes côte à côte à partir de 1024 px, sans date à gauche et datées à droite, dans 1120 px au maximum avec 64 px entre elles. En dessous, l'une sous l'autre, sans date en premier.
- Marges latérales : 20 px sur mobile, 48 px ou plus sur ordinateur.
- Au moins 48 px entre les grandes zones, et 56 px de hauteur minimum par tâche.
- Séparer par l'espace d'abord, un trait fin ensuite, une surface en dernier recours. Pas de carte autour de chaque tâche, pas de cartes imbriquées.
- Une ligne montre le titre et les informations utiles ; les actions secondaires se font discrètes, mais restent accessibles au tactile et au clavier.

### Mouvement

- 150 à 250 ms, sur `transform` et `opacity`. Une animation explique un changement : ajout, tâche cochée, déplacement.
- Les déplacements de lignes passent par `src/lib/listMotion.ts` et ne concernent que les actions de l'utilisateur, jamais le report ni les changements venus d'un autre onglet.
- Respecter `prefers-reduced-motion`.

### À éviter

Dégradés décoratifs, halos, effet verre, emojis en guise d'icônes, ombres marquées, noir pur, statistiques ou messages de motivation non demandés.

### Ordinateur et mobile à égalité

- Chaque écran est conçu et vérifié à 375 px et à 1440 px, sans défilement horizontal dès 320 px.
- Mobile : ajout accessible au pouce, cibles tactiles d'au moins 44 × 44 px, zones de sécurité (`safe-area-inset`) respectées, aucune action disponible seulement au survol.
- Ordinateur : ajout et navigation possibles entièrement au clavier.
- Au tactile, le glisser-déposer part d'une poignée dédiée afin de ne pas gêner le défilement.

## 7. États et textes

- Interface en **français** ; code, noms de fichiers et commits en **anglais**.
- Apostrophes typographiques (’) dans les textes affichés.
- Phrases courtes, casse normale, verbes précis : « Ajouter la tâche », pas « Valider ».
- Une même action garde le même nom partout.
- Prévoir pour chaque liste : liste vide, toutes les tâches terminées, titre très long, longue liste, erreur.
- Une erreur dit ce qui s'est passé et quoi faire. Une liste vide invite à ajouter une tâche.

## 8. Accessibilité

Objectif : WCAG 2.2 niveau AA.

- HTML sémantique d'abord : vrais `button`, `input`, `ul`, `label`. ARIA seulement en complément.
- Focus toujours visible, dans la couleur d'accent.
- Le glisser-déposer a un équivalent au clavier et des annonces en français pour les lecteurs d'écran.
- Les ajouts, suppressions et annulations sont annoncés par une zone `aria-live`.
- Après une suppression ou la fermeture d'une fenêtre, le focus revient à un endroit logique.

## 9. Code

- Pas de `any`, pas de `@ts-ignore`, pas d'assertion de type pour masquer une erreur.
- Composants en fonctions et exports nommés. `PascalCase.tsx` pour les composants, `camelCase.ts` pour le reste.
- Un commentaire explique un pourquoi, pas ce que fait le code.
- Ne laisser ni code mort, ni `console.log`, ni TODO sans explication.
- Jamais de `dangerouslySetInnerHTML` avec du contenu saisi par l'utilisateur.

## 10. Tests

À couvrir obligatoirement :
- report automatique : veille, plusieurs jours d'absence, changement de mois et d'année, double exécution, tâche terminée, tâche sans date
- répartition entre les deux listes, y compris après ajout ou retrait d'une date
- tri de la liste datée : aujourd'hui, demain, dates lointaines, égalités, tâches reportées, tâches terminées
- calculs de dates, y compris aux changements d'heure
- reducer : sous-tâches, ajout, ajout et retrait d'une date, modification, suppression, annulation, réorganisation
- stockage : données absentes, corrompues, ancienne version, échec d'écriture
- liens d'une note : ponctuation, doublons, adresses refusées
- composants clés : popup d'une tâche, formulaire d'ajout, ligne de tâche, vue d'ensemble, fenêtre des catégories, export et import

Tester le comportement visible (rôles, libellés), pas l'implémentation. Fixer l'horloge et le fuseau horaire dans les tests de dates. Tout bug corrigé s'accompagne d'un test qui l'aurait détecté.

## 11. Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types et build |
| `npm run typecheck` | Types seuls |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Tests, une seule exécution |

## 12. Façon de travailler

- Avancer par petites étapes livrables et ne modifier que ce que la demande concerne.
- Demander si une règle manque ou se contredit et que le choix change le comportement. Sinon, prendre l'option la plus simple et la signaler.
- Commits au format Conventional Commits, en anglais : `feat: add category filter`. Ne committer ou pousser que sur demande.
- Mettre ce fichier à jour dans le même changement lorsqu'une décision le rend inexact.

### Une tâche est terminée quand

- [ ] `typecheck`, `lint`, `test` et `build` passent
- [ ] le rendu a été regardé à 375 px et à 1440 px
- [ ] le parcours fonctionne au clavier
- [ ] les états vide, long et erreur sont traités
- [ ] ce qui n'a pas pu être vérifié est dit clairement
