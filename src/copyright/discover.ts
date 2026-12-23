/**
 * Local dataset directory metadata auto-scanner for `dsh-dataset-card`.
 *
 * Strictly offline (`network:none`): reads bounded metadata files from a local
 * directory (HuggingFace `README.md` YAML frontmatter, `dataset_info.json`,
 * `datapackage.json`, Croissant JSON-LD `croissant.json` / `*.jsonld`,
 * `LICENSE*`, `NOTICE*` / `ATTRIBUTION*`) and synthesizes a normalized
 * `DatasetBomEntry` without touching large data shards.
 */

import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import type { DatasetBomEntry, DatasetModality } from './audit.ts'

const MAX_METADATA_BYTES = 512 * 1024

export interface DiscoverDatasetOptions {
  readonly datasetId?: string
  readonly modality?: DatasetModality
  readonly weight?: number
}

export interface DiscoveredDatasetResult {
  readonly dirPath: string
  readonly entry: DatasetBomEntry
  readonly discoveredFiles: readonly string[]
  readonly inferredFields: Readonly<Record<string, string>>
  readonly warnings: readonly string[]
}

const LICENSE_SIGNATURES: readonly { spdx: string; re: RegExp }[] = [
  { spdx: 'CC-BY-NC-SA-4.0', re: /Attribution-NonCommercial-ShareAlike\s*4\.0|CC-BY-NC-SA-4\.0/iu },
  { spdx: 'CC-BY-NC-4.0', re: /Attribution-NonCommercial\s*4\.0|CC-BY-NC-4\.0/iu },
  { spdx: 'CC-BY-SA-4.0', re: /Attribution-ShareAlike\s*4\.0|CC-BY-SA-4\.0/iu },
  { spdx: 'CC-BY-4.0', re: /Attribution\s*4\.0\s*International|CC-BY-4\.0/iu },
  { spdx: 'CC0-1.0', re: /CC0\s*1\.0|Creative\s+Commons\s+Zero/iu },
  { spdx: 'Apache-2.0', re: /Apache\s+License[\s,]+Version\s*2\.0|Apache-2\.0/iu },
  { spdx: 'MIT', re: /\bMIT\s+License\b|Permission\s+is\s+hereby\s+granted,\s+free\s+of\s+charge/iu },
  { spdx: 'BSD-3-Clause', re: /Redistribution\s+and\s+use\s+in\s+source\s+and\s+binary\s+forms.*neither\s+the\s+name/isu },
  { spdx: 'GPL-3.0-only', re: /GNU\s+GENERAL\s+PUBLIC\s+LICENSE[\s\S]{0,60}Version\s*3/iu },
  { spdx: 'CDLA-Permissive-2.0', re: /Community\s+Data\s+License\s+Agreement\s*[—–-]\s*Permissive\s*[—–-]\s*Version\s*2\.0|CDLA-Permissive-2\.0/iu },
  { spdx: 'OpenRAIL-M', re: /OpenRAIL-M|Responsible\s+AI\s+License/iu },
]

async function readBoundedUtf8(filePath: string): Promise<{ text: string; bytes: Buffer } | null> {
  try {
    const st = await fs.stat(filePath)
    if (!st.isFile()) return null
    const fh = await fs.open(filePath, 'r')
    try {
      const size = Math.min(st.size, MAX_METADATA_BYTES)
      const buf = Buffer.alloc(size)
      const { bytesRead } = await fh.read(buf, 0, size, 0)
      const sliced = buf.subarray(0, bytesRead)
      return { text: sliced.toString('utf8'), bytes: sliced }
    } finally {
      await fh.close()
    }
  } catch {
    return null
  }
}

function unquoteYaml(val: string): string {
  const s = val.trim()
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).trim()
  }
  return s
}

/**
 * Minimal zero-dependency YAML frontmatter parser for HuggingFace dataset cards.
 */
function parseYamlFrontmatter(markdown: string): Record<string, string | string[]> {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u)
  if (!match) return {}
  const body = match[1] ?? ''
  const result: Record<string, string | string[]> = {}
  let currentKey: string | null = null

  for (const rawLine of body.split(/\r?\n/u)) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const listMatch = rawLine.match(/^\s+-\s+(.+)$/u)
    if (listMatch && currentKey) {
      const item = unquoteYaml(listMatch[1] ?? '')
      const prev = result[currentKey]
      if (Array.isArray(prev)) prev.push(item)
      else result[currentKey] = [item]
      continue
    }
    const kvMatch = rawLine.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/u)
    if (kvMatch) {
      const key = kvMatch[1] ?? ''
      const val = (kvMatch[2] ?? '').trim()
      currentKey = key
      if (!val) {
        result[key] = []
      } else if (val.startsWith('[') && val.endsWith(']')) {
        result[key] = val
          .slice(1, -1)
          .split(',')
          .map((item) => unquoteYaml(item))
          .filter(Boolean)
      } else {
        result[key] = unquoteYaml(val)
      }
    }
  }
  return result
}

function inferModalityFromTaskCategories(tasks: readonly string[]): DatasetModality | undefined {
  const joined = tasks.join(' ').toLowerCase()
  if (!joined) return undefined
  if (joined.includes('image') || joined.includes('vision') || joined.includes('object-detection')) return 'image'
  if (joined.includes('audio') || joined.includes('speech')) return 'audio'
  if (joined.includes('video')) return 'video'
  if (joined.includes('code')) return 'code'
  if (joined.includes('multimodal') || joined.includes('visual-question')) return 'multimodal'
  return 'text'
}

function detectLicenseFromText(text: string): string | undefined {
  const head = text.slice(0, 4096)
  for (const sig of LICENSE_SIGNATURES) {
    if (sig.re.test(head)) return sig.spdx
  }
  return undefined
}

function firstString(v: unknown): string | undefined {
  if (typeof v === 'string' && v.trim().length > 0) return v.trim()
  if (Array.isArray(v)) {
    for (const item of v) {
      if (typeof item === 'string' && item.trim().length > 0) return item.trim()
    }
  }
  return undefined
}

/**
 * Scan a local dataset directory for standard metadata files and build a normalized
 * `DatasetBomEntry` suitable for `auditTrainingCopyright`.
 */
export async function discoverLocalDatasetMetadata(
  dirPath: string,
  options: DiscoverDatasetOptions = {},
): Promise<DiscoveredDatasetResult> {
  const resolvedDir = path.resolve(dirPath)
  const dirEntries = await fs.readdir(resolvedDir, { withFileTypes: true })
  const fileNames = dirEntries.filter((e) => e.isFile()).map((e) => e.name).sort()

  const discoveredFiles: string[] = []
  const inferredFields: Record<string, string> = {}
  const warnings: string[] = []
  const digest = createHash('sha256')

  let name: string | undefined
  let license: string | undefined
  let modality: DatasetModality | undefined = options.modality
  let attributionText: string | undefined
  let noticeText: string | undefined
  let sourceRef: string | undefined
  let snapshotDate: string | undefined

  const recordFile = (fileName: string, bytes: Buffer) => {
    discoveredFiles.push(fileName)
    digest.update(fileName, 'utf8')
    digest.update('\0', 'utf8')
    digest.update(bytes)
    digest.update('\0', 'utf8')
  }

  // 1. README.md YAML frontmatter (HuggingFace dataset card)
  const readmeFile = fileNames.find((f) => /^readme\.md$/iu.test(f))
  if (readmeFile) {
    const loaded = await readBoundedUtf8(path.join(resolvedDir, readmeFile))
    if (loaded) {
      recordFile(readmeFile, loaded.bytes)
      const fm = parseYamlFrontmatter(loaded.text)
      const fmName = firstString(fm.pretty_name)
      if (fmName && !name) {
        name = fmName
        inferredFields.name = readmeFile
      }
      const fmLicense = firstString(fm.license_name) ?? firstString(fm.license)
      if (fmLicense && !license) {
        license = fmLicense
        inferredFields.license = readmeFile
      }
      const fmSource = firstString(fm.source_datasets)
      if (fmSource && !sourceRef) {
        sourceRef = fmSource
        inferredFields.sourceRef = readmeFile
      }
      if (!modality && Array.isArray(fm.task_categories)) {
        const inferred = inferModalityFromTaskCategories(fm.task_categories)
        if (inferred) {
          modality = inferred
          inferredFields.modality = readmeFile
        }
      }
    }
  }

  // 2. HuggingFace dataset_info.json
  const dsInfoFile = fileNames.find((f) => /^dataset_info\.json$/iu.test(f))
  if (dsInfoFile) {
    const loaded = await readBoundedUtf8(path.join(resolvedDir, dsInfoFile))
    if (loaded) {
      recordFile(dsInfoFile, loaded.bytes)
      try {
        const parsed = JSON.parse(loaded.text) as Record<string, unknown>
        if (!name && typeof parsed.dataset_name === 'string' && parsed.dataset_name.trim()) {
          name = parsed.dataset_name.trim()
          inferredFields.name = dsInfoFile
        }
        if (!license && typeof parsed.license === 'string' && parsed.license.trim()) {
          license = parsed.license.trim()
          inferredFields.license = dsInfoFile
        }
        if (!attributionText && typeof parsed.citation === 'string' && parsed.citation.trim()) {
          attributionText = parsed.citation.trim().slice(0, 400)
          inferredFields.attributionText = dsInfoFile
        }
      } catch {
        warnings.push(`${dsInfoFile}: invalid JSON, skipped`)
      }
    }
  }

  // 3. Frictionless datapackage.json
  const dpFile = fileNames.find((f) => /^datapackage\.json$/iu.test(f))
  if (dpFile) {
    const loaded = await readBoundedUtf8(path.join(resolvedDir, dpFile))
    if (loaded) {
      recordFile(dpFile, loaded.bytes)
      try {
        const parsed = JSON.parse(loaded.text) as {
          name?: string
          title?: string
          licenses?: { name?: string; title?: string }[]
          created?: string
        }
        if (!name && (parsed.title || parsed.name)) {
          name = (parsed.title ?? parsed.name)?.trim()
          inferredFields.name = dpFile
        }
        if (!license && Array.isArray(parsed.licenses) && parsed.licenses.length > 0) {
          const lic = parsed.licenses[0]?.name ?? parsed.licenses[0]?.title
          if (lic && lic.trim()) {
            license = lic.trim()
            inferredFields.license = dpFile
          }
        }
        if (!snapshotDate && typeof parsed.created === 'string' && parsed.created.trim()) {
          snapshotDate = parsed.created.trim().slice(0, 10)
          inferredFields.snapshotDate = dpFile
        }
      } catch {
        warnings.push(`${dpFile}: invalid JSON, skipped`)
      }
    }
  }

  // 4. Croissant JSON-LD (croissant.json or *.jsonld)
  const croissantFile = fileNames.find((f) => /^croissant\.json$/iu.test(f) || /\.jsonld$/iu.test(f))
  if (croissantFile) {
    const loaded = await readBoundedUtf8(path.join(resolvedDir, croissantFile))
    if (loaded) {
      recordFile(croissantFile, loaded.bytes)
      try {
        const parsed = JSON.parse(loaded.text) as Record<string, unknown>
        if (!name && typeof parsed.name === 'string' && parsed.name.trim()) {
          name = parsed.name.trim()
          inferredFields.name = croissantFile
        }
        if (!license && typeof parsed.license === 'string' && parsed.license.trim()) {
          license = parsed.license.trim()
          inferredFields.license = croissantFile
        }
        if (!attributionText && typeof parsed.citation === 'string' && parsed.citation.trim()) {
          attributionText = parsed.citation.trim().slice(0, 400)
          inferredFields.attributionText = croissantFile
        }
        if (!snapshotDate && typeof parsed.datePublished === 'string' && parsed.datePublished.trim()) {
          snapshotDate = parsed.datePublished.trim().slice(0, 10)
          inferredFields.snapshotDate = croissantFile
        }
      } catch {
        warnings.push(`${croissantFile}: invalid JSON-LD, skipped`)
      }
    }
  }

  // 5. LICENSE / COPYING file fallback
  const licenseFile = fileNames.find((f) => /^(?:license|copying)(?:\.(?:txt|md))?$/iu.test(f))
  if (licenseFile) {
    const loaded = await readBoundedUtf8(path.join(resolvedDir, licenseFile))
    if (loaded) {
      recordFile(licenseFile, loaded.bytes)
      if (!license) {
        const detected = detectLicenseFromText(loaded.text)
        if (detected) {
          license = detected
          inferredFields.license = licenseFile
        } else {
          warnings.push(`${licenseFile}: license file found but SPDX identifier could not be inferred automatically`)
        }
      }
    }
  }

  // 6. NOTICE / ATTRIBUTION file
  const noticeFile = fileNames.find((f) => /^(?:notice|attribution)(?:\.(?:txt|md))?$/iu.test(f))
  if (noticeFile) {
    const loaded = await readBoundedUtf8(path.join(resolvedDir, noticeFile))
    if (loaded) {
      recordFile(noticeFile, loaded.bytes)
      const excerpt = loaded.text.trim().slice(0, 400)
      if (excerpt) {
        noticeText = excerpt
        inferredFields.noticeText = noticeFile
        if (!attributionText) {
          attributionText = excerpt
          inferredFields.attributionText = noticeFile
        }
      }
    }
  }

  if (discoveredFiles.length === 0) {
    warnings.push('No standard dataset metadata files (README.md, dataset_info.json, datapackage.json, croissant.json, LICENSE, NOTICE) were found in this directory.')
  }

  const datasetId = options.datasetId ?? path.basename(resolvedDir)
  const revisionOrSha256 =
    discoveredFiles.length > 0 ? `sha256:${digest.digest('hex')}` : undefined

  const entry: DatasetBomEntry = {
    datasetId,
    modality: modality ?? 'text',
    ...(name !== undefined ? { name } : {}),
    ...(license !== undefined ? { license } : {}),
    ...(options.weight !== undefined ? { weight: options.weight } : {}),
    sourceRef: sourceRef ?? `local:${path.basename(resolvedDir)}`,
    ...(snapshotDate !== undefined ? { snapshotDate } : {}),
    ...(revisionOrSha256 !== undefined ? { revisionOrSha256 } : {}),
    ...(attributionText !== undefined ? { attributionText } : {}),
    ...(noticeText !== undefined ? { noticeText } : {}),
  }

  return {
    dirPath: resolvedDir,
    entry,
    discoveredFiles,
    inferredFields,
    warnings,
  }
}
