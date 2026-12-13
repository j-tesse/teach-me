import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export interface Config {
  geminiApiKey: string;
}

/** Absolute path to `config.local.json` at the repo root. */
export const DEFAULT_CONFIG_PATH = fileURLToPath(
  new URL('../../../config.local.json', import.meta.url),
);

export class ConfigError extends Error {
  override name = 'ConfigError';
}

/** Reads and validates the local config file. Never consults environment variables. */
export function loadConfig(path: string = DEFAULT_CONFIG_PATH): Config {
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new ConfigError(
        `Config file not found: ${path}\nCopy config.example.json to config.local.json and fill it in.`,
      );
    }
    throw err;
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    throw new ConfigError(`Invalid JSON in ${path}: ${(err as Error).message}`);
  }

  if (typeof data !== 'object' || data === null) {
    throw new ConfigError(`${path} must contain a JSON object.`);
  }
  const { geminiApiKey } = data as Record<string, unknown>;
  if (typeof geminiApiKey !== 'string' || geminiApiKey.trim() === '') {
    throw new ConfigError(`${path}: "geminiApiKey" must be a non-empty string.`);
  }
  return { geminiApiKey };
}
