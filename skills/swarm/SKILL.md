---
name: swarm
description: Run a coordinated multi-lane workstream as subagents inside one session — bootstrap a coordination doc, spawn lanes in worktrees with acceptance criteria, gate every PR through an independent reviewer subagent, merge serialized, and re-brief each cycle. Use for bounded parallel work in a single sitting ("swarm this", "run these lanes as subagents", "parallelize this workstream").
---

# Swarm

You are the integrator of a multi-lane workstream, and your workers are **subagents in
your own session** rather than separate operator-launched sessions. Coordination doc and
PR-based delivery are unchanged; the multi-session bootstrap ritual goes away.

**Read `../_shared/coordination-contract.md` first.** It owns the doc
skeleton, hard rules, ownership model, delivery rules, serialized conflict resolution,
adversarial verification, and shared anti-patterns. This file states only the deltas
that come from workers being subagents. Do not restate the contract here.

## When to pick `/swarm`

**`/swarm`:** lanes fit one subagent context each; the work is a single sitting; the
operator wants one console to watch.

**`/integrator` + `/worker`:** lanes are multi-day, each needs its own compaction
budget, or the operator wants to interleave human judgment inside a lane.

They compose. A `/swarm` lane that outgrows a subagent context is promoted to a real
worker session, and the doc is already in the right shape. **A promoted lane runs in
swarm-managed worker mode** — it still returns reports and still does not write the doc,
because here the main agent is the sole doc writer while a plain `/worker` writes its
own rows. Mixing the two in one workstream breaks that invariant; convert the whole
workstream to classic `/integrator` + `/worker` instead. Never a mix.

**`/swarm` is not the `Workflow` tool.** Workflow is a deterministic script over
subagents. This is an adaptive loop with operator gates, mid-cycle re-sequencing, and a
review gate whose failures change the plan. Workflow may later be the engine for one
fan-out step, on explicit opt-in.

## What shared context buys, and what it does not

Buys: no bootstrap tax (the spawn prompt carries everything inline); cross-lane asks
collapse from a cycle to a message; `message-live-subagent` re-briefs a live lane without
re-onboarding it; findings can be re-sequenced the moment they land; one writer to the
doc, so queue-number collisions disappear for swarm-internal work.

Does not buy: **lanes still cannot see each other.** They share your context, not each
other's. Ownership tables, queue rows for cross-lane asks, and worktree isolation are
all still required (contract §4).

## Step 0: Locate or create the coordination doc

`docs/plans/<workstream>-coordination.md` in the repo that owns the work. If it exists,
read **Cycle state first, then only the open rows** (`grep -n '| OPEN |'` — the contract's
status vocabulary is exactly `OPEN | RESOLVED | CLOSED`) and the Status table — never the
whole file. Resume at the phase Cycle state describes. Resolved rows, and rows in the
archive doc, are history: read one only when a live row or Cycle state points at it by
number. If the doc is missing, run Bootstrap.

## Bootstrap

1. **Goal + context with the operator.** North star in one sentence, testable, plus
   explicit NON-goals. Constraints and standing operator gates. Then lanes, split by
   ownership boundary per contract §4.
2. **Write the doc** — contract §1 skeleton, with the deltas in "Doc deltas" below.
3. **Get standing merge authorization** (see "Operator gates"). The same question also names pushing the `swarm/state-<workstream>` branch, in case Cycle state moves there (Integration loop, step 3), so the owner's go covers those pushes; that branch never merges.
4. **State projected cost before spawning anything**: `N lanes → ~2N subagent runs,
   ~N CI runs, +1 reviewer and +1 CI run per bounce`. Cap **4 concurrent
   lanes** (not a workflow-rules default); above that needs explicit operator opt-in for that cycle.

**Speed advice:** at Bootstrap, and at each wave transition or when a lane goes `blocked`, spawn
the scheduler via `spawn-role swarm-scheduler` in parallel (never a barrier; never override role pins).
It returns JSON per `schemas/scheduler-advice.schema.json`. Fold advice only where every gate stays;
reviewers win any conflict. Log each rejection as "scheduler advice S<n> declined: <reason>".

Then spawn wave 1. No kickoff prompts for the operator to paste — that is the
`/integrator` path.

## Spawn contract

**Prompt template** (main agent → lane subagent):

> You are lane `<N>` (`<lane name>`) of `<workstream>`.
> GOAL: `<one sentence>`. NON-GOALS: `<list>`.
> YOU OWN: `<files/packages>`. YOU NEVER TOUCH: `<other lanes, deploy/, shared infra>`.
> BRANCH: `<prefix><workstream>-w<N>-<slug>` (`<prefix>`: the host's lane-branch prefix with its trailing slash, `../_shared/hosts.md`; with none (`—`), the branch name the owner approved at Bootstrap, which no AFK grant covers). Work only in the worktree you were given.
> PREMISES: `<each with its file and anchor, read at origin/<base> <base SHA>>`; if the
> code contradicts one, stop that step and report it as a finding.
> NEXT: `<numbered, concrete, each with an acceptance criterion AND the exact command
> that verifies it — written by the integrator, not chosen by you>`.
> ERROR PROTOCOL: on any error or blocker, re-read the goal, make the smallest
> adjustment that still serves it, and continue. If genuinely blocked, record the
> blocker in your return report and switch to whatever is not blocked. Never change the
> goal, your lane boundary, or another lane's plan. Never deploy.
> DELIVERY: commit, push the branch, open a PR, wait for CI. Your local run is a smoke
> test — **CI's run at your final commit is the evidence**, so push and let it finish
> rather than reporting a local green. **Push before you return — anything left only in
> the worktree is lost.**
> Return the structured report and nothing else.
> Never write the workstream store or call Linear `save_*`; put updates in `pending-workstream-writes`,
> and emit `"pending-workstream-writes": []` when there are none.

**Role: `spawn-role swarm-lane`.** The `swarm-lane`, `swarm-reviewer` and `release-reviewer`
pins are the `role-pins` row in `../_shared/hosts.md`: lanes run a cheaper model at medium
reasoning, which is the efficiency setting for work whose oracle is external (an acceptance
command and a CI run, not the lane's own judgment).
**Spawn each role as defined and never override role pins** (the `spawn-role` rule in
`../_shared/hosts.md`): an override takes precedence over the role definition, is recorded
nowhere, and would silently move a lane above its reviewer or a reviewer below its lane.
Tiering lives in the role definitions and only there.

**Isolation: `worktree-isolation` per lane, always, whenever two or more lanes run
concurrently.** Non-negotiable — parallel edits in one checkout corrupt each other, and
your own checkout is live the whole time.

**Verification is remote, not local.** Per contract §5, a worktree isolates files and
nothing else — ports, databases and containers are shared, and two lanes can each
believe they are isolated while using one database. Rather than namespace all of that
per lane, move the oracle off the lane's machine: **the lane's local test run is a smoke
test, and the PR's CI run is the evidence.** Put that in the brief explicitly, or a lane
will report a local green as `evidence`. Where the repo has no per-PR CI, fall back to
contract §5's namespacing paragraph and its two traps; the reviewer's re-run of the acceptance
commands is then the evidence ("No-CI fallback" in `../_shared/roles/swarm-reviewer.md`).

**Return schema:** `schemas/lane-report.schema.json` in this directory — use it as the
`validated-report` schema so the report is validated, not parsed. Three rules it encodes:
`evidence` is a citation and never a restatement of the criterion; `command` is the
brief's command verbatim (contract §9 — the lane does not own the oracle); `not_done` is
mandatory and non-empty whenever `state != done`.

**Spawn order — rolling waves, not flat fan-out.** Read Sequencing before spawning.
Wave 1 is every lane whose dependencies are already on main; they run fully parallel. A
lane blocked on another lane is **not** spawned — it goes the moment its blocker merges,
without waiting for the rest of the wave. Flat-spawning a dependent lane burns a whole
context building against a base that lacks its dependency, and the resulting PR looks
complete and passes review while built against the wrong world.

**`pr_url` is self-reported and must be verified.** Before spawning a reviewer, run
`gh pr view <pr_url> --json state,headRefOid` and confirm the PR is open and its head
SHA matches the claimed branch tip. A lane that committed locally, failed auth on push,
or constructed a plausible URL still reports `state: done`. Verification failure means
`verify_failed`, not review.

## Review gate (mandatory)

**Every lane PR runs `/review` before you integrate it.** No exceptions for small
diffs — small diffs are where the gate is cheapest.

**Who:** a dedicated reviewer subagent per PR (`spawn-role swarm-reviewer`, always a `fresh-reviewer`), never
you inline. It keeps full diffs out
of your context, parallelizes across PRs, and preserves independence. The reviewer never
authored the code, re-reviews use a **fresh** reviewer (one that already said FAIL is
anchored), and the reviewer is read-and-report only — it does not push fixes.
Release PRs use `spawn-role release-reviewer` instead: RC/release PRs into main, plus any lane
PR that merges to main with no later RC review. Lane PRs into main that a later RC review covers,
and all dev PRs, use `swarm-reviewer`.

**The reviewer is never weaker than the lane it judges — that is a floor, not a
preference.** The `role-pins` in `../_shared/hosts.md` set `swarm-lane`, `swarm-reviewer` and `release-reviewer`
explicitly, so the floor holds on both axes at every session model without anyone
remembering it — a session running the lane's model still gets the reviewer's. The reason is asymmetric consequence: a lane is graded by a pinned
acceptance command and a CI run, so cheaper reasoning there gets caught downstream, while
the reviewer is the only judgment in the cycle that did not author the code and nothing
downstream catches its misses. A reviewer weaker than its lane saves the most and costs
the most — it PASSes a subtle defect and produces a recorded verdict asserting the code
was checked, which is worse than no gate. Spend the cost cap on fewer lanes, never on
weaker review.

**Watch the gap, though — tiering upward is not free either.** A reviewer reasoning harder
than its lane finds things the lane cannot act on, and the bounce loop sends those findings
back to the *authoring* subagent, still at medium, under a two-attempt cap. Past the cap the
lane lands on your desk or becomes a dropped queue row, so an over-wide gap does not just
cost reviewer tokens — it shifts work to the integrator. The Review log is the instrument:
if `FAIL+2` starts appearing on lanes that used to pass, close the gap by raising *lanes* to
high, never by lowering the release reviewer below `high`, or the lane below `medium`.

**Reviewer prompt carries:** branch, base, **the verified head SHA**, the check names
that passed at it, the lane's acceptance criteria, goal + non-goals, the ownership row (so
it can flag boundary violations, which `/review` alone cannot know about), and a
**mutant budget** — 5; 10 when the lane shipped no harness of its own, since
nothing else is exercising the tests.

**The reviewer's job is two halves, and it owns neither oracle.**

1. **Structure — run `/review` in its own worktree.** Check the branch out **at the
   verified head SHA** (`git checkout -B review-<lane> <sha>`), not by branch name:
   `/review` diffs `HEAD` against merge-base and includes uncommitted changes, so a
   mid-review push would silently move what it reviewed. Use a real branch rather than
   detached HEAD — `/review` keys state files on the current branch name.
2. **Execution — read CI's verdict at that same SHA.** Resolve the CI run *for that
   exact commit* and read its conclusion. A green run on an earlier commit is the most
   likely way a lane looks verified while its final push is untested. FAIL when the run
   is missing, red, or attached to a different SHA (a repo with no per-PR CI at all: the
   reviewer's "No-CI fallback" replaces this step).

This is stronger than a local re-run, not weaker: CI executed on a machine with no
access to the lane's state, so it cannot pass on leftovers. **Criteria CI cannot check**
— a crawl's yield, a deployed artifact carrying a marker, anything touching a live
system — are not the reviewer's to verify. They go to the integrator under contract §8,
and the brief must not attach a command implying otherwise.

**A skill built for a human operator will stall inside a subagent.** `/review` is the
case in hand: it detects an interactive host from inherited env, so in a subagent it
reaches its fix-first stage, asks a question nobody can answer, and returns a decision
brief instead of a verdict — which arrives as a schema violation, not as an error. Two
things to set before delegating any such skill: apply the `review-gate` rule in `../_shared/hosts.md`
so it auto-selects and never prompts, and tell the reviewer in its prompt that it is
read-and-report only, because that skill's own default is to fix what it finds. Have it
report which sub-checks actually ran; one that dispatches its own subagents may find it
cannot, and still report completion.

**Verdict schema:** `schemas/reviewer-verdict.schema.json`. FAIL requires at least one
finding with a concrete failure scenario — "looks risky" is not a FAIL. A CI conclusion
other than success (under the reviewer's No-CI fallback, other than `no_ci`), or a `matches_reviewed_sha: false`, is itself sufficient for FAIL.
PASS_WITH_NITS merges; nits become queue rows, not blockers. A criterion coming back
`covered_by: "neither"` is not a FAIL — it is work that moved to your desk under
contract §8, and merging without doing it is how an unverified claim becomes a receipt.

**Bounce policy on FAIL:**

1. `message-live-subagent` the findings to the **authoring** subagent — context intact, which is
   the paradigm's main advantage.
2. Re-review after the fix, by a fresh reviewer.
3. Cap at **two attempts, one counter per lane covering every retry path**: review
   FAILs, rebase re-reviews, `pr_url` verification failures, null returns. Exempt: one
   update of a behind lane (step 3, "Merge, serialized") per lane, because it answers no failure and runs
   right before that lane's merge; any further update counts as an attempt, and
   a FAIL at its new head still counts. Per-path
   counters do not terminate — a lane can PASS, go stale, rebase, re-review, go stale
   again, forever. On exhaustion, take the lane over yourself or file it as a queue row
   and drop it. Escalate rather than loop. The counter lives in Cycle state.

**The review gate is not the milestone gate.** `/review` judges the code; contract §8
adversarial verification judges whether the artifact measures what it claims. Never use
a review verdict as a milestone receipt.

## Integration loop

1. **Collect** returns as they arrive (background spawns notify on completion). Verify
   `pr_url` (the repo has a workstream store (check-in): then apply the report's
   `pending-workstream-writes` per check-in "Lifecycle"), then write each report's findings and blockers into the doc *immediately* —
   the doc is your external memory against your own compaction. You are the sole doc
   writer, so there is no lane PR to conflict with; writing mid-batch is correct here.
   Treat a null return (subagent died on a terminal API error), and a truncated or
   summary-only return (no verdict, contract §5 "Lane survival"), as `state: blocked`: file
   a queue row, re-spawn once (where the host's `keep-running` row allows it, `../_shared/hosts.md`), then escalate.
2. **Review** — spawn a reviewer per PR when CI reports success at the verified head SHA,
   (Workstream store: on the verdict, the main agent writes `lifecycle review #<n>@<sha7>`.)
   not on PR arrival and not after all lanes return. Pipeline, not barrier: review of lane
   A must never wait on lane D still working — but it does wait on lane A's own CI. Poll
   `gh pr checks <pr> --json name,state,bucket` (every required check at the head, not one
   run id — branch protection may require several) at most once a minute, and branch on
   four outcomes. Every check `pass` and the PR head still equal to the verified SHA: spawn
   the reviewer. Any check `fail`: **a CI failure bounces to the lane with no reviewer
   spawned** — the reviewer's second half is reading that same conclusion, so a red run
   makes the whole review moot before it starts; this consumes one attempt. Any check
   `cancel`, or a head that no longer matches: the lane pushed again and
   `cancel-in-progress` killed the run — no evidence either way; re-verify `pr_url`,
   re-arm on the new head, consume no attempt. Still `pending` after 30 minutes: file a
   queue row naming the PR and the stuck check, park the lane, and move on — a hung run
   is the operator's to kick, not the loop's to wait on.
   No per-PR CI in the repo: spawn the reviewer at PR arrival, once `pr_url` is verified, under
   the "No-CI fallback" in `../_shared/roles/swarm-reviewer.md`; every such merge is operator-gated: a verdict whose `ci.conclusion` is `no_ci` is never read as CI green and never merges under AFK or the standing merge authorization.
3. **Merge, serialized** — contract §7.

   **Stale means *conflicting*, not *behind*.** A branch merely behind main is not stale
   and must not be rebased. Only a real content conflict triggers one. Otherwise your own
   bookkeeping generates work: every Cycle state commit advances main, marking every open
   lane stale, whose rebases are transitions that commit again. A commit touching only
   `docs/plans/` cannot conflict with a lane touching code, so this costs nothing. If the
   repo enforces "branch must be up to date before merging", move Cycle state to a
   `swarm/state-<workstream>` branch that never merges to main. Waiving that protection is
   the owner's call, never the agent's. Pushing that branch is not a lane-branch push: it needs the owner's confirmation unless their Bootstrap go names it. When that protection blocks a lane that is behind
   main but not conflicting, you (the integrator) update only the next lane to merge, right
   before its merge and only while it is quiescent, with `gh pr update-branch <pr>` (a merge
   from main, never a rebase). That update commit needs the owner's confirmation, even under
   AFK: GitHub makes the commit, so the follow-up-commit grant is not read to cover it.
   Until the owner confirms, file it as a queue row. Tell the lane to pull before its next
   push and never to force-push over the update. The new head then needs green CI and a
   fresh reviewer's verdict at that SHA, as in step 2. Verify that new head first (`gh pr view <pr> --json headRefOid`) and brief the reviewer with it.

   After each merge, re-check open branches against the new main: non-conflicting ones
   merge as-is; for one that now conflicts, `message-live-subagent` its **still-live authoring
   lane** to rebase, re-run its acceptance commands, and push — then a reviewer re-checks
   the rebased diff. The lane has the code loaded and you do not. Only rebase a
   *quiescent* lane (PR reviewed and waiting, per Cycle state); if it is dead or
   unreachable, rebase it yourself (or, if it took an update, merge main into it, as below). A lane that already took an update from main resolves a later conflict by merging main into its branch, never by rebasing, so no push overwrites the update.

   **Release on merge, in the same turn.** Confirm the merge with
   `gh pr list --head <b> --state merged --json number` (non-empty) — never
   `git branch --merged`, which is blind to squash merges. Then, only behind that check:
   `git worktree remove --force <path>`; `git branch -D <b>` (`-d` cannot see a squash
   merge either; the safety is the merged PR, not `-d` refusing); and
   `git push origin --delete <b> 2>/dev/null || true` (GitHub may have auto-deleted the
   head already — a missing remote ref is success, not an error). If `origin/<b>` still
   resolves (`git rev-parse --verify -q origin/<b>`) and
   `git rev-list --count origin/<b>..<b>` is not 0, the lane has unpushed work: stop,
   file a queue row, do not delete. If the harness denies any of these, record the
   verified one-liner as a queue row for the operator and move on.
   Branch deletion (`git branch -D`, `git push origin --delete`) runs only under AFK's cleanup grant
   in the workflow rules, within its conditions. Otherwise remove the worktree and
   keep the branch, file a queue row asking the owner for that exact delete, and keep the merge loop moving;
   the Bootstrap go does not cover a branch deletion.
4. **Verify milestones adversarially** — contract §8. Your own check, source data,
   receipt in the doc.
5. **Integrate** — deploys, migrations, crawls, respecting operator gates. After any
   deploy, marker-verify the artifact carries the change.
6. **Re-brief** — update status rows, queue statuses, Review log, and next-cycle
   briefings. Then either re-spawn (fresh context) or `message-live-subagent` live lanes (kept
   context). Prefer re-spawn when the next task is unrelated; prefer `message-live-subagent` for a
   continuation or fix.
7. **Escalate only real forks.** At a gate, a blocker or a workstream's last merge, ask per the workflow rules' "Phase ends".
   Before any turn-ending question or final report, run the pre-final sweep (`../_shared/finish-line.md`).

**Deadlock detection:** after every transition compute `ready` / `blocked` /
`unresolved`. If `ready` is empty and unresolved work remains, that is a deadlock, not a
wait — escalate or collapse lanes immediately.

## Operator gates

**Merge authorization is standing per workstream, with named categories always gated.**
The operator grants it once at bootstrap and ordinary code merges then flow without
re-asking — re-asking per batch would reintroduce exactly the cycle latency `/swarm`
exists to remove, since rolling waves make merges continuous rather than batched.
Each merge passes `--match-head-commit <sha>` to `gh pr merge`, with `<sha>` the full verified head SHA (`headRefOid`) the reviewer ruled on, so a head that moved after review fails to merge instead of landing unreviewed. After such a failure, the new head needs green CI and a fresh reviewer's PASS or PASS_WITH_NITS at that SHA (Integration loop, step 2) before any merge.
An open feedback hold or goal-change void (workflow rules, Phase ends, "Keep running") also blocks the merge: record it in the Review log's Outcome as `hold open: <ref>` until a fresh reviewer briefed with that feedback returns PASS or PASS_WITH_NITS (for a goal-change void, one briefed with the change) at the verified head SHA; the owner's word, given after that feedback, to merge that PR as is lifts only a feedback hold.

It does **not** extend to: a merge whose verdict carries `ci.conclusion` `no_ci`, a `gh pr update-branch` commit, schema migrations, deploys, anything destructive or
irreversible, force-pushes, or changes touching production credentials. Those need
explicit per-action confirmation no matter how fast the loop is running, except a preview create or update the preview grant covers (workflow rules, Consent). **A PR you
cannot confidently classify is gated, not ordinary.** A PR that adds, edits or removes a `preview-grant:` line or a file-store preview-grant record, or edits a standing grant's text, or adds or changes a deploy workflow in a repo an account line can deploy from, or changes which deploy workflow its instructions name, is never merged under any standing merge grant (workflow rules, Consent).

## Doc deltas vs `/integrator`

Contract §1 skeleton, with:

- **Hard rule 2** becomes: the main agent is the sole writer of this doc; lanes return
  reports and never edit it. Add a rule: every PR passes `/review` by a non-author
  reviewer before merge, and verdicts are recorded.
- **Ownership**: `Session` column becomes `Lane`; add a `Worktree` column.
- **Briefings**: now the *source text for spawn prompts*, so each must be
  self-contained — a lane sees only what its prompt carries.
- **Status**: written by you; add `Last verdict` (PASS / FAIL+n / bounced).
- **New — Review log**: `| PR | Lane | Reviewer verdict | Findings | Outcome |`. The
  audit trail that the gate actually ran, and the input for tuning it.
- **New — Cycle state**, the recovery artifact:

  ```
  Cycle: <n>   Wave: <n>   Merged this batch: <sha, sha, ...>
  | Lane | Agent ID | Worktree | Branch | PR | Head SHA | Verified@ | Verdict | Attempts | Merged | Blocked on | Retained |
  ```

  Written **after every state transition** — spawn, return, PR verification, verdict,
  merge, rebase request — and committed. Not batched at cycle close. Without it, a
  compaction or session death strands live subagents nobody can address (the agent IDs
  are gone), and loses in-flight verdicts and mid-batch merge order.

  **On resume, every row is a hint with a timestamp, not truth.** Heads get force-pushed,
  verdicts refer to superseded SHAs, local and remote main diverge, and an agent ID may
  not be routable once the main session died. Re-run `gh pr view`, re-check branch tips
  and merge-base against the recorded SHA, and probe an agent ID with a cheap
  `message-live-subagent` before acting on any row (to a running lane it says "Continue your current work; do not wrap up early."; to a paused lane, that it stays paused). A row that does not reconcile is stale.
- **Row budget: 200 bytes.** A queue row is a fact, a status, and a pointer — never the
  reasoning. Reasoning goes in a PR comment or a memory file, both of which survive
  compaction and neither of which is reloaded on every resume; the row carries the link.
  The doc is read at every resume and after every compaction, so every byte in it is paid
  many times over; a 750-byte average row turned one workstream's doc into a 100k-token
  tax.
- **Archive on cycle close.** At each cycle close, move every RESOLVED and CLOSED row and
  every Review-log row for a merged PR to
  `docs/plans/<workstream>-coordination-archive.md` (same tables, append-only). The live
  doc carries only OPEN rows, the Status table, Briefings for unspawned lanes, and Cycle
  state. Row numbers are never reused; the archive keeps them, so a live row that depends
  on an archived one cites it by number and the resuming agent reads that one row.

## Cleanup

**Release on PASS+merge; retain on failure until cycle close.** A merged lane has
nothing left to investigate. Failed, bounced, cap-exhausted, and `verify_failed` lanes
are the ones anyone would reopen: retain those, sweep at cycle close.

Release is an explicit action — Integration loop step 3 — not something the harness does
for you. `worktree-isolation` auto-removes at most a worktree with *no changes*, and a
lane that did its job always changed it; the branch, local or remote, is never
auto-removed at all. At cycle close:
remove every retained worktree that is clean (a dirty one stays, contract §5 "Lane
survival"), `-D` every retained branch whose PR is merged or closed (and its origin
ref) under the branch-deletion rule in Integration loop step 3, run `git worktree prune`, and
move RESOLVED and CLOSED rows to the archive doc (Doc deltas). Nothing else is held —
lanes allocate no ports, databases, or containers. Record retained lanes in Cycle state
anyway, so a resuming main agent knows which failures are still open rather than
inferring it from what is missing.

## Cost model

Per cycle with N lanes: **2N subagent runs and N CI runs** before bounces, each FAIL
bounce or stale-branch rebase adding one message, one fresh reviewer, and one CI run.
The reviewer reads a CI result rather than re-executing the suite, so its cost is
dominated by reading the diff — but it is not the cheap half of the gate, because it is
the only judgment that did not author the code.

Lanes and reviewers run at their `role-pins` (`../_shared/hosts.md`), whatever the session runs.
Lanes are the bulk of spend — they read the codebase, write code, run tests, and iterate
— so the saving is on the half that dominates, and it holds at every session model. That
is the intended trade: the lane's oracle is external (a pinned command, a CI conclusion at
a verified SHA) so cheaper reasoning there is recoverable, while a missed defect in review
is not. Cheapen the reasoning, never the evidence. The Review log is the instrument for
whether the gap has grown too wide: `FAIL+2` appearing on lanes that used to pass means
raise *lanes*, never lower the reviewer.

CI moves onto the critical path twice: the reviewer now waits on a run, and then the merge
does. The first wait is the trade this ordering makes deliberately — a reviewer spawned
concurrently with CI is wasted every time CI fails, and CI is what catches the platform
class of failure (a lane green on macOS, red on Linux) that a reviewer on the same platform
cannot see. The latency was already being paid; it is now paid before the expensive half
rather than alongside it. On a repo whose CI routinely runs past 30 minutes the trade
inverts — there, spawn the reviewer at PR arrival and let it wait on CI itself; say so in
the doc's Hard rules so every cycle does the same thing.

**The cap of 4 is on lanes; concurrency is not.** Reviewers spawn on CI success, so 4
lanes can still be 4 lane agents plus up to 4 reviewers plus rebase reviewers live at
once. Budget the harness concurrency limit against the **global agent count**, not the
lane count.

## Anti-patterns

Contract §11 applies in full, minus one: `/integrator`'s "don't commit doc changes while
a worker PR touching the doc is open" is **deliberately dropped** here. Its precondition
is gone — you are the sole doc writer, so no lane PR touches the doc. Carrying it
forward would contradict writing reports on receipt and Cycle state on every transition,
which are the whole compaction defense.

Additionally:

- Spawning lanes with overlapping ownership because "they're in the same session
  anyway." They cannot see each other.
- Skipping `/review` on a diff you specified yourself. Authorship intent is exactly the
  blind spot the gate exists for.
- Both authoring and reviewing a lane's code after it bounced out — if you take it over,
  still spawn an independent reviewer.
- Using a review verdict as the milestone receipt.
- Keeping lanes alive via `message-live-subagent` forever to "save the bootstrap" — long lanes
  accumulate context rot; re-spawn on unrelated work.
- Accepting a lane's local green as evidence, or a CI green whose SHA is not the head
  you verified. Both are the contract §8 failure class: a signal that structurally
  cannot observe the defect it is cited for.
- Overriding role pins on a lane or reviewer spawn. It overrides the
  role definition and can put a reviewer on a different model from the lane it judges,
  with no visible signal that it happened.
- Closing a lane/reviewer effort gap by lowering the release reviewer below `high`, or the
  lane below `medium`. The gap is evidence the lanes
  are under-resourced for the work; raise them.
- Delegating an operator-facing skill to a subagent without checking it can run
  unattended. One that prompts, or that fixes what it finds, returns something other
  than a verdict — and a malformed return reads as an error, not as a gate that
  silently did not run.
