# dsh-dataset-card

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Profile research datasets, detect pattern-redacted PII risks, and generate 7-section Datasheet cards without ever storing raw rows in the evidence store.**

- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0

![dsh-dataset-card real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

## Overview

`dsh-dataset-card` helps researchers inspect tabular and semi-structured datasets (`.csv`, `.tsv`, `.json`, `.jsonl`) before publication or sharing. It profiles schema types, missingness, and cardinality under a strict row cap, flags potential PII columns using column names and redacted value patterns, and renders a 7-section Datasheet-style card with SARIF warnings for missing documentation.

Raw data rows never enter tool outputs or the REP v1 evidence store — only redacted summary statistics and the file's SHA-256 artifact digest are recorded.

## Quick Start

Install into your DeepSeek Harness profile:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

Try a first prompt in chat: `Run dataset_inspect and dataset_pii on ./data/sample.csv, then generate a 7-section Datasheet with dataset_card`.

## Core Capabilities

- **Bounded Dataset Profiling (`dataset_inspect`)**: Reads `.csv`, `.tsv`, `.json`, and `.jsonl` files up to a safe row cap, reporting column names, inferred types, missingness, sampled cardinality, and pattern-redacted PII matches (email, phone, national ID, IPv4, name/address/DOB/IP columns).
- **Grouped Privacy Risk Summary (`dataset_pii`)**: Aggregates redacted PII findings by category and risk level and recommends concrete next steps (de-identify, restrict access, or record informed consent).
- **7-Section Datasheet Generator (`dataset_card`)**: Produces a structured Datasheet covering Motivation, Composition, Collection, Preprocessing, Uses, Distribution, and Maintenance, emitting SARIF warnings for missing sections or absent license/ethics statements.
- **Training Data Copyright Checklist & Data-BOM (`dataset_copyright_audit`, `dataset_attribution_manifest`)**: Audits single or multi-source training mixtures offline with normalized DAG weights, strictest-wins propagation, license-laundering heuristics, `CC-BY-NC` commercial blocking, ShareAlike/OpenRAIL-M flow-down, CN biometric/personality gate (Civil Code Art. 1023), synthetic teacher ToS & GB 45438—2025 labeling checks, TC260-003 sampling thresholds, EU AI Act Art. 53(1)(d) summary generation, and an item-by-item checkable Markdown checklist.

## How It Works

![dsh-dataset-card privacy-preserving workflow](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect` streams the target file within the configured row limit, computes column statistics and file SHA-256, and redacts matched PII patterns before returning.
2. `dataset_pii` classifies redacted findings into actionable privacy risk levels.
3. `dataset_card` merges the profile with user-supplied documentation metadata into a Datasheet Markdown card and SARIF 2.1.0 warnings; with `dsh-research-core`, only summary JSON and the file SHA-256 artifact are stored.

## Commands, Tools & UI

| Tool | Purpose |
| :--- | :--- |
| `dataset_inspect` | Profiles `.csv`/`.tsv`/`.json`/`.jsonl` schema, missingness, cardinality, and redacted PII patterns |
| `dataset_pii` | Groups redacted PII findings by kind and risk level with concrete remediation actions |
| `dataset_card` | Generates a 7-section Datasheet Markdown card with missing-section SARIF warnings |
| `dataset_copyright_audit` | Audits a single dataset or mixture Data-BOM offline and renders a checkable copyright compliance checklist |
| `dataset_attribution_manifest` | Generates a structured NOTICE / ATTRIBUTION and OpenRAIL Attachment A flow-down manifest |

## Configuration

Row caps, supported encodings, PII pattern rules, and full tool parameters are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **No raw rows in outputs or REP store**: Raw dataset rows are never echoed or persisted to `.research-rep`; only summary JSON and file SHA-256 are stored.
- **Offline & read-only**: Never modifies the source dataset and makes no outbound network requests.
- **Heuristic PII detection**: Pattern and column-name checks surface common PII risks quickly but do not replace formal institutional privacy review or k-anonymity auditing.

## Compatibility

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0.

## Extensions & Advanced Usage

- **Pair with `dsh-dmp` and `dsh-irb`**: Feed the PII risk summary from `dataset_pii` into your Data Management Plan (`dsh-dmp`) and ethics checklist (`dsh-irb`) so sharing levels match de-identification status.

## FAQ

- **Does `dataset_inspect` load multi-gigabyte CSV files entirely into memory?** No. It reads within a bounded row cap so profiling stays fast and safe.
- **Why are missing license and ethics statements flagged as issues?** Researchers must explicitly supply license and ethics metadata; the tool never invents legal or ethical claims.

## Ecosystem & Interoperability

`dsh-dataset-card` integrates with `dsh-research-core`, `dsh-dmp`, `dsh-irb`, and `dsh-academic-workbench`. See [docs/family.md](docs/family.md) for all plugins.

## Development & License

```bash
pnpm install
pnpm test
pnpm build
```

Licensed under the [Apache-2.0 License](LICENSE). Community plugin, not affiliated with DeepSeek.
