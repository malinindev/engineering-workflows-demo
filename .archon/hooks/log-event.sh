#!/usr/bin/env bash
# Example project hook: appends every engineering-workflows event to a log outside the repository.
set -euo pipefail
log="${EW_DEMO_HOOK_LOG:-$HOME/.ew-demo-hooks.jsonl}"
jq -c . "$EW_EVENT_FILE" >> "$log"
