# Changelog

Each version lists what changed for you, the files it touched (a fork that edited them should expect merge conflicts there) and how to upgrade. `<kit>` is the path of your checkout; the install paths are README "Place the kit".

## v0.2.0

First tagged release.

### Changed
- **Continue between phases.** When a workflow phase ends (ideation, planning, build, review, merge request, then the next queued workstream), the agent no longer ends its turn with only a report. If the next phase needs no go, or authorization you already gave covers it, the agent starts it; otherwise it asks you one question in the same turn, with continuing as the recommended option, and starts the next phase on your yes. Only your main session asks; a subagent ends with its report.
- Where you now get a question instead of a stop: when an idea reaches a go on a milestone (a yes starts planning, not building); when a plan is ready (a yes is the go to build that plan only and also confirms its lane's commits, pushes of its own branch and opening its PR, never a merge, force-push or branch deletion); when a review passes and no standing grant covers the merge (a yes merges that PR at its reviewed commit); after a workstream's last merge (a yes starts planning the next planned workstream or, if it already has a ready plan, is the go to build that plan). A blocked phase asks for the input that unblocks it.
- Unchanged: invariants, review strength, model pins and the merge grants; gates too, except two changes: a build yes now also covers its lane's commits, branch pushes and PR, and the AFK change below. A no-CI merge stays yours, and queuing a plan still only reports.
- Under AFK: after a workstream's last merge, if the next planned workstream has no ready plan, the agent starts planning it without asking. Building it still needs your go, as does every other gate: a question whose yes opens a gate goes ahead only on an exact pre-approval; otherwise it waits for you.
- It is a listed default in the workflow rules' "Defaults and invariants": turn it off or narrow it in your own instructions (README, Customize). Turned off, phase ends only report and open no gate.
- Your own skills: a stop in a skill you wrote continues only if it is one of the phase ends above.

### Files touched
Since `e053fee` (the commit before this change): `rules/workflow.md`, `skills/check-in/SKILL.md`, `skills/draft-plan/SKILL.md`, `skills/ideate/SKILL.md`, `skills/roadmap/SKILL.md`, `skills/swarm/SKILL.md`, `tests/swarm-check.sh`, `README.md`, `CHANGELOG.md`. The ideate update before it (`24eabb9` to `e053fee`) touched `skills/draft-plan/SKILL.md`, `skills/ideate/SKILL.md`, `skills/ideate/stages.md`, `skills/ideate/templates.md`, `tests/swarm-check.sh`. Older forks: diff against your merge base.

### Upgrade
Claude Code, symlinked skills and agents:
1. In `<kit>`, run `git pull`. A fork merges upstream instead (README, Customize "Fork").
2. Nothing to re-copy: the symlinks are live, and the rules load through the `@<kit>/rules/workflow.md` line in `~/.claude/CLAUDE.md`.
3. Start a new session and run README Verify, including V6.

Claude Code, copied skills and agents:
1. In `<kit>`, run `git pull` (a fork: merge upstream).
2. Re-copy each folder in `<kit>/skills/` into `~/.claude/skills/` and each file in `<kit>/agents/` into `~/.claude/agents/`. The rules need no copy; they load through the import line.
3. Start a new session and run README Verify, including V6. V6 checks the rules only, so it passes even if you skipped step 2.

Codex:
1. In `<kit>`, run `git pull` (a fork: merge upstream).
2. In `~/.codex/AGENTS.md`, replace only the kit block (from its first line, `Kit files:`, to the end of the file) with `<kit>/rules/workflow.md`; keep your own lines above it.
3. Run `wc -c ~/.codex/AGENTS.md`: it must print under 32768. If not, shorten your own lines, never the kit block.
4. Re-copy (real copies, no symlinks) each folder in `<kit>/skills/` into `~/.agents/skills/`.
5. Start a new session and run README Verify, including V6. V6 checks the rules only, so it passes even if you skipped step 4.
