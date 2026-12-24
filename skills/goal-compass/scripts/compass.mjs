#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { projectRoot, readGoal, saveGoal } from './store.mjs';

const usage = `Codex Goal Compass

Usage:
  compass.mjs [--project DIR] goal "<one-line goal>"
  compass.mjs [--project DIR] goal -           Read goal from stdin
  compass.mjs [--project DIR] status [--json]
`;

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { project: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
  });
  const [command, ...args] = positionals;
  if (values.help || !command) {
    process.stdout.write(usage);
  } else {
    const project = projectRoot(values.project ?? process.cwd());
    let state;
    if (command === 'goal' && args.length === 1) {
      state = saveGoal(project, args[0] === '-' ? readFileSync(0, 'utf8') : args[0]);
    } else if (command === 'status' && args.length === 0) {
      state = readGoal(project);
    } else {
      throw new Error('Unknown command or invalid arguments. Run with --help.');
    }
    console.log(values.json ? JSON.stringify({ project, state }) : [
      `Project: ${project}`,
      state ? `Goal: ${state.goal}\nUpdated: ${state.updatedAt}` : 'Goal: none',
    ].join('\n'));
  }
} catch (error) {
  console.error(`Compass: ${error instanceof SyntaxError ? 'Invalid goal JSON.' : error.message}`);
  process.exitCode = 1;
}
