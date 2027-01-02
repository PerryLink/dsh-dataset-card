<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-tool-card-2026-12-13.png" width="100%" alt="dsh-dataset-card का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में dataset_card कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और टूल का वास्तविक आउटपुट">

<sub>वास्तविक टूल-परिणाम कार्ड: `dataset_card` छह-पंक्ति वाले सिंथेटिक रोस्टर के लिए Datasheet कार्ड बनाता है — 6 पंक्तियाँ × 6 कॉलम, गोपनीयता जोखिम high (ईमेल और फ़ोन आरक्षित उदाहरण डोमेन हैं; साक्ष्य पैटर्न-आधारित रूप से रिडैक्टेड), 0 अनुपस्थित खंड; उसी टर्न में पहले वास्तविक `dataset_inspect` (6 पंक्तियाँ / 6 कॉलम, 4 PII निष्कर्ष) और `dataset_pii` (risk high) कॉल हुए। कच्ची पंक्तियाँ कभी साक्ष्य भंडार में नहीं गईं — केवल sha256 आर्टिफ़ैक्ट।</sub>

# dsh-dataset-card

वर्तमान संस्करण `0.2.1`।

**डेटासेट को Datasheet के साथ प्रकाशित करें — और प्रकाशित करने से पहले जानें कि व्यक्तिगत डेटा कहाँ है।**

*पंक्ति सीमा के साथ CSV/TSV/JSON/JSONL की प्रोफ़ाइल बनाता है, कॉलम नाम और redact किए गए मान पैटर्न से PII-जैसे कॉलम चिह्नित करता है, कच्ची पंक्तियों को साक्ष्य के रूप में संग्रहीत करने से इनकार करता है, और अनुपस्थित अनुभाग चेतावनियों के साथ Datasheet-शैली कार्ड निर्यात करता है।*

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **3,245** (2026-11-08 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-dataset-card); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## यह क्या करता है

- **`dataset_inspect`** — `.csv`/`.tsv`/`.json`/`.jsonl` की सीमित पढ़ाई: कॉलम नाम, अनुमानित प्रकार, अनुपस्थिति, नमूनाकृत cardinality, और कॉलम नाम व मान पैटर्न से PII निष्कर्ष (email, फ़ोन, राष्ट्रीय आईडी, IPv4, नाम/पता/जन्मतिथि/IP कॉलम)। लाइसेंस और नैतिकता कथन इनपुट हैं; उनकी अनुपस्थिति एक समस्या बन जाती है।
- **`dataset_pii`** — redact किए गए निष्कर्षों को प्रकार और जोखिम के अनुसार समूहित करता है और अगली कार्रवाई देता है (de-identify, प्रतिबंधित करें, सहमति दर्ज करें)।
- **`dataset_card`** — Datasheet-शैली कार्ड: Motivation, Composition (कॉलम तालिका), Collection, Preprocessing, Uses, Distribution, Maintenance; अनुपस्थित अनुभाग सूचीबद्ध होते हैं और SARIF चेतावनियाँ बनते हैं।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-flow-v5-light.svg" width="100%" alt="dsh-dataset-card संरचना: एक CSV/TSV/JSON/JSONL डेटासेट बाइट और पंक्ति सीमा के अंतर्गत पढ़ा जाता है, कॉलम प्रकार, अनुपस्थिति और redact किए गए PII में प्रोफ़ाइल होता है, REP जाँचों के रूप में दर्ज होता है जिसमें डेटासेट केवल sha256 artifact के रूप में रहता है, और Datasheet कार्ड तथा SARIF 2.1.0 में निर्यात होता है">
</picture>

*संरचना: पढ़ें → प्रोफ़ाइल बनाएँ → दर्ज करें; `inspection` और `issues[]` दो आउटपुट हैं, और केवल विश्लेषण साक्ष्य बनता है — डेटासेट स्वयं एक sha256 artifact रहता है। आरेख के अंदर के टोकन लेबल असली टूल, फ़ील्ड और जाँच नाम हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए काम करता है।*

## गोपनीयता डिज़ाइन (जानबूझकर)

- **कच्चे मान कभी आउटपुट में नहीं आते।** PII साक्ष्य पैटर्न स्तर पर redact होता है (`***@***.***`, `1**********`, `*****************`)।
- **कच्ची पंक्तियाँ कभी साक्ष्य भंडार में नहीं जातीं।** REP साक्ष्य *विश्लेषण JSON* है; डेटासेट केवल sha256 artifact द्वारा प्रदर्शित होता है।
- **स्कैन एक नमूना है, ऑडिट नहीं।** साफ़ स्कैन गुमनामी का प्रमाण नहीं है; k-anonymity, linkage और free-text फ़ील्ड दायरे से बाहर हैं।

## यह क्या नहीं करता

- **कोई re-identification या linkage परीक्षण नहीं।**
- **कोई छवि/PDF/पाठ-कॉर्पस डेटासेट नहीं** — केवल सारणीबद्ध।
- **Excel/Parquet नहीं।** पहले CSV में बदलें।
- **कोई सांख्यिकीय प्रकटीकरण नियंत्रण नहीं** (सामान्यीकरण, शोर, k-anonymity)।
- **कोई लाइसेंस प्रवर्तन नहीं।** जो आप घोषित करते हैं वही दर्ज होता है।

## जाँचें

| कोड | गंभीरता | अर्थ |
|---|---|---|
| `no_license` | warning | कोई लाइसेंस घोषित नहीं |
| `pii_without_ethics` | error | PII-जैसे कॉलम लेकिन नैतिकता/सहमति कथन नहीं |
| `duplicate_columns` | warning | डुप्लिकेट हेडर नाम |
| `scan_truncated` | info | पंक्ति सीमा पूरी (प्रोफ़ाइल नमूना है) |
| `no_rows` | warning | हेडर है पर डेटा पंक्तियाँ नहीं |
| `no_columns` | error | कुछ भी पार्स नहीं हुआ |

## टूल

### `dataset_inspect`

`{ path, label?, license?, ethics?, persist? }` → `{ ok, inspection, evidenceId?, recordPath? }`.

### `dataset_pii`

`{ inspection }` → `{ ok, summary: { risk, byKind, findings, recommendations } }`.

### `dataset_card`

`{ inspection, title?, description?, creators?, license?, ethics?, doi?, motivation?, composition?, collection?, preprocessing?, uses?, distribution?, maintenance? }` → `{ ok, card, markdown, sarif }`.

### त्रुटि कोड

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_FORMAT` · `PARSE_ERROR` · `STORE_ERROR`

## संगतता और इंस्टॉल

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.4.0-rc.1`** (2026-12-18 को सत्यापित); peer `>=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.2.0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0 \|\| >=0.4.0-rc.1 <0.5.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (`24.22.1` पर परीक्षित), केवल ESM |
| Peer | `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.4`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.4` |
| रनटाइम निर्भरताएँ | **शून्य** |

```sh
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
dsh --profile <name> --dump-config | grep dsh-dataset-card
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-dataset-card
```

## कॉन्फ़िगरेशन

पंक्ति सीमाएँ, समर्थित एन्कोडिंग, PII पैटर्न नियम और पूर्ण टूल पैरामीटर [docs/configuration.md](docs/configuration.md) में दस्तावेज़ित हैं।

## सुरक्षा सीमाएँ

- डेटासेट पर केवल पढ़ें; लिखें केवल `root` के अंतर्गत।
- `realpath` containment; असमर्थित एक्सटेंशन पढ़ने से पहले अस्वीकार किए जाते हैं।
- साक्ष्य snapshot विश्लेषण JSON है; एक टेस्ट जाँचता है कि रिकॉर्ड टेक्स्ट में fixture की PII नहीं है।
- मान केवल पैटर्न मिलान के लिए उपयोग होते हैं; कभी लॉग नहीं होते।

## मूल्यांकन

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-dataset-card-tool-card-2026-12-13.png`: टूल का वास्तविक आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; इस रिपॉज़िटरी में `samples/quickstart` नहीं है, इसलिए इनपुट टूल स्कीमा और README से बनाया गया न्यूनतम वैध इनपुट है और spec में `input_constructed: true` के रूप में चिह्नित है; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं।

![dsh-dataset-card टेस्ट सूट: 3 टेस्ट फ़ाइलों का इलस्ट्रेटिव मॉकअप — 6 निरीक्षण टेस्ट, माउंट कॉन्ट्रैक्ट और 7 रनटाइम व टूल टेस्ट सभी पास](https://raw.githubusercontent.com/PerryLink/dsh-dataset-card/main/docs/assets/dsh-dataset-card-demo.gif)

*एनिमेटेड: 2026-11-21 को असली `pnpm test` का आउटपुट (3 टेस्ट फ़ाइलें)। इस प्लगइन में CLI नहीं है, इसलिए उसका अपना टेस्ट सूट ही रन है — पार्सिंग, redaction, REP रिकॉर्ड और Datasheet कार्ड।*

**14 टेस्ट**: उद्धृत CSV पार्सिंग (एम्बेडेड अल्पविराम, escaped उद्धरण, नई पंक्तियाँ), प्रकार अनुमान, कॉलम प्रोफ़ाइलिंग और अनुपस्थिति, कॉलम नाम व मान पैटर्न से PII पहचान और no-leak assertion, लाइसेंस अनुपस्थित तथा नैतिकता के बिना PII की समस्याएँ, JSON/TSV पार्सिंग, पंक्ति-सीमा truncation, रनटाइम (रिकॉर्ड की वैधता, केवल-विश्लेषण साक्ष्य, sha256 डेटा artifact), traversal/असमर्थित/अत्यधिक आकार/parse-error/shape की अस्वीकृति, विकृत inspection के विरुद्ध टूल गार्ड, टूल स्कीमा, inspect→pii→card एंड-टू-एंड, विफलता शाखाएँ, पैकेज कॉन्ट्रैक्ट।

किसी बेंचमार्क का दावा नहीं: यह नियम-आधारित प्रोफ़ाइलर है; इसकी शुद्धता redaction और जाँचें हैं, दोनों fixture द्वारा तय।

## ज्ञात सीमाएँ (v0.1)

- PII पहचान पैटर्न-आधारित है; free-text कॉलमों के नाम, कीवर्ड के बिना पते और जुड़े quasi-identifiers छूट सकते हैं।
- Cardinality स्कैन विंडो पर नमूनाकृत है, पूरे डेटासेट पर नहीं।
- CSV पार्सिंग एक हेडर पंक्ति और कोई प्रकार मेटाडेटा न होने की धारणा करती है।
- कार्ड आपके लिखे दावों को कभी सत्यापित नहीं करता।

## लाइसेंस

Apache-2.0. रनटाइम में कोई तृतीय-पक्ष कोड नहीं।

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
