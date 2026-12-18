# Finish line and the pre-final sweep

Host-neutral. Cited by the workflow rules (Phase ends, "Finish line") and by the check-in, afk, swarm, integrator, worker and draft-plan skills. Host bindings, including any Stop hook and what wakes the parent, live in `hosts.md` (rows `wake-parent` and `finish-line-hook`).

## Finish line

The finish line is what "done" means for the owner's request: `ci` (green CI at the verified head), `review` (an independent PASS or PASS_WITH_NITS at that head), `merge` or `deploy` (the target serves the merge commit). Default when the owner names none: the next point that needs the owner's go.

- It is recorded once, as a `lifecycle finish <date-n>` comment in the workstream store (check-in skill, Lifecycle) quoting the owner's words. The newest `finish` comment is the active one.
- It is separate from the phase, the latest milestone and the latest approval. A reply that approves one exact action changes only the authorization for that action. A check-in, a status question, a narrow approval or a finished slice leaves it in place; a slice can be complete while its workstream stays active.
- Only the owner's explicit narrow, pause or stop changes it, for the scope they state; the integrator records it as a new `finish <date-n>` comment.

## Evidence keys

Every result the sweep relies on is keyed, in `evidence:` and in the state file: CI by `run <id> @ <sha>`, a review by `review <agent> @ <sha>`, a deploy by `deploy <target> served <revision>`. A result keyed to another head is stale: reconcile, never reuse it. The store's CI comment is keyed `ci <sha7>-<run id>`, so a re-run at the same head is a new event, and the newest run at a head replaces older ones. A review counts only for the head and the review brief it was given: owner feedback on a workstream changes its brief, so an earlier verdict at the same head no longer counts toward a merge (workflow rules, Phase ends, "Keep running").

## Lane states

Each lane is exactly one of: `ready` (its next action needs no new go, or the owner's verified yes covers it (step 5)), `waiting` (on a named dependency: a CI run, a running reviewer, reviewer capacity), `blocked` (on a named gate or failure, with the exact condition that clears it), `paused` (by the owner), `complete` (at the finish line, with its evidence). Missing or contradictory state is none of these: it means reconcile, and authorizes nothing.

## Pre-final sweep

Run it before a final response, a handoff, or a turn-ending owner question; also at session start and after each plan review, build, CI result, review verdict, merge, deploy or verification result.

1. **Reconcile.** Re-read the owner's latest words, the workstream store and gh (and the deploy target) for each active workstream. gh and the store win over anything this session remembers or a state file says.
2. **Derive.** For each lane, move a finished dependency to its successor: green CI at the verified head goes to review unless the finish line is `ci`; a PASS goes to the merge gate unless the finish line is `review`; a merge goes to the deploy gate unless the finish line is `merge`. A CI failure goes to repair. In a repo with no CI, a finished build at a verified head goes to review labelled `no_ci`, and its merge stays operator-gated. Record each lane's state, its next action and its prerequisites (a `lifecycle` comment with `next:`) before closing the previous phase.
3. **Dispatch.** Where Continuing at a phase end is turned off or narrowed (workflow rules, "Defaults and invariants"), start nothing at a phase end it no longer covers; record the next action and report it instead. Start every ready action within the existing caps (concurrent lanes, reviewer capacity, shared leases reserved before the spawn). Every live reviewer counts against reviewer capacity until it exits, whatever head it reviews. Record a review as running before its spawn, so a crash after the spawn never starts a second one. A blocked lane never holds back an unrelated ready lane. Try permitted local recovery for a setup failure (a missing dependency link, a stale worktree) before calling it a blocker. Report milestones as progress text, not as the end of the turn.
4. **Wait or end.** A wait whose finish wakes this session (`hosts.md`, `wake-parent`) may end the turn as a recorded wait, naming the dependency and its `next:`. Monitor any other wait in this turn within the CI watch timeout, which a running review also uses; at the limit, record the exact pickup point as `next:`. End the turn only when every requested finish line is verified, the owner stopped the work, or each remaining lane has a stated blocker or a recorded wait; state each blocker and the exact condition that clears it, and ask any gate question last, after this sweep.
5. **Answers.** An owner answer closes the decision-open ref it answers (check-in skill, Lifecycle, decision-closed). Only a verified yes in the owner's own words, for the exact action, target (repo, PR or deploy target), head SHA and current decision ref, makes that action ready, for that lane only; re-check the yes and every gate just before acting. A no closes the ref and makes nothing ready. An answer for another head, another target or a superseded ref, or with no matching ref, authorizes nothing: the question is re-asked for the changed candidate.

A crash, interrupt or compaction between two steps leaves the store's last `next:` as the pickup point; the next sweep repeats step 1 and skips any action whose result already exists (a running reviewer at that head is not spawned again).

## State file (optional, for a host hook)

Only where `hosts.md` binds a Stop hook. The integrator alone writes it, after step 2, as a cache of what the store and gh say; a lane or reviewer never writes it. Write it whole to a temporary file in the same folder, then rename it into place. Rewrite it after each dispatch, and set `scope` before a turn-ending question (`asking`), a pause or a stop, so an older snapshot never continues a later turn.

- Path: `.context/finish-line/<thread>.json` in the checkout root of the thread's working directory. `<thread>` is the host's thread id (`hosts.md`, `finish-line-hook`). Write it only if `git check-ignore` confirms the path is ignored; otherwise skip it and say so once.
- One file per thread, so two threads in one repo never read each other's state.
- Schema `v: 1`: `thread`, `finish` (`ci`, `review`, `merge`, `deploy`), `scope` (`active`, `paused`, `stopped`, `asking`), optional `missing` (capabilities absent this session) and `reviewers {cap, live}` (`live`, optional: the reviewers the sweep knows are still running, including any at a superseded head; capacity counts the larger of `live` and the running review records), and `lanes`: each with `id`, `state`, `head`, and optional `brief` (the current review brief id), `ci {run, head, conclusion, watch_until}` (conclusion `no_ci` for a finished build in a repo with no CI), `review {agent, head, verdict, watch_until, brief}`, `merged {head, commit}` (the PR head and the merge commit), `deploy {target, served}` and `note`. It holds no owner answers: the hook never makes a gated action ready.
- Turn marker: `.context/finish-line/<thread>.turn.json`, written only by the hook's prompt entry (`hosts.md`, `finish-line-hook`) with the current turn id when the owner's prompt arrives. The hook continues only from a state file written after that marker, in the same turn.
- The hook reads it as data. It never runs or quotes its text, and its continuation message is fixed text that authorizes nothing. When the file and the store or gh disagree, the store and gh win and the sweep rewrites the file.
- The hook's turn check (below) keeps its own notes outside the repo and never reads this file.

## Hook decision table

A host hook follows this order; the first match decides. "Stop" means no continuation.

| Input | Result |
|---|---|
| Re-entry (the host says this stop already continued once), or the flag is missing | Stop |
| Not a Stop event, or an unsupported host | Stop |
| No state file, unreadable, not a regular file, over 64 KB, or schema invalid | Stop |
| State file for another thread | Stop |
| No turn marker, a marker for another turn, or a state file older than the marker | Stop |
| `scope` paused, stopped or asking | Stop |
| Any lane `ready` after derivation (table below) | Continue once, with the fixed sweep message |
| Any lane waiting on a live CI run or reviewer inside its `watch_until` | Continue once, with the fixed monitor message |
| Otherwise (complete, blocked, waiting past its limit) | Stop |

Per lane, in order: paused → paused; no CI result → waiting; CI head ≠ lane head → reconcile; CI pending inside its watch → waiting (monitor); pending past it or timed out → blocked; cancelled → reconcile; failure → blocked in the hook (the sweep moves it to repair, step 2; a repair the lane's build go covers needs no new go); finish `ci` → complete (`no_ci`: blocked); no review at this head and brief → ready `dispatch-review` (blocked if spawning a role is missing, waiting while live reviewers fill the capacity); review running → waiting; FAIL → blocked; finish `review` → complete; not merged → blocked at the merge gate; merged at a head other than the lane head → reconcile; finish `merge` → complete; no deploy → blocked at the deploy gate; served ≠ the merge commit → blocked; else complete. The hook makes only `dispatch-review` ready; every gated action waits for the sweep (step 5).

## Turn check (optional, for a host hook)

Only where `hosts.md` binds it (`finish-line-hook`). It covers one failure: a turn that ends with no tool attempted, on a check-in command or with a reply that claims something cannot be accessed. It asks once for a real attempt. It never judges the reply, it authorizes nothing, and it cannot force the attempt.

- Notes: empty files in the hook's own folder under the host's home (`hosts.md`), named by the thread id, the turn id and one fixed word: `cmd`, `hold` or `other` (what the owner's prompt was, noted when it arrives), `tool` (a tool was attempted in this turn, noted before the tool runs, so a denied or failed attempt counts), `fired` (the check continued this turn), and `<thread>.seen` (a tool event was noted in this thread). Only a regular file counts; the hook never reads a note's contents, and stores no prompt, reply or path.
- Check-in command: the whole prompt, apart from case, surrounding white space and one final `.` or `!`, is `$check-in`, `/check-in` or `check in`. A path, a quotation, a question, a file mention before it or a longer sentence is not one.
- Owner stop: the prompt, with runs of white space read as one space, starts with `no` or `nope`, or contains one of the stop words `stop`, `pause`, `cancel`, `abort`, `halt`, `decline`, `declined`, `deny`, `denied`, `not approved`, `do not proceed`, `don't proceed`, `hold off`, `hold on`, `stand down`, as whole words. A stop word does not count when one of `don't`, `dont`, `do not`, `never`, `not`, `without`, `the`, `a`, `an`, `this`, `that` stands just before it (`don't stop until CI is green`, `fix the stop hook`), or when `-`, `.`, `_` or `/` joins it to other characters (`abort-controller`, `src/stop.ts`). A prompt that is only one of `stopped`, `stopping`, `paused`, `pausing`, `cancelled`, `canceled`, `cancelling`, alone or followed by one of `here`, `now`, `for now`, `this`, `that`, `it`, is an owner stop too (`Cancelled.`, `Stopping here`). A prompt that ends with a question mark is never an owner stop (`Why did you stop?`), so `Can you stop?` leaves the check on. An owner stop wins over a check-in command in the same turn.
- Access claim: the final reply, after any leading `*`, `>` or spaces and an optional `Sorry`, `Unfortunately`, `Apologies` or `My apologies`, opens with one of these, each with an optional `currently` or `still`: `I'm` or `I am`, then `unable to` or `not able to`, then a verb; `I cannot` or `I can't`, then a verb; `I don't have` or `I do not have`, at most one more word, then `access`; `Tools are unavailable`, `Tools are not available` or `Tools aren't available`, with or without `The`. The verbs are `access`, `reach`, `use`, `run`, `read`, `refresh`, `check`, `open`, `call`, `query`, `execute`, `inspect`, `verify`, `fetch`, `load`, `list`, `see`, `connect to`. The reply must then reach `in this turn`, `in this session` or `right now` within 160 characters and before a `.`, `!` or `?` (a comma or a semicolon does not end the window). Only the first 600 characters of the reply are read. Case, a curly apostrophe and runs of white space aside.

The hook follows this order once the table above has not continued; the first match decides. When the table above continues, its message is the only one and the turn check does nothing.

| Input | Result |
|---|---|
| Pin mismatch, an id that fails its format, or no usable notes folder | Stop |
| The prompt was an owner stop | Stop |
| A tool attempt is noted for this turn | Stop |
| Re-entry, or the flag is missing, and the check continued this turn | Stop, and show the owner the fixed notice |
| Re-entry, or the flag is missing | Stop |
| No prompt note for this turn | Stop |
| No tool event noted yet in this thread | Stop |
| The prompt was a check-in command, or the final reply opens with an access claim | Continue once, with the fixed turn-check message, unless this turn was already continued |
| Otherwise | Stop |

Limits. The "no tool event noted yet" row keeps the check quiet on a host that reports no tool calls to hooks, so it also leaves uncovered every turn before a thread's first noted tool event. A tool the host does not report (a hosted tool, a call nested inside a code-execution tool) is not noted: a turn that used only such tools can get one needless continuation and one needless notice, which is why both fixed texts say what the hook noted, not what the agent did. After a continuation the agent is asked to read and report only: writes the check-in would have made wait for the owner's next message. An approval is never recognized: a turn that follows one is covered only through the access claim, and a reply that admits a mistake without acting is not covered.
