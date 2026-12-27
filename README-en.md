# dsh-dataset-card

[![npm version](https://img.shields.io/npm/v/dsh-dataset-card?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dataset-card)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-dataset-card?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-dataset-card?ref=badge)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

**Dataset documentation for DeepSeek Harness: bounded CSV/TSV/JSON/JSONL profiling (types, missingness, cardinality), redacted PII detection, Datasheet-style cards with gap warnings, Markdown/JSON/SARIF output and REP evidence (stores analysis summaries only).**

<!-- automd:compat -->
> Compatibility: DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0`
<!-- /automd:compat -->

> Community plugin maintained by PerryLink (not affiliated with DeepSeek).

## Quick Start

1. Install in your DSH profile:

```bash
dsh plugin --profile <name> add dsh-dataset-card
```

2. Verify the plugin is mounted:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'perrylink-dataset-card'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'perrylink-dataset-card' -Context 0,4
```

3. Uninstall anytime:

```bash
dsh plugin --profile <name> remove dsh-dataset-card
```

### Try this first after install

> Use dsh-dataset-card to run a quick dry-run check on my current workspace and summarize the results.

### Install from DSH Desktop Marketplace

Browse all PerryLink plugins inside DSH Desktop: **Marketplace -> Sources -> Add Source -> paste** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **-> Select**. Installation still goes through npm identity verification and your confirmation.

## Capabilities

- **Declared Capabilities**: `tools:register`
- **DSH 0.4.0-rc.1 Ready**: Uses Cordis 4.x lifecycle management, cancellation propagation, and strict schema validation.

## Permissions & Security Boundary

- **Declared Capabilities**: `tools:register`
- **Local-First Execution**: Runs inside your local DeepSeek Harness runtime with zero telemetry sent to PerryLink.
- **Compatibility**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`.

## Development & License

```bash
pnpm install
pnpm test
```

Released under the Apache-2.0 License.
