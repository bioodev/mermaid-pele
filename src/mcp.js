import process from 'node:process';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import pkg from '../package.json' with { type: 'json' };
import { CODECS, dataUri, decodePayload, renderMermaid } from './core.js';
import { normalizeOptions, parseQuery } from './options.js';
import { DIAGRAM_TYPES } from './types.js';

const GLOBAL_NOTE =
  'Supports all 33 Pele/Mermaid 12.1 diagram types (flowchart, sequence, class, state, ER, gantt, pie, ' +
  'mindmap, timeline, kanban, sankey, xychart, block, packet, architecture, radar, treemap, venn, wardley, ' +
  'cynefin, usecase, agentflow, swimlane, eventmodeling, ishikawa, railroad, treeView, info, c4, journey, ' +
  'gitGraph, quadrantChart, requirement). CSS is injected inside the SVG: use --pele-* variables or selectors ' +
  'like .pele-node, .pele-edge, .pele-label.';

const inputShape = {
  source: z.string().min(1).describe('Mermaid diagram source text.'),
  query: z.string().optional().describe('Optional query string with the same parameters (e.g. "theme=dark&css=bg%3D%23fff"). Structured arguments take precedence.'),
  css: z.string().optional().describe('CSS to inject. Either declarations ("--pele-bg:#111") or full rules (".pele-node { fill: red }").'),
  theme: z.enum(['light', 'dark', 'default', 'none']).optional().describe('Built-in color theme. Default: none (Pele defaults).'),
  vars: z.record(z.string(), z.string()).optional().describe('CSS variables, e.g. {"bg":"#fff","accent":"#205ea6"}. --pele- prefix is added automatically.'),
  fontFamily: z.string().optional().describe('Label font family.'),
  fontFamilyMono: z.string().optional().describe('Monospace font family.'),
  fontSize: z.number().positive().optional().describe('Base font size in px (default 16).'),
  maxWidth: z.number().positive().optional().describe('Available width in px; enables narrow-screen layout adaptation.'),
  padding: z.number().nonnegative().optional().describe('Space around the diagram in px.'),
  responsive: z.boolean().optional().describe('Allow the SVG to shrink to its container (default true).'),
  autoDirection: z.boolean().optional().describe('Allow vertical layout on narrow screens (default true).'),
  directionBreakpoint: z.number().positive().optional().describe('Width threshold in px for autoDirection (default 640).'),
  idPrefix: z.string().optional().describe('Prefix for SVG ids and for the CSS scope. Derived from the source by default.'),
  monospace: z.array(z.enum(['members', 'attributes', 'files', 'messages'])).optional().describe('Parts measured and drawn in the monospace font.'),
  links: z.boolean().optional().describe('Enable links in the diagram (default true).'),
  images: z.boolean().optional().describe('Enable images in the diagram (default true).'),
  linkSchemes: z.array(z.string()).optional().describe('Allowed link schemes (default http, https, mailto, tel).'),
  imageSchemes: z.array(z.string()).optional().describe('Allowed image URL schemes (default http, https).'),
  linkRel: z.string().optional().describe('rel attribute for links (default "noopener").'),
  limit: z.number().int().positive().optional().describe('Source length limit in characters (default 50000).'),
  outputLimit: z.number().int().positive().optional().describe('SVG length limit in characters (default 4000000).'),
  maxEdges: z.number().int().positive().optional().describe('Edge limit for flowcharts (default 5000).'),
  now: z.union([z.string(), z.number()]).optional().describe('Reference date for Gantt today markers.'),
  config: z.record(z.string(), z.unknown()).optional().describe('Default Mermaid settings; frontmatter overrides them.'),
  codec: z.enum(CODECS).optional().describe('pako codec: zlib (default) | gzip | raw | none.'),
  level: z.number().int().min(1).max(9).optional().describe('Compression level 1-9 (default 9).'),
  format: z.enum(['base64', 'svg', 'json']).optional().describe('Primary output: base64 (default), raw SVG, or JSON metadata.'),
  dataUri: z.boolean().optional().describe('Prefix the base64 with "data:image/svg+xml;base64," (format=base64 only).'),
  includeSvg: z.boolean().optional().describe('Include the raw SVG in JSON output/structured content.'),
  scopeCss: z.boolean().optional().describe('Scope injected CSS to the SVG id so it cannot leak (default true).'),
  flatten: z.boolean().optional().describe('Resolve CSS custom properties to fixed values, for viewers without var() support (librsvg, Word, LibreOffice).'),
};

const outputShape = {
  type: z.string(),
  mermaidType: z.string(),
  width: z.number(),
  height: z.number(),
  codec: z.enum(CODECS),
  level: z.number(),
  idPrefix: z.string(),
  theme: z.string(),
  base64: z.string(),
  bytes: z.object({
    svg: z.number(),
    compressed: z.number(),
    base64: z.number(),
  }),
  dataUri: z.string().optional(),
  svg: z.string().optional(),
};

function mergeArguments(args) {
  const fromQuery = parseQuery(args.query);
  const structured = { ...args };
  delete structured.query;
  if (structured.scopeCss !== undefined) {
    structured.scope = structured.scopeCss;
    delete structured.scopeCss;
  }
  const merged = { ...fromQuery, ...structured };
  for (const key of Object.keys(merged)) {
    if (merged[key] === undefined) delete merged[key];
  }
  return merged;
}

function structuredResult(result, opts) {
  const data = {
    type: result.type,
    mermaidType: result.mermaidType,
    width: result.width,
    height: result.height,
    codec: result.codec,
    level: result.level,
    idPrefix: result.idPrefix,
    theme: result.theme,
    base64: result.base64,
    bytes: result.bytes,
  };
  if (opts.dataUri) data.dataUri = dataUri(result.base64);
  if (opts.includeSvg) data.svg = result.svg;
  return data;
}

export function createServer() {
  const server = new McpServer({ name: 'mermaid-pele', version: pkg.version });

  server.registerTool(
    'render_mermaid',
    {
      title: 'Render Mermaid diagram with Pele',
      description:
        'Render Mermaid text to SVG with Pele (no browser, no Mermaid.js) and return it compressed with pako in base64. ' +
        'Default output is base64 of pako.deflate(svg) (zlib). Accepts CSS/theme configuration for Pele. ' +
        GLOBAL_NOTE,
      inputSchema: inputShape,
      outputSchema: outputShape,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (args) => {
      const opts = normalizeOptions(mergeArguments(args));
      const result = renderMermaid(opts);
      const meta = structuredResult(result, { dataUri: opts.dataUri, includeSvg: opts.includeSvg });

      let text;
      if (opts.format === 'svg') text = result.svg;
      else if (opts.format === 'json') text = JSON.stringify(meta, null, 2);
      else text = opts.dataUri ? dataUri(result.base64) : result.base64;

      return {
        content: [{ type: 'text', text }],
        structuredContent: meta,
      };
    },
  );

  server.registerTool(
    'list_diagram_types',
    {
      title: 'List supported diagram types',
      description: `List the ${DIAGRAM_TYPES.length} Mermaid diagram types supported by Pele, with their detection header.`,
      inputSchema: {},
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async () => {
      const data = DIAGRAM_TYPES.map(({ type, mermaidType, header }) => ({ type, mermaidType, header }));
      return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
    },
  );

  server.registerTool(
    'decode_payload',
    {
      title: 'Decode a pako payload back to SVG',
      description: 'Decompress a base64 payload produced by render_mermaid and return the original SVG.',
      inputSchema: {
        base64: z.string().min(1).describe('Base64 payload returned by render_mermaid.'),
        codec: z.enum(CODECS).optional().describe('pako codec used when packing: zlib (default) | gzip | raw | none.'),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ base64, codec }) => {
      const svg = decodePayload(base64, { codec: codec || 'zlib' });
      return {
        content: [{ type: 'text', text: svg }],
        structuredContent: { svg, characters: svg.length },
      };
    },
  );

  return server;
}

export async function runMcpServer() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  if (process.env.MERMAID_PELE_MCP_DEBUG) {
    process.stderr.write(`mermaid-pele MCP ${pkg.version} listo (stdio)\n`);
  }
}
