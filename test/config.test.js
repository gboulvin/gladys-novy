import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig returns the defaults for an empty config', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the bridge URL and its trailing slashes', () => {
  assert.equal(
    normalizeConfig({ bridge_url: ' http://10.0.0.5// ' }).bridge_url,
    'http://10.0.0.5',
  );
});
