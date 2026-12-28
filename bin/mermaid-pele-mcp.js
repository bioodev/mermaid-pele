#!/usr/bin/env node
import process from 'node:process';
import { runMcpServer } from '../src/mcp.js';

try {
  await runMcpServer();
} catch (error) {
  process.stderr.write(`mermaid-pele-mcp: ${error?.stack || error}\n`);
  process.exitCode = 1;
}
