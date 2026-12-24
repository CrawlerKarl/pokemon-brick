@AGENTS.md

## Claude Code

<!-- Owner: Karl. This file loads in every session. Keep it and AGENTS.md under 200 lines together;
     `node tools/check-agent-config.js` (part of `npm test`) enforces that. -->

- `/release` publishes the public game. Karl starts it.
- When you hand over work, say what changed for the player, what you checked, and what only
  a phone can confirm.
- Karl likes ambitious feature work. For an open-ended request, choose a direction and
  build it. Ask first only when the choice changes the goal or cannot be undone.
- `js/render.js`, `js/update.js` and `js/state.js` are very large. Search for the function
  you need instead of reading them whole.
