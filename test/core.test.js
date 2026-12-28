import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dataUri, decodePayload, packPayload, renderMermaid } from '../src/core.js';
import { flattenCssVariables } from '../src/css.js';
import { DIAGRAM_TYPES } from '../src/types.js';

test('renderiza los 33 tipos soportados', () => {
  assert.equal(DIAGRAM_TYPES.length, 33);
  for (const diagram of DIAGRAM_TYPES) {
    const result = renderMermaid({ source: diagram.sample });
    assert.equal(result.type, diagram.type, `tipo inesperado para ${diagram.type}`);
    assert.ok(result.svg.startsWith('<svg'), `${diagram.type} no devolvió SVG`);
    assert.ok(result.width > 0 && result.height > 0, `${diagram.type} sin dimensiones`);
    assert.ok(result.base64.length > 0, `${diagram.type} sin base64`);
  }
});

test('el base64 se descomprime al SVG original (zlib)', () => {
  const result = renderMermaid({ source: 'flowchart LR\n  A --> B' });
  assert.equal(decodePayload(result.base64), result.svg);
});

test('todos los codecs hacen roundtrip', () => {
  const svg = '<svg><text>hola</text></svg>';
  for (const codec of ['zlib', 'gzip', 'raw', 'none']) {
    const { base64 } = packPayload(svg, { codec });
    assert.equal(decodePayload(base64, { codec }), svg, `codec ${codec}`);
  }
});

test('la salida es determinista para la misma entrada', () => {
  const a = renderMermaid({ source: 'flowchart LR\n  A --> B' });
  const b = renderMermaid({ source: 'flowchart LR\n  A --> B' });
  assert.equal(a.base64, b.base64);
  assert.equal(a.idPrefix, b.idPrefix);
});

test('el tema y las variables se inyectan en un <style> con scope', () => {
  const result = renderMermaid({
    source: 'flowchart LR\n  A --> B',
    theme: 'dark',
    vars: ['accent=#ff0000'],
  });
  assert.match(result.svg, /<style>/);
  assert.match(result.svg, new RegExp(`#${result.idPrefix}\\{`));
  assert.match(result.svg, /--pele-bg:#100f0f/);
  assert.match(result.svg, /--pele-accent:#ff0000/);
  assert.match(result.svg, new RegExp(`id="${result.idPrefix}"`));
});

test('el CSS con selectores se prefija y no se escapa', () => {
  const result = renderMermaid({
    source: 'flowchart LR\n  A --> B',
    css: '.pele-node[data-id="A"] .pele-label { fill: #00ff00 }',
  });
  assert.match(result.svg, new RegExp(`#${result.idPrefix} \\.pele-node\\[data-id="A"\\]`));
  assert.ok(!result.svg.includes(`\n.pele-node`));
});

test('--no-scope deja el CSS sin prefijo', () => {
  const result = renderMermaid({ source: 'flowchart LR\n  A --> B', css: '.pele-label{fill:red}', scope: false });
  assert.match(result.svg, /<style>\.pele-label\{fill:red\}<\/style>/);
});

test('valores repetidos de variables: gana el último', () => {
  const result = renderMermaid({
    source: 'flowchart LR\n  A --> B',
    vars: { '--pele-bg': '#111111', bg: '#222222' },
  });
  const style = result.svg.match(/<style>([\s\S]*?)<\/style>/)[1];
  const values = [...style.matchAll(/--pele-bg:([^;}]+)/g)].map((m) => m[1]);
  assert.equal(values.at(-1), '#222222');
});

test('CSS mixto: variables sueltas + reglas en la misma llamada', () => {
  const result = renderMermaid({
    source: 'flowchart LR\n  A --> B',
    css: 'accent=#0f766e; .pele-label{fill:red}',
  });
  const style = result.svg.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.match(style, /--pele-accent:#0f766e/);
  assert.match(style, new RegExp(`#${result.idPrefix} \\.pele-label\\{fill:red\\}`));
  assert.ok(!style.includes('accent=#'));
});

test('dataUri produce un data URL válido', () => {
  const result = renderMermaid({ source: 'flowchart LR\n  A --> B' });
  assert.match(dataUri(result.base64), /^data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+$/);
});

test('un diagrama inválido lanza un error con código', () => {
  assert.throws(
    () => renderMermaid({ source: 'flowchart LR\n  A-->' }),
    (error) => error.code === 'syntax' && error.line === 2,
  );
});

test('rechaza CSS que intente cerrar el <style>', () => {
  assert.throws(
    () => renderMermaid({ source: 'flowchart LR\n A-->B', css: '.x{}</style><script>' }),
    /<\/style/,
  );
});

test('aplica el tamaño de fuente', () => {
  const normal = renderMermaid({ source: 'flowchart LR\n A[Texto] --> B' });
  const bigger = renderMermaid({ source: 'flowchart LR\n A[Texto] --> B', fontSize: 24 });
  assert.notEqual(bigger.svg, normal.svg);
  assert.ok(bigger.height >= normal.height);
});
