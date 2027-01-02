# dsh-dataset-card

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Profilez vos jeux de données, détectez les risques PII masqués par motif et générez des fiches Datasheet en 7 sections sans jamais stocker de lignes brutes.**

- **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC de `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0

![Carte outil dsh-dataset-card](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

## Vue d'ensemble

`dsh-dataset-card` aide les chercheurs à inspecter leurs fichiers `.csv`, `.tsv`, `.json` et `.jsonl` avant publication. Il analyse types, valeurs manquantes et cardinalité sous plafond strict de lignes, signale les colonnes PII potentielles à l'aide de motifs masqués et produit une Datasheet en 7 sections accompagnée d'avertissements SARIF.

Par conception, aucune ligne brute n'apparaît dans les sorties ni dans le magasin de preuves REP v1 — seuls les résumés statistiques masqués et l'empreinte SHA-256 du fichier sont enregistrés.

## Démarrage rapide

Installez le plugin dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

Exemple de requête : exécutez `dataset_inspect` et `dataset_pii` sur `./data/sample.csv`, puis générez une Datasheet en 7 sections avec `dataset_card`.

## Capacités principales

- **Profilage borné (`dataset_inspect`)** : Lit `.csv`, `.tsv`, `.json`, `.jsonl` jusqu'au plafond de lignes configuré et signale colonnes, types, valeurs manquantes, cardinalité et correspondances PII masquées.
- **Synthèse des risques vie privée (`dataset_pii`)** : Regroupe les constats PII masqués par catégorie et niveau de risque avec recommandations concrètes.
- **Générateur de Datasheet en 7 sections (`dataset_card`)** : Produit Motivation, Composition, Collection, Preprocessing, Uses, Distribution et Maintenance, avec avertissements SARIF pour tout champ ou licence/éthique manquant.
- **Audit droit d'auteur & Data-BOM (`dataset_copyright_audit`, `dataset_attribution_manifest`)** : Audite hors ligne la conformité de licences d'un ou plusieurs jeux d'entraînement et génère une checklist vérifiable ainsi que les manifestes NOTICE / ATTRIBUTION.

## Fonctionnement

![Workflow respectueux de la vie privée dsh-dataset-card](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect` lit le fichier en flux dans la limite de lignes, calcule statistiques et SHA-256, et masque les motifs PII.
2. `dataset_pii` classe les constats masqués par niveau de risque.
3. `dataset_card` fusionne le profil et vos métadonnées en fiche Datasheet Markdown + SARIF 2.1.0 ; seul le JSON de synthèse et le SHA-256 sont stockés en REP v1.

## Commandes, outils et interface

| Outil | Rôle |
| :--- | :--- |
| `dataset_inspect` | Profile schéma, valeurs manquantes, cardinalité et motifs PII masqués (`.csv`/`.tsv`/`.json`/`.jsonl`) |
| `dataset_pii` | Regroupe les constats PII masqués par type et niveau de risque |
| `dataset_card` | Génère une fiche Datasheet Markdown en 7 sections avec avertissements SARIF |
| `dataset_copyright_audit` | Audite hors ligne un jeu de données ou un Data-BOM mixte et génère une checklist de conformité |
| `dataset_attribution_manifest` | Génère un manifeste structuré NOTICE / ATTRIBUTION et OpenRAIL Attachment A |

## Configuration

Plafonds de lignes, encodages pris en charge, règles PII et paramètres complets sont détaillés dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Aucune ligne brute stockée** : Ni les sorties ni `.research-rep` ne reçoivent de lignes brutes ; seuls le JSON de synthèse et le SHA-256 sont conservés.
- **Hors ligne et lecture seule** : Ne modifie jamais le fichier source et n'émet aucune requête réseau.
- **Détection PII heuristique** : Accélère le repérage des risques courants mais ne remplace pas une revue institutionnelle de confidentialité ni un audit de k-anonymat.

## Compatibilité

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC de `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0.

## Extensions et utilisation avancée

- **Avec `dsh-dmp` et `dsh-irb`** : Alimentez votre plan de gestion de données (`dsh-dmp`) et votre grille éthique (`dsh-irb`) à partir de `dataset_pii`.

## FAQ

- **`dataset_inspect` charge-t-il des CSV de plusieurs gigaoctets en mémoire ?** Non, il lit en flux jusqu'à un plafond strict de lignes.
- **Pourquoi l'absence de licence ou de déclaration éthique est-elle signalée ?** Ces informations doivent être fournies explicitement par le chercheur et ne sont jamais inventées.

## Écosystème et interopérabilité

S'intègre avec `dsh-research-core`, `dsh-dmp`, `dsh-irb` et `dsh-academic-workbench`. Voir [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm test
pnpm build
```

Licence [Apache-2.0](LICENSE). Plugin communautaire, non affilié à DeepSeek.
