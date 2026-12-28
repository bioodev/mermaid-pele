import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';

const targets = [
  'bun-linux-x64',
  'bun-linux-arm64',
  'bun-darwin-x64',
  'bun-darwin-arm64',
  'bun-windows-x64',
];

mkdirSync('dist', { recursive: true });

export function buildTarget(target) {
  const suffix = target.replace(/^bun-/, '');
  const windows = suffix.startsWith('windows');
  const outfile = `dist/mermaid-pele-${suffix}${windows ? '.exe' : ''}`;
  process.stderr.write(`\n==> ${target} -> ${outfile}\n`);
  const result = spawnSync(
    'bun',
    ['build', 'bin/mermaid-pele.js', '--compile', `--target=${target}`, `--outfile=${outfile}`],
    { stdio: 'inherit' },
  );
  if (result.status !== 0) {
    process.stderr.write(`Falló ${target} (código ${result.status}).\n`);
    process.exitCode = 1;
    return;
  }
  const wrapper = `dist/mermaid-pele-mcp-${suffix}${windows ? '.cmd' : ''}`;
  if (windows) {
    writeFileSync(wrapper, `@echo off\r\n"%~dp0mermaid-pele-${suffix}.exe" mcp %*\r\n`);
  } else {
    writeFileSync(wrapper, `#!/bin/sh\nexec "$(dirname "$0")/mermaid-pele-${suffix}" mcp "$@"\n`);
    chmodSync(wrapper, 0o755);
  }
}

for (const target of targets) buildTarget(target);
