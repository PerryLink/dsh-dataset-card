<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-tool-card-2026-12-13.png" width="100%" alt="dsh-dataset-card 真实工具结果卡片：DeepSeek Harness Web UI 中 dataset_card 工具调用展开后的输入参数与真实输出">

<sub>真实工具结果卡片：`dataset_card` 为 6 行合成花名册生成 Datasheet 卡片 —— 6 行 6 列、隐私风险 high（邮件与电话是保留示例域，证据已按模式脱敏）、缺失小节 0 个；同一轮先真实调用了 `dataset_inspect`（6 行 6 列 / 4 条 PII 发现）与 `dataset_pii`（risk high）。原始行没有进入证据存储，只保留 sha256 工件。</sub>

# dsh-dataset-card

当前版本 `0.1.12`。

**发布数据集时附上一份 Datasheet——并在发布前搞清楚个人数据在哪里。**

*在行数上限内对 CSV/TSV/JSON/JSONL 做画像，按列名和脱敏后的值模式标记疑似 PII 的列，拒绝把原始行存为证据，并导出带缺失章节警告的 Datasheet 风格卡片。*

[English](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## 它做什么

- **`dataset_inspect`** — 有界读取 `.csv`/`.tsv`/`.json`/`.jsonl`：列名、推断类型、缺失情况、抽样基数，以及基于列名和值模式的 PII 发现（email、电话、身份证号、IPv4、姓名/地址/出生日期/IP 列）。许可证与伦理声明是输入项；缺失会变成一个问题项。
- **`dataset_pii`** — 按种类和风险对脱敏后的发现分组，并给出下一步动作（去标识化、限制访问、记录同意）。
- **`dataset_card`** — Datasheet 风格卡片：Motivation、Composition（列表格）、Collection、Preprocessing、Uses、Distribution、Maintenance；缺失的章节会被列出，并转为 SARIF 警告。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-light.svg" width="100%" alt="dsh-dataset-card 结构图：CSV/TSV/JSON/JSONL 数据集在字节与行数上限内读入，画像出列类型、缺失情况与脱敏后的 PII，记入 REP 检查，数据集本身只保留为 sha256 artifact，再导出 Datasheet 卡片与 SARIF 2.1.0">
</picture>

*结构：读取 → 画像 → 记录；`inspection` 与 `issues[]` 是两条输出，只有分析结果成为证据——数据集本身只是一个 sha256 artifact。图内只有工具名、字段名与检查名，五语共用同一张结构图。*

## 隐私设计（有意为之）

- **原始值绝不进入输出。** PII 证据在模式层面脱敏（`***@***.***`、`1**********`、`*****************`）。
- **原始行绝不进入证据库。** REP 证据是*分析 JSON*；数据集只以一个 sha256 artifact 表示。
- **扫描是抽样，不是审计。** 扫描干净不等于证明已匿名；k-匿名、关联和自由文本字段不在范围内。

## 它不做什么

- **不做再识别或关联测试。**
- **不支持图像/PDF/文本语料数据集**——仅表格数据。
- **不支持 Excel/Parquet。** 请先转换为 CSV。
- **不做统计披露控制**（泛化、加噪、k-匿名）。
- **不强制执行许可证。** 只记录你声明的内容。

## 检查项

| 代码 | 严重级别 | 含义 |
|---|---|---|
| `no_license` | warning | 未声明许可证 |
| `pii_without_ethics` | error | 存在疑似 PII 列，但没有伦理/知情同意声明 |
| `duplicate_columns` | warning | 表头名称重复 |
| `scan_truncated` | info | 达到行数上限（画像结果是抽样） |
| `no_rows` | warning | 有表头但没有数据行 |
| `no_columns` | error | 未解析出任何内容 |

## 工具

### `dataset_inspect`

`{ path, label?, license?, ethics?, persist? }` → `{ ok, inspection, evidenceId?, recordPath? }`.

### `dataset_pii`

`{ inspection }` → `{ ok, summary: { risk, byKind, findings, recommendations } }`.

### `dataset_card`

`{ inspection, title?, description?, creators?, license?, ethics?, doi?, motivation?, composition?, collection?, preprocessing?, uses?, distribution?, maintenance? }` → `{ ok, card, markdown, sarif }`.

### 错误码

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_FORMAT` · `PARSE_ERROR` · `STORE_ERROR`

## 兼容性与安装

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.1`**（2026-12-12 实测）；peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0`（实测 `24.22.1`），仅 ESM |
| Peer 依赖 | `@perrylink/dsh-research-core ^0.1.0`、`@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.4`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.4` |
| 运行时依赖 | **零** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-dataset-card
dsh --profile <name> --dump-config | grep dsh-dataset-card
```

## 配置

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | `false` 时不挂载任何内容 |
| `root` | `.dataset-card` | 存储/记录根目录 |
| `workspaceRoot` | `process.cwd()` | 数据集路径必须解析到该目录内 |
| `maxBytes` | `20971520` | 文件上限（超限即失败，绝不截断） |
| `maxRows` | `10000` | 用于画像的扫描行数 |
| `persist` | `true` | 把分析结果（而非原始行）存为 REP 证据 |

## 安全边界

- 对数据集只读；只在 `root` 下写入。
- `realpath` 包含性校验；不支持的扩展名在读取前就被拒绝。
- 证据快照是分析 JSON；有测试断言记录文本不包含 fixture 中的 PII。
- 值只用于模式匹配，绝不写入日志。

## 评测

README 的 hero 已换成**真实工具结果截图** `docs/assets/dsh-dataset-card-tool-card-2026-12-13.png`：工具的真实输出经 `make-session.mjs` 构造成宿主编校验通过的 v4 会话 fixture，再由隔离 `DSH_HOME` 中的 DSH v0.3.0-rc.1 Web UI 渲染并用 Playwright 截图（2026-12-13；本仓无 `samples/quickstart`，输入是按工具 schema/README 构造的最小合法输入，spec 中标注 `input_constructed: true`；采集管线见 [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)）。程序生成的旧 hero、流程图与演示图保留在 `docs/assets/` 供外链使用。

![dsh-dataset-card 测试套件：3 个测试文件的真实运行——6 项画像测试、挂载契约与 7 项运行时和工具测试全部通过](https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-demo.gif)

*示意渲染（Illustrative mockup）：由真实命令输出渲染的示意帧，不是真实截图。*

*动图是 2026-11-21 真实 `pnpm test` 的输出（3 个测试文件）。该插件没有 CLI，因此用它自己的测试套件作为一次真实运行——解析、脱敏、REP 记录与 Datasheet 卡片。*

**14 个测试**：带引号的 CSV 解析（内嵌逗号、转义引号、换行）、类型推断、列画像与缺失情况、按列名和值模式检测 PII 并断言不泄漏、缺许可证与有 PII 却无伦理声明的问题、JSON/TSV 解析、行数上限截断、运行时（记录有效性、仅含分析结果的证据、sha256 数据 artifact）、路径穿越/不支持的格式/超大文件/解析错误/形状不符的拒绝、畸形 inspection 的工具防护、工具 schema、inspect→pii→card 端到端、失败分支、包契约。

不宣称任何基准成绩：这是基于规则的画像工具；其正确性在于脱敏和检查项，二者都由 fixture 固定。

## 已知限制（v0.1）

- PII 检测基于模式；自由文本列中的姓名、没有关键词的地址，以及可关联的准标识符都可能漏检。
- 基数是在扫描窗口内抽样得到的，不是整个数据集。
- CSV 解析假定只有一行表头，且没有类型元数据。
- 卡片从不核验你写进去的声明。

## 许可

Apache-2.0。运行时零第三方代码。

## 家族与致谢

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 已冻结 — 见仓库 README |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
