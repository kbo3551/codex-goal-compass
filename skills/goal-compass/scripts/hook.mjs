#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { projectRoot, readGoal } from './store.mjs';
import { turnPolicy } from './policy.mjs';

function userPromptSubmit(event) {
  if (event?.hook_event_name !== 'UserPromptSubmit' || typeof event.cwd !== 'string' ||
      typeof event.prompt !== 'string') return;

  const prompt = event.prompt.trimStart();
  if (!prompt || prompt.startsWith('/') || /^\$goal-compass(?:\s|$)/u.test(prompt)) return;

  const state = readGoal(projectRoot(event.cwd));
  if (!state) return;

  return {
    hookSpecificOutput: {
      hookEventName: 'UserPromptSubmit',
      additionalContext: turnPolicy(state.goal),
    },
  };
}

try {
  const output = userPromptSubmit(JSON.parse(readFileSync(0, 'utf8')));
  if (output) console.log(JSON.stringify(output));
} catch {
  console.log(JSON.stringify({
    systemMessage: 'Goal Compass could not read this turn’s goal. Review the hook input and goal file before relying on scope checks.',
  }));
}
