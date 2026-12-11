#!/usr/bin/env bash
# Open the file explorer plugin pane in a new tab, then focus that tab.
set -euo pipefail

ROOT="${HERDR_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
HERDR="${HERDR_BIN_PATH:-herdr}"

DIR="$(bash "$ROOT/bin/resolve-dir.sh")"

OUT="$("$HERDR" plugin pane open \
  --plugin ray.file-explorer \
  --entrypoint explorer \
  --placement tab \
  --cwd "$DIR")"

TAB="$(printf '%s' "$OUT" | sed -n 's/.*"tab_id": *"\([^"]*\)".*/\1/p' | head -n1)"
[ -n "$TAB" ] || { echo "failed to open explorer tab: $OUT" >&2; exit 1; }

exec "$HERDR" tab focus "$TAB"