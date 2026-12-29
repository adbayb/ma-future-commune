<br>
<div align="center">
    <img src="https://raw.githubusercontent.com/adbayb/ma-future-commune/main/ma-future-commune/public/favicon.svg" alt="Logo Ma future commune" width="96" height="96">
    <h1>Ma future commune</h1>
    <strong>Un site statique pour comparer les communes françaises et choisir où vivre</strong>
</div>
<br>
<br>

## ✨ Fonctionnalités

Choisissez une commune pour afficher sa fiche :

- **Fiscalité locale** : taux global de taxe foncière (bâti, avec la part de la commune, de l’intercommunalité et des autres collectivités, et non bâti), taxe d'enlèvement des ordures ménagères, taxe d'habitation sur les résidences secondaires, et estimation de la taxe foncière d'une maison.
- **Construire** : prix médian au m² et surface médiane des terrains à bâtir vendus sur trois ans, taux et estimation de la taxe d'aménagement, document d'urbanisme en vigueur (PLU, PLUi, carte communale ou RNU), zone ABC du prêt à taux zéro.
- **Marché immobilier** : prix médians au m² des maisons et appartements, nombre de ventes.
- **Population et logement** : évolution de la population, part de maisons, de propriétaires occupants, de logements vacants, de résidences secondaires et de locations dans le parc social.
- **Revenus et emploi** : niveau de vie médian, taux de pauvreté, taux de chômage.
- **Niveau d'éducation** : répartition de la population par diplôme le plus élevé.
- **Écoles** : nombre d'écoles, de collèges et de lycées ouverts.
- **Services et connectivité** : médecins, pharmacies, crèches, commerces, gares, police et gendarmerie, et part des locaux raccordables à la fibre.
- **Transports** : lignes et stations en service ou en projet en Île-de-France ; ailleurs, trains SNCF programmés dans les horaires publiés. Les autres opérateurs, métros, tramways et projets hors Île-de-France ne sont pas couverts.
- **Sécurité** : crimes et délits enregistrés, en nombre et en taux, dont les cambriolages pour 1 000 logements.
- **Risques** : risques recensés, zone sismique, potentiel radon, retrait-gonflement des argiles et détail des reconnaissances de catastrophe naturelle.
- **Score comparatif** : indice pondéré, expliqué sur une page dédiée, calculé lorsque les données et le nombre de communes comparables sont suffisants.

Le répertoire national n'applique pas de seuil de population. Les données disponibles varient selon les communes et les sources.

Le site est généré à la construction (Astro) : chaque commune a sa page HTML. La recherche utilise un composant React interactif et des scripts d'amélioration progressive. Sans JavaScript, la liste des communes et les informations des fiches restent accessibles. Pour les instantanés, la présentation complète des fiches est chargée progressivement avec JavaScript ; une version HTML simplifiée reste lisible sans JavaScript.

<br>

## 🚀 Utilisation

0️⃣ Installer les dépendances (Node et pnpm indiqués par `devEngines` dans `package.json`) :

```bash
pnpm install
```

1️⃣ Construire le site avec les données de démonstration (hors ligne, rapide) :

```bash
pnpm build
```

2️⃣ Pour produire un instantané national à partir des API publiques, puis construire le site à partir de ce fichier :

```bash
cd ma-future-commune
# Vérification rapide (quelques minutes) de chaque source sur des communes limites
pnpm ingest sample snapshot/sample/cities.json
# Toutes les sources dans un seul processus : chacune écrit snapshot/sources/<source>.json.gz
pnpm ingest sources snapshot/sources
# Ou une seule source, pour déboguer
pnpm ingest source naturalRisks snapshot/sources
# Assemblage des sources en instantané, avec le rapport snapshot/report.md
pnpm ingest assemble snapshot/cities.json snapshot/sources
cd .. && DATA_SOURCE=snapshot pnpm build
```

Lancer `pnpm ingest` sans argument liste les sources. Chaque source est interrogée pour toutes les communes et échoue dès que sa couverture est nulle ou inférieure à la moitié de celle de l'instantané précédent, passé en dernier argument (`snapshot/previous.json`). L'assemblage accepte en troisième argument le répertoire des sources de l'instantané précédent : une source absente y est reprise si elle date de 95 jours au plus, et le rapport la signale (voir la [stratégie de repli](#stratégie-de-repli)). Les données INSEE sont lues depuis les archives CSV nationales de Melodi, téléchargées par tranches reprenables.

Les réponses JSON réussies sont enregistrées dans `http-cache-v1/`, à côté des fichiers de sortie, sous forme compressée et avec écriture atomique. Relancer la même commande réutilise ces réponses pendant 7 jours ; les requêtes échouées sont retentées. Les réponses expirées sont actualisées, les fichiers corrompus sont signalés puis retéléchargés, et une erreur de stockage interrompt explicitement l'ingestion. Les exports texte et binaires sont retéléchargés.

3️⃣ Prévisualiser le site généré dans `ma-future-commune/dist` :

```bash
pnpm start
```

| Variable        | Valeurs              | Défaut                 | Rôle                                                               |
| --------------- | -------------------- | ---------------------- | ------------------------------------------------------------------ |
| `DATA_SOURCE`   | `snapshot` \| `fake` | `fake`                 | Utiliser un instantané ou les données de démonstration locales.    |
| `SNAPSHOT_FILE` | chemin de fichier    | `snapshot/cities.json` | Chemin de l'instantané, relatif au répertoire `ma-future-commune`. |

### Publication sur GitHub Pages

Le workflow `.github/workflows/continuous-delivery.yml` actualise l'instantané chaque mois ou à la demande. Le job `ingest` vérifie d'abord chaque source sur un échantillon, construit le site et estime sa taille nationale, puis interroge toutes les sources en parallèle dans un seul processus (les archives partagées ne sont téléchargées qu'une fois). Le job `publish` assemble, valide et publie l'instantané comme préversion GitHub, avec les fichiers de chaque source et le rapport de couverture en notes. Les échecs sont traités selon la [stratégie de repli](#stratégie-de-repli). Le job `deploy` construit ensuite le site sans interroger les API publiques ; les pushs sur `main` utilisent le dernier instantané publié. Avant le premier déploiement, lancez le workflow manuellement pour créer cet instantané. Le pied de page indique la date d'export, distincte des dates propres aux sources. Activez GitHub Pages dans les paramètres du dépôt avec la source **GitHub Actions**. Le site est servi sous `https://adbayb.github.io/ma-future-commune/` (voir `base` dans `astro.config.ts`).

Le job `ingest` restaure les points de reprise des API et les sauvegarde même après un échec ou un dépassement de délai. Une nouvelle tentative, y compris après une correction du code, réutilise les réponses encore valides. Une suppression du cache GitHub ou un arrêt brutal du runner peut empêcher cette reprise ; ce cache ne remplace pas l'instantané validé publié.

<br>

## 🏗️ Architecture

### Architecture hexagonale

Le code suit une architecture hexagonale : le cœur métier (`hexagon/`) ne dépend de rien, les adaptateurs et les hôtes dépendent de lui.

```mermaid
flowchart LR
    subgraph hosts["hosts/ : composition et points d'entrée"]
        astro["astro/ : routes, vues"]
        snapshot["snapshot/ : ingestion et instantanés"]
        wiring["create-adapters.ts"]
    end

    subgraph adapters["adapters/ : adaptateurs pilotés (driven)"]
        providers["API publiques, groupées par fournisseur"]
        http["http/ : client, reprise, lots, CSV"]
        fake["fake-<role>.ts : échantillons hors ligne, à côté de chaque adaptateur réel"]
    end

    subgraph hexagon["hexagon/ : cœur métier, sans entrée/sortie"]
        driver["ports/driver : cas d'usage exposés"]
        usecases["use-cases/ : ListCities, GetCityProfiles"]
        driven["ports/driven : contrats des sources"]
        domain["domain/ : types et règles"]
    end

    astro --> driver
    snapshot --> driver
    wiring --> providers
    wiring --> fake
    providers --> http
    providers -. implémente .-> driven
    fake -. implémente .-> driven
    usecases -. implémente .-> driver
    usecases --> driven
    usecases --> domain
    driven --> domain
```

Les flèches pleines sont des dépendances de code, les flèches pointillées des implémentations de ports. Les adaptateurs ne dépendent du cœur qu'à travers `hexagon/index.ts`, qui n'expose que les types d'entités, les types de ports et les cas d'usage.

```
src/
├── hexagon/
│   ├── domain/         # Types et règles (taxe foncière, taxe d'aménagement, médianes des terrains…)
│   ├── ports/driver/   # Cas d'usage exposés et leurs DTO
│   ├── ports/driven/   # Contrats des sources de données
│   └── use-cases/      # ListCities, GetCityProfiles
├── adapters/           # Fournisseurs, HTTP partagé (http/), adaptateurs Astro/React et doubles fake-<role>.ts
└── hosts/
    ├── create-adapters.ts  # Composition : adaptateurs réels ou de démonstration
    ├── astro/              # Routes, intégration Astro et commandes de vues
    └── snapshot/           # Format d'instantané et commande d'ingestion (index.ts)
```

Les routes Astro dans `hosts/astro/pages/` fournissent les données aux vues React/Astro de `adapters/astro/` et sont déclarées dans `astro.config.ts` (`ROUTES`) plutôt que dans `src/pages/`. Les données absentes d'un instantané validé sont affichées comme indisponibles.

### Ingestion des données et livraison

Le site ne lit jamais les API publiques à la construction : il est généré à partir d'un instantané national (`cities.json`) publié comme préversion GitHub.

```mermaid
flowchart TD
    push(["push sur main"]) --> integrate["integrate : lint, tests, build"]
    cron(["chaque mois ou manuel"]) --> integrate

    integrate -->|push| release["release : changesets"]
    integrate -->|push| deploy
    integrate -->|mensuel ou manuel| ingest

    subgraph ingest["ingest : un seul job"]
        direction TB
        sample["1. échantillon : chaque source sur des communes limites"] --> smoke["2. build de contrôle et estimation de taille"]
        smoke --> sources["3. toutes les sources en parallèle : une archive .json.gz par source"]
    end

    ingest --> publish["publish : assemblage, validation, build, préversion GitHub"]
    publish --> deploy["deploy : build depuis le dernier instantané, GitHub Pages"]
    ingest -->|échec| notify["notify : issue de suivi"]
    publish -->|échec| notify
    cache[("cache de reprise des réponses API")] <--> ingest
    previous[("instantané précédent")] --> ingest
    previous --> publish
```

- **`integrate`** : vérifications du dépôt, sur chaque push et avant toute ingestion.
- **`ingest`** : l'échantillon échoue vite si une source est cassée ; ensuite `pnpm ingest sources` interroge toutes les sources dans un seul processus (les archives INSEE partagées ne sont téléchargées qu'une fois, chaque hôte garde sa propre limite de débit). Chaque source écrit son fichier dès qu'elle termine ; une source en échec n'arrête pas les autres. Les réponses réussies sont mises en cache (7 jours) et sauvegardées même après un échec ou un dépassement de délai : une nouvelle exécution reprend là où la précédente s'est arrêtée.
- **`publish`** : assemble les sources en instantané (une source absente suit la [stratégie de repli](#stratégie-de-repli)), valide la couverture par rapport à l'instantané précédent, vérifie que le site tient dans la limite de 1 Go de GitHub Pages, puis publie la préversion avec le rapport de couverture.
- **`deploy`** : construit le site depuis le dernier instantané publié, sans appel aux API publiques. Les pushs sur `main` redéploient avec le dernier instantané existant.
- **`notify`** : ouvre ou complète l'issue « Échec de l'actualisation des données ».

Le client HTTP retente les erreurs de connexion et de lecture du corps, ainsi que les statuts HTTP temporaires (408, 425, 429, 500, 502, 503, 504). Les attentes entre tentatives sont plafonnées à 30 secondes. Le traitement partagé des requêtes par commune isole les réponses HTTP 404 et omet les lots dont les tentatives réseau sont épuisées, en journalisant les communes concernées, sans inventer de valeurs nulles. Il ne relance pas un arbre de tentatives pour un lot temporairement indisponible. Après 16 échecs temporaires consécutifs de lots, il interrompt l'export pour ne pas parcourir toutes les communes pendant une panne de source. Les exports partagés Arcep, SNCF et Île-de-France Mobilités restent obligatoires : leur indisponibilité interrompt l'ingestion. Une commune en erreur inattendue (authentification, données mal formées) est journalisée et omise, dans la limite de 1 % des communes (au moins 10) ; au-delà, la source échoue. La validation nationale refuse une section entièrement absente ou une perte de plus de la moitié de sa couverture par rapport à l'instantané précédent.

### Stratégie de repli

Une source en panne ne bloque pas l'actualisation des autres. Les replis s'appliquent dans cet ordre :

1. **Requête** : le client HTTP retente les erreurs temporaires (voir ci-dessus).
2. **Source** : `pnpm ingest sources` relance une source en échec temporaire, jusqu'à 4 tentatives au total, après 2, 4 puis 6 minutes d'attente. Les autres erreurs ne sont pas relancées. La commande `pnpm ingest source` ne fait qu'une tentative à ce niveau.
3. **Instantané précédent** : si le fichier d'une source manque à l'assemblage, `publish` reprend celui du dernier instantané publié, à condition qu'il date de 95 jours au plus (trois actualisations mensuelles manquées).

Un fichier repris garde sa date d'export d'origine et il est republié avec le nouvel instantané. L'âge est toujours calculé depuis cet export d'origine, pas depuis la dernière republication. Le rapport de couverture (résumé du job et notes de la préversion) marque la source `⚠️ précédent`.

La liste des communes n'a pas de repli sur l'instantané précédent. L'instantané assemblé doit aussi passer la validation nationale de couverture, que les sources soient fraîches ou reprises.

| Situation                                                        | Instantané publié           | Site en ligne                               |
| ---------------------------------------------------------------- | --------------------------- | ------------------------------------------- |
| Source en échec, fichier précédent de 95 jours au plus           | Oui, avec la source reprise | Redéployé avec le nouvel instantané         |
| Source en échec, fichier précédent absent ou de plus de 95 jours | Non                         | Inchangé                                    |
| Assemblage, validation ou build de `publish` en échec            | Non                         | Inchangé                                    |
| Échantillon ou build de contrôle en échec dans `ingest`          | Non (`publish` est ignoré)  | Redéployé avec le dernier instantané publié |
| Push sur `main`                                                  | Non (pas d'ingestion)       | Redéployé avec le dernier instantané publié |

Lors du premier lancement, aucun fichier précédent n'existe : toutes les sources doivent réussir. Tout échec d'`ingest` ou de `publish` ouvre ou complète l'issue « Échec de l'actualisation des données », même quand la reprise a permis de publier. L'issue est fermée quand les deux jobs réussissent.

<br>

## 📚 Sources des données

| Donnée                                       | Source                                                                                                                                                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Communes, population, superficie             | [API Découpage administratif](https://geo.api.gouv.fr/decoupage-administratif)                                                                                                                   |
| Taux d'imposition locale                     | [DGFiP, fiscalité locale des particuliers (REI)](https://data.economie.gouv.fr/explore/dataset/fiscalite-locale-des-particuliers/)                                                               |
| Revenus, diplômes, chômage                   | [INSEE, API Melodi](https://portail-api.insee.fr/) (Filosofi, recensement de la population)                                                                                                      |
| Prix immobiliers                             | [Cerema, API DV3F](https://apidf-preprod.cerema.fr/) (issue des DVF)                                                                                                                             |
| Risques, sismicité, radon, catastrophes      | [Géorisques](https://www.georisques.gouv.fr/doc-api)                                                                                                                                             |
| Établissements scolaires                     | [Annuaire de l'éducation](https://data.education.gouv.fr/explore/dataset/fr-en-annuaire-education/)                                                                                              |
| Ventes de terrains à bâtir                   | [DVF géolocalisées (Etalab)](https://files.data.gouv.fr/geo-dvf/)                                                                                                                                |
| Taxe d'aménagement                           | [DGFiP, délibérations de taxe d'aménagement](https://data.economie.gouv.fr/explore/dataset/delta_deliberation_tam_17_01_23/)                                                                     |
| Documents d'urbanisme                        | [Géoportail de l'urbanisme](https://www.geoportail-urbanisme.gouv.fr/)                                                                                                                           |
| Zonage ABC                                   | [Ministère du Logement](https://www.data.gouv.fr/fr/datasets/liste-des-communes-selon-le-zonage-abc/)                                                                                            |
| Fibre optique                                | [Arcep, Ma connexion internet](https://data.arcep.fr/fixe/maconnexioninternet/)                                                                                                                  |
| Équipements, population historique, logement | [INSEE, API Melodi](https://portail-api.insee.fr/) (BPE, recensement de la population)                                                                                                           |
| Délinquance enregistrée                      | [SSMSI](https://www.data.gouv.fr/fr/datasets/bases-statistiques-communale-departementale-et-regionale-de-la-delinquance-enregistree-par-la-police-et-la-gendarmerie-nationales/)                 |
| Lignes et stations en Île-de-France          | [Île-de-France Mobilités : arrêts](https://data.iledefrance-mobilites.fr/explore/dataset/arrets-lignes/) et [projets](https://data.iledefrance-mobilites.fr/explore/dataset/projets_arrets_idf/) |
| Trains SNCF                                  | [Horaires théoriques SNCF](https://www.data.gouv.fr/datasets/horaires-sncf/) et [gares de voyageurs](https://www.data.gouv.fr/datasets/gares-de-voyageurs-1/)                                    |

Ces données sont publiées sous [Licence Ouverte Etalab 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Les montants affichés sont indicatifs.

<br>

## 📝 À faire

### Comparer des communes entre elles

> Retour utilisateur : « J’ajouterais la possibilité de comparer des villes entre elles, quand on recherche dans plusieurs villes cela peut être intéressant. »

Pertinent : le site est un comparateur, les visiteurs présélectionnent plusieurs communes, et les scores par profil (acheteur, investisseur, locataire) existent déjà. Aujourd'hui, la comparaison se fait en ouvrant plusieurs onglets.

**Contrainte** : le site est statique (environ 35 000 pages, pas de serveur). La comparaison s'exécute donc dans le navigateur, et les pages commune ne contiennent aucun JSON réutilisable.

**Première version (périmètre minimal)**

1. **Résumé par commune** : un fichier `ville/<slug>/resume.json` (environ 1 à 2 Ko), généré depuis le `profile` que reçoit déjà `hosts/astro/pages/city.astro`. Il contient :
    - les trois scores par profil et leur couverture ;
    - une dizaine d'indicateurs clés : prix au m², loyer, rendement brut, taxe foncière, niveau de vie médian, chômage, cambriolages, évolution de la population, etc. ;
    - pour chaque indicateur, le sens « meilleur » (plus bas ou plus haut), repris de `lowerIsBetter` dans `hexagon/domain/city-benchmark.ts` pour ne pas dupliquer cette connaissance.
    - Surcoût attendu : environ 50 Mo, très en deçà du budget CI de 900 Mo. Un index global unique est écarté : trop lourd à télécharger.
2. **Page `/comparer/?villes=slug-a,slug-b[,slug-c]`** : page statique unique, adresse partageable, déclarée dans `ROUTES` de `astro.config.ts` (entrée `compare.astro` sous `hosts/astro/pages/`).
3. **Vue de comparaison** : îlot React sous `adapters/astro/react/` qui télécharge uniquement les 2 ou 3 résumés demandés et affiche un tableau (colonnes : communes ; lignes : scores puis indicateurs). La meilleure valeur de chaque ligne est mise en évidence. Les communes s'ajoutent et se retirent avec le composant `CitySearch` existant (3 communes maximum). Sans JavaScript, un message l'indique et renvoie vers les fiches.
4. **Point d'entrée** : un lien « Comparer » à côté du sélecteur de commune de la fiche, vers `/comparer/?villes=<commune courante>`.

**Hors périmètre de la première version** : carte, graphiques, sélection mémorisée (`localStorage`), bouton « comparer » sur chaque carte de liste, comparaison de tous les indicateurs de la fiche (la page renvoie vers chaque fiche pour le détail).

**Contraintes d'architecture** (voir [Architecture hexagonale](#architecture-hexagonale))

- Le format du résumé et sa construction restent dans `adapters/astro/`, sur le modèle de `search-index.ts` ; aucun import de composition depuis les vues.
- Aucune nouvelle entité de domaine : le résumé est une vue des sorties existantes du port `GetCityProfilesPort`.

**Tests**

- Construction du résumé (indicateurs absents, couverture insuffisante, sens « meilleur »).
- Lecture et validation du paramètre `villes` (doublons, slug inconnu, plus de 3 communes).
- Mise en évidence de la meilleure valeur, y compris en cas d'égalité ou de valeur manquante.

**Critères de fin** : `pnpm check` et `pnpm test` verts, taille compressée du site sous le budget CI, et comparaison de 2 à 3 communes utilisable sur mobile.

<br>

## ✍️ Contribution

Les contributions sont les bienvenues : voir le [guide de contribution](https://github.com/adbayb/ma-future-commune/blob/main/CONTRIBUTING.md).

<br>

## 📖 Licence

[MIT](https://github.com/adbayb/ma-future-commune/blob/main/LICENSE "Licence MIT")

<br>
