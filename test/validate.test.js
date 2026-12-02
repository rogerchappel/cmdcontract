import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('validation avoids recursively invoking the aggregate release check', () => {
  const validator = readFileSync(new URL('../scripts/validate.sh', import.meta.url), 'utf8');
  const scripts = validator.match(/for script_name in([^;]+); do/)?.[1] ?? '';
  assert.match(scripts, /\bcheck:node-support\b/);
  assert.doesNotMatch(scripts, /\brelease:check\b/);
});
