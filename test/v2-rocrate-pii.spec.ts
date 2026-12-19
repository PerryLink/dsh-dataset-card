import { describe, expect, it } from 'vitest';
import { validateDatasetCardExport } from '../src/v2-rocrate-pii.js';

describe('dsh-dataset-card v2 RO-Crate 1.2.0 and PII pre-export check', () => {
  it('blocks leaked secrets and accepts clean RO-Crate 1.2.0 metadata', () => {
    expect(
      validateDatasetCardExport({
        name: 'open-bench',
        license: 'CC-BY-4.0',
        descriptionText: 'Clean summary',
        roCrateVersion: '1.2.0',
      }).ok,
    ).toBe(true);
    expect(
      validateDatasetCardExport({
        name: 'open-bench',
        license: 'CC-BY-4.0',
        descriptionText: 'token sk-1234567890abcdefghijklmno',
      }).errors,
    ).toContain('leaked_secret_detected');
  });
});
