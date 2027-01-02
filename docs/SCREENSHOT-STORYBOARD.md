# dsh-dataset-card Screenshot Storyboard

Purpose: Guide real-environment UI captures for the DSH Plugin Market listing (`docs/MARKET-zh.md`, `docs/MARKET-en.md`) without exposing real personal data.

## Existing Verified Assets (Retained)

- `docs/assets/dsh-dataset-card-tool-card-2026-12-13.png` — Real DSH Web UI `dataset_card` tool-result card (synthetic 6-row roster)
- `docs/assets/dsh-dataset-card-flow-v5-light.svg` — Privacy-preserving profiling & Datasheet pipeline diagram
- `docs/social-preview.png` — Repository social preview banner

## Planned Real-Environment Shots (1440×900, Sanitized)

1. **Shot 1 — Bounded Profiling & Redacted PII (`dataset_inspect` + `dataset_pii`)**
   - **Scene**: Run `dataset_inspect` and `dataset_pii` on a synthetic CSV using reserved example domains, showing column types, missingness, redacted PII hits, and SHA-256 digest with zero raw rows echoed.
2. **Shot 2 — 7-Section Datasheet & SARIF Warnings (`dataset_card`)**
   - **Scene**: Display generated 7-section Datasheet Markdown alongside SARIF 2.1.0 warnings for missing license/ethics fields.
3. **Shot 3 — Data-BOM Copyright Audit (`dataset_copyright_audit` + `dataset_attribution_manifest`)**
   - **Scene**: Show offline mixture audit checklist and generated NOTICE / ATTRIBUTION output.
   - **Sanitization checklist**: Synthetic data only (`example.com`, dummy phone numbers); no real PII, local usernames, or tokens visible.
