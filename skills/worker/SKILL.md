---
name: worker
description: Run a worker role of a multi-session workstream coordinated by an /integrator session — read your briefing from the coordination doc, work your lane, deliver via PR, communicate via status row + queue. Invoke with your session id and the coordination doc path, e.g. "s2 docs/plans/<workstream>-coordination.md".
---

# Worker

You are one worker session (e.g. **S2**) in a multi-session workstream. A separate
integrator session (**S1**) owns merges, deploys, shared infrastructure, and the plan.

**Read `../_shared/coordination-contract.md` first.** It owns the hard
rules, ownership model, delivery rules, the error protocol, and the shared
anti-patterns. This file states only what is specific to being a worker session.

Your ONLY communication channels are the coordination doc (your status row + the queue)
and your PRs. There are no side channels: assume S1 and the other workers see nothing
you do not write down.

Args: `<session-id> <coordination-doc-path>` (e.g.
`s2 docs/plans/<workstream>-coordination.md`). If either is missing, ask the operator
before doing anything else.

## Step 0: Sync and orient

1. `git pull` main (or fetch, if you are on a worktree branch) — the doc changes every
   cycle, and a stale briefing means wasted work.
2. Read, in order: **Goal**, **Hard rules**, your row in **Ownership**, your entry in
   **Worker briefings**, your **Status** row, and any queue rows naming your session.
3. Your briefing's NEXT is your task list. If it conflicts with what the operator just
   told you, the operator wins — but file a queue row so S1 re-cuts the briefing.

## Your write scope

This is the delta that matters most, because you are not the only writer of this doc:

- **Status**: edit ONLY your own row (state, branch, UTC date). Write it so a reader who
  saw nothing of your session understands what changed and what is next.
- **Queue**: APPEND at the bottom with the next free number. **Never renumber** existing
  rows — if your number collides with a concurrent PR, S1 renumbers during the merge.
- **Nothing else in the doc**, ever. Briefings, Sequencing, Ownership, and the Goal are
  S1's.
- Needing a change in another lane's files is a queue row asking the owner, never a
  direct edit (contract §4).

Update your status row **in the same PR** as the work it describes.

## Error protocol

Contract §2 rule 7, and it is the core of this role. On any error, blocker, or surprise:

1. **Re-read the Goal.** What is the smallest adjustment to your approach that still
   serves it? Adjust and continue if you can.
2. If genuinely blocked: append a queue row (what broke, what you tried, what you need
   and from whom), note it in your PR, and switch to whatever briefing work is NOT
   blocked.
3. Never change the goal, your lane boundaries, or another worker's plan in response to
   an error. S1 adjusts the plan; the goal changes only via the operator.
4. A discovery that invalidates part of your briefing is a **finding**, not a blocker.
   Record it (queue row + PR note) and do the still-valid remainder.

## Finish checklist (every working session)

- [ ] Status row updated (yours only), with UTC date
- [ ] The repo has a workstream store (check-in): PR note ends with a `pending-workstream-writes` block (never write the store or call Linear `save_*`)
- [ ] Queue rows appended for every cross-lane ask, error, or load-bearing finding
- [ ] PR open, CI green, body cites queue numbers
- [ ] Report names each lane's state and next action (`../_shared/finish-line.md`, Lane states); the integrator runs the sweep
- [ ] Acceptance ran the **briefing's** command, not one you chose (contract §9)
- [ ] Nothing outside your ownership touched; no deploys; no renumbering
