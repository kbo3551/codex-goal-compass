---
name: goal-compass
description: Save or inspect a project goal and check whether a proposed task fits it. Use for explicit Compass goal, status, and scope-check requests. Codex's native /goal manages task completion separately.
---

# Goal Compass

Use Node.js to run `scripts/compass.mjs` next to this skill. Resolve the script from the skill directory. Use the working project as the process working directory or pass `--project` explicitly.

- `goal <one-line objective>` saves the user's stated objective. Ask for it if missing. Save a replacement only on request.
- `status` reads the saved goal and its update time.
- `check <proposed work>` runs `prepare-check` with the proposed request. Apply the returned criteria and use relevant conversation context. Report `PASS`, `CLARIFY`, or `DRIFT` with one reason in the user's language. A check alone does not authorize the proposed work. Ask for an objective if none is saved.

Pass the goal or request as a literal argument or pipe it as data with `goal -` or `prepare-check -`. Preserve quotes and punctuation. Do not interpolate user text into shell source. A request to use native `/goal` belongs to the Codex goal workflow.
