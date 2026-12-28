import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { decodePayload } from '../src/core.js';

const BIN = fileURLToPath(new URL('../bin/mermaid-pele-mcp.js', import.meta.url));
const CLI = fileURLToPath(new URL('../bin/mermaid-pele.js', import.meta.url));

async function connect(t) {
  const transport = new StdioClientTransport({ command: process.execPath, args: [BIN] });
  const client = new Client({ name: 'mermaid-pele-test', version: '0.0.1' });
  await client.connect(transport);
  t.after(async () => {
    await client.close();
  });
  return client;
}

test('expone las tres tools', async (t) => {
  const client = await connect(t);
  const { tools } = await client.listTools();
  const names = tools.map((tool) => tool.name).sort();
  assert.deepEqual(names, ['decode_payload', 'list_diagram_types', 'render_mermaid']);
});

test('render_mermaid devuelve base64 zlib y metadatos', async (t) => {
  const client = await connect(t);
  const res = await client.callTool({
    name: 'render_mermaid',
    arguments: { source: 'flowchart LR\n  A[Cliente] --> B[API]', theme: 'dark', vars: { accent: '#ff0000' } },
  });
  const text = res.content[0].text;
  const svg = decodePayload(text);
  assert.match(svg, /^<svg /);
  assert.match(svg, /--pele-accent:#ff0000/);
  assert.equal(res.structuredContent.type, 'flowchart');
  assert.equal(res.structuredContent.codec, 'zlib');
  assert.ok(res.structuredContent.bytes.compressed > 0);
});

test('render_mermaid acepta query string y los argumentos mandan', async (t) => {
  const client = await connect(t);
  const res = await client.callTool({
    name: 'render_mermaid',
    arguments: {
      source: 'flowchart LR\n A --> B',
      query: 'theme=dark&codec=gzip&var=accent%3D%2300ff00',
      codec: 'raw',
      format: 'json',
    },
  });
  const json = JSON.parse(res.content[0].text);
  assert.equal(json.codec, 'raw');
  assert.equal(json.theme, 'dark');
  assert.equal(json.mermaidType, 'flowchart-v2');
  const svg = decodePayload(json.base64, { codec: 'raw' });
  assert.match(svg, /--pele-accent:#00ff00/);
});

test('list_diagram_types devuelve los 33 tipos', async (t) => {
  const client = await connect(t);
  const res = await client.callTool({ name: 'list_diagram_types', arguments: {} });
  const types = JSON.parse(res.content[0].text);
  assert.equal(types.length, 33);
  assert.ok(types.some((d) => d.type === 'sequence'));
});

test('decode_payload reconstruye el SVG', async (t) => {
  const client = await connect(t);
  const rendered = await client.callTool({
    name: 'render_mermaid',
    arguments: { source: 'pie title X\n "A" : 1\n "B" : 2', codec: 'gzip' },
  });
  const res = await client.callTool({
    name: 'decode_payload',
    arguments: { base64: rendered.content[0].text, codec: 'gzip' },
  });
  assert.match(res.content[0].text, /^<svg /);
  assert.ok(res.structuredContent.characters > 0);
});

test('el subcomando "mcp" arranca el mismo servidor', async (t) => {
  const transport = new StdioClientTransport({ command: process.execPath, args: [CLI, 'mcp'] });
  const client = new Client({ name: 'mermaid-pele-test', version: '0.0.1' });
  await client.connect(transport);
  t.after(async () => {
    await client.close();
  });
  const { tools } = await client.listTools();
  assert.ok(tools.some((tool) => tool.name === 'render_mermaid'));
});

test('render_mermaid con flatten devuelve SVG sin var()', async (t) => {
  const client = await connect(t);
  const res = await client.callTool({
    name: 'render_mermaid',
    arguments: {
      source: 'flowchart LR\n A --> B',
      theme: 'light',
      flatten: true,
      format: 'json',
      includeSvg: true,
    },
  });
  const json = JSON.parse(res.content[0].text);
  assert.doesNotMatch(json.svg, /var\(--/);
  assert.match(json.svg, /fill="#f3f3f3"/);
});
