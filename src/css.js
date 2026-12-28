/**
 * Temas y aplicación de CSS sobre el SVG que devuelve Pele.
 *
 * Pele expone variables (--pele-*) y clases (.pele-node, .pele-edge, ...).
 * Todo el CSS se inyecta en un <style> dentro del SVG para que el resultado
 * sea autocontenido (funciona como <img src="data:image/svg+xml;...">).
 *
 * Por defecto el CSS se prefija con el id del SVG (scope) para que, si el SVG
 * se inserta inline en una página, no afecte a otros diagramas.
 */

export const THEMES = {
  light: {
    '--pele-bg': '#ffffff',
    '--pele-fg': '#1f1f1f',
    '--pele-muted': '#6e6e6e',
    '--pele-line': '#1f1f1f',
    '--pele-surface': '#f3f3f3',
    '--pele-surface-alt': '#e6e6e6',
    '--pele-border': '#8a8a8a',
    '--pele-accent': '#5b7bd5',
    '--pele-critical': '#e45756',
  },
  dark: {
    '--pele-bg': '#100f0f',
    '--pele-fg': '#cecdc3',
    '--pele-muted': '#878580',
    '--pele-line': '#cecdc3',
    '--pele-surface': '#1c1b1a',
    '--pele-surface-alt': '#282726',
    '--pele-border': '#403e3c',
    '--pele-accent': '#4385be',
    '--pele-critical': '#d14d41',
  },
};

export const THEME_NAMES = ['light', 'dark', 'default', 'none'];

/** Convierte `bg=#fff` o `pele-bg=#fff` en `--pele-bg`. */
export function normalizeVarName(name) {
  const raw = String(name).trim();
  if (!raw) throw new Error('Nombre de variable CSS vacío.');
  let full;
  if (raw.startsWith('--')) full = raw;
  else if (raw.startsWith('pele-')) full = `--${raw}`;
  else full = `--pele-${raw}`;
  if (!/^--[A-Za-z0-9_-]+$/.test(full)) {
    throw new Error(`Nombre de variable CSS inválido: "${name}".`);
  }
  return full;
}

/** `['bg=#fff', 'line=#000']` o `{ bg: '#fff' }` -> [['--pele-bg','#fff'], ...] */
export function normalizeVars(vars) {
  if (!vars) return [];
  const entries = Array.isArray(vars) ? vars : Object.entries(vars);
  return entries.map((entry) => {
    if (Array.isArray(entry)) return [normalizeVarName(entry[0]), String(entry[1])];
    const text = String(entry);
    const i = text.indexOf('=');
    if (i === -1) throw new Error(`Variable CSS inválida: "${text}". Usa nombre=valor.`);
    return [normalizeVarName(text.slice(0, i)), text.slice(i + 1)];
  });
}

/** ¿El CSS trae selectores/reglas o solo declaraciones? */
export function hasRules(css) {
  return /[{}]/.test(css || '');
}

/**
 * Separa un CSS mixto en declaraciones sueltas y reglas.
 * Ej: "accent=#0f766e; .pele-node { stroke: red }"
 *  -> { declarations: "accent=#0f766e", rules: ".pele-node { stroke: red }" }
 */
export function splitCss(css) {
  const text = String(css || '').trim();
  if (!text) return { declarations: '', rules: '' };
  if (!text.includes('{')) return { declarations: text, rules: '' };
  const firstBrace = text.indexOf('{');
  const head = text.slice(0, firstBrace);
  const lastSemi = head.lastIndexOf(';');
  if (lastSemi === -1) {
    return { declarations: '', rules: text };
  }
  return {
    declarations: head.slice(0, lastSemi).trim(),
    rules: `${head.slice(lastSemi + 1).trim()}${text.slice(firstBrace)}`,
  };
}

export function parseDeclarations(css) {
  return String(css || '')
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const eq = part.indexOf('=');
      const colon = part.indexOf(':');
      // `bg=#fff` y `--pele-bg:#fff` son variables; `fill:red` es una propiedad.
      if (eq !== -1 && (colon === -1 || eq < colon)) {
        return [normalizeVarName(part.slice(0, eq)), part.slice(eq + 1).trim()];
      }
      if (colon === -1) throw new Error(`Declaración CSS inválida: "${part}". Usa propiedad:valor o variable=valor.`);
      const name = part.slice(0, colon).trim();
      const value = part.slice(colon + 1).trim();
      if (!name || !value) throw new Error(`Declaración CSS inválida: "${part}".`);
      return [name, value];
    });
}

function escapeStyle(css) {
  if (/<\/style/i.test(css)) {
    throw new Error('El CSS no puede contener la secuencia "</style".');
  }
  return css;
}

/** Añade id="..." a la etiqueta <svg> raíz si no lo tiene. */
export function ensureRootId(svg, id) {
  const open = svg.match(/<svg\b[^>]*>/);
  if (!open) return svg;
  if (/\sid="/.test(open[0])) return svg;
  const tag = open[0].replace(/<svg\b/, `<svg id="${id}"`);
  return svg.replace(open[0], tag);
}

/** Inserta un <style> justo después de la etiqueta <svg> raíz. */
export function injectStyleBlock(svg, css) {
  if (!css) return svg;
  const open = svg.match(/<svg\b[^>]*>/);
  if (!open) throw new Error('Pele no devolvió una etiqueta <svg> raíz.');
  const block = `<style>${escapeStyle(css)}</style>`;
  return svg.replace(open[0], `${open[0]}${block}`);
}

/**
 * Prefija cada selector con `scope` para que el CSS no se escape del SVG.
 * Soporta listas con comas y bloques @media/@supports/@container/@layer.
 * Los @keyframes y @font-face se dejan intactos.
 */
export function scopeCss(css, scope) {
  const clean = String(css).replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '';
  let i = 0;
  while (i < clean.length) {
    const open = clean.indexOf('{', i);
    if (open === -1) {
      out += clean.slice(i);
      break;
    }
    const prelude = clean.slice(i, open).trim();
    const close = matchingBrace(clean, open);
    const body = clean.slice(open + 1, close);
    if (!prelude) {
      out += clean.slice(i, close + 1);
      i = close + 1;
      continue;
    }
    if (/^@(media|supports|container|layer|scope)\b/i.test(prelude)) {
      out += `${prelude}{${scopeCss(body, scope)}}`;
    } else if (prelude.startsWith('@')) {
      out += `${prelude}{${body}}`;
    } else {
      const selectors = prelude
        .split(',')
        .map((sel) => scopeSelector(sel.trim(), scope))
        .join(', ');
      out += `${selectors}{${body}}`;
    }
    i = close + 1;
  }
  return out;
}

function matchingBrace(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return text.length - 1;
}

function scopeSelector(selector, scope) {
  if (!selector) return selector;
  if (selector === ':root' || selector === 'html' || selector === 'body') return scope;
  // `.pele` es la raíz del SVG: se reemplaza por el id en lugar de anidarlo.
  if (/^\.pele(?=[\s.:#[>+~]|$)/.test(selector)) {
    return selector.replace(/^\.pele/, scope);
  }
  if (selector.startsWith(scope)) return selector;
  return `${scope} ${selector}`;
}

/**
 * Construye el CSS final: variables (tema + vars + declaraciones) y reglas.
 * El orden importa: las reglas del usuario van al final y ganan.
 */
export function buildCss({ theme, vars, css, scopeId }) {
  const blocks = [];
  const decls = [];
  const themeVars = THEMES[theme] || {};
  for (const [name, value] of Object.entries(themeVars)) decls.push([name, value]);
  for (const [name, value] of normalizeVars(vars)) decls.push([name, value]);

  let rules = '';
  if (css) {
    const split = splitCss(css);
    if (split.declarations) decls.push(...parseDeclarations(split.declarations));
    rules = split.rules;
  }

  const root = scopeId ? `#${scopeId}` : '.pele';
  if (decls.length) {
    blocks.push(`${root}{${decls.map(([k, v]) => `${k}:${v}`).join(';')}}`);
  }
  if (rules) blocks.push(scopeId ? scopeCss(rules, root) : rules);
  return blocks.join('\n');
}

/**
 * Aplica el CSS al SVG y devuelve el SVG final.
 * `scopeId` (opcional) activa el scoping y añade el id a la raíz.
 */
export function applyCss(svg, { theme, vars, css, scopeId } = {}) {
  let out = svg;
  if (scopeId) out = ensureRootId(out, scopeId);
  const text = buildCss({ theme, vars, css, scopeId });
  return injectStyleBlock(out, text);
}

/** Primer coma de nivel 0 (fuera de paréntesis), o -1. */
function topLevelComma(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')') depth--;
    else if (text[i] === ',' && depth === 0) return i;
  }
  return -1;
}

/** Sustituye cada var(--nombre[, fallback]) con lo que devuelva replacer. */
function replaceVars(text, replacer) {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf('var(', i);
    if (start === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, start);
    let depth = 0;
    let end = -1;
    for (let j = start + 4; j < text.length; j++) {
      if (text[j] === '(') depth++;
      else if (text[j] === ')') {
        if (depth === 0) {
          end = j;
          break;
        }
        depth--;
      }
    }
    if (end === -1) {
      out += text.slice(start);
      break;
    }
    const inner = text.slice(start + 4, end);
    const comma = topLevelComma(inner);
    const name = (comma === -1 ? inner : inner.slice(0, comma)).trim();
    const fallback = comma === -1 ? undefined : inner.slice(comma + 1).trim();
    const value = replacer(name, fallback);
    out += value === undefined ? text.slice(start, end + 1) : value;
    i = end + 1;
  }
  return out;
}

function collectCustomProperties(svg) {
  const defs = new Map();
  for (const match of svg.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;{}]+)/g)) {
    defs.set(match[1], match[2].trim());
  }
  return defs;
}

function resolveVarValue(value, defs, seen) {
  return replaceVars(value, (name, fallback) => {
    if (defs.has(name) && !seen.has(name)) {
      const next = new Set(seen);
      next.add(name);
      return resolveVarValue(defs.get(name), defs, next);
    }
    return fallback === undefined ? undefined : resolveVarValue(fallback, defs, seen);
  });
}

/**
 * Resuelve las variables CSS (var(--x, fallback)) a sus valores finales.
 * Sirve para visores sin soporte de custom properties: librsvg (Eye of GNOME,
 * Nautilus), Word, LibreOffice, ImageMagick. El SVG queda con colores fijos.
 */
export function flattenCssVariables(svg) {
  const defs = collectCustomProperties(svg);
  return replaceVars(svg, (name, fallback) => {
    if (defs.has(name)) {
      const value = resolveVarValue(defs.get(name), defs, new Set([name]));
      if (value !== undefined) return value;
    }
    return fallback === undefined ? undefined : resolveVarValue(fallback, defs, new Set());
  });
}
