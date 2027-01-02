# dsh-dataset-card (Dataset Datasheet & Privacy Profiling)

Profile `.csv`, `.tsv`, `.json`, and `.jsonl` research datasets within a bounded row cap, detect pattern-redacted PII risks, and generate 7-section Datasheet cards with SARIF 2.1.0 gap warnings — without ever storing raw rows in outputs or the REP v1 evidence store.

![dsh-dataset-card tool card](assets/dsh-dataset-card-tool-card-2026-12-13.png)

## Who It Is For

- **Pre-release dataset QA**: Check inferred types, missingness, cardinality, and potential PII columns before sharing or publishing data.
- **Structured Datasheet authoring**: Generate 7-section Datasheets (Motivation, Composition, Collection, Preprocessing, Uses, Distribution, Maintenance) with SARIF warnings for missing sections or absent license/ethics statements.
- **Training data copyright & Data-BOM**: Audit single or multi-source training mixtures offline and generate checkable compliance checklists plus NOTICE / ATTRIBUTION manifests.

## Key Tools

- **`dataset_inspect`**: Bounded streaming schema/missingness/cardinality profiling with pattern-redacted PII detection.
- **`dataset_pii`**: Groups redacted PII findings by category and risk level with remediation recommendations.
- **`dataset_card`**: Produces a 7-section Datasheet Markdown card and SARIF 2.1.0 missing-section diagnostics.
- **`dataset_copyright_audit`**: Offline Data-BOM copyright compliance audit and checkable Markdown checklist.
- **`dataset_attribution_manifest`**: Generates structured NOTICE / ATTRIBUTION and OpenRAIL Attachment A manifests.

## Workflow

![dsh-dataset-card privacy-preserving workflow](assets/dsh-dataset-card-flow-v5-light.svg)

## Installation & Configuration

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

See `docs/configuration.md` for row caps, encodings, PII rules, and tool parameter schemas.

## Security Boundary & Compatibility

- **Zero raw rows persisted**: Only redacted summary JSON and the file SHA-256 hash enter outputs or `.research-rep`.
- **Offline & read-only**: Never modifies source datasets and makes zero outbound network calls; heuristic PII checks do not replace formal privacy audits.
- **Compatibility**: DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0.
