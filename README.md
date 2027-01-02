# dsh-dataset-card

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Profile research datasets, detect pattern-redacted PII risks, and generate 7-section Datasheet cards without ever storing raw rows in the evidence store.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](package.json)

![dsh-dataset-card real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,245**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-dataset-card)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Run `dataset_inspect` and `dataset_pii` on `./data/sample.csv`, then generate a 7-section Datasheet with `dataset_card`.

## Overview

`dsh-dataset-card` helps researchers inspect tabular and semi-structured datasets (`.csv`, `.tsv`, `.json`, `.jsonl`) before publication or sharing. It profiles schema types, missingness, and cardinality under a strict row cap, flags potential PII columns using column names and redacted value patterns, and renders a 7-section Datasheet-style card with SARIF warnings for missing documentation.

By design, raw data rows never enter tool outputs or the REP v1 evidence store — only redacted summary statistics and the file's SHA-256 artifact digest are recorded.

## Quick Start

Install into your DeepSeek Harness profile:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

Try a first prompt in chat: `Run dataset_inspect and dataset_pii on ./data/sample.csv, then generate a 7-section Datasheet with dataset_card`.

## Core Capabilities

- **Bounded Dataset Profiling (`dataset_inspect`)**: Reads `.csv`, `.tsv`, `.json`, and `.jsonl` files up to a safe row cap, reporting column names, inferred types, missingness, sampled cardinality, and pattern-redacted PII matches (email, phone, national ID, IPv4, name/address/DOB/IP columns).
- **Grouped Privacy Risk Summary (`dataset_pii`)**: Aggregates redacted PII findings by category and risk level and recommends concrete next steps (de-identify, restrict access, or record informed consent).
- **7-Section Datasheet Generator (`dataset_card`)**: Produces a structured Datasheet covering Motivation, Composition (column table), Collection, Preprocessing, Uses, Distribution, and Maintenance, emitting SARIF warnings for any missing sections or absent license/ethics statements.
- **Training Data Copyright Checklist & Data-BOM (`dataset_copyright_audit`, `dataset_attribution_manifest`)**: Audits single or multi-source training mixtures offline with normalized DAG weights, strictest-wins contamination propagation, license-laundering heuristics, `CC-BY-NC` commercial blocking, ShareAlike/OpenRAIL-M flow-down, CN biometric/personality gate (Civil Code Art. 1023), synthetic teacher ToS & GB 45438—2025 labeling checks, TC260-003 sampling thresholds, EU AI Act Art. 53(1)(d) summary generation, and an item-by-item checkable Markdown checklist.

## How It Works

![dsh-dataset-card privacy-preserving workflow](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect` streams the target file within the configured row limit, computes column statistics and file SHA-256, and redacts any matched PII patterns before returning.
2. `dataset_pii` classifies the redacted findings into actionable privacy risk levels.
3. `dataset_card` merges the profile with user-provided documentation metadata into a Datasheet Markdown card and SARIF 2.1.0 warnings; if `dsh-research-core` is mounted, only the analysis JSON and file SHA-256 artifact are stored.

## Commands, Tools & UI

| Tool | Purpose |
| --- | --- |
| `dataset_inspect` | Profiles `.csv`/`.tsv`/`.json`/`.jsonl` schema, missingness, cardinality, and redacted PII patterns |
| `dataset_pii` | Groups redacted PII findings by kind and risk level with concrete remediation actions |
| `dataset_card` | Generates a 7-section Datasheet Markdown card with missing-section SARIF warnings |
| `dataset_copyright_audit` | Audits a single dataset or mixture Data-BOM offline and renders a checkable copyright compliance checklist |
| `dataset_attribution_manifest` | Generates a structured NOTICE / ATTRIBUTION and OpenRAIL Attachment A flow-down manifest |

## Configuration

Row caps, supported encodings, PII pattern rules, and full tool parameters are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **No raw rows in outputs or REP store**: Raw dataset rows are never echoed in tool outputs or persisted to `.research-rep`; only summary analysis JSON and the file SHA-256 hash are stored.
- **Offline & read-only**: Never modifies the source dataset and makes no outbound network requests.
- **Heuristic PII detection**: Pattern and column-name checks surface common PII risks quickly, but do not replace formal institutional privacy review or k-anonymity auditing.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

## Extensions & Advanced Usage

- **Pair with `dsh-dmp` and `dsh-irb`**: Feed the PII risk summary from `dataset_pii` into your Data Management Plan (`dsh-dmp`) and ethics checklist (`dsh-irb`) to ensure sharing levels match de-identification status.

## FAQ

**Does `dataset_inspect` load multi-gigabyte CSV files entirely into memory?**
No. It reads within a bounded row cap so profiling stays fast and safe on large files.

**Why are missing license and ethics statements flagged as issues?**
License and ethics metadata must be explicitly supplied by the researcher; the tool never invents legal or ethical claims on your behalf.

## Ecosystem & Interoperability

`dsh-dataset-card` integrates with `dsh-research-core`, `dsh-dmp`, `dsh-irb`, and `dsh-academic-workbench`. See all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm build
```

Licensed under the [Apache-2.0 License](LICENSE). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
<!-- /automd:footer -->
