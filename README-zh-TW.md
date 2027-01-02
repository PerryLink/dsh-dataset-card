# dsh-dataset-card

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**對研究資料集進行限額畫像、偵測脫敏 PII 風險並產生七段式 Datasheet 卡片，絕不將原始資料列寫入證據庫。**

- **相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）· Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0

![dsh-dataset-card 工具卡片](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

## 概覽

`dsh-dataset-card` 協助研究人員在發布或共享 `.csv`、`.tsv`、`.json`、`.jsonl` 資料集前完成結構畫像、缺失率與基數統計，並依欄位名稱與脫敏值樣式標記潛在個人資料（PII）風險，最終產出七段式 Datasheet 卡片與缺失項目 SARIF 警示。

原始資料列絕不進入工具輸出或 REP v1 證據庫，僅留存脫敏後的統計摘要與檔案 SHA-256 雜湊。

## 快速開始

安裝至 DeepSeek Harness 設定檔：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

範例指令：對 `./data/sample.csv` 執行 `dataset_inspect` 與 `dataset_pii`，再用 `dataset_card` 產生七段式 Datasheet。

## 核心能力

- **限額資料畫像（`dataset_inspect`）**：在安全列數上限內串流讀取 `.csv`/`.tsv`/`.json`/`.jsonl`，報告欄名、推斷型別、缺失率、抽樣基數與脫敏 PII 命中項目。
- **隱私風險分組摘要（`dataset_pii`）**：按類別與風險等級彙總脫敏 PII 發現，提供去識別化、存取限制或知情同意記錄建議。
- **七段式 Datasheet 生成（`dataset_card`）**：涵蓋 Motivation、Composition、Collection、Preprocessing、Uses、Distribution、Maintenance，缺項或欠缺授權／倫理聲明時輸出 SARIF 警告。
- **訓練資料版權檢核與 Data-BOM（`dataset_copyright_audit`、`dataset_attribution_manifest`）**：離線稽核單一或混合訓練資料之授權傳播、條款相容性與歸屬聲明清單，輸出可勾選 Markdown 檢核表與 NOTICE / ATTRIBUTION 清單。

## 工作原理

![dsh-dataset-card 隱私保護流程圖](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect` 在列數上限內串流計算欄位統計與檔案 SHA-256，並於回傳前完成 PII 樣式脫敏。
2. `dataset_pii` 將脫敏發現歸類為可執行的隱私風險等級。
3. `dataset_card` 結合畫像與使用者填寫的文件中繼資料，輸出 Datasheet Markdown 與 SARIF 2.1.0 警告；僅將分析摘要 JSON 與檔案 SHA-256 寫入 REP v1。

## 命令、工具與介面

| 工具 | 用途 |
| :--- | :--- |
| `dataset_inspect` | 對 `.csv`/`.tsv`/`.json`/`.jsonl` 進行結構、缺失率、基數與脫敏 PII 畫像 |
| `dataset_pii` | 按類型與風險等級彙總脫敏 PII 發現並給出處置建議 |
| `dataset_card` | 產生七段式 Datasheet Markdown 卡片與缺項 SARIF 警告 |
| `dataset_copyright_audit` | 離線稽核單一或混合資料集 Data-BOM 並產出可勾選版權合規檢核表 |
| `dataset_attribution_manifest` | 產生結構化 NOTICE / ATTRIBUTION 與 OpenRAIL Attachment A 清單 |

## 設定

列數上限、支援編碼、PII 樣式規則與完整參數請見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **原始列不落盤不回顯**：原始資料列絕不出現在工具輸出或 `.research-rep`，僅保留摘要 JSON 與 SHA-256。
- **離線唯讀**：絕不修改來源資料集，亦無任何對外網路請求。
- **啟發式 PII 偵測**：有助於快速暴露常見風險，但不能取代機構隱私審查或 k-匿名正式稽核。

## 相容性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）· Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0。

## 擴充與進階用法

- **搭配 `dsh-dmp` 與 `dsh-irb`**：將 `dataset_pii` 風險摘要匯入資料管理計畫（`dsh-dmp`）與倫理檢核清單（`dsh-irb`），確保共享層級與去識別化狀態一致。

## 常見問題

- **`dataset_inspect` 會將數 GB 的 CSV 全部載入記憶體嗎？** 不會，工具在列數上限內串流讀取以兼顧效能與安全。
- **為何缺少授權與倫理聲明會被標記為問題？** 授權與倫理資訊必須由研究人員明確提供，工具絕不代為臆造。

## 生態與互通

可與 `dsh-research-core`、`dsh-dmp`、`dsh-irb` 及 `dsh-academic-workbench` 無縫協作，完整家族見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm test
pnpm build
```

採用 [Apache-2.0 授權條款](LICENSE)。社群外掛，與 DeepSeek 無官方隸屬關係。
