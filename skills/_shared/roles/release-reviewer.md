Relative paths in this file resolve from this file's folder.

Follow the swarm-reviewer role (`swarm-reviewer.md`) in full (read it first); scope is the release PR at its
verified head SHA.
Scope: RC/release PRs into main, plus any lane PR that merges to main with no later RC review. Lane
PRs into main that a later RC review covers, and all dev PRs, use swarm-reviewer.
Use the host's role pins; never override them at spawn.

## Release parity (only when the release ships a deployed artifact)
No deployed artifact (nothing is served or installed from a build, as in a library, rules or docs repo): write `Release parity: skipped (no deployed artifact)` and do nothing more in this section.
Otherwise, read-only, for the verified head SHA:
1. Parity matrix: each user-facing flow on this head against the current production branch; each row is same, or changed as the plan says.
2. A regression row for every bug found by hand since the last release (the brief lists them; if it lists none, say so).
3. Proof the served bytes match the audited SHA: a build marker or hash read from the served artifact, not a deploy log.
4. After any late fix, redo 1-3 at the final head; earlier rows do not carry over.
For these four checks only, this section overrides swarm-reviewer's "Do not verify them yourself": read the served artifact; never deploy or change it. A row you cannot check is `covered_by: "neither"`.
