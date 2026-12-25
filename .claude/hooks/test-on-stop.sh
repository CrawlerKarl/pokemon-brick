#!/bin/bash
# Runs the fast gate in the background when a turn ends with changed game files.
# Silent when green or when nothing changed. Exit 2 wakes Claude with the failure.
# The full gate (public build, phone scenes, storms) runs before a pull request is ready.

cd "$(dirname "$0")/../.." || exit 0
WATCH=(js tools laststar/js index.html test.html gallery.html sw.js package.json AGENTS.md CLAUDE.md docs/design .claude/rules .claude/skills)
STATE=.claude/.last-green-test
LOCK=.claude/.test-on-stop.lock
LOG=.claude/.last-test.log

# What the watched files contain now, committed or not.
fingerprint() {
  git ls-files -c -o --exclude-standard -z -- "${WATCH[@]}" | xargs -0 shasum 2>/dev/null | shasum | cut -d' ' -f1
}

# Nothing differs from main: a question, or a fresh clone.
git diff --quiet origin/main -- "${WATCH[@]}" 2>/dev/null &&
  [ -z "$(git ls-files --others --exclude-standard -- "${WATCH[@]}")" ] && exit 0

now=$(fingerprint)
[ "$(cat "$STATE" 2>/dev/null)" = "$now" ] && exit 0

# One run at a time. A lock older than 10 minutes is left over from a crash.
if ! mkdir "$LOCK" 2>/dev/null; then
  [ -n "$(find "$LOCK" -maxdepth 0 -mmin +10 2>/dev/null)" ] || exit 0
fi
trap 'rmdir "$LOCK" 2>/dev/null' EXIT

{ for f in laststar/js/*.js; do node --check "$f" || exit 1; done && node tools/run-suite.js --fast; } > "$LOG" 2>&1
if [ $? -eq 0 ]; then echo "$now" > "$STATE"; exit 0; fi

{ echo "The fast game checks failed after the last change. Full log: $LOG"
  grep -E '✗|FAIL|Error' "$LOG" | head -20; } >&2
exit 2
