#!/usr/bin/env bash
# L2 gate (QUALITY-GATES §4): typecheck + lint at the end of every turn. Tests are NOT run,
# so TDD red steps stay possible. https://code.claude.com/docs/en/hooks
set -uo pipefail
input="$(cat)"

# Anti-loop: if Claude is already continuing because of this hook, let it stop (L3/L4 still apply).
active="$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(String(JSON.parse(s).stop_hook_active===true))}catch{process.stdout.write("false")}})')"
[ "$active" = "true" ] && exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[ -f package.json ] || exit 0            # before the scaffold exists

if ! out="$( { pnpm -s typecheck && pnpm -s lint; } 2>&1 )"; then
  {
    echo "Stop hook (L2): typecheck or lint failed. Fix these before ending the turn."
    echo "Failing tests are allowed during TDD; type and lint errors are not."
    printf '%s\n' "$out" | tail -n 60
  } >&2
  exit 2                                  # exit 2 = block the stop, stderr goes back to Claude
fi
exit 0
