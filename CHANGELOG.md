# Changelog

Each version lists what changed for you, the files it touched (a fork that edited them should expect merge conflicts there) and how to upgrade. `<kit>` is the path of your checkout; the install paths are README "Place the kit".

## Unreleased

### Fixed
- Tests: `bash tests/swarm-check.sh` and `bash tests/leak-check.sh` no longer read files under a local `docs/` folder (plans, or the file store `docs/workstreams.md`), so a local file there cannot fail the kit's own checks. Nothing about the file store changes.

## v0.5.1

### Changed
- Codex Stop hook: turning it on takes two steps after the install, trusting both of its entries in `/hooks` and then starting a new session (`skills/_shared/hosts.md`, Rules, "Finish-line hook (Codex)"; README, Place the kit). Place the kit also says to create real `.context/` and `.context/finish-line/` folders (not symlinks) at the root of each repo where it should act and to check with `git check-ignore` that `.context/` is ignored. README Verify V7 says how to check that its prompt entry is live, since the hook gives no warning when it does nothing.
- README: Dependencies says Verify V7 and the Codex Stop hook need Node, which V5 does not check; Place the kit, Codex step 2, says your own lines get fewer bytes than `echo $((32768 - $(wc -c < <kit>/rules/workflow.md)))` prints next to the kit block, and which AFK text is lost first if the end is cut; Customize "Fork" notes that a pin checks that its text is present, not that no line contradicting it was added.
- Preview grant: `/swarm` now also lists a PR that changes a file-store preview-grant record among those never merged under a standing merge grant, as the workflow rules' Consent already did; preflight step 1 says an `active` record is ignored once that preview has a revoked record, as check-in "Store" already did; README's known limits add that a PR changing a file-store record line waits for your approval of its exact text (`skills/swarm/SKILL.md`; `skills/_shared/hosts.md`, Rules, "Preview grant"; README, Customize "Preview grant").

### Fixed
- v0.5.0 notes: the Upgrade "To confirm" file greps show that the files are installed, not what a running session loaded, and its `codex debug prompt-input` check shows the prompt a new Codex run assembles; start a new session after the upgrade, then run README Verify, whose V1, V2, V4 and V6 ask the new session or, on Codex, read `codex debug prompt-input`. The v0.5.0 tag and its release notes keep the original text.

### Files touched
Since `2165508` (v0.5.0): `skills/_shared/hosts.md`, `skills/swarm/SKILL.md`, `tests/swarm-check.sh`, `README.md`, `CHANGELOG.md`.

### Upgrade
Follow the v0.2.0 steps below for your host, then run README Verify. From v0.5.0:
- No skill or agent was added or removed, and no agent file changed, so a symlinked install has nothing new to link. Only the `_shared` and `swarm` skill folders changed: a copied install re-copies those two folders, and Codex re-copies them too.
- The kit block is unchanged (`rules/workflow.md` is byte-identical, 29787 bytes), so on Codex the kit block needs no replacing and step 3's `wc -c ~/.codex/AGENTS.md` check prints what it printed before.
- The Codex Stop hook stays off unless you installed it. Its files in `skills/_shared/codex-stop-hook/` did not change, so a pin made from them at v0.5.0 is still the pin of the re-copied files.
- To confirm: `grep -cF 'To turn it on after the install, the owner trusts both of its entries' ~/.claude/skills/_shared/hosts.md` and `grep -cF 'line or a file-store preview' ~/.claude/skills/swarm/SKILL.md` (Codex: the same files under `~/.agents/skills/`) each print 1. Before this version, each prints 0. These greps show that the files are installed, not what a running session loaded: start a new session, then run README Verify.

## v0.5.0

### Changed
- Preview grant: a third standing grant, next to AFK's grants and `/swarm`'s merge authorization, lets the agent update one existing owner-only preview that uses synthetic data, named in a `preview-grant:` line you write or approve, without asking each time. It first proves the target, the audience, the data and the credentials (and, for a repo line, your recorded go on its exact text), deploys only a commit whose checks passed, then confirms the served revision and that anonymous access is denied, and sends you the link. A stop is recorded in the workstream store of the repo the line names (a reserved `<repo>#preview-grant` issue in Linear, a top-of-file line in docs/workstreams.md; check-in skill, "Store") and holds until you re-approve the line in your own words. Your line is your confirmation for those updates, even where your own instructions ask before every deploy, and ideation's publish gate accepts it too. A new site, a wider audience, public or production deploys, real data, other credentials, destructive actions and platform approvals still ask you; the grant never approves content and never marks your review done (workflow rules, Consent; `skills/_shared/hosts.md`, Rules, "Preview grant"; README, Customize "Preview grant").
- A PR that adds, edits or removes a `preview-grant:` line, or edits a standing grant's text, is never merged under any standing merge grant (AFK's or `/swarm`'s): you approve it with the exact text shown.
- Preview grant review notes: a PR that changes a file-store preview-grant record is never merged under a standing merge grant either; preflight also stops unless the deploy workflow's file at the deployed SHA is byte-identical to its default-branch copy; the first covered update writes an `active` record first, and after that a missing record counts as revoked; a hold you place on one revision is recorded as a stop of the whole preview; the reserved `<repo>#preview-grant` issue is never a pickup point or a queued workstream; README lists the grant's known limits (workflow rules, Consent, Workstream record and Phase ends; `skills/_shared/hosts.md`, Rules, "Preview grant"; check-in skill, "Store" and onboarding; README, Customize "Preview grant").
- Turning off or replacing the keep-running default (README, Customize "Keep running") now also keeps its rule that your stop or pause always wins, and that a stop or pause of work that names no workstream covers all running work.
- README, Customize "Keep running", now says a line in your instructions can replace the default as well as turn it off. The Codex cell of the `dependencies` row in `skills/_shared/hosts.md` now says that, for both tools, impeccable's design hook also goes into `~/.claude/settings.json`.
- Check-in: a superseded ask (one that a verified revised ask replaces) is listed, not asked, even with Blocker alerts turned off (check-in skill, Lifecycle, decision-closed row); a check-in that ends with open items and no `ask-owner` call is excused only when every open item is a parked gate question under AFK or listed, not asked.
- Finish line: your finish line (CI, review, merge or deploy) now persists apart from the phase and the latest approval, and a pre-final sweep (`skills/_shared/finish-line.md`) runs before any final response, handoff or turn-ending question, so green CI at the verified head moves on to review in the same turn unless you asked only for CI. Check-in gains `finish` and `ci` events. Files: `rules/workflow.md`, `skills/_shared/finish-line.md`, `skills/_shared/hosts.md`, the check-in, afk, swarm, integrator, worker and draft-plan skills, README, `tests/swarm-check.sh`.
- Codex: an optional Stop hook (`skills/_shared/codex-stop-hook/`, Node, no dependencies) continues a turn once when this thread's finish-line state, written in the current turn, shows a review ready to dispatch or a live wait; it is off until you install it with the exact patch in `skills/_shared/hosts.md`, and `tests/finish-line-matrix.mjs` tests it.
- Hosts, `finish-line-hook` row: the Codex Stop hook is now recorded as verified live on codex-cli 0.177.3 in `codex exec` and in the interactive screen (the untrusted case only in `codex exec`), with what `codex exec` does not show and a note to start a new session after trusting the hook.

### Fixed
- v0.4.0 notes: under `/swarm`, your word, given after the feedback, to merge that PR as is still lifts a feedback hold (not a goal-change void), and `--match-head-commit` takes the full verified head SHA (`headRefOid`); open blockers lead every check-in and every status or release summary; on Claude Code, after you interrupt the main turn, the agent also records any background agent that stopped in the plan or coordination doc; with Blocker alerts turned off, the check-in and `afk` lines that cite them stop applying too. The v0.4.0 tag and its release notes keep the original text.

### Files touched
Since `bdbf001` (v0.4.0): `rules/workflow.md`, `skills/_shared/codex-stop-hook/decide.mjs`, `skills/_shared/codex-stop-hook/stop-hook.mjs`, `skills/_shared/finish-line.md`, `skills/_shared/hosts.md`, `skills/afk/SKILL.md`, `skills/check-in/SKILL.md`, `skills/check-in/onboarding.md`, `skills/draft-plan/SKILL.md`, `skills/ideate/SKILL.md`, `skills/integrator/SKILL.md`, `skills/roadmap/SKILL.md`, `skills/swarm/SKILL.md`, `skills/worker/SKILL.md`, `tests/finish-line-matrix.mjs`, `tests/swarm-check.sh`, `README.md`, `CHANGELOG.md`.

### Upgrade
Follow the v0.2.0 steps below for your host, then run README Verify, which now includes V7. From v0.4.0:
- No skill or agent was added or removed, and no agent file changed, so a symlinked install has nothing new to link: the new `skills/_shared/finish-line.md` and `skills/_shared/codex-stop-hook/` arrive through your `_shared` link. The rules and every skill folder changed (`_shared`, `afk`, `check-in`, `draft-plan`, `ideate`, `integrator`, `roadmap`, `swarm` and `worker`): a copied install re-copies all of them (the rules load through the import line), and Codex replaces the kit block and re-copies them.
- The kit block grows by 2678 bytes, so step 3's `wc -c ~/.codex/AGENTS.md` check leaves less room for your own lines.
- The Codex Stop hook stays off after this upgrade: nothing installs it for you, and it runs only once you install it with the exact patch in `skills/_shared/hosts.md` (Rules, "Finish-line hook (Codex)").
- To confirm: `grep -cF 'Finish-line hook (Codex).' ~/.claude/skills/_shared/hosts.md` and `grep -cF 'the owner names, narrows, pauses or stops a finish line' ~/.claude/skills/check-in/SKILL.md` (Codex: the same files under `~/.agents/skills/`) each print 1, and `grep -cF 'run the pre-final sweep' <kit>/rules/workflow.md` prints 1 (Codex: `codex debug prompt-input | grep -cF 'run the pre-final sweep'` prints 1 or more). Before this version, each prints 0.

## v0.4.0

### Changed
- Blocker alerts: when work is held on you and its question is not asked in that turn (for example a gate question parked under AFK, or a block a lane reports), the agent tells you as soon as it verifies the blocker (for a lane's report, when it next reads that report), before resuming other work, in a one-line alert naming what is held, the evidence and what clears it, or that the fix is still being worked out. No background notification is scheduled. Open blockers, including questions asked but not yet answered, lead every check-in and status summary until closed, and a green CI run never hides one. An alert asks nothing and opens no gate, and there are no timers (workflow rules, Phase ends, "Blocker alerts"; README, Customize "Blocker alerts").
- Check-in: an ask replaced by a revised one is listed, not asked, and closes as stale once the revised ask is recorded; a block that needs no go and is verified cleared without you closes as resolved. Neither counts as your answer.
- Turning off or replacing the keep-running default (README, Customize "Keep running") now keeps its two merge holds and its rule never to send feedback to a running reviewer.
- A stop or pause of work from you that names no workstream covers all running work; disarming AFK is not one.
- `/swarm`: a merge that fails because the head moved needs green CI and a fresh reviewer's PASS or PASS_WITH_NITS at the new head before any merge; an open feedback hold or goal-change void also blocks a merge until a fresh reviewer briefed with that feedback (for a goal-change void, with the change) returns PASS or PASS_WITH_NITS at the verified head, and is recorded in the Review log. The resume probe tells a running lane to continue and a paused lane that it stays paused, and a lane is re-spawned only where your host's `keep-running` row allows it.
- Coordination contract, merge order: every PR needs a fresh review returning PASS or PASS_WITH_NITS at its new head after a conflict resolution and is merged with `--match-head-commit`. Its conflict-resolution steps (section 7) now say "merge" where they said "squash" or "squash-merge".
- Check-in: a subagent running a check-in asks nothing and reports its open items; a parked gate question under AFK stays parked even when it is also an `owner-decision` issue.
- Hosts, `keep-running` row: after you interrupt the main turn on Claude Code, the agent checks each background agent before acting; on Codex, a blocked child is never re-spawned in the worktree it may still be writing, and under AFK the agent does not end a turn only to wait for a child.
- `afk` defines a re-plan as a revision of the plan; `/draft-plan` treats acceptance criteria beyond an experiment's work as a non-goal.
- README: Quick start now names impeccable next to gstack, and Verify step V5 prints the install step, with its notes, for each missing optional dependency; the `dependencies` row in `skills/_shared/hosts.md` now gives impeccable's hook and telemetry notes for each tool and its both-tools form.
- README: Quick start step 2 also says to read each dependency's notes before you install it, and Verify step V1 allows more than the kit's 6 agents when another tool adds its own, such as impeccable's `impeccable-*` agents.

### Fixed
- README: a merge into main under a standing grant needs green CI and an independent PASS or PASS_WITH_NITS at the same commit.
- v0.3.0 notes: the merge-pin entry says the AFK grant for merges into a `dev` integration branch does not pin a commit; the silent-lane note also names `/swarm`'s resume probe; the copied-install step names only the skill folders; the confirm step also checks `/swarm`. v0.2.0 notes: a build yes covers its lane's commits in its worktree, ordinary pushes of its own branch and opening its PR. The v0.3.0 tag and its release notes keep the original text.
- Tests: the README "What you get" row checks tolerate spacing, need each row's `SKILL.md` or agent file and an (agent) mark on agent rows only; several pins are scoped to their section.

### Files touched
Since `449c813` (v0.3.0): `rules/workflow.md`, `skills/_shared/coordination-contract.md`, `skills/_shared/hosts.md`, `skills/afk/SKILL.md`, `skills/check-in/SKILL.md`, `skills/draft-plan/SKILL.md`, `skills/swarm/SKILL.md`, `tests/swarm-check.sh`, `README.md`, `CHANGELOG.md`.

### Upgrade
Follow the v0.2.0 steps below for your host, then run README Verify. From v0.3.0:
- No skill or agent was added or removed, and no agent file changed, so a symlinked install has nothing new to link. The rules and the `_shared`, `afk`, `check-in`, `draft-plan` and `swarm` skill folders changed: a copied install re-copies those skill folders (the rules load through the import line), and Codex replaces the kit block and re-copies them.
- The kit block grows by 2300 bytes, so step 3's `wc -c ~/.codex/AGENTS.md` check leaves less room for your own lines.
- Blocker alerts are a new listed default, so they apply once your rules are updated (Codex: once the kit block is replaced). To turn them off, put a line that names them in your global or a repo's instructions (README, Customize "Blocker alerts"); a held item then surfaces when its question is asked, as in v0.3.0. If your instructions turn off or replace the keep-running default, its two merge holds and its rule never to send feedback to a running reviewer now still apply.
- To confirm: `grep -cF 'a paused lane, that it stays paused' ~/.claude/skills/swarm/SKILL.md` and `grep -cF 'A subagent running a check-in asks nothing' ~/.claude/skills/check-in/SKILL.md` (Codex: the same files under `~/.agents/skills/`) each print 1, and `grep -cF 'Blocker alerts (Phase ends' <kit>/rules/workflow.md` prints 1 (Codex: `codex debug prompt-input | grep -cF 'Blocker alerts (Phase ends'` prints 1 or more). Before this version, each prints 0.

## v0.3.0

### Changed
- **Keep other work running on your input.** When you give feedback on one workstream or start a new task, the agent no longer stops other running work: lanes, reviewers, CI watches and background agents keep going. Only a workstream that conflicts with the new work (same files or ownership, same branch or worktree, a shared runtime resource, a change to its own goal or plan, or your request to stop or pause it) pauses or is re-briefed, and the agent says which and why in one line.
- Feedback on a running workstream goes to its live lane agent (never to a running reviewer), and only to that one. The agent sends running agents no status pings (the silent-lane check and `/swarm`'s resume probe stay), and any message to one that does not pause, stop or re-brief it says to continue and not wrap up early.
- **Two merge holds.** Owner feedback on a workstream holds its merge until a fresh reviewer, briefed with that feedback, returns PASS or PASS_WITH_NITS at the verified head SHA, or until you, after giving the feedback, say to merge that PR as is. A review verdict from a reviewer briefed before a change to that workstream's goal or plan no longer counts toward a merge, even if it arrives after the change; a fresh reviewer, briefed with the new goal or plan, rules again at the verified head SHA.
- The keep-running rule changes no invariant, consent rule, concurrent-lane cap or AFK grant; its two holds add to the merge gates and loosen none. Your stop or pause always wins, and no work starts without the go it already needs.
- It is a listed default in the workflow rules' "Defaults and invariants": turn it off in your own instructions (README, Customize).
- Codex: a spawned agent keeps running after the main turn ends (tested live on codex-cli 0.174.0), but its result does not reach the next turn on its own, so the agent records each running agent before it ends a turn and reads them on the next (`skills/_shared/hosts.md`, `keep-running` row).
- On a host without background agents (the `keep-running` row's Fallback), the agent pushes the current lane's work in progress to its branch before taking up new input, and says which lane is paused.
- **Check-in always asks.** Every check-in ends by asking you, through `ask-owner`, one question per open item with the recommended option first, in batches up to your host's limit. Open items now include every blocker (a failed or pending merge gate, a review that failed past its bounce cap, a parked gate question such as a build or merge go, a missing tool or access), next to owner decisions, mismatches gh could not settle, pending owner actions and memory-only workstreams. A question asked outside `ask-owner` (its Fallback form counts) does not count. With nothing open, it says "Nothing needs your input." Under AFK, a parked gate question is listed and asked only when the workflow rules' "Under AFK" allows.
- **Merges pin the reviewed commit.** A merge on your yes, under the AFK merge grant into main or under `/swarm`'s standing merge grant passes `--match-head-commit <sha>` to `gh pr merge`, with the head SHA the reviewer ruled on, so a branch that moved after review fails to merge instead of landing unreviewed. The AFK grant for merges into a `dev` integration branch does not pin a commit.
- **Tighter continuation and pre-approvals.** A phase-end question recommends continuing unless the evidence supports another option, and then recommends that one. Offering the next queued workstream also skips an item whose recorded trigger has not fired or whose blocker is still open. A build yes confirms what the "Phase ends" Gates bullet lists for it, and nothing more. Under AFK, a pre-approval applies only if no re-plan since you gave it changed that action.
- **Ideation checks alternatives and holds blocked handoffs.** Before recommending a build, `ideate` checks your current tool (if any) and at least two alternative offerings against the goal, each with its evidence status, and asks you for alternatives if it cannot find two. A tracking detail that decides feasibility goes to Open questions as a technical unknown. Fixes made after the independent check are named as not covered by it. An undefined primary outcome or contradictory product rule that is only bounded, and blocks the milestone being handed off, stops that handoff until you resolve it. A validation milestone's "Acceptance criteria" field is now "Go/no-go thresholds", never build acceptance.
- **Planning from an ideation handoff.** `/draft-plan` plans a product milestone handed off from a validation milestone's go only to the work that experiment needs; anything wider is a non-goal. An Agreed experience rule or success-measure definition counts as Proposed unless a current decision-register row quotes you with a date. Success-measure baselines and targets are context, never build acceptance; product milestones not handed off are context, launch dependencies are unknowns, and claims the independent check did not cover are re-checked.
- README: the `afk` row now says routine work continues "including merging a PR into main once CI is green and an independent reviewer passed it"; a note says rows marked (agent) are dispatched by the skills or your main session, not run by hand; "Place the kit" says what your go at a `/swarm` Bootstrap confirms, and that the Bootstrap asks for `/swarm`'s standing merge grant as its own question (never a no-CI merge).

### Fixed
- v0.2.0 upgrade steps (below) corrected: the symlinked steps now link any skill or agent added since you placed the kit, the Codex steps move any lines below the kit block above it (or back up the file) before replacing the block, and V6 also checks one installed skill. The v0.2.0 tag and its release notes keep the original steps.
- README carries the same corrections (Customize "Claude Code" and "Codex", Verify V6). README and the v0.2.0 notes now say "in its worktree" and "ordinary pushes" as the workflow rules do, and the v0.2.0 notes say only your "integrator (main) session" asks.

### Files touched
Since `a00a60b` (v0.2.0): `rules/workflow.md`, `skills/_shared/hosts.md`, `skills/afk/SKILL.md`, `skills/check-in/SKILL.md`, `skills/draft-plan/SKILL.md`, `skills/ideate/stages.md`, `skills/ideate/templates.md`, `skills/swarm/SKILL.md`, `tests/swarm-check.sh`, `README.md`, `CHANGELOG.md`.

### Upgrade
Follow the v0.2.0 steps below for your host (Claude Code symlinked, copied, or Codex: move any lines below the kit block in `~/.codex/AGENTS.md` above it, then replace only the block), then run README Verify. From v0.2.0:
- No skill or agent was added or removed, and no agent file changed, so a symlinked install has nothing new to link. The rules and the `_shared`, `afk`, `check-in`, `draft-plan`, `ideate` and `swarm` skill folders changed: a copied install re-copies those skill folders (the rules load through the import line), and Codex replaces the kit block and re-copies them. Re-copying every folder, as the steps say, also works.
- The kit block is 24809 bytes at v0.3.0, 2468 more than at v0.2.0, so step 3's `wc -c ~/.codex/AGENTS.md` check leaves less room for your own lines.
- V6 passes on any install from v0.2.0 on. To confirm v0.3.0: `grep -cF 'stop no other running work' <kit>/rules/workflow.md` prints 1 (Codex: `codex debug prompt-input | grep -cF 'stop no other running work'` prints 1 or more), and `grep -c 'Every check-in run' ~/.claude/skills/check-in/SKILL.md` (Codex: `~/.agents/skills/check-in/SKILL.md`) prints 1, as does `grep -cF 'fails to merge instead of landing unreviewed' ~/.claude/skills/swarm/SKILL.md` (Codex: `~/.agents/skills/swarm/SKILL.md`). Before v0.3.0, each prints 0.

## v0.2.0

First tagged release.

### Changed
- **Continue between phases.** When a workflow phase ends (ideation, planning, build, review, merge request, then the next queued workstream), the agent no longer ends its turn with only a report. If the next phase needs no go, or authorization you already gave covers it, the agent starts it; otherwise it asks you one question in the same turn, with continuing as the recommended option, and starts the next phase on your yes. Only your integrator (main) session asks; a subagent ends with its report.
- Where you now get a question instead of a stop: when an idea reaches a go on a milestone (a yes starts planning, not building); when a plan is ready (a yes is the go to build that plan only and also confirms its lane's commits in its worktree, ordinary pushes of its own branch and opening its PR, never a merge, force-push or branch deletion); when a review passes and no standing grant covers the merge (a yes merges that PR at its reviewed commit); after a workstream's last merge (a yes starts planning the next planned workstream or, if it already has a ready plan, is the go to build that plan). A blocked phase asks for the input that unblocks it.
- Unchanged: invariants, review strength, model pins and the merge grants; gates too, except two changes: a build yes now also covers its lane's commits in its worktree, ordinary pushes of its own branch and opening its PR, and the AFK change below. A no-CI merge stays yours, and queuing a plan still only reports.
- Under AFK: after a workstream's last merge, if the next planned workstream has no ready plan, the agent starts planning it without asking. Building it still needs your go, as does every other gate: a question whose yes opens a gate goes ahead only on an exact pre-approval; otherwise it waits for you.
- It is a listed default in the workflow rules' "Defaults and invariants": turn it off or narrow it in your own instructions (README, Customize). Turned off, phase ends only report and open no gate.
- Your own skills: a stop in a skill you wrote continues only if it is one of the phase ends above.

### Files touched
Since `e053fee` (the commit before this change): `rules/workflow.md`, `skills/check-in/SKILL.md`, `skills/draft-plan/SKILL.md`, `skills/ideate/SKILL.md`, `skills/roadmap/SKILL.md`, `skills/swarm/SKILL.md`, `tests/swarm-check.sh`, `README.md`, `CHANGELOG.md`. The ideate update before it (`24eabb9` to `e053fee`) touched `skills/draft-plan/SKILL.md`, `skills/ideate/SKILL.md`, `skills/ideate/stages.md`, `skills/ideate/templates.md`, `tests/swarm-check.sh`. Older forks: diff against your merge base.

### Upgrade
Claude Code, symlinked skills and agents:
1. In `<kit>`, run `git pull`. A fork merges upstream instead (README, Customize "Fork").
2. Link any folder in `<kit>/skills/` or file in `<kit>/agents/` you don't have yet (V1 lists them). Existing symlinks are live, and the rules load through the `@<kit>/rules/workflow.md` line in `~/.claude/CLAUDE.md`.
3. Start a new session and run README Verify, including V6.

Claude Code, copied skills and agents:
1. In `<kit>`, run `git pull` (a fork: merge upstream).
2. Re-copy each folder in `<kit>/skills/` into `~/.claude/skills/` and each file in `<kit>/agents/` into `~/.claude/agents/`. The rules need no copy; they load through the import line.
3. Start a new session and run README Verify, including V6. V6 also checks one skill (roadmap), so it fails if your skills are from before v0.2.0, but not if only some were re-copied.

Codex:
1. In `<kit>`, run `git pull` (a fork: merge upstream).
2. In `~/.codex/AGENTS.md`, first move any lines below the kit block to above it (or back up the file), then replace only the kit block (from its first line, `Kit files:`, to the end of the file) with `<kit>/rules/workflow.md`; keep your own lines above it.
3. Run `wc -c ~/.codex/AGENTS.md`: it must print under 32768. If not, shorten your own lines, never the kit block.
4. Re-copy (real copies, no symlinks) each folder in `<kit>/skills/` into `~/.agents/skills/`.
5. Start a new session and run README Verify, including V6. V6 also checks one skill (roadmap), so it fails if your skills are from before v0.2.0, but not if only some were re-copied.
