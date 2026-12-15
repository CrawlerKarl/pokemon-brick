#!/bin/sh
# Usage from the workshop root: sh docs/cinematic/checkpoint.sh "Phase" "Evidence" "Next action"
set -eu
[ "$#" = 3 ]
base=$(git rev-parse --short HEAD)
printf '\n## %s · %s\n\n%s\n\nNext — %s\n' "$(date '+%Y-%m-%d %H:%M %Z')" "$1" "$2" "$3" >> docs/CINEMATIC_PROGRESS.md
{
  cat docs/cinematic/resume.txt
  printf '\n## %s\n\nCheckpoint parent %s. %s\n\nNext — %s\n\nHistorical handoff in docs/archive/pre-cinematic-handoff.md.\n' "$1" "$base" "$2" "$3"
} > docs/NEXT_SESSION_HANDOFF.md
