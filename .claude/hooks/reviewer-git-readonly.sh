#!/usr/bin/env bash
# PreToolUse hook for the code-reviewer subagent: Bash may run only `git diff` and `git log`,
# as one simple command (no pipes, chaining, substitution or redirection).
# Exit 2 blocks the call and sends stderr back to the subagent (https://code.claude.com/docs/en/hooks).
set -uo pipefail
command="$(node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(String(JSON.parse(s).tool_input?.command??""))}catch{}})')"

if [[ "$command" =~ ^git[[:space:]]+(diff|log)([[:space:]]|$) ]] && [[ ! "$command" =~ [\;\&\|\<\>\`\$] ]] && [[ "$command" != *$'\n'* ]] && [[ ! "$command" =~ --output ]] && [[ ! "$command" =~ (^|[[:space:]])--ext-diff ]]; then
  exit 0
fi
echo "code-reviewer is read-only: Bash may run only a single 'git diff ...' or 'git log ...' command. Use Read, Grep or Glob for files." >&2
exit 2
