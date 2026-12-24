import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { saveGoal } from '../plugins/codex-goal-compass/skills/goal-compass/scripts/store.mjs';

const scripts = new URL('../plugins/codex-goal-compass/skills/goal-compass/scripts/', import.meta.url);
const hook = fileURLToPath(new URL('hook.mjs', scripts));
const cli = fileURLToPath(new URL('compass.mjs', scripts));

function fixture(t) {
  const project = mkdtempSync(join(tmpdir(), 'compass-hook-'));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  mkdirSync(join(project, '.git'));
  return project;
}

function submit(cwd, prompt) {
  const run = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', cwd, prompt }),
    encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout.trim() ? JSON.parse(run.stdout) : null;
}

test('a normal turn in a Git subdirectory receives the goal but not a duplicate prompt', (t) => {
  const root = fixture(t);
  const child = join(root, 'api');
  mkdirSync(child);
  saveGoal(root, 'Improve first-run onboarding');
  const response = submit(child, 'PRIVATE_TEST_REQUEST');
  assert.equal(response.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
  const context = response.hookSpecificOutput.additionalContext;
  assert.match(context, /Improve first-run onboarding/);
  assert.match(context, /DRIFT.*scope difference/);
  assert.doesNotMatch(context, /PRIVATE_TEST_REQUEST/);
});

test('the hook skips missing goals, slash commands, and explicit Compass commands', (t) => {
  const root = fixture(t);
  assert.equal(submit(root, 'Update the app'), null);
  saveGoal(root, 'Improve onboarding');
  assert.equal(submit(root, '/goal Finish onboarding'), null);
  assert.equal(submit(root, '$goal-compass status'), null);
});

test('a damaged state emits a warning and does not block the turn', (t) => {
  const root = fixture(t);
  saveGoal(root, 'Improve onboarding');
  writeFileSync(join(root, '.goal-compass', 'goal.json'), '{');
  assert.match(submit(root, 'Update the app').systemMessage, /could not read/);
});

test('manual input is preserved as quoted data and status is left intact', (t) => {
  const root = fixture(t);
  saveGoal(root, '온보딩 개선');
  const request = '결제 기능 검토\n"quoted" & $HOME';
  const run = spawnSync(process.execPath, [cli, '--project', root, 'prepare-check', '-'], {
    input: request,
    encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout.trim().split('\n').at(-1)), {
    projectGoal: '온보딩 개선',
    proposedRequest: request,
  });
  assert.match(run.stdout, /Do not execute the proposed work/);
});
