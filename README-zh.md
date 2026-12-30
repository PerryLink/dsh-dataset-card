# dsh-dataset-card

**对科研数据集执行有界画像、脱敏 PII 隐私风险扫描，并生成七段式 Datasheet 数据集卡片——原始数据行绝不进入输出或证据库。**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

[English](README-en.md)

![dsh-dataset-card 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,245**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-dataset-card)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-dataset-card` 帮助研究者在公开发布或共享数据集（`.csv`、`.tsv`、`.json`、`.jsonl`）前完成结构画像与隐私自查。它在严格行数上限内统计字段类型、缺失率与基数，结合列名与脱敏正则识别潜在个人敏感信息（PII），并生成标准七段式 Datasheet 数据集卡片与缺失章节 SARIF 告警。

按设计原则，原始数据行绝不写入工具返回结果或 REP v1 证据库，仅记录脱敏后的分析摘要 JSON 与文件 SHA-256 哈希。

## 快速上手

在 DeepSeek Harness 配置中安装该插件：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

安装后在对话中直接试一句：`用 dataset_inspect 和 dataset_pii 扫描 ./data/sample.csv 的字段画像与脱敏隐私风险，再用 dataset_card 生成七段式数据集说明卡`。

## 核心能力

- **有界数据集画像（`dataset_inspect`）**：在安全行数上限内读取 `.csv`/`.tsv`/`.json`/`.jsonl`，输出列名、推断类型、缺失率、抽样基数及脱敏 PII 命中（邮箱、手机号、身份证号、IPv4 及姓名/地址/出生日期等敏感列）。
- **隐私风险分组汇总（`dataset_pii`）**：按类型与风险等级归类脱敏命中项，并给出具体处置动作（脱敏、限制访问或补录知情同意）。
- **七段式 Datasheet 生成（`dataset_card`）**：生成涵盖 Motivation、Composition（列结构表）、Collection、Preprocessing、Uses、Distribution 与 Maintenance 的标准卡片，并将缺失章节、未填许可证或伦理声明记为 SARIF 告警。

## 工作原理

![dsh-dataset-card 隐私保护画像流程图](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect` 在配置行数上限内扫描目标文件，计算列统计与文件 SHA-256，并在输出前对所有疑似 PII 模式完成脱敏。
2. `dataset_pii` 将脱敏后的风险项按类别与严重度分级，生成可执行的合规整改清单。
3. `dataset_card` 汇总画像结果与用户补充的说明字段，输出 Markdown 卡片与 SARIF 2.1.0 告警；若已挂载 `dsh-research-core`，仅向证据库写入分析 JSON 与文件 SHA-256 产物。

## 命令、工具与界面

| 工具名 | 用途 |
| --- | --- |
| `dataset_inspect` | 统计 `.csv`/`.tsv`/`.json`/`.jsonl` 字段类型、缺失率、基数并执行脱敏 PII 检测 |
| `dataset_pii` | 按类别与风险等级汇总脱敏 PII 风险并给出整改建议 |
| `dataset_card` | 生成七段式 Datasheet Markdown 卡片并输出缺失项 SARIF 告警 |

## 配置

行数上限、编码选项、PII 识别规则及完整工具参数说明请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **原始行零落盘**：原始数据记录不会出现在工具输出或 `.research-rep` 证据库中，仅留存脱敏统计 JSON 与文件 SHA-256。
- **纯本地只读**：绝不修改源数据文件，不发起任何网络请求。
- **启发式检测边界**：列名与正则扫描适合快速排雷，不能替代机构正式的数据隐私审查或 k-匿名性数学验证。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `^24.22.3 || >=26.13.1` · 系统：Windows / macOS / Linux · 许可证：Apache-2.0
<!-- automd:compat -->

## 扩展与进阶

- **联动 `dsh-dmp` 与 `dsh-irb`**：将 `dataset_pii` 识别出的个人数据风险直接同步到数据管理计划（`dsh-dmp`）与伦理审查清单（`dsh-irb`），确保共享级别与脱敏状态一致。

## FAQ

**`dataset_inspect` 会把几个 GB 的 CSV 全部读入内存吗？**
不会。工具默认按行数上限有界采样，确保大文件也能快速、安全地完成画像。

**为什么缺少许可证或伦理声明会被标记为问题？**
许可证与伦理合规声明必须由研究者明确提供，工具绝不代为编造法律或伦理表述。

## 生态与互操作

`dsh-dataset-card` 可与 `dsh-research-core`、`dsh-dmp`、`dsh-irb` 及 `dsh-academic-workbench` 协同工作。完整 99 个插件目录请参阅 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm build
```

基于 [Apache-2.0 许可证](LICENSE) 开源。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
