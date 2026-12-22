# Configuration / 配置说明

`dsh-dataset-card` 通过 `cordis.patch.yml` 注册三个本地数据集画像与 Datasheet 生成工具，无需额外 profile 配置项。

## 1. 工具列表

| 工具 | 说明 |
|---|---|
| `dataset_inspect` | 在字节与行数上限内读取 `.csv` / `.tsv` / `.json` / `.jsonl`，推断列类型、缺失率、抽样基数并做脱敏 PII 探测 |
| `dataset_pii` | 按类别与风险级别汇总已脱敏的 PII 发现并给出后续处置建议 |
| `dataset_card` | 生成包含 Motivation、Composition、Collection、Preprocessing、Uses、Distribution、Maintenance 七大章节的 Datasheet 与 SARIF 2.1.0 警告 |

## 2. 隐私保护约定

- 原始字段值全程不出现在工具输出中，PII 证据以模式化掩码呈现（如 `***@***.***`）；
- REP 证据库仅保存分析摘要 JSON 与数据集文件 SHA-256 哈希，不写入任何原始数据行。
