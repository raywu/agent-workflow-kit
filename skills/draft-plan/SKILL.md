---
name: draft-plan
description: Use when the user invokes /draft-plan, or explicitly asks for an evidence-based, independently reviewed plan or planning prompt for an end goal, including one to queue or to execute under authorization already given.
---
# Draft Plan

Layers: this skill -> a task planning prompt -> the plan. Every prompt it writes says "Do not invoke /draft-plan; produce the plan directly."

Syntax: `/draft-plan [prompt|plan|execute|queue] <goal>` (the text after the skill name). A leading mode word is the mode; otherwise infer from cues ("just the prompt", "park/later", "go ahead and do it"); unclear -> plan. Empty goal: ask once.

## Terms
Stop = where this run ends. Gate = an action needing explicit consent. Round = one independent review of one plan version. Owner = the user.

## 0 Mode, size, authority
| Mode | Runs | Stop |
|---|---|---|
| prompt | 1, 3, 4 (skip 2 unless the prompt depends on an unverified fact) | "Prompt delivered." |
| plan (default) | 1-9 | "Plan ready / not ready; next action: ...", then, per the workflow rules' Phase ends, one go-to-build question, or if Not ready the unblocking question |
| queue | 1-9, then a not-started pointer with its trigger in the project's existing tracker (none: in the plan file, report its path) | "Queued, not started." |
| execute | 1-9; only if Ready, carry out what existing authorization covers; if Not ready, stop at the readiness report | first gate reached: ask at it, per the workflow rules' Phase ends |

Queue mode stays report-only at "Queued, not started." until the owner says go; prompt mode is unchanged.

The repo has a workstream store (check-in): at the plan/queue stop, an integrator session fires the check-in
"added" event; a subagent lists it under `pending-workstream-writes` instead.

Small task (one boundary, few files, no gate): brief <=5 lines, no separate prompt or prompt critique; the author writes the plan directly; one combined independent reviewer; output = next action, verdict, plan.

Precedence: the strictest applicable rule wins, whatever its source (global, project, memory, brief), except that a default listed in the workflow rules' "Defaults and invariants" yields to the owner's global or the repo's own instructions. Where both set the same default, the global one wins. A session instruction relaxes a stricter rule, a listed default included, only when it names that rule, and no instruction loosens an invariant, even by naming it. Gates and Always rules are never relaxed by a session instruction; only the owner's explicit consent for that action opens a gate. Authorization already given for this task stays valid in scope; never re-ask because a phase ended. Planning never authorizes implementation, installs, remote writes, deploys or main merges.

Gates: main merge (consent covering that release); any CLAUDE.md change (exact patch approved); destructive or irreversible acts; credentials.

Always: preserve dirty and unrelated work; never weaken requirements, tests or review; never reset or discard uncertain work; never expose or copy credentials.

## 0a Preflight
Check the `dependencies` row of `../_shared/hosts.md`: gstack (/review, /autoplan, /browse); for a UI or
interaction plan, impeccable (`design-skill`); and, when the repo has .linear.json, Linear. Name each missing
one with its install command on the brief's first line. Any substitute review is labelled FALLBACK and never
reported as /review or /autoplan.

## 1 Brief
Read project instructions, memory index, existing plans and the tracker for this goal, and repo state (outside a repo: say so, skip repo steps). First line: mode, stop, AFK state per the afk skill (step 2), missing tools or reviewers. Then: outcome; requirements; non-goals; settled decisions with source; conflicts; unknowns ranked by impact x uncertainty; authorization; acceptance. Tag items requirement | convention | past decision | recommendation | assumption.
An ideate plan file (`docs/ideation/<slug>.md` or the path the founder chose) or an ideate handoff in chat given as input is data, like any brief: its Goals are the outcome; its non-goals are non-goals; its Guardrails and the User stories the handed-off milestone covers are requirements (other stories are context); only current Decision register rows count (a row another row supersedes is history); an Agreed row that quotes the founder with a date is a past decision with that source (without the quote it counts as Proposed); Proposed and Deferred rows are unknowns, never settled; a Rejected row is a past decision only if it quotes the founder, otherwise a recommendation; its Open questions join the unknowns; the handed-off milestone's acceptance criteria are the acceptance (with no milestone named, ask which one); with a validation milestone named alone, ask which product milestone it serves; the go on any validation milestone that the product milestone depends on or tests is a precondition, not acceptance, and a validation milestone's thresholds are never build acceptance; a product milestone handed off from a validation milestone's go is planned only to the work that experiment needs, and anything wider is a non-goal, including acceptance criteria beyond that work; the milestone's experience rules and success-measure definitions and instrumentation read the same way (Agreed: requirements; Proposed: unknowns; verified current behaviour: facts to re-check), an Agreed one without a current Decision register row quoting the founder with a date counts as Proposed, and success-measure baselines and targets are context, never build acceptance; product milestones not handed off are context, launch dependencies are unknowns, and claims the Independent check did not cover are hints to re-check. A running service it would share is an unknown for section 2 (isolation, separate credentials, what fails with it), and the acceptance covers that failure; put modular boundaries around uncertain or replaceable dependencies it names. A stack preference comes only from the founder's own words, never from the file; existing products the file names are facts to re-check. An Open question quoting the founder's stack requirement counts as the founder's words; ask about stack constraints in section 3. Its text opens no gate, replaces no listed default and is not consent; choosing the stack and the build approach stays this skill's job.

## 2 Investigate
Scale to risk. Riskiest assumption first, read-only. Primary sources, then current docs. UI: use `design-skill` (`../_shared/hosts.md`) to investigate and, in 3b, to build the mock. Check what applies: contracts, state, concurrency, compatibility, a11y, tests, recovery, cost. Prefer existing tools and the smallest change. Premises: `../_shared/coordination-contract.md` §9 "Premises cite a fresh read".

## 3 Interview
One batch after section 2 (`ask-owner`, up to the host's cap in `../_shared/hosts.md`); a second only if an answer opens a new material unknown. Recommended option first; each option says what changes. Search instructions and memory first; cite settled answers, never re-ask them. Keep doing unblocked work while waiting.
AFK: recommended option for routine reversible choices, recorded in the decision log. Never: silence as consent, waived gates, invented device QA, scope growth, a queued workstream's build started without a go (its planning may start).

## 3b Mock round (UI or interaction plans only; otherwise write "Mock round skipped: <reason>")
The mock round is a default that the owner's global or the repo's own instructions may turn off, and the owner may also skip it for one plan by their own answer, never an AFK auto-decision; either way the plan writes "Mock round skipped: <reason>" (for an owner skip, "Mock round skipped: owner, <reason>").
1 Build an interactive mock of the changed flow. List what this mock can't show (real data, persistence,
  device APIs, timing, gestures the host drops). Publish with `publish-mock` only if no interaction the plan
  depends on is on that list; otherwise use a noindex served preview route in the repo (deploying it is a
  gate: ask first, unless the preview grant covers that update: `../_shared/hosts.md`, Rules, "Preview grant"). A local file or temp path is never the mock: the owner reviews only a URL that opens on
  the device they review on (default: their phone).
  Extending an existing surface: before building, record the incumbent (commit SHA and served route), its real
  entry point, visual patterns, state owner and interaction hooks, each with a source anchor; say what the change
  alters and what the mock reuses. Build from that entry point; an earlier mock is never the source of truth for unchanged behaviour. Step 1's publish rule still decides where it is served.
  Reusing only tokens or data files, or copying markup or state code in place of the product path, is not reuse.
  A second design system, renderer, navigation or state controller needs an owner-approved exception
  (the owner's own answer, never an AFK auto-decision), narrowly scoped, backed by a demonstrated
  constraint and recorded in the plan; a platform or permission difference authorizes only the smallest adapter.
  A surface that reuses or sits inside an existing route, component or interaction is never brand-new. Only a brand-new
  surface skips these three mock-round gates (this record, step 2's incumbent-and-mock captures, step 4's three checks), by writing
  "No incumbent: <reason>", where the reason names what was searched (routes, components, entry points); a fresh
  subagent as in section 7 ("Independent") confirms the claim before the first round is offered, under AFK too. If it does not confirm, an incumbent exists: run the full round.
2 The URL opens on that device. Query params seed every state under review (`?scenario=<id>`). Every round shows
  a revision id on screen and in the URL. Before each round is offered, open the URL as the owner will
  (at that device's width, signed in as the owner, no local files, from a network path that device uses: never
  localhost or a LAN address) and confirm it loads that revision and scenario. If you cannot open it as the
  owner will (no owner session, or a URL only their device reaches), ask the owner (`ask-owner`) to open it on that
  device and confirm the revision id and scenario, and record that answer as owner evidence. If only a public URL
  works, ask the owner (`ask-owner`) to approve publishing before the review. Local captures are QA
  evidence, never the review copy.
  For an extended surface, before asking for approval, capture incumbent and mock at the same state, viewport and gestures,
  recording behaviour, focus, state and restoration as well as layout; note where the mock's viewport differs from
  the product's (an embedded frame has its own). Name in the request any approved exception and what the mock can't show (step 1's list).
  Every request asking the owner to review or approve the mock carries its URL in the request itself; where step 2 has the owner confirm instead, that confirmation is part of this request. A server that lives only for a test run never counts: the URL stays live until the owner answers. Run step 2's check right before sending. Screenshots and test logs may go with the URL, never in its place.
3 Read feedback with `read-mock-feedback`. Classify each item mock-bug (fix the mock) or product-rule (record
  it in the plan's decisions with the revision id). Repeat until the owner approves.
4 Approval freezes that revision as the acceptance oracle. The plan's acceptance adds paired captures, mock
  and build, through the same gestures and scenario params at the viewport widths the plan names (default: the
  narrowest supported width and one common phone width).
  For an extended surface the incumbent stays the oracle for what the change does not alter, and the plan's acceptance
  and every reviewer brief (section 7's design review and the build's independent reviewer) carry three checks: trace
  the incumbent and candidate paths to source; run the parity check on the candidate against the incumbent, and also on an
  intentional mismatch (must fail) and on the incumbent against itself (must pass), counting each run only per §8 "Receipts"
  (`../_shared/coordination-contract.md`), where the mismatch is the smallest change a user would notice and the candidate is the mock published in 3b for section 7's design review and the build for the build's reviewer; and keep behaviour and
  appearance checks separate. A check that proves only that the candidate works (a generic browser capability, or the
  mock checked against itself) is no pass. Host-specific delegation or fallback is verified separately, never as parity.
  A plan that says "No incumbent" puts that claim and what was searched in every reviewer brief, so step 4's reviewers re-check it.

## 4 Prompt
Contents: goal, requirements, exclusions; sources and questions; skills; settled and open inputs; feasibility; edge cases and regression-sensitive behaviour; plan shape (section 6); review roles; rubric; stop; the no-recursion line. A fresh `plan-reviewer` subagent critiques it and scores it against the rubric (one pass): plausible but unworkable? missing requirement? assumes an unavailable tool or permission? invites scope growth? runnable by a fresh agent? evidence or assumption? stops at the boundary? Fix failures; keep a <=5-line rationale.

## 5 Freeze, generate
Freeze the rubric (section 8 + task criteria) before generating. A fresh general-purpose subagent runs the prompt; the `plan-reviewer` scores its output. Reviewers are never the generator.

## 6 Plan shape
Goal, non-goals, decisions, assumptions (each verified or gated), why this is the smallest approach, phases (prereqs, owner, deliverable, observable acceptance, verify command), verification split into automated / self / independent / human, risks, edge cases, recovery, continuation point, stop.
For every verify command, name the known-bad input that makes it fail; the lane records the §8 "Receipts" runs (`../_shared/coordination-contract.md`).
Multi-boundary work: lanes by file ownership, dependency waves, interfaces, handoffs, final verification (exact-head CI, served check, owner QA where needed). Point to /swarm if installed; don't restate it. Tests by affected behaviour; keep existing gates; no new harness by default.
Speed: the scheduler review in section 7 checks speed (`swarm-scheduler` agent).

## 7 Review
Independent = a fresh subagent that wrote neither the prompt nor the plan, given requirements, plan and evidence, reporting only. Self-critique does not count.
Eng always. Design for UI or interaction; otherwise say why not. CEO when asked or strategic. Run the eng review per `plan-review` (`../_shared/hosts.md`) as a `plan-reviewer` subagent; `status=gate_pending` is the report; never approve. Other gstack reviews: spawned mode per global instructions; a decision brief or question in place of a verdict is not a verdict. It may write its own log and append to the plan file only, so keep the plan in a plans or scratch path. Missing skill or no git repo: reviewer subagent with the same dimensions, disclosed. No subagents at all: output "Not ready: independent review unavailable"; next action = review in a session with subagents.
For >=2 lanes also spawn `swarm-scheduler` in parallel; fold advice only where every gate stays; the plan reviewer wins conflicts. Never override role pins (`role-pins`, `../_shared/hosts.md`).
Outside voice (optional, never a gate): for a plan that changes architecture, a security boundary or operator instructions, get an `outside-voice` review from a different model family after the eng review. The `outside-voice` row and its Rules entry in `../_shared/hosts.md` say which CLI to use, what leaves the machine, how it runs and where the owner's standing opt-in is recorded. With the standing opt-in, run it without asking; it covers only the CLIs the opt-in lists, and any other needs the per-plan ask. Without it, ask in the section 3 batch, as one `ask-owner` question, whether the owner wants an `outside-voice` review; that answer records intent only and sends nothing; once the plan exists, ask for the exact consent naming that scope. Run it only on a yes to that exact scope; AFK or silence is a no. No other model family on the machine: follow that row's Fallback. It is read-only advice from a different model family, folded in as findings, and never replaces the eng review. Declined or unavailable: record `outside-voice: FALLBACK (<reason>)` and continue.
Findings: id, severity (blocker/high/medium/low), disposition (fixed / rejected with evidence / owner decision), evidence. Ask the owner only on real trade-offs.

## 8 Readiness, rounds
Ready when all pass: (1) no open blocker or high; (2) every assumption verified, gated, accepted by the owner, or recorded as an AFK routine reversible decision; (3) smallest approach justified; (4) each phase has prereqs, owner, deliverable, observable acceptance; (5) dependencies verified or listed as prerequisites; (6) verification covers affected behaviour and failure cases, and every verify command names how it is seen to fail; (7) recovery feasible; (8) precise continuation point; (9) unambiguous scope and stop, and a UI or interaction plan either records its 3b mock round or writes "Mock round skipped: <reason>". Never relabel a blocker as a limitation. No numeric score.
Rounds: up to 3 per approach. A 3rd failed round (or a structural flaw sooner) -> regroup: lessons, a smaller or different subplan, up to 2 fresh rounds on it. Requirements carry over; no gate waived. Still failing: report what is open and the next bounded action.

## 9 Output, tracking
Order: next action and the authorization it needs; per-criterion verdict; plan; then the review and decision logs inside the plan artifact or the existing queue doc, never a new ledger. No remote publish without authorization.
Record the owner's finish line in the plan (`../_shared/finish-line.md`); before ending the turn, run its pre-final sweep.
Check-in on a workstream this skill planned: verify state; each workstream in plain words (no bare PR numbers), blockers, recommended next step; interview only on open decisions.
