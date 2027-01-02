# dsh-dataset-card

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**원본 행 데이터를 증거 저장소에 절대 보관하지 않고 연구 데이터셋을 프로파일링·PII 위험 탐지·7개 섹션 Datasheet 카드로 생성합니다.**

- **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0

![dsh-dataset-card 도구 카드](docs/assets/dsh-dataset-card-tool-card-2026-12-13.png)

## 개요

`dsh-dataset-card`는 공개·공유 전 `.csv`, `.tsv`, `.json`, `.jsonl` 데이터셋의 스키마 유형·결측률·카디널리티를 행 상한 내에서 프로파일링합니다. 컬럼명과 마스킹된 값 패턴으로 PII 위험을 식별하고, 누락 섹션에 대한 SARIF 경고와 함께 7개 섹션 Datasheet 카드를 생성합니다.

설계상 원본 데이터 행은 도구 출력이나 REP v1 증거 저장소에 절대 기록되지 않으며, 마스킹된 요약 통계와 파일 SHA-256 해시만 저장됩니다.

## 빠른 시작

DeepSeek Harness 프로필에 설치합니다:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-dataset-card
```

예시 프롬프트: `./data/sample.csv`에 `dataset_inspect`와 `dataset_pii`를 실행한 뒤 `dataset_card`로 7개 섹션 Datasheet를 생성해 주세요.

## 핵심 기능

- **행 제한 프로파일링(`dataset_inspect`)**: 안전한 행 상한 내에서 `.csv`/`.tsv`/`.json`/`.jsonl`을 읽어 컬럼명, 추정 타입, 결측률, 샘플 카디널리티, 마스킹된 PII 패턴 일치를 보고합니다.
- **프라이버시 위험 요약(`dataset_pii`)**: 마스킹된 PII 탐지 결과를 범주·위험 수준별로 묶고 비식별화·접근 제한·동의 기록 등 구체적 조치를 안내합니다.
- **7개 섹션 Datasheet 생성(`dataset_card`)**: Motivation, Composition, Collection, Preprocessing, Uses, Distribution, Maintenance를 생성하며 누락 섹션이나 라이선스/윤리 문구 부재 시 SARIF 경고를 발행합니다.
- **학습 데이터 저작권 점검 및 Data-BOM(`dataset_copyright_audit`, `dataset_attribution_manifest`)**: 단일·혼합 학습 데이터셋의 라이선스 전파와 규정 준수 항목을 오프라인 감사하고 체크리스트 및 NOTICE / ATTRIBUTION 매니페스트를 생성합니다.

## 작동 방식

![dsh-dataset-card 프라이버시 보호 워크플로](docs/assets/dsh-dataset-card-flow-v5-light.svg)

1. `dataset_inspect`가 설정된 행 상한 내에서 파일을 스트리밍해 컬럼 통계와 파일 SHA-256을 계산하고 PII 패턴을 마스킹합니다.
2. `dataset_pii`가 마스킹된 탐지 결과를 실행 가능한 프라이버시 위험 등급으로 분류합니다.
3. `dataset_card`가 프로파일과 사용자 메타데이터를 결합해 Datasheet Markdown과 SARIF 2.1.0 경고를 출력합니다(REP v1에는 요약 JSON과 SHA-256만 저장).

## 명령, 도구 및 UI

| 도구 | 용도 |
| :--- | :--- |
| `dataset_inspect` | `.csv`/`.tsv`/`.json`/`.jsonl` 스키마·결측률·카디널리티·마스킹된 PII 프로파일링 |
| `dataset_pii` | 마스킹된 PII 탐지 결과를 유형·위험별로 그룹화하고 대응 조치 제시 |
| `dataset_card` | 누락 섹션 SARIF 경고가 포함된 7개 섹션 Datasheet Markdown 카드 생성 |
| `dataset_copyright_audit` | 단일·혼합 데이터셋 Data-BOM 오프라인 감사 및 저작권 준수 체크리스트 생성 |
| `dataset_attribution_manifest` | 구조화된 NOTICE / ATTRIBUTION 및 OpenRAIL Attachment A 매니페스트 생성 |

## 설정

행 상한, 지원 인코딩, PII 패턴 규칙 및 전체 매개변수는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **원본 행 미저장**: 원본 데이터 행은 출력이나 `.research-rep`에 절대 남기지 않으며 요약 JSON과 SHA-256만 보관합니다.
- **오프라인 및 읽기 전용**: 원본 데이터셋을 수정하지 않으며 외부 네트워크 요청도 없습니다.
- **휴리스틱 PII 탐지**: 일반적 PII 위험을 빠르게 드러내지만 기관 프라이버시 공식 심사나 k-익명성 감사를 대체하지 않습니다.

## 호환성

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node.js `^24.22.3 || >=26.13.1` · Windows / macOS / Linux · Apache-2.0.

## 확장 및 고급 사용법

- **`dsh-dmp` 및 `dsh-irb` 연계**: `dataset_pii`의 위험 요약을 데이터 관리 계획(`dsh-dmp`)과 윤리 체크리스트(`dsh-irb`)로 연동해 공유 수준을 일치시킬 수 있습니다.

## 자주 묻는 질문

- **수 GB 크기 CSV를 메모리에 전부 올리나요?** 아니요. 지정된 행 상한 내에서 스트리밍 처리해 빠르고 안전합니다.
- **라이선스·윤리 문구 누락을 왜 경고하나요?** 법적·윤리적 진술은 연구자가 명시해야 하며 도구가 임의로 생성하지 않습니다.

## 생태계 및 상호 운용성

`dsh-research-core`, `dsh-dmp`, `dsh-irb`, `dsh-academic-workbench`와 연동됩니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 라이선스](LICENSE)로 배포됩니다. 커뮤니티 플러그인이며 DeepSeek 공식 프로젝트가 아닙니다.
