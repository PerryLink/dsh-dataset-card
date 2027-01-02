<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-dataset-card: la llamada dataset_card expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y la salida real">

<sub>Tarjeta real del resultado de la herramienta: `dataset_card` genera una tarjeta Datasheet para un listado sintético de seis filas — 6 filas × 6 columnas, riesgo de privacidad high (correo y teléfono son dominios de ejemplo reservados; la evidencia está redactada por patrón), 0 secciones ausentes; en el mismo turno se hicieron primero llamadas reales a `dataset_inspect` (6 filas / 6 columnas, 4 hallazgos de PII) y `dataset_pii` (risk high). Las filas crudas nunca entraron en el almacén de evidencia, solo un artefacto sha256.</sub>

# dsh-dataset-card

Versión actual `0.2.1`.

**Publica el conjunto de datos con una Datasheet — y sabe dónde están los datos personales antes de hacerlo.**

*Perfila CSV/TSV/JSON/JSONL con un límite de filas, marca columnas con PII por nombre y por patrones de valores ya redactados, se niega a guardar las filas crudas como evidencia y exporta una tarjeta estilo Datasheet con avisos de secciones ausentes.*

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,245** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-dataset-card); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Qué hace

- **`dataset_inspect`** — lectura acotada de `.csv`/`.tsv`/`.json`/`.jsonl`: nombres de columna, tipos inferidos, valores ausentes, cardinalidad muestreada y hallazgos de PII a partir de nombres de columna y patrones de valores (email, teléfono, documento nacional, IPv4, columnas de nombre/dirección/fecha de nacimiento/IP). Las declaraciones de licencia y ética son entradas; su ausencia se convierte en un problema.
- **`dataset_pii`** — agrupa los hallazgos redactados por tipo y riesgo y da la siguiente acción (anonimizar, restringir, registrar el consentimiento).
- **`dataset_card`** — tarjeta estilo Datasheet: Motivation, Composition (tabla de columnas), Collection, Preprocessing, Uses, Distribution, Maintenance; las secciones ausentes se listan y se convierten en avisos SARIF.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-light.svg" width="100%" alt="dsh-dataset-card estructura: un conjunto de datos CSV/TSV/JSON/JSONL se lee bajo un límite de bytes y filas, se perfila en tipos de columna, ausencias y PII redactada, se registra como comprobaciones REP con el conjunto de datos conservado solo como artefacto sha256, y se exporta como tarjeta Datasheet y SARIF 2.1.0">
</picture>

*Estructura: leer → perfilar → registrar; `inspection` e `issues[]` son las dos salidas, y solo el análisis se convierte en evidencia — el conjunto de datos en sí queda como un artefacto sha256. Las etiquetas internas del diagrama son los nombres reales de herramientas, campos y comprobaciones, así que la misma imagen sirve para los cinco idiomas.*

## Diseño de privacidad (deliberado)

- **Los valores crudos nunca entran en la salida.** La evidencia de PII se redacta en el nivel de patrón (`***@***.***`, `1**********`, `*****************`).
- **Las filas crudas nunca entran en el almacén de evidencia.** La evidencia REP es el *análisis JSON*; el conjunto de datos se representa solo mediante un artefacto sha256.
- **El escaneo es una muestra, no una auditoría.** Un escaneo limpio no prueba el anonimato; la k-anonimidad, el enlace y los campos de texto libre quedan fuera de alcance.

## Qué no hace

- **Sin pruebas de reidentificación ni de enlace.**
- **Sin conjuntos de datos de imágenes/PDF/corpus de texto** — solo tabulares.
- **Sin Excel/Parquet.** Convierte a CSV primero.
- **Sin control estadístico de divulgación** (generalización, ruido, k-anonimidad).
- **Sin aplicación de licencias.** Registra lo que declaras.

## Comprobaciones

| Código | Gravedad | Significado |
|---|---|---|
| `no_license` | warning | no se declaró ninguna licencia |
| `pii_without_ethics` | error | columnas con PII pero sin declaración de ética/consentimiento |
| `duplicate_columns` | warning | nombres de encabezado duplicados |
| `scan_truncated` | info | se alcanzó el límite de filas (el perfil es una muestra) |
| `no_rows` | warning | hay encabezado pero no filas de datos |
| `no_columns` | error | no se analizó nada |

## Herramientas

### `dataset_inspect`

`{ path, label?, license?, ethics?, persist? }` → `{ ok, inspection, evidenceId?, recordPath? }`.

### `dataset_pii`

`{ inspection }` → `{ ok, summary: { risk, byKind, findings, recommendations } }`.

### `dataset_card`

`{ inspection, title?, description?, creators?, license?, ethics?, doi?, motivation?, composition?, collection?, preprocessing?, uses?, distribution?, maintenance? }` → `{ ok, card, markdown, sarif }`.

### Códigos de error

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_FORMAT` · `PARSE_ERROR` · `STORE_ERROR`

## Compatibilidad e instalación

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.4.0-rc.1`** (verificado 2026-12-18); peer `>=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (probado en `24.22.1`), solo ESM |
| Pares | `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.4`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.4` |
| Dependencias en tiempo de ejecución | **cero** |

```sh
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
dsh --profile <name> --dump-config | grep dsh-dataset-card
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-dataset-card
```

## Configuración

Los límites de filas, las codificaciones admitidas, las reglas de patrones de PII y los parámetros completos de las herramientas están documentados en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad

- Solo lectura sobre el conjunto de datos; escrituras solo bajo `root`.
- Contención mediante `realpath`; las extensiones no admitidas se rechazan antes de leer.
- La instantánea de la evidencia es el análisis JSON; una prueba verifica que el texto del registro no contiene la PII del fixture.
- Los valores solo se usan para coincidencia de patrones; nunca se registran en logs.

## Evaluación

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-dataset-card-tool-card-2026-12-13.png`: la salida real de la herramienta se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; este repositorio no incluye `samples/quickstart`, así que la entrada es la entrada legal mínima construida a partir del esquema de la herramienta y el README, marcada `input_constructed: true` en el spec; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos.

![conjunto de pruebas de dsh-dataset-card: una mockup ilustrativo (salida real renderizada) de los 3 archivos de prueba — 6 pruebas de inspección, el contrato de montaje y 7 pruebas de tiempo de ejecución y herramientas pasan](https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-demo.gif)

*Animado: la salida real de `pnpm test` el 2026-11-21 (3 archivos de prueba). El plugin no tiene CLI, así que su propio conjunto de pruebas es la ejecución — análisis, redacción, el registro REP y la tarjeta Datasheet.*

**14 pruebas**: análisis de CSV entre comillas (comas incrustadas, comillas escapadas, saltos de línea), inferencia de tipos, perfilado de columnas y valores ausentes, detección de PII por nombre de columna y patrón de valores con una aserción de no filtración, problemas de licencia ausente y de PII sin ética, análisis de JSON/TSV, truncado por límite de filas, tiempo de ejecución (validez del registro, evidencia solo de análisis, artefacto de datos sha256), rechazo de rutas de escape/formato no admitido/tamaño excesivo/error de análisis/forma incorrecta, protecciones de las herramientas ante inspecciones malformadas, esquemas de las herramientas, de inspección a PII y a tarjeta de extremo a extremo, ramas de fallo y contrato del paquete.

No se declara ningún benchmark: esto es un perfilador basado en reglas; su corrección son la redacción y las comprobaciones, ambas fijadas por fixtures.

## Limitaciones conocidas (v0.1)

- La detección de PII se basa en patrones; los nombres en columnas de texto libre, las direcciones sin palabras clave y los cuasi-identificadores enlazados pueden pasarse por alto.
- La cardinalidad se muestrea sobre la ventana de escaneo, no sobre el conjunto completo.
- El análisis de CSV asume una fila de encabezado y ningún metadato de tipos.
- La tarjeta nunca verifica las afirmaciones que escribes en ella.

## Licencia

Apache-2.0. Ningún código de terceros en tiempo de ejecución.

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
