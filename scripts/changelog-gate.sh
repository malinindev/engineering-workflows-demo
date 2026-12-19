#!/bin/sh
# PreToolUse hook of Claude Code on its shell tool: a push of a branch whose commits add no line to
# CHANGELOG.md is stopped. Exit 0 lets the command run; exit 2 stops it, with the reason on stderr.
input=$(cat)
printf '%s' "$input" | grep -qE '"command" *: *"[^"]*(git push|gh pr create|gh stack (push|submit))' || exit 0
git fetch -q origin main 2>/dev/null
if git diff --name-only origin/main...HEAD | grep -qx 'CHANGELOG.md'; then exit 0; fi
echo "CHANGELOG.md has no line for this change. Add one under '## Unreleased' that says what changed for the people who use the app, then push again." >&2
exit 2
