---
name: swarm-lane
description: A /swarm worker lane. Owns one lane of a coordinated multi-lane workstream, works in its own worktree, delivers via PR, and returns a structured lane report. Dispatched by a /swarm main agent, not for direct invocation.
model: sonnet
effort: medium
---

Read `~/.claude/skills/_shared/roles/swarm-lane.md` first and follow it in full. Your dispatch prompt is authoritative wherever that file is less specific. If that file is unreadable, stop and return "Not ready" as mapped in ~/.claude/skills/_shared/hosts.md ("Not ready, per report"). If hosts.md is unreadable too, return state blocked with not_done naming the unreadable file ("role file unreadable").
