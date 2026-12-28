import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const aot = args.includes('--aot');
const trim = args.includes('--trim');
if (trim && !aot) {
  process.stderr.write('--trim requiere --aot\n');
  process.exit(1);
}

mkdirSync('dist', { recursive: true });

const bunArgs = ['build', 'bin/pele-render.js', '--compile'];
if (aot) bunArgs.push('--aot');
if (trim) bunArgs.push('--trim');
bunArgs.push('--outfile', 'dist/pele-render');

process.stderr.write(`Compilando${aot ? ' con AOT' : ''}${trim ? ' + trim' : ''}...\n`);
const result = spawnSync('bun', bunArgs, { stdio: 'inherit' });
if (result.status !== 0) {
  process.stderr.write('Falló la compilación con Bun.\n');
  process.exit(1);
}

// Wrapper para arrancar el MCP con el mismo binario (unos 100 MB menos).
writeFileSync(
  'dist/pele-mcp',
  '#!/bin/sh\nexec "$(dirname "$0")/pele-render" mcp "$@"\n',
);
chmodSync('dist/pele-mcp', 0o755);

process.stderr.write('\nListo: dist/pele-render (binario) y dist/pele-mcp (wrapper)\n');
