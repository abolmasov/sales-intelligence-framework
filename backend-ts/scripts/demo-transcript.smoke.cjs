const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');

function runDemo(args = [], mock = 'true') {
  const env = { ...process.env, MOCK_LLM: mock };
  delete env.OPENAI_API_KEY;
  delete env.SALES_INTELLIGENCE_KEY;
  return spawnSync(process.execPath, [
    '-r', 'ts-node/register/transpile-only', 'src/scripts/demo-transcript.ts', ...args,
  ], { env, encoding: 'utf8', timeout: 15_000 });
}

test('bundled transcript yields source-specific action items and a 16-field pursuit brief without keys', () => {
  const result = runDemo();
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  const data = JSON.parse(result.stdout);
  assert.equal(data.mode, 'mock-fixture');
  assert.match(data.transcriptSummary, /Meridian/);
  assert.deepEqual(data.nextSteps, [
    'Demo Seller: send a workshop outline.',
    'Demo Seller: send a sample 90-day pilot plan.',
  ]);
  assert.deepEqual(data.opportunitiesDetected, []);
  assert.deepEqual(Object.keys(data.pursuitBrief), Array.from({ length: 16 }, (_, i) => String(i + 1)));
  assert.ok(Object.values(data.pursuitBrief).every((value) => typeof value === 'string' && value.trim()));
  assert.equal(data.pursuitBrief['16'], '[Not enough information]');
});

test('incomplete or blank input fails without fabricating action items', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sales-transcript-'));
  try {
    const file = join(dir, 'incomplete.txt');
    const complete = readFileSync('sample-data/demo-discovery-transcript.txt', 'utf8');
    const threeAnchors = complete.split(/\r?\n/).filter((line) => /\[00:(02:10|08:00|09:15)\]/.test(line)).join('\n');
    for (const [input, expected] of [
      ['SYNTHETIC DISCOVERY CALL — Meridian Retail Group', /requires the complete bundled synthetic transcript/],
      [threeAnchors, /requires the complete bundled synthetic transcript/],
      [complete.replace('Meridian Retail Group', 'Different Retail Group'), /requires the complete bundled synthetic transcript/],
      ['   \n', /Transcript is empty/],
    ]) {
      writeFileSync(file, input);
      const result = runDemo([file]);
      assert.equal(result.status, 1, result.error?.message || result.stderr);
      assert.match(result.stderr, expected);
      assert.equal(result.stdout, '');
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('demo command refuses live mode rather than invoking a hosted model', () => {
  const result = runDemo([], 'false');
  assert.equal(result.status, 1, result.error?.message || result.stderr);
  assert.match(result.stderr, /only runs offline/);
  assert.equal(result.stdout, '');
});
