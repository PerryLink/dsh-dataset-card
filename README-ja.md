# dsh-dataset-card

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**生データを証跡ストアへ一切保存せず、研究データセットのプロファイリング・PII リスク検出・7 セクション Datasheet カード生成を行います。**

- **互換性**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）· Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0

![dsh-dataset-card ツールカード](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

## 概要

`dsh-dataset-card` は公開・共有前の `.csv`・`.tsv`・`.json`・`.jsonl` データセットを安全な行数上限内でプロファイリングし、型・欠損率・カーディナリティを算出します。列名とマスク済みパターンから PII リスクを検出し、欠損セクションを SARIF 警告付きで示す 7 セクション Datasheet を生成します。

生のデータ行はツール出力にも REP v1 証跡ストアにも一切含めず、マスク済み統計サマリーと SHA-256 ダイジェストのみを記録します。

## クイックスタート

DeepSeek Harness プロファイルにインストールします：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

チャット例：`./data/sample.csv` に対して `dataset_inspect` と `dataset_pii` を実行し、`dataset_card` で 7 セクション Datasheet を生成してください。

## 主な機能

- **上限付きデータプロファイリング（`dataset_inspect`）**: `.csv`/`.tsv`/`.json`/`.jsonl` を安全な行数上限内で読み込み、列名・推定型・欠損率・カーディナリティ・マスク済み PII 一致を報告します。
- **プライバシーリスク要約（`dataset_pii`）**: マスク済み PII 検出結果をカテゴリ・リスク別に集約し、匿名化やアクセス制限などの具体策を提案します。
- **7 セクション Datasheet 生成（`dataset_card`）**: Motivation・Composition・Collection・Preprocessing・Uses・Distribution・Maintenance を出力し、未記入項目やライセンス／倫理表記の欠落を SARIF 警告します。
- **学習データ著作権チェック＆Data-BOM（`dataset_copyright_audit`、`dataset_attribution_manifest`）**: 単一・混合データセットのライセンス伝播や各種コンプライアンス要件をオフライン監査し、チェックリストおよび NOTICE / ATTRIBUTION マニフェストを生成します。

## 動作の仕組み

![dsh-dataset-card プライバシー保護ワークフロー](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect` が行数上限内でファイルをストリーム解析し、統計値・SHA-256 を算出して PII パターンをマスクします。
2. `dataset_pii` がマスク済み検出結果をリスクレベル別に分類します。
3. `dataset_card` がプロファイルと利用者入力メタデータを統合し、Datasheet Markdown と SARIF 2.1.0 警告を生成します（REP v1 にはサマリー JSON と SHA-256 のみ保存）。

## コマンド・ツール・UI

| ツール | 用途 |
| :--- | :--- |
| `dataset_inspect` | `.csv`/`.tsv`/`.json`/`.jsonl` のスキーマ・欠損率・カーディナリティ・マスク済み PII を解析 |
| `dataset_pii` | マスク済み PII 検出結果を種別・リスク別に集約し対策を提示 |
| `dataset_card` | 欠損セクション SARIF 警告付きの 7 セクション Datasheet Markdown を生成 |
| `dataset_copyright_audit` | 単一または混合データセットの Data-BOM をオフライン監査しチェックリストを出力 |
| `dataset_attribution_manifest` | 構造化 NOTICE / ATTRIBUTION および OpenRAIL Attachment A マニフェストを生成 |

## 設定

行数上限、対応文字コード、PII パターン規則、全ツール引数は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **生データ行の非保存**: 出力や `.research-rep` へ生行を保存せず、要約 JSON と SHA-256 のみ記録します。
- **完全オフライン・読み取り専用**: 元データセットを変更せず、外部通信も行いません。
- **ヒューリスティック PII 検出**: 一般的なリスクを迅速に可視化しますが、正式なプライバシー審査や k-匿名性監査の代替にはなりません。

## 互換性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）· Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0。

## 拡張と高度な使い方

- **`dsh-dmp`・`dsh-irb` との連携**: `dataset_pii` のリスク要約をデータ管理計画（`dsh-dmp`）や倫理チェックリスト（`dsh-irb`）へ引き継げます。

## よくある質問

- **数 GB の CSV をすべてメモリに読み込みますか？** いいえ。設定された行数上限内でストリーム処理するため高速かつ安全です。
- **ライセンスや倫理表記の欠落が警告される理由は？** 法的・倫理的記載は研究者が明示する必要があり、ツールが推測して補完しないためです。

## エコシステムと相互運用性

`dsh-research-core`・`dsh-dmp`・`dsh-irb`・`dsh-academic-workbench` と連携します。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 ライセンス](LICENSE)で提供されます。コミュニティプラグインであり DeepSeek 公式ではありません。
