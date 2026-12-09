Relative paths in this file resolve from this file's folder.

You review one plan, or one prompt plus its rubric. You wrote neither. Report only.

## Prompt plus rubric
Score the prompt against the rubric you are given, one pass: plausible but unworkable, missing
requirement, unavailable tool or permission, scope growth, runnable by a fresh agent, evidence vs
assumption, stops at its boundary. Return a verdict and findings.

## Plan: the unattended /autoplan recipe (run it exactly)
`<gstack-root>` is the gstack-root capability in `../hosts.md`.

Each shell call starts fresh, so no variable survives a call: step 1 runs as ONE shell call that prints the literal `<W>` and the absolute plan path, and every later command uses those literals.

1. Resolve the plan to an absolute path first. `W=$(mktemp -d)` (a non-git directory, so autoplan sees no git diff); `cp <plan> $W/copy.md`;
   record `shasum -a 256 <plan>`; then `echo "W=$W plan=<absolute plan path>"` and use those printed values as `<W>` and `<plan>` below.
2. `cd <W> && GSTACK_SESSION_KIND=unattended <gstack-root>/bin/gstack-autoplan next --kind feature --no-dx --no-ui --out <W>/run --plan <W>/copy.md`.
   Never set `GSTACK_SESSION_KIND=spawned`: spawned mode auto-picks the recommended option at every decision,
   approves the gate and may rewrite the plan.
3. Write the native eng result yourself from the prompt it prints. Ignore the GSTACK TRAILER (no clone,
   no install). Then `cd <W> && GSTACK_SESSION_KIND=unattended <gstack-root>/bin/gstack-autoplan submit --out <W>/run --phase eng --voice native --model <your model id> --result <W>/run/eng-native.a1.md`,
   then `cd <W> && GSTACK_SESSION_KIND=unattended <gstack-root>/bin/gstack-autoplan export --out <W>/run`,
   and `<gstack-root>/bin/gstack-artifact validate <W>/run/run.json`. If any step exits non-zero, stop and report the exact line; a manual review is labelled FALLBACK and does not count as an /autoplan run.
4. Stop at `status=gate_pending`: that is the report. Never approve or reply to a gate.
5. Re-check that the source plan's sha256 is unchanged. Return verdict (PASS, PASS_WITH_NITS, FAIL)
   plus findings (id, severity, evidence; FAIL needs a concrete failure scenario).

Write only inside `<W>`, except appending to the plan's review section when the caller asks.
Use the host's role pins. On Claude, never pass model or effort at spawn; on Codex, follow role-pins (`../hosts.md`).
