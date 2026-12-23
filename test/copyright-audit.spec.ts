import { describe, expect, it } from 'vitest'
import { auditTrainingCopyright } from '../src/copyright/audit.ts'

describe('auditTrainingCopyright (v2 Data-BOM copyright checklist)', () => {
  it('blocks CC-BY-NC in commercial mode, flags license laundering, biometric gate, and teacher ToS violation', () => {
    const report = auditTrainingCopyright(
      [
        { datasetId: 'ds-nc', modality: 'text', license: 'CC-BY-NC-4.0', weight: 0.3 },
        { datasetId: 'ds-launder', modality: 'image', license: 'MIT', weight: 0.3, containsHumanBiometrics: true },
        {
          datasetId: 'ds-synth',
          modality: 'text',
          license: 'Apache-2.0',
          weight: 0.4,
          isSynthetic: true,
          teacherModel: 'Proprietary-Teacher-X',
          distillationPermitted: false,
          illegalRate: 0.08,
        },
      ],
      { commercialUse: true, jurisdictions: ['CN', 'EU'], isSme: true },
    )

    expect(report.blocked).toBe(true)
    expect(report.status).toBe('BLOCKED')
    const ruleIds = new Set(report.checklist.map((i) => i.ruleId))
    expect(ruleIds.has('AI-CR-002')).toBe(true)
    expect(ruleIds.has('AI-CR-003')).toBe(true)
    expect(ruleIds.has('AI-CR-006')).toBe(true)
    expect(ruleIds.has('AI-CR-007')).toBe(true)
    expect(ruleIds.has('AI-CR-008')).toBe(true)
    expect(ruleIds.has('AI-CR-010')).toBe(true)
    expect(report.euAiActSummary?.entityTier).toBe('SME')
    expect(report.checklistMarkdown).toContain('- [!] **AI-CR-003**')
  })

  it('passes cleanly with attribution manifest for well-provenanced CC-BY-4.0 corpus', () => {
    const report = auditTrainingCopyright(
      [
        {
          datasetId: 'ds-open-01',
          modality: 'text',
          license: 'CC-BY-4.0',
          weight: 1,
          sourceRef: 'urn:synthetic:open-corpus-v1',
          snapshotDate: '2026-12-01',
          revisionOrSha256: 'sha256:0000000000000000000000000000000000000000000000000000000000000001',
          attributionText: 'Synthetic Open Corpus Authors (2026)',
          illegalRate: 0.002,
          sampleRatio: 0.15,
          passRate: 0.995,
        },
      ],
      { commercialUse: true, jurisdictions: ['CN'] },
    )

    expect(report.blocked).toBe(false)
    expect(report.status).toBe('PASS_WITH_OBLIGATIONS')
    expect(report.attributionManifest).toHaveLength(1)
    expect(report.attributionManifest[0]?.attributionText).toBe('Synthetic Open Corpus Authors (2026)')
  })
})
