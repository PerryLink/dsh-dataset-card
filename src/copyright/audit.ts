/**
 * Training data copyright compliance checklist, mixture Data-BOM contamination
 * propagation, attribution manifest generation, and TC260-003 / EU AI Act Art. 53(1)(d)
 * summary helper. Strictly offline (`network:none`).
 */

export type DatasetModality = 'text' | 'code' | 'image' | 'audio' | 'video' | 'multimodal'

export type ComplianceStatus = 'CLEAN' | 'PASS_WITH_OBLIGATIONS' | 'RESTRICTED' | 'BLOCKED'

export interface DatasetBomEntry {
  readonly datasetId: string
  readonly name?: string
  readonly modality: DatasetModality
  readonly license?: string
  readonly weight?: number
  readonly sourceRef?: string
  readonly snapshotDate?: string
  readonly revisionOrSha256?: string
  readonly attributionText?: string
  readonly noticeText?: string
  readonly containsHumanBiometrics?: boolean
  readonly biometricConsentVerified?: boolean
  readonly isSynthetic?: boolean
  readonly teacherModel?: string
  readonly teacherLicenseOrTos?: string
  readonly distillationPermitted?: boolean
  readonly aiLabelingCompliant?: boolean
  readonly illegalRate?: number
  readonly sampleRatio?: number
  readonly passRate?: number
  readonly topDomains?: readonly string[]
}

export interface CopyrightAuditOptions {
  readonly commercialUse?: boolean
  readonly jurisdictions?: readonly ('CN' | 'EU' | 'US')[]
  readonly isSme?: boolean
}

export interface ChecklistItem {
  readonly ruleId: string
  readonly datasetId: string
  readonly checked: boolean
  readonly severity: 'error' | 'warn' | 'info'
  readonly status: 'PASS' | 'WARN' | 'BLOCK'
  readonly title: string
  readonly detail: string
}

export interface AttributionEntry {
  readonly datasetId: string
  readonly license: string
  readonly attributionText: string
  readonly noticeText?: string
  readonly railAttachmentAFlowDown: boolean
}

export interface EuAiActSummary {
  readonly templateVersion: 'EU-AI-Office-2025-07-24'
  readonly entityTier: 'SME' | 'LARGE_PROVIDER'
  readonly disclosureCapNote: string
  readonly modalities: readonly DatasetModality[]
  readonly disclosedDomains: readonly string[]
  readonly totalSourceCount: number
}

export interface CopyrightAuditReport {
  readonly status: ComplianceStatus
  readonly blocked: boolean
  readonly disclaimer: string
  readonly jurisdictionFlags: readonly string[]
  readonly normalizedWeights: Readonly<Record<string, number>>
  readonly checklist: readonly ChecklistItem[]
  readonly attributionManifest: readonly AttributionEntry[]
  readonly euAiActSummary?: EuAiActSummary
  readonly checklistMarkdown: string
}

export const COPYRIGHT_AUDIT_DISCLAIMER =
  '仅作训练数据溯源、许可证冲突、署名义务与合规清单辅助核验，不构成正式法律意见；中国现行《著作权法》无广义法定文本与数据挖掘（TDM）例外，商业训练前请结合原始权利链完成法务复核。'

const CODE_LICENSES = new Set(['MIT', 'APACHE-2.0', 'BSD-2-CLAUSE', 'BSD-3-CLAUSE', 'ISC'])
const COPYLEFT_PREFIXES = ['CC-BY-SA', 'GPL', 'AGPL', 'ODBL']
const ATTRIBUTION_PREFIXES = ['CC-BY', 'APACHE-2.0', 'MIT', 'BSD', 'ODBL']

const STATUS_RANK: Record<ComplianceStatus, number> = {
  CLEAN: 0,
  PASS_WITH_OBLIGATIONS: 1,
  RESTRICTED: 2,
  BLOCKED: 3,
}

function escalate(current: ComplianceStatus, next: ComplianceStatus): ComplianceStatus {
  return STATUS_RANK[next] > STATUS_RANK[current] ? next : current
}

export function buildEuAiActSummary(
  entries: readonly DatasetBomEntry[],
  isSme: boolean,
): EuAiActSummary {
  const allDomains = [...new Set(entries.flatMap((e) => e.topDomains ?? []))]
  const cap = isSme
    ? Math.min(1000, Math.max(1, Math.ceil(allDomains.length * 0.05)))
    : Math.max(1, Math.ceil(allDomains.length * 0.1))
  const disclosedDomains = allDomains.length === 0 ? [] : allDomains.slice(0, cap)
  return {
    templateVersion: 'EU-AI-Office-2025-07-24',
    entityTier: isSme ? 'SME' : 'LARGE_PROVIDER',
    disclosureCapNote: isSme
      ? 'SME tier: disclose top 5% (capped at 1,000) scraped domains while keeping exact mixture weights as trade secrets.'
      : 'Large provider tier: disclose top 10% scraped domains while keeping exact mixture weights as trade secrets.',
    modalities: [...new Set(entries.map((e) => e.modality))],
    disclosedDomains,
    totalSourceCount: entries.length,
  }
}

export function renderCopyrightChecklistMarkdown(
  status: ComplianceStatus,
  checklist: readonly ChecklistItem[],
  jurisdictionFlags: readonly string[],
): string {
  const lines: string[] = [
    `# 训练数据版权合规核查清单（总评：${status}）`,
    '',
    `> ${COPYRIGHT_AUDIT_DISCLAIMER}`,
    '',
  ]
  if (jurisdictionFlags.length > 0) {
    lines.push(`**法域红线提示**：${jurisdictionFlags.join(' · ')}`, '')
  }
  for (const item of checklist) {
    const box = item.status === 'PASS' ? '[x]' : item.status === 'BLOCK' ? '[!]' : '[ ]'
    lines.push(`- ${box} **${item.ruleId}** (${item.datasetId}) ${item.title} — ${item.detail}`)
  }
  return lines.join('\n')
}

export function auditTrainingCopyright(
  entries: readonly DatasetBomEntry[],
  options: CopyrightAuditOptions = {},
): CopyrightAuditReport {
  const commercialUse = options.commercialUse ?? true
  const jurisdictions = options.jurisdictions ?? ['CN']
  const isSme = options.isSme ?? false

  let status: ComplianceStatus = 'CLEAN'
  const checklist: ChecklistItem[] = []
  const attributionManifest: AttributionEntry[] = []
  const jurisdictionFlags: string[] = []

  // DAG weight normalization
  const rawWeightSum = entries.reduce((acc, e) => acc + (e.weight ?? 1), 0) || 1
  const normalizedWeights: Record<string, number> = {}
  for (const e of entries) {
    normalizedWeights[e.datasetId] = Number(((e.weight ?? 1) / rawWeightSum).toFixed(4))
  }

  // AI-CR-006: CN has no broad statutory TDM exception
  if (jurisdictions.includes('CN')) {
    jurisdictionFlags.push('NO_STATUTORY_TDM_EXCEPTION（中国现行著作权法无广义商业 TDM 例外）')
    checklist.push({
      ruleId: 'AI-CR-006',
      datasetId: 'MIXTURE_BOM',
      checked: false,
      severity: 'warn',
      status: 'WARN',
      title: '中国法下无广义法定 TDM 例外',
      detail: '面向中国境内商业训练须逐项确认授权链或公有领域依据，不可直接援引广义合理使用。',
    })
  }

  for (const entry of entries) {
    const rawLic = (entry.license ?? '').trim()
    const upperLic = rawLic.toUpperCase()

    // AI-CR-001: missing license
    if (!rawLic || upperLic === 'UNKNOWN' || upperLic === 'ALL RIGHTS RESERVED') {
      status = escalate(status, 'BLOCKED')
      checklist.push({
        ruleId: 'AI-CR-001',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'error',
        status: 'BLOCK',
        title: '缺少明确许可证声明',
        detail: '未声明有效 SPDX 许可证，按保留全部权利处理，阻断商业训练。',
      })
    } else {
      checklist.push({
        ruleId: 'AI-CR-001',
        datasetId: entry.datasetId,
        checked: true,
        severity: 'info',
        status: 'PASS',
        title: '已声明许可证',
        detail: `许可证：${rawLic}`,
      })
    }

    // AI-CR-002: license-laundering heuristic
    if (entry.modality !== 'code' && CODE_LICENSES.has(upperLic) && !entry.sourceRef) {
      status = escalate(status, 'RESTRICTED')
      checklist.push({
        ruleId: 'AI-CR-002',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'warn',
        status: 'WARN',
        title: '疑似许可证洗白（License Laundering）',
        detail: `非代码模态（${entry.modality}）声明软件许可 ${rawLic} 且缺少上游原始 sourceRef，请核查原权利人授权。`,
      })
    }

    // AI-CR-003: CC-BY-NC blocks commercial use
    if (commercialUse && (upperLic.includes('-NC') || upperLic.includes('NON-COMMERCIAL'))) {
      status = escalate(status, 'BLOCKED')
      checklist.push({
        ruleId: 'AI-CR-003',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'error',
        status: 'BLOCK',
        title: '非商业许可（NC）用于商业训练阻断',
        detail: `许可证 ${rawLic} 禁止商业用途，在 commercialUse=true 模式下强制阻断。`,
      })
    }

    // AI-CR-004: copyleft / ShareAlike contamination propagation
    if (COPYLEFT_PREFIXES.some((p) => upperLic.startsWith(p))) {
      status = escalate(status, 'RESTRICTED')
      checklist.push({
        ruleId: 'AI-CR-004',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'warn',
        status: 'WARN',
        title: '混合配比含 ShareAlike / Copyleft 污染风险',
        detail: `权重 ${normalizedWeights[entry.datasetId]} 的数据源采用 ${rawLic}，须评估衍生数据集与权重分发传导义务。`,
      })
    }

    // AI-CR-005: OpenRAIL-M Attachment A flow-down
    const isRail = upperLic.includes('RAIL')
    if (isRail) {
      status = escalate(status, 'PASS_WITH_OBLIGATIONS')
      checklist.push({
        ruleId: 'AI-CR-005',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'warn',
        status: 'WARN',
        title: 'OpenRAIL 附件 A 使用限制传导',
        detail: `须在下游模型卡与分发协议中保留 ${rawLic} 附件 A（Use-based Restrictions）。`,
      })
    }

    // AI-CR-007: personality / likeness / voice / biometric gate (Civil Code Art. 1023)
    if (entry.containsHumanBiometrics && entry.biometricConsentVerified !== true) {
      status = escalate(status, 'BLOCKED')
      checklist.push({
        ruleId: 'AI-CR-007',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'error',
        status: 'BLOCK',
        title: '自然人肖像/声音/生物识别缺少单独授权（民法典第1023条）',
        detail: '含人脸、声音或生物特征语料未确认取得单独知情同意，强制阻断。',
      })
    }

    // AI-CR-008 & AI-CR-009: synthetic-data lineage, teacher-model ToS, and GB 45438-2025 labeling
    if (entry.isSynthetic) {
      if (entry.distillationPermitted === false) {
        status = escalate(status, 'BLOCKED')
        checklist.push({
          ruleId: 'AI-CR-008',
          datasetId: entry.datasetId,
          checked: false,
          severity: 'error',
          status: 'BLOCK',
          title: '合成数据违反教师模型 ToS（禁止蒸馏/竞品训练）',
          detail: `教师模型 ${entry.teacherModel ?? '(未声明)'} 明确禁止蒸馏训练，已阻断。`,
        })
      } else if (!entry.teacherModel || entry.distillationPermitted === undefined) {
        status = escalate(status, 'RESTRICTED')
        checklist.push({
          ruleId: 'AI-CR-008',
          datasetId: entry.datasetId,
          checked: false,
          severity: 'warn',
          status: 'WARN',
          title: '合成数据教师模型谱系或 ToS 声明不完整',
          detail: '请补齐 teacherModel、teacherLicenseOrTos 及 distillationPermitted 字段。',
        })
      }
      if (entry.aiLabelingCompliant !== true) {
        status = escalate(status, 'PASS_WITH_OBLIGATIONS')
        checklist.push({
          ruleId: 'AI-CR-009',
          datasetId: entry.datasetId,
          checked: false,
          severity: 'warn',
          status: 'WARN',
          title: '2025《人工智能生成合成内容标识办法》（GB 45438—2025）核查',
          detail: '合成语料须确认显式/隐式元数据标识完整且未被恶意剥离。',
        })
      }
    }

    // AI-CR-010 & AI-CR-011: TC260-003 sampling thresholds
    if (typeof entry.illegalRate === 'number' && entry.illegalRate > 0.05) {
      status = escalate(status, 'BLOCKED')
      checklist.push({
        ruleId: 'AI-CR-010',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'error',
        status: 'BLOCK',
        title: 'TC260-003 §5.1 违法不良信息占比超过 5% 阻断',
        detail: `实测比例 ${(entry.illegalRate * 100).toFixed(2)}% > 5%，应整源剔除。`,
      })
    }
    if (
      (typeof entry.sampleRatio === 'number' && entry.sampleRatio < 0.1) ||
      (typeof entry.passRate === 'number' && entry.passRate < 0.98)
    ) {
      status = escalate(status, 'RESTRICTED')
      checklist.push({
        ruleId: 'AI-CR-011',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'warn',
        status: 'WARN',
        title: 'TC260-003 §9.2 抽检比例或安全合格率未达门槛',
        detail: `要求抽检比例 ≥10% 且合格率 ≥98%（当前 sampleRatio=${entry.sampleRatio ?? '未填'}, passRate=${entry.passRate ?? '未填'}）。`,
      })
    }

    // AI-CR-013: attribution and NOTICE list
    const needsAttribution = ATTRIBUTION_PREFIXES.some((p) => upperLic.startsWith(p))
    if (needsAttribution) {
      status = escalate(status, 'PASS_WITH_OBLIGATIONS')
      if (!entry.attributionText) {
        checklist.push({
          ruleId: 'AI-CR-013',
          datasetId: entry.datasetId,
          checked: false,
          severity: 'warn',
          status: 'WARN',
          title: '缺少必填署名（Attribution）或 NOTICE 声明',
          detail: `许可证 ${rawLic} 要求保留原作者署名与版权声明。`,
        })
      } else {
        checklist.push({
          ruleId: 'AI-CR-013',
          datasetId: entry.datasetId,
          checked: true,
          severity: 'info',
          status: 'PASS',
          title: '署名信息已收录至 ATTRIBUTION 清单',
          detail: entry.attributionText,
        })
      }
      attributionManifest.push({
        datasetId: entry.datasetId,
        license: rawLic,
        attributionText: entry.attributionText ?? `[待补齐 ${entry.datasetId} 原作者署名]`,
        ...(entry.noticeText ? { noticeText: entry.noticeText } : {}),
        railAttachmentAFlowDown: isRail,
      })
    }

    // AI-CR-014: three provenance elements
    if (!entry.sourceRef || !entry.snapshotDate || !entry.revisionOrSha256) {
      checklist.push({
        ruleId: 'AI-CR-014',
        datasetId: entry.datasetId,
        checked: false,
        severity: 'warn',
        status: 'WARN',
        title: '溯源字段（sourceRef / snapshotDate / revisionOrSha256）不完整',
        detail: '建议补齐采集来源、快照日期与版本哈希以形成可审计证据链。',
      })
    } else {
      checklist.push({
        ruleId: 'AI-CR-014',
        datasetId: entry.datasetId,
        checked: true,
        severity: 'info',
        status: 'PASS',
        title: '溯源三要素齐备',
        detail: `${entry.sourceRef} @ ${entry.snapshotDate}`,
      })
    }
  }

  const euAiActSummary = jurisdictions.includes('EU')
    ? buildEuAiActSummary(entries, isSme)
    : undefined

  return {
    status,
    blocked: status === 'BLOCKED',
    disclaimer: COPYRIGHT_AUDIT_DISCLAIMER,
    jurisdictionFlags,
    normalizedWeights,
    checklist,
    attributionManifest,
    ...(euAiActSummary ? { euAiActSummary } : {}),
    checklistMarkdown: renderCopyrightChecklistMarkdown(status, checklist, jurisdictionFlags),
  }
}
