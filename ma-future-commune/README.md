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
pnpm --filter ma-future-commune ingest snapshot/cities.json
DATA_SOURCE=snapshot pnpm build
```

L'ingestion peut être longue et exige un accès réseau. Elle effectue encore de nombreuses requêtes par commune : sa fiabilité et son temps d'exécution à l'échelle nationale ne sont pas établis. Le job GitHub est limité à 360 minutes. En cas d'échec d'une source ou de validation, l'ingestion ne remplace pas l'instantané existant. Pour comparer la couverture avec un export précédent, passer son chemin en deuxième argument : `pnpm --filter ma-future-commune ingest snapshot/cities.json snapshot/previous.json`.

3️⃣ Prévisualiser le site généré dans `ma-future-commune/dist` :

```bash
pnpm start
```

| Variable        | Valeurs              | Défaut                 | Rôle                                                               |
| --------------- | -------------------- | ---------------------- | ------------------------------------------------------------------ |
| `DATA_SOURCE`   | `snapshot` \| `fake` | `fake`                 | Utiliser un instantané ou les données de démonstration locales.    |
| `SNAPSHOT_FILE` | chemin de fichier    | `snapshot/cities.json` | Chemin de l'instantané, relatif au répertoire `ma-future-commune`. |

### Publication sur GitHub Pages

Le workflow `.github/workflows/continuous-delivery.yml` actualise l'instantané chaque mois ou à la demande, le valide et le publie comme fichier d'une préversion GitHub. Le job `deploy` construit ensuite le site sans interroger les API publiques ; les pushs sur `main` utilisent le dernier instantané publié. Avant le premier déploiement, lancez le workflow manuellement pour créer cet instantané. Une actualisation échouée ne publie pas de nouvel instantané et ne déploie pas le site. Le pied de page indique la date d'export, distincte des dates propres aux sources. Activez GitHub Pages dans les paramètres du dépôt avec la source **GitHub Actions**. Le site est servi sous `https://adbayb.github.io/ma-future-commune/` (voir `base` dans `astro.config.ts`).

<br>

## 🏗️ Architecture

Le code suit une architecture hexagonale :

```
src/
├── hexagon/            # Cœur métier, sans entrée/sortie
│   ├── domain/         # Types et règles (taxe foncière, taxe d'aménagement, médianes des terrains…)
│   ├── ports/driver/   # Cas d'usage exposés et leurs DTO
│   ├── ports/driven/   # Contrats des sources de données
│   └── use-cases/      # ListCities, GetCityProfiles
├── adapters/           # API publiques, client HTTP partagé et échantillons
└── startup/            # Routes, vues, compaction Astro et ingestion des instantanés
```

Les adaptateurs ne dépendent du cœur qu'à travers `hexagon/index.ts`. Les routes Astro dans `startup/astro/pages/` fournissent les données aux vues de `startup/astro/views/` et sont déclarées dans `astro.config.ts` (`ROUTES`) plutôt que dans `src/pages/`. Les données absentes d'un instantané validé sont affichées comme indisponibles.

Le traitement partagé des requêtes par commune isole les réponses HTTP 404, journalise les communes concernées et conserve les autres résultats. Les exports partagés Arcep, SNCF et Île-de-France Mobilités restent obligatoires : un fichier absent interrompt l'ingestion. Les autres erreurs non prises en charge par un adaptateur interrompent aussi l'export. La validation nationale refuse une section entièrement absente ou une perte de plus de la moitié de sa couverture par rapport à l'instantané précédent.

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

## ✍️ Contribution

Les contributions sont les bienvenues : voir le [guide de contribution](https://github.com/adbayb/ma-future-commune/blob/main/CONTRIBUTING.md).

<br>

## 📖 Licence

[MIT](https://github.com/adbayb/ma-future-commune/blob/main/LICENSE "Licence MIT")

<br>
