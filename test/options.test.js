import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canonicalKey, normalizeOptions, parseQuery, UsageError } from '../src/options.js';

test('canonicalKey acepta kebab, camel y snake', () => {
  assert.equal(canonicalKey('max-width'), 'maxWidth');
  assert.equal(canonicalKey('maxWidth'), 'maxWidth');
  assert.equal(canonicalKey('MAX_WIDTH'), 'maxWidth');
  assert.equal(canonicalKey('font-mono'), 'fontFamilyMono');
  assert.equal(canonicalKey('var'), 'vars');
  assert.equal(canonicalKey('nope'), null);
});

test('parseQuery interpreta parámetros y variables repetidas', () => {
  const q = parseQuery('?source=flowchart%20LR%0AA--%3EB&theme=dark&var=accent%3D%23f00&var=bg%3D%23111&responsive=false');
  assert.equal(q.source, 'flowchart LR\nA-->B');
  assert.equal(q.theme, 'dark');
  assert.deepEqual(q.vars, ['accent=#f00', 'bg=#111']);
  assert.equal(q.responsive, 'false');
});

test('normalizeOptions convierte tipos y aplica defectos', () => {
  const opts = normalizeOptions({ 'max-width': '320', responsive: 'false', monospace: 'members,messages', level: '6' });
  assert.equal(opts.maxWidth, 320);
  assert.equal(opts.responsive, false);
  assert.deepEqual(opts.monospace, ['members', 'messages']);
  assert.equal(opts.codec, 'zlib');
  assert.equal(opts.format, 'b64');
  assert.equal(opts.scope, true);
  assert.equal(opts.level, 6);
});

test('normalizeOptions rechaza valores inválidos', () => {
  assert.throws(() => normalizeOptions({ level: '10' }), UsageError);
  assert.throws(() => normalizeOptions({ codec: 'brotli' }), UsageError);
  assert.throws(() => normalizeOptions({ theme: 'neon' }), UsageError);
  assert.throws(() => normalizeOptions({ format: 'png' }), UsageError);
  assert.throws(() => normalizeOptions({ 'id-prefix': '1malo' }), UsageError);
  assert.throws(() => normalizeOptions({ config: '{no json' }), UsageError);
  assert.throws(() => normalizeOptions({ now: 'ayer' }), UsageError);
});

test('--json fuerza format=json y base64 es alias de b64', () => {
  assert.equal(normalizeOptions({ json: true }).format, 'json');
  assert.equal(normalizeOptions({ format: 'base64' }).format, 'b64');
});

test('dataUri exige format b64', () => {
  assert.throws(() => normalizeOptions({ dataUri: true, format: 'svg' }), UsageError);
});

test('flatten se normaliza como booleano', () => {
  assert.equal(normalizeOptions({ flatten: 'false' }).flatten, false);
  assert.equal(normalizeOptions({ flatten: 'true' }).flatten, true);
  assert.equal(normalizeOptions({ flatten: true }).flatten, true);
});
