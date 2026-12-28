import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { parseArgs } from 'node:util';
import pkg from '../package.json' with { type: 'json' };
import { CODECS, decodePayload, dataUri, renderMermaid } from './core.js';
import {
  CLI_OPTIONS,
  UsageError,
  flagsToOptions,
  normalizeOptions,
  parseQuery,
} from './options.js';
import { DIAGRAM_TYPES } from './types.js';

const USAGE = `mermaid-pele ${pkg.version} — Mermaid a SVG con Pele, empaquetado en base64 con pako.

Uso:
  mermaid-pele [opciones] [source]
  mermaid-pele decode <base64|archivo> [--codec zlib] [--out archivo]
  mermaid-pele types [--json]
  mermaid-pele mcp

Entrada:
  [source]                  Texto Mermaid. Usa "-" para leer de stdin.
  -s, --source <texto>      Texto Mermaid (alternativa al posicional).
  -f, --file <archivo>      Lee el Mermaid de un archivo. "-" = stdin.
  -q, --query <query>       Query string con los mismos parámetros:
                            "source=flowchart%20LR...&theme=dark&css=..."
                            Los flags tienen prioridad sobre el query.

CSS:
      --theme <nombre>      light | dark | default | none (defecto: none).
      --css <texto>         Variables/reglas CSS. "bg=#fff" o ".pele { ... }".
      --css-file <archivo>  CSS desde archivo (se concatena con --css).
      --var <n>=<v>         Variable suelta, repetible: --var bg=#fff.
      --no-scope            No prefijar el CSS con el id del SVG.
      --flatten             Resuelve las variables CSS a valores fijos (visores sin var()).

Render (Pele):
      --font <familia>      --font-mono <familia>
      --font-size <px>      --max-width <px>
      --padding <px>        --no-responsive
      --no-auto-direction   --direction-breakpoint <px>
      --id-prefix <texto>   --monospace <partes>
      --links / --no-links  --images / --no-images
      --link-schemes <lista> --image-schemes <lista> --link-rel <rel>
      --limit <n>           --output-limit <n>   --max-edges <n>
      --now <fecha|ms>      --config <json>      --config-file <json>

Compresión y salida:
      --codec <codec>       zlib (defecto) | gzip | raw | none.
      --level <1-9>         Nivel de compresión (defecto: 9).
      --format <formato>    b64 (defecto) | svg | json.
      --data-uri            Prefija "data:image/svg+xml;base64,".
      --include-svg         Incluye el SVG en la salida JSON.
  -o, --out <archivo>       Escribe el resultado en un archivo.
      --json                Atajo de --format json.
  -Q, --quiet               Sin resumen por stderr.

Otros:
  -h, --help                Esta ayuda.
  -v, --version             Versión.
      --list-types          Lista los 33 tipos soportados.

Ejemplos:
  mermaid-pele "flowchart LR\\n A[Cliente] --> B[API]"
  mermaid-pele -f diagrama.mmd --theme dark -o diagrama.b64
  mermaid-pele -f diagrama.mmd --flatten --format svg -o diagrama.svg
  mermaid-pele --query "source=sequenceDiagram%0A%20A-%3E%3EB%3A%20hola&codec=gzip"
  echo "flowchart LR; A-->B" | mermaid-pele --format svg
  mermaid-pele decode diagrama.b64 --codec zlib -o diagrama.svg
`;

function errorText(error) {
  if (error && typeof error === 'object' && 'code' in error && ['syntax', 'semantic', 'limit', 'unsupported-diagram'].includes(error.code)) {
    const lines = [`Error (${error.code}): ${String(error.message).split('\n')[0]}`];
    if (error.line) lines.push(`  línea ${error.line}, columna ${error.column || '?'}`);
    if (error.snippet) lines.push(String(error.snippet).replace(/^/gm, '  '));
    return lines.join('\n');
  }
  return `Error: ${error?.message || String(error)}`;
}

async function readStdin() {
  if (!process.stdin) throw new UsageError('No hay stdin disponible.');
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks.map((c) => (Buffer.isBuffer(c) ? c : Buffer.from(c)))).toString('utf8');
}

async function resolveSource(raw) {
  const hasSource = raw.source !== undefined && raw.source !== '';
  const hasFile = raw.file !== undefined && raw.file !== '';

  if (hasSource && hasFile) {
    throw new UsageError('Usa --source o --file, no ambos.');
  }
  if (hasFile) {
    if (raw.file === '-') raw.source = await readStdin();
    else {
      try {
        raw.source = readFileSync(raw.file, 'utf8');
      } catch (error) {
        throw new UsageError(`No se pudo leer "${raw.file}": ${error.message}`);
      }
    }
    delete raw.file;
    return raw;
  }
  if (hasSource) {
    if (raw.source === '-') raw.source = await readStdin();
    return raw;
  }
  if (process.stdin && process.stdin.isTTY !== true) {
    raw.source = await readStdin();
    if (String(raw.source).trim() !== '') return raw;
  }
  throw new UsageError('Falta el texto Mermaid: pásalo como argumento, con --file o por stdin.');
}

function listTypes(asJson) {
  if (asJson) {
    const data = DIAGRAM_TYPES.map(({ type, mermaidType, header }) => ({ type, mermaidType, header }));
    return JSON.stringify(data, null, 2);
  }
  const rows = [['Tipo', 'Mermaid', 'Cabecera']];
  for (const d of DIAGRAM_TYPES) rows.push([d.type, d.mermaidType, d.header]);
  const widths = [0, 1, 2].map((i) => Math.max(...rows.map((r) => r[i].length)));
  return rows
    .map((r, index) => r.map((cell, i) => (index === 0 ? cell.padEnd(widths[i]) : cell.padEnd(widths[i]))).join('  '))
    .join('\n');
}

function jsonOutput(result, opts) {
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
  return JSON.stringify(data, null, 2);
}

function summary(result, opts) {
  const kind = result.type === result.mermaidType ? result.type : `${result.type} / ${result.mermaidType}`;
  return [
    `${kind} · ${result.width}×${result.height} px · id ${result.idPrefix}`,
    `svg ${result.bytes.svg} B → ${result.codec} ${result.bytes.compressed} B → base64 ${result.bytes.base64} B`,
  ].join('\n');
}

async function renderCommand(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: CLI_OPTIONS, allowPositionals: true, strict: true });
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n\n${USAGE}`);
    return 1;
  }
  const { values, positionals } = parsed;

  if (values.help) {
    process.stdout.write(USAGE);
    return 0;
  }
  if (values.version) {
    process.stdout.write(`${pkg.version}\n`);
    return 0;
  }
  if (values['list-types']) {
    process.stdout.write(`${listTypes(Boolean(values.json))}\n`);
    return 0;
  }
  if (positionals.length > 1) {
    process.stderr.write('Error: solo se acepta un texto Mermaid posicional.\n');
    return 1;
  }

  try {
    const query = parseQuery(values.query);
    const raw = { ...query, ...flagsToOptions(values) };
    if (positionals.length === 1) {
      if (raw.source !== undefined || raw.file !== undefined) {
        throw new UsageError('Usa el texto posicional o --source/--file, no ambos.');
      }
      raw.source = positionals[0];
    }
    await resolveSource(raw);
    const opts = normalizeOptions(raw);
    const result = renderMermaid(opts);

    let text;
    if (opts.format === 'svg') text = result.svg;
    else if (opts.format === 'json') text = jsonOutput(result, opts);
    else text = opts.dataUri ? dataUri(result.base64) : result.base64;

    if (opts.out) {
      writeFileSync(opts.out, `${text}\n`);
      if (!opts.quiet) process.stderr.write(`${summary(result, opts)}\nescrito: ${opts.out}\n`);
    } else {
      process.stdout.write(`${text}\n`);
      if (!opts.quiet) process.stderr.write(`${summary(result, opts)}\n`);
    }
    return 0;
  } catch (error) {
    if (error instanceof UsageError) {
      process.stderr.write(`Error: ${error.message}\n\nUsa --help para ver las opciones.\n`);
      return 1;
    }
    process.stderr.write(`${errorText(error)}\n`);
    if (process.env.MERMAID_PELE_DEBUG && error?.stack) process.stderr.write(`${error.stack}\n`);
    return 2;
  }
}

async function decodeCommand(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      options: {
        codec: { type: 'string' },
        out: { type: 'string', short: 'o' },
        file: { type: 'string', short: 'f' },
        quiet: { type: 'boolean', short: 'Q' },
        help: { type: 'boolean', short: 'h' },
      },
      allowPositionals: true,
      strict: true,
    });
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    return 1;
  }
  const { values, positionals } = parsed;
  if (values.help) {
    process.stdout.write(`Uso: mermaid-pele decode <base64|archivo> [--codec zlib] [-o archivo]\n`);
    return 0;
  }

  try {
    let input;
    if (values.file) {
      input = readFileSync(values.file, 'utf8');
    } else if (positionals.length === 1 && positionals[0] !== '-') {
      const arg = positionals[0];
      try {
        input = readFileSync(arg, 'utf8');
      } catch {
        input = arg;
      }
    } else {
      input = await readStdin();
    }
    const trimmed = input.trim().replace(/^data:image\/svg\+xml;base64,/, '');
    const svg = decodePayload(trimmed, { codec: (values.codec || 'zlib').toLowerCase() });
    if (values.out) {
      writeFileSync(values.out, svg);
      if (!values.quiet) process.stderr.write(`escrito: ${values.out} (${svg.length} caracteres)\n`);
    } else {
      process.stdout.write(`${svg}\n`);
    }
    return 0;
  } catch (error) {
    process.stderr.write(`${error instanceof UsageError ? `Error: ${error.message}` : errorText(error)}\n`);
    return 1;
  }
}

export async function main(argv) {
  const [command, ...rest] = argv;
  if (command === 'decode') return decodeCommand(rest);
  if (command === 'types') return renderCommand([...rest, '--list-types']);
  if (command === 'mcp') {
    const { runMcpServer } = await import('./mcp.js');
    await runMcpServer();
    return 0;
  }
  return renderCommand(argv);
}
