/**
 * `dataset_copyright_audit` and `dataset_attribution_manifest` tools for `dsh-dataset-card`.
 * Offline-first mixture Data-BOM copyright checklist and attribution builder.
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  auditTrainingCopyright,
  type AttributionEntry,
  type CopyrightAuditOptions,
  type CopyrightAuditReport,
  type DatasetBomEntry,
  type DatasetModality,
} from '../copyright/audit.ts'
import {
  discoverLocalDatasetMetadata,
  type DiscoveredDatasetResult,
} from '../copyright/discover.ts'
import { ERROR_SCHEMA } from './shared.ts'

const COPYRIGHT_AUDIT_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    report: { type: 'json' },
    error: ERROR_SCHEMA,
  },
} as const

const ATTRIBUTION_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    attributionManifest: { type: 'json' },
    disclaimer: { type: 'string' },
    error: ERROR_SCHEMA,
  },
} as const

const DISCOVER_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    discovered: { type: 'json' },
    report: { type: 'json' },
    error: ERROR_SCHEMA,
  },
} as const

export function makeDatasetCopyrightAuditTool() {
  return defineTool({
    name: 'dataset_copyright_audit',
    description:
      'Audit a single dataset or mixture Data-BOM offline for training copyright compliance (SPDX license, license laundering, CC-BY-NC block, ShareAlike/OpenRAIL-M flow-down, CN biometric/personality gate, synthetic teacher ToS & GB 45438-2025, TC260-003 thresholds, EU AI Act Art. 53(1)(d) summary) and emit an item-by-item checkable Markdown checklist.',
    isConcurrencySafe: () => true,
    parameters: {
      datasets: {
        type: 'json',
        required: true,
        description: 'Array of DatasetBomEntry objects describing each dataset in the training mixture.',
      },
      commercialUse: {
        type: 'boolean',
        description: 'Whether the model will be used commercially (default: true).',
      },
      jurisdictions: {
        type: 'json',
        description: 'Target jurisdictions array, e.g. ["CN", "EU"] (default: ["CN"]).',
      },
      isSme: {
        type: 'boolean',
        description: 'SME tier flag for EU AI Act Art. 53(1)(d) domain disclosure caps.',
      },
    },
    output: {
      schema: COPYRIGHT_AUDIT_OUTPUT_SCHEMA,
      render: (_args, value) => {
        if (!value.ok) {
          return [{ type: 'text', text: `dataset_copyright_audit failed (${value.error?.code ?? 'ERROR'}): ${value.error?.message ?? 'unknown error'}` }]
        }
        const report = value.report as CopyrightAuditReport | undefined
        if (report === undefined) {
          return [{ type: 'text', text: 'dataset_copyright_audit: no report' }]
        }
        return [{ type: 'text', text: report.checklistMarkdown }]
      },
    },
    async execute(args: unknown, exec?: { signal?: AbortSignal }) {
      if (exec?.signal?.aborted) return { ok: false as const, error: { code: 'ABORTED', message: 'dataset_copyright_audit cancelled' } }
      const req = args as {
        datasets?: DatasetBomEntry[]
        commercialUse?: boolean
        jurisdictions?: ('CN' | 'EU' | 'US')[]
        isSme?: boolean
      }
      if (!Array.isArray(req.datasets) || req.datasets.length === 0) {
        return {
          ok: false as const,
          error: { code: 'INVALID_INPUT', message: 'datasets must be a non-empty array of DatasetBomEntry objects' },
        }
      }
      const opts: CopyrightAuditOptions = {
        commercialUse: req.commercialUse ?? true,
        jurisdictions: req.jurisdictions ?? ['CN'],
        isSme: req.isSme ?? false,
      }
      const report = auditTrainingCopyright(req.datasets, opts)
      return { ok: true as const, report: report as never }
    },
  })
}

export function makeDatasetAttributionManifestTool() {
  return defineTool({
    name: 'dataset_attribution_manifest',
    description:
      'Generate a structured NOTICE / ATTRIBUTION manifest for all datasets in a training mixture that require attribution or OpenRAIL Attachment A flow-down.',
    isConcurrencySafe: () => true,
    parameters: {
      datasets: {
        type: 'json',
        required: true,
        description: 'Array of DatasetBomEntry objects.',
      },
    },
    output: {
      schema: ATTRIBUTION_OUTPUT_SCHEMA,
      render: (_args, value) => {
        if (!value.ok) {
          return [{ type: 'text', text: `dataset_attribution_manifest failed (${value.error?.code ?? 'ERROR'}): ${value.error?.message ?? 'unknown error'}` }]
        }
        const entries = (value.attributionManifest as readonly AttributionEntry[] | undefined) ?? []
        const lines = [`dataset_attribution_manifest: ${entries.length} dataset(s)`]
        for (const entry of entries) {
          lines.push(`- ${entry.datasetId} (${entry.license}): ${entry.attributionText}${entry.noticeText ? ` | notice: ${entry.noticeText}` : ''}${entry.railAttachmentAFlowDown ? ' [OpenRAIL-M Attachment A]' : ''}`)
        }
        if (value.disclaimer) lines.push('', `> ${value.disclaimer}`)
        return [{ type: 'text', text: lines.join('\n') }]
      },
    },
    async execute(args: unknown, exec?: { signal?: AbortSignal }) {
      if (exec?.signal?.aborted) return { ok: false as const, error: { code: 'ABORTED', message: 'dataset_attribution_manifest cancelled' } }
      const req = args as { datasets?: DatasetBomEntry[] }
      if (!Array.isArray(req.datasets) || req.datasets.length === 0) {
        return {
          ok: false as const,
          error: { code: 'INVALID_INPUT', message: 'datasets must be a non-empty array of DatasetBomEntry objects' },
        }
      }
      const report = auditTrainingCopyright(req.datasets, { commercialUse: true })
      return {
        ok: true as const,
        attributionManifest: report.attributionManifest as never,
        disclaimer: report.disclaimer,
      }
    },
  })
}

export function makeDatasetCopyrightDiscoverTool() {
  return defineTool({
    name: 'dataset_copyright_discover',
    description:
      'Scan one or more local dataset directories offline for HuggingFace README.md YAML frontmatter, dataset_info.json, datapackage.json, Croissant JSON-LD, LICENSE, and NOTICE files, normalize into DatasetBomEntry records, and optionally run dataset_copyright_audit immediately.',
    isConcurrencySafe: () => true,
    parameters: {
      dirPath: {
        type: 'string',
        description: 'Single local dataset directory path to inspect.',
      },
      dirPaths: {
        type: 'json',
        description: 'Optional array of local dataset directory paths for mixture Data-BOM discovery.',
      },
      modality: {
        type: 'string',
        description: 'Optional default modality override (text | code | image | audio | video | multimodal).',
      },
      runAudit: {
        type: 'boolean',
        description: 'Whether to immediately run auditTrainingCopyright on discovered entries (default: true).',
      },
      commercialUse: {
        type: 'boolean',
        description: 'Commercial use flag passed to auditTrainingCopyright (default: true).',
      },
      jurisdictions: {
        type: 'json',
        description: 'Jurisdictions array passed to auditTrainingCopyright (default: ["CN"]).',
      },
    },
    output: {
      schema: DISCOVER_OUTPUT_SCHEMA,
      render: (_args, value) => {
        if (!value.ok) {
          return [{ type: 'text', text: `dataset_copyright_discover failed (${value.error?.code ?? 'ERROR'}): ${value.error?.message ?? 'unknown error'}` }]
        }
        const discovered = (value.discovered as readonly DiscoveredDatasetResult[] | undefined) ?? []
        const lines = [`dataset_copyright_discover: scanned ${discovered.length} director(y|ies)`]
        for (const item of discovered) {
          lines.push(
            `- ${item.entry.datasetId}: license=${item.entry.license ?? 'UNKNOWN'} modality=${item.entry.modality} files=[${item.discoveredFiles.join(', ')}]`,
          )
        }
        const report = value.report as CopyrightAuditReport | undefined
        if (report) {
          lines.push('', report.checklistMarkdown)
        }
        return [{ type: 'text', text: lines.join('\n') }]
      },
    },
    async execute(args: unknown, exec?: { signal?: AbortSignal }) {
      if (exec?.signal?.aborted) return { ok: false as const, error: { code: 'ABORTED', message: 'dataset_copyright_discover cancelled' } }
      const req = args as {
        dirPath?: string
        dirPaths?: string[]
        modality?: DatasetModality
        runAudit?: boolean
        commercialUse?: boolean
        jurisdictions?: ('CN' | 'EU' | 'US')[]
      }
      const targets: string[] = []
      if (typeof req.dirPath === 'string' && req.dirPath.trim()) targets.push(req.dirPath.trim())
      if (Array.isArray(req.dirPaths)) {
        for (const p of req.dirPaths) {
          if (typeof p === 'string' && p.trim()) targets.push(p.trim())
        }
      }
      if (targets.length === 0) {
        return {
          ok: false as const,
          error: { code: 'INVALID_INPUT', message: 'Provide dirPath or a non-empty dirPaths array.' },
        }
      }
      try {
        const discovered: DiscoveredDatasetResult[] = []
        for (const dir of targets) {
          discovered.push(
            await discoverLocalDatasetMetadata(dir, req.modality !== undefined ? { modality: req.modality } : {}),
          )
        }
        const shouldAudit = req.runAudit ?? true
        const report = shouldAudit
          ? auditTrainingCopyright(
              discovered.map((d) => d.entry),
              {
                commercialUse: req.commercialUse ?? true,
                jurisdictions: req.jurisdictions ?? ['CN'],
              },
            )
          : undefined
        return {
          ok: true as const,
          discovered: discovered as never,
          ...(report !== undefined ? { report: report as never } : {}),
        }
      } catch (err) {
        return {
          ok: false as const,
          error: { code: 'DISCOVER_FAILED', message: err instanceof Error ? err.message : String(err) },
        }
      }
    },
  })
}
