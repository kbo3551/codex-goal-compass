import { randomUUID } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const GOAL_LIMIT = 1200;

export function projectRoot(directory) {
  const start = realpathSync(directory);
  if (!statSync(start).isDirectory()) throw new Error('Project path must be a directory.');

  let current = start;
  while (!existsSync(join(current, '.git'))) {
    const parent = dirname(current);
    if (parent === current) return start;
    current = parent;
  }
  return current;
}

function insideStateDirectory(project) {
  const dir = join(project, '.goal-compass');
  const entry = lstatSync(dir, { throwIfNoEntry: false });
  if (entry && !entry.isDirectory()) throw new Error('.goal-compass must be a real directory.');
  return dir;
}

export function normalizeGoal(text) {
  if (typeof text !== 'string') throw new Error('Goal must be text.');
  const goal = text.trim();
  if (!goal || goal.length > GOAL_LIMIT || /[\u0000-\u001F\u007F]/u.test(goal)) {
    throw new Error(`Goal must be one non-empty line of at most ${GOAL_LIMIT} characters.`);
  }
  return goal;
}

export function readGoal(project) {
  const path = join(insideStateDirectory(project), 'goal.json');
  const entry = lstatSync(path, { throwIfNoEntry: false });
  if (!entry) return null;
  if (!entry.isFile() || entry.size > 16_384) throw new Error('Invalid goal file.');

  const state = JSON.parse(readFileSync(path, 'utf8'));
  if (state?.version !== 1 || typeof state.updatedAt !== 'string') {
    throw new Error('Unsupported goal file format.');
  }
  return { version: 1, goal: normalizeGoal(state.goal), updatedAt: state.updatedAt };
}

export function saveGoal(project, text) {
  const state = { version: 1, goal: normalizeGoal(text), updatedAt: new Date().toISOString() };
  const dir = insideStateDirectory(project);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const temporary = join(dir, `.goal-${randomUUID()}.tmp`);
  try {
    writeFileSync(temporary, `${JSON.stringify(state, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    renameSync(temporary, join(dir, 'goal.json'));
  } finally {
    rmSync(temporary, { force: true });
  }
  return state;
}
