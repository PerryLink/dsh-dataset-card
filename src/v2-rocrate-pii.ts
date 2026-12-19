export const RO_CRATE_TARGET_VERSION = '1.2.0';

const SECRET_RE = /\b(?:sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16})\b/;
const CN_ID_RE = /\b[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx]\b/;

/**
 * Validates dataset card readiness for RO-Crate 1.2.0 export and blocks PII/secret leaks.
 */
export function validateDatasetCardExport(input: {
  name: string;
  license: string;
  descriptionText: string;
  roCrateVersion?: string;
}): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!input.name.trim()) errors.push('missing_dataset_name');
  if (!input.license.trim()) errors.push('missing_license');
  if (input.roCrateVersion && input.roCrateVersion !== RO_CRATE_TARGET_VERSION) {
    errors.push(`ro_crate_version_mismatch:${input.roCrateVersion}`);
  }
  if (SECRET_RE.test(input.descriptionText)) errors.push('leaked_secret_detected');
  if (CN_ID_RE.test(input.descriptionText)) errors.push('leaked_pii_id_detected');
  return { ok: errors.length === 0, errors };
}
