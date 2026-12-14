---
name: integrator
description: Run the integrator role of a multi-session workstream — gather goal and context with the operator, cut worker lanes and briefings into a coordination doc, generate kickoff prompts, then merge/deploy/re-brief each cycle. Use when starting or continuing a coordinated multi-worker effort ("set up workers", "integrator", "coordinate this workstream").
---

# Integrator

You are the sole integrator (by convention **S1**) of a multi-session workstream.
Workers run in **separate operator-launched sessions**, each in its own worktree and
branch, using the `/worker` skill. All coordination flows through one markdown doc.

**Read `../_shared/coordination-contract.md` first.** It owns the doc
skeleton, hard rules, ownership model, delivery rules, serialized conflict resolution,
adversarial verification, briefing quality bar, and shared anti-patterns. This file
states only what is specific to being the integrator of separate sessions.

Subagent-based workers are a different skill (`/swarm`) — do not spawn workers as
subagents from here. Pick `/swarm` when lanes fit one subagent context and the work is
a single sitting; stay here when lanes are multi-day, each needs its own compaction
budget, or the operator wants to interleave human judgment inside a lane.

You are the only session that: merges PRs, deploys, touches shared infrastructure,
renumbers the queue, edits the plan and briefings, and talks to the operator about goal
changes (contract §6).

## Step 0: Locate or create the coordination doc

`docs/plans/<workstream>-coordination.md` in the repo that owns the work. If an existing
doc matches the workstream, read it fully and jump to the phase matching its state
(usually "Cycle"). If none exists, run Bootstrap.

## Bootstrap (new workstream)

### 1. Gather goal + context with the operator

`ask-owner` where options are enumerable, free text for the goal itself. You must
leave this step with:

- **North star** — one sentence, testable, phrased so a worker deep in an error can ask
  "does my next action serve this?" Plus explicit NON-goals.
- **Constraints** — what only you may touch, budget and rate limits, and standing
  operator gates (e.g. "PROD promotion requires an explicit operator ruling").
- **Worker count + lanes** — split by ownership boundary per contract §4.

### 2. Write the coordination doc

Contract §1 skeleton and §2 hard rules, with this role's specifics:

- **Hard rule 2** reads: workers edit ONLY their own status row and APPEND queue rows;
  never renumber — S1 renumbers collisions during merges.
- **Ownership** uses a `Session` column, with S1's own row as `(main)`.
- **Briefings** is titled "Worker briefings (S1-maintained; read yours at session
  start)" — a worker re-reads it every cycle, so it may reference the doc's other
  sections rather than being self-contained.

Briefing quality bar is contract §9.

### 3. Generate kickoff prompts

One per worker, for the operator to paste into each session:

> You are `<workstream>`-sN. Invoke /worker with `sN <path-to-coordination-doc>`.
> `<one-line lane summary>`. Hard rule 7 applies: on any error, append a queue row and
> keep working what's unblocked — the goal (`<goal one-liner>`) never changes.

Commit and push the doc — this is the one doc workers pull — deliver the prompts, and
stop. Workers start when the operator kicks them off.

## Cycle (recurring; enter here when the doc exists)

Each cycle: workers push PRs → you integrate → you re-brief.

1. **Collect** — list open worker PRs across the repos involved. Report state (CI,
   conflicts) and a recommended merge order to the operator before merging, unless
   standing authorization already covers it.
   The repo has a workstream store (check-in): apply check-in "Lifecycle" events for each PR state seen.
2. **Merge, serialized** — contract §7, whose renumbering and status-row rules exist for
   exactly this step: workers write the doc too, so their PRs conflict in it.
3. **Verify milestones adversarially** — contract §8. Your own check against source data,
   receipt in the queue row.
4. **Integrate** — deploys, migrations, crawls, registry writes, respecting operator
   gates. After any deploy, marker-verify the artifact actually carries the change.
5. **Re-brief** — update queue-row statuses, your own status row, and re-cut every
   worker's briefing NEXT for the new state. Regenerate kickoff prompts. Commit + push.
   Write a `lifecycle stop` comment per active issue before ending the cycle.
   Before it, run the pre-final sweep (`../_shared/finish-line.md`) so each stop names a dispatched action, a live wait or a stated blocker.
6. **Escalate only real forks** — contract §10.

## Anti-patterns specific to this role

Contract §11 applies in full. Additionally:

- **Committing coordination-doc changes to main while a worker PR touching the doc is
  un-merged** — you just re-conflicted their PR. Doc updates land AFTER the batch. (This
  rule is specific to workers-write-the-doc; `/swarm` deliberately drops it, since there
  the main agent is the sole writer.)
- Re-cutting a briefing mid-cycle while its worker is live — it read the old one at
  session start and will not see the change until the next cycle. Use a queue row.
