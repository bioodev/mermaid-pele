import { THEME_NAMES } from './css.js';

export class UsageError extends Error {}

/** Opciones de parseArgs (node:util). Las claves son los flags kebab-case. */
export const CLI_OPTIONS = {
  source: { type: 'string', short: 's' },
  file: { type: 'string', short: 'f' },
  query: { type: 'string', short: 'q' },
  css: { type: 'string' },
  'css-file': { type: 'string' },
  theme: { type: 'string' },
  var: { type: 'string', multiple: true },
  font: { type: 'string' },
  'font-mono': { type: 'string' },
  'font-size': { type: 'string' },
  'max-width': { type: 'string' },
  padding: { type: 'string' },
  responsive: { type: 'boolean' },
  'auto-direction': { type: 'boolean' },
  'direction-breakpoint': { type: 'string' },
  'id-prefix': { type: 'string' },
  monospace: { type: 'string' },
  'link-schemes': { type: 'string' },
  'image-schemes': { type: 'string' },
  'link-rel': { type: 'string' },
  links: { type: 'boolean' },
  images: { type: 'boolean' },
  limit: { type: 'string' },
  'output-limit': { type: 'string' },
  'max-edges': { type: 'string' },
  now: { type: 'string' },
  config: { type: 'string' },
  'config-file': { type: 'string' },
  codec: { type: 'string' },
  level: { type: 'string' },
  format: { type: 'string' },
  out: { type: 'string', short: 'o' },
  'data-uri': { type: 'boolean' },
  scope: { type: 'boolean' },
  flatten: { type: 'boolean' },
  json: { type: 'boolean' },
  'include-svg': { type: 'boolean' },
  quiet: { type: 'boolean', short: 'Q' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
  'list-types': { type: 'boolean' },
};

const ALIASES = {
  'css-file': 'cssFile',
  font: 'fontFamily',
  'font-mono': 'fontFamilyMono',
  'font-size': 'fontSize',
  'max-width': 'maxWidth',
  'auto-direction': 'autoDirection',
  'direction-breakpoint': 'directionBreakpoint',
  'id-prefix': 'idPrefix',
  'link-schemes': 'linkSchemes',
  'image-schemes': 'imageSchemes',
  'link-rel': 'linkRel',
  'output-limit': 'outputLimit',
  'max-edges': 'maxEdges',
  'config-file': 'configFile',
  'data-uri': 'dataUri',
  'include-svg': 'includeSvg',
  'list-types': 'listTypes',
  'scope-css': 'scope',
  var: 'vars',
  vars: 'vars',
};

const CANONICAL = new Set([
  'source', 'file', 'query', 'css', 'cssFile', 'theme', 'vars',
  'fontFamily', 'fontFamilyMono', 'fontSize', 'maxWidth', 'padding',
  'responsive', 'autoDirection', 'directionBreakpoint', 'idPrefix',
  'monospace', 'linkSchemes', 'imageSchemes', 'linkRel', 'links', 'images',
  'limit', 'outputLimit', 'maxEdges', 'now', 'config', 'configFile',
  'codec', 'level', 'format', 'out', 'dataUri', 'scope', 'json',
  'includeSvg', 'listTypes', 'help', 'version', 'quiet', 'flatten',
]);

const LOOKUP = new Map();
for (const key of CANONICAL) LOOKUP.set(key.toLowerCase().replace(/[-_]/g, ''), key);
for (const [alias, key] of Object.entries(ALIASES)) {
  LOOKUP.set(alias.toLowerCase().replace(/[-_]/g, ''), key);
}

const NUMBER_KEYS = new Set([
  'fontSize', 'maxWidth', 'padding', 'directionBreakpoint',
  'limit', 'outputLimit', 'maxEdges', 'level',
]);
const BOOLEAN_KEYS = new Set([
  'responsive', 'autoDirection', 'links', 'images', 'dataUri',
  'scope', 'json', 'includeSvg', 'listTypes', 'help', 'version', 'quiet',
  'flatten',
]);
const ARRAY_KEYS = new Set(['monospace', 'linkSchemes', 'imageSchemes']);

export const CODECS = ['zlib', 'gzip', 'raw', 'none'];
export const FORMATS = ['b64', 'svg', 'json'];

export function canonicalKey(rawKey) {
  const key = String(rawKey).trim();
  if (!key) return null;
  return LOOKUP.get(key.toLowerCase().replace(/[-_]/g, '')) || null;
}

export function parseBool(value, name) {
  if (typeof value === 'boolean') return value;
  const text = String(value).trim().toLowerCase();
  if (['', '1', 'true', 'yes', 'y', 'on'].includes(text)) return true;
  if (['0', 'false', 'no', 'n', 'off'].includes(text)) return false;
  throw new UsageError(`Valor booleano inválido para ${name}: "${value}".`);
}

/**
 * Parser del query string compartido por CLI (--query) y MCP (parámetro query).
 * Acepta claves en kebab-case o camelCase; los valores son texto y se
 * convierten después en normalizeOptions.
 */
export function parseQuery(input) {
  if (!input) return {};
  const qs = String(input).replace(/^\?/, '');
  const params = new URLSearchParams(qs);
  const out = {};
  for (const [rawKey, value] of params) {
    const key = canonicalKey(rawKey);
    if (!key) continue;
    if (key === 'vars') {
      out.vars = [...(out.vars || []), value];
      continue;
    }
    out[key] = value;
  }
  return out;
}

/** Convierte los valores de parseArgs (kebab) a las claves canónicas. */
export function flagsToOptions(values) {
  const out = {};
  for (const [flag, value] of Object.entries(values)) {
    if (value === undefined) continue;
    const key = canonicalKey(flag);
    if (!key) continue;
    out[key] = value;
  }
  return out;
}

/**
 * Normaliza y valida las opciones. Acepta strings (CLI/query) y tipos nativos
 * (MCP). Devuelve un objeto listo para el core.
 */
export function normalizeOptions(raw = {}) {
  const out = {};
  for (const [rawKey, value] of Object.entries(raw)) {
    if (value === undefined || value === null) continue;
    const key = canonicalKey(rawKey) || rawKey;
    out[key] = value;
  }

  for (const key of NUMBER_KEYS) {
    if (out[key] === undefined) continue;
    const n = Number(out[key]);
    if (!Number.isFinite(n) || n < 0) {
      throw new UsageError(`Valor numérico inválido para ${key}: "${out[key]}".`);
    }
    out[key] = n;
  }
  if (out.level !== undefined) {
    if (!Number.isInteger(out.level) || out.level < 1 || out.level > 9) {
      throw new UsageError('--level debe ser un entero entre 1 y 9.');
    }
  }

  for (const key of BOOLEAN_KEYS) {
    if (out[key] === undefined) continue;
    out[key] = parseBool(out[key], key);
  }

  for (const key of ARRAY_KEYS) {
    if (out[key] === undefined) continue;
    const value = out[key];
    out[key] = Array.isArray(value)
      ? value
      : String(value).split(',').map((s) => s.trim()).filter(Boolean);
  }

  if (out.vars !== undefined && !Array.isArray(out.vars) && typeof out.vars !== 'object') {
    out.vars = [out.vars];
  }
  if (Array.isArray(out.vars)) {
    out.vars = out.vars.map((v) => String(v));
  }

  if (out.config !== undefined && typeof out.config === 'string') {
    try {
      out.config = JSON.parse(out.config);
    } catch (error) {
      throw new UsageError(`--config no es JSON válido: ${error.message}`);
    }
  }
  if (out.config !== undefined && (typeof out.config !== 'object' || out.config === null)) {
    throw new UsageError('--config debe ser un objeto JSON.');
  }

  if (out.now !== undefined) {
    if (typeof out.now === 'string' && /^\d+$/.test(out.now)) out.now = Number(out.now);
    else if (!(out.now instanceof Date)) {
      const d = new Date(out.now);
      if (Number.isNaN(d.getTime())) throw new UsageError(`--now inválido: "${out.now}".`);
      out.now = d;
    }
  }

  if (out.monospace !== undefined && out.monospace.length === 0) delete out.monospace;

  out.theme = out.theme || 'none';
  if (!THEME_NAMES.includes(out.theme)) {
    throw new UsageError(`Tema inválido: "${out.theme}". Usa ${THEME_NAMES.join('|')}.`);
  }

  out.codec = (out.codec || 'zlib').toLowerCase();
  if (!CODECS.includes(out.codec)) {
    throw new UsageError(`Codec inválido: "${out.codec}". Usa ${CODECS.join('|')}.`);
  }

  if (out.level === undefined) out.level = 9;
  if (out.json) out.format = 'json';
  out.format = (out.format || 'b64').toLowerCase();
  if (out.format === 'base64') out.format = 'b64';
  if (!FORMATS.includes(out.format)) {
    throw new UsageError(`Formato inválido: "${out.format}". Usa ${FORMATS.join('|')}.`);
  }

  if (out.scope === undefined) out.scope = true;
  if (out.dataUri && out.format !== 'b64') {
    throw new UsageError('--data-uri solo aplica a --format b64.');
  }

  if (out.idPrefix !== undefined && !/^[A-Za-z_][A-Za-z0-9_-]*$/.test(out.idPrefix)) {
    throw new UsageError('--id-prefix debe empezar con letra o "_" y usar solo letras, números, "-" y "_".');
  }

  return out;
}
