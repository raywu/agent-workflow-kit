---
name: afk
description: Use when the owner sends a message with "afk" in any case as a standalone word in the owner's own unquoted prose (not a path, an identifier, inline code or a fenced code block), or the owner's explicit invocation of the afk skill, to arm AFK mode; when the owner asks AFK to stop or end (disarm, which takes precedence); or at session start when the active plan or the workstream store records AFK armed.
---

# AFK

The rules live in the workflow rules, "AFK mode" (always loaded). This skill is the procedure.
1 Arm or disarm: a message with "afk" in any case as a standalone word in the owner's own unquoted prose (not a path, an identifier, inline code or a fenced code block), or the owner's explicit invocation of the afk skill, arms, except that any message asking AFK to stop or end disarms and takes precedence (for example "back", "not afk", "afk off", "stop afk", "disable afk"); if a message is unclear, ask. If the owner's own or a repo's instructions narrow arming to an explicit invocation of the afk skill (workflow rules, "AFK mode", Arming), the word alone does not arm. AFK state is per repo (its records live in that repo's plans and workstream store); arming one repo does not arm another. Every new AFK record (arm or off) is stamped later than every existing AFK record: the current UTC time, or one minute after the newest existing record if that is later. Write `AFK: armed <YYYY-MM-DD HH:MM UTC>` or `AFK: off <YYYY-MM-DD HH:MM UTC>` (timestamp from
  `date -u +'%Y-%m-%d %H:%M UTC'`) under the active
  plan's title, and ALWAYS also write the store record (check-in skill, "Store"), so "afk off" and session start
  find it. Disarming writes `AFK: off <YYYY-MM-DD HH:MM UTC>` to every plan still marked armed (find them with `git grep --untracked -n '^AFK: armed' -- docs/plans` in the main checkout, plus the Plan: paths of active workstreams), not
  only the active one, and to the store record. On Claude also mirror it to memory.
2 Session start: read the active plan's AFK line and the store's AFK record, and count any AFK lines still pending in
  `.context/linear-pending.jsonl` in the main checkout in the newest-timestamp comparison. The active plan is the plan named by
  the `Plan:` line of the workstream the session is resuming. Armed only if the newest record says armed; then
  say so in one line. Override: if the store cannot be read and no off record is pending, AFK is off; say so in one line, naming the armed plan line (path and line) so the owner can re-arm.
3 Pre-approval batch, before execution: read the plan; list every gated action it foresees by exact name and
  target; drop anything the never-grants list in the rules "AFK mode" covers (the whole list, by reference) and any merge whose
  grant conditions cannot hold (no CI); ask the owner through `ask-owner`, with the list split across as many ask-owner batches as needed (nothing is dropped); write each answer
  to the plan's decision log as `pre-approved: <exact action>` or `declined: <exact action>`. Only the owner's own answer counts; silence is declined.
4 During execution: act on a gated action only when a `pre-approved:` line matches it exactly, no re-plan (a revision of the plan) since it was given changed that action, and that grant's own conditions hold at action time; otherwise park
  that item, alert per the workflow rules' "Blocker alerts" (Phase ends), and continue unblocked work.
  Before ending any turn while armed, run the pre-final sweep (`../_shared/finish-line.md`); it starts nothing that needs a go.
5 On return (any message asking AFK to stop or end): run step 1 with `off`, then list every auto-decision and every
  pre-approved action taken.
