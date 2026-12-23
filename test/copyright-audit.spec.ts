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

  it('discovers HuggingFace README YAML, Croissant JSON-LD, and NOTICE from a local directory', async () => {
    const fs = await import('node:fs/promises')
    const os = await import('node:os')
    const path = await import('node:path')
    const { discoverLocalDatasetMetadata } = await import('../src/copyright/discover.ts')

    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-dc-discover-'))
    try {
      await fs.writeFile(
        path.join(dir, 'README.md'),
        [
          '---',
          'pretty_name: Synthetic CN-QA Corpus',
          'license: cc-by-4.0',
          'task_categories:',
          '  - text-generation',
          'source_datasets:',
          '  - urn:synthetic:upstream-qa',
          '---',
          '# Synthetic CN-QA Corpus',
        ].join('\n'),
        'utf8',
      )
      await fs.writeFile(
        path.join(dir, 'croissant.json'),
        JSON.stringify({
          '@context': 'mlcommons-croissant-v1',
          name: 'Synthetic CN-QA Corpus',
          datePublished: '2026-11-15',
        }),
        'utf8',
      )
      await fs.writeFile(path.join(dir, 'NOTICE'), 'Copyright 2026 Synthetic Lab. Licensed under CC-BY-4.0.', 'utf8')

      const discovered = await discoverLocalDatasetMetadata(dir)
      expect(discovered.discoveredFiles).toEqual(expect.arrayContaining(['README.md', 'croissant.json', 'NOTICE']))
      expect(discovered.entry.name).toBe('Synthetic CN-QA Corpus')
      expect(discovered.entry.license).toBe('cc-by-4.0')
      expect(discovered.entry.modality).toBe('text')
      expect(discovered.entry.snapshotDate).toBe('2026-11-15')
      expect(discovered.entry.revisionOrSha256).toMatch(/^sha256:[0-9a-f]{64}$/u)
      expect(discovered.entry.noticeText).toContain('Synthetic Lab')

      const audit = auditTrainingCopyright([discovered.entry], { commercialUse: true, jurisdictions: ['CN'] })
      expect(audit.blocked).toBe(false)
      expect(audit.attributionManifest).toHaveLength(1)
    } finally {
      await fs.rm(dir, { recursive: true, force: true })
    }
  })
})
