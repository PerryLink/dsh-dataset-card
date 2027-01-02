# dsh-dataset-card（数据集 Datasheet 与隐私画像）

面向 DeepSeek Harness 的研究数据集文档化与隐私体检插件：在严格行数上限内对 `.csv` / `.tsv` / `.json` / `.jsonl` 做结构画像与脱敏 PII 检测，生成七段式 Datasheet 卡片与 SARIF 2.1.0 缺项警告，且原始数据行绝不进入输出或 REP v1 证据库。

![dsh-dataset-card 工具卡片](assets/dsh-dataset-card-tool-card-2026-12-13.png)

## 适用场景

- **数据集公开发布前自检**：快速掌握列类型、缺失率、基数分布，并识别邮箱、电话、证件号、IPv4 等潜在个人数据风险。
- **规范化 Datasheet 生成**：自动生成涵盖 Motivation、Composition、Collection、Preprocessing、Uses、Distribution、Maintenance 七个章节的卡片，缺项及缺失许可/伦理声明自动出 SARIF 警告。
- **训练数据版权合规与 Data-BOM**：离线审计单一或混合训练集的许可传播与合规核对项，生成可勾选检查表与 NOTICE / ATTRIBUTION 清单。

## 核心工具

- **`dataset_inspect`**：限额流式画像（类型、缺失率、基数）与脱敏 PII 命中扫描。
- **`dataset_pii`**：按类别与风险等级汇总脱敏 PII 发现并给出处置建议。
- **`dataset_card`**：生成七段式 Datasheet Markdown 卡片与 SARIF 2.1.0 缺项诊断。
- **`dataset_copyright_audit`**：离线审计单源或多源训练数据 Data-BOM 并输出版权合规检查表。
- **`dataset_attribution_manifest`**：生成结构化 NOTICE / ATTRIBUTION 与 OpenRAIL Attachment A 清单。

## 工作流程

![dsh-dataset-card 隐私保护流程图](assets/dsh-dataset-card-flow-v5-light.svg)

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

行数上限、编码支持、PII 规则及完整参数详见 `docs/configuration.md`。

## 安全边界与兼容性

- **原始行零落盘**：工具返回与 `.research-rep` 均不存储原始数据行，仅记录脱敏分析摘要与文件 SHA-256。
- **纯离线只读**：不修改源数据文件，无对外网络请求；启发式 PII 检测不替代机构隐私合规审查。
- **兼容环境**：DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）· Node `^24.22.3 || >=26.13.1` · Apache-2.0。
