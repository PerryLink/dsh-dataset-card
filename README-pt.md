<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-dataset-card: a chamada dataset_card expandida na interface web do DeepSeek Harness, com os argumentos de entrada e a saída real">

<sub>Cartão real do resultado da ferramenta: `dataset_card` gera um cartão Datasheet para uma lista sintética de seis linhas — 6 linhas × 6 colunas, risco de privacidade high (email e telefone são domínios de exemplo reservados; a evidência é redigida por padrão), 0 seções ausentes; no mesmo turno houve primeiro chamadas reais a `dataset_inspect` (6 linhas / 6 colunas, 4 achados de PII) e `dataset_pii` (risk high). As linhas cruas nunca entraram no armazenamento de evidências — apenas um artefato sha256.</sub>

# dsh-dataset-card

Versão atual `0.2.1`.

**Publique o conjunto de dados com uma Datasheet — e saiba onde estão os dados pessoais antes de fazê-lo.**

*Perfila CSV/TSV/JSON/JSONL com um limite de linhas, sinaliza colunas com PII por nome e por padrões de valores já redigidos, recusa-se a armazenar as linhas brutas como evidência e exporta um cartão estilo Datasheet com avisos de seções ausentes.*

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,245** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-dataset-card); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## O que faz

- **`dataset_inspect`** — leitura limitada de `.csv`/`.tsv`/`.json`/`.jsonl`: nomes de coluna, tipos inferidos, ausências, cardinalidade amostrada e achados de PII a partir de nomes de coluna e padrões de valores (email, telefone, documento nacional, IPv4, colunas de nome/endereço/data de nascimento/IP). As declarações de licença e ética são entradas; sua ausência vira um problema.
- **`dataset_pii`** — agrupa os achados redigidos por tipo e risco e indica a próxima ação (anonimizar, restringir, registrar consentimento).
- **`dataset_card`** — cartão estilo Datasheet: Motivation, Composition (tabela de colunas), Collection, Preprocessing, Uses, Distribution, Maintenance; as seções ausentes são listadas e se tornam avisos SARIF.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-light.svg" width="100%" alt="dsh-dataset-card estrutura: um conjunto de dados CSV/TSV/JSON/JSONL é lido sob um limite de bytes e linhas, perfilado em tipos de coluna, ausências e PII redigida, registrado como verificações REP com o conjunto de dados mantido apenas como artefato sha256, e exportado como cartão Datasheet e SARIF 2.1.0">
</picture>

*Estrutura: ler → perfilar → registrar; `inspection` e `issues[]` são as duas saídas, e apenas a análise se torna evidência — o conjunto de dados em si permanece um artefato sha256. Os rótulos internos do diagrama são os nomes reais de ferramentas, campos e verificações, então a mesma imagem serve aos cinco idiomas.*

## Design de privacidade (proposital)

- **Valores brutos nunca entram na saída.** A evidência de PII é redigida no nível do padrão (`***@***.***`, `1**********`, `*****************`).
- **Linhas brutas nunca entram no armazenamento de evidências.** A evidência REP é o *JSON de análise*; o conjunto de dados é representado apenas por um artefato sha256.
- **A varredura é uma amostra, não uma auditoria.** Uma varredura limpa não prova anonimato; k-anonimato, vinculação e campos de texto livre estão fora do escopo.

## O que não faz

- **Sem testes de reidentificação ou vinculação.**
- **Sem conjuntos de dados de imagem/PDF/corpus de texto** — apenas tabulares.
- **Sem Excel/Parquet.** Converta para CSV primeiro.
- **Sem controle estatístico de divulgação** (generalização, ruído, k-anonimato).
- **Sem aplicação de licenças.** Registra o que você declara.

## Verificações

| Código | Gravidade | Significado |
|---|---|---|
| `no_license` | warning | nenhuma licença declarada |
| `pii_without_ethics` | error | colunas com PII mas sem declaração de ética/consentimento |
| `duplicate_columns` | warning | nomes de cabeçalho duplicados |
| `scan_truncated` | info | limite de linhas atingido (o perfil é uma amostra) |
| `no_rows` | warning | cabeçalho mas nenhuma linha de dados |
| `no_columns` | error | nada foi analisado |

## Ferramentas

### `dataset_inspect`

`{ path, label?, license?, ethics?, persist? }` → `{ ok, inspection, evidenceId?, recordPath? }`.

### `dataset_pii`

`{ inspection }` → `{ ok, summary: { risk, byKind, findings, recommendations } }`.

### `dataset_card`

`{ inspection, title?, description?, creators?, license?, ethics?, doi?, motivation?, composition?, collection?, preprocessing?, uses?, distribution?, maintenance? }` → `{ ok, card, markdown, sarif }`.

### Códigos de erro

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_FORMAT` · `PARSE_ERROR` · `STORE_ERROR`

## Compatibilidade e instalação

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.4.0-rc.1`** (verificado em 2026-12-18); peer `>=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (testado em `24.22.1`), apenas ESM |
| Pares | `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.4`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.4` |
| Dependências de execução | **zero** |

```sh
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
dsh --profile <name> --dump-config | grep dsh-dataset-card
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-dataset-card
```

## Configuração

Os limites de linhas, as codificações suportadas, as regras de padrões de PII e os parâmetros completos das ferramentas estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança

- Somente leitura sobre o conjunto de dados; escritas apenas sob `root`.
- Contenção por `realpath`; extensões não suportadas são rejeitadas antes da leitura.
- O snapshot da evidência é o JSON de análise; um teste garante que o texto do registro não contém a PII do fixture.
- Os valores só são usados para correspondência de padrões; nunca são registrados em logs.

## Avaliação

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, `docs/assets/dsh-dataset-card-tool-card-2026-12-13.png`: a saída real da ferramenta foi transformada por `make-session.mjs` numa sessão fixture v4 validada pelo host, renderizada pela interface web do DSH v0.3.0-rc.1 num `DSH_HOME` isolado e capturada com Playwright (2026-12-13; este repositório não inclui `samples/quickstart`, pelo que a entrada é a entrada legal mínima construída a partir do esquema da ferramenta e do README, marcada `input_constructed: true` no spec; pipeline de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em `docs/assets/` para ligações externas.

![conjunto de testes do dsh-dataset-card: uma mockup ilustrativo (saída real renderizada) dos 3 arquivos de teste — 6 testes de inspeção, o contrato de montagem e 7 testes de execução e ferramentas passam](https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-demo.gif)

*Animado: a saída real de `pnpm test` em 2026-11-21 (3 arquivos de teste). O plugin não tem CLI, então seu próprio conjunto de testes é a execução — análise, redação, o registro REP e o cartão Datasheet.*

**14 testes**: análise de CSV com aspas (vírgulas embutidas, aspas escapadas, quebras de linha), inferência de tipos, perfil de colunas e ausências, detecção de PII por nome de coluna e padrão de valores com uma asserção de não vazamento, problemas de licença ausente e de PII sem ética, análise de JSON/TSV, truncamento por limite de linhas, execução (validade do registro, evidência apenas de análise, artefato de dados sha256), rejeição de travessia/formato não suportado/tamanho excessivo/erro de análise/forma incorreta, proteções das ferramentas contra inspeções malformadas, esquemas das ferramentas, de inspeção a PII e a cartão de ponta a ponta, ramos de falha e contrato do pacote.

Nenhum benchmark é declarado: este é um perfilador baseado em regras; sua correção são a redação e as verificações, ambas fixadas por fixtures.

## Limitações conhecidas (v0.1)

- A detecção de PII é baseada em padrões; nomes em colunas de texto livre, endereços sem palavras-chave e quase-identificadores vinculados podem passar despercebidos.
- A cardinalidade é amostrada na janela de varredura, não no conjunto completo.
- A análise de CSV assume uma linha de cabeçalho e nenhum metadado de tipo.
- O cartão nunca verifica as afirmações que você escreve nele.

## Licença

Apache-2.0. Nenhum código de terceiros em tempo de execução.

## Família e agradecimentos

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
