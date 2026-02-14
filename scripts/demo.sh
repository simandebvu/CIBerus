#!/usr/bin/env bash
set -euo pipefail

# CIberus challenge demo flow.

if ! command -v node >/dev/null 2>&1; then
  echo "node is required" >&2
  exit 1
fi

echo "== CIberus Demo =="
echo "date: $(date -Iseconds)"
echo

echo "[1/8] Initialize"
node src/cli.js init

echo
echo "[2/8] Show theme options"
node src/cli.js theme list

echo
echo "[3/8] Connect CI provider"
node src/cli.js connect github || true

echo
echo "[4/8] Status (mythic theme)"
node src/cli.js theme set mythic
node src/cli.js status || true

echo
echo "[5/8] Status (corporate theme)"
node src/cli.js theme set corporate
node src/cli.js status || true

echo
echo "[6/8] Status (chaos theme)"
node src/cli.js theme set chaos
node src/cli.js status || true

echo
echo "[7/8] Generate Copilot prompt"
node src/cli.js copilot prompt

echo
echo "[8/8] Run tests"
npm test

echo
echo "[bonus] Run Copilot analysis (non-interactive)"
node src/cli.js copilot run || true

echo
echo "Demo complete."
