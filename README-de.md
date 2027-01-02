# dsh-dataset-card

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Forschungsdatensätze profilieren, geschwärzte PII-Risiken erkennen und 7-teilige Datasheet-Karten erstellen — ohne jemals Rohzeilen im Nachweisspeicher abzulegen.**

- **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus von `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0

![dsh-dataset-card Tool-Karte](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

## Überblick

`dsh-dataset-card` prüft tabellarische und semistrukturierte Datensätze (`.csv`, `.tsv`, `.json`, `.jsonl`) vor Veröffentlichung oder Weitergabe. Es ermittelt Datentypen, Fehlquoten und Kardinalitäten unter einem festen Zeilenlimit, erkennt potenzielle PII-Spalten über geschwärzte Muster und erzeugt eine 7-teilige Datasheet-Karte samt SARIF-Warnungen.

Rohzeilen gelangen konstruktionsbedingt weder in Tool-Ausgaben noch in den REP-v1-Speicher — gespeichert werden ausschließlich geschwärzte Zusammenfassungen und der SHA-256-Hash der Datei.

## Schnellstart

In dein DeepSeek-Harness-Profil installieren:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

Beispiel-Prompt: Führe `dataset_inspect` und `dataset_pii` auf `./data/sample.csv` aus und erstelle anschließend mit `dataset_card` eine 7-teilige Datasheet.

## Kernfunktionen

- **Begrenztes Profiling (`dataset_inspect`)**: Streamt `.csv`/`.tsv`/`.json`/`.jsonl` bis zum sicheren Zeilenlimit und meldet Spaltentypen, Fehlwerte, Kardinalität und geschwärzte PII-Treffer.
- **Gruppierte Datenschutz-Zusammenfassung (`dataset_pii`)**: Aggregiert geschwärzte PII-Funde nach Kategorie und Risiko mit konkreten Handlungsempfehlungen.
- **7-teiliger Datasheet-Generator (`dataset_card`)**: Erstellt Motivation, Composition, Collection, Preprocessing, Uses, Distribution und Maintenance mit SARIF-Warnungen bei fehlenden Angaben oder fehlender Lizenz/Ethik.
- **Urheberrechts-Checkliste & Data-BOM (`dataset_copyright_audit`, `dataset_attribution_manifest`)**: Prüft einzelne oder gemischte Trainingsdatensätze offline auf Lizenzvererbung und Compliance und erzeugt abhakbare Checklisten sowie NOTICE-/ATTRIBUTION-Manifeste.

## Funktionsweise

![Datenschutzfreundlicher Workflow von dsh-dataset-card](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect` streamt die Datei im Zeilenlimit, berechnet Spaltenstatistiken und SHA-256 und schwärzt PII-Muster.
2. `dataset_pii` ordnet geschwärzte Funde konkreten Risikostufen zu.
3. `dataset_card` verbindet Profil und Metadaten zu Datasheet-Markdown und SARIF-2.1.0-Warnungen; in REP v1 landen nur Analyse-JSON und Datei-SHA-256.

## Befehle, Tools & UI

| Tool | Zweck |
| :--- | :--- |
| `dataset_inspect` | Profiliert Schema, Fehlquoten, Kardinalität und geschwärzte PII-Muster für `.csv`/`.tsv`/`.json`/`.jsonl` |
| `dataset_pii` | Gruppiert geschwärzte PII-Funde nach Art und Risiko mit Abhilfeschritten |
| `dataset_card` | Erzeugt eine 7-teilige Datasheet-Markdown-Karte mit SARIF-Warnungen |
| `dataset_copyright_audit` | Prüft einzelne oder gemischte Data-BOMs offline und erstellt eine Urheberrechts-Checkliste |
| `dataset_attribution_manifest` | Generiert strukturierte NOTICE-/ATTRIBUTION- und OpenRAIL-Attachment-A-Manifeste |

## Konfiguration

Zeilenlimits, Zeichensätze, PII-Musterregeln und alle Parameter sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Keine Rohzeilen in Ausgaben oder REP-Speicher**: Rohzeilen werden weder ausgegeben noch in `.research-rep` gespeichert.
- **Offline & nur lesend**: Verändert niemals Quelldatensätze und sendet keine Netzwerkanfragen.
- **Heuristische PII-Erkennung**: Macht gängige Risiken schnell sichtbar, ersetzt aber keine formale Datenschutzprüfung oder k-Anonymitäts-Audits.

## Kompatibilität

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus von `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0.

## Erweiterungen & fortgeschrittene Nutzung

- **Mit `dsh-dmp` und `dsh-irb` koppeln**: Übernehme die PII-Risikozusammenfassung aus `dataset_pii` in deinen Datenmanagementplan (`dsh-dmp`) und deine Ethik-Checkliste (`dsh-irb`).

## Häufige Fragen (FAQ)

- **Lädt `dataset_inspect` mehrgigabytegroße CSV-Dateien vollständig in den Speicher?** Nein, es liest gestreamt bis zu einem festen Zeilenlimit.
- **Warum werden fehlende Lizenz- und Ethikangaben gemeldet?** Rechtliche und ethische Angaben müssen explizit von Forschenden stammen und werden nie erfunden.

## Ökosystem & Interoperabilität

Integriert mit `dsh-research-core`, `dsh-dmp`, `dsh-irb` und `dsh-academic-workbench`. Siehe [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm test
pnpm build
```

Lizenziert unter [Apache-2.0](LICENSE). Community-Plugin, nicht mit DeepSeek verbunden.
