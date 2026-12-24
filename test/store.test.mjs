import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { projectRoot, readGoal, saveGoal } from '../plugins/codex-goal-compass/skills/goal-compass/scripts/store.mjs';

function workspace(t) {
  const path = realpathSync(mkdtempSync(join(tmpdir(), 'compass-test-')));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

test('a Git worktree marker sets the project boundary', (t) => {
  const root = workspace(t);
  const child = join(root, 'src');
  mkdirSync(child);
  writeFileSync(join(root, '.git'), 'gitdir: example\n');
  assert.equal(projectRoot(child), root);
});

test('a non-Git directory uses its own goal', (t) => {
  const root = workspace(t);
  assert.equal(projectRoot(root), root);
  assert.equal(readGoal(root), null);
  saveGoal(root, '  로그인 안정화  ');
  assert.equal(readGoal(root).goal, '로그인 안정화');
  saveGoal(root, '온보딩 개선');
  assert.equal(readGoal(root).goal, '온보딩 개선');
});

test('an invalid replacement preserves the current goal', (t) => {
  const root = workspace(t);
  saveGoal(root, '프로젝트 범위를 유지한다');
  for (const invalid of ['', 'two\nlines', 'a'.repeat(1201)]) {
    assert.throws(() => saveGoal(root, invalid), /one non-empty line/);
  }
  assert.equal(readGoal(root).goal, '프로젝트 범위를 유지한다');
});
