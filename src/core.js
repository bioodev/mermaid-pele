import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { render } from 'pele';
import { deflate, deflateRaw, gzip, inflate, inflateRaw, ungzip } from 'pako';
import { applyCss, flattenCssVariables } from './css.js';
import { UsageError, normalizeOptions } from './options.js';

export { CODECS } from './options.js';

/**
 * Empaqueta el SVG con pako y lo codifica en base64.
 * codec: zlib (pako.deflate, por defecto) | gzip | raw | none
 */
export function packPayload(svg, { codec = 'zlib', level = 9 } = {}) {
  const input = new TextEncoder().encode(svg);
  let bytes;
  switch (codec) {
    case 'zlib':
      bytes = deflate(input, { level });
      break;
    case 'gzip':
      bytes = gzip(input, { level });
      break;
    case 'raw':
      bytes = deflateRaw(input, { level });
      break;
    case 'none':
      bytes = input;
      break;
    default:
      throw new UsageError(`Codec desconocido: "${codec}".`);
  }
  return { bytes, base64: Buffer.from(bytes).toString('base64') };
}

/** Descomprime un base64 generado con packPayload y devuelve el SVG. */
export function decodePayload(base64, { codec = 'zlib' } = {}) {
  const cleaned = String(base64).replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
    throw new UsageError('El payload no es base64 válido.');
  }
  const bytes = Buffer.from(cleaned, 'base64');
  let out;
  try {
    switch (codec) {
      case 'zlib':
        out = inflate(bytes);
        break;
      case 'gzip':
        out = ungzip(bytes);
        break;
      case 'raw':
        out = inflateRaw(bytes);
        break;
      case 'none':
        out = bytes;
        break;
      default:
        throw new UsageError(`Codec desconocido: "${codec}".`);
    }
  } catch (error) {
    if (error instanceof UsageError) throw error;
    throw new UsageError(`No se pudo descomprimir con codec "${codec}": ${error.message}`);
  }
  return new TextDecoder().decode(out);
}

export function dataUri(base64) {
  return `data:image/svg+xml;base64,${base64}`;
}

function deriveId(source) {
  return `p${createHash('sha1').update(source).digest('hex').slice(0, 8)}`;
}

function buildRenderOptions(opts, idPrefix) {
  const out = { idPrefix };
  const passthrough = [
    'fontFamily', 'fontFamilyMono', 'fontSize', 'maxWidth', 'padding',
    'responsive', 'autoDirection', 'directionBreakpoint', 'monospace',
    'linkSchemes', 'imageSchemes', 'linkRel', 'links', 'images',
    'limit', 'outputLimit', 'maxEdges', 'now', 'config',
  ];
  for (const key of passthrough) {
    if (opts[key] !== undefined) out[key] = opts[key];
  }
  return out;
}

function readCssFile(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    throw new UsageError(`No se pudo leer el CSS "${path}": ${error.message}`);
  }
}

function readConfigFile(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new UsageError(`No se pudo leer el JSON de config "${path}": ${error.message}`);
  }
}

/**
 * Renderiza Mermaid con Pele, aplica CSS y devuelve el SVG y su base64
 * comprimido con pako.
 */
export function renderMermaid(rawOptions) {
  const opts = normalizeOptions(rawOptions);
  if (opts.source === undefined || String(opts.source).trim() === '') {
    throw new UsageError('Falta el texto Mermaid (source).');
  }
  const source = String(opts.source);

  if (opts.cssFile) {
    const fileCss = readCssFile(opts.cssFile);
    opts.css = opts.css ? `${opts.css}\n${fileCss}` : fileCss;
  }
  if (opts.config === undefined && opts.configFile) {
    opts.config = readConfigFile(opts.configFile);
  }

  const idPrefix = opts.idPrefix ?? deriveId(source);
  const renderOptions = buildRenderOptions(opts, idPrefix);
  const result = render(source, renderOptions);

  let svg = applyCss(result.svg, {
    theme: opts.theme,
    vars: opts.vars,
    css: opts.css,
    scopeId: opts.scope ? idPrefix : null,
  });
  if (opts.flatten) svg = flattenCssVariables(svg);

  const packed = packPayload(svg, { codec: opts.codec, level: opts.level });
  const svgBytes = new TextEncoder().encode(svg).length;

  return {
    svg,
    base64: packed.base64,
    codec: opts.codec,
    level: opts.level,
    type: result.type,
    mermaidType: result.mermaidType,
    width: result.width,
    height: result.height,
    idPrefix,
    theme: opts.theme,
    bytes: {
      svg: svgBytes,
      compressed: packed.bytes.length,
      base64: packed.base64.length,
    },
  };
}
