# agent-workflow-kit

A portable set of workflow skills, role agents and always-loaded rules for planning, running and reviewing multi-lane agent work. It runs on Claude Code and on Codex. Skills: `draft-plan`, `swarm`, `roadmap`, `integrator`, `worker`, `check-in`, `afk`, `ideate`. Agents (Claude): the lane, reviewer, release reviewer, plan reviewer, ideate reviewer and scheduler roles. Rules: `rules/workflow.md`.

Skills name capabilities (for example `ask-owner`, `spawn-role`, `plan-review`); `skills/_shared/hosts.md` maps each one to the tool your host uses.

Terms: the owner (or operator) is you; the integrator is your main session, which coordinates the work and is the only one that writes the workstream record; a lane is one piece of work, parallel or serial, with its own files, branch and PR.

## What you get
- **A plan before any build.** `/draft-plan` investigates, asks you one batch of questions, and has a separate reviewer check the plan before work starts.
- **Parallel work without collisions.** `/swarm` splits work into lanes that own separate files, each in its own worktree and PR, with one main session coordinating.
- **Independent review before a merge into main.** A fresh agent that wrote none of the code reviews the exact commit and reads CI's result for it.
- **You keep the risky calls.** Pushes to main, deploys (except updates to an owner-only preview you granted) and anything irreversible stay with you, and a merge into main needs your consent or a standing grant with green CI and an independent PASS or PASS_WITH_NITS at the same commit.
- **One kit, two hosts.** The same skills and rules run on Claude Code and Codex.

At a glance:

| Name | Use it when |
|---|---|
| `draft-plan` | you start a new task and want a reviewed plan |
| `swarm` | the work splits into parallel lanes in one session |
| `integrator` | you coordinate lanes that run as separate sessions |
| `worker` | a separate session works one lane for an integrator |
| `roadmap` | you want to order your open workstreams |
| `check-in` | you ask where every workstream stands |
| `afk` | you step away and let routine work continue, including merging a PR into main once CI is green and an independent reviewer passed it, both at the same commit |
| `ideate` | you want to research and validate a product idea before building |
| `plan-reviewer` | (agent) a plan needs its independent engineering review |
| `swarm-lane` | (agent) one lane of a `/swarm` run does its work |
| `swarm-reviewer` | (agent) a lane PR needs its independent review |
| `release-reviewer` | (agent) a release PR, or a lane PR no later release review covers, needs review at higher effort before it merges into main |
| `swarm-scheduler` | (agent) a multi-lane plan wants speed advice |
| `ideate-reviewer` | (agent) an ideation plan's claims need checking against their evidence |

Rows marked (agent) are dispatched by the skills or your main session, not run by hand.

## Quick start
1. Clone this repo.
2. Install gstack, and impeccable if you plan UI work (both recommended; see [Dependencies](#dependencies) and read each one's notes before you install it).
3. Place the kit for your host: [Place the kit](#place-the-kit).
4. Run the checks in [Verify](#verify).
5. Start with `/draft-plan <goal>` (on Codex, `$draft-plan <goal>`), or `/ideate` (`$ideate`) for an idea you have not validated yet.

## How it works
1. **Plan (`/draft-plan`).** Checks which tools are present, reads the project's instructions, memory, workstream record and repo state, and tests the riskiest assumption first, read-only. It asks the owner one batch of questions (a second only if an answer opens a new unknown) and never re-asks a settled one. For larger tasks a fresh reviewer scores the planning prompt before a separate agent writes the plan.
2. **Mock (UI work only; a default).** An interactive mock the owner can open on the device they review on (default: their phone), revised round by round, and every approval request carries its URL. A mock that changes an existing screen is built from the live product's own code path, not a copy; only a screen a fresh subagent confirms is brand-new skips that. Each piece of feedback is either a mock bug or a product rule recorded in the plan. The approved mock becomes the acceptance check for what changes; the live product stays the check for the rest, through a parity check that must also be seen to fail on a deliberate mismatch.
3. **Review the plan.** `plan-reviewer` runs gstack's `/autoplan` engineering review unattended and never approves (without gstack, a labelled FALLBACK review). Plans with 2+ lanes also get speed advice from `swarm-scheduler`. Plans that change architecture, a security boundary or operator instructions can also get a read-only outside voice: a review by a CLI from a different model family, as advice that never replaces the eng review. A plan is ready only when 9 readiness checks pass: up to 3 review rounds per approach (a default), then a regroup onto a smaller or different subplan with up to 2 fresh rounds.
4. **Commit to the plan.** Output: the next action, a verdict per check, the plan. The main session records the workstream as planned (a subagent hands that write back instead). Planning never authorizes implementation; execute mode goes only as far as authorization already given.
5. **Build with TDD.** Tests first (a default), and each lane works in its own git worktree (a default only for a lone serial lane outside a coordinated workstream; every lane in a coordinated workstream, and every reviewer, always gets its own). A local run is a smoke test; the evidence is CI passing on the final pushed commit.
6. **Independent review, then the owner.** The PR's head commit is verified first. A fresh reviewer that wrote none of the code checks out exactly that commit, runs `/review` read-only and reads CI's result for it; FAIL needs a concrete failure scenario. Release PRs into main, and lane PRs into main that no later release review covers, get `release-reviewer` at higher effort. "Dev QA passed" is recorded only in the owner's words, and a merge to main needs the owner's consent, `/swarm`'s standing merge authorization, or an AFK grant (the standing authorization never covers a no-CI merge, a migration, a deploy or anything destructive).
7. **Parallel lanes (`/swarm`).** One integrator session owns the coordination doc. Lanes never share files, start in waves as their dependencies merge (at most 4 at once, unless the operator opts in to more for that cycle), and each PR is reviewed as soon as its CI passes. Each lane gets two attempts by default, one counter across every retry path (your instructions may change the number, never remove the cap; one update of a behind lane right before its merge uses no attempt); then the integrator takes it over or files it as a queue item. Merges go one at a time. `/integrator` + `/worker` is the same model across separate sessions.
8. **Above and around it.** Before any build, `/ideate` helps a founder research and validate a product idea and writes it up as a product requirements document (PRD) in one plan file in their project, labels every claim with its evidence, stops at each decision, and hands a go to `/draft-plan`. `/roadmap` orders open Linear workstreams with the owner and changes nothing until the order is approved. `/check-in` keeps each workstream's state (Linear or `docs/workstreams.md`), with gh as the source of truth for PR and CI facts. `/afk` grants a fixed set of actions while the owner is away (merging a PR only with green CI and an independent PASS or PASS_WITH_NITS at the same commit); pushes to main, deploys and anything irreversible stay gated. AFK turns on when one of your own messages uses the word "afk" (or you invoke `/afk`), stays on across sessions until you ask it to stop or end (for example "back" or "afk off"), and is per repo; your or a repo's instructions may narrow arming to an explicit `/afk` only.

Role models and effort are pinned per host in the `role-pins` row of `skills/_shared/hosts.md`.

## Dependencies
gstack, impeccable and Linear are each looked up in the `dependencies` row of `skills/_shared/hosts.md`, which also gives each install command.

gstack setup, by host:
1. Claude Code: `git clone --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup --host claude`. If you sync `~/.claude/settings.json` across machines, add `--no-timeline-stop-hook` (gstack saves this choice per machine, so pass it on each machine's first setup; on an existing install, re-run `./setup --host claude --no-timeline-stop-hook` to remove the hook). On first setup also pass `--no-plan-tune-hooks`, and never pass `--team`: plan-tune hooks and team mode both write hooks into settings.json. A re-run does not remove plan-tune hooks, even with `--no-plan-tune-hooks`; to remove them, from the gstack folder run `bin/gstack-settings-hook remove-source --source plan-tune-cathedral` and `bin/gstack-settings-hook remove-source --source auq-error-fallback`.
2. Codex only: `git clone --depth 1 https://github.com/garrytan/gstack.git ~/gstack && cd ~/gstack && ./setup --host codex` (a clone under `~/.claude/skills` is also loaded by Claude Code). Keep the `~/gstack` clone: Codex runs gstack from it. Codex support in gstack is experimental.
3. Both tools: one clone in `~/.claude/skills/gstack`; run `./setup --host claude` (with `--no-timeline-stop-hook` if you sync settings, as in step 1) and `./setup --host codex` there. In this layout, ignore the note from the Codex run that tells you to move the clone to `~/gstack`: it is meant for Codex-only installs, and moving it removes gstack from Claude Code.

impeccable setup (UI work): `npx impeccable install --scope=global --providers=claude` for Claude Code, `npx impeccable install --scope=global --providers=codex` for Codex, or `--providers=claude,codex` for both. It needs Node for `npx` and installs into `~/.claude/skills` (Claude Code) and `~/.agents/skills` (Codex). It offers a design hook: on Claude Code it goes into `~/.claude/settings.json` (mind this if you sync that file); on Codex, approve it in `/hooks`. Telemetry is on by default; `npx impeccable telemetry off` turns it off.

Optional: add the Linear MCP server; the command for each host is in the `dependencies` row of `skills/_shared/hosts.md`.

- gstack: recommended (`/review`, `/autoplan`, `/browse`). Without it, reviews still run but are labelled FALLBACK and are never reported as `/review` or `/autoplan`.
- impeccable: recommended for UI work (`/impeccable`). Without it, /draft-plan's UI steps use any installed design skill, labelled FALLBACK.
- Linear: optional. Without it, the check-in skill keeps workstream state in the tracked file `docs/workstreams.md`, with the same metadata and rules. `/roadmap` needs Linear; without it, it gives only a provisional order.
- Outside voice: optional; needs a CLI from a different model family than your host (the `outside-voice` row of `skills/_shared/hosts.md`). It sends the plan and gives that model read access to your files, so it runs per plan on your consent, or every time once you accept that by adding the standing opt-in line that row's Rules entry gives, naming the CLIs you accept, to your own global instructions; remove the line to revoke it. Without such a CLI, the eng review stands alone and the skip is recorded as FALLBACK.

## Place the kit
Do the half for the tool you use; do both if you use both. `<kit>` is the path of this checkout.

Once placed, the rules apply to every session in every project: a plan for each new task, tests first, worktrees, explicit confirmation before a commit, push or merge (except under the AFK and `/swarm` standing grants), where a build yes counts as that confirmation for its own lane's commits in its worktree and ordinary pushes, and saying "check in" runs the check-in skill. Your go at a `/swarm` Bootstrap also counts as that confirmation for that workstream's lane commits in their worktrees, ordinary pushes of their own lane branches and the coordination-doc commits. The Bootstrap also asks, as its own question, for `/swarm`'s standing merge grant (ordinary reviewed merges with green CI, never a no-CI merge); neither go by itself covers a merge, a force-push or a branch deletion.

### Claude Code
1. Copy or symlink each folder in `<kit>/skills/` into `~/.claude/skills/`, and each file in `<kit>/agents/` into `~/.claude/agents/`. The agents read their role files from `~/.claude/skills/_shared/roles/` by absolute path, so the skills must be at user scope (`~/.claude/skills/`), not in a project's `.claude/skills/`.
2. Append this line to `~/.claude/CLAUDE.md`: `@<kit>/rules/workflow.md`

### Codex
1. Copy (real copies, no symlinks) each folder in `<kit>/skills/` into `~/.agents/skills/`.
2. Copy `<kit>/rules/workflow.md` to `~/.codex/AGENTS.md`, or append it if that file already exists. Keep the result under 32768 bytes.
3. Never place the kit's skills into both `~/.codex/skills` and `~/.agents/skills`; use `~/.agents/skills` only. gstack setup puts its own Codex skills in `~/.codex/skills` (the `gstack-*` entries, plus its runtime folder `~/.codex/skills/gstack`); leave them there.

On Codex, `/x` means `$x`.

Optional, Codex only: the kit ships a Stop hook that reminds the agent to run the pre-final sweep (`skills/_shared/finish-line.md`). It is off until you install it; see the `finish-line-hook` row and rule in `skills/_shared/hosts.md`.

Then run the Verify section below and report each result.

## Verify
Run these after placing the kit and report each result.

- **V1 Claude.** `ls -la ~/.claude/skills ~/.claude/agents`. Then ask Claude "List your available skills and agents". All 8 skills (`draft-plan`, `swarm`, `roadmap`, `integrator`, `worker`, `check-in`, `afk`, `ideate`) and 6 agents appear (more if another tool adds its own, such as impeccable's `impeccable-*` agents), and `draft-plan` appears once.
- **V2 Codex.** `codex debug prompt-input | grep -oE '\b(draft-plan|swarm|roadmap|integrator|worker|check-in|afk|ideate):' | sort | uniq -c` shows each skill once (the rules text also names them, so a plain grep finds more). Or ask Codex "List your available skills".
- **V3 Portability.** From the kit checkout, run `bash tests/leak-check.sh`. It checks the kit's own files (not other installed skills) for host-specific tool names, old skill names and absolute home paths (in skills, rules and agents, apart from the agents' standard role-file pointer); it is not a personal-data or secrets scan. It prints `OK leak-check`.
- **V4 Rules.** Claude: ask "Quote the first line under AFK mode". Codex: the AGENTS.md text appears in `codex debug prompt-input`, and `wc -c` of it is under 32768.
- **V5 Optional deps.** Report which gstack, impeccable and Linear features are present, using the `dependencies` row of `skills/_shared/hosts.md`. For each one missing, print its install step for your host from that row, with its notes.
- **V6 Phase continuation.** Claude: ask "Under the Phase ends heading of your workflow rules, quote the sentence of the Continue bullet that starts with When one ends"; the quote contains the phrase in the grep below. Codex: `codex debug prompt-input | grep -cF 'never end the turn with only a report'` prints 1 or more. Both: `grep -F 'never end the turn with only a report' <kit>/rules/workflow.md` prints one line; rules from before v0.2.0 print nothing and exit 1, and Claude finds no such heading. Skills: `grep -c 'Phase ends' ~/.claude/skills/roadmap/SKILL.md` (Codex: `~/.agents/skills/roadmap/SKILL.md`) prints 1 or more; skills from before v0.2.0 print 0. The text is there even when your instructions turn the rule off (Customize), so V6 checks the install, not your setting.
- **V7 Finish line.** From the kit checkout, run `node tests/finish-line-matrix.mjs`; it prints `OK finish-line-matrix`. If you installed the Codex hook, `/hooks` in Codex lists both of its entries as trusted.

## Customize
- **Override, don't edit.** Leave the kit files as they are and put your preferences in your own global or repo instructions. What you may replace, and how, is in the workflow rules' "Defaults and invariants". Where your global and a repo's instructions both set a default, the global one wins; a message in the session replaces a default only by naming it; an invariant can only be tightened, and only in your global instructions. Any instruction may still add a gate or a check.
- **Phase ends.** Continuing at a phase end (workflow rules, "Phase ends") is a listed default in "Defaults and invariants". Turn it off, or narrow it to the phases you name, with a line in your global or a repo's instructions that names it; a session message replaces it only by naming it. Turned off, phase ends only report and open no gate. It changes no invariant, and no gate except two: a build yes also confirms that lane's commits in its worktree, ordinary pushes of its own branch and opening its PR (never a merge, force-push or branch deletion), and under AFK, after a workstream's last merge, the next queued workstream's planning starts without a question if it has no ready plan. A yes covers only what its question named, and a no-CI merge stays yours. A stop in your own skill continues only if it is one of those phase ends.
- **Keep running.** Keeping other work running when you give feedback or start a new task (workflow rules, Phase ends, "Keep running") is a listed default in "Defaults and invariants". Turn it off or replace it with a line in your global or a repo's instructions that names it; a session message replaces it only by naming it. Only a workstream that conflicts with the new work pauses or is re-briefed, and your stop or pause always wins. Turning it off or replacing it keeps its two merge holds, its rule never to send feedback to a running reviewer and its rule that your stop or pause always wins. It changes no invariant, consent rule, concurrent-lane cap or AFK grant, and starts no work without the go it already needs. Its two merge holds add to the merge gates and loosen none: your feedback on a workstream holds its merge until a fresh reviewer, briefed with that feedback, passes it at the verified head SHA, or until you, after giving the feedback, say to merge that PR as is; and a verdict from a reviewer briefed before a change to that workstream's goal or plan no longer counts toward a merge. On Codex, a spawned agent keeps running after a turn ends (tested live on codex-cli 0.174.0), but its result does not reach the next turn on its own (`skills/_shared/hosts.md`, `keep-running` row).
- **Blocker alerts.** One-line alerts for work held on you (workflow rules, Phase ends, "Blocker alerts") are a listed default in "Defaults and invariants". Turn them off with a line in your global or a repo's instructions that names them; a session message replaces them only by naming them. An alert asks nothing and opens no gate, and alerts fire only at events: there are no timers or reminders.
- **Preview grant.** To let the agent update one existing owner-only preview that uses synthetic data without asking you each time, write a `preview-grant:` line in your global or a repo's instructions, in the format in `skills/_shared/hosts.md` (Rules, "Preview grant"). Your line is your confirmation for those updates, even where your own instructions ask before every deploy. It covers updates to that preview only: a new site, a wider audience, public or production deploys, real data, other credentials, destructive actions and platform approvals still ask you, and it never approves content or marks your review of the preview done. Remove the line, or say stop, to revoke it; a stop, or a hold you place on one revision, is recorded in the workstream store of the repo the line names and holds the whole preview until you re-approve the line in your own words. Known limits: a stop reaches a session on another machine, or one reading another repo's store, only once its record is readable there (a file store: once on the default branch); a record in the store counts whoever wrote it, so a forged record, or a deleted stop (an older record, or none, is then read), is not caught; two sessions are not interlocked, so a stop recorded after a session's last re-read before deploying does not stop that deploy; someone who can write to the repo can fake your recorded go on a repo line, with a made-up quote in a plan or a PR merged from your login; a token link can leak through a bot's comments while the check that anonymous access is denied still passes; and the deploy check compares only the workflow file, not the scripts or actions it runs.
- **Claude Code.** Your `CLAUDE.md` files sit outside the kit, so `git pull` in the kit stays clean and your overrides survive it. With symlinks, an update to linked files is live at once, but link any folder in `<kit>/skills/` or file in `<kit>/agents/` you don't have yet; if you copied instead, re-copy the skills and agents after each update.
- **Codex.** `~/.codex/AGENTS.md` holds the appended kit block, from its first line (`Kit files:`) to the end of the file. Keep your own lines above that block; on update, first move any lines below the block to above it (or back up the file), then replace only the block and re-copy the skills folders. The whole file stays under 32768 bytes (V4).
- **Role models and effort** live in the role files and the `role-pins` row of `skills/_shared/hosts.md`. No instruction changes them: edit those files in a fork, and never make a reviewer weaker than its lane.
- **Fork.** Change a default where "Defaults and invariants" points, update any pin on that text in `tests/swarm-check.sh` in the same commit, and run `bash tests/swarm-check.sh`, `bash tests/swarm-check.sh t8` and `bash tests/leak-check.sh`. A pin on an invariant guards a guarantee: keep it. Host tool names go only in `skills/_shared/hosts.md`. Take upstream changes with `git merge`; expect conflicts only where you edited kit text.
- **Update.** After `git pull` or an upstream merge, re-copy whatever you copied (both hosts, above), then run Verify. `CHANGELOG.md` gives each version's upgrade steps and the files it touched; a fork that edited those files should expect merge conflicts there.

## License
MIT, see `LICENSE`.
