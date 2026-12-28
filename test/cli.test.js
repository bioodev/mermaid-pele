import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { decodePayload } from '../src/core.js';

const BIN = fileURLToPath(new URL('../bin/mermaid-pele.js', import.meta.url));

function run(args, options = {}) {
  return spawnSync(process.execPath, [BIN, ...args], {
    encoding: 'utf8',
    input: options.input,
    ...options,
  });
}

test('imprime base64 por stdout y resumen por stderr', () => {
  const res = run(['flowchart LR\n  A --> B', '-Q']);
  assert.equal(res.status, 0);
  assert.ok(!res.stderr.includes('svg'));
  const svg = decodePayload(res.stdout.trim());
  assert.match(svg, /^<svg /);
});

test('lee el Mermaid de stdin', () => {
  const res = run(['-', '-Q'], { input: 'flowchart LR\n A --> B' });
  assert.equal(res.status, 0);
  assert.match(decodePayload(res.stdout.trim()), /pele-flowchart/);
});

test('el base64 se puede reconstruir desde --query', () => {
  const res = run(['--query', 'source=pie%20title%20X%0A%20%22A%22%20%3A%201', '--format', 'json']);
  assert.equal(res.status, 0);
  const json = JSON.parse(res.stdout);
  assert.equal(json.type, 'pie');
});

test('los flags tienen prioridad sobre el query', () => {
  const res = run(['--query', 'source=flowchart%20LR%0AA--%3EB&theme=dark', '--theme', 'light', '--format', 'json']);
  assert.equal(res.status, 0);
  const json = JSON.parse(res.stdout);
  assert.equal(json.theme, 'light');
});

test('--format svg devuelve el SVG y aplica CSS', () => {
  const res = run(['flowchart LR\n A --> B', '--format', 'svg', '--css', 'bg=#123456', '-Q']);
  assert.equal(res.status, 0);
  assert.match(res.stdout, /^<svg /);
  assert.match(res.stdout, /--pele-bg:#123456/);
});

test('--data-uri prefija el base64', () => {
  const res = run(['flowchart LR\n A --> B', '--data-uri', '-Q']);
  assert.equal(res.status, 0);
  assert.match(res.stdout, /^data:image\/svg\+xml;base64,/);
});

test('types --json lista los 33 tipos', () => {
  const res = run(['types', '--json']);
  assert.equal(res.status, 0);
  assert.equal(JSON.parse(res.stdout).length, 33);
});

test('decode reconstruye el SVG (gzip)', () => {
  const packed = run(['flowchart LR\n A --> B', '--codec', 'gzip', '-Q']);
  assert.equal(packed.status, 0);
  const decoded = run(['decode', '-', '--codec', 'gzip', '-Q'], { input: packed.stdout });
  assert.equal(decoded.status, 0);
  assert.match(decoded.stdout, /^<svg /);
});

test('un diagrama inválido sale con código 2 y muestra línea/columna', () => {
  const res = run(['flowchart LR\n  A-->']);
  assert.equal(res.status, 2);
  assert.match(res.stderr, /Error \(syntax\)/);
  assert.match(res.stderr, /línea 2/);
});

test('una opción desconocida sale con código 1', () => {
  const res = run(['flowchart LR\n A-->B', '--no-existe']);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /Unknown option/);
});

test('sin fuente sale con código 1', () => {
  const res = run([]);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /Falta el texto Mermaid/);
});

test('rechaza texto posicional junto con --source', () => {
  const res = run(['flowchart LR\n A-->B', '--source', 'flowchart LR\n A-->C']);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /mutuamente excluyentes|no ambos/);
});

test('--css-file carga el CSS desde archivo', () => {
  const cssPath = `/tmp/opencode/mermaid-pele-${process.pid}.css`;
  writeFileSync(cssPath, '.pele-label { fill: #abcdef }');
  const res = run(['flowchart LR\n A --> B', '--css-file', cssPath, '--format', 'svg', '-Q']);
  assert.equal(res.status, 0);
  assert.match(res.stdout, /\.pele-label\{ fill: #abcdef \}/);
});

test('--out escribe el archivo y no imprime base64', () => {
  const path = `/tmp/opencode/mermaid-pele-test-${process.pid}.b64`;
  const res = run(['flowchart LR\n A --> B', '--out', path, '-Q']);
  assert.equal(res.status, 0);
  assert.equal(res.stdout, '');
  const decoded = decodePayload(readFileSync(path, 'utf8').trim());
  assert.match(decoded, /^<svg /);
});

test('--flatten quita las variables CSS del SVG', () => {
  const res = run(['flowchart LR\n A --> B', '--format', 'svg', '--flatten', '--theme', 'light', '-Q']);
  assert.equal(res.status, 0);
  assert.doesNotMatch(res.stdout, /var\(--/);
  assert.match(res.stdout, /fill="#f3f3f3"/);
});
