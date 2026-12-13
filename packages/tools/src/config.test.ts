import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ConfigError, loadConfig } from './config.js';

const dir = mkdtempSync(join(tmpdir(), 'teach-me-config-'));

describe('loadConfig', () => {
  it('loads a valid config', () => {
    const path = join(dir, 'ok.json');
    writeFileSync(path, JSON.stringify({ geminiApiKey: 'abc' }));
    expect(loadConfig(path)).toEqual({ geminiApiKey: 'abc' });
  });

  it('throws a clear error when the file is missing', () => {
    expect(() => loadConfig(join(dir, 'missing.json'))).toThrow(ConfigError);
    expect(() => loadConfig(join(dir, 'missing.json'))).toThrow(/config\.example\.json/);
  });
});
