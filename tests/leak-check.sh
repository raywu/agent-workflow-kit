#!/usr/bin/env bash
# Host-portability check (Claude-only tool names, old skill names, absolute home paths). Not a personal-data scan. Usage: leak-check.sh [root]
set -u
R="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
for x in skills rules; do [ -d "$R/$x" ] || { echo "ERROR    $R: missing directory $x"; exit 2; }; done
[ -f "$R/README.md" ] || { echo "ERROR    $R: missing README.md"; exit 2; }
fail=0
run() { # $1 label, $2 grep exit, $3 output
  case "$2" in 0) [ -n "$3" ] && { printf '%s\n' "$3" | sed "s/^/$1 /"; fail=1; } ;; 1) ;; *) echo "ERROR    $1: grep failed (exit $2)"; fail=1 ;; esac
}
o=$(grep -rnE 'reviewed-plan|linear-checkin|pending-linear-writes' "$R" --exclude-dir=.git --exclude-dir=tests); run RC1 $? "$o"
o=$(grep -rnE 'AskUserQuestion|SendMessage|ToolSearch|subagent_type|isolation: "worktree"|Agent tool|ArtifactComments|\$ARGUMENTS|claude mcp|codex mcp|spawn_agent|request_user_input|followup_task' "$R/skills" "$R/rules" "$R/README.md"); rc=$?
o=$(printf '%s\n' "$o" | grep -v '^[^:]*/_shared/hosts\.md:'); run RC2 $rc "$o"
o=$(grep -rnE '~/\.claude|~/\.codex|\$HOME/\.|/Users/' "$R/skills" "$R/rules"); rc=$?
o=$(printf '%s\n' "$o" | grep -v '^[^:]*/_shared/hosts\.md:'); run RC3 $rc "$o"
[ "$fail" -eq 0 ] && echo "OK leak-check"
exit "$fail"
